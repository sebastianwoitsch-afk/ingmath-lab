/**
 * Papierloses Schmierblatt: Zeile für Zeile umformen, jede Zeile wird
 * gegen die letzte korrekte Zeile geprüft. Dient auch der Zielform-Challenge.
 */
import { NextUse } from './NextUse';
import { useEffect, useMemo, useRef, useState } from 'react';
import { loadDraft, saveDraft } from '../../app/services/resume';
import { divisibilityHintIn } from '../../app/services/divisibility';
import { probe, type ProbeResult } from '../../app/services/probe';
import { ProbePanel } from './ProbePanel';
import { FunctionPlot } from '../math/FunctionPlot';
import { referenceSets } from '../../app/services/reference-sets';
import { shortcutOffer } from '../../app/services/shortcut';
import { ShortcutCard } from '../session/ShortcutCard';
import { VisualPanel } from './VisualPanel';
import { calculatorRecipe } from '../../app/services/calculator';
import { CalculatorSheet } from '../calculator/CalculatorSheet';
import { isSkillLearning } from '../../app/services/tracks';
import { AttemptBadge, useHintGate, useHintLimit } from '../session/limits';
import { odeText } from '@core/math/ode';
import { isStatement } from '@core/math/ast';
import { toLatex } from '@core/math/latex';
import { signal, signalFor } from '../feedback/signal';
import { variables } from '@core/math/ast';
import { isAcceptedVerdict, isWrongVerdict } from '@core/cas/verdict';
import { hintFor } from '@core/cas/hints/hints';
import { withDecimalDisplay } from '@core/math/latex';
import { normalizeDecimalComma, valueHead } from '@core/cas/value-line';
import type { Hint, HintLevel, StepEvaluation } from '@core/cas/types';
import type { ScratchpadExercise, TargetChallengeExercise } from '@core/learning/types';
import { asLatex, type MathTerm } from '@core/math/types';
import { adapter, engine, lookupTargetForm, registry } from '../../app/registry';
import { useApp } from '../../app/context';
import { OwnNoteHint } from '../knowledge/Personal';
import { WhyLine } from '../knowledge/WhyLine';
import { useNoteTarget } from '../notes/target';
import { StepFeedback, VERDICT_UI } from '../feedback/StepFeedback';
import { Keypad } from '../keypad/Keypad';
import { panelForSkills, panelFromParams, TablePanel } from '../knowledge/TablePanel';
import { ChoiceTask } from './ChoiceTask';
import { GuidedTask } from './GuidedTask';
import { TableTask } from './TableTask';
import { MathField, type MathFieldHandle } from '../math/MathField';
import { MathStatic, RichText } from '../math/MathStatic';
import { Button, Chip } from '../primitives';
import { useKnowledgeNav } from '../knowledge/nav';
import type { Law } from '@core/knowledge/types';

/** Warum-Frage nach einem richtigen Schritt: Welches Gesetz hast du benutzt? */
interface WhyQuestion {
  readonly afterLine: number;
  readonly correct: Law['id'];
  readonly options: readonly Law[];
  readonly picked?: Law['id'];
}
const WHY_PROBABILITY = 0.4;
import { exerciseVariables, startPageOf, OutcomeTracker, type ExerciseProps } from '../session/types';

interface Line {
  readonly latex: string;
  readonly evaluation: StepEvaluation;
}

/** Schmierblatt oder – bei Tabellenaufgaben – die Tabelleneingabe. */
export function Scratchpad(props: ExerciseProps<ScratchpadExercise | TargetChallengeExercise> & { hideHints?: boolean }) {
  const e = props.exercise;
  if (e.mode === 'scratchpad' && e.guide) return <GuidedTask {...props} exercise={e} />;
  if (e.mode === 'scratchpad' && e.choice) return <ChoiceTask {...props} exercise={e} />;
  return e.mode === 'scratchpad' && e.table ? <TableTask {...props} exercise={e} /> : <LinePad {...props} />;
}

/** hideHints: Einstufungstest – keine Hinweise, keine Lösung, keine Warum-Fragen. */
interface LinePadProps extends ExerciseProps<ScratchpadExercise | TargetChallengeExercise> {
  readonly hideHints?: boolean;
  /** Geführte Aufgabe: Messwerte der ganzen Aufgabe. */
  readonly shared?: OutcomeTracker;
  /** Geführte Aufgabe: eigener Ansatz statt der Startzeile. */
  readonly from?: MathTerm;
  readonly solvedText?: string;
  readonly nextLabel?: string;
}

