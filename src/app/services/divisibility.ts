/**
 * Kürz-Hinweis mit Teilbarkeitsregeln (TB1–TB7): Welcher gemeinsame Teiler zeigt sich
 * an Zähler und Nenner am schnellsten – und an welcher Regel erkennt man ihn?
 */
import { gcd } from '@core/math/rational';
import type { ExprNode } from '@core/math/types';

export interface DivisibilityHint {
  readonly divisor: number;
  /** Kartencode der Regel, z. B. „TB4“. */
  readonly code: string;
  /** Hinweistext ohne Mathematik-Markup. */
  readonly text: string;
}

const digitSum = (n: number): number => [...String(Math.abs(n))].reduce((s, d) => s + Number(d), 0);
const altSum = (n: number): number => [...String(Math.abs(n))].reverse().reduce((s, d, i) => s + (i % 2 === 0 ? 1 : -1) * Number(d), 0);
const lastDigits = (n: number, k: number): number => Math.abs(n) % 10 ** k;

/** Erkennungsmerkmal je Teiler, in der Reihenfolge, in der man im Kopf prüft (größte Wirkung zuerst). */
const RULES: readonly { readonly d: number; readonly code: string; readonly why: (a: number, b: number) => string }[] = [
  { d: 25, code: 'TB2', why: (a, b) => `Endziffern ${pad(lastDigits(a, 2))} und ${pad(lastDigits(b, 2))}` },
  { d: 9, code: 'TB4', why: (a, b) => `Quersummen ${digitSum(a)} und ${digitSum(b)}` },
  { d: 11, code: 'TB6', why: (a, b) => `alternierende Quersummen ${altSum(a)} und ${altSum(b)}` },
  { d: 10, code: 'TB1', why: () => 'beide enden auf 0' },
  { d: 8, code: 'TB2', why: (a, b) => `letzte drei Ziffern ${lastDigits(a, 3)} und ${lastDigits(b, 3)}` },
  { d: 4, code: 'TB2', why: (a, b) => `letzte zwei Ziffern ${lastDigits(a, 2)} und ${lastDigits(b, 2)}` },
  { d: 6, code: 'TB5', why: (a, b) => `beide gerade, Quersummen ${digitSum(a)} und ${digitSum(b)}` },
  { d: 5, code: 'TB1', why: () => 'Endziffern 0 oder 5' },
  { d: 3, code: 'TB3', why: (a, b) => `Quersummen ${digitSum(a)} und ${digitSum(b)}` },
  { d: 2, code: 'TB1', why: () => 'beide gerade' },
];

const pad = (n: number): string => String(n).padStart(2, '0');

/**
 * Hinweis für den Bruch a/b, wenn er sich kürzen lässt und groß genug ist, dass die
 * Regel hilft (größere Zahl > 50). Sonst undefined.
 */
export function divisibilityHint(a: number, b: number): DivisibilityHint | undefined {
  if (!Number.isInteger(a) || !Number.isInteger(b) || a === 0 || b === 0) return undefined;
  if (Math.max(Math.abs(a), Math.abs(b)) <= 50) return undefined;
  const g = gcd(a, b);
  if (g <= 1) return undefined;
  const rule = RULES.find((r) => g % r.d === 0);
  if (!rule) return { divisor: g, code: 'TB7', text: `Zähler und Nenner haben den gemeinsamen Teiler ${g} – kein Schnelltest, aber die Primfaktorzerlegung zeigt ihn.` };
  return { divisor: rule.d, code: rule.code, text: `${rule.why(a, b)} → beide durch ${rule.d} teilbar (${rule.code}).` };
}

/** Erster ganzzahliger Bruch im Term, der sich mit einer Teilbarkeitsregel kürzen lässt. */
export function divisibilityHintIn(node: ExprNode): DivisibilityHint | undefined {
  if (node.kind !== 'op') return undefined;
  if (node.op === 'Divide') {
    const [n, d] = node.args;
    if (n?.kind === 'num' && d?.kind === 'num' && n.value.den === 1 && d.value.den === 1) {
      const h = divisibilityHint(n.value.num, d.value.num);
      if (h) return h;
    }
  }
  for (const c of node.args) {
    const h = divisibilityHintIn(c);
    if (h) return h;
  }
  return undefined;
}

/** Die Regeln TB1–TB7 als Test – ohne Division durch d (für die Gegenprobe in den Tests). */
export function divisibleByRule(n: number, d: 2 | 3 | 4 | 5 | 6 | 8 | 9 | 10 | 11 | 12 | 15 | 18 | 25): boolean {
  const e = lastDigits(n, 1);
  switch (d) {
    case 2:
      return [0, 2, 4, 6, 8].includes(e);
    case 5:
      return e === 0 || e === 5;
    case 10:
      return e === 0;
    case 4:
      return lastDigits(n, 2) % 4 === 0;
    case 25:
      return [0, 25, 50, 75].includes(lastDigits(n, 2));
    case 8:
      return lastDigits(n, 3) % 8 === 0;
    case 3:
      return digitSum(n) % 3 === 0;
    case 9:
      return digitSum(n) % 9 === 0;
    case 6:
      return divisibleByRule(n, 2) && divisibleByRule(n, 3);
    case 11:
      return altSum(n) % 11 === 0;
    case 12:
      return divisibleByRule(n, 3) && divisibleByRule(n, 4);
    case 15:
      return divisibleByRule(n, 3) && divisibleByRule(n, 5);
    case 18:
      return divisibleByRule(n, 2) && divisibleByRule(n, 9);
  }
}
