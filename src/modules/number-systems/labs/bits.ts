/**
 * Lab „Bits“: acht Schalter, darunter die Stellenwerte 128 … 1 und die Zahl dezimal,
 * hexadezimal und oktal. Bidirektional: eine Zahl (beliebige Basis) stellt die Schalter.
 */
import { isNum, isOp } from '@core/math/ast';
import { evaluate } from '@core/math/evaluate';
import type { LabModel, LabShape } from '@core/plugin/lab';
import { inBase } from '../digits';
import { NS, nsLab, nsSkill } from '../ids';

type K = 'b7' | 'b6' | 'b5' | 'b4' | 'b3' | 'b2' | 'b1' | 'b0';
const KEYS: readonly K[] = ['b7', 'b6', 'b5', 'b4', 'b3', 'b2', 'b1', 'b0'];
const W = 360;

const valueOf = (p: Readonly<Record<K, number>>) => KEYS.reduce((s, k, i) => s + (p[k] ? 2 ** (7 - i) : 0), 0);

export const bitsLab: LabModel<K> = {
  id: nsLab('bits'),
  moduleId: NS,
  title: 'Bits und Stellenwerte',
  skills: [nsSkill('place-value'), nsSkill('dec-to-bin'), nsSkill('groups'), nsSkill('twos-complement')],
  params: KEYS.map((key, i) => ({ key, label: `Bit ${7 - i} (Wert ${2 ** (7 - i)})`, min: 0, max: 1, step: 1, initial: [0, 0, 1, 0, 1, 1, 0, 1][i]! })),
  toTerm: (p) => inBase(valueOf(p), 2),
  fromTerm(ast) {
    if (!(isNum(ast) || isOp(ast, 'InBase'))) return null;
    const v = evaluate(ast, {});
    if (!v || !v.exact || v.value.den !== 1 || v.value.num < 0 || v.value.num > 255) return null;
    const n = v.value.num;
    return Object.fromEntries(KEYS.map((k, i) => [k, (n >> (7 - i)) & 1])) as Record<K, number>;
  },
  scene(p) {
    const n = valueOf(p);
    const shapes: LabShape[] = [];
    const cw = (W - 24) / 8;
    KEYS.forEach((k, i) => {
      const x = 12 + i * cw;
      shapes.push({ type: 'rect', x: x + 3, y: 40, w: cw - 6, h: 40, role: p[k] ? 'result' : 'muted', label: String(p[k]) });
      shapes.push({ type: 'label', x: x + cw / 2, y: 98, text: String(2 ** (7 - i)), role: i < 4 ? 'factor-a' : 'factor-b' });
    });
    shapes.push({ type: 'label', x: 12 + cw * 2, y: 26, text: 'oberes Nibble', role: 'factor-a' });
    shapes.push({ type: 'label', x: 12 + cw * 6, y: 26, text: 'unteres Nibble', role: 'factor-b' });
    shapes.push({ type: 'segment', x1: 12 + cw * 4, y1: 34, x2: 12 + cw * 4, y2: 104, role: 'base' });
    const signed = n >= 128 ? n - 256 : n;
    shapes.push({ type: 'label', x: W / 2, y: 128, text: `dezimal ${n}   ·   hex ${n.toString(16).toUpperCase()}   ·   oktal ${n.toString(8)}`, role: 'result' });
    shapes.push({ type: 'label', x: W / 2, y: 150, text: `als Zweierkomplement: ${signed}`, role: 'muted' });
    return { width: W, height: 164, shapes };
  },
};
