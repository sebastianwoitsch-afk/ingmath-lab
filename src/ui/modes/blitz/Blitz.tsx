/** Blitz-Diagnose: schnelle Entscheidungen mit Zeitbalken, kaum Tippen. */
import { FunctionPlot } from '../../math/FunctionPlot';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../../app/context';
import { signal } from '../../feedback/signal';
import type { BlitzExercise, BlitzOption } from '@core/learning/types';
import { registry } from '../../../app/registry';
import { blitzPrompt, startPoint } from '../../../app/services/blitz-text';
import { asLatex } from '@core/math/types';
import { MathStatic, RichText } from '../../math/MathStatic';
import { Button } from '../../primitives';
import { OutcomeTracker, type ExerciseProps } from '../../session/types';
import { useKnowledgeNav } from '../../knowledge/nav';
import { TRICK_SECONDS } from '@modules/fractions-terms/generators/mental';

/** Gleichung und Folgezeile untereinander: Nebeneinander passen sie auf keinem Handy. */
const Stacked = ({ a, b }: { a: string; b: string }) => (
  <div className="space-y-1">
    <MathStatic latex={a} className="!text-xl" />
    <div className="text-muted" aria-hidden>↓</div>
    <MathStatic latex={b} className="!text-xl" />
  </div>
);

