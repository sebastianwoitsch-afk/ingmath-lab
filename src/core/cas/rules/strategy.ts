/**
 * Regelbasierte Lösungsstrategie: wendet in jedem Schritt die erste passende
 * Regel (nach Priorität) an der ersten Stelle (Pre-Order) an. Liefert den
 * Referenz-Lösungsweg und den „nächsten Schritt“ für Hinweise.
 */
import { equals } from '../../math/ast';
import { toLatex } from '../../math/latex';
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

const shown = (n: ExprNode): string => toLatex(n).replace(/-0(?![\d{.,])/g, '+0');

/** Nächster Schritt, den man auch sieht: Reine Umbauten im Hintergrund (Bruch wird zur Zahl) werden übersprungen. */
export function nextVisible(ast: ExprNode, rules: readonly RewriteRule[]): RuleApplication | undefined {
  let app = nextApplication(ast, rules);
  for (let i = 0; app && i < 4 && shown(app.result) === shown(ast); i++) app = nextApplication(app.result, rules);
  return app;
}

export function solvePath(start: ExprNode, rules: readonly RewriteRule[], maxSteps = 16): PathStep[] {
  const steps: PathStep[] = [];
  let cur = start;
  for (let i = 0; i < maxSteps; i++) {
    const app = nextApplication(cur, rules);
    if (!app) break;
    // −(9) und −9 sehen gleich aus, −0 und +0 sind dasselbe: keine eigene Zeile, sonst stünde sie zweimal da
    const same = shown(app.result) === shown(cur);
    cur = app.result;
    if (!same) steps.push({ ast: cur, application: app });
    else if (steps.length) steps.push({ ...steps.pop()!, ast: cur });
  }
  return steps;
}
