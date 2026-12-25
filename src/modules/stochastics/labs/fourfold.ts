/**
 * Lab „Vierfeldertafel und Bayes“: Prävalenz, Trefferquote und Fehlalarmquote als
 * natürliche Häufigkeiten von 1000 Fällen. Formel = P(K | T) = richtige Meldungen
 * durch alle Meldungen; der Balken zeigt, wie klein der Anteil bei seltenen Ursachen bleibt.
 */
import { add, div, num } from '@core/math/ast';
import type { LabModel, LabShape } from '@core/plugin/lab';
import { ST, stLab, stSkill } from '../ids';

type K = 'prev' | 'sens' | 'spec';
const W = 360;

export function counts({ prev, sens, spec }: Readonly<Record<K, number>>) {
  const sick = prev;
  const tp = Math.round((sick * sens) / 100);
  const fp = Math.round(((1000 - sick) * (100 - spec)) / 100);
  return { sick, healthy: 1000 - sick, tp, fn: sick - tp, fp, tn: 1000 - sick - fp };
}

export const fourfoldLab: LabModel<K> = {
  id: stLab('fourfold'),
  moduleId: ST,
  title: 'Vierfeldertafel und Bayes',
  skills: [stSkill('fourfold'), stSkill('conditional'), stSkill('bayes')],
  params: [
    { key: 'prev', label: 'defekt von 1000 (Prävalenz)', min: 10, max: 300, step: 10, initial: 20 },
    { key: 'sens', label: 'erkannt von den defekten (%)', min: 50, max: 100, step: 5, initial: 95 },
    { key: 'spec', label: 'richtig als intakt erkannt (%)', min: 50, max: 100, step: 5, initial: 95 },
  ],
  toTerm(p) {
    const c = counts(p);
    return div(num(c.tp), add(num(c.tp), num(c.fp)));
  },
  fixedFormula: true,
  fromTerm() {
    return null; // aus P(K | T) allein lassen sich die drei Raten nicht eindeutig zurückgewinnen
  },
  scene(p) {
    const c = counts(p);
    const shapes: LabShape[] = [];
    const x0 = 70;
    const cw = 92;
    const y0 = 40;
    const rh = 34;
    const heads = ['T (Meldung)', 'keine Meldung', 'Σ'];
    heads.forEach((h, j) => shapes.push({ type: 'label', x: x0 + cw * j + cw / 2, y: y0 - 8, text: h, role: 'muted' }));
    const rows: [string, number[]][] = [
      ['K defekt', [c.tp, c.fn, c.sick]],
      ['intakt', [c.fp, c.tn, c.healthy]],
      ['Σ', [c.tp + c.fp, c.fn + c.tn, 1000]],
    ];
    rows.forEach(([name, vals], i) => {
      shapes.push({ type: 'label', x: 34, y: y0 + rh * i + rh / 2 + 4, text: name, role: 'muted' });
      vals.forEach((v, j) => {
        const hot = (i === 0 && j === 0) || (i === 1 && j === 0);
        shapes.push({ type: 'rect', x: x0 + cw * j, y: y0 + rh * i, w: cw - 4, h: rh - 4, role: hot ? (i === 0 ? 'factor-a' : 'factor-b') : 'muted', label: String(v) });
      });
    });
    // Balken: Anteil der richtigen unter allen Meldungen
    const by = y0 + rh * 3 + 24;
    const total = c.tp + c.fp;
    const share = total ? c.tp / total : 0;
    shapes.push({ type: 'rect', x: 20, y: by, w: Math.max(2, (W - 40) * share), h: 18, role: 'factor-a' });
    shapes.push({ type: 'rect', x: 20 + (W - 40) * share, y: by, w: Math.max(2, (W - 40) * (1 - share)), h: 18, role: 'factor-b' });
    shapes.push({ type: 'label', x: W / 2, y: by + 40, text: `P(K | T) = ${c.tp}/${total} ≈ ${(share * 100).toFixed(1).replace('.', ',')} %`, role: 'result' });
    shapes.push({ type: 'label', x: W / 2, y: by + 60, text: 'Anteil der wirklich defekten unter allen Meldungen', role: 'muted' });
    return { width: W, height: by + 76, shapes };
  },
};
