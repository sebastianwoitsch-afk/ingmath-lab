/**
 * Regeln Schritt 3: Werte am Einheitskreis, Additionstheoreme, Hyperbelfunktionen über e-Terme
 * und e^{ln a} = a. Exponential- und Wachstumsgleichungen löst die Strategie aus Modul 3.
 */
import { makeTrigValue } from '@core/cas/rules/trig';
import { trigExact } from '@core/math/trig';
import { applyEverywhere } from '@core/cas/rules/helpers';
import type { RewriteRule } from '@core/cas/types';
import { add, div, isNum, isOp, mul, neg, num, numR, op, pow, variables } from '@core/math/ast';
import { evalExact, evalFloat } from '@core/math/evaluate';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode } from '@core/math/types';
import { fnRule, fnSkill } from '../ids';

const F7 = fnSkill('exp');
const F10 = fnSkill('trig-basics');
const F13 = fnSkill('hyperbolic');
const F14 = fnSkill('addition');

const E: ExprNode = { kind: 'const', name: 'ExponentialE' } as ExprNode;
const isE = (n: ExprNode): boolean => n.kind === 'const' && (n as { name: string }).name === 'ExponentialE';

/** Alle passenden Teilterme in EINEM Schritt ersetzen (von außen nach innen, Treffer werden nicht weiter zerlegt). */
function replaceAll(n: ExprNode, f: (n: ExprNode) => ExprNode | undefined): { node: ExprNode; changed: boolean } {
  const r = f(n);
  if (r) return { node: r, changed: true };
  if (n.kind !== 'op') return { node: n, changed: false };
  let changed = false;
  const args = n.args.map((a) => {
    const x = replaceAll(a, f);
    changed ||= x.changed;
    return x.node;
  });
  return { node: changed ? { ...n, args } : n, changed };
}

function allAtOnce(id: RewriteRule['id'], f: (n: ExprNode) => ExprNode | undefined) {
  return (ast: ExprNode) => {
    const r = replaceAll(ast, f);
    return r.changed ? [{ ruleId: id, at: [], before: ast, after: r.node, result: r.node }] : [];
  };
}

const single = makeTrigValue(fnRule('trig-value'), [F10, F14]);
/** Werte am Einheitskreis – alle sin/cos/tan mit Tafelwinkel gleichzeitig. */
export const trigValue: RewriteRule = {
  ...single,
  apply: allAtOnce(single.id, (n) => (isOp(n, 'Sin') || isOp(n, 'Cos') || isOp(n, 'Tan') ? trigExact(n.op as 'Sin' | 'Cos' | 'Tan', n.args[0]!) : undefined)),
};

/** Zahlterm ohne Variablen mit (numerisch erkanntem) kleinem rationalem Wert. */
function rationalValue(n: ExprNode): ExprNode | undefined {
  if (variables(n).size) return undefined;
  const v = evalExact(n, {});
  if (typeof v !== 'string') return numR(v);
  const f = evalFloat(n, {});
  if (f === undefined || !Number.isFinite(f)) return undefined;
  for (let den = 1; den <= 64; den++) {
    const k = Math.round(f * den);
    if (Math.abs(f * den - k) < 1e-9) return numR(Q.rat(k, den));
  }
  return undefined;
}

/** sin(α ± β), cos(α ± β) ausschreiben. */
export const additionTheorem: RewriteRule = {
  id: fnRule('addition'),
  name: 'Additionstheorem',
  law: asLatex('\\sin\\left(\\alpha+\\beta\\right)=\\sin\\alpha\\cos\\beta+\\cos\\alpha\\sin\\beta'),
  skills: [F14],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!(isOp(n, 'Sin') || isOp(n, 'Cos'))) return undefined;
      const s = n.args[0]!;
      if (!isOp(s, 'Add') || s.args.length !== 2) return undefined;
      const a = s.args[0]!;
      let b = s.args[1]!;
      const minus = isOp(b, 'Negate');
      if (minus) b = (b as { readonly args: readonly ExprNode[] }).args[0]!;
      const S = (x: ExprNode) => op('Sin', x);
      const C = (x: ExprNode) => op('Cos', x);
      if (isOp(n, 'Sin')) {
        const l = mul(S(a), C(b));
        const r = mul(C(a), S(b));
        return add(l, minus ? neg(r) : r);
      }
      const l = mul(C(a), C(b));
      const r = mul(S(a), S(b));
      return add(l, minus ? r : neg(r));
    });
  },
};

