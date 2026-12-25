/** Gemeinsame Property-Prüfung für Aufgabengeneratoren aller Module. */
import { expect } from 'vitest';
import { parseLatex } from '../core/cas/adapter/latex-parser';
import { checkEquivalence } from '../core/cas/equivalence';
import { checkTargetForms } from '../core/cas/target-forms';
import type { TargetFormChecker, TargetFormId } from '../core/cas/types';
import { checkPolicy } from '../core/learning/generator/policy';
import type { DifficultyLevel, Exercise, NumberPolicy } from '../core/learning/types';
import { isOp, variables } from '../core/math/ast';
import { evaluate, valueToNumber } from '../core/math/evaluate';
import * as Q from '../core/math/rational';
import type { DomainSpec, ExprNode, Rational } from '../core/math/types';

export const eq = (a: ExprNode, b: ExprNode, domain: DomainSpec): boolean => {
  const r = checkEquivalence(a, b, { domain, samples: 12 }).relation;
  return r === 'equivalent' || r === 'equivalent-restricted';
};
/** Gültiger Schritt eines Lösungswegs: äquivalent oder (Quadrieren, mit Nenner multiplizieren) Folgerung. */
export const step = (a: ExprNode, b: ExprNode, domain: DomainSpec): boolean => {
  const r = checkEquivalence(a, b, { domain, samples: 12 }).relation;
  return r === 'equivalent' || r === 'equivalent-restricted' || r === 'implied';
};

/** Probe-Zeile: muss genau die Lösungsmenge der Startzeile haben. */
function probeOk(lines: readonly ExprNode[], i: number): boolean {
  return i === lines.length - 1 && eq(lines[0]!, lines[i]!, { variables: [] });
}

/**
 * Frage nach fehlenden Werten: Die Gleichung muss mit den Lösungen für alle übrigen Buchstaben gelten,
 * mit jedem anderen Wert nicht, und der Lösungsweg muss die Lösung nennen.
 */
export function verifyAsk(ex: Extract<Exercise, { mode: 'scratchpad' }>): void {
  const t = ex.table!;
  if (!t.solution) return;
  const cells = t.cells.map((row) => row[0]!).map((c) => ('answer' in c ? c : undefined)!);
  const label = `${ex.id}: ${ex.instruction}`;
  expect(t.hints?.every((h) => h.length > 5), label).toBe(true);
  cells.forEach((c) => {
    const shown = c.answerLatex.replace(/[{}\s]/g, '');
    expect(t.solution!.replace(/[{}\s]/g, '').includes(shown), `${label} – Lösung nennt ${c.answerLatex} nicht: ${t.solution}`).toBe(true);
    for (const m of c.mistakes ?? []) expect(Q.eq(m.value, c.answer), label).toBe(false);
  });
  if (!t.check) return;
  const ast = parseLatex(t.check);
  expect(isOp(ast, 'Equal'), `${label} – ${t.check}`).toBe(true);
  const [l, r] = (ast as { args: readonly ExprNode[] }).args as [ExprNode, ExprNode];
  const free = [...variables(ast)].filter((v) => !(t.rowHeads as readonly string[]).includes(v));
  const holds = (values: readonly Rational[]): boolean => {
    let seen = 0;
    for (const s of [Q.rat(2), Q.rat(3), Q.rat(7, 2), Q.rat(5, 3), Q.rat(11)]) {
      const env: Record<string, Rational> = Object.fromEntries(t.rowHeads.map((n, i) => [n, values[i]!]));
      free.forEach((v, i) => (env[v] = Q.add(s, Q.rat(i, 3))));
      const [a, b] = [evaluate(l, env), evaluate(r, env)];
      if (!a || !b) continue;
      seen++;
      const [x, y] = [valueToNumber(a), valueToNumber(b)];
      if (Math.abs(x - y) > 1e-9 * Math.max(1, Math.abs(x), Math.abs(y))) return false;
    }
    return seen > 0;
  };
  const right = cells.map((c) => c.answer);
  expect(holds(right), `${label} – ${t.check} stimmt nicht`).toBe(true);
  right.forEach((v, i) => expect(holds(right.map((w, k) => (k === i ? Q.add(v, Q.rat(7, 13)) : w))), `${label} – ${t.rowHeads[i]} ist beliebig`).toBe(false));
}

export function verifyExercise(ex: Exercise, policyFor: (d: DifficultyLevel) => NumberPolicy, lookup: (id: TargetFormId) => TargetFormChecker | undefined): void {
  const policy = policyFor(ex.difficulty);
  const chain = (lines: readonly ExprNode[], label: string) => {
    for (let i = 1; i < lines.length; i++) expect(step(lines[i - 1]!, lines[i]!, ex.domain) || probeOk(lines, i), `${ex.id} ${label} ${i}`).toBe(true);
  };
  switch (ex.mode) {
    case 'scratchpad':
    case 'target-challenge': {
      if (ex.mode === 'scratchpad' && ex.table) {
        verifyAsk(ex);
        break;
      }
      const lines = [ex.start.ast, ...ex.reference.map((s) => s.term.ast)];
      chain(lines, 'Schritt');
      expect(checkTargetForms(lines.at(-1)!, ex.targetForms, lookup).satisfied, ex.id).toBe(true);
      expect(checkPolicy(lines, policy), ex.id).toEqual([]);
      break;
    }
    case 'gap-fill': {
      expect(ex.gaps.length).toBeGreaterThanOrEqual(1);
      expect(ex.gaps.every((g) => g >= 1 && g < ex.lines.length)).toBe(true);
      chain(ex.lines.map((l) => l.ast), 'Zeile');
      break;
    }
    case 'bug-hunt': {
      expect(ex.lines.length).toBeGreaterThanOrEqual(ex.difficulty <= 2 ? 3 : 4);
      for (let i = 1; i < ex.lines.length; i++) {
        expect(step(ex.lines[i - 1]!.ast, ex.lines[i]!.ast, ex.domain), `${ex.id} Zeile ${i}`).toBe(i !== ex.faultyIndex);
      }
      break;
    }
    case 'blitz': {
      const q = ex.question;
      if (q.kind === 'true-false' && q.equivalence) {
        expect(eq(q.equivalence.left.ast, q.equivalence.right.ast, ex.domain)).toBe(q.isTrue);
      } else if (q.kind === 'true-false') {
        expect(isOp(q.claim.ast, 'Equal')).toBe(true);
        const [l, r] = (q.claim.ast as { args: readonly ExprNode[] }).args as [ExprNode, ExprNode];
        expect(eq(l, r, ex.domain)).toBe(q.isTrue);
      } else expect(q.options.filter((o) => o.correct)).toHaveLength(1);
      break;
    }
  }
}
