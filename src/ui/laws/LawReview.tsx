/** Eine Gesetzeskarte abfragen – fünf Fragetypen, Bewertung automatisch. */
import { useMemo, useRef, useState } from 'react';
import { signal } from '../feedback/signal';
import { isAcceptedVerdict } from '@core/cas/verdict';
import type { StepEvaluation } from '@core/cas/types';
import { checkCompletion, lawRating, type LawQuestion } from '@core/knowledge/questions';
import { counterexampleForPattern } from '@core/knowledge/verify';
import type { Law } from '@core/knowledge/types';
import { createRng } from '@core/learning/generator/rng';
import { closestLevel } from '@core/learning/level';
import type { Rating, ScratchpadExercise } from '@core/learning/types';
import { variables } from '@core/math/ast';
import { asLatex, type MathTerm } from '@core/math/types';
import type { LawStateRow } from '@core/persistence/schema';
import { adapter, engine, registry } from '../../app/registry';
import { useApp } from '../../app/context';
import { questionFor } from '../../app/services/laws';
import { CounterexampleView } from '../feedback/StepFeedback';
import { Keypad } from '../keypad/Keypad';
import { useKnowledgeNav } from '../knowledge/nav';
import { MathField, type MathFieldHandle } from '../math/MathField';
import { MathStatic, RichText } from '../math/MathStatic';
import { Button, Chip } from '../primitives';

const KIND_LABEL: Record<LawQuestion['kind'], string> = {
  complete: 'Formel vervollständigen',
  condition: 'Bedingung nennen',
  'true-false': 'Wahr oder falsch?',
  order: 'Herleitung ordnen',
  apply: 'Anwenden',
};
const RATING_TEXT: Record<Rating, string> = { 1: 'Nochmal üben', 2: 'Schwer', 3: 'Gut', 4: 'Leicht' };

/** Mini-Aufgabe für „Anwenden“: ein Schritt aus einem echten Lösungsweg, der dieses Gesetz benutzt. */
function applyTask(law: Law, seed: number): { from: MathTerm; to: MathTerm; ex: ScratchpadExercise } | undefined {
  const gens = law.skills.flatMap((s) => registry.generatorsFor(s, 'scratchpad'));
  const rng = createRng(seed);
  for (let i = 0; i < 12 && gens.length; i++) {
    const gen = rng.pick(gens);
    const plugin = registry.module(gen.moduleId)!;
    // Manche Gesetze kommen erst auf höheren Stufen vor: erst leicht versuchen, dann irgendeine Stufe
    const difficulty = i < 6 ? closestLevel(gen, 2) : rng.pick(gen.difficulties);
    try {
      const ex = gen.generate({ rng: createRng(seed + i * 101), mode: 'scratchpad', difficulty, policy: plugin.numberPolicy(difficulty) });
      if (ex.mode !== 'scratchpad') continue;
      const k = ex.reference.findIndex((s) => s.ruleId && law.rules.includes(s.ruleId));
      if (k < 0) continue;
      return { from: k === 0 ? ex.start : ex.reference[k - 1]!.term, to: ex.reference[k]!.term, ex };
    } catch {
      /* nächster Versuch */
    }
  }
  return undefined;
}

