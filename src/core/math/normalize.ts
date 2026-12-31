/**
 * Leichte Normalisierung für strukturelle Vergleiche.
 *  - tidy():      flach machen, rein numerische Teilterme exakt ausrechnen,
 *                 Doppel-Negationen entfernen. Reihenfolge bleibt (für Anzeige).
 *  - normalize(): tidy + Zahlen in Summen/Produkten zusammenfassen + kommutativ sortieren.
 * Bewusst KEIN CAS: was hier gleich ist, ist garantiert gleich (confidence 1).
 */
import { isNum, isOp, key, numR } from './ast';
import { evalExact } from './evaluate';
import * as Q from './rational';
import type { ExprNode, Rational } from './types';

function foldNumeric(n: ExprNode): ExprNode {
  // (7)' = 0 ist ein eigener Schritt, keine stille Rechnung.
  // Zahlen mit Basis (1011_2) behalten ihre Schreibweise – die Basis ist Teil der Aufgabe
  if (n.kind !== 'op' || n.op === 'InBase' || n.op === 'Derive' || n.op === 'Integral' || n.op === 'DefInt' || n.op === 'EvalAt' || n.op === 'Laplace' || n.op === 'InvLaplace' || !n.args.every(isNum)) return n;
  const v = evalExact(n, {});
  return typeof v === 'string' ? n : numR(v);
}

/** Nur verschachtelte Summen/Produkte flach machen – keine Zahlen ausrechnen. */
export function flatten(n: ExprNode): ExprNode {
  if (n.kind !== 'op') return n;
  let args = n.args.map(flatten);
  if (n.op === 'Add' || n.op === 'Multiply') {
    args = args.flatMap((a) => (isOp(a, n.op) ? a.args : [a]));
    if (args.length === 1) return args[0]!;
  }
  return { ...n, args };
}

export function tidy(n: ExprNode): ExprNode {
  if (n.kind !== 'op') return n;
  let args = n.args.map(tidy);
  if (n.op === 'Add' || n.op === 'Multiply') {
    args = args.flatMap((a) => (isOp(a, n.op) ? a.args : [a]));
    if (args.length === 1) return args[0]!;
  }
  if (n.op === 'Negate') {
    const a = args[0]!;
    if (isNum(a)) return numR(Q.neg(a.value));
    if (isOp(a, 'Negate')) return a.args[0]!;
  }
  return foldNumeric({ ...n, args });
}

/**
 * Wie tidy(), aber ohne Zahlen auszurechnen: Rechenansätze aus reinen Zahlen
 * (\frac{3}{5}\cdot\frac{3}{5}) bleiben sichtbar – wichtig für Fehlersuche und Erklärungen.
 */
export function tidyStructure(n: ExprNode): ExprNode {
  if (n.kind !== 'op') return n;
  let args = n.args.map(tidyStructure);
  if (n.op === 'Add' || n.op === 'Multiply') {
    args = args.flatMap((a) => (isOp(a, n.op) ? a.args : [a]));
    if (args.length === 1) return args[0]!;
  }
  if (n.op === 'Negate') {
    const a = args[0]!;
    if (isNum(a)) return numR(Q.neg(a.value));
    if (isOp(a, 'Negate')) return a.args[0]!;
  }
  return { ...n, args };
}

function combineNumbers(o: 'Add' | 'Multiply', args: readonly ExprNode[]): ExprNode[] {
  const nums = args.filter(isNum).map((a) => a.value);
  const rest = args.filter((a) => !isNum(a));
  if (nums.length === 0) return [...rest];
  let c: Rational;
  try {
    c = o === 'Add' ? nums.reduce(Q.add, Q.ZERO) : nums.reduce(Q.mul, Q.ONE);
  } catch {
    return [...args];
  }
  const neutral = o === 'Add' ? Q.isZero(c) : Q.eq(c, Q.ONE);
  return neutral && rest.length > 0 ? rest : [numR(c), ...rest];
}

export function normalize(n: ExprNode): ExprNode {
  const t = tidy(n);
  if (t.kind !== 'op') return t;
  let args = t.args.map(normalize);
  if (t.op === 'Add' || t.op === 'Multiply') {
    args = combineNumbers(t.op, args.flatMap((a) => (isOp(a, t.op) ? a.args : [a])));
    if (args.length === 1) return args[0]!;
    args = [...args].sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0));
  }
  return { ...t, args };
}
