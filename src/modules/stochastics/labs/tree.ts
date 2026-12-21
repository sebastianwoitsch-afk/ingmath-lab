/**
 * Lab „Baumdiagramm“: Urne mit r roten und b blauen Kugeln, zwei Züge mit oder
 * ohne Zurücklegen. Formel = Pfad rot–rot als Produkt (W5); die Blätter zeigen
 * alle vier Pfadwahrscheinlichkeiten, ihre Summe ist 1 (W6).
 * Bidirektional: \frac{3}{5}\cdot\frac{2}{4} → r = 3, b = 2, ohne Zurücklegen.
 */
import { div, isNum, isOp, mul, num } from '@core/math/ast';
import * as Q from '@core/math/rational';
import type { Rational } from '@core/math/types';
import type { LabModel, LabShape, TermRole } from '@core/plugin/lab';
import { ST, stLab, stSkill } from '../ids';

type K = 'r' | 'b' | 'rep';
const W = 360;

const fr = (a: number, b: number): string => (b === 0 ? '–' : `${a}/${b}`);
const show = (r: Rational | undefined): string => (!r ? '0' : r.den === 1 ? String(r.num) : `${r.num}/${r.den}`);

export function stages({ r, b, rep }: Readonly<Record<K, number>>) {
  const n = r + b;
  const back = rep >= 1 ? 0 : 1;
  const second = (first: 'r' | 'b') => ({
    r: [r - (first === 'r' ? back : 0), n - back] as const,
    b: [b - (first === 'b' ? back : 0), n - back] as const,
  });
  return { n, first: { r: [r, n] as const, b: [b, n] as const }, second: { r: second('r'), b: second('b') } };
}

export const treeLab: LabModel<K> = {
  id: stLab('tree'),
  moduleId: ST,
  title: 'Baumdiagramm (Urne)',
  skills: [stSkill('tree'), stSkill('no-replacement')],
  params: [
    { key: 'r', label: 'rote Kugeln', min: 1, max: 6, step: 1, initial: 3 },
    { key: 'b', label: 'blaue Kugeln', min: 1, max: 6, step: 1, initial: 2 },
    { key: 'rep', label: 'mit Zurücklegen (1) / ohne (0)', min: 0, max: 1, step: 1, initial: 0 },
  ],
  toTerm(p) {
    const s = stages(p);
    return mul(div(num(s.first.r[0]), num(s.first.r[1])), div(num(s.second.r.r[0]), num(s.second.r.r[1])));
  },
  fromTerm(ast) {
    if (!isOp(ast, 'Multiply') || ast.args.length !== 2) return null;
    const parts = ast.args.map((a) => (isOp(a, 'Divide') && isNum(a.args[0]!) && isNum(a.args[1]!) ? [a.args[0].value, a.args[1].value] : undefined));
    if (parts.some((x) => !x || x.some((v) => v.den !== 1))) return null;
    const [[a1, d1], [a2, d2]] = parts.map((x) => x!.map((v) => v.num)) as [[number, number], [number, number]];
    const r = a1;
    const b = d1 - a1;
    const rep = d2 === d1 && a2 === r ? 1 : d2 === d1 - 1 && a2 === r - 1 ? 0 : -1;
    if (rep < 0 || r < 1 || b < 1 || r > 6 || b > 6) return null;
    return { r, b, rep };
  },
  scene(p) {
    const s = stages(p);
    const shapes: LabShape[] = [];
    const root = { x: 24, y: 140 };
    const lvl1 = { r: { x: 140, y: 80 }, b: { x: 140, y: 200 } };
    const lvl2 = { rr: { x: 250, y: 46 }, rb: { x: 250, y: 114 }, br: { x: 250, y: 166 }, bb: { x: 250, y: 234 } };
    const role = (c: 'r' | 'b'): TermRole => (c === 'r' ? 'factor-a' : 'factor-b');
    const edge = (from: { x: number; y: number }, to: { x: number; y: number }, label: string, hot: boolean) => {
      shapes.push({ type: 'segment', x1: from.x + 14, y1: from.y, x2: to.x - 14, y2: to.y, role: hot ? 'result' : 'muted' });
      shapes.push({ type: 'label', x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 - 6, text: label, role: hot ? 'result' : 'base' });
    };
    const node = (at: { x: number; y: number }, c: 'r' | 'b') => shapes.push({ type: 'rect', x: at.x - 13, y: at.y - 12, w: 26, h: 24, role: role(c), label: c === 'r' ? 'r' : 'b' });

    edge(root, lvl1.r, fr(...s.first.r), true);
    edge(root, lvl1.b, fr(...s.first.b), false);
    node(lvl1.r, 'r');
    node(lvl1.b, 'b');
    const leaves: [keyof typeof lvl2, 'r' | 'b', 'r' | 'b'][] = [
      ['rr', 'r', 'r'],
      ['rb', 'r', 'b'],
      ['br', 'b', 'r'],
      ['bb', 'b', 'b'],
    ];
    let total = Q.ZERO;
    for (const [key, c1, c2] of leaves) {
      const [a, n] = s.second[c1][c2];
      const [a0, n0] = s.first[c1];
      edge(lvl1[c1], lvl2[key], fr(a, n), key === 'rr');
      node(lvl2[key], c2);
      const pr = n > 0 && n0 > 0 ? Q.mul(Q.rat(a0, n0), Q.rat(Math.max(0, a), n)) : Q.ZERO;
      total = Q.add(total, pr);
      shapes.push({ type: 'label', x: 320, y: lvl2[key].y + 4, text: show(pr), role: key === 'rr' ? 'result' : 'muted' });
    }
    shapes.push({ type: 'label', x: W / 2, y: 16, text: `${p.r} rot, ${p.b} blau – ${p.rep >= 1 ? 'mit' : 'ohne'} Zurücklegen`, role: 'muted' });
    const rr = Q.mul(Q.rat(s.first.r[0], s.first.r[1]), Q.rat(Math.max(0, s.second.r.r[0]), s.second.r.r[1]));
    shapes.push({ type: 'label', x: W / 2, y: 268, text: `P(rr) = ${fr(...s.first.r)} · ${fr(...s.second.r.r)} = ${show(rr)}   ·   Summe aller Pfade: ${show(total)}`, role: 'result' });
    return { width: W, height: 282, shapes };
  },
};
