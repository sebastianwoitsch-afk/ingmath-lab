/** Zielformen: allgemeine Lösung mit C und Lösung zum Anfangswert, beide nach y aufgelöst. */
import type { TargetFormChecker, TargetFormId } from '@core/cas/types';
import { isOp, variables, walk } from '@core/math/ast';
import { expArg } from '@core/math/derive';
import { hasPlusMinus } from '@core/math/plusminus';
import type { ExprNode } from '@core/math/types';
import { derivedTarget } from '../derivatives/target-forms';
import { contains, explicit } from './rules';

const checker = (slug: string, label: string, general: boolean): TargetFormChecker => {
  const formId = `dg/${slug}` as TargetFormId;
  const one = (message: string) => [{ formId, message }];
  return {
    id: formId,
    label,
    check(ast, ...rest) {
      if (contains(ast, 'Derive')) return one('Es steht noch y′ da. Gesucht ist y selbst.');
      if (contains(ast, 'Integral')) return one('Es steht noch ein Integralzeichen da. Integriere beide Seiten.');
      const g = explicit(ast);
      if (!g) return one('Lös noch nach y auf, bis y allein auf einer Seite steht.');
      const free = [...variables(ast)].some((v) => v !== 'x' && v !== 'y');
      if (general && !free) return one('Es fehlt die Konstante C. Ohne Anfangswert gibt es unendlich viele Lösungen.');
      if (!general && free) return one('Das ist die allgemeine Lösung. Setz jetzt den Anfangswert ein und bestimme C.');
      if (general && (hasPlusMinus(ast) || constantUp(g))) return one('Hol das C aus der Hochzahl: \\(e^{R+C}\\) ist \\(e^C\\cdot e^R\\), und \\(\\pm e^C\\) heißt wieder C.');
      return derivedTarget.check(g, ...rest).length ? one('Rechne die Zahlen noch zusammen und lass Überflüssiges wie mal 1 weg.') : [];
    },
  };
};
const constantUp = (n: ExprNode): boolean => { for (const [m] of walk(n)) { const e = isOp(m, 'Power') || isOp(m, 'Exp') ? expArg(m) : undefined; if (e && [...variables(e)].some((v) => v !== 'x')) return true; } return false; };
export const generalTarget = checker('general', 'y = … mit C', true);
export const particularTarget = checker('particular', 'y = … ohne C', false);
export const DG_TARGET_FORMS: readonly TargetFormChecker[] = [generalTarget, particularTarget];