export function Blitz({ exercise, onDone }: ExerciseProps<BlitzExercise>) {
  const { settings } = useApp();
  const tracker = useRef(new OutcomeTracker());
  const q = exercise.question;
  const [answer, setAnswer] = useState<{ correct: boolean; option?: BlitzOption; timeout?: boolean }>();
  const [left, setLeft] = useState(1);
  const usedMs = useRef(0);

  // Zeit läuft nur, solange nichts darüber liegt (Lexikon, Wissenskarte, Symbolblatt)
  const { covered } = useKnowledgeNav();
  const coveredRef = useRef(covered);
  coveredRef.current = covered;
  useEffect(() => {
    if (answer) return;
    let used = 0;
    let last = Date.now();
    const id = setInterval(() => {
      const now = Date.now();
      if (!coveredRef.current) used += now - last;
      usedMs.current = used;
      last = now;
      const f = 1 - used / exercise.timeBudgetMs;
      setLeft(Math.max(0, f));
      if (f <= 0) {
        clearInterval(id);
        setAnswer({ correct: false, timeout: true });
      }
    }, 100);
    return () => clearInterval(id);
  }, [answer, exercise.timeBudgetMs]);

  const choose = (correct: boolean, option?: BlitzOption) => {
    if (answer) return;
    if (!correct) {
      tracker.current.wrongSteps++;
      if (option?.fromBug) tracker.current.bugs.add(option.fromBug);
      // Für den Rückblick: welche Antwort es war
      const n = option && q.kind !== 'true-false' ? q.options.indexOf(option) + 1 : 0;
      if (n) tracker.current.lines.push({ latex: asLatex(`\\text{Wahl ${n}}`), verdict: 'not-equivalent', bugs: option!.fromBug ? [option!.fromBug] : [], hintLevel: 0, at: Date.now() as never });
    }
    signal(correct ? 'ok' : 'bad', settings);
    setAnswer({ correct, ...(option ? { option } : {}) });
  };

  // Sachaufgaben (Stochastik): Werte statt Terme
  const valued = !!exercise.domain.bindings;
  const prompt = blitzPrompt(exercise);
  const trap = answer?.option?.fromBug ?? (answer && q.kind === 'true-false' ? q.fromBug : undefined);
  const bug = trap ? registry.bugPattern(trap) : undefined;

  return (
    <div className="h-full overflow-y-auto px-4 pb-6">
      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface2">
        <div className={`h-full ${left > 0.3 ? 'bg-accent' : 'bg-warn'} transition-[width] duration-100`} style={{ width: `${left * 100}%` }} />
      </div>
      {valued && (
        <p className="mt-4 rounded-xl bg-surface2 p-2.5 text-sm">
          <RichText text={exercise.instruction} terms />
          {exercise.plot && (
            <div className="mt-2">
              <FunctionPlot spec={exercise.plot} />
            </div>
          )}
        </p>
      )}
      <p className="mt-4 text-[15px] font-medium">{prompt}</p>

      <div className="mt-3 rounded-2xl border border-line bg-surface p-4 text-center">
        {q.kind === 'which-equivalent' && <MathStatic latex={q.stem.latex} className="!text-2xl" />}
        {q.kind === 'which-law' && (exercise.domain.ode ? <Stacked a={q.from.latex} b={q.to.latex} /> : <MathStatic latex={`${q.from.latex}\\;\\longrightarrow\\;${q.to.latex}`} className="!text-xl" />)}
        {q.kind === 'true-false' && (exercise.domain.ode && q.equivalence ? <Stacked a={q.equivalence.left.latex} b={q.equivalence.right.latex} /> : <MathStatic latex={q.claim.latex} className="!text-2xl" />)}
        {q.kind !== 'which-law' && startPoint(exercise.domain) && <p className="mt-2 text-sm text-muted">Startpunkt: <MathStatic latex={startPoint(exercise.domain)!} /></p>}
      </div>

      <div className="mt-4 grid gap-2">
        {q.kind === 'true-false' ? (
          <div className="grid grid-cols-2 gap-2">
            {[true, false].map((v) => (
              <button
                key={String(v)}
                type="button"
                onClick={() => choose(v === q.isTrue)}
                className={`min-h-14 rounded-2xl border text-lg font-semibold ${answer && v === q.isTrue ? 'border-ok bg-ok/10 text-ok' : 'border-line bg-surface'}`}
              >
                {v ? 'Stimmt' : 'Stimmt nicht'}
              </button>
            ))}
          </div>
        ) : (
          q.options.map((o) => {
            const state = !answer ? '' : o.correct ? 'border-ok bg-ok/10' : answer.option?.id === o.id ? 'border-bad bg-bad/10' : 'opacity-50';
            return (
              <button key={o.id} type="button" onClick={() => choose(o.correct, o)} className={`min-h-14 rounded-2xl border border-line bg-surface px-4 py-2 text-left transition ${state}`}>
                {'latex' in o.content ? <MathStatic latex={o.content.latex} className="!text-xl" /> : <span className="text-[15px]">{o.content.text}</span>}
              </button>
            );
          })
        )}
      </div>

      {answer && (
        <div className={`anim-pop mt-4 rounded-2xl border p-4 ${answer.correct ? 'border-ok/40 bg-ok/10' : 'border-bad/40 bg-bad/5'}`}>
          <div className={`font-semibold ${answer.correct ? 'text-ok' : 'text-bad'}`}>{answer.correct ? 'Richtig!' : answer.timeout ? 'Zeit abgelaufen.' : 'Leider falsch.'}</div>
          {answer.correct && exercise.skills.includes('fr.mental-tricks' as never) && (
            <p className="mt-1 text-sm">
              {(() => {
                const sec = Math.round(usedMs.current / 100) / 10;
                const target = TRICK_SECONDS[exercise.difficulty];
                const trick = registry.generator(exercise.generatorId)?.title ?? 'Trick';
                return sec <= target ? `${trick}: in ${sec.toLocaleString('de-DE')} s – unter dem Richtwert von ${target} s.` : `${trick}: ${sec.toLocaleString('de-DE')} s, Richtwert ${target} s – den Trick noch einmal üben.`;
              })()}
            </p>
          )}
          {q.kind === 'true-false' && !q.isTrue && q.truth && (
            <p className="mt-1 text-sm">
              Richtig wäre <MathStatic latex={q.truth.latex} />
            </p>
          )}
          {bug && (
            <div className="mt-2 text-sm">
              <div className="font-medium">{bug.title}</div>
              <MathStatic latex={bug.correctLaw} className="text-ok" />
              <p className="text-muted">{bug.misconception}</p>
            </div>
          )}
          {q.kind === 'which-law' && !answer.correct && (
            <p className="mt-1 text-sm text-muted">
              Richtig: {q.options.find((o) => o.correct && 'text' in o.content)?.content && (q.options.find((o) => o.correct)!.content as { text: string }).text}
            </p>
          )}
          <Button data-swipe="next" className="mt-3 w-full" onClick={() => onDone(tracker.current.finish(answer.correct))}>
            Weiter
          </Button>
        </div>
      )}
    </div>
  );
}
