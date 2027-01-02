/**
 * Jagdaufgaben („Fehlerfallen“): Eine kurze Frage, bei der genau ein typischer Fehler lockt.
 * Sie gehören zu den Nebelwesen und kommen nie in den normalen Lernplan.
 */
import type { BugPatternId, GeneratorId, ModuleId, SkillId } from '../../ids';
import type { ExerciseGenerator, Rng, TaskCore } from '../types';
import { choiceCore } from './choice';
import { defineGenerator } from './factory';

export interface TrapText {
  /** Aufgabentext, Formeln in \( … \). */
  readonly ask: string;
  /** Ausgangsterm (LaTeX): damit prüfen die Tests, dass `right` stimmt und alles andere falsch ist. */
  readonly from?: string;
  /** Richtige Antwort und Antwort mit dem Fehler, beide als LaTeX. */
  readonly right: string;
  readonly wrong: string;
  /** Weitere falsche Antworten mit Rückmeldung; `same` heißt: Auch dahinter steckt dieses Fehlermuster. */
  readonly also?: readonly (readonly [latex: string, feedback: string, same?: 'same'])[];
  /** Was an der Falle falsch ist – bezogen auf diese Zahlen. */
  readonly slip: string;
  /** Rechenweg zur richtigen Antwort. */
  readonly why: string;
}

export interface TrapSpec {
  readonly id: GeneratorId;
  readonly bug: BugPatternId;
  readonly skill: SkillId;
  /** `big` = dieselbe Falle mit großen Zahlen. */
  readonly make: (rng: Rng, big: boolean) => TrapText;
  /** Gibt es die Falle auch mit großen Zahlen? */
  readonly big?: true;
}

/** Zum Prüfen: Text einer Falle ohne Mischen. */
export const trapTexts = new Map<GeneratorId, TrapSpec['make']>();

const m = (latex: string): string => `\\(${latex}\\)`;

export function defineTrap(moduleId: ModuleId, t: TrapSpec): ExerciseGenerator {
  trapTexts.set(t.id, t.make);
  const core = (rng: Rng, big: boolean): TaskCore => {
    const x = t.make(rng, big);
    return choiceCore({
      instruction: x.ask,
      options: rng.shuffle([
        { text: m(x.right), correct: true, feedback: `Richtig. ${x.why}` },
        { text: m(x.wrong), correct: false, feedback: x.slip, bug: t.bug },
        ...(x.also ?? []).map(([latex, feedback, same]) => ({ text: m(latex), correct: false, feedback, ...(same && { bug: t.bug }) })),
      ]),
      explanation: x.why,
    });
  };
  return defineGenerator(
    {
      id: t.id,
      moduleId,
      skills: [t.skill],
      modes: ['scratchpad'],
      difficulties: [1, 2, 3, 4, 5],
      provokes: [t.bug],
      strategy: [],
      makeCore: (rng) => core(rng, false),
      ...(t.big ? { sized: { big: (rng) => core(rng, true) } } : {}),
    },
    { lawPool: [], bugPatterns: () => [], lookup: () => undefined },
  );
}
