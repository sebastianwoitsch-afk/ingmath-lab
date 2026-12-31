/**
 * Lückentext-Lösungsweg: Ein vollständiger Weg, in dem einzelne Zeilen fehlen.
 * Über jeder Lücke steht das Gesetz, das dort angewandt wird – man lernt den
 * Ablauf, bevor man ihn auf dem leeren Schmierblatt allein schafft.
 */
import { FunctionPlot } from '../../math/FunctionPlot';
import { normalizeDecimalComma, shapeKey, valueHead } from '@core/cas/value-line';
import { useMemo, useRef, useState } from 'react';
import { signal } from '../../feedback/signal';
import { isAcceptedVerdict, isWrongVerdict } from '@core/cas/verdict';
import type { StepEvaluation } from '@core/cas/types';
import type { GapFillExercise } from '@core/learning/types';
import { key } from '@core/math/ast';
import { normalize } from '@core/math/normalize';
import { odeText } from '@core/math/ode';
import { asLatex, type MathTerm } from '@core/math/types';
import { adapter, engine, registry } from '../../../app/registry';
import { useApp } from '../../../app/context';
import { StepFeedback } from '../../feedback/StepFeedback';
import { Keypad } from '../../keypad/Keypad';
import { useKnowledgeNav } from '../../knowledge/nav';
import { MathField, type MathFieldHandle } from '../../math/MathField';
import { MathStatic, RichText } from '../../math/MathStatic';
import { WhyLine } from '../../knowledge/WhyLine';
import { Button } from '../../primitives';
import { exerciseVariables, startPageOf, OutcomeTracker, type ExerciseProps } from '../../session/types';

interface Filled {
  readonly term: MathTerm;
  readonly revealed: boolean;
}