export function LinePad({ exercise, onDone, hideHints = false, shared, from, solvedText = 'Geschafft – Zielform erreicht.', nextLabel = 'Weiter' }: LinePadProps) {
  const first = from ?? exercise.start;
  const kit = (exercise.mode === 'scratchpad' && exercise.guide?.kit) || exercise.moduleId;
  const { settings } = useApp();
  const limit = useHintLimit();
  const gate = useHintGate();
  const plugin = registry.module(kit)!;
  const generator = registry.generator(exercise.generatorId)!;
  const bugPatterns = useMemo(() => registry.activeBugPatterns([...new Set([exercise.moduleId, kit])]), [exercise.moduleId, kit]);
  const rules = useMemo(() => registry.rulesFor([...new Set([exercise.moduleId, kit])]), [exercise.moduleId, kit]);

  const field = useRef<MathFieldHandle>(null);
  const tracker = useRef(shared ?? new OutcomeTracker());
  const listEnd = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [lastValid, setLastValid] = useState<MathTerm>(first);
  const [hint, setHint] = useState<Hint>();
  const [busy, setBusy] = useState(false);
  const [solved, setSolved] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [why, setWhy] = useState<WhyQuestion>();
  const longText = exercise.instruction.length > 140;
  const [showAll, setShowAll] = useState(false);
  const panel = panelFromParams(exercise.domain.params) ?? panelForSkills(exercise.skills);
  // Gleichungen: erst D (falls verlangt), dann umformen, zum Schluss L
  const [phase, setPhase] = useState<'domain' | 'solve' | 'set'>(exercise.requireDomain ? 'domain' : 'solve');
  const whyAsked = useRef(false);
  const nav = useKnowledgeNav();
  const [probeResult, setProbeResult] = useState<ProbeResult>();
  // Gleichung mit einer Unbekannten: hier gehört eine Probe dazu (Probe-Quote im Dashboard)
  tracker.current.probeEligible = !exercise.domain.bindings && isStatement(exercise.start.ast) && variables(exercise.start.ast).size === 1;
  const probeRequired = exercise.skills.some((s) => s === 'eq.radical' || s === 'eq.rational');
  const runProbe = () => {
    setProbeResult(probe(exercise.start.ast, lastValid.ast, exercise.domain));
    if (!tracker.current.probeAt) tracker.current.probeAt = Date.now() as never;
  };
  const strike = (line: Parameters<typeof toLatex>[0]) => {
    setProbeResult(undefined);
    field.current?.setValue(toLatex(line));
    setTimeout(submit, 0);
  };

  // Entwurf: eingegebene Zeilen und halbe Zeile überleben Schließen und Neuladen
  const draftCurrent = useRef('');
  const restoredOnce = useRef(false);
  useEffect(() => {
    if (restoredOnce.current || hideHints) return;
    restoredOnce.current = true;
    const d = loadDraft(exercise.id);
    if (!d) return;
    let st: PadState = { lastValid: first, phase: exercise.requireDomain ? 'domain' : 'solve', solved: false };
    const restored: Line[] = [];
    d.lines.forEach((latex, i) => {
      const r = step(st, latex, i + 1);
      track(latex, r.evaluation);
      st = r.st;
      restored.push({ latex, evaluation: r.evaluation });
    });
    setLines(restored);
    setLastValid(st.lastValid);
    setPhase(st.phase);
    if (st.solved) setSolved(true);
    if (d.current) {
      draftCurrent.current = d.current;
      setTimeout(() => field.current?.setValue(d.current), 0);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const persistDraft = (ls: readonly Line[]) => {
    if (!hideHints) saveDraft({ exerciseId: exercise.id, lines: ls.map((l) => l.latex), current: draftCurrent.current });
  };
  useEffect(() => persistDraft(lines), [lines]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => setProbeResult(undefined), [lines.length]);

  useEffect(() => {
    // Neuere Browser geben hier ein Promise zurück – nie als Effekt-Cleanup zurückgeben
    void listEnd.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [lines, hint]);

  type Phase = 'domain' | 'solve' | 'set';
  interface PadState {
    readonly lastValid: MathTerm;
    readonly phase: Phase;
    readonly solved: boolean;
  }

  /** Eine Zeile prüfen und den Zustand fortschreiben (rein – für Eingabe und Wiederherstellung). */
  const step = (st: PadState, latex: string, lineIndex: number): { st: PadState; evaluation: StepEvaluation } => {
    let evaluation = engine.evaluateStep({
      previous: st.lastValid,
      current: asLatex(latex),
      lineIndex,
      domain: exercise.domain,
      targetForms: exercise.targetForms,
      bugPatterns,
      rules,
      origin: exercise.start,
    });
    let next: PadState = st;
    if (evaluation.setLine === 'D') {
      if (evaluation.verdict === 'equivalent' && st.phase === 'domain') next = { ...st, phase: 'solve' };
    } else if (st.phase === 'domain' && evaluation.verdict !== 'parse-error') {
      evaluation = { ...evaluation, note: 'Zuerst die Definitionsmenge: D = …' };
    } else if (evaluation.setLine === 'L') {
      if (evaluation.verdict === 'equivalent') next = { ...st, solved: true };
    } else if (isAcceptedVerdict(evaluation.verdict)) {
      const parsed = adapter.parse(asLatex(exercise.domain.bindings ? normalizeDecimalComma(latex) : odeText(latex, exercise.domain.ode)));
      if (parsed.ok) next = { ...next, lastValid: parsed.term };
      if (evaluation.targetForm.satisfied) next = exercise.askSolutionSet ? { ...next, phase: 'set' } : { ...next, solved: true };
    }
    return { st: next, evaluation };
  };

  const track = (latex: string, evaluation: StepEvaluation) => {
    const t = tracker.current;
    t.lines.push({ latex: asLatex(latex), verdict: evaluation.verdict, bugs: evaluation.bugMatches.map((b) => b.mutation.patternId), hintLevel: t.maxHintLevel, at: Date.now() as never });
    if (isWrongVerdict(evaluation.verdict)) {
      t.wrongSteps++;
      const top = evaluation.bugMatches[0];
      if (top) t.bugs.add(top.mutation.patternId);
    }
  };

  const submit = () => {
    const latex = field.current?.getValue().trim() ?? '';
    if (!latex || busy || solved) return;
    setBusy(true);
    setTimeout(() => {
      const { st, evaluation } = step({ lastValid, phase, solved }, latex, lines.length + 1);
      track(latex, evaluation);
      setLastValid(st.lastValid);
      setPhase(st.phase);
      if (st.solved) setSolved(true);
      const kind = signalFor(evaluation.verdict, st.solved);
      if (kind) signal(kind, settings);
      if (isAcceptedVerdict(evaluation.verdict) && !evaluation.setLine && st.phase !== 'domain') {
        setHint(undefined);
        // höchstens eine Warum-Frage pro Aufgabe (nicht im Fokus-Modus)
        const law = evaluation.appliedRules.flatMap((r) => registry.lawsForRule(r))[0];
        if (law && !hideHints && !settings.focusMode && !whyAsked.current && Math.random() < WHY_PROBABILITY) {
          whyAsked.current = true;
          const others = registry.allLaws().filter((l) => l.moduleId === law.moduleId && l.id !== law.id && l.kind !== 'definition');
          const pick = [...others].sort(() => Math.random() - 0.5).slice(0, 2);
          setWhy({ afterLine: lines.length, correct: law.id, options: [law, ...pick].sort(() => Math.random() - 0.5) });
        }
      }
      setLines((ls) => [...ls, { latex, evaluation }]);
      if (evaluation.verdict !== 'parse-error') {
        field.current?.setValue('');
        draftCurrent.current = '';
      }
      if (evaluation.targetForm.satisfied && exercise.askSolutionSet && !evaluation.setLine) setTimeout(() => field.current?.setValue('L='), 0);
      setBusy(false);
    }, 10);
  };

  const nextHint = () => {
    if (solved) return;
    if ((hint?.level ?? 0) >= limit.max) return; // Abnahme: beim Denkanstoß ist Schluss
    const level = Math.min(3, (hint?.level ?? 0) + 1) as HintLevel;
    gate.ask(level, () => showHint(level));
  };

  const showHint = (level: HintLevel) => {
    tracker.current.hint(level);
    if ((phase === 'domain' || phase === 'set') && sets) {
      const isD = phase === 'domain';
      const latex = asLatex(isD ? `D=${sets.domain}` : `L=${sets.solution}`);
      const text = isD
        ? ['Wo wird ein Nenner null, wo ein Radikand negativ? Diese Zahlen gehören nicht zu D (S1).', 'Setze jeden Nenner gleich null bzw. jeden Radikanden ≥ 0.', 'So lautet die Definitionsmenge:'][level - 1]!
        : ['Lies die Lösungen aus der letzten Zeile ab – nach Quadrieren oder Multiplizieren mit einem Term erst die Probe (S2). Der Knopf „Probe“ setzt die Kandidaten für dich ein.', 'Prüfe jeden Kandidaten in der Ausgangsgleichung und gegen D.', 'So lautet die Lösungsmenge:'][level - 1]!;
      setHint(level === 3 ? { level: 3, text, nextStep: { latex, ast: exercise.start.ast, kind: exercise.start.kind } } : level === 2 ? { level: 2, text, focus: [] } : { level: 1, text });
      return;
    }
    setHint(withDecimalDisplay(!!exercise.domain.params?.decimals, () => hintFor({ current: exercise.domain.bindings ? valueHead(lastValid.ast) : lastValid.ast, level, rules: generator.strategyFor?.(exercise.domain) ?? generator.strategy, targetForms: exercise.targetForms, lookup: lookupTargetForm })));
  };

  const sets = useMemo(() => referenceSets(exercise, settings.intervalStyle), [exercise, settings.intervalStyle]);

  useNoteTarget((latex) => field.current?.setValue(latex), !solved && !revealed);
  const clone = () => field.current?.setValue(lines.at(-1)?.latex ?? lastValid.latex);
  const targetLabels = exercise.targetForms.map((t) => lookupTargetForm(t.id)?.label ?? t.id);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        <div className="sticky top-0 z-10 -mx-4 border-b border-line/60 bg-bg/95 px-4 pb-2 pt-3 backdrop-blur">
        {/* Lange Sachaufgaben: im festen Kopf auf drei Zeilen gekürzt, antippen zeigt alles */}
        <p
          className={`text-[15px] ${longText && !showAll ? 'line-clamp-3' : ''}`}
          onClick={() => longText && setShowAll((v) => !v)}
          role={longText ? 'button' : undefined}
          aria-expanded={longText ? showAll : undefined}
        >
          <RichText text={exercise.instruction} terms />
        </p>
        {longText && !showAll && <div className="text-xs text-accent">Antippen für den ganzen Text</div>}
        {panel && <TablePanel spec={panel} onPick={(v) => field.current?.insert(v)} />}
        <div className="mt-2 flex flex-wrap gap-1.5">
          {targetLabels.map((l) => (
            <Chip key={l} tone="accent">
              Ziel: {l}
            </Chip>
          ))}
        </div>
        {exercise.mode === 'target-challenge' && (
          <div className="mt-2 rounded-xl border border-violet/40 bg-violet/5 px-3 py-2 text-sm">
            Zielstruktur: <MathStatic latex={exercise.targetShape} className="text-violet" />
          </div>
        )}
        <AttemptBadge wrong={tracker.current.wrongSteps} />
        </div>

        {exercise.plot && (
          <div className="mt-3 rounded-xl border border-line bg-surface p-2">
            <FunctionPlot spec={exercise.plot} />
          </div>
        )}

        <ol className="mt-4 space-y-2">
          <li className="rounded-xl border border-line bg-surface px-3 py-2">
            <div className="text-xs text-muted">{from ? 'Dein Ansatz' : 'Start'}</div>
            <MathStatic latex={first.latex} className="text-xl" />
          </li>
          {lines.map((l, i) => {
            const ui = VERDICT_UI[l.evaluation.verdict];
            const toneBorder = { ok: 'border-ok/40', bad: 'border-bad/40', warn: 'border-warn/40', muted: 'border-line' }[ui.tone];
            const toneText = { ok: 'text-ok', bad: 'text-bad', warn: 'text-warn', muted: 'text-muted' }[ui.tone];
            return (
              <li key={i} className={`anim-pop rounded-xl border bg-surface px-3 py-2 ${toneBorder}`}>
                <div className="flex items-start gap-2">
                  <span className={`mt-1 w-5 text-center font-bold ${toneText}`}>{ui.icon}</span>
                  <div className="min-w-0 flex-1">
                    <MathStatic latex={l.latex} className="text-xl" />
                    <StepFeedback evaluation={l.evaluation} final={i === lines.length - 1} />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        {why && (
          <div className="anim-pop mt-3 rounded-xl border border-violet/40 bg-violet/5 p-3 text-sm">
            <div className="mb-2 font-medium">Warum durftest du das? Welches Gesetz steckt in Zeile {why.afterLine + 1}?</div>
            <div className="grid gap-1.5">
              {why.options.map((o) => {
                const state = !why.picked ? 'border-line' : o.id === why.correct ? 'border-ok bg-ok/10' : o.id === why.picked ? 'border-bad bg-bad/10' : 'border-line opacity-50';
                return (
                  <button key={o.id} type="button" disabled={!!why.picked} onClick={() => setWhy({ ...why, picked: o.id })} className={`flex min-h-11 items-center gap-2 rounded-xl border px-3 text-left ${state}`}>
                    <span className="w-8 text-xs font-semibold text-accent">{o.code}</span>
                    <span>{o.title}</span>
                  </button>
                );
              })}
            </div>
            {why.picked && (
              <div className="mt-2 flex items-center justify-between">
                <span className={why.picked === why.correct ? 'text-ok' : 'text-bad'}>{why.picked === why.correct ? 'Genau.' : 'Nicht ganz.'}</span>
                <button type="button" className="text-sm font-medium text-accent" onClick={() => nav.openLaw(why.correct)}>
                  Karte öffnen →
                </button>
              </div>
            )}
          </div>
        )}

        {!solved && !revealed && gate.offer}
        {hint && !solved && !hideHints && <OwnNoteHint skills={exercise.skills} {...(hint.level === 1 && hint.ruleId ? { lawIds: registry.lawsForRule(hint.ruleId).map((l) => l.id) } : {})} />}
        {hint && !solved && (
          <div className="anim-pop mt-3 rounded-xl border border-warn/40 bg-warn/5 p-3 text-sm">
            <div className="mb-1 text-xs font-semibold text-warn">Hinweis Stufe {hint.level} von 3</div>
            <RichText text={hint.text} terms />
            {hint.level === 1 &&
              exercise.skills.some((s) => s === 'fr.fraction-reduce' || s === 'fr.rational-reduce') &&
              (() => {
                const d = divisibilityHintIn(lastValid.ast);
                const card = d && registry.allLaws().find((l) => l.moduleId === 'fr' && l.code === d.code);
                return (
                  d && (
                    <div className="mt-2 rounded-lg bg-surface2 px-2 py-1">
                      Teilbarkeit: {d.text}
                      {card && (
                        <button type="button" className="ml-1 font-medium text-accent" onClick={() => nav.openLaw(card.id)}>
                          → {card.code}
                        </button>
                      )}
                    </div>
                  )
                );
              })()}
            {hint.level === 1 && hint.ruleId && <WhyLine ruleId={hint.ruleId} />}
            {hint.level === 1 &&
              hint.ruleId &&
              (() => {
                const law = registry.lawsForRule(hint.ruleId)[0];
                return (
                  law && (
                    <div className="mt-2">
                      {law.mnemonics[0] && <div className="rounded-lg bg-surface2 px-2 py-1">Merke: {law.mnemonics[0].text}</div>}
                      <button type="button" className="mt-1 text-sm font-medium text-accent" onClick={() => nav.openLaw(law.id)}>
                        Warum gilt das? → {law.code} {law.title}
                      </button>
                    </div>
                  )
                );
              })()}
            {hint.level === 3 && (
              <div className="mt-2">
                <Button tone="ghost" className="!min-h-9 !py-1 text-sm" onClick={() => field.current?.setValue(hint.nextStep.latex)}>
                  In Eingabe übernehmen
                </Button>
              </div>
            )}
          </div>
        )}

        {revealed && (
          <div className="anim-pop mt-3 rounded-xl border border-line bg-surface p-3">
            <div className="mb-2 text-xs font-semibold text-muted">Ein möglicher Lösungsweg</div>
            <ol className="space-y-2">
              {exercise.requireDomain && sets && (
                <li className="rounded-lg bg-surface2 px-3 py-2">
                  <div className="text-[11px] text-muted">Definitionsmenge</div>
                  <MathStatic latex={`D=${sets.domain}`} className="text-lg" />
                </li>
              )}
              <li className="px-3">
                <div className="text-[11px] text-muted">Start</div>
                <MathStatic latex={exercise.start.latex} className="text-lg" />
              </li>
              {exercise.reference.map((s, i) => {
                const rule = registry.rule(s.ruleId);
                const law = rule ? registry.lawsForRule(rule.id)[0] : undefined;
                return (
                  <li key={i} className="border-l-2 border-accent/40 pl-3">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
                      <span className="font-semibold text-accent">{i + 1}.</span>
                      {law ? (
                        <button type="button" className="rounded-full border border-line px-2 py-0.5" onClick={() => nav.openLaw(law.id)}>
                          {law.code} · {rule!.name}
                        </button>
                      ) : (
                        <span>{rule?.name}</span>
                      )}
                    </div>
                    <WhyLine ruleId={s.ruleId} />
                    <MathStatic latex={`${s.term.kind === 'expression' ? '=' : '\\Leftrightarrow\\;'}${s.term.latex}`} className="text-lg" />
                  </li>
                );
              })}
              {exercise.askSolutionSet && sets && (
                <li className="rounded-lg bg-ok/10 px-3 py-2">
                  <div className="text-[11px] text-muted">Lösungsmenge</div>
                  <MathStatic latex={`L=${sets.solution}`} className="text-lg text-ok" />
                </li>
              )}
            </ol>
          </div>
        )}

        {probeResult && <ProbePanel result={probeResult} originLatex={exercise.start.latex} onClose={() => setProbeResult(undefined)} {...(solved ? {} : { onStrike: strike })} />}

        {solved || revealed ? (
          <div className="anim-pop mt-4 rounded-2xl border border-ok/40 bg-ok/10 p-4">
            <div className="font-semibold text-ok">{solved ? solvedText : 'Lösung angesehen.'}</div>
            <NextUse text={hideHints || ('guide' in exercise && exercise.guide?.after) ? undefined : exercise.next} />
            {solved &&
              !hideHints &&
              settings.showShortcuts !== false &&
              exercise.skills.every((sk) => isSkillLearning(sk, settings)) &&
              (() => {
                const userLines = lines.filter((l) => isAcceptedVerdict(l.evaluation.verdict) && !l.evaluation.setLine).map((l) => l.latex);
                const offer = shortcutOffer(generator, exercise.start.ast, exercise.targetForms, userLines, lookupTargetForm);
                return offer && <ShortcutCard offer={offer} start={exercise.start} />;
              })()}
            {!hideHints && exercise.start.kind !== 'expression' && !exercise.domain.ode && !exercise.domain.complex && <VisualPanel statement={exercise.start.ast} variable={exercise.domain.variables.find((v) => v.role === 'unknown')?.name} />}
            {!hideHints &&
              settings.calculator !== 'off' &&
              (() => {
                const recipe = calculatorRecipe(exercise, registry.module(exercise.moduleId)?.calculator?.[exercise.generatorId]);
                return recipe && <CalculatorSheet recipe={recipe} />;
              })()}
            {solved && probeRequired && !tracker.current.probeAt && !hideHints && (
              <p className="mt-1 text-sm">
                Hier wäre eine Probe Pflicht (S2) – Quadrieren oder Multiplizieren mit einem Term kann Scheinlösungen erzeugen.{' '}
                <button type="button" className="font-medium text-accent" onClick={runProbe}>
                  Probe ansehen
                </button>
              </p>
            )}
            <Button data-swipe="next" className="mt-3 w-full" onClick={() => onDone(tracker.current.finish(solved))}>
              {nextLabel}
            </Button>
          </div>
        ) : (
          <div className="mt-4">
            <div className="mb-1 text-xs text-muted">
              {phase === 'domain' ? 'Zuerst die Definitionsmenge: D = …' : phase === 'set' ? 'Zum Schluss die Lösungsmenge: L = … (z. B. L = {2; 3} oder ]−3; ∞[ bzw. (−3, ∞))' : 'Nächste Zeile'}
            </div>
            <MathField
              ref={field}
              ariaLabel="Nächste Umformung"
              onEnter={submit}
              onChange={(v) => {
                draftCurrent.current = v;
                persistDraft(lines);
              }}
            />
            {!hideHints && (
              <div className="mt-2 flex justify-between">
                <Button tone="quiet" className="text-sm" onClick={runProbe} data-testid="probe-button">
                  ✓ Probe
                </Button>
                <Button tone="quiet" className="text-sm" onClick={() => setRevealed(true)}>
                  {limit.reveal}
                </Button>
              </div>
            )}
          </div>
        )}
        <div ref={listEnd} />
      </div>
      {!solved && !revealed && (
        <Keypad
          spec={plugin.keypad}
          startPage={startPageOf(exercise)}
          variables={exerciseVariables(exercise)}
          field={() => field.current}
          haptics={settings.haptics}
          onClone={clone}
          onSubmit={submit}
          {...(hideHints ? {} : { onHint: nextHint })}
          busy={busy}
        />
      )}
    </div>
  );
}