/** sinh u = (e^u − e^{−u})/2, cosh u = (e^u + e^{−u})/2. */
export const hyperbolicDef: RewriteRule = {
  id: fnRule('hyperbolic-def'),
  name: 'sinh und cosh über e ausdrücken',
  law: asLatex('\\cosh x=\\frac{e^{x}+e^{-x}}{2}'),
  skills: [F13],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!(isOp(n, 'Sinh') || isOp(n, 'Cosh'))) return undefined;
      const u = n.args[0]!;
      const ep = pow(E, u);
      const em = pow(E, neg(u));
      return div(add(ep, isOp(n, 'Sinh') ? neg(em) : em), num(2));
    });
  },
};

/** e^{ln a} = a, e^{−ln a} = 1/a, e^{k·ln a} = a^k. */
export const expOfLn: RewriteRule = {
  id: fnRule('exp-ln'),
  name: 'e und ln heben sich auf',
  law: asLatex('e^{\\ln a}=a'),
  skills: [F7, F13],
  apply(ast) {
    return applyEverywhere(ast, this.id, (n) => {
      if (!isOp(n, 'Power') || !isE(n.args[0]!)) return undefined;
      const x = n.args[1]!;
      if (isOp(x, 'Ln')) return x.args[0]!;
      if (isOp(x, 'Negate') && isOp(x.args[0]!, 'Ln')) {
        const a = (x.args[0] as { readonly args: readonly ExprNode[] }).args[0]!;
        return isNum(a) && a.value.num !== 0 ? numR(Q.div(Q.ONE, a.value)!) : div(num(1), a);
      }
      if (isOp(x, 'Multiply') && x.args.length === 2 && isNum(x.args[0]!) && isOp(x.args[1]!, 'Ln')) return pow((x.args[1] as { readonly args: readonly ExprNode[] }).args[0]!, x.args[0]!);
      return undefined;
    });
  },
};

/** Produkte exakter Werte ausrechnen, deren Ergebnis rational ist: √3/2 · √3/2 = 3/4 (alle auf einmal). */
export const foldExactProducts: RewriteRule = {
  id: fnRule('fold-products'),
  name: 'Wurzelwerte multiplizieren',
  law: asLatex('\\frac{\\sqrt{3}}{2}\\cdot\\frac{\\sqrt{3}}{2}=\\frac{3}{4}'),
  skills: [F14],
  apply: allAtOnce(fnRule('fold-products'), (n) => (isOp(n, 'Multiply') && !n.args.every(isNum) ? rationalValue(n) : undefined)),
};

/** Summe von Wurzeltermen, die rational ist: −√3/4 + √3/4 = 0. */
export const foldExactSums: RewriteRule = {
  id: fnRule('fold-sums'),
  name: 'Wurzelterme zusammenfassen',
  law: asLatex('-\\frac{\\sqrt{3}}{4}+\\frac{\\sqrt{3}}{4}=0'),
  skills: [F14],
  apply: allAtOnce(fnRule('fold-sums'), (n) => (isOp(n, 'Add') && n.args.some((x) => !isNum(x)) ? rationalValue(n) : undefined)),
};

export const TRIG_EXP_RULES: readonly RewriteRule[] = [trigValue, additionTheorem, hyperbolicDef, expOfLn, foldExactProducts, foldExactSums];
