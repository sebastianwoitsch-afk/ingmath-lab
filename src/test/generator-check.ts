/** Gemeinsame Property-Prüfung für Aufgabengeneratoren aller Module. */
import { expect } from 'vitest';
import { checkEquivalence } from '../core/cas/equivalence';
import { checkTargetForms } from '../core/cas/target-forms';
import type { TargetFormChecker, TargetFormId } from '../core/cas/types';
import { checkPolicy } from '../core/learning/generator/policy';
import type { DifficultyLevel, Exercise, NumberPolicy } from '../core/learning/types';
import { isOp } from '../core/math/ast';
import type { DomainSpec, ExprNode } from '../core/math/types';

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

export function verifyExercise(ex: Exercise, policyFor: (d: DifficultyLevel) => NumberPolicy, lookup: (id: TargetFormId) => TargetFormChecker | undefined): void {
  const policy = policyFor(ex.difficulty);
  const chain = (lines: readonly ExprNode[], label: string) => {
    for (let i = 1; i < lines.length; i++) expect(step(lines[i - 1]!, lines[i]!, ex.domain) || probeOk(lines, i), `${ex.id} ${label} ${i}`).toBe(true);
  };
  switch (ex.mode) {
    case 'scratchpad':
    case 'target-challenge': {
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
      expect(ex.lines.length).toBeGreaterThanOrEqual(4);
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
