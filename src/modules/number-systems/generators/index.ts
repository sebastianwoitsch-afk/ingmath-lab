/** Generatoren Zahlensysteme: Werte bis 255 (Dual), 511 (Oktal), 4095 (Hex) – Zweierpotenzen bis 2^11 als Merkwerte. */
import { CORE_BUG_PATTERNS } from '@core/cas/bugs/library';
import { coreTargetFormLookup } from '@core/cas/target-forms';
import type { TargetFormChecker, TargetFormId } from '@core/cas/types';
import { defineGenerator, type GeneratorSpec } from '@core/learning/generator/factory';
import type { DifficultyLevel, ExerciseGenerator, NumberPolicy, Rng, TaskCore } from '@core/learning/types';
import { add, mul, neg, num, pow, sym } from '@core/math/ast';
import { toLatex } from '@core/math/latex';
import * as Q from '@core/math/rational';
import type { ExprNode } from '@core/math/types';
import { NS_BUG_PATTERNS } from '../bugs';
import { BASE_NAME, digitsOf, inBase } from '../digits';
import { NS, nsBug, nsGen, nsSkill } from '../ids';
import { NS_RULES, strategyFor } from '../rules';
import { NS_TARGET_FORMS } from '../target-forms';

type Spec = Omit<GeneratorSpec, 'moduleId'>;
const ALL: readonly DifficultyLevel[] = [1, 2, 3, 4, 5];

export function nsNumberPolicy(_d: DifficultyLevel): NumberPolicy {
  return { maxAbsCoefficient: 4095, maxAbsIntermediate: 4096, maxDenominator: 1, maxExponent: 11, allowNegative: true };
}

export const nsLookup = (id: TargetFormId): TargetFormChecker | undefined => coreTargetFormLookup(id) ?? NS_TARGET_FORMS.find((t) => t.id === id);

const CONTEXT = [
  'Im Statusregister einer SPS steht',
  'Ein Mikrocontroller liest am Port den Wert',
  'Ein Fehlercode im Diagnoseprotokoll lautet',
  'Eine CAN-Botschaft enthält das Datenbyte',
];

/** Umrechnung from → to; Startwert als Zahl in der Quellbasis. */
function convert(rng: Rng, n: number, from: number, to: number): TaskCore {
  const shown = from === 10 ? num(n) : inBase(n, from);
  const lead = rng.pick(CONTEXT);
  return {
    start: shown,
    instruction: `${lead} ${from === 10 ? String(n) : `\\(${toLatex(inBase(n, from))}\\)`}. Rechne die Zahl ins ${BASE_NAME[to]} um.`,
    targetForms: [{ id: 'ns/in-base', params: { base: to } }],
    domain: { variables: [], params: { from, to } },
  };
}

const base = { strategy: [], strategyFor } as const;
/** Zahl mit mindestens zwei von null verschiedenen Ziffern – sonst ist nichts zu rechnen. */
const interesting = (rng: Rng, lo: number, hi: number, b: number): number => {
  for (;;) {
    const n = rng.int(lo, hi);
    if (digitsOf(n, b).filter((d) => d !== 0).length >= 2) return n;
  }
};

