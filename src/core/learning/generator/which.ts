/** Auswahl „Welche Zeile stimmt?“: eine richtige Zeile, die übrigen tragen je einen benannten Denkfehler. */
import type { BugPatternId } from '../../ids';
import type { Rng, TaskCore } from '../types';
import { tx } from './ask';
import { choiceCore, shuffle } from './choice';

/** Antwort als LaTeX; mit „§“ am Anfang ist es Fließtext. */
export type Line = readonly [answer: string, feedback: string, bug?: BugPatternId];
const show = (s: string): string => (s.startsWith('§') ? s.slice(1) : tx(s));

export const which = (rng: Rng, instruction: string, right: Line, wrong: readonly Line[], explanation: string, question = 'Welche Zeile stimmt?'): TaskCore =>
  choiceCore({
    instruction,
    question,
    options: shuffle(rng, [
      { text: show(right[0]), correct: true, feedback: `Richtig. ${right[1]}` },
      ...wrong.map(([answer, feedback, bug]) => ({ text: show(answer), correct: false, feedback, ...(bug ? { bug } : {}) })),
    ]),
    explanation,
  });

/** Gemeinsame Angaben aller Auswahlaufgaben. */
export const WHICH = { modes: ['scratchpad'], strategy: [] } as const;
