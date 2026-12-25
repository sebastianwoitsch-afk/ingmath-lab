/** Micro-Skill-Graph „Grundrechnen“ – G1–G10. Kein bestehender Skill setzt einen davon voraus. */
import type { SkillNode } from '@core/learning/types';
import { GR, grBug as b, grSkill as s } from './ids';

const node = (n: Omit<SkillNode, 'moduleId' | 'tier'>): SkillNode => ({ moduleId: GR, tier: 1, ...n });

export const GR_SKILLS: readonly SkillNode[] = [
  node({ id: s('signed'), title: 'G1 Negative Zahlen', canDo: '\\(4-(-5)\\) und \\((-3)\\cdot(-6)\\) sicher ausrechnen', prerequisites: [], typicalBugs: [b('minus-minus'), b('sign-product')] }),
  node({ id: s('order'), title: 'G2 Rechenreihenfolge', canDo: 'Klammer, Hochzahl, Punkt, Strich in der richtigen Reihenfolge', prerequisites: [s('signed')], typicalBugs: [b('left-to-right')] }),
  node({ id: s('divisors'), title: 'G3 Teiler, ggT und kgV', canDo: 'in Primfaktoren zerlegen, ggT und kgV finden und auseinanderhalten', prerequisites: [], typicalBugs: [b('gcd-lcm-swapped')] }),
  node({ id: s('decimals'), title: 'G4 Dezimalzahlen', canDo: '\\(0{,}4\\cdot 0{,}03\\) und \\(1{,}2:0{,}04\\) im Kopf, Größen vergleichen', prerequisites: [], typicalBugs: [b('decimal-places'), b('longer-is-bigger')] }),
  node({ id: s('rounding'), title: 'G5 Runden und überschlagen', canDo: 'richtig runden und Ergebnisse mit einem Überschlag prüfen', prerequisites: [s('decimals')], typicalBugs: [b('cut-off')] }),
  node({ id: s('fraction-percent'), title: 'G6 Bruch, Dezimalzahl, Prozent', canDo: '\\(\\frac{3}{8}=0{,}375=37{,}5\\,\\%\\) in jede Richtung umwandeln', prerequisites: [s('divisors'), s('decimals')], typicalBugs: [b('percent-shift')] }),
  node({ id: s('percent'), title: 'G7 Prozentrechnung', canDo: 'Prozentwert, Prozentsatz und Grundwert finden, auch nach Rabatt und Aufschlag', prerequisites: [s('fraction-percent')], typicalBugs: [b('percent-base'), b('percent-add')] }),
  node({ id: s('rule-of-three'), title: 'G8 Dreisatz', canDo: 'erkennen, ob „je mehr, desto mehr“ oder „je mehr, desto weniger“ gilt, und über die Einheit rechnen', prerequisites: [s('decimals')], typicalBugs: [b('inverse-proportion')] }),
  node({ id: s('powers-of-ten'), title: 'G9 Zehnerpotenzen und Vorsätze', canDo: '\\(0{,}00025\\,\\text{m}\\) als \\(2{,}5\\cdot 10^{-4}\\,\\text{m}\\) und in Mikrometern schreiben', prerequisites: [s('decimals')], typicalBugs: [b('power-ten-sign')] }),
  node({ id: s('units'), title: 'G10 Einheiten umrechnen', canDo: 'Längen, Flächen, Volumen, Zeiten und Geschwindigkeiten umrechnen', prerequisites: [s('decimals')], typicalBugs: [b('unit-square')] }),
];
