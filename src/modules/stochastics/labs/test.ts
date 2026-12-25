/**
 * Lab „Hypothesentest“: rechtsseitiger Test von H₀: p ≤ p₀ mit n Versuchen auf dem Niveau α.
 * Oben die Verteilung unter H₀ (Ablehnungsbereich = α-Fläche), unten unter dem wahren p
 * (Annahmebereich = β-Fläche). Mit „Simulation“ > 0 werden 100 Stichproben gezogen und
 * die falschen Entscheidungen gezählt. Formel: α = 1 − P(X ≤ k − 1).
 */
import { add, neg, num, sym } from '@core/math/ast';
import { rvName } from '@core/cas/prob/event-expr';
import * as Q from '@core/math/rational';
import type { LabModel, LabShape } from '@core/plugin/lab';
import { createRng } from '@core/learning/generator/rng';
import { ST, stLab, stSkill } from '../ids';

type K = 'n' | 'p0' | 'p' | 'alpha' | 'sim';
const W = 360;

function pmf(n: number, p: number): number[] {
  const out: number[] = [];
  let pk = (1 - p) ** n;
  for (let k = 0; k <= n; k++) {
    out.push(pk);
    pk = p >= 1 ? 0 : (pk * (n - k) * p) / ((k + 1) * (1 - p));
  }
  return out;
}

/** Kleinstes k mit P(X ≥ k) ≤ α unter p₀. */
export function criticalK(n: number, p0: number, alpha: number): number {
  const f = pmf(n, p0);
  let tail = 0;
  for (let k = n; k >= 0; k--) {
    if (tail + f[k]! > alpha) return k + 1;
    tail += f[k]!;
  }
  return 0;
}

const pct = (x: number) => `${(x * 100).toFixed(1).replace('.', ',')} %`;

export const testLab: LabModel<K> = {
  id: stLab('test'),
  moduleId: ST,
  title: 'Hypothesentest (α und β)',
  skills: [stSkill('hypotheses'), stSkill('test-table'), stSkill('test-errors')],
  params: [
    { key: 'n', label: 'Stichprobe n', min: 10, max: 100, step: 10, initial: 50 },
    { key: 'p0', label: 'p₀ in Zehnteln', min: 1, max: 8, step: 1, initial: 3 },
    { key: 'p', label: 'wahres p in Zehnteln', min: 1, max: 9, step: 1, initial: 4 },
    { key: 'alpha', label: 'α in %', min: 1, max: 10, step: 1, initial: 5 },
    { key: 'sim', label: 'Simulation (0 = aus)', min: 0, max: 20, step: 1, initial: 0 },
  ],
  toTerm({ n, p0, alpha }) {
    const k = criticalK(n, p0 / 10, alpha / 100);
    return add(num(1), neg(sym(rvName({ v: 'X', hi: { value: Q.rat(k - 1), strict: false } }))));
  },
  fixedFormula: true,
  fromTerm() {
    return null;
  },
  scene({ n, p0, p, alpha, sim }) {
    const k = criticalK(n, p0 / 10, alpha / 100);
    const f0 = pmf(n, p0 / 10);
    const f1 = pmf(n, p / 10);
    const a = f0.slice(k).reduce((s, x) => s + x, 0);
    const b = f1.slice(0, k).reduce((s, x) => s + x, 0);
    const max = Math.max(...f0, ...f1);
    const shapes: LabShape[] = [];
    const x0 = 16;
    const bw = (W - 2 * x0) / (n + 1);
    const draw = (f: number[], base: number, inRegion: (j: number) => boolean, role: 'result' | 'cross-term') =>
      f.forEach((v, j) => {
        const h = (v / max) * 80;
        if (h < 0.3) return;
        shapes.push({ type: 'rect', x: x0 + j * bw + 0.5, y: base - h, w: Math.max(1, bw - 1), h, role: inRegion(j) ? role : 'muted' });
      });
    const top = 110;
    const bottom = 230;
    draw(f0, top, (j) => j >= k, 'result');
    draw(f1, bottom, (j) => j < k, 'cross-term');
    const xk = x0 + k * bw;
    shapes.push({ type: 'segment', x1: xk, y1: 20, x2: xk, y2: bottom, role: 'base' });
    shapes.push({ type: 'label', x: W / 2, y: 14, text: `H₀: p ≤ ${String(p0 / 10).replace('.', ',')} – abgelehnt ab k = ${k}`, role: 'base' });
    shapes.push({ type: 'label', x: W / 2, y: top + 14, text: `unter H₀: α = P(X ≥ ${k}) ≈ ${pct(a)}`, role: 'result' });
    shapes.push({ type: 'label', x: W / 2, y: bottom + 14, text: `wahres p = ${String(p / 10).replace('.', ',')}: β = P(X ≤ ${k - 1}) ≈ ${pct(b)}`, role: 'cross-term' });
    if (sim > 0) {
      const rng = createRng(sim * 7919 + n);
      let wrong = 0;
      const truth = p <= p0; // H₀ wahr?
      for (let i = 0; i < 100; i++) {
        let x = 0;
        for (let j = 0; j < n; j++) if (rng.next() < p / 10) x++;
        const reject = x >= k;
        if (reject === truth) wrong++;
      }
      shapes.push({ type: 'label', x: W / 2, y: bottom + 34, text: `100 Stichproben: ${wrong}× falsch entschieden (${truth ? 'Fehler 1. Art' : 'Fehler 2. Art'})`, role: 'base' });
    }
    return { width: W, height: bottom + (sim > 0 ? 44 : 24), shapes };
  },
};
