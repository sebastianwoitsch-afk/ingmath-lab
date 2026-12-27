/** Generatoren Zahlensysteme: Werte bis 255 (Dual), 511 (Oktal), 4095 (Hex) – Zweierpotenzen bis 2^11 als Merkwerte. */
import { NS_NEXT } from '../next';
import { CORE_BUG_PATTERNS } from '@core/cas/bugs/library';
import { coreTargetFormLookup } from '@core/cas/target-forms';
import type { TargetFormChecker, TargetFormId } from '@core/cas/types';
import { defineGenerator, type GeneratorSpec } from '@core/learning/generator/factory';
import { again, amount, askCore, tx } from '@core/learning/generator/ask';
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
/** Zahl in einer Basis als LaTeX, z. B. 1101_2. */
const inTex = (n: number, b: number): string => `${n.toString(b).toUpperCase()}_{${b}}`;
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
  difficulties: [1, 3, 5],
  provokes: [nsBug('digit-order'), nsBug('exponent-from-one')],
  ...base,
  makeCore(rng, d) {
    const from = d <= 1 ? 2 : rng.pick([2, 8, 8]);
    return convert(rng, d <= 1 ? interesting(rng, 3, 15, 2) : interesting(rng, 17, from === 2 ? 31 : 255, from), from, 10);
  },
  asks: {
    5: again((rng) => {
      const b = rng.pick([3, 4, 5, 6, 7, 8, 9, 12, 16]);
      if (rng.chance(0.5)) {
        // Basis gesucht: 32_b = 17
        const [hi, lo] = [rng.int(1, Math.min(b - 1, 6)), rng.int(0, Math.min(b - 1, 9))];
        const n = hi * b + lo;
        return askCore({
          instruction: `In welchem Zahlensystem steht hier ${tx(`${hi}${lo}_b=${n}`)}? Gesucht ist die Basis ${tx('b')}.`,
          find: [{ name: 'b', value: b, wrong: [[Math.abs(n - hi * 10 - lo) + 10, 'Rechne mit dem Wert der Stellen: Die linke Ziffer zählt b-mal.', nsBug('exponent-from-one')], [n - hi - lo, 'Das ist die Quersumme abgezogen. Die linke Ziffer steht aber für ein Vielfaches von b.']] }],
          check: `${hi}\\cdot b+${lo}=${n}`,
          hints: ['Die rechte Ziffer zählt einfach, die linke zählt b-mal.', `${tx(`${hi}\\cdot b+${lo}=${n}`)}.`],
          solution: `${tx(`${hi}\\cdot b=${n - lo}`)}, also ${tx(`b=${b}`)}.`,
        });
      }
      const k = rng.int(2, b >= 8 ? 3 : 4);
      return askCore({
        instruction: `Im Zahlensystem zur Basis ${b} hat eine Zahl ${k} Stellen. Wie viel ist eine 1 an der vordersten Stelle wert, und was ist die größte Zahl mit ${k} Stellen (beides dezimal)?`,
        find: [
          { name: '\\text{Stellenwert}', value: b ** (k - 1), wrong: [[b ** k, 'Die Stellen zählen von 0 an: Die rechte Stelle ist 1 wert.', nsBug('exponent-from-one')], [b * (k - 1), 'Von Stelle zu Stelle wird malgenommen, nicht addiert.']] },
          { name: '\\text{größte Zahl}', value: b ** k - 1, wrong: [[b ** k, 'So groß ist erst die kleinste Zahl mit einer Stelle mehr.']] },
        ],
        hints: [`Von rechts nach links sind die Stellen 1, ${b}, ${b * b} … wert.`, `Die größte Zahl kommt direkt vor ${tx(`${b}^{${k}}=${b ** k}`)}.`],
        solution: `Vorderste Stelle: ${tx(`${b}^{${k - 1}}=${b ** (k - 1)}`)}. Größte Zahl: ${tx(`${b ** k}-1=${b ** k - 1}`)}.`,
      });
    }),
  },
};

