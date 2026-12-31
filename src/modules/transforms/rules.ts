/** Regeln für ℒ und ℒ⁻¹. Jede wirkt auf alle passenden Zeichen einer Zeile zugleich. */
import type { RewriteRule } from '@core/cas/types';
import { add, isOp, key, neg } from '@core/math/ast';
import { hasLaplace, inverseLaplace, laplace, pieceOriginal, piecesOf, pieceTerms, tableImage, tableTerm, type TableTerm } from '@core/math/laplace';
import { flatten } from '@core/math/normalize';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode } from '@core/math/types';
import { neat } from '../integrals/rules/neat';
import { nuRule, nuSkill } from '../numerics/ids';

/** Alle ℒ oder ℒ⁻¹ einer Zeile ersetzen. */
export function onTransforms(n: ExprNode, o: 'Laplace' | 'InvLaplace', f: (u: ExprNode) => ExprNode | undefined): ExprNode | undefined {
  let hit = false;
  const go = (x: ExprNode): ExprNode => {
    if (x.kind !== 'op') return x;
    if (x.op === o) { const r = f(x.args[0]!); if (r) hit = true; return r ?? x; }
    return { ...x, args: x.args.map(go) };
  };
  const out = go(n);
  return hit ? out : undefined;
}
const rule = (slug: string, name: string, law: string, skill: string, apply: (n: ExprNode) => ExprNode | undefined): RewriteRule => {
  const id = nuRule(slug);
  return { id, name, law: asLatex(law), skills: [nuSkill(skill)], apply(ast) {
    const r = apply(ast);
    if (!r) return [];
    const result = flatten(r);
    return key(result) === key(flatten(ast)) ? [] : [{ ruleId: id, at: [], before: ast, after: result, result }];
  } };
};
const each = (u: ExprNode, wrap: (x: ExprNode) => ExprNode): ExprNode | undefined => (isOp(u, 'Add') ? add(...u.args.map((a) => (isOp(a, 'Negate') ? neg(wrap(a.args[0]!)) : wrap(a)))) : undefined);
/** Gedämpft: e^(at) zusammen mit t oder einer Schwingung. */
export const damped = (t: TableTerm): boolean => !Q.isZero(t.a) && (t.n > 0 || !!t.wave);

const sumRule = rule('laplace-sum', 'Jeden Summanden einzeln übersetzen', '\\mathcal{L}\\left\\{f+g\\right\\}=F+G', 'laplace-table', (n) => onTransforms(n, 'Laplace', (u) => each(u, laplace)) ?? onTransforms(n, 'InvLaplace', (u) => each(u, inverseLaplace)));
const tableRule = rule('laplace-look', 'In der Tafel nachschauen', '\\mathcal{L}\\left\\{e^{at}\\right\\}=\\frac{1}{s-a}', 'laplace-table', (n) => onTransforms(n, 'Laplace', (u) => { const t = isOp(u, 'Add') ? undefined : tableTerm(u); return t && !damped(t) ? tableImage(t) : undefined; }));
const dampRule = rule('laplace-damp', 'Dämpfungssatz: erst ohne e-Funktion, dann s verschieben', '\\mathcal{L}\\left\\{e^{at}\\cdot f(t)\\right\\}=F(s-a)', 'laplace-table', (n) => onTransforms(n, 'Laplace', (u) => { const t = isOp(u, 'Add') ? undefined : tableTerm(u); return t && damped(t) ? tableImage(t) : undefined; }));
const partialRule = rule('laplace-partial', 'In Partialbrüche zerlegen', '\\frac{5}{s(s+5)}=\\frac{1}{s}-\\frac{1}{s+5}', 'laplace-back', (n) => onTransforms(n, 'InvLaplace', (u) => {
  if (isOp(u, 'Add')) return undefined;
  const all = piecesOf(u)?.flatMap(pieceTerms);
  return all && all.length > 1 ? inverseLaplace(add(...all)) : undefined;
}));
const backRule = rule('laplace-back', 'Tafel von rechts nach links lesen', '\\mathcal{L}^{-1}\\left\\{\\frac{1}{s-a}\\right\\}=e^{at}', 'laplace-back', (n) => onTransforms(n, 'InvLaplace', (u) => {
  if (isOp(u, 'Add')) return undefined;
  const ps = piecesOf(u);
  if (!ps || ps.length !== 1) return undefined;
  const t = pieceOriginal(ps[0]!);
  return t?.length === 1 ? t[0] : undefined;
}));
const cleanRule = rule('laplace-numbers', 'Zahlen ausrechnen', '\\frac{2\\cdot 3}{s}=\\frac{6}{s}', 'laplace-table', (n) => (hasLaplace(n) ? undefined : neat(n)));

export const TF_FORWARD: readonly RewriteRule[] = [sumRule, tableRule, dampRule, cleanRule];
export const TF_BACK: readonly RewriteRule[] = [partialRule, sumRule, backRule, cleanRule];
export const TF_RULES: readonly RewriteRule[] = [sumRule, tableRule, dampRule, partialRule, backRule, cleanRule];
