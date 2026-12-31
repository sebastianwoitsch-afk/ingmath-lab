/** Lab „Der drehende Zeiger“: Länge, Winkel, Drehtempo und Dämpfung einstellen und den Schatten beobachten. */
import type { LabModel } from '@core/plugin/lab';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { CX, cxLab, cxSkill } from '../ids';

type K = 'r' | 'phi' | 'damp';
const de = (v: number, d = 2): string => (Math.round(v * 10 ** d) / 10 ** d + 0).toLocaleString('de-DE', { maximumFractionDigits: d }).replace('-', '−');
const dot = (v: number): string => String(Math.round(v * 1e6) / 1e6).replace('.', '{,}');
/** Winkel in Grad als Hochzahl mit gekürztem π-Bruch. */
const arc = (phi: number): string => { const g = (a: number, b: number): number => (b ? g(b, a % b) : a); const k = g(phi, 180); const [n, d] = [phi / k, 180 / k]; return phi === 0 ? 'i\\cdot 0' : `i\\cdot ${d === 1 ? `${n === 1 ? '' : n}\\pi` : `\\frac{${n === 1 ? '' : n}\\pi}{${d}}`}`; };
/** Mittelpunkt und Maßstab des Kreises, rechts daneben der Schatten über der Zeit. */
const M = { x: 96, y: 112, s: 17 };
const T = { x: 200, w: 150 };
const N = 48;

export const pointerLab: LabModel<K> = {
  id: cxLab('pointer'),
  moduleId: CX,
  title: 'Der drehende Zeiger',
  decimals: true,
  fixedFormula: true,
  skills: [cxSkill('plane'), cxSkill('polar'), cxSkill('polar-power'), cxSkill('roots'), cxSkill('phasor'), cxSkill('vibration')],
  params: [
    { key: 'r', label: 'Länge r', min: 1, max: 5, step: 0.5, initial: 4 },
    { key: 'phi', label: 'Winkel φ in Grad', min: 0, max: 360, step: 5, initial: 35 },
    { key: 'damp', label: 'Dämpfung beim Drehen', min: 0, max: 4, step: 1, initial: 0 },
  ],
  toTerm: ({ r, phi, damp }) => parseLatex(`${dot(Math.round(r * Math.exp((-damp * 0.15 * phi) / 90) * 100) / 100)}\\cdot e^{${arc(phi)}}`),
  fromTerm: () => null,
  scene({ r, phi, damp }) {
    const at = (deg: number) => { const a = (deg * Math.PI) / 180; const len = r * Math.exp((-damp * 0.15 * deg) / 90); return [len * Math.cos(a), len * Math.sin(a)] as const; };
    const [a, b] = at(phi);
    const px = (x: number, y: number) => [M.x + x * M.s, M.y - y * M.s] as const;
    const line = (p: readonly [number, number], q: readonly [number, number], role: 'base' | 'exponent' | 'factor-a' | 'factor-b' | 'result' | 'muted') => ({ type: 'segment' as const, x1: p[0], y1: p[1], x2: q[0], y2: q[1], role });
    // Bahn der Spitze über zwei Umdrehungen und ihr Schatten (Höhe) über der Zeit
    const path = Array.from({ length: N + 1 }, (_, k) => (k * 720) / N);
    const track = path.slice(1).map((d, k) => { const [p, q] = [at(path[k]!), at(d)]; return line(px(...p), px(...q), 'muted'); });
    const time = (d: number): readonly [number, number] => [T.x + (d / 720) * T.w, M.y - at(d)[1] * M.s];
    const shadow = path.slice(1).map((d, k) => line(time(path[k]!), time(d), 'factor-b'));
    const tip = px(a, b);
    const now = time(phi);
    return {
      width: 360,
      height: 252,
      shapes: [
        line([M.x - 90, M.y], [M.x + 90, M.y], 'muted'), line([M.x, M.y - 90], [M.x, M.y + 90], 'muted'), line([T.x, M.y], [T.x + T.w, M.y], 'muted'),
        ...track, ...shadow,
        line(px(0, 0), px(a, 0), 'factor-a'), line(px(a, 0), tip, 'factor-b'), line(px(0, 0), tip, 'result'), line(tip, now, 'muted'),
        { type: 'label', x: M.x, y: 14, text: 'der Zeiger', role: 'muted' },
        { type: 'label', x: T.x + T.w / 2, y: 14, text: 'sein Schatten über die Zeit', role: 'muted' },
        { type: 'label', x: 180, y: 218, text: `${de(a)} nach rechts, ${de(Math.abs(b))} nach ${b < -0.005 ? 'unten' : 'oben'}`, role: 'result' },
        { type: 'label', x: 180, y: 242, text: `z = ${de(a)} ${b < -0.005 ? '−' : '+'} ${de(Math.abs(b))} · i${damp ? `, Länge nur noch ${de(Math.hypot(a, b))}` : ''}`, role: 'result' },
      ],
    };
  },
};
