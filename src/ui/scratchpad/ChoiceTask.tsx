/**
 * Auswahlaufgabe (Hypothesen aufstellen, Fehler 1./2. Art deuten, Graph lesen): eine Option
 * antippen. Eine falsche Wahl wird gesperrt und erklärt (mit Fehlerbild); die richtige zeigt
 * die Begründung und die Regel. Tipp: eine falsche Option samt Begründung ausblenden.
 */
import { NextUse } from './NextUse';
import { SizeBar } from './SizedParts';
import { AttemptBadge, useHintGate, useHintLimit } from '../session/limits';
import { FunctionPlot } from '../math/FunctionPlot';
import { useRef, useState } from 'react';
import type { ScratchpadExercise } from '@core/learning/types';
import { useApp } from '../../app/context';
import { signal } from '../feedback/signal';
import { RichText } from '../math/MathStatic';
import { registry } from '../../app/registry';
import { OwnNoteHint } from '../knowledge/Personal';
import { TipCard } from '../session/TipCard';
import { Button } from '../primitives';
import { OutcomeTracker, type ExerciseProps } from '../session/types';
import { asLatex } from '@core/math/types';

export function ChoiceTask({ exercise, onDone, hideHints = false }: ExerciseProps<ScratchpadExercise> & { hideHints?: boolean }) {
  const c = exercise.choice!;
  const { settings } = useApp();
  const tracker = useRef(new OutcomeTracker());
  const [wrong, setWrong] = useState<readonly number[]>([]);
  const [hidden, setHidden] = useState<readonly number[]>([]);
  const [picked, setPicked] = useState<number>();
  const [last, setLast] = useState<number>();
  const correctIndex = c.options.findIndex((o) => o.correct);
  const done = picked !== undefined;

  const choose = (i: number) => {
    if (done || wrong.includes(i)) return;
    const o = c.options[i]!;
    setLast(i);
    tracker.current.lines.push({ latex: asLatex(`\\text{Wahl ${i + 1}}`), verdict: o.correct ? 'equivalent' : 'not-equivalent', bugs: o.bug ? [o.bug] : [], hintLevel: tracker.current.maxHintLevel, at: Date.now() as never });
    if (o.correct) {
      setPicked(i);
      signal('done', settings);
      return;
    }
    tracker.current.wrongSteps++;
    if (o.bug) tracker.current.bugs.add(o.bug);
    setWrong((w) => [...w, i]);
    signal('bad', settings);
  };

  const limit = useHintLimit();
  const gate = useHintGate();
  const hint = () => {
    const candidates = c.options.map((_, i) => i).filter((i) => i !== correctIndex && !wrong.includes(i) && !hidden.includes(i));
    if (!candidates.length || tracker.current.maxHintLevel >= limit.max) return;
    const level = Math.min(3, tracker.current.maxHintLevel + 1) as 1 | 2 | 3;
    const run = () => strike(level, candidates[0]!);
    // Ab dem zweiten Tipp gibt es keinen Lohn mehr – dafür wird nicht zusätzlich kassiert
    if (level === 1) gate.ask(level, run);
    else run();
  };
  const strike = (level: 1 | 2 | 3, option: number) => {
    tracker.current.hint(level);
    setHidden((h) => [...h, option]);
    setLast(option);
  };

  const lastOption = last !== undefined ? c.options[last] : undefined;
  const solved = done && tracker.current.wrongSteps === 0 && tracker.current.maxHintLevel < 2;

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
        {!done && !hideHints && <SizeBar exercise={exercise} />}
        <AttemptBadge wrong={wrong.length} max={1} />
        {c.question && (
          <p className="mt-3 font-medium">
            <RichText text={c.question} terms />
          </p>
        )}
        <div className="mt-3 flex flex-col gap-2" role="list" aria-label="Antwortmöglichkeiten">
          {c.options.map((o, i) => {
            const isWrong = wrong.includes(i) || hidden.includes(i);
            const isRight = done && i === correctIndex;
            return (
              <button
                key={i}
                type="button"
                role="listitem"
                disabled={done || isWrong}
                onClick={() => choose(i)}
                className={`min-h-12 rounded-xl border px-3 py-2 text-left text-[15px] transition ${
                  isRight ? 'border-ok bg-ok/10' : isWrong ? 'border-bad/40 bg-bad/5 opacity-60 line-through decoration-bad/50' : 'border-line bg-surface hover:border-accent'
                }`}
              >
                {o.plot && (
                  <div className="mb-1 w-full">
                    <FunctionPlot spec={o.plot} height={140} />
                  </div>
                )}
                <RichText text={o.text} />
              </button>
            );
          })}
        </div>
        {lastOption && !done && (
          <p className="anim-pop mt-3 rounded-xl border border-bad/40 bg-bad/5 p-2.5 text-sm">
            <RichText text={lastOption.feedback} terms />
          </p>
        )}
        {done && (
          <div className="anim-pop mt-4 rounded-2xl border border-ok/40 bg-ok/5 p-4">
            <div className="font-semibold text-ok">{solved ? 'Richtig.' : 'Jetzt stimmt es.'}</div>
            <p className="mt-1 text-sm">
              <RichText text={c.options[correctIndex]!.feedback} terms />
            </p>
            <p className="mt-2 text-sm text-muted">
              <RichText text={c.explanation} terms />
            </p>
            <NextUse text={hideHints ? undefined : exercise.next} />
            <TipCard lawId={registry.generator(exercise.generatorId)?.tip} />
            <Button data-swipe="next" className="mt-3 w-full" onClick={() => onDone(tracker.current.finish(solved))}>
              Weiter
            </Button>
          </div>
        )}
        {!done && gate.offer}
        {!done && !hideHints && hidden.length > 0 && <OwnNoteHint skills={exercise.skills} />}
        {!done && !hideHints && limit.max > 1 && (
          <button type="button" className="mt-3 text-sm text-accent" onClick={hint}>
            💡 Tipp: eine falsche Antwort streichen
          </button>
        )}
      </div>
    </div>
  );
}
