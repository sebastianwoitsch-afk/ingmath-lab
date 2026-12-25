/**
 * Lab „Glockenkurve“: Dichte der Normalverteilung für μ und σ, die Fläche zwischen a und b
 * ist eingefärbt. Formel = Φ(z_b) − Φ(z_a) (Z11); Wendestellen bei μ ± σ (Z10).
 * Bidirektional: \Phi\left(\frac{60-50}{5}\right)-\Phi\left(\frac{45-50}{5}\right) → μ = 50, σ = 5, a = 45, b = 60.
 */
import { add, div, isNum, isOp, neg, num, op } from '@core/math/ast';
import { phiAt } from '@core/math/normal';
import * as Q from '@core/math/rational';
import type { ExprNode } from '@core/math/types';
import type { LabModel, LabShape } from '@core/plugin/lab';
import { ST, stLab, stSkill } from '../ids';

type K = 'mu' | 'sigma' | 'a' | 'b';
const W = 360;
const X0 = 20;
const X1 = W - 20;
const BASE = 200;

const intOf = (e: ExprNode | undefined): number | undefined => (e && isNum(e) && e.value.den === 1 ? e.value.num : undefined);
const density = (x: number, mu: number, s: number) => Math.exp(-((x - mu) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
const fmt = (x: number, d = 2) => x.toFixed(d).replace('.', ',');

/** Φ((x − μ)/σ) als Term. */
const phiTerm = (x: number, mu: number, s: number): ExprNode => op('Phi', div(add(num(x), neg(num(mu))), num(s)));

/** Liest Φ((x − μ)/σ) mit ganzen Zahlen. */
function readPhi(e: ExprNode): { x: number; mu: number; s: number } | undefined {
  if (!isOp(e, 'Phi') || !isOp(e.args[0]!, 'Divide')) return undefined;
  const [top, s] = e.args[0].args as [ExprNode, ExprNode];
  if (!isOp(top, 'Add') || top.args.length !== 2) return undefined;
  const x = intOf(top.args[0]);
  // Getippt steht „60 − 50“ als 60 + (−50) da
  const second = top.args[1]!;
  const negative = intOf(second);
  const mu = isOp(second, 'Negate') ? intOf(second.args[0]) : negative !== undefined && negative < 0 ? -negative : undefined;
  const sv = intOf(s);
  return x !== undefined && mu !== undefined && sv !== undefined ? { x, mu, s: sv } : undefined;
}

export const bellLab: LabModel<K> = {
  id: stLab('bell'),
  moduleId: ST,
  title: 'Glockenkurve (Normalverteilung)',
  skills: [stSkill('normal'), stSkill('normal-phi'), stSkill('normal-quantile')],
  params: [
    { key: 'mu', label: 'μ', min: 20, max: 80, step: 1, initial: 50 },
    { key: 'sigma', label: 'σ', min: 4, max: 20, step: 1, initial: 5 },
    { key: 'a', label: 'untere Grenze a', min: 0, max: 100, step: 1, initial: 45 },
    { key: 'b', label: 'obere Grenze b', min: 0, max: 100, step: 1, initial: 60 },
  ],
  toTerm({ mu, sigma, a, b }) {
    const [lo, hi] = a <= b ? [a, b] : [b, a];
    return add(phiTerm(hi, mu, sigma), neg(phiTerm(lo, mu, sigma)));
  },
  fromTerm(ast) {
    if (!isOp(ast, 'Add') || ast.args.length !== 2 || !isOp(ast.args[1]!, 'Negate')) return null;
    const hi = readPhi(ast.args[0]!);
    const lo = readPhi(ast.args[1].args[0]!);
    if (!hi || !lo || hi.mu !== lo.mu || hi.s !== lo.s) return null;
    const ok = (v: number, min: number, max: number) => v >= min && v <= max;
    return ok(hi.mu, 20, 80) && ok(hi.s, 4, 20) && ok(lo.x, 0, 100) && ok(hi.x, 0, 100) ? { mu: hi.mu, sigma: hi.s, a: lo.x, b: hi.x } : null;
  },
  scene({ mu, sigma, a, b }) {
    const [lo, hi] = a <= b ? [a, b] : [b, a];
    const X = (x: number) => X0 + ((X1 - X0) * x) / 100;
    // feste Skala (σ = 4 füllt die Höhe): größere σ werden sichtbar flacher, kleinere werden oben abgeschnitten
    const peak = density(mu, mu, 4);
    const Y = (y: number) => Math.max(26, BASE - (y / peak) * 160);
    const shapes: LabShape[] = [];
    // Fläche zwischen a und b als schmale Streifen
    for (let x = lo; x < hi; x += 0.5) {
      const h = Math.max(0, BASE - Y(density(x + 0.25, mu, sigma)));
      shapes.push({ type: 'rect', x: X(x), y: BASE - h, w: X(x + 0.5) - X(x) + 0.2, h, role: 'result' });
    }
    // Kurve
    for (let x = 0; x < 100; x += 1) {
      shapes.push({ type: 'segment', x1: X(x), y1: Y(density(x, mu, sigma)), x2: X(x + 1), y2: Y(density(x + 1, mu, sigma)), role: 'base' });
    }
    shapes.push({ type: 'segment', x1: X0, y1: BASE, x2: X1, y2: BASE, role: 'muted' });
    for (let t = 0; t <= 100; t += 10) shapes.push({ type: 'label', x: X(t), y: BASE + 14, text: String(t), role: 'muted' });
    // μ und Wendestellen μ ± σ
    shapes.push({ type: 'segment', x1: X(mu), y1: Y(density(mu, mu, sigma)), x2: X(mu), y2: BASE, role: 'factor-a' });
    for (const w of [mu - sigma, mu + sigma]) shapes.push({ type: 'segment', x1: X(w), y1: Y(density(w, mu, sigma)) - 6, x2: X(w), y2: Y(density(w, mu, sigma)) + 6, role: 'factor-b' });
    const za = (lo - mu) / sigma;
    const zb = (hi - mu) / sigma;
    const p = Q.toNumber(Q.sub(phiAt(zb), phiAt(za)));
    shapes.push({ type: 'label', x: W / 2, y: 16, text: `μ = ${mu}, σ = ${sigma}; Wendestellen bei ${mu - sigma} und ${mu + sigma}`, role: 'factor-a' });
    shapes.push({ type: 'label', x: W / 2, y: BASE + 34, text: `z bei a: ${fmt(za)}   z bei b: ${fmt(zb)}`, role: 'muted' });
    shapes.push({ type: 'label', x: W / 2, y: BASE + 54, text: `P(${lo} ≤ X ≤ ${hi}) ≈ Φ(${fmt(zb)}) − Φ(${fmt(za)}) ≈ ${fmt(p, 4)}`, role: 'result' });
    return { width: W, height: BASE + 66, shapes };
  },
};
