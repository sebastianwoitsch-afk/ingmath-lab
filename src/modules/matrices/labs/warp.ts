/** Lab „Ein Quadrat mit einer Matrix verformen“: Spalten als Pfeile, Flächenfaktor und Richtungen, die stehen bleiben. */
import type { LabModel, LabShape } from '@core/plugin/lab';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { det, eigen2 } from '@core/math/matrix';
import { MX, mxLab, mxSkill } from '../ids';

type K = 'a' | 'b' | 'c' | 'd';
type XY = readonly [number, number];
type Role = 'result' | 'muted' | 'factor-a' | 'factor-b' | 'cross-term';
const O = { x: 180, y: 150 };
const de = (v: number): string => (Math.round(v * 100) / 100 + 0).toLocaleString('de-DE', { maximumFractionDigits: 2 }).replace('-', '−');
const tex = (v: number): string => { const s = String(v).replace('.', '{,}'); return v < 0 ? `(${s})` : s; };

/** Was die Determinante über das Bild sagt. */
export function areaText(d: number): string {
  if (Math.abs(d) < 1e-9) return 'Alles wird plattgedrückt. Zurück geht es nicht.';
  const size = Math.abs(Math.abs(d) - 1) < 1e-9 ? 'Die Fläche bleibt gleich groß' : `Die Fläche wird ${de(Math.abs(d))}-mal so groß`;
  return d < 0 ? `${size}, aber gespiegelt.` : `${size}.`;
}
/** Richtungen, die nur gestreckt werden, mit ihrem Streckfaktor. */
export function fixedDirections({ a, b, c, d }: Readonly<Record<K, number>>): readonly { readonly l: number; readonly v: XY }[] {
  if (b === 0 && c === 0 && a === d) return [];
  return [...new Set((eigen2([[a, b], [c, d]]) ?? []).map((l) => Math.round(l * 1e9) / 1e9))].map((l) => {
    const v: XY = Math.abs(b) + Math.abs(a - l) > 1e-6 ? [-b, a - l] : [d - l, -c];
    const n = Math.hypot(...v); return { l, v: [v[0] / n, v[1] / n] as const };
  });
}
function directionText(p: Readonly<Record<K, number>>): string {
  if (p.b === 0 && p.c === 0 && p.a === p.d) return 'Jede Richtung bleibt stehen.';
  const e = fixedDirections(p);
  if (!e.length) return 'Keine Richtung bleibt stehen: Es dreht sich alles.';
  return `Eigenwert${e.length > 1 ? 'e' : ''} ${e.map(({ l }) => de(l)).join(' und ')}: gestrichelte Richtung${e.length > 1 ? 'en' : ''}`;
}

export const warpLab: LabModel<K> = {
  id: mxLab('warp'), moduleId: MX, title: 'Ein Quadrat mit einer Matrix verformen', decimals: true, fixedFormula: true,
  skills: [mxSkill('mat-vec'), mxSkill('mat-mul'), mxSkill('transform'), mxSkill('det'), mxSkill('eigenvalues'), mxSkill('eigenvectors')],
  params: [
    { key: 'a', label: 'oben links, a', min: -2, max: 2, step: 0.25, initial: 1.5 },
    { key: 'b', label: 'oben rechts, b', min: -2, max: 2, step: 0.25, initial: 0.5 },
    { key: 'c', label: 'unten links, c', min: -2, max: 2, step: 0.25, initial: 0.5 },
    { key: 'd', label: 'unten rechts, d', min: -2, max: 2, step: 0.25, initial: 1.5 },
  ],
  toTerm: ({ a, b, c, d }) => parseLatex(`${tex(a)}\\cdot ${tex(d)}-${tex(b)}\\cdot ${tex(c)}`),
  fromTerm: () => null,
  scene(p) {
    const shapes: LabShape[] = [];
    const seg = (a: XY, b: XY, role: Role) => shapes.push({ type: 'segment', x1: a[0], y1: a[1], x2: b[0], y2: b[1], role });
    const u: XY = [p.a, p.c]; const v: XY = [p.b, p.d]; const w: XY = [u[0] + v[0], u[1] + v[1]];
    // Große Bilder werden verkleinert, damit alles hineinpasst
    const k = Math.min(64, 158 / Math.max(1, ...[u, v, w].map((q) => Math.abs(q[0]))), 128 / Math.max(1, ...[u, v, w].map((q) => Math.abs(q[1]))));
    const at = ([x, y]: XY): XY => [O.x + k * x, O.y - k * y];
    const dashed = (a: XY, b: XY, role: Role) => { const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9)); for (let i = 0; i < n; i++) { const q = (t: number): XY => [a[0] + ((b[0] - a[0]) * t) / n, a[1] + ((b[1] - a[1]) * t) / n]; seg(q(i), q(i + 0.55), role); } };
    const arrow = (to: XY, role: Role) => { const e = at(to); const len = Math.hypot(e[0] - O.x, e[1] - O.y); if (len < 4) return; seg([O.x, O.y], e, role); const t = Math.atan2(e[1] - O.y, e[0] - O.x); for (const s of [2.65, -2.65]) seg(e, [e[0] + 10 * Math.cos(t + s), e[1] + 10 * Math.sin(t + s)], role); };
    seg([8, O.y], [352, O.y], 'muted'); seg([O.x, 14], [O.x, 286], 'muted');
    // Ausgangsquadrat mit der Seitenlänge 1
    const sq: XY[] = [[0, 0], [1, 0], [1, 1], [0, 1]]; sq.forEach((q, i) => dashed(at(q), at(sq[(i + 1) % 4]!), 'muted'));
    for (const { v: e } of fixedDirections(p)) { const r = Math.min(165 / Math.max(Math.abs(e[0]), 1e-6), 130 / Math.max(Math.abs(e[1]), 1e-6)); dashed([O.x - r * e[0], O.y + r * e[1]], [O.x + r * e[0], O.y - r * e[1]], 'cross-term'); }
    seg(at(u), at(w), 'result'); seg(at(v), at(w), 'result');
    // Querlinien zeigen, wohin das Innere wandert
    for (const t of [0.25, 0.5, 0.75]) { seg(at([t * u[0], t * u[1]]), at([t * u[0] + v[0], t * u[1] + v[1]]), 'muted'); seg(at([t * v[0], t * v[1]]), at([t * v[0] + u[0], t * v[1] + u[1]]), 'muted'); }
    arrow(u, 'factor-a'); arrow(v, 'factor-b');
    shapes.push({ type: 'label', x: 180, y: 306, text: `Spalten: (${de(p.a)} | ${de(p.c)}) und (${de(p.b)} | ${de(p.d)})`, role: 'muted' });
    shapes.push({ type: 'label', x: 180, y: 326, text: areaText(det([[p.a, p.b], [p.c, p.d]])), role: 'result' });
    shapes.push({ type: 'label', x: 180, y: 346, text: directionText(p), role: 'cross-term' });
    return { width: 360, height: 356, shapes };
  },
};
