/** Micro-Skill-Graph „Grundrechnen“ – G1–G12. Kein bestehender Skill setzt einen davon voraus. */
import type { SkillNode } from '@core/learning/types';
import { GR, grBug as b, grSkill as s } from './ids';

const node = (n: Omit<SkillNode, 'moduleId' | 'tier'>): SkillNode => ({ moduleId: GR, tier: 1, ...n });

export const GR_SKILLS: readonly SkillNode[] = [
  node({ id: s('signed'), title: 'Negative Zahlen', canDo: '\\(4-(-5)\\) und \\((-3)\\cdot(-6)\\) sicher ausrechnen', prerequisites: [], typicalBugs: [b('minus-minus'), b('sign-product'), b('carry-lost')] }),
  node({ id: s('order'), title: 'Rechenreihenfolge', canDo: 'Klammer, Hochzahl, Punkt, Strich in der richtigen Reihenfolge', prerequisites: [s('signed')], typicalBugs: [b('left-to-right'), b('right-to-left')] }),
  node({ id: s('divisors'), title: 'Teiler, ggT und kgV', canDo: 'in Primfaktoren zerlegen, ggT und kgV finden und auseinanderhalten', prerequisites: [], typicalBugs: [b('gcd-lcm-swapped'), b('quotient-gap')] }),
  node({ id: s('decimals'), title: 'Dezimalzahlen', canDo: '\\(0{,}4\\cdot 0{,}03\\) und \\(1{,}2:0{,}04\\) im Kopf, Größen vergleichen', prerequisites: [], typicalBugs: [b('decimal-places'), b('longer-is-bigger')] }),
  node({ id: s('rounding'), title: 'Runden und überschlagen', canDo: 'richtig runden und Ergebnisse mit einem Überschlag prüfen', prerequisites: [s('decimals')], typicalBugs: [b('cut-off'), b('round-early')] }),
  node({ id: s('fraction-percent'), title: 'Bruch, Dezimalzahl, Prozent', canDo: '\\(\\frac{3}{8}=0{,}375=37{,}5\\,\\%\\) in jede Richtung umwandeln', prerequisites: [s('divisors'), s('decimals')], typicalBugs: [b('percent-shift')] }),
  node({ id: s('percent'), title: 'Prozentrechnung', canDo: 'Prozentwert, Prozentsatz und Grundwert finden, auch nach Rabatt und Aufschlag', prerequisites: [s('fraction-percent')], typicalBugs: [b('percent-base'), b('percent-add'), b('percent-shift')] }),
  node({ id: s('rule-of-three'), title: 'Dreisatz', canDo: 'erkennen, ob „je mehr, desto mehr“ oder „je mehr, desto weniger“ gilt, und über die Einheit rechnen', prerequisites: [s('decimals')], typicalBugs: [b('inverse-proportion')] }),
  node({ id: s('powers-of-ten'), title: 'Zehnerpotenzen und Vorsätze', canDo: '\\(0{,}00025\\,\\text{m}\\) als \\(2{,}5\\cdot 10^{-4}\\,\\text{m}\\) und in Mikrometern schreiben', prerequisites: [s('decimals')], typicalBugs: [b('power-ten-sign'), b('prefix-step'), b('unit-direction'), b('zeros-half')] }),
  node({ id: s('units'), title: 'Einheiten umrechnen', canDo: 'Längen, Flächen, Volumen, Zeiten und Geschwindigkeiten umrechnen', prerequisites: [s('decimals')], typicalBugs: [b('unit-square'), b('unit-direction'), b('prefix-step'), b('minutes-decimal'), b('speed-direction')] }),
  node({ id: s('quick-times'), trick: true, title: 'Schnell malnehmen', canDo: '\\(11\\cdot 43=473\\) und \\(13\\cdot 14=182\\) im Kopf', prerequisites: [], typicalBugs: [b('zero-lost'), b('carry-lost')] }),
  node({ id: s('mean'), trick: true, title: 'Mittelwert im Kopf', canDo: 'eine runde Mitte schätzen und nur die Abweichungen mitteln', prerequisites: [s('signed'), s('decimals')], typicalBugs: [] }),
  node({ id: s('nines'), trick: true, title: 'Neunerprobe', canDo: 'eine Malaufgabe wie \\(47\\cdot 53=2491\\) in Sekunden über die Quersumme prüfen', prerequisites: [], typicalBugs: [] }),
  node({ id: s('plausible'), trick: true, title: 'Kann das stimmen?', canDo: 'ein Ergebnis oder eine Formel ohne Nachrechnen beurteilen', prerequisites: [s('rounding')], typicalBugs: [b('implausible')] }),
  node({ id: s('unit-check'), trick: true, title: 'Einheitenprobe', canDo: 'an \\(\\frac{m\\cdot v^2}{r}\\) nur mit den Einheiten sehen, dass eine Kraft herauskommt', prerequisites: [s('units')], typicalBugs: [b('unit-mismatch')] }),
];
