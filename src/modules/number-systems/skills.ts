/** Micro-Skill-Graph „Zahlensysteme“ – Z1–Z9. */
import type { SkillNode } from '@core/learning/types';
import { prSkill } from '../powers-roots/ids';
import { NS, nsBug as b, nsLab, nsSkill as s } from './ids';

const node = (n: Omit<SkillNode, 'moduleId' | 'tier'>): SkillNode => ({ moduleId: NS, tier: 1, ...n });
const BITS = nsLab('bits');

export const NS_SKILLS: readonly SkillNode[] = [
  node({ id: s('place-value'), title: 'Z1 Stellenwertsystem', canDo: 'Ziffer mal Basispotenz, Stellen von rechts ab 0', prerequisites: [prSkill('power-definition')], typicalBugs: [b('digit-order'), b('exponent-from-one')], labs: [BITS] }),
  node({ id: s('bin-to-dec'), title: 'Z2 Dual → Dezimal', canDo: '\\(1011_2\\) über Zweierpotenzen ausrechnen', prerequisites: [s('place-value')], typicalBugs: [b('digit-order'), b('exponent-from-one')], labs: [BITS] }),
  node({ id: s('dec-to-bin'), title: 'Z3 Dezimal → Dual', canDo: 'in Zweierpotenzen zerlegen, größte zuerst', prerequisites: [s('bin-to-dec')], typicalBugs: [b('digit-order')], labs: [BITS] }),
  node({ id: s('hex'), title: 'Z4 Hexadezimal ↔ Dezimal', canDo: 'A–F als 10–15, Stellenwerte 1, 16, 256', prerequisites: [s('place-value')], typicalBugs: [b('hex-letter'), b('digit-order')] }),
  node({ id: s('octal'), title: 'Z5 Oktal ↔ Dezimal', canDo: 'Stellenwerte 1, 8, 64', prerequisites: [s('place-value')], typicalBugs: [b('digit-order'), b('exponent-from-one')] }),
  node({ id: s('groups'), title: 'Z6 Dual ↔ Hex/Oktal', canDo: 'Vierer- bzw. Dreiergruppen von rechts', prerequisites: [s('dec-to-bin'), s('hex'), s('octal')], typicalBugs: [b('groups-from-left')], labs: [BITS] }),
  node({ id: s('twos-complement'), title: 'Z7 Zweierkomplement (8 Bit)', canDo: 'negatives Bitmuster als \\(2^8-|z|\\) und zurück', prerequisites: [s('dec-to-bin')], typicalBugs: [b('ones-complement'), b('sign-bit-ignored')], labs: [BITS] }),
  node({ id: s('binary-add'), title: 'Z8 Addieren im Dualsystem', canDo: '\\(1011_2+110_2\\) schriftlich mit Übertrag', prerequisites: [s('bin-to-dec')], typicalBugs: [b('carry-lost')], labs: [BITS] }),
  node({ id: s('binary-fraction'), title: 'Z9 Nachkommastellen im Dualsystem', canDo: '\\(0{,}101_2\\) als Halbe, Viertel, Achtel lesen, Dezimalbrüche durch Verdoppeln umwandeln', prerequisites: [s('dec-to-bin')], typicalBugs: [b('binary-point-decimal')] }),
];
