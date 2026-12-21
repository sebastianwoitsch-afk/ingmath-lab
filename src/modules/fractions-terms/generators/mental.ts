/**
 * Rechenvorteile: Jede Aufgabe ist so gebaut, dass genau ein Trick sie kopfrechenbar macht.
 * Der Referenzweg zeigt den Trick-Schritt, danach wird ausgerechnet.
 */
import type { DifficultyLevel, NumberPolicy, Rng } from '@core/learning/types';
import { div, mul, num, pow } from '@core/math/ast';
import { frBug, frGen, frSkill } from '../ids';
import { conjugateProduct, evaluateMental, nearSquare, percentSwap, squareFive, times25, timesNear100 } from '../rules/mental';
import { ALL, NUMERIC, type Spec } from './common';

const SKILLS = [frSkill('mental-tricks')];
const MODES = ['scratchpad', 'blitz', 'gap-fill'] as const;
const NUMBER = [{ id: 'numeric-value' as const }];

/** Kopfrechen-Garantie der Tricks: Eingaben bis 1001, Zwischenwerte bis fünfstellig, keine Brüche außer /100. */
export function mentalPolicy(d: DifficultyLevel): NumberPolicy {
  return { maxAbsCoefficient: 1001, maxAbsIntermediate: d <= 2 ? 10_000 : 40_000, maxDenominator: 100, maxExponent: 2, allowNegative: true };
}

/** Richtzeit im Blitz je Stufe (Sekunden): so schnell geht es mit Trick. */
export const TRICK_SECONDS: Record<DifficultyLevel, number> = { 1: 10, 2: 9, 3: 8, 4: 7, 5: 6 };

const pickTen = (rng: Rng, lo: number, hi: number): number => 10 * rng.int(lo, hi);

export const squareFiveGen: Spec = {
  id: frGen('mental-square-five'),
  title: 'Quadrat mit Endziffer 5',
  skills: SKILLS,
  modes: [...MODES],
  difficulties: ALL,
  provokes: [frBug('square-five-carry')],
  strategy: [squareFive, evaluateMental],
  policy: mentalPolicy,
  makeCore(rng, d) {
    const a = d <= 2 ? rng.int(1, 9) : rng.int(10, 19);
    return { start: pow(num(10 * a + 5), num(2)), instruction: 'Rechne im Kopf – mit dem Trick für die Endziffer 5.', targetForms: NUMBER, domain: NUMERIC };
  },
};

export const nearSquareGen: Spec = {
  id: frGen('mental-near-square'),
  title: 'Quadrat über die Nachbarzahl',
  skills: SKILLS,
  modes: [...MODES],
  difficulties: ALL,
  provokes: [frBug('square-sum-split')],
  strategy: [nearSquare, evaluateMental],
  policy: mentalPolicy,
  makeCore(rng, d) {
    const base = d <= 2 ? pickTen(rng, 2, 9) : rng.pick([pickTen(rng, 2, 9), 50, 100]);
    const off = d <= 2 ? rng.pick([-1, 1]) : rng.pick([-3, -2, -1, 1, 2, 3]);
    return { start: pow(num(base + off), num(2)), instruction: 'Rechne im Kopf – über die runde Nachbarzahl.', targetForms: NUMBER, domain: NUMERIC };
  },
};

export const conjugateGen: Spec = {
  id: frGen('mental-conjugate'),
  title: 'Produkt um eine Mitte',
  skills: SKILLS,
  modes: [...MODES],
  difficulties: ALL,
  provokes: [],
  strategy: [conjugateProduct, evaluateMental],
  policy: mentalPolicy,
  makeCore(rng, d) {
    const m = d <= 2 ? pickTen(rng, 2, 9) : rng.pick([pickTen(rng, 3, 9), 50, 100]);
    const b = d <= 2 ? rng.int(1, 3) : rng.int(2, 9);
    return { start: mul(num(m - b), num(m + b)), instruction: 'Rechne im Kopf – beide Faktoren liegen gleich weit um eine runde Mitte.', targetForms: NUMBER, domain: NUMERIC };
  },
};

export const times25Gen: Spec = {
  id: frGen('mental-times-25'),
  title: 'Mal 25 und mal 125',
  skills: SKILLS,
  modes: [...MODES],
  difficulties: ALL,
  provokes: [frBug('times-25-wrong-divisor')],
  strategy: [times25, evaluateMental],
  policy: mentalPolicy,
  makeCore(rng, d) {
    if (d >= 4 && rng.chance(0.4)) {
      const n = 8 * rng.int(2, 12);
      return { start: mul(num(125), num(n)), instruction: 'Rechne im Kopf – 125 ist 1000 durch 8.', targetForms: NUMBER, domain: NUMERIC };
    }
    const n = d <= 2 ? 4 * rng.int(3, 25) : rng.int(13, 99);
    return { start: rng.chance(0.5) ? mul(num(25), num(n)) : mul(num(n), num(25)), instruction: 'Rechne im Kopf – 25 ist 100 durch 4.', targetForms: NUMBER, domain: NUMERIC };
  },
};

export const timesNear100Gen: Spec = {
  id: frGen('mental-near-100'),
  title: 'Mal 99, 101, 999 …',
  skills: SKILLS,
  modes: [...MODES],
  difficulties: ALL,
  provokes: [frBug('near-100-wrong-sign')],
  strategy: [timesNear100, evaluateMental],
  policy: mentalPolicy,
  makeCore(rng, d) {
    const k = d <= 2 ? rng.pick([99, 101]) : rng.pick([98, 99, 101, 102, 999, 1001]);
    const n = k > 500 ? rng.int(12, 39) : rng.int(13, 89);
    return { start: mul(num(k), num(n)), instruction: 'Rechne im Kopf – über die runde Zahl daneben.', targetForms: NUMBER, domain: NUMERIC };
  },
};

export const percentSwapGen: Spec = {
  id: frGen('mental-percent-swap'),
  title: 'Prozent tauschen',
  skills: SKILLS,
  modes: [...MODES],
  difficulties: ALL,
  provokes: [],
  strategy: [percentSwap, evaluateMental],
  policy: mentalPolicy,
  makeCore(rng, d) {
    const G = d <= 2 ? rng.pick([50, 25, 20]) : rng.pick([50, 25, 20, 200]);
    const steps: Record<number, number> = { 50: 2, 25: 4, 20: 5, 200: 1 };
    const p = steps[G]! * rng.int(2, d <= 2 ? 9 : 24);
    if ([10, 20, 25, 50, 100, 200].includes(p)) return percentSwapGen.makeCore(rng, d, 'scratchpad');
    return {
      start: mul(div(num(p), num(100)), num(G)),
      instruction: `Berechne ${p} % von ${G} im Kopf – tausche Prozentsatz und Grundwert.`,
      targetForms: NUMBER,
      domain: NUMERIC,
    };
  },
};

export const MENTAL_GENERATORS: readonly Spec[] = [squareFiveGen, nearSquareGen, conjugateGen, times25Gen, timesNear100Gen, percentSwapGen];
