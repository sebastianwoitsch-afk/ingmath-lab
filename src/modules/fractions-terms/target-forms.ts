/** Modulspezifische Zielformen. */
import { factored } from '@core/cas/target-forms/algebra';
import type { TargetFormChecker } from '@core/cas/types';
import { isNum, isOp, variables } from '@core/math/ast';
import { polyCoeffs } from '@core/math/polynomial';
import * as Q from '@core/math/rational';
import type { ExprNode } from '@core/math/types';
import { collectLikeTerms } from './rules/algebra';
import { factorBinomial, factorCommon, factorVieta } from './rules/factor';
import { splitMiddle } from './rules/leading';
import { evaluateAll } from './rules/fractions';

export const fullyFactored: TargetFormChecker = {
  id: 'fr/fully-factored',
  label: 'vollständig faktorisiert',
  check(ast, spec) {
    const top = factored.check(ast, { ...spec, id: 'factored' }).map((v) => ({ ...v, formId: this.id }));
    if (top.length) return top;
    const more = [factorCommon, factorBinomial, factorVieta, splitMiddle].flatMap((r) => r.apply(ast));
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

const hasDivision = (n: ExprNode): boolean => n.kind === 'op' && ((n.op === 'Divide' && variables(n.args[1]!).size > 0) || n.args.some(hasDivision));
/** x² + px + q ohne reelle Nullstelle. */
const irreducible = (d: ExprNode): boolean => {
  const q = polyCoeffs(d, [...variables(d)][0] ?? 'x');
  return !!q && q.length === 3 && Q.sub(Q.mul(q[1]!, q[1]!), Q.mul(Q.rat(4), Q.mul(q[2]!, q[0]!))).num < 0;
};

/** Summe von Brüchen c/(x − a) bzw. c/(x − a)² mit Zahl c, dazu (Bx + C)/(x² + e) ohne Nullstelle und ein Polynom aus der Division. */
export const partialFractions: TargetFormChecker = {
  id: 'fr/partial-fractions',
  label: 'in Partialbrüchen',
  check(ast) {
    const terms = isOp(ast, 'Add') ? ast.args : [ast];
    const v = [...variables(ast)][0] ?? 'x';
    const ok = (t: ExprNode): boolean => {
      if (isOp(t, 'Negate')) return ok(t.args[0]!);
      if (isOp(ast, 'Add') && !hasDivision(t)) return polyCoeffs(t, v) !== undefined; // ganzrationaler Teil
      if (!isOp(t, 'Divide')) return false;
      if (irreducible(t.args[1]!)) return (polyCoeffs(t.args[0]!, v)?.length ?? 9) <= 2;
      if (!isNum(t.args[0]!)) return false;
      const d = t.args[1]!;
      const lin = (e: ExprNode) => {
        const vs = [...variables(e)];
        if (vs.length !== 1) return false;
        const p = polyCoeffs(e, vs[0]!);
        return !!p && p.length === 2 && Q.eq(p[1]!, Q.ONE);
      };
      return lin(d) || (isOp(d, 'Power') && isNum(d.args[1]!) && lin(d.args[0]!));
    };
    return terms.every(ok) ? [] : [{ formId: this.id, message: 'Zerlege weiter: Über einem Linearfaktor steht nur eine Zahl, über x² + e steht Bx + C.' }];
  },
};

export const FR_TARGET_FORMS: readonly TargetFormChecker[] = [fullyFactored, collected, partialFractions];
