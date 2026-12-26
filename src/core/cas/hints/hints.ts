/**
 * 3-Stufen-Hinweise aus der aktuellen Zeile – nie aus einer fest
 * hinterlegten Musterlösung, damit sie auch zu eigenen Wegen passen.
 *  1 Strategie: welches Gesetz hilft?
 *  2 Struktur: welcher Teilterm zuerst?
 *  3 Nächster Schritt (nur EINER, nicht die ganze Lösung)
 */
import { isStatement } from '../../math/ast';
import { toLatex } from '../../math/latex';
import { asLatex, type ExprNode, type MathTerm } from '../../math/types';
import { lineKindOf } from '../adapter/mathjson';
import { checkTargetForms } from '../target-forms';
import type { Hint, HintLevel, RewriteRule, TargetFormChecker, TargetFormId, TargetFormSpec } from '../types';
import { nextVisible } from '../rules/strategy';

export interface HintRequest {
  readonly current: ExprNode;
  readonly level: HintLevel;
  readonly rules: readonly RewriteRule[];
  readonly targetForms: readonly TargetFormSpec[];
  readonly lookup: (id: TargetFormId) => TargetFormChecker | undefined;
}

const term = (ast: ExprNode): MathTerm => ({ latex: asLatex(toLatex(ast)), ast, kind: lineKindOf(ast) });

export function hintFor(req: HintRequest): Hint {
  const found = nextVisible(req.current, req.rules);
  // Ein Hinweis „a = a“ hilft niemandem
  const app = found && toLatex(found.before) !== toLatex(found.after) ? found : undefined;
  const report = checkTargetForms(req.current, req.targetForms, req.lookup);

  if (!app) {
    if (report.satisfied) return { level: 1, text: 'Die Zielform ist erreicht – du bist fertig.' };
    const v = report.results.flatMap((r) => r.violations)[0];
    if (req.level === 2 && v?.at) return { level: 2, text: v.message, focus: v.at };
    return { level: 1, text: v?.message ?? 'Prüfe, welche Zielform noch fehlt.' };
  }

  const rule = req.rules.find((r) => r.id === app.ruleId)!;
  switch (req.level) {
    case 1:
      return { level: 1, text: `Denk an: ${rule.name}  \\(${rule.law}\\)`, ruleId: rule.id };
    case 2:
      return { level: 2, text: [`Forme zuerst \\(${toLatex(app.before)}\\) um.`, rule.aid?.(app.before)].filter(Boolean).join(' '), focus: app.at };
    case 3:
      return {
        level: 3,
        text: `\\(${toLatex(app.before)} ${isStatement(app.before) ? '\\iff ' : '='} ${toLatex(app.after)}\\)`,
        nextStep: term(app.result),
      };
  }
}
