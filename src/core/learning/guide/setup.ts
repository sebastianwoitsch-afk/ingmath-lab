/**
 * Prüft einen selbst geschriebenen Ansatz. Es zählt jede gleichwertige Gleichung, nicht nur die der Aufgabe.
 * Bei zwei Unbekannten dürfen die Gleichungen einzeln kommen.
 */
import { checkEquivalence } from '../../cas/equivalence';
import { and, isOp, isStatement, variables } from '../../math/ast';
import { evaluate, valueToNumber } from '../../math/evaluate';
import type { Rational } from '../../math/types';
import * as Q from '../../math/rational';
import type { BugPatternId } from '../../ids';
import type { DomainSpec, ExprNode } from '../../math/types';
import type { ScratchpadExercise } from '../types';

export type SetupVerdict =
  /** Ansatz vollständig. */
  | { readonly kind: 'done' }
  /** Eine von zwei Gleichungen steht. */
  | { readonly kind: 'part' }
  /** Kein Fehler, aber noch kein Ansatz: Term statt Gleichung, schon das Ergebnis, zweimal dasselbe. */
  | { readonly kind: 'note'; readonly text: string }
  | { readonly kind: 'wrong'; readonly text: string; readonly bug?: BugPatternId };

const WRONG = 'Diese Gleichung passt noch nicht zur Geschichte. Lies sie dir laut vor: Was steht links, was steht rechts, und ist das wirklich gleich viel?';
const RESULT = 'Das sieht schon nach einem Ergebnis aus. Schreib zuerst die Gleichung auf, die zur Geschichte passt. Ausgerechnet wird im nächsten Schritt.';

type Point = Readonly<Record<string, Rational>>;

const isEquation = (e: ExprNode): boolean => isOp(e, 'Equal');
const equations = (e: ExprNode): readonly ExprNode[] => (isOp(e, 'And') ? e.args.flatMap(equations) : [e]);

/** Links minus rechts an einer Stelle; undefined, wo die Gleichung nicht definiert ist. */
const gap = (e: ExprNode, at: Point): number | undefined => {
  const [l, r] = (e as { args: readonly ExprNode[] }).args.map((a) => evaluate(a, at));
  return l && r ? valueToNumber(l) - valueToNumber(r) : undefined;
};
const near0 = (n: number | undefined): boolean => n !== undefined && Math.abs(n) < 1e-7;

/** Lösung x = …, y = … aus der letzten Zeile des Lösungswegs. */
function solution(e: ScratchpadExercise): Point {
  const last = e.reference.at(-1)?.term.ast;
  const out: Record<string, Rational> = {};
  for (const eq of last ? equations(last) : []) {
    if (!isEquation(eq)) continue;
    const [l, r] = (eq as { args: readonly ExprNode[] }).args as [ExprNode, ExprNode];
    const v = evaluate(r, {});
    if (l.kind === 'sym' && v?.exact) out[l.name] = v.value;
  }
  return out;
}

const PROBES: readonly (readonly [number, number])[] = [[1, 2], [3, 7], [-4, 5], [11, -3], [6, 13]];
/** Dieselbe Gleichung bis auf einen Faktor (zwei Unbekannte). */
function sameLine(a: ExprNode, b: ExprNode): boolean {
  let ratio: number | undefined;
  for (const [x, y] of PROBES) {
    const at = { x: Q.rat(x), y: Q.rat(y) };
    const [p, q] = [gap(a, at), gap(b, at)];
    if (p === undefined || q === undefined) return false;
    if (Math.abs(q) < 1e-9 || Math.abs(p) < 1e-9) {
      if (Math.abs(q) < 1e-9 !== Math.abs(p) < 1e-9) return false;
      continue;
    }
    ratio ??= p / q;
    if (Math.abs(p / q - ratio) > 1e-7 * Math.abs(ratio)) return false;
  }
  return ratio !== undefined;
}

const equal = (a: ExprNode, b: ExprNode, domain: DomainSpec): boolean => {
  const r = checkEquivalence(a, b, { domain, samples: 12 }).relation;
  return r === 'equivalent' || r === 'equivalent-restricted';
};

/** Sagen zwei Gleichungen dasselbe? */
export const sameEquation = (a: ExprNode, b: ExprNode, domain: DomainSpec): boolean => (domain.variables.length > 1 ? sameLine(a, b) : equal(a, b, domain));

/** „x = 5“ oder „x = 5 ∨ x = 45“: links die Unbekannte allein, rechts eine fertige Zahl. */
const isResult = (e: ExprNode): boolean =>
  isOp(e, 'Or') || isOp(e, 'And') ? e.args.every(isResult) : isEquation(e) && (e as { args: readonly ExprNode[] }).args[0]!.kind === 'sym' && variables((e as { args: readonly ExprNode[] }).args[1]!).size === 0;

export function judgeSetup(e: ScratchpadExercise, line: ExprNode, collected: readonly ExprNode[] = []): SetupVerdict {
  const task = e.guide!.setup!;
  if (!isStatement(line)) return { kind: 'note', text: 'Das ist ein Term. Schreib eine ganze Gleichung mit Gleichheitszeichen.' };
  const known = (l: ExprNode): SetupVerdict | undefined => {
    const m = task.mistakes.find((x) => sameEquation(x.equation.ast, l, e.domain));
    return m && { kind: 'wrong', text: m.text, ...(m.bug ? { bug: m.bug } : {}) };
  };
  if (e.domain.variables.length < 2) {
    if (equal(e.start.ast, line, e.domain)) return isResult(line) ? { kind: 'note', text: RESULT } : { kind: 'done' };
    return known(line) ?? (isResult(line) ? { kind: 'note', text: RESULT } : { kind: 'wrong', text: WRONG });
  }
  const lines = equations(line);
  if (!lines.every(isEquation)) return { kind: 'wrong', text: WRONG };
  const at = solution(e);
  const off = lines.find((l) => !near0(gap(l, at)));
  if (off) return known(off) ?? (isResult(line) ? { kind: 'note', text: RESULT } : { kind: 'wrong', text: WRONG });
  if (lines.some(isResult)) return { kind: 'note', text: RESULT };
  if (collected.length && lines.every((l) => collected.some((c) => sameLine(c, l)))) return { kind: 'note', text: 'Das sagt dasselbe wie deine erste Gleichung. Der Text verrät noch etwas Zweites.' };
  const all = [...collected, ...lines];
  return all.length > 1 && equal(e.start.ast, and(...all), e.domain) ? { kind: 'done' } : { kind: 'part' };
}
