/**
 * Regelbasierte Lösungsstrategie: wendet in jedem Schritt die erste passende
 * Regel (nach Priorität) an der ersten Stelle (Pre-Order) an. Liefert den
 * Referenz-Lösungsweg und den „nächsten Schritt“ für Hinweise.
 */
import { equals, isNum, isOp, numR, variables } from '../../math/ast';
import { toLatex } from '../../math/latex';
import * as Q from '../../math/rational';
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

/**
 * Getippte gekürzte Brüche als eine Zahl lesen, so wie sie auch im Lösungsweg stehen: 7/2 ist dort 7/2 und keine Rechnung „7 : 2“.
 * Ohne das fänden die Regeln in (x + 7/2)² keine Zahl und schlügen den Rückweg vor. Ungekürzte Brüche (84/126) bleiben, denn Kürzen ist ein Schritt.
 */
export function readFractions(n: ExprNode): ExprNode {
  if (n.kind !== 'op' || n.op === 'InBase') return n;
  const args = n.args.map(readFractions);
  const [a, b] = args;
  if (n.op === 'Divide' && a && b && isNum(a) && isNum(b) && a.value.den === 1 && b.value.den === 1 && b.value.num > 1) {
    const r = Q.rat(a.value.num, b.value.num);
    if (r.den === b.value.num) return numR(r);
  }
  if (isOp(n, 'Negate') && a && isNum(a) && a.value.den !== 1) return numR(Q.neg(a.value));
  return { ...n, args };
}

/** Nächster Schritt, den man auch sieht: Reine Umbauten im Hintergrund (Bruch wird zur Zahl) werden übersprungen. */
export function nextVisible(typed: ExprNode, rules: readonly RewriteRule[]): RuleApplication | undefined {
  // Reine Zahlenterme bleiben: Dort sind die Brüche selbst die Aufgabe (Doppelbruch, Brüche malnehmen)
  const ast = variables(typed).size ? readFractions(typed) : typed;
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
