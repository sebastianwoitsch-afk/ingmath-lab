/** Wählt zur Aufgabenform die passende Ansicht. */
import type { Exercise } from '@core/learning/types';
import type { ExerciseOutcome } from '../../app/services/progress';
import { Blitz } from '../modes/blitz/Blitz';
import { BugHunt } from '../modes/bug-hunt/BugHunt';
import { GapFill } from '../modes/gap-fill/GapFill';
import { Scratchpad } from '../scratchpad/Scratchpad';

export function ExerciseView({ exercise, onDone }: { exercise: Exercise; onDone: (o: ExerciseOutcome) => void }) {
  switch (exercise.mode) {
    case 'scratchpad':
    case 'target-challenge':
      return <Scratchpad key={exercise.id} exercise={exercise} onDone={onDone} />;
    case 'bug-hunt':
      return <BugHunt key={exercise.id} exercise={exercise} onDone={onDone} />;
    case 'blitz':
      return <Blitz key={exercise.id} exercise={exercise} onDone={onDone} />;
    case 'gap-fill':
      return <GapFill key={exercise.id} exercise={exercise} onDone={onDone} />;
  }
}