export function GapFill({ exercise, onDone }: ExerciseProps<GapFillExercise>) {
  const { settings } = useApp();
  const nav = useKnowledgeNav();
  const plugin = registry.module(exercise.moduleId)!;
  const tracker = useRef(new OutcomeTracker());
  const field = useRef<MathFieldHandle>(null);
  const bugPatterns = useMemo(() => registry.activeBugPatterns([exercise.moduleId]), [exercise.moduleId]);
  const rules = useMemo(() => registry.rulesFor([exercise.moduleId]), [exercise.moduleId]);
  const [filled, setFilled] = useState<ReadonlyMap<number, Filled>>(new Map());
  const [evaluation, setEvaluation] = useState<StepEvaluation>();
  const [note, setNote] = useState<string>();

  const active = exercise.gaps.find((g) => !filled.has(g));
  const last = exercise.lines.length - 1;
  const lineAt = (i: number): MathTerm => filled.get(i)?.term ?? exercise.lines[i]!;
  const done = active === undefined;

  const submit = () => {
    if (active === undefined) return;
    const latex = field.current?.getValue().trim();
    if (!latex) return;
    const previous = lineAt(active - 1);
    const ev = engine.evaluateStep({
      previous,
      current: asLatex(latex),
      lineIndex: active,
      domain: exercise.domain,
      targetForms: active === last ? exercise.targetForms : [],
      bugPatterns,
      rules,
      origin: exercise.lines[0]!,
    });
    const t = tracker.current;
    t.lines.push({ latex: asLatex(latex), verdict: ev.verdict, bugs: ev.bugMatches.map((b) => b.mutation.patternId), hintLevel: t.maxHintLevel, at: Date.now() as never });
    setEvaluation(ev);
    setNote(undefined);
    if (isWrongVerdict(ev.verdict)) {
      signal('bad', settings);
      t.wrongSteps++;
      const top = ev.bugMatches[0];
      if (top) t.bugs.add(top.mutation.patternId);
      return;
    }
    if (!isAcceptedVerdict(ev.verdict)) return;
    const valued = !!exercise.domain.bindings;
    const parsed = adapter.parse(asLatex(valued ? normalizeDecimalComma(latex) : odeText(latex, exercise.domain.ode)));
    if (!parsed.ok) return;
    // Sachaufgaben: alle Zeilen haben denselben Wert – die Lücke verlangt aber genau diesen Schritt
    if (valued && active !== last && shapeKey(valueHead(parsed.term.ast)) !== shapeKey(exercise.lines[active]!.ast)) {
      const rule = registry.rule(exercise.ruleIds[active - 1]!)?.name;
      setNote(`Der Wert stimmt, aber hier ist ein bestimmter Schritt gefragt${rule ? `: „${rule}“` : ''}. Rechne noch nicht weiter als nötig.`);
      return;
    }
    // Eine Lücke ist ein Umformungsschritt – die Vorzeile abzuschreiben zählt nicht.
    if (key(normalize(parsed.term.ast)) === key(normalize(previous.ast)) && key(normalize(previous.ast)) !== key(normalize(exercise.lines[active]!.ast))) {
      setNote('Das ist noch die Zeile darüber – wende das angegebene Gesetz an.');
      return;
    }
    if (active === last && !ev.targetForm.satisfied) {
      setNote('Richtig umgeformt, aber noch nicht in der verlangten Endform.');
      return;
    }
    signal(exercise.gaps.filter((g) => !filled.has(g)).length === 1 ? 'done' : 'ok', settings);
    setFilled((m) => new Map(m).set(active, { term: parsed.term, revealed: false }));
    setEvaluation(undefined);
    field.current?.setValue('');
  };

  const reveal = () => {
    if (active === undefined) return;
    tracker.current.hint(3);
    setFilled((m) => new Map(m).set(active, { term: exercise.lines[active]!, revealed: true }));
    setEvaluation(undefined);
    setNote(undefined);
    field.current?.setValue('');
  };

  const revealedCount = [...filled.values()].filter((f) => f.revealed).length;
  const solved = done && revealedCount === 0 && tracker.current.wrongSteps < 2;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        <p className="mt-3 text-[15px]">
          <RichText text={exercise.instruction} terms />
          {exercise.plot && (
            <div className="mt-2">
              <FunctionPlot spec={exercise.plot} />
            </div>
          )}
        </p>
        <p className="mt-1 text-sm text-muted">
          Lückentext: {exercise.gaps.length} {exercise.gaps.length === 1 ? 'Zeile fehlt' : 'Zeilen fehlen'}. Über jeder Lücke steht das Gesetz für diesen Schritt.
        </p>
        <ol className="mt-3 space-y-1.5" aria-label="Lösungsweg">
          {exercise.lines.map((l, i) => {
            const rule = i > 0 ? registry.rule(exercise.ruleIds[i - 1]!) : undefined;
            const law = rule ? registry.lawsForRule(rule.id)[0] : undefined;
            const isGap = exercise.gaps.includes(i);
            const f = filled.get(i);
            const isActive = i === active;
            return (
              <li key={i}>
                {rule && (
                  <div className="ml-7 flex items-center gap-1.5 text-xs text-muted">
                    <span aria-hidden>↓</span>
                    {law ? (
                      <button type="button" className="rounded-full border border-line px-2 py-0.5 hover:border-accent" onClick={() => nav.openLaw(law.id)}>
                        {law.code} · {rule.name}
                      </button>
                    ) : (
                      <span>{rule.name}</span>
                    )}
                  </div>
                )}
                {rule && isGap && !f && isActive && (
                  <div className="ml-7">
                    <WhyLine ruleId={rule.id} />
                  </div>
                )}
                <div
                  className={`flex min-h-12 items-center gap-3 rounded-xl border px-3 py-2 ${
                    isActive ? 'border-accent bg-accent/5' : isGap && f ? (f.revealed ? 'border-warn/50 bg-warn/5' : 'border-ok/50 bg-ok/5') : isGap ? 'border-dashed border-line' : 'border-line bg-surface'
                  }`}
                >
                  <span className="w-4 text-xs text-muted">{i === 0 ? '' : i}</span>
                  {!isGap || f ? (
                    <MathStatic latex={(i === 0 ? '' : (f?.term ?? l).kind === 'expression' ? '=' : '\\Leftrightarrow\\;') + (f?.term ?? l).latex} className="text-xl" />
                  ) : (
                    <span className="text-sm text-muted">{isActive ? 'hier eintragen ↓' : '…'}</span>
                  )}
                  {f && <span className={`ml-auto text-xs ${f.revealed ? 'text-warn' : 'text-ok'}`}>{f.revealed ? 'gezeigt' : '✓'}</span>}
                </div>
              </li>
            );
          })}
        </ol>

        {!done && (
          <div className="mt-4">
            <MathField ref={field} ariaLabel={`Zeile ${active}`} onEnter={submit} />
            {evaluation && !isAcceptedVerdict(evaluation.verdict) && <StepFeedback evaluation={evaluation} final={false} showProgress={false} />}
            {note && <p className="mt-2 rounded-xl border border-warn/40 bg-warn/5 p-2 text-sm">{note}</p>}
            <Button tone="quiet" className="mt-1 text-sm" onClick={reveal}>
              Diese Zeile zeigen
            </Button>
          </div>
        )}

        {done && (
          <div className="anim-pop mt-4 rounded-2xl border border-ok/40 bg-ok/10 p-4">
            <div className="font-semibold">{revealedCount === 0 ? 'Lückenlos!' : `Fertig – ${revealedCount} ${revealedCount === 1 ? 'Zeile' : 'Zeilen'} gezeigt.`}</div>
            <p className="mt-1 text-sm text-muted">Nächstes Mal: denselben Weg auf dem leeren Schmierblatt.</p>
            <Button data-swipe="next" className="mt-3 w-full" onClick={() => onDone(tracker.current.finish(solved))}>
              Weiter
            </Button>
          </div>
        )}
      </div>
      {!done && (
        <Keypad
          spec={plugin.keypad}
          startPage={startPageOf(exercise)}
          variables={exerciseVariables(exercise)}
          field={() => field.current}
          haptics={settings.haptics}
          onClone={() => field.current?.setValue(lineAt((active ?? 1) - 1).latex)}
          onSubmit={submit}
        />
      )}
    </div>
  );
}
