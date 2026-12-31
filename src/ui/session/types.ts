import { hasLaplace } from '@core/math/laplace';
import type { BugPatternId, EpochMs } from '@core/ids';
import { variables } from '@core/math/ast';
import type { Exercise } from '@core/learning/types';
import type { AttemptLine } from '@core/persistence/schema';
import type { ExerciseOutcome } from '../../app/services/progress';

export interface ExerciseProps<E extends Exercise = Exercise> {
  readonly exercise: E;
  readonly onDone: (o: ExerciseOutcome) => void;
}

/** Sammelt die Messwerte eines Versuchs. */
export class OutcomeTracker {
  readonly startedAt = Date.now() as EpochMs;
  wrongSteps = 0;
  maxHintLevel: 0 | 1 | 2 | 3 = 0;
  readonly bugs = new Set<BugPatternId>();
  readonly lines: AttemptLine[] = [];
  probeEligible = false;
  probeAt: EpochMs | undefined;

  hint(level: 1 | 2 | 3): void {
    if (level > this.maxHintLevel) this.maxHintLevel = level;
  }
  finish(solved: boolean): ExerciseOutcome {
    return {
      solved,
      wrongSteps: this.wrongSteps,
      maxHintLevel: this.maxHintLevel,
      bugs: [...this.bugs],
      lines: this.lines,
      startedAt: this.startedAt,
      finishedAt: Date.now() as EpochMs,
      ...(this.probeEligible ? { probeEligible: true } : {}),
      ...(this.probeAt ? { probeAt: this.probeAt } : {}),
    };
  }
}

/** Variablen einer Aufgabe für die Keypad-Slots. */
export function exerciseVariables(e: Exercise): string[] {
  // Sachaufgaben: die gebundenen Größen der Startzeile (P(E), N, R_S) als Tasten
  if (e.domain.bindings) {
    const first = e.mode === 'scratchpad' || e.mode === 'target-challenge' ? e.start.ast : e.mode === 'bug-hunt' || e.mode === 'gap-fill' ? e.lines[0]!.ast : undefined;
    return first ? [...variables(first)].slice(0, 3) : [];
  }
  const fromDomain = e.domain.variables.map((v) => v.name);
  const start = e.mode === 'scratchpad' || e.mode === 'target-challenge' ? [...variables(e.start.ast)] : e.mode === 'bug-hunt' || e.mode === 'gap-fill' ? [...variables(e.lines[0]!.ast)] : [];
  const used = [...new Set([...start, ...fromDomain])].filter((v) => start.includes(v) || start.length === 0);
  // ℒ-Aufgaben kennen nur s und t, x und a wären dort im Weg
  if (startPageOf(e)) return used;
  return [...new Set([...used, 'x', 'a', 'b'])].slice(0, 3);
}
/** Tastaturseite, mit der eine Aufgabe beginnt, wenn die Startseite nicht passt. */
export function startPageOf(e: Exercise): string | undefined {
  const first = e.mode === 'scratchpad' || e.mode === 'target-challenge' ? e.start.ast : e.mode === 'bug-hunt' || e.mode === 'gap-fill' ? e.lines[0]?.ast : undefined;
  return first && hasLaplace(first) ? 'laplace' : undefined;
}