export const binToDecGen: Spec = {
  id: nsGen('bin-to-dec'),
  skills: [nsSkill('bin-to-dec')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: [1, 3, 5],
  provokes: [nsBug('digit-order'), nsBug('exponent-from-one')],
  ...base,
  makeCore(rng, d) {
    const [lo, hi] = d <= 1 ? [5, 31] : d === 3 ? [32, 127] : [128, 255];
    return convert(rng, interesting(rng, lo, hi, 2), 2, 10);
  },
};

export const decToBinGen: Spec = {
  id: nsGen('dec-to-bin'),
  skills: [nsSkill('dec-to-bin')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: [1, 3, 4, 5],
  provokes: [nsBug('digit-order')],
  ...base,
  makeCore(rng, d) {
    const [lo, hi] = d <= 1 ? [5, 31] : d === 3 ? [32, 127] : [128, 255];
    return convert(rng, interesting(rng, lo, hi, 2), 10, 2);
  },
  asks: {
    5: again((rng) => {
      if (rng.chance(0.5)) {
        const n = rng.int(17, 1000);
        const k = n.toString(2).length;
        return askCore({
          instruction: `Wie viele Bits braucht man mindestens, um alle Zahlen von 0 bis ${n} zu speichern?`,
          find: [{ name: 'n', value: k, wrong: [[k - 1, `Mit ${k - 1} Bits kommt man nur bis ${2 ** (k - 1) - 1}.`], [k + 1, 'Ein Bit weniger genügt schon.']] }],
          hints: ['Mit n Bits kommt man von 0 bis eins unter 2 hoch n.', `Suche die erste Zweierpotenz über ${n}.`],
          solution: `${tx(`2^{${k - 1}}=${2 ** (k - 1)}`)} reicht nicht, ${tx(`2^{${k}}=${2 ** k}`)} schon. Also ${k} Bits.`,
        });
      }
      // Fehlende Ziffer als Stellenwert: 1 0 □ 1 …
      const total = interesting(rng, 17, 127, 2);
      const bits = total.toString(2);
      const ones = [...bits].map((x, i) => (x === '1' ? bits.length - 1 - i : -1)).filter((i) => i >= 0 && i < bits.length - 1);
      if (!ones.length) return null;
      const at = rng.pick(ones);
      const without = total - 2 ** at;
      return askCore({
        instruction: `Die Zahl ${total} soll im Dualsystem stehen. Bisher ist ${tx(`${without.toString(2)}_2`)} notiert, eine einzige 0 muss noch zur 1 werden. Welchen Stellenwert hat diese Stelle?`,
        find: [{ name: 'w', value: 2 ** at, wrong: [[at, 'Das ist die Nummer der Stelle. Gefragt ist ihr Wert, also eine Zweierpotenz.'], [2 ** at * 2, 'Eine Stelle zu weit links.', nsBug('exponent-from-one')]] }],
        hints: ['Rechne aus, welche Zahl schon dasteht.', `Schon da: ${without}. Es fehlen ${tx(`${total}-${without}`)}.`],
        solution: `${tx(`${total}-${without}=${2 ** at}`)}, das ist die Stelle mit dem Wert ${2 ** at}.`,
      });
    }),
  },
};

export const hexGen: Spec = {
  id: nsGen('hex'),
  skills: [nsSkill('hex')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: [1, 2, 3, 4, 5],
  provokes: [nsBug('hex-letter'), nsBug('digit-order')],
  ...base,
  makeCore(rng, d, mode) {
    // Ungerade Stufen: hex nach dezimal, gerade Stufen zurück; ab Stufe 3 drei Stellen
    const toDec = mode === 'bug-hunt' || d === 1 || d === 3;
    const n = d <= 2 ? interesting(rng, 26, 255, 16) : interesting(rng, 257, toDec ? 4095 : 1023, 16);
    return toDec ? convert(rng, n, 16, 10) : convert(rng, n, 10, 16);
  },
  asks: {
    5(rng) {
      const size = 16 * rng.int(1, 40);
      const from = 16 * rng.int(1, 200);
      const to = from + size - 1;
      if (rng.chance(0.5)) {
        return askCore({
          instruction: `Ein Speicherbereich reicht von Adresse ${tx(inTex(from, 16))} bis einschließlich ${tx(inTex(to, 16))}. Wie viele Adressen sind das (dezimal)?`,
          find: [{ name: 'n', value: size, wrong: [[size - 1, 'Anfang und Ende gehören beide dazu, deshalb noch eins dazu.'], [size + 1, 'Eins zu viel: Ende minus Anfang plus 1.']] }],
          hints: ['Ende minus Anfang, plus 1.', `Addiere zuerst 1 zum Ende: ${tx(inTex(to + 1, 16))}. Dann ist die letzte Ziffer glatt.`],
          solution: `${tx(`${inTex(to + 1, 16)}-${inTex(from, 16)}=${inTex(size, 16)}`)}, das sind ${size} Adressen.`,
        });
      }
      const [r, g, b] = [rng.int(16, 255), rng.int(16, 255), rng.int(16, 255)];
      const hex = (x: number) => x.toString(16).toUpperCase();
      return askCore({
        instruction: `Eine Farbe hat im Web den Code #${hex(r)}${hex(g)}${hex(b)}. Je zwei Ziffern stehen für Rot, Grün und Blau. Wie groß sind die drei Werte dezimal?`,
        find: [
          { name: '\\text{Rot}', value: r },
          { name: '\\text{Grün}', value: g },
          { name: '\\text{Blau}', value: b },
        ],
        hints: ['Jedes Paar ist eine eigene Hexzahl mit zwei Stellen.', `Die linke Ziffer zählt 16-fach, A bis F stehen für 10 bis 15: ${tx(`${hex(r)}_{16}=${parseInt(hex(r)[0]!, 16)}\\cdot 16+${parseInt(hex(r)[1]!, 16)}`)}.`],
        solution: `Rot ${r}, Grün ${g}, Blau ${b}.`,
      });
    },
  },
};

export const octalGen: Spec = {
  id: nsGen('octal'),
  skills: [nsSkill('octal')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: [1, 2, 3, 4, 5],
  provokes: [nsBug('digit-order'), nsBug('exponent-from-one')],
  ...base,
  makeCore(rng, d, mode) {
    const n = d <= 2 ? interesting(rng, 9, 63, 8) : interesting(rng, 65, 511, 8);
    return mode === 'bug-hunt' || d === 1 || d === 3 ? convert(rng, n, 8, 10) : convert(rng, n, 10, 8);
  },
  asks: {
    5: again((rng) => {
      // Welche Basis? Achter, aber auch andere
      const base = rng.pick([5, 6, 7, 8, 8, 8, 9, 12]);
      const [hi, lo] = [rng.int(1, base - 1), rng.int(0, base - 1)];
      if (hi > 9 || lo > 9 || hi === 1) return null;
      const value = hi * base + lo;
      return askCore({
        instruction: `In einem Stellenwertsystem mit unbekannter Basis ${tx('b')} steht ${hi}${lo} für die Dezimalzahl ${value}. Wie groß ist ${tx('b')}?`,
        find: [{ name: 'b', value: base, wrong: [[value - lo, `Teile noch durch ${hi}, denn die erste Ziffer zählt ${hi}-mal die Basis.`], [10, 'Dann wäre es die Dezimalzahl selbst.']] }],
        check: `${hi}\\cdot b+${lo}=${value}`,
        hints: ['Die rechte Ziffer zählt einfach, die linke zählt so oft wie die Basis.', `${tx(`${hi}\\cdot b+${lo}=${value}`)}.`],
        solution: `${tx(`${hi}\\cdot b=${value - lo}`)}, also ${tx(`b=${base}`)}.`,
      });
    }),
  },
};

export const groupsGen: Spec = {
  id: nsGen('groups'),
  skills: [nsSkill('groups')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: [1, 2, 3, 5],
  provokes: [nsBug('groups-from-left')],
  ...base,
  makeCore(rng, d, mode) {
    // Stufe 1 von hex/oktal nach dual, Stufe 2 zurück (Gruppen von rechts bilden), Stufe 3 lange Zahlen
    const n = d <= 2 ? interesting(rng, 18, 255, 2) : interesting(rng, 513, 4095, 2);
    const split = [[2, 16], [2, 8]] as const;
    const [from, to] = mode === 'bug-hunt' || d === 2 ? rng.pick(split) : d === 1 ? rng.pick([[16, 2], [8, 2]] as const) : rng.pick([...split, [16, 2], [8, 2]] as const);
    return convert(rng, n, from, to);
  },
  asks: {
    5: again((rng) => {
      // hex → oktal: erst in Vierergruppen auf, dann in Dreiergruppen zu
      const n = rng.int(65, 255);
      const bin = n.toString(2);
      const oct = n.toString(8);
      const hex = n.toString(16).toUpperCase();
      if (oct.length !== 3 || /^\\d+$/.test(hex) === false && rng.chance(0.3)) return null;
      // Fehlbild: Gruppen von links gebildet
      const left = [0, 3, 6].map((i) => parseInt(bin.slice(i, i + 3) || '0', 2));
      const groups = bin.padStart(9, '0').match(/.{3}/g)!;
      return askCore({
        instruction: `Die Zahl ${tx(`\\mathrm{${hex}}_{16}`)} soll im Oktalsystem stehen. Wie lauten die drei Ziffern ${tx('z_1')}, ${tx('z_2')}, ${tx('z_3')} von links nach rechts?`,
        find: ([0, 1, 2] as const).map((i) => ({
          name: `z_${i + 1}`,
          value: Number(oct[i]),
          wrong: [[left[i]!, 'Dreiergruppen bildet man von rechts. Links wird mit Nullen aufgefüllt.', nsBug('groups-from-left')] as const],
        })),
        hints: ['Der Umweg über das Dualsystem ist kurz: Jede Hexziffer wird zu vier Stellen.', `Dual: ${tx(`${bin}_2`)}. Jetzt von rechts in Dreiergruppen teilen.`],
        solution: `${tx(`${groups.join('\\;')}`)} ergibt ${tx(`${oct}_8`)}.`,
      });
    }),
  },
};

/** Zweierkomplement in 8 Bit: kodieren (−z → 256 − z) oder dekodieren (Bitmuster → −128 + …). */
export const twosGen: Spec = {
  id: nsGen('twos-complement'),
  skills: [nsSkill('twos-complement')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: [1, 3, 4, 5],
  provokes: [nsBug('ones-complement')],
  ...base,
  makeCore(rng, d, mode) {
    const z = d <= 1 ? rng.int(3, 31) : d === 3 ? rng.int(32, 127) : rng.int(3, 127);
    const pattern = 256 - z;
    if (mode === 'bug-hunt' || d <= 3) {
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
  asks: {
    5: again((rng) => {
      if (rng.chance(0.4)) {
        const n = rng.pick([4, 5, 6, 7, 8, 10, 12]);
        return askCore({
          instruction: `Ein Register hat ${n} Bit und speichert Zahlen im Zweierkomplement. Was ist die kleinste und was die größte Zahl, die hineinpasst?`,
          find: [
            { name: '\\text{kleinste}', value: -(2 ** (n - 1)), wrong: [[-(2 ** (n - 1)) + 1, 'Bei den negativen Zahlen passt eine mehr hinein, denn die 0 zählt zu den positiven.', nsBug('ones-complement')], [0, 'Im Zweierkomplement gibt es auch negative Zahlen.']] },
            { name: '\\text{größte}', value: 2 ** (n - 1) - 1, wrong: [[2 ** n - 1, 'Das wäre ohne Vorzeichen. Das höchste Bit zählt hier negativ.'], [2 ** (n - 1), 'Eins zu viel, die 0 braucht auch einen Platz.']] },
          ],
          hints: ['Das höchste Bit zählt negativ, alle anderen positiv.', `Das höchste Bit ist ${tx(`-2^{${n - 1}}=-${2 ** (n - 1)}`)} wert.`],
          solution: `Kleinste: ${tx(`-2^{${n - 1}}=-${2 ** (n - 1)}`)}. Größte: ${tx(`2^{${n - 1}}-1=${2 ** (n - 1) - 1}`)}.`,
        });
      }
      const [a, b] = [rng.int(40, 127), rng.int(20, 127)];
      const sum = a + b;
      if (sum <= 127) return null;
      return askCore({
        instruction: `Ein 8-Bit-Zähler mit Vorzeichen rechnet ${tx(`${a}+${b}`)}. Das Ergebnis passt nicht hinein, das Bitmuster wird trotzdem im Zweierkomplement gelesen. Welche Zahl zeigt der Zähler an?`,
        find: [{ name: 'z', value: sum - 256, wrong: [[sum, 'So groß wäre die Summe. Mehr als 127 passt aber nicht hinein.'], [sum - 128, 'Das höchste Bit zählt −128 statt +128. Der Unterschied ist 256.'], [sum - 255, 'Knapp daneben: Es fehlen genau 256.', nsBug('ones-complement')]] }],
        hints: ['Das höchste Bit zählt −128 statt +128.', `Der Zähler zeigt also ${tx(`${sum}-256`)}.`],
        solution: `${tx(`${a}+${b}=${sum}`)}, und ${tx(`${sum}-256=${sum - 256}`)}.`,
      });
    }),
  },
};

/* ───────────── Addieren ───────────── */

/** Summanden mit mindestens einem Übertrag; ab Stufe 3 mit Überträgen, die weiterlaufen. */
function carryPair(rng: Rng, d: DifficultyLevel): [number, number] {
  const hi = d <= 1 ? 7 : d <= 2 ? 15 : d <= 4 ? 63 : 127;
  for (;;) {
    const a = rng.int(d <= 1 ? 1 : d <= 2 ? 8 : d <= 4 ? 16 : 64, hi);
    const b = rng.int(d <= 2 ? 1 : 9, hi);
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
  difficulties: [1, 2, 3, 5],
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
  difficulties: [1, 2],
  provokes: [nsBug('carry-lost')],
  strategy: [addBased],
  makeCore(rng, d) {
    const [a, b] = carryPair(rng, d);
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
  difficulties: [1, 3, 4, 5],
  provokes: [nsBug('binary-point-decimal')],
  policy: fractionPolicy,
  ...base,
  makeCore(rng, d) {
    const places = d <= 1 ? rng.int(1, 2) : d <= 3 ? 3 : 4;
    const whole = d <= 1 ? rng.int(0, 3) : d <= 3 ? rng.int(0, 7) : rng.int(1, 12);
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
  asks: {
    5(rng) {
      const k = rng.int(2, 6);
      const den = 2 ** k;
      const n = rng.int(0, den / 2 - 1) * 2 + 1;
      if (rng.chance(0.5)) {
        return askCore({
          instruction: `Wie viele Stellen hat ${tx(`\\frac{${n}}{${den}}`)} im Dualsystem hinter dem Komma?`,
          find: [{ name: 'n', value: k, wrong: [[k + 1, 'Die letzte Stelle wäre dann eine 0.'], [k - 1, `Mit ${amount(k - 1, 'Stelle', 'Stellen')} kommst du nur bis zu Teilen von ${den / 2}.`]] }],
          hints: ['Die Stellen hinter dem Komma sind Halbe, Viertel, Achtel und so weiter.', `Welche Zweierpotenz ist ${den}?`],
          solution: `${tx(`${den}=2^{${k}}`)}, und der Bruch ist gekürzt. Also sind es ${k} Stellen.`,
        });
      }
      const range = rng.pick([1, 5, 10, 2]);
      const bits = rng.int(2, 5);
      return askCore({
        instruction: `Ein Messwandler teilt den Bereich von 0 bis ${range} Volt in ${tx(`2^{${bits}}`)} gleich große Stufen. Wie viel Volt ist eine Stufe breit?`,
        find: [{ name: 'u', value: Q.rat(range, 2 ** bits), wrong: [[Q.rat(range, 2 * bits), 'Mit n Bits gibt es 2 hoch n Stufen, nicht 2 mal n.'], [Q.rat(range, bits), 'Geteilt wird durch die Zahl der Stufen, nicht der Bits.']] }],
        decimal: true,
        hints: [`${bits} Bits ergeben ${tx(`2^{${bits}}=${2 ** bits}`)} Stufen.`, `${tx(`\\frac{${range}}{${2 ** bits}}`)}.`],
        solution: `${tx(`\\frac{${range}}{${2 ** bits}}=${String(range / 2 ** bits).replace('.', '{,}')}`)} Volt.`,
      });
    },
  },
};

/** Verdopplungsverfahren: immer mal 2, die Ziffer vor dem Komma notieren. */
export const binaryDoublingGen: Spec = {
  id: nsGen('binary-doubling'),
  title: 'Nachkommastellen durch Verdoppeln',
  skills: [nsSkill('binary-fraction')],
  modes: ['scratchpad'],
  difficulties: [1, 3, 5],
  provokes: [],
  policy: fractionPolicy,
  ...base,
  makeCore(rng, d) {
    const places = d <= 1 ? rng.int(2, 3) : d === 3 ? 4 : 5;
    // Stufe 5: Zehntel gehen im Dualsystem nie auf, gefragt sind die ersten fünf Ziffern
    const endless = d >= 5;
    const den = endless ? 10 : 2 ** places;
    const n = endless ? rng.pick([1, 2, 3, 4, 6, 7, 8, 9]) : rng.int(1, 2 ** (places - 1)) * 2 - 1;
    const dec = (x: number): string => String(Number(x.toFixed(6))).replace('.', '{,}');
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
      instruction: `Wandle ${dec(n / den).replace('{,}', ',')} ins Dualsystem um: immer verdoppeln. Die Ziffer vor dem Komma ist die nächste Dualziffer, mit dem Rest geht es weiter.${endless ? ' Das geht hier nie zu Ende, schreib die ersten fünf Ziffern auf.' : ''}`,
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
  difficulties: [1, 3],
  provokes: [nsBug('binary-point-decimal')],
  policy: fractionPolicy,
  ...base,
  makeCore(rng, d) {
    const places = d <= 1 ? rng.int(1, 3) : rng.int(2, 4);
    const whole = d <= 1 ? rng.pick([0, 0, 1, 2, 3]) : rng.pick([0, 1, 2]);
    const n = rng.int(1, 2 ** (places - 1)) * 2 - 1;
    const bits = n.toString(2).padStart(places, '0');
    const w2 = whole.toString(2);
    const de = (x: number): string => String(Number(x.toFixed(6))).replace('.', ',');
    const value = whole + n / 2 ** places;
    const tex = (x: number): string => `\\(${de(x).replace(',', '{,}')}\\)`;
    const names = ['1/2', '1/4', '1/8', '1/16'];
    const parts = [...(whole ? [String(whole)] : []), ...[...bits].flatMap((b, i) => (b === '1' ? [names[i]!] : []))];
    const explanation = 'Nach dem Komma halbiert sich der Wert von Stelle zu Stelle: 1/2, 1/4, 1/8, 1/16.';
    if (d >= 3) {
      // Andersherum: Welche Dualzahl gehört zum Dezimalwert?
      const two = (b: string) => `\\(${w2}{,}${b}_2\\)`;
      const flipped = [...bits].reverse().join('');
      const later = `0${bits}`;
      const naive = n.toString(2);
      const wrong = [
        { b: flipped, text: 'Die Stellen stehen in der falschen Reihenfolge: Direkt nach dem Komma kommen die Halben.' },
        { b: later, text: 'Eine Stelle zu weit rechts, damit ist der Teil hinter dem Komma nur halb so groß.' },
        { b: naive, text: 'Die Nullen direkt hinter dem Komma fehlen.' },
        { b: `${bits}1`, text: 'Die letzte 1 ist zu viel, sie macht die Zahl ein Stück größer.' },
      ].filter((x, i, all) => x.b !== bits && all.findIndex((y) => y.b === x.b) === i);
      return choiceCore({
        instruction: `Gesucht ist die Dezimalzahl ${tex(value)} im Dualsystem.`,
        question: 'Welche Schreibweise stimmt?',
        options: shuffle(rng, [
          { text: two(bits), correct: true, feedback: `Richtig: ${parts.join(' + ')} = ${de(value)}.` },
          ...wrong.slice(0, 3).map((x) => ({ text: two(x.b), correct: false, feedback: x.text, bug: nsBug('binary-point-decimal') })),
        ]),
        explanation,
      });
    }
    return choiceCore({
      instruction: `Im Dualsystem steht \\(${w2}{,}${bits}_2\\).`,
      question: 'Welche Dezimalzahl ist das?',
      options: shuffle(
        rng,
        [
          { text: tex(value), correct: true, feedback: `Richtig: ${parts.join(' + ')} = ${de(value)}.` },
          { text: tex(Number(`${w2}.${bits}`)), correct: false, feedback: 'Das sind Zehntel, Hundertstel und Tausendstel. Im Dualsystem sind die Stellen Halbe, Viertel und Achtel wert.', bug: nsBug('binary-point-decimal') },
          { text: tex(whole + n / 10 ** String(n).length), correct: false, feedback: `Die Ziffern hinter dem Komma sind keine eigene Zahl ${n}. Jede Stelle hat ihren eigenen Wert.` },
          { text: tex(whole + n / 2 ** places / 2), correct: false, feedback: 'Die erste Stelle nach dem Komma ist schon 1/2 wert, nicht erst 1/4.' },
        ].filter((x, i, all) => all.findIndex((y) => y.text === x.text) === i),
      ),
      explanation,
    });
  },
};

const env = { next: NS_NEXT, lawPool: NS_RULES, bugPatterns: () => [...NS_BUG_PATTERNS, ...CORE_BUG_PATTERNS], lookup: nsLookup };

export const NS_GENERATORS: readonly ExerciseGenerator[] = [placeValueGen, binToDecGen, decToBinGen, hexGen, octalGen, groupsGen, twosGen, binaryAddGen, binaryCarryTableGen, binaryFractionGen, binaryDoublingGen, binaryFractionChoiceGen].map((spec) =>
  defineGenerator({ ...spec, moduleId: NS }, env),
);
