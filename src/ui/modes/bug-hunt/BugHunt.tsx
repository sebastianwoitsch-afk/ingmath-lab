/** Bug-Hunt: genau eine Zeile ist falsch – finden, verstehen, korrigieren. */
import { startPoint } from '../../../app/services/blitz-text';
import { FunctionPlot } from '../../math/FunctionPlot';
import { useMemo, useRef, useState } from 'react';
import { signal } from '../../feedback/signal';
import { isAcceptedVerdict, isWrongVerdict, negatedLaw } from '@core/cas/verdict';
import type { StepEvaluation } from '@core/cas/types';
import type { BugHuntExercise } from '@core/learning/types';
import { asLatex } from '@core/math/types';
import { engine, registry } from '../../../app/registry';
import { useApp } from '../../../app/context';
import { StepFeedback } from '../../feedback/StepFeedback';
import { Keypad } from '../../keypad/Keypad';
import { MathField, type MathFieldHandle } from '../../math/MathField';
import { MathStatic, RichText } from '../../math/MathStatic';
import { Button } from '../../primitives';
import { exerciseVariables, startPageOf, OutcomeTracker, type ExerciseProps } from '../../session/types';

type Phase = 'find' | 'fix' | 'done';

export function BugHunt({ exercise, onDone }: ExerciseProps<BugHuntExercise>) {
  const { settings } = useApp();
  const plugin = registry.module(exercise.moduleId)!;
  const pattern = registry.bugPattern(exercise.bug);
  const tracker = useRef(new OutcomeTracker());
  const field = useRef<MathFieldHandle>(null);
  const [phase, setPhase] = useState<Phase>('find');
  const [selected, setSelected] = useState<number>();
  const [wrongPicks, setWrongPicks] = useState<number[]>([]);
  const [fixEval, setFixEval] = useState<StepEvaluation>();
  const [solved, setSolved] = useState(false);
  const bugPatterns = useMemo(() => registry.activeBugPatterns([exercise.moduleId]), [exercise.moduleId]);

  const confirmPick = () => {
    if (selected === undefined) return;
    if (selected === exercise.faultyIndex) {
      signal('ok', settings);
      setPhase('fix');
    } else {
      signal('bad', settings);
      tracker.current.wrongSteps++;
      setWrongPicks((w) => [...w, selected]);
      setSelected(undefined);
    }
  };

  const submitFix = () => {
    const latex = field.current?.getValue().trim();
    if (!latex) return;
    const evaluation = engine.evaluateStep({
      previous: exercise.lines[exercise.faultyIndex - 1]!,
      current: asLatex(latex),
      lineIndex: exercise.faultyIndex,
      domain: exercise.domain,
      targetForms: [],
      bugPatterns,
      rules: registry.rulesFor([exercise.moduleId]),
    });
    setFixEval(evaluation);
    if (isAcceptedVerdict(evaluation.verdict)) {
      signal('done', settings);
      setSolved(tracker.current.wrongSteps < 2);
      setPhase('done');
    } else if (isWrongVerdict(evaluation.verdict)) {
      signal('bad', settings);
      tracker.current.wrongSteps++;
      evaluation.bugMatches[0] && tracker.current.bugs.add(evaluation.bugMatches[0].mutation.patternId);
    }
  };

  const giveUp = () => {
    tracker.current.hint(3);
    setPhase('done');
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        {exercise.domain.bindings && (
          <p className="mt-3 rounded-xl bg-surface2 p-2.5 text-[15px]">
            <RichText text={exercise.instruction} terms />
            {exercise.plot && (
              <div className="mt-2">
                <FunctionPlot spec={exercise.plot} />
              </div>
            )}
          </p>
        )}
        {startPoint(exercise.domain) && <p className="mt-3 text-sm text-muted">Gesucht ist die Lösung mit <MathStatic latex={startPoint(exercise.domain)!} />.</p>}
        <p className="mt-3 text-[15px]">
          {phase === 'find' ? 'In genau einer Zeile steckt ein typischer Fehler. Tippe die erste falsche Zeile an.' : phase === 'fix' ? 'Gefunden! Schreibe die Zeile richtig.' : 'Auflösung'}
        </p>
        <ol className="mt-3 space-y-2">
          {exercise.lines.map((l, i) => {
            const isWrongPick = wrongPicks.includes(i);
            const isFaulty = i === exercise.faultyIndex && phase !== 'find';
            const cls = isFaulty
              ? 'border-bad/60 bg-bad/5'
              : isWrongPick
                ? 'border-ok/40 opacity-60'
                : selected === i
                  ? 'border-accent bg-accent/5'
                  : 'border-line bg-surface';
            return (
              <li key={i}>
                <button
                  type="button"
                  disabled={phase !== 'find' || i === 0 || isWrongPick}
                  onClick={() => setSelected(i)}
                  className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition ${cls}`}
                >
                  <span className="w-5 text-xs text-muted">{i === 0 ? '' : i}</span>
                  <MathStatic latex={(i === 0 ? '' : l.kind === 'expression' ? '=' : '\\Leftrightarrow\\;') + l.latex} className="text-xl" />
                  {isWrongPick && <span className="ml-auto text-xs text-ok">stimmt</span>}
                </button>
              </li>
            );
          })}
        </ol>

        {phase === 'find' && (
          <div className="mt-4 flex gap-2">
            <Button className="flex-1" disabled={selected === undefined} onClick={confirmPick}>
              Diese Zeile ist falsch
            </Button>
            <Button tone="quiet" onClick={giveUp}>
              Auflösen
            </Button>
          </div>
        )}
        {wrongPicks.length > 0 && phase === 'find' && <p className="mt-2 text-sm text-muted">Diese Umformung ist korrekt – such weiter.</p>}

        {phase !== 'find' && pattern && (
          <div className="anim-pop mt-4 rounded-xl border border-bad/30 bg-bad/5 p-3 text-sm">
            <div className="font-semibold text-bad">{pattern.title}</div>
            <div>
              <MathStatic latex={negatedLaw(pattern.wrongLaw)} />
            </div>
            <div>
              <MathStatic latex={pattern.correctLaw} className="text-ok" />
            </div>
            <p className="mt-1 text-muted">{pattern.misconception}</p>
          </div>
        )}

        {phase === 'fix' && (
          <div className="mt-4">
            <MathField ref={field} ariaLabel="Korrigierte Zeile" onEnter={submitFix} />
            {fixEval && fixEval.verdict !== 'equivalent' && <StepFeedback evaluation={fixEval} final={false} />}
            <Button tone="quiet" className="mt-1 text-sm" onClick={giveUp}>
              Richtige Zeile zeigen
            </Button>
          </div>
        )}

        {phase === 'done' && (
          <div className="anim-pop mt-4 rounded-2xl border border-ok/40 bg-ok/10 p-4">
            <div className="text-sm text-muted">Richtig wäre zum Beispiel:</div>
            <MathStatic latex={exercise.correctedLine.latex} className="text-xl text-ok" />
            <Button data-swipe="next" className="mt-3 w-full" onClick={() => onDone(tracker.current.finish(solved))}>
              Weiter
            </Button>
          </div>
        )}
      </div>
      {phase === 'fix' && (
        <Keypad
          spec={plugin.keypad}
          startPage={startPageOf(exercise)}
          variables={exerciseVariables(exercise)}
          field={() => field.current}
          haptics={settings.haptics}
          onClone={() => field.current?.setValue(exercise.lines[exercise.faultyIndex]!.latex)}
          onSubmit={submitFix}
        />
      )}
    </div>
  );
}
