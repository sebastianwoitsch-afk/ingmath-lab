/** Fehlermuster beim Umrechnen zwischen Zahlensystemen (Namespace "ns"). */
import { mutateEverywhere, type LocalMutation } from '@core/cas/bugs/helpers';
import type { BugPattern } from '@core/cas/types';
import { add, isNum, isOp, mul, neg, num, pow } from '@core/math/ast';
import { asLatex, type ExprNode } from '@core/math/types';
import { digitsOf, fromDigits, inBase, readPositional } from '../digits';
import { binaryPointDecimal, carryLost, signBitIgnored } from './extra';
import { nsBug, nsSkill } from '../ids';

function pattern(slug: string, p: Omit<BugPattern, 'id' | 'mutate' | 'category' | 'applicableTo'>, local: (n: ExprNode) => readonly LocalMutation[]): BugPattern {
  const id = nsBug(slug);
  return { id, category: 'counting', applicableTo: ['expression'], ...p, mutate: (ast) => mutateEverywhere(ast, id, local) };
}

/** Wert und Basis einer Zahl mit Basis oder einer Stellenwert-Summe. */
function based(n: ExprNode): { value: number; base: number } | undefined {
  if (isOp(n, 'InBase') && isNum(n.args[0]!) && isNum(n.args[1]!) && n.args[0].value.den === 1) return { value: n.args[0].value.num, base: n.args[1].value.num };
  return readPositional(n);
}

export const digitOrder = pattern(
  'digit-order',
  {
    title: 'Stellen falsch herum gelesen',
    misconception: 'Die Einerstelle steht rechts – sie hat den Stellenwert Basis hoch 0. Beim Restwertverfahren werden die Reste deshalb von unten nach oben gelesen.',
    wrongLaw: asLatex('1101_2=1\\cdot 2^0+1\\cdot 2^1+0\\cdot 2^2+1\\cdot 2^3'),
    correctLaw: asLatex('1101_2=1\\cdot 2^3+1\\cdot 2^2+0\\cdot 2^1+1\\cdot 2^0'),
    remediationSkills: [nsSkill('place-value')],
  },
  (n) => {
    const b = based(n);
    if (!b) return [];
    const ds = digitsOf(b.value, b.base);
    const rev = fromDigits([...ds].reverse(), b.base);
    return ds.length >= 2 && rev !== b.value ? [{ buggy: inBase(rev, b.base), correct: n }] : [];
  },
);

export const exponentFromOne = pattern(
  'exponent-from-one',
  {
    title: 'Stellen ab 1 statt ab 0 gezählt',
    misconception: 'Die rechte Stelle ist Basis hoch 0 = 1, nicht Basis hoch 1. Wer ab 1 zählt, bekommt das Basis-fache.',
    wrongLaw: asLatex('101_2=1\\cdot 2^3+0\\cdot 2^2+1\\cdot 2^1'),
    correctLaw: asLatex('101_2=1\\cdot 2^2+0\\cdot 2^1+1\\cdot 2^0'),
    remediationSkills: [nsSkill('place-value')],
  },
  (n) => {
    if (!isOp(n, 'InBase')) return [];
    const b = based(n);
    if (!b || b.value === 0) return [];
    const ds = digitsOf(b.value, b.base);
    const shifted = ds.map((d, i) => mul(num(d), pow(num(b.base), num(i + 1)))).reverse();
    return [{ buggy: shifted.length === 1 ? shifted[0]! : add(...shifted), correct: n }];
  },
);

export const hexLetter = pattern(
  'hex-letter',
  {
    title: 'Hex-Buchstabe falsch übersetzt',
    misconception: 'Nach 9 kommt A = 10, dann B = 11 … F = 15. Häufig wird um eins verschoben (A = 11) oder A als 1 gelesen.',
    wrongLaw: asLatex('2F_{16}=2\\cdot 16+16'),
    correctLaw: asLatex('2F_{16}=2\\cdot 16+15'),
    remediationSkills: [nsSkill('hex')],
  },
  (n) => {
    const b = based(n);
    if (!b || b.base !== 16 || !isOp(n, 'InBase')) return [];
    const ds = digitsOf(b.value, 16);
    if (!ds.some((d) => d >= 10)) return [];
    const plusOne = ds.reduce((s, d, i) => s + (d >= 10 ? d + 1 : d) * 16 ** i, 0);
    const asLetterIndex = ds.reduce((s, d, i) => s + (d >= 10 ? d - 9 : d) * 16 ** i, 0);
    return [
      { buggy: num(plusOne), correct: n },
      { buggy: num(asLetterIndex), correct: n },
    ];
  },
);

export const groupsFromLeft = pattern(
  'groups-from-left',
  {
    title: 'Bitgruppen von links gebildet',
    misconception: 'Vierer- (Hex) bzw. Dreiergruppen (Oktal) werden von RECHTS gebildet; links fehlende Stellen mit Nullen auffüllen.',
    wrongLaw: asLatex('101111_2=1011\\,11_2=B3_{16}'),
    correctLaw: asLatex('101111_2=0010\\,1111_2=2F_{16}'),
    remediationSkills: [nsSkill('groups')],
  },
  (n) => {
    if (!isOp(n, 'InBase')) return [];
    const b = based(n);
    if (!b || b.base !== 2) return [];
    const bits = b.value.toString(2);
    const out: LocalMutation[] = [];
    for (const [size, base] of [
      [4, 16],
      [3, 8],
    ] as const) {
      if (bits.length % size === 0) continue;
      const groups: number[] = [];
      for (let i = 0; i < bits.length; i += size) groups.push(parseInt(bits.slice(i, i + size), 2));
      out.push({ buggy: inBase(groups.reduce((s, g) => s * base + g, 0), base), correct: n });
    }
    return out;
  },
);

export const onesComplement = pattern(
  'ones-complement',
  {
    title: 'Einer- statt Zweierkomplement',
    misconception: 'Nur Bits invertieren ergibt 255 − |z|. Das Zweierkomplement braucht noch +1: Bitmuster = 256 − |z|.',
    wrongLaw: asLatex('-13\\mapsto 255-13=11110010_2'),
    correctLaw: asLatex('-13\\mapsto 256-13=11110011_2'),
    remediationSkills: [nsSkill('twos-complement')],
  },
  (n) => {
    if (!isOp(n, 'Add') || n.args.length !== 2) return [];
    const [a, b] = n.args as [ExprNode, ExprNode];
    return isNum(a) && a.value.num === 256 && isOp(b, 'Negate') ? [{ buggy: add(num(255), neg(b.args[0]!)), correct: n }] : [];
  },
);

export const NS_BUG_PATTERNS: readonly BugPattern[] = [digitOrder, exponentFromOne, hexLetter, groupsFromLeft, onesComplement, signBitIgnored, carryLost, binaryPointDecimal];
