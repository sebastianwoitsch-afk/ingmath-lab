/** Modulspezifische Zielformen. */
import { factored } from '@core/cas/target-forms/algebra';
import type { TargetFormChecker } from '@core/cas/types';
import { isNum, isOp, variables } from '@core/math/ast';
import { polyCoeffs } from '@core/math/polynomial';
import * as Q from '@core/math/rational';
import type { ExprNode } from '@core/math/types';
import { collectLikeTerms } from './rules/algebra';
import { factorBinomial, factorCommon, factorVieta } from './rules/factor';
import { evaluateAll } from './rules/fractions';

export const fullyFactored: TargetFormChecker = {
  id: 'fr/fully-factored',
  label: 'vollständig faktorisiert',
  check(ast, spec) {
    const top = factored.check(ast, { ...spec, id: 'factored' }).map((v) => ({ ...v, formId: this.id }));
    if (top.length) return top;
    const more = [factorCommon, factorBinomial, factorVieta].flatMap((r) => r.apply(ast));
    return more.length ? [{ formId: this.id, message: 'Ein Faktor lässt sich noch weiter zerlegen.', at: more[0]!.at }] : [];
  },
};

export const collected: TargetFormChecker = {
  id: 'fr/collected',
  label: 'zusammengefasst',
  check(ast) {
    const open = [...collectLikeTerms.apply(ast), ...evaluateAll.apply(ast)];
    return open.length ? [{ formId: this.id, message: 'Gleichartige Terme oder Zahlen lassen sich noch zusammenfassen.', at: open[0]!.at }] : [];
  },
};

/** Summe von Brüchen c/(x − a) bzw. c/(x − a)² mit Zahl c im Zähler. */
export const partialFractions: TargetFormChecker = {
  id: 'fr/partial-fractions',
  label: 'in Partialbrüchen',
  check(ast) {
    const terms = isOp(ast, 'Add') ? ast.args : [ast];
    const ok = (t: ExprNode): boolean => {
      if (isOp(t, 'Negate')) return ok(t.args[0]!);
      if (!isOp(t, 'Divide') || !isNum(t.args[0]!)) return false;
      const d = t.args[1]!;
      const lin = (e: ExprNode) => {
        const vs = [...variables(e)];
        if (vs.length !== 1) return false;
        const p = polyCoeffs(e, vs[0]!);
        return !!p && p.length === 2 && Q.eq(p[1]!, Q.ONE);
      };
      return lin(d) || (isOp(d, 'Power') && isNum(d.args[1]!) && lin(d.args[0]!));
    };
    return terms.every(ok) ? [] : [{ formId: this.id, message: 'Jeder Summand soll eine Zahl durch einen Linearfaktor (oder sein Quadrat) sein.' }];
  },
};

export const FR_TARGET_FORMS: readonly TargetFormChecker[] = [fullyFactored, collected, partialFractions];
