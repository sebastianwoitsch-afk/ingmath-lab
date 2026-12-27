/** Eine Frage innerhalb einer geführten Aufgabe: antippen, Rückmeldung lesen, weiter. */
import { useEffect, useRef, useState } from 'react';
import type { ChoiceTask } from '@core/learning/types';
import { NextUse } from './NextUse';
import { MathStatic, RichText } from '../math/MathStatic';
import { Button } from '../primitives';

interface Props {
  readonly task: ChoiceTask;
  readonly nextLabel: string;
  readonly onWrong: (i: number) => void;
  readonly onRight: (i: number) => void;
  readonly onNext: () => void;
  /** Aufgabe, um die es geht (Verfahrenswahl). */
  readonly show?: string;
  /** „So geht es weiter“ nach der letzten Frage. */
  readonly next?: string | undefined;
}

export function ChoiceStep({ task, nextLabel, onWrong, onRight, onNext, show, next }: Props) {
  const [wrong, setWrong] = useState<readonly number[]>([]);
  const [picked, setPicked] = useState<number>();
  const [last, setLast] = useState<number>();
  const done = picked !== undefined;
  // Auf kleinen Bildschirmen liegt der Knopf sonst unter dem Rand
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (last !== undefined) void end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [last, done]);
  const pick = (i: number) => {
    if (done || wrong.includes(i)) return;
    const o = task.options[i]!;
    setLast(i);
    if (o.correct || o.longer) {
      setPicked(i);
      onRight(i);
      return;
    }
    setWrong([...wrong, i]);
    onWrong(i);
  };
  const said = last === undefined ? undefined : task.options[last]!;
  return (
    <div className="px-4 pb-6" data-testid="choice-step">
      {show && (
        <div className="mt-3 overflow-x-auto rounded-xl border border-line bg-surface px-3 py-2">
          <MathStatic latex={show} className="text-xl" />
        </div>
      )}
      {task.question && (
        <p className="mt-4 font-medium">
          <RichText text={task.question} terms />
        </p>
      )}
      <div className="mt-3 flex flex-col gap-2" role="list" aria-label="Antwortmöglichkeiten">
        {task.options.map((o, i) => {
          const off = wrong.includes(i);
          const hit = picked === i;
          return (
            <button
              key={i}
              type="button"
              role="listitem"
              disabled={done || off}
              onClick={() => pick(i)}
              className={`min-h-12 rounded-xl border px-3 py-2 text-left text-[15px] ${hit ? 'border-ok bg-ok/10' : off ? 'border-bad/40 bg-bad/5 line-through decoration-bad/50 opacity-60' : done ? 'border-line opacity-60' : 'border-line bg-surface'}`}
            >
              <RichText text={o.text} />
            </button>
          );
        })}
      </div>
      {said && (
        <p className={`anim-pop mt-3 rounded-xl border p-2.5 text-sm ${!done ? 'border-bad/40 bg-bad/5' : said.longer ? 'border-warn/40 bg-warn/5' : 'border-ok/40 bg-ok/5'}`} role="status">
          <RichText text={said.feedback} terms />
        </p>
      )}
      {done && <NextUse text={next} />}
      {done && (
        <Button data-swipe="next" className="mt-3 w-full" onClick={onNext}>
          {nextLabel}
        </Button>
      )}
      <div ref={end} className="h-2" />
    </div>
  );
}