export function LawReview({ law, state, onDone }: { law: Law; state: LawStateRow | undefined; onDone: (rating: Rating, kind: string, ms: number) => void }) {
  const { settings } = useApp();
  const nav = useKnowledgeNav();
  const seed = useRef((Date.now() >>> 0) ^ law.id.length);
  const t0 = useRef(Date.now());
  const [excluded, setExcluded] = useState<string[]>([]);
  const q = useMemo(() => questionFor(law, state, seed.current, excluded), [law, state, excluded]);
  const task = useMemo(() => (q?.kind === 'apply' ? applyTask(law, seed.current) : undefined), [q, law]);
  const [attempts, setAttempts] = useState(0);
  const [result, setResult] = useState<{ correct: boolean }>();
  const [picked, setPicked] = useState<number[]>([]);
  const [choice, setChoice] = useState<number | boolean>();
  const [evaluation, setEvaluation] = useState<StepEvaluation>();
  const field = useRef<MathFieldHandle>(null);
  const plugin = registry.module(law.moduleId)!;

  if (q?.kind === 'apply' && !task && !excluded.includes('apply')) {
    // keine passende Mini-Aufgabe: anderen Fragetyp wählen
    queueMicrotask(() => setExcluded((x) => [...x, 'apply']));
  }
  if (!q) {
    return (
      <div className="p-4 text-sm text-muted">
        Für diese Karte gibt es gerade keine Frage.
        <Button className="mt-3 w-full" onClick={() => onDone(3, 'none', 0)}>
          Weiter
        </Button>
      </div>
    );
  }

  const finish = (correct: boolean, tries = attempts + 1) => {
    setAttempts(tries);
    signal(correct ? 'ok' : 'bad', settings);
    setResult({ correct });
  };
  const wrongOnce = () => {
    const tries = attempts + 1;
    if (tries >= 2) finish(false, tries);
    else setAttempts(tries);
  };

  const submitText = () => {
    const latex = field.current?.getValue().trim();
    if (!latex) return;
    if (q.kind === 'complete') {
      const parsed = adapter.parse(asLatex(latex));
      if (!parsed.ok) return;
      if (checkCompletion(q, parsed.term.ast)) finish(true);
      else wrongOnce();
    } else if (q.kind === 'apply' && task) {
      const ev = engine.evaluateStep({
        previous: task.from,
        current: asLatex(latex),
        lineIndex: 1,
        domain: task.ex.domain,
        targetForms: [],
        bugPatterns: registry.activeBugPatterns([task.ex.moduleId]),
        rules: registry.rulesFor([task.ex.moduleId]),
      });
      setEvaluation(ev);
      const usesLaw = ev.appliedRules.some((r) => law.rules.includes(r)) || ev.verdict === 'equivalent';
      if (isAcceptedVerdict(ev.verdict) && ev.verdict !== 'unchanged' && usesLaw) finish(true);
      else if (ev.verdict !== 'parse-error') wrongOnce();
    }
  };

  // Alle Variablen beider Seiten – fehlen welche auf dem Modul-Keypad, ergänzt es eine Seite „Var“
  const keypadVars = (() => {
    if (q?.kind === 'complete') {
      const given = adapter.parse(q.given);
      return [...new Set([...variables(q.expected), ...(given.ok ? variables(given.term.ast) : [])])].sort();
    }
    if (task) return [...variables(task.from.ast)].sort();
    return ['x', 'a', 'b'];
  })();

  const done = () => onDone(lawRating(!!result?.correct, Math.max(1, attempts), Date.now() - t0.current), q.kind, Date.now() - t0.current);
  const needsField = (q.kind === 'complete' || (q.kind === 'apply' && !!task)) && !result;
  const ce = q.kind === 'true-false' && q.fromBug && result ? counterexampleForPattern(q.fromBug) : undefined;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        <div className="mt-3 flex items-center justify-between gap-2">
          <Chip tone="violet">{KIND_LABEL[q.kind]}</Chip>
          <button type="button" className="text-xs text-muted underline" onClick={() => nav.openLaw(law.id)}>
            {law.code} · {law.title}
          </button>
        </div>

        {q.kind === 'complete' && (
          <div className="mt-4 rounded-2xl border border-line bg-surface p-4 text-center">
            <MathStatic latex={`${q.given}\\;${q.joiner}\\;${result ? q.answer : '\\;?'}`} className="text-2xl" />
            <p className="mt-2 text-xs text-muted">
              <RichText text={law.conditionsText} />
            </p>
          </div>
        )}

        {q.kind === 'apply' && task && (
          <div className="mt-4 rounded-2xl border border-line bg-surface p-4">
            <p className="text-sm">Wende {law.code} genau einmal an:</p>
            <MathStatic latex={task.from.latex} className="mt-2 block text-center text-2xl" />
            {result && <MathStatic latex={`=${task.to.latex}`} className="mt-1 block text-center text-xl text-ok" />}
          </div>
        )}

        {q.kind === 'condition' && (
          <div className="mt-4">
            <MathStatic latex={law.statement} className="block text-center text-xl" />
            <p className="mt-3 text-sm">Unter welcher Bedingung gilt das?</p>
            <div className="mt-2 space-y-2">
              {q.options.map((o, i) => {
                const show = result !== undefined;
                const cls = show ? (o.correct ? 'border-ok bg-ok/10' : choice === i ? 'border-bad bg-bad/10' : 'border-line opacity-60') : 'border-line bg-surface';
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={show}
                    onClick={() => {
                      setChoice(i);
                      finish(o.correct);
                    }}
                    className={`w-full rounded-xl border p-3 text-left text-sm ${cls}`}
                  >
                    <RichText text={o.text} />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {q.kind === 'true-false' && (
          <div className="mt-4">
            {q.context && (
              <p className="mb-3 text-[15px] leading-relaxed" data-testid="claim-context">
                <RichText text={q.context} />
              </p>
            )}
            <div className="rounded-2xl border border-line bg-surface p-4 text-center">
              <MathStatic latex={q.claim} className="text-2xl" />
            </div>
            {!result && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button onClick={() => { setChoice(true); finish(q.isTrue); }}>Wahr</Button>
                <Button tone="ghost" onClick={() => { setChoice(false); finish(!q.isTrue); }}>Falsch</Button>
              </div>
            )}
            {result && q.fromBug && (
              <div className="mt-3 rounded-xl border border-bad/30 bg-bad/5 p-3 text-sm">
                <div className="font-semibold text-bad">Falsch – {q.fromBug.title}</div>
                <p className="mt-1 text-muted">{q.fromBug.misconception}</p>
                <MathStatic latex={q.fromBug.correctLaw} className="mt-1 block text-ok" />
                {ce && <CounterexampleView ce={ce} labels={['links', 'rechts']} />}
              </div>
            )}
          </div>
        )}

        {q.kind === 'order' && (
          <div className="mt-4">
            <p className="text-sm">Tippe die Schritte in der richtigen Reihenfolge an – von {law.code} bis zum Ergebnis.</p>
            <div className="mt-2 space-y-2">
              {q.steps.map((s, i) => {
                const pos = picked.indexOf(i);
                const show = result !== undefined;
                const right = show && pos === s.index;
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={show || pos >= 0}
                    onClick={() => {
                      const next = [...picked, i];
                      setPicked(next);
                      if (next.length === q.steps.length) finish(next.every((k, n) => q.steps[k]!.index === n));
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl border p-2 text-left ${show ? (right ? 'border-ok bg-ok/10' : 'border-bad/50') : pos >= 0 ? 'border-accent bg-accent/10' : 'border-line bg-surface'}`}
                  >
                    <span className="w-5 text-xs text-muted">{pos >= 0 ? pos + 1 : ''}</span>
                    <MathStatic latex={s.latex} className="text-lg" />
                    {show && <span className="ml-auto text-xs text-muted">{s.because}</span>}
                  </button>
                );
              })}
            </div>
            {!result && picked.length > 0 && (
              <Button tone="quiet" className="mt-1 text-sm" onClick={() => setPicked([])}>
                Neu anfangen
              </Button>
            )}
          </div>
        )}

        {needsField && (
          <div className="mt-4">
            <MathField ref={field} ariaLabel="Antwort" onEnter={submitText} />
            {attempts === 1 && <p className="mt-2 text-sm text-warn">Noch nicht – ein Versuch bleibt.</p>}
            {evaluation && !isAcceptedVerdict(evaluation.verdict) && evaluation.note && <p className="mt-1 text-sm text-muted">{evaluation.note}</p>}
          </div>
        )}

        {result && (
          <div className={`anim-pop mt-4 rounded-2xl border p-4 ${result.correct ? 'border-ok/40 bg-ok/10' : 'border-bad/40 bg-bad/5'}`}>
            <div className="font-semibold">{result.correct ? 'Richtig.' : 'Diesmal nicht.'}</div>
            {!result.correct && q.kind === 'complete' && <MathStatic latex={`${q.given}${q.joiner}${q.answer}`} className="mt-1 block" />}
            <p className="mt-1 text-sm text-muted">Nächste Wiederholung: {RATING_TEXT[lawRating(result.correct, Math.max(1, attempts), Date.now() - t0.current)]}</p>
            <Button data-swipe="next" className="mt-3 w-full" onClick={done}>
              Weiter
            </Button>
          </div>
        )}
      </div>
      {needsField && (
        <Keypad
          spec={plugin.keypad}
          variables={keypadVars}
          field={() => field.current}
          haptics={settings.haptics}
          onSubmit={submitText}
          {...(q.kind === 'apply' && task ? { onClone: () => field.current?.setValue(task.from.latex) } : {})}
        />
      )}
    </div>
  );
}
