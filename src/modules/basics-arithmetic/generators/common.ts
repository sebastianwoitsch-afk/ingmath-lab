/** Gemeinsames der Aufgabentypen im Grundrechnen. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { askCore, dec, tx, type AskSpec } from '@core/learning/generator/ask';
import type { GeneratorSpec } from '@core/learning/generator/factory';
import type { DifficultyLevel, NumberPolicy, Rng, TaskCore } from '@core/learning/types';
import type { ExprNode } from '@core/math/types';
import { GR_RULES } from '../rules';

export type Spec = Omit<GeneratorSpec, 'moduleId'>;
export const ALL = [1, 2, 3, 4, 5] as const;
export const m = tx;
export const d$ = (x: number): string => tx(dec(x));
/** Zahl nach einem Rechenzeichen: negative in Klammern. */
export const par = (x: number): string => (x < 0 ? `\\left(${dec(x)}\\right)` : dec(x));
export const round = (x: number, places = 6): number => Number(x.toFixed(places));
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

export function grNumberPolicy(_d: DifficultyLevel): NumberPolicy {
  return { maxAbsCoefficient: 200, maxAbsIntermediate: 900, maxDenominator: 60, maxExponent: 4, allowNegative: true };
}

/** Reine Zahlenaufgabe, Zeile für Zeile gerechnet. */
export const calcCore = (term: string | ExprNode, instruction: string): TaskCore => ({
  start: typeof term === 'string' ? parseLatex(term) : term,
  instruction,
  targetForms: [{ id: 'numeric-value' }],
  domain: { variables: [] },
});
export const LINES = { modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'], strategy: GR_RULES } as const;
/** Aufgabentyp, der nach Werten fragt (Tabelle), auf jeder Stufe anders. */
export const VALUES = { modes: ['scratchpad'], strategy: [] } as const;
export const ask = (a: AskSpec): TaskCore => askCore({ decimal: true, ...a });
export const nonZero = (rng: Rng, lo: number, hi: number): number => {
  for (;;) {
    const n = rng.int(lo, hi);
    if (n) return n;
  }
};
/** So lange würfeln, bis eine brauchbare Aufgabe entsteht. */
export const until = <T>(make: () => T | null): T => {
  for (;;) {
    const x = make();
    if (x !== null) return x;
  }
};
