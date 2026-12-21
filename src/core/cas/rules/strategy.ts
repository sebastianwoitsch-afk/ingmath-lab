/**
 * Regelbasierte Lösungsstrategie: wendet in jedem Schritt die erste passende
 * Regel (nach Priorität) an der ersten Stelle (Pre-Order) an. Liefert den
 * Referenz-Lösungsweg und den „nächsten Schritt“ für Hinweise.
 */
import { equals } from '../../math/ast';
import type { ExprNode } from '../../math/types';
import type { RewriteRule, RuleApplication } from '../types';

export interface PathStep {
  readonly ast: ExprNode;
  readonly application: RuleApplication;
}

export function nextApplication(ast: ExprNode, rules: readonly RewriteRule[]): RuleApplication | undefined {
  for (const rule of rules) {
    const app = rule.apply(ast).find((a) => !equals(a.result, ast));
    if (app) return app;
  }
  return undefined;
}

export function solvePath(start: ExprNode, rules: readonly RewriteRule[], maxSteps = 16): PathStep[] {
  const steps: PathStep[] = [];
  let cur = start;
  for (let i = 0; i < maxSteps; i++) {
    const app = nextApplication(cur, rules);
    if (!app) break;
    cur = app.result;
    steps.push({ ast: cur, application: app });
  }
  return steps;
}
