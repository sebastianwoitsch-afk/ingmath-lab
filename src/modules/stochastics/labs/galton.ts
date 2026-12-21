/**
 * Lab „Galtonbrett / Binomialverteilung“: Histogramm von P(X = k) für n und p,
 * dazu μ und μ ± σ. Formel = Bernoulli-Formel für das markierte k (Z5);
 * die Zeile des Pascal-Dreiecks zeigt die Anzahl der Pfade (K6). „Glockenkurve“ legt die
 * Normalverteilung mit μ und σ darüber: Ab σ > 3 passt sie gut (Z13).
 */
import { div, isNum, isOp, mul, num, op, pow } from '@core/math/ast';
import { binomial, binomialFloat } from '@core/math/combinatorics';
import type { ExprNode } from '@core/math/types';
import type { LabModel, LabShape } from '@core/plugin/lab';
import { ST, stLab, stSkill } from '../ids';

type K = 'n' | 'p' | 'k' | 'bell';
const W = 360;

const intOf = (e: ExprNode | undefined): number | undefined => (e && isNum(e) && e.value.den === 1 ? e.value.num : undefined);

export function pmf(n: number, p: number): number[] {
  return Array.from({ length: n + 1 }, (_, k) => binomialFloat(n, k)! * p ** k * (1 - p) ** (n - k));
}

export const galtonLab: LabModel<K> = {
  id: stLab('galton'),
  moduleId: ST,
  title: 'Galtonbrett (Binomialverteilung)',
  skills: [stSkill('bernoulli'), stSkill('cumulative'), stSkill('sigma-rules')],
  params: [
    { key: 'n', label: 'Stufen n', min: 1, max: 40, step: 1, initial: 6 },
    { key: 'p', label: 'p in Zehnteln', min: 1, max: 9, step: 1, initial: 5 },
    { key: 'k', label: 'markiertes k', min: 0, max: 40, step: 1, initial: 3 },
    { key: 'bell', label: 'Glockenkurve (0 = aus, 1 = an)', min: 0, max: 1, step: 1, initial: 0 },
  ],
  toTerm({ n, p, k }) {
    const kk = Math.min(k, n);
    return mul(op('Binomial', num(n), num(kk)), pow(div(num(p), num(10)), num(kk)), pow(div(num(10 - p), num(10)), num(n - kk)));
  },
  fromTerm(ast) {
    if (!isOp(ast, 'Multiply') || ast.args.length !== 3) return null;
    const [b, hit, miss] = ast.args as [ExprNode, ExprNode, ExprNode];
    if (!isOp(b, 'Binomial') || !isOp(hit, 'Power') || !isOp(miss, 'Power')) return null;
    const n = intOf(b.args[0]);
    const k = intOf(b.args[1]);
    const base = hit.args[0]!;
    if (n === undefined || k === undefined || intOf(hit.args[1]) !== k || intOf(miss.args[1]) !== n - k) return null;
    if (!isOp(base, 'Divide') || intOf(base.args[1]) !== 10) return null;
    const p = intOf(base.args[0]);
    return p !== undefined && p >= 1 && p <= 9 && n >= 1 && n <= 40 ? { n, p, k, bell: 0 } : null;
  },
  scene({ n, p, k, bell }) {
    const pr = p / 10;
    const values = pmf(n, pr);
    const max = Math.max(...values);
    const shapes: LabShape[] = [];
    const x0 = 24;
    const base = 190;
    const bw = (W - 2 * x0) / (n + 1);
    const kk = Math.min(k, n);
    const every = n <= 12 ? 1 : n <= 24 ? 2 : 5;
    values.forEach((v, i) => {
      const h = (v / max) * 140;
      const gap = bw > 8 ? 2 : 0.5;
      shapes.push({ type: 'rect', x: x0 + i * bw + gap, y: base - h, w: Math.max(1, bw - 2 * gap), h, role: i === kk ? 'result' : 'factor-a' });
      if (i % every === 0) shapes.push({ type: 'label', x: x0 + i * bw + bw / 2, y: base + 14, text: String(i), role: 'muted' });
    });
    const mu = n * pr;
    const sigma = Math.sqrt(n * pr * (1 - pr));
    const X = (x: number) => x0 + (x + 0.5) * bw;
    shapes.push({ type: 'segment', x1: X(mu), y1: 36, x2: X(mu), y2: base, role: 'base' });
    shapes.push({ type: 'segment', x1: X(mu - sigma), y1: 44, x2: X(mu + sigma), y2: 44, role: 'cross-term' });
    shapes.push({ type: 'label', x: X(mu), y: 28, text: `μ = ${mu.toFixed(1).replace('.', ',')}  σ ≈ ${sigma.toFixed(2).replace('.', ',')}`, role: 'base' });
    shapes.push({ type: 'label', x: W / 2, y: base + 36, text: `P(X = ${kk}) ≈ ${(values[kk]! * 100).toFixed(1).replace('.', ',')} %`, role: 'result' });
    if (bell >= 1 && sigma > 0) {
      const dens = (x: number) => Math.exp(-((x - mu) ** 2) / (2 * sigma * sigma)) / (sigma * Math.sqrt(2 * Math.PI));
      const steps = Math.max(40, n * 4);
      for (let i = 0; i < steps; i++) {
        const xa = -0.5 + ((n + 1) * i) / steps;
        const xb = -0.5 + ((n + 1) * (i + 1)) / steps;
        shapes.push({ type: 'segment', x1: X(xa), y1: base - (dens(xa) / max) * 140, x2: X(xb), y2: base - (dens(xb) / max) * 140, role: 'exponent' });
      }
      shapes.push({ type: 'label', x: W / 2, y: base + 56, text: sigma > 3 ? 'σ > 3: Die Glockenkurve passt gut zum Histogramm.' : 'σ ≤ 3: Die Näherung ist noch grob – n vergrößern.', role: sigma > 3 ? 'result' : 'muted' });
    } else if (n <= 12) {
      shapes.push({ type: 'label', x: W / 2, y: base + 56, text: `Pfade (Pascal-Zeile ${n}): ${Array.from({ length: n + 1 }, (_, i) => binomial(n, i)).join(' ')}`, role: 'muted' });
    }
    return { width: W, height: base + 70, shapes };
  },
};
