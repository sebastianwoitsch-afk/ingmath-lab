/** Lab „Einen Ton aus Sinuswellen bauen“: Stärken der ersten fünf Wellen einstellen, Kurve und Spektrum sehen, anhören. */
import type { LabModel, LabShape } from '@core/plugin/lab';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { NU, nuLab, nuSkill } from '../../numerics/ids';

const KEYS = ['b1', 'b2', 'b3', 'b4', 'b5'] as const;
type K = (typeof KEYS)[number];
const W = 360; const MID = 88; const SCALE = 30; const [L, R] = [20, 340];
const n = (v: number): string => String(Math.round(Math.abs(v) * 100) / 100).replace('.', '{,}');
const de = (v: number): string => (Math.round(v * 100) / 100).toLocaleString('de-DE');

export const strengths = (p: Readonly<Record<K, number>>): number[] => KEYS.map((k) => p[k]);
/** Höhe der Summe an der Stelle x (0 bis 2 Perioden). */
export const wave = (b: readonly number[], x: number): number => b.reduce((s, v, i) => s + v * Math.sin(2 * Math.PI * (i + 1) * x), 0);
/** Womit hat das Ergebnis Ähnlichkeit? Verglichen werden die Verhältnisse der Stärken. */
export function looksLike(b: readonly number[]): string {
  const top = b[0]!;
  if (b.every((v) => v === 0)) return 'Stille. Schieb einen Regler nach oben.';
  if (b.filter((v) => v !== 0).length === 1) return top ? 'Ein reiner Ton, wie eine Stimmgabel' : 'Auch ein reiner Ton, nur höher';
  const near = (f: (n: number) => number): boolean => top !== 0 && b.every((v, i) => Math.abs(v / top - f(i + 1)) < 0.08);
  if (near((k) => (k % 2 ? 1 / k : 0))) return 'Fast ein Rechteck, klingt hohl wie eine Klarinette';
  if (near((k) => (k % 2 ? 1 : -1) / k) || near((k) => 1 / k)) return 'Fast ein Sägezahn, klingt hell wie eine Geige';
  if (near((k) => (k % 2 ? (k % 4 === 1 ? 1 : -1) / k ** 2 : 0))) return 'Fast ein Dreieck, klingt weich wie eine Flöte';
  return top ? 'Ein eigener Klang. Der Grundton bleibt gleich hoch.' : 'Der Grundton fehlt, dein Ohr ergänzt ihn oft.';
}

export const toneBuilderLab: LabModel<K> = {
  id: nuLab('tone-builder'),
  moduleId: NU,
  title: 'Einen Ton aus Sinuswellen bauen',
  decimals: true,
  fixedFormula: true,
  skills: [nuSkill('fourier-series'), nuSkill('symmetry'), nuSkill('spectrum')],
  params: KEYS.map((key, i) => ({ key, label: i === 0 ? 'Grundton, 220 Hz' : `${i + 1}. Welle, ${220 * (i + 1)} Hz`, min: i === 0 ? 0 : -1, max: i === 0 ? 1.3 : 1, step: 0.01, initial: i === 0 ? 1 : 0 })),
  toTerm: (p) => {
    const s = strengths(p).map((v, i) => (v ? `${v < 0 ? '-' : '+'}${Math.abs(v) === 1 ? '' : n(v)}\\sin(${i ? i + 1 : ''}x)` : '')).join('').replace(/^\+/, '');
    return parseLatex(s || '0');
  },
  fromTerm: () => null,
  sound: (p) => ({ hertz: 220, waves: strengths(p) }),
  scene(p) {
    const b = strengths(p);
    const shapes: LabShape[] = [];
    const seg = (x1: number, y1: number, x2: number, y2: number, role: 'result' | 'muted' | 'factor-b') => shapes.push({ type: 'segment', x1, y1, x2, y2, role });
    seg(L, MID, R, MID, 'muted');
    // passt die Summe nicht ins Bild, wird sie gestaucht statt abgeschnitten
    const top = Math.max(...Array.from({ length: 200 }, (_, i) => Math.abs(wave(b, i / 200))), 1);
    const unit = Math.min(SCALE * 1.6, 76 / top);
    const N = 160;
    const pt = (i: number): readonly [number, number] => [L + ((R - L) * i) / N, MID - unit * wave(b, (2 * i) / N)];
    for (let i = 0; i < N; i++) { const [x1, y1] = pt(i); const [x2, y2] = pt(i + 1); seg(x1, y1, x2, y2, 'result'); }
    // Spektrum: eine Säule je Welle
    const base = 268;
    seg(L, base, R, base, 'muted');
    b.forEach((v, i) => {
      const x = 52 + i * 64;
      const h = Math.abs(v) * 56;
      if (h > 0.5) shapes.push({ type: 'rect', x: x - 11, y: base - h, w: 22, h, role: v < 0 ? 'cross-term' : 'factor-a' });
      shapes.push({ type: 'label', x, y: base + 14, text: `${220 * (i + 1)} Hz`, role: 'muted' });
    });
    shapes.push({ type: 'label', x: W / 2, y: 306, text: looksLike(b), role: 'result' });
    shapes.push({ type: 'label', x: W / 2, y: 330, text: `Rechteck: 1; 0; ${de(1 / 3)}; 0; ${de(1 / 5)}`, role: 'muted' });
    shapes.push({ type: 'label', x: W / 2, y: 350, text: `Sägezahn: 1; ${de(1 / 2)}; ${de(1 / 3)}; ${de(1 / 4)}; ${de(1 / 5)}`, role: 'muted' });
    return { width: W, height: 362, shapes };
  },
};