export const placeValueGen: Spec = {
  id: nsGen('place-value'),
  skills: [nsSkill('place-value')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [nsBug('digit-order'), nsBug('exponent-from-one')],
  ...base,
  makeCore(rng, d) {
    const from = d <= 2 ? 2 : rng.pick([2, 8]);
    return convert(rng, interesting(rng, 5, from === 2 ? 15 : 63, from), from, 10);
  },
};

export const binToDecGen: Spec = {
  id: nsGen('bin-to-dec'),
  skills: [nsSkill('bin-to-dec')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [nsBug('digit-order'), nsBug('exponent-from-one')],
  ...base,
  makeCore(rng, d) {
    return convert(rng, interesting(rng, 9, d <= 2 ? 31 : d <= 4 ? 127 : 255, 2), 2, 10);
  },
};

export const decToBinGen: Spec = {
  id: nsGen('dec-to-bin'),
  skills: [nsSkill('dec-to-bin')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [nsBug('digit-order')],
  ...base,
  makeCore(rng, d) {
    return convert(rng, interesting(rng, 9, d <= 2 ? 31 : d <= 4 ? 127 : 255, 2), 10, 2);
  },
};

export const hexGen: Spec = {
  id: nsGen('hex'),
  skills: [nsSkill('hex')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [nsBug('hex-letter'), nsBug('digit-order')],
  ...base,
  makeCore(rng, d, mode) {
    const n = interesting(rng, 26, d <= 2 ? 255 : 4095, 16);
    const toDec = mode === 'bug-hunt' || d <= 2 || rng.chance(0.5);
    return toDec ? convert(rng, n, 16, 10) : convert(rng, Math.min(n, 1023), 10, 16);
  },
};

export const octalGen: Spec = {
  id: nsGen('octal'),
  skills: [nsSkill('octal')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [nsBug('digit-order'), nsBug('exponent-from-one')],
  ...base,
  makeCore(rng, d, mode) {
    const n = interesting(rng, 9, d <= 2 ? 63 : 511, 8);
    return mode === 'bug-hunt' || d <= 2 || rng.chance(0.5) ? convert(rng, n, 8, 10) : convert(rng, n, 10, 8);
  },
};

export const groupsGen: Spec = {
  id: nsGen('groups'),
  skills: [nsSkill('groups')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [nsBug('groups-from-left')],
  ...base,
  makeCore(rng, d, mode) {
    const n = interesting(rng, 18, d <= 2 ? 255 : 4095, 2);
    const [from, to] = mode === 'bug-hunt' ? rng.pick([[2, 16], [2, 8]] as const) : rng.pick([[2, 16], [16, 2], [2, 8], [8, 2]] as const);
    return convert(rng, n, from, to);
  },
};

/** Zweierkomplement in 8 Bit: kodieren (−z → 256 − z) oder dekodieren (Bitmuster → −128 + …). */
export const twosGen: Spec = {
  id: nsGen('twos-complement'),
  skills: [nsSkill('twos-complement')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [nsBug('ones-complement')],
  ...base,
  makeCore(rng, d, mode) {
    const z = rng.int(3, d <= 2 ? 30 : 127);
    const pattern = 256 - z;
    if (mode === 'bug-hunt' || d <= 3 || rng.chance(0.5)) {
      const model = add(num(256), neg(num(z)));
      return {
        start: sym('B'),
        instruction: `Ein Sensor liefert die Temperaturabweichung −${z} als 8-Bit-Zahl im Zweierkomplement. Bestimme das Bitmuster B: Rechne 2⁸ − ${z} und schreibe das Ergebnis im Dualsystem.`,
        targetForms: [{ id: 'ns/in-base', params: { base: 2 } }],
        domain: { variables: [], params: { from: 10, to: 2 }, bindings: { B: { value: Q.rat(pattern), model, why: 'twos', ruleId: 'ns/model' } } },
      };
    }
    const bits = digitsOf(pattern, 2);
    const terms: ExprNode[] = bits.map((bit, i) => (i === 7 ? neg(mul(num(bit), pow(num(2), num(7)))) : mul(num(bit), pow(num(2), num(i))))).reverse();
    return {
      start: sym('z'),
      instruction: `Ein Register enthält das 8-Bit-Muster \\(${pattern.toString(2)}_2\\) im Zweierkomplement. Welche Zahl z ist gemeint? Die höchste Stelle zählt −128.`,
      targetForms: [{ id: 'ns/in-base', params: { base: 10 } }],
      domain: { variables: [], params: { from: 2, to: 10 }, bindings: { z: { value: Q.rat(-z), model: add(...terms), why: 'twos', ruleId: 'ns/model' } } },
    };
  },
};

const env = { lawPool: NS_RULES, bugPatterns: () => [...NS_BUG_PATTERNS, ...CORE_BUG_PATTERNS], lookup: nsLookup };

export const NS_GENERATORS: readonly ExerciseGenerator[] = [placeValueGen, binToDecGen, decToBinGen, hexGen, octalGen, groupsGen, twosGen].map((spec) =>
  defineGenerator({ ...spec, moduleId: NS }, env),
);
