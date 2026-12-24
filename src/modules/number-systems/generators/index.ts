/** Generatoren Zahlensysteme: Werte bis 255 (Dual), 511 (Oktal), 4095 (Hex) – Zweierpotenzen bis 2^11 als Merkwerte. */
import { CORE_BUG_PATTERNS } from '@core/cas/bugs/library';
import { coreTargetFormLookup } from '@core/cas/target-forms';
import type { TargetFormChecker, TargetFormId } from '@core/cas/types';
import { defineGenerator, type GeneratorSpec } from '@core/learning/generator/factory';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { CellMistake, DifficultyLevel, ExerciseGenerator, NumberPolicy, Rng, TableCell, TaskCore } from '@core/learning/types';
import { add, mul, neg, num, numR, pow, sym } from '@core/math/ast';
import { toLatex } from '@core/math/latex';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode } from '@core/math/types';
import { NS_BUG_PATTERNS } from '../bugs';
import { BASE_NAME, digitsOf, inBase, inBaseR } from '../digits';
import { NS, nsBug, nsGen, nsSkill } from '../ids';
import { addBased, NS_RULES, strategyFor } from '../rules';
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

/* ───────────── Addieren ───────────── */

/** Summanden mit mindestens einem Übertrag; ab Stufe 3 mit Überträgen, die weiterlaufen. */
function carryPair(rng: Rng, d: DifficultyLevel): [number, number] {
  const hi = d <= 1 ? 7 : d <= 2 ? 15 : d <= 4 ? 63 : 127;
  for (;;) {
    const a = rng.int(d <= 1 ? 1 : 5, hi);
    const b = rng.int(1, hi);
    if ((a & b) === 0) continue;
    if (d >= 3 && ((a & b) << 1 & (a ^ b)) === 0) continue;
    return [Math.max(a, b), Math.min(a, b)];
  }
}

export const binaryAddGen: Spec = {
  id: nsGen('binary-add'),
  title: 'Dualzahlen addieren',
  skills: [nsSkill('binary-add')],
  modes: ['scratchpad', 'blitz'],
  difficulties: ALL,
  provokes: [nsBug('carry-lost')],
  strategy: [addBased],
  makeCore(rng, d) {
    const [a, b] = carryPair(rng, d);
    return {
      start: add(inBase(a, 2), inBase(b, 2)),
      instruction: 'Addiere schriftlich im Dualsystem, von rechts nach links. Denk an den Übertrag: 1 + 1 ist 10.',
      targetForms: [{ id: 'ns/in-base', params: { base: 2 } }],
      domain: { variables: [], params: { from: 2, to: 2 } },
    };
  },
};

