/** Lab „Gerade und Ebene im Raum“: eine Fläche kippen, schräg hineinbohren, Treffpunkt und Winkel ablesen. */
import type { LabModel, LabShape } from '@core/plugin/lab';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { VG, vgLab, vgSkill } from '../ids';

type K = 'n1' | 'n2' | 'd' | 'u1' | 'u2';
/** Startpunkt des Bohrers; die Fläche liegt über dem Quadrat 0 bis 4. */
export const START = [2, 2, 6] as const;
const SIZE = 4;
const de = (v: number, n = 2): string => (Math.round(v * 10 ** n) / 10 ** n + 0).toLocaleString('de-DE', { maximumFractionDigits: n }).replace('-', '−');
/** Schrägbild: x nach links vorn, y nach rechts, z nach oben. */
const view = (x: number, y: number, z: number): readonly [number, number] => [150 + 36 * y - 20 * x, 232 + 15 * x - 26 * z];
/** „0,5x“, „−x“, '' bei 0 */
const part = (v: number, x: string): string => (v ? `${v < 0 ? '-' : '+'}${Math.abs(v) === 1 ? '' : String(Math.abs(v)).replace('.', '{,}')}${x}` : '');

export interface Hit { readonly t: number; readonly at: readonly [number, number, number]; readonly angle: number }
/** Bohrer START + t·(u1, u2, −1) trifft n1·x + n2·y + z = d. */
export function hit({ n1, n2, d, u1, u2 }: Readonly<Record<K, number>>): Hit | undefined {
  const un = n1 * u1 + n2 * u2 - 1;
  if (Math.abs(un) < 1e-9) return undefined;
  const t = (d - n1 * START[0] - n2 * START[1] - START[2]) / un;
  const angle = (Math.asin(Math.min(1, Math.abs(un) / (Math.hypot(n1, n2, 1) * Math.hypot(u1, u2, 1)))) * 180) / Math.PI;
  return { t, at: [START[0] + t * u1, START[1] + t * u2, START[2] - t], angle };
}

export const spaceLab: LabModel<K> = {
  id: vgLab('space'), moduleId: VG, title: 'Gerade und Ebene im Raum', decimals: true, fixedFormula: true,
  skills: [vgSkill('line-param'), vgSkill('plane-normal'), vgSkill('line-plane'), vgSkill('angles')],
  params: [
    { key: 'n1', label: 'Zahl vor x', min: -0.5, max: 0.5, step: 0.25, initial: 0.25 },
    { key: 'n2', label: 'Zahl vor y', min: -0.5, max: 0.5, step: 0.25, initial: 0.5 },
    { key: 'd', label: 'Zahl rechts, d', min: 1, max: 5, step: 0.25, initial: 3 },
    { key: 'u1', label: 'Bohrrichtung, x', min: -1, max: 1, step: 0.25, initial: 0 },
    { key: 'u2', label: 'Bohrrichtung, y', min: -1, max: 1, step: 0.25, initial: 0.25 },
  ],
  toTerm: ({ n1, n2 }) => parseLatex(`${part(n1, 'x')}${part(n2, 'y')}+z`.replace(/^\+/, '')),
  fromTerm: () => null,
  scene(p) {
    const shapes: LabShape[] = [];
    const seg = (a: readonly [number, number], b: readonly [number, number], role: 'result' | 'muted' | 'factor-a' | 'factor-b' | 'cross-term') => shapes.push({ type: 'segment', x1: a[0], y1: a[1], x2: b[0], y2: b[1], role });
    const z = (x: number, y: number) => p.d - p.n1 * x - p.n2 * y;
    const on = (x: number, y: number) => view(x, y, z(x, y));
    // Achsen und Bodenquadrat
    for (const [a, name] of [[[5, 0, 0], 'x'], [[0, 5, 0], 'y'], [[0, 0, 7.6], 'z']] as const) { seg(view(0, 0, 0), view(a[0], a[1], a[2]), 'muted'); const [x, y] = view(a[0], a[1], a[2]); shapes.push({ type: 'label', x: x + (name === 'x' ? -8 : 8), y: y + 4, text: name, role: 'muted' }); }
    seg(view(SIZE, 0, 0), view(SIZE, SIZE, 0), 'muted'); seg(view(0, SIZE, 0), view(SIZE, SIZE, 0), 'muted');
    // Fläche als Netz
    for (let i = 0; i <= SIZE; i++) { seg(on(i, 0), on(i, SIZE), 'factor-a'); seg(on(0, i), on(SIZE, i), 'factor-a'); }
    const h = hit(p);
    const inside = h && h.at[0] >= 0 && h.at[0] <= SIZE && h.at[1] >= 0 && h.at[1] <= SIZE && h.t > 0;
    const end = h && h.t > 0 ? Math.min(h.t, 7) : 7;
    const at = (t: number) => view(START[0] + t * p.u1, START[1] + t * p.u2, START[2] - t);
    seg(at(0), at(end), 'result');
    if (h && inside) {
      // Normalenvektor am Treffpunkt
      const k = 1.3 / Math.hypot(p.n1, p.n2, 1); seg(view(...h.at), view(h.at[0] + k * p.n1, h.at[1] + k * p.n2, h.at[2] + k), 'cross-term');
      const [x, y] = view(...h.at); shapes.push({ type: 'rect', x: x - 4, y: y - 4, w: 8, h: 8, role: 'exponent' });
    }
    const [sx, sy] = at(0); shapes.push({ type: 'rect', x: sx - 4, y: sy - 4, w: 8, h: 8, role: 'base' }, { type: 'label', x: sx + 46, y: sy - 4, text: '(2 | 2 | 6)', role: 'muted' });
    shapes.push({ type: 'label', x: 180, y: 322, text: inside ? `Treffpunkt (${h.at.map((v) => de(v)).join(' | ')})` : 'Der Bohrer geht an der gezeichneten Fläche vorbei.', role: 'result' });
    shapes.push({ type: 'label', x: 180, y: 342, text: h ? `Winkel zur Fläche: ${de(h.angle, 1)}°${h.angle > 89.9 ? ', genau senkrecht' : h.angle < 50 ? ', da rutscht er leicht ab' : ''}` : 'Bohrer und Fläche sind parallel.', role: 'cross-term' });
    return { width: 360, height: 352, shapes };
  },
};
