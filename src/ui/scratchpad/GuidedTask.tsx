/**
 * Geführte Aufgabe. Sachaufgabe: Gesucht, Ansatz, Rechnen, Antwort. Verfahrenswahl: Verfahren, Rechnen.
 * Gerechnet wird auf dem gewohnten Schmierblatt, mit dem eigenen Ansatz als erster Zeile.
 */
import { useRef, useState } from 'react';
import type { BugPatternId } from '@core/ids';
import type { ChoiceTask, ScratchpadExercise } from '@core/learning/types';
import type { MathTerm } from '@core/math/types';
import { useApp } from '../../app/context';
import { pickLine, setupLine } from '../../app/services/guide-lines';
import { loadGuide, saveGuide, type GuideDraft } from '../../app/services/resume';
import { signal } from '../feedback/signal';
import { RichText } from '../math/MathStatic';
import { AttemptBadge } from '../session/limits';
import { OutcomeTracker, type ExerciseProps } from '../session/types';
import { ChoiceStep } from './ChoiceStep';
import { LinePad } from './Scratchpad';
import { SetupStep, setupTerm } from './SetupStep';
import { TableTask } from './TableTask';

type Step = GuideDraft['step'];

export function GuidedTask({ exercise, onDone, hideHints = false }: ExerciseProps<ScratchpadExercise> & { hideHints?: boolean }) {
  const g = exercise.guide!;
  const { settings } = useApp();
  const [draft] = useState(() => (hideHints ? undefined : loadGuide(exercise.id)));
  const tracker = useRef<OutcomeTracker>(null as never);
  if (!tracker.current) {
    const t = new OutcomeTracker();
    if (draft) {
      t.wrongSteps = draft.wrongSteps;
      t.maxHintLevel = draft.hintLevel;
      draft.bugs.forEach((b) => t.bugs.add(b as BugPatternId));
      t.lines.push(...draft.lines);
    }
    tracker.current = t;
  }
  const [step, setStep] = useState<Step>(draft?.step ?? 'before');
  const [setup, setSetup] = useState<readonly string[]>(draft?.setup ?? []);
  const [from, setFrom] = useState<MathTerm | undefined>(() => (draft && g.setup && draft.step !== 'setup' && draft.step !== 'before' ? setupTerm(draft.setup) : undefined));
  const [padSolved, setPadSolved] = useState(draft?.solved ?? false);
  const [picksWrong, setPicksWrong] = useState(0);
  const [, redraw] = useState(0);

  const save = (s: Step, lines = setup, solved = padSolved) => {
    const t = tracker.current;
    if (!hideHints) saveGuide({ exerciseId: exercise.id, step: s, setup: lines, wrongSteps: t.wrongSteps, hintLevel: t.maxHintLevel, bugs: [...t.bugs], lines: t.lines, solved });
  };
  const go = (s: Step, lines = setup, solved = padSolved) => {
    setStep(s);
    save(s, lines, solved);
  };

  const answer = (at: 'before' | 'after', task: ChoiceTask, i: number, right: boolean) => {
    const t = tracker.current;
    const bug = task.options[i]!.bug;
    t.lines.push({ latex: pickLine(at, i), verdict: right ? 'equivalent' : 'not-equivalent', bugs: !right && bug ? [bug] : [], hintLevel: t.maxHintLevel, at: Date.now() as never });
    if (!right) {
      t.wrongSteps++;
      if (bug) t.bugs.add(bug);
      setPicksWrong((n) => n + 1);
    }
    signal(right ? (at === 'after' ? 'done' : 'ok') : 'bad', settings);
    save(at);
    redraw((n) => n + 1);
  };
  /** Ohne Hinweise (Klausur) zählt auch jede falsche Wahl. */
  const finish = (solved: boolean) => onDone(tracker.current.finish(solved && !(hideHints && picksWrong > 0)));

  const steps: readonly Step[] = ['before', ...(g.setup ? (['setup'] as const) : []), 'pad', ...(g.after ? (['after'] as const) : [])];
  const at = steps.indexOf(step);
  const pad = { exercise, hideHints, shared: tracker.current };

  const head = (
    <>
      <p className="px-4 pt-3 text-[15px]">
        <RichText text={exercise.instruction} terms />
      </p>
      <div className="px-4">
        <AttemptBadge wrong={tracker.current.wrongSteps} />
      </div>
    </>
  );

  return (
    <div className="flex h-full min-h-0 flex-col" data-testid="guided">
      <ol className="flex shrink-0 gap-1 border-b border-line/60 px-3 py-1.5 text-xs" aria-label="Schritte">
        {g.labels.map((l, i) => (
          <li key={l} aria-current={i === at ? 'step' : undefined} className={`flex min-w-0 flex-1 items-center justify-center gap-1 rounded-lg px-1 py-1 ${i === at ? 'bg-accent/15 font-semibold text-accent' : i < at ? 'text-ok' : 'text-muted'}`}>
            <span aria-hidden>{i < at ? '✓' : i + 1}</span>
            <span className="truncate">{l}</span>
          </li>
        ))}
      </ol>
      {step === 'before' && (
        <div className="min-h-0 flex-1 overflow-y-auto">
          {head}
          <ChoiceStep
            task={g.before}
            {...(!g.setup && !exercise.table ? { show: exercise.start.latex } : {})}
            nextLabel={g.setup ? 'Weiter zum Ansatz' : 'Weiter zum Rechnen'}
            onWrong={(i) => answer('before', g.before, i, false)}
            onRight={(i) => answer('before', g.before, i, true)}
            onNext={() => go(g.setup ? 'setup' : 'pad')}
          />
        </div>
      )}
      {step === 'setup' && (
        <>
          <div className="max-h-[38%] shrink-0 overflow-y-auto border-b border-line/60 pb-2">{head}</div>
          <SetupStep
            exercise={exercise}
            hideHints={hideHints}
            saved={setup}
            onSaved={(lines) => {
              setSetup(lines);
              save('setup', lines);
            }}
            onWrong={(latex, bug) => {
              const t = tracker.current;
              t.wrongSteps++;
              if (bug) t.bugs.add(bug);
              t.lines.push({ latex: setupLine(latex), verdict: 'not-equivalent', bugs: bug ? [bug] : [], hintLevel: t.maxHintLevel, at: Date.now() as never });
              save('setup');
              redraw((n) => n + 1);
            }}
            onHint={(n) => tracker.current.hint(n)}
            onReady={(term, lines) => {
              setFrom(term);
              go('pad', lines);
            }}
          />
        </>
      )}
      {step === 'pad' && (
        <div className="min-h-0 flex-1">
          {exercise.table ? (
            <TableTask {...pad} onDone={(o) => finish(o.solved)} />
          ) : (
            <LinePad
              {...pad}
              {...(from ? { from } : {})}
              {...(g.after ? { solvedText: 'Fertig gerechnet. Jetzt fehlt noch die Antwort.', nextLabel: 'Weiter zur Antwort' } : {})}
              onDone={(o) => {
                if (!g.after) return finish(o.solved);
                setPadSolved(o.solved);
                go('after', setup, o.solved);
              }}
            />
          )}
        </div>
      )}
      {step === 'after' && g.after && (
        <div className="min-h-0 flex-1 overflow-y-auto">
          {head}
          <ChoiceStep
            task={g.after}
            show={exercise.reference.at(-1)!.term.latex}
            nextLabel="Weiter"
            next={hideHints ? undefined : exercise.next}
            onWrong={(i) => answer('after', g.after!, i, false)}
            onRight={(i) => answer('after', g.after!, i, true)}
            onNext={() => finish(padSolved)}
          />
        </div>
      )}
    </div>
  );
}