/** Schriftliche Addition mit Übertragszeile. */
export const binaryCarryTableGen: Spec = {
  id: nsGen('binary-carry-table'),
  title: 'Schriftlich addieren mit Übertrag',
  skills: [nsSkill('binary-add')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [nsBug('carry-lost')],
  strategy: [addBased],
  makeCore(rng, d) {
    const [a, b] = carryPair(rng, d <= 2 ? d : 2);
    const n = (a + b).toString(2).length;
    const bit = (x: number, i: number): number => (x >> i) & 1;
    const cols = Array.from({ length: n }, (_, k) => n - 1 - k);
    // Übertrag, der in Stelle i ankommt
    const carry = (i: number): number => (((a % 2 ** i) + (b % 2 ** i)) >> i) & 1;
    const given = (s: string): TableCell => ({ given: asLatex(s) });
    const cell = (v: number, mistakes: readonly CellMistake[] = []): TableCell => ({ answer: Q.rat(v), answerLatex: asLatex(String(v)), ...(mistakes.length ? { mistakes } : {}) });
    return {
      start: add(inBase(a, 2), inBase(b, 2)),
      instruction: `Rechne \\(${a.toString(2)}_2+${b.toString(2)}_2\\) schriftlich, von rechts nach links. Trag in jede Spalte den Übertrag ein, der von rechts ankommt, und darunter die Ziffer der Summe.`,
      targetForms: [],
      domain: { variables: [], params: { from: 2, to: 2 } },
      table: {
        corner: asLatex('\\text{Stelle}'),
        colHeads: cols.map((i) => asLatex(String(2 ** i))),
        rowHeads: [asLatex('\\text{Zahl 1}'), asLatex('\\text{Zahl 2}'), asLatex('\\text{Übertrag}'), asLatex('\\text{Summe}')],
        cells: [
          cols.map((i) => given(String(bit(a, i)))),
          cols.map((i) => given(String(bit(b, i)))),
          cols.map((i) => (i === 0 ? given('0') : cell(carry(i)))),
          cols.map((i) => {
            const raw = bit(a, i) + bit(b, i) + carry(i);
            const noCarry = bit(a, i) ^ bit(b, i);
            return cell(raw % 2, [
              ...(noCarry !== raw % 2 ? [{ value: Q.rat(noCarry), text: 'Hier kommt noch ein Übertrag von rechts dazu.', bug: nsBug('carry-lost') }] : []),
              ...(raw >= 2 ? [{ value: Q.rat(raw), text: `${raw} gibt es als Dualziffer nicht: ${raw % 2} hinschreiben, 1 nach links mitnehmen.` }] : []),
            ]);
          }),
        ],
        hints: ['Rechts anfangen. 1 + 1 = 10: 0 hinschreiben, 1 als Übertrag in die nächste Spalte links.', '1 + 1 + 1 = 11: 1 hinschreiben, 1 mitnehmen.'],
      },
    };
  },
};

/* ───────────── Nachkommastellen ───────────── */

const fractionPolicy = (d: DifficultyLevel): NumberPolicy => ({ ...nsNumberPolicy(d), maxDenominator: 16, decimalPlaces: 4 });

/** Dual mit Komma ↔ dezimal. */
export const binaryFractionGen: Spec = {
  id: nsGen('binary-fraction'),
  title: 'Dualzahlen mit Komma umrechnen',
  skills: [nsSkill('binary-fraction')],
  modes: ['scratchpad', 'gap-fill'],
  difficulties: ALL,
  provokes: [nsBug('binary-point-decimal')],
  policy: fractionPolicy,
  ...base,
  makeCore(rng, d) {
    const places = d <= 1 ? 2 : d <= 3 ? 3 : 4;
    const whole = d <= 2 ? 0 : rng.int(0, d <= 4 ? 7 : 12);
    const v = Q.rat(whole * 2 ** places + (rng.int(1, 2 ** (places - 1)) * 2 - 1), 2 ** places);
    const toDec = rng.chance(0.5);
    const from = toDec ? 2 : 10;
    const to = toDec ? 10 : 2;
    const shown = toDec ? inBaseR(v, 2) : numR(v);
    return {
      start: shown,
      instruction: toDec ? 'Rechne ins Dezimalsystem um. Hinter dem Komma stehen Halbe, Viertel, Achtel und Sechzehntel.' : 'Schreibe die Zahl im Dualsystem. Zerlege sie in Zweier, Einer, Halbe, Viertel, Achtel und so weiter.',
      targetForms: [{ id: 'ns/in-base', params: { base: to } }],
      domain: { variables: [], params: { from, to, decimals: 1 } },
    };
  },
};

/** Verdopplungsverfahren: immer mal 2, die Ziffer vor dem Komma notieren. */
export const binaryDoublingGen: Spec = {
  id: nsGen('binary-doubling'),
  title: 'Nachkommastellen durch Verdoppeln',
  skills: [nsSkill('binary-fraction')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [],
  policy: fractionPolicy,
  ...base,
  makeCore(rng, d) {
    const places = d <= 2 ? 3 : 4;
    const n = rng.int(1, 2 ** (places - 1)) * 2 - 1;
    const den = 2 ** places;
    const dec = (x: number): string => String(x).replace('.', '{,}');
    let r = n;
    const rows = Array.from({ length: places }, () => {
      const before = r;
      const twice = 2 * r;
      const digit = twice >= den ? 1 : 0;
      r = twice - digit * den;
      return { before, twice, digit };
    });
    return {
      start: numR(Q.rat(n, den)),
      instruction: `Wandle ${dec(n / den).replace('{,}', ',')} ins Dualsystem um: immer verdoppeln. Die Ziffer vor dem Komma ist die nächste Dualziffer, mit dem Rest geht es weiter.`,
      targetForms: [],
      domain: { variables: [], params: { from: 10, to: 2, decimals: 1 } },
      table: {
        corner: asLatex('\\text{Schritt}'),
        colHeads: [asLatex('\\text{mal }2'), asLatex('\\text{Ziffer}')],
        rowHeads: rows.map((_, i) => asLatex(String(i + 1))),
        cells: rows.map((x) => [
          { answer: Q.rat(x.twice, den), answerLatex: asLatex(dec(x.twice / den)) },
          { answer: Q.rat(x.digit), answerLatex: asLatex(String(x.digit)), mistakes: [{ value: Q.rat(1 - x.digit), text: x.digit ? 'Das Ergebnis ist mindestens 1, also ist die Ziffer 1.' : 'Das Ergebnis liegt unter 1, also ist die Ziffer 0.' }] },
        ]),
        hints: [`Schritt 1: 2 · ${dec(n / den).replace('{,}', ',')} = ${dec((2 * n) / den).replace('{,}', ',')}.`, 'Steht vor dem Komma eine 1, zieh sie ab, bevor du weiter verdoppelst.'],
      },
    };
  },
};

/** Was ist 0,1₂ wert? */
export const binaryFractionChoiceGen: Spec = {
  id: nsGen('binary-fraction-choice'),
  title: 'Dualzahl mit Komma lesen',
  skills: [nsSkill('binary-fraction')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [nsBug('binary-point-decimal')],
  policy: fractionPolicy,
  ...base,
  makeCore(rng, d) {
    const places = d <= 2 ? rng.int(1, 2) : rng.int(2, 3);
    const n = rng.int(1, 2 ** (places - 1)) * 2 - 1;
    const bits = n.toString(2).padStart(places, '0');
    const de = (x: number): string => String(x).replace('.', ',');
    const value = n / 2 ** places;
    const tex = (x: number): string => `\\(${de(x).replace(',', '{,}')}\\)`;
    const names = ['1/2', '1/4', '1/8'];
    const parts = [...bits].flatMap((b, i) => (b === '1' ? [names[i]!] : []));
    return choiceCore({
      instruction: `Im Dualsystem steht \\(0{,}${bits}_2\\).`,
      question: 'Welche Dezimalzahl ist das?',
      options: shuffle(rng, [
        { text: tex(value), correct: true, feedback: `Richtig: ${parts.join(' + ')} = ${de(value)}.` },
        { text: tex(Number(`0.${bits}`)), correct: false, feedback: 'Das sind Zehntel, Hundertstel und Tausendstel. Im Dualsystem sind die Stellen Halbe, Viertel und Achtel wert.', bug: nsBug('binary-point-decimal') },
        { text: tex(n / 10 ** String(n).length), correct: false, feedback: `Die Ziffern hinter dem Komma sind keine eigene Zahl ${n}. Jede Stelle hat ihren eigenen Wert.` },
        { text: tex(value / 2), correct: false, feedback: 'Die erste Stelle nach dem Komma ist schon 1/2 wert, nicht erst 1/4.' },
      ]),
      explanation: 'Nach dem Komma halbiert sich der Wert von Stelle zu Stelle: 1/2, 1/4, 1/8, 1/16.',
    });
  },
};

const env = { lawPool: NS_RULES, bugPatterns: () => [...NS_BUG_PATTERNS, ...CORE_BUG_PATTERNS], lookup: nsLookup };

export const NS_GENERATORS: readonly ExerciseGenerator[] = [placeValueGen, binToDecGen, decToBinGen, hexGen, octalGen, groupsGen, twosGen, binaryAddGen, binaryCarryTableGen, binaryFractionGen, binaryDoublingGen, binaryFractionChoiceGen].map((spec) =>
  defineGenerator({ ...spec, moduleId: NS }, env),
);
