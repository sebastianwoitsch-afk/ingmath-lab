/** Micro-Skill-Graph „Komplexe Zahlen und Schwingungen“. */
import type { SkillNode } from '@core/learning/types';
import { CX, cxBug as b, cxLab, cxSkill as s } from './ids';

const node = (n: Omit<SkillNode, 'moduleId' | 'tier'>): SkillNode => ({ moduleId: CX, tier: 1, ...n });
const POINTER = cxLab('pointer');

export const CX_SKILLS: readonly SkillNode[] = [
  node({ id: s('arith'), title: 'Rechnen mit i', canDo: '\\((2+3i)(1-i)\\) ausrechnen', prerequisites: [], typicalBugs: [b('i-squared'), b('square-split')] }),
  node({ id: s('divide'), title: 'Konjugieren und teilen', canDo: '\\(\\frac{4+2i}{1+i}\\) ohne i im Nenner schreiben', prerequisites: [s('arith')], typicalBugs: [b('conj-below-only'), b('conj-real')] }),
  node({ id: s('plane'), title: 'Zahlenebene, Betrag und Winkel', canDo: 'Betrag und Winkel von \\(1+i\\) angeben', prerequisites: [s('arith')], typicalBugs: [b('modulus-with-i'), b('quadrant')], labs: [POINTER] }),
  node({ id: s('polar'), title: 'Polar- und Eulerform', canDo: '\\(2e^{i\\frac{\\pi}{3}}\\) als \\(a+bi\\) schreiben', prerequisites: [s('plane')], typicalBugs: [b('sin-cos-swap')], labs: [POINTER] }),
  node({ id: s('polar-power'), title: 'Malnehmen und potenzieren in Polarform', canDo: '\\((1+i)^8\\) in zwei Zeilen ausrechnen', prerequisites: [s('polar')], typicalBugs: [b('angle-times')], labs: [POINTER] }),
  node({ id: s('roots'), title: 'Komplexe Wurzeln', canDo: 'alle Lösungen von \\(z^3=8\\) finden', prerequisites: [s('polar-power')], typicalBugs: [b('one-root')], labs: [POINTER] }),
  node({ id: s('quadratic'), title: 'Quadratische Gleichungen mit komplexen Lösungen', canDo: '\\(z^2+4z+13=0\\) lösen', prerequisites: [s('arith')], typicalBugs: [b('minus-lost')] }),
  node({ id: s('phasor'), title: 'Zeiger in der Wechselstromtechnik', canDo: 'aus 3 Ω Widerstand und 4 Ω Blindwiderstand den Strom ausrechnen', prerequisites: [s('plane')], typicalBugs: [b('impedance-sum')], labs: [POINTER] }),
  node({ id: s('second-order'), title: 'Differenzialgleichung 2. Ordnung', canDo: '\\(y\'\'-5y\'+6y=0\\) lösen', prerequisites: [s('quadratic')], typicalBugs: [b('double-root')] }),
  node({ id: s('vibration'), title: 'Freie und gedämpfte Schwingung', canDo: 'aus \\(y\'\'+2y\'+5y=0\\) Dämpfung und Tempo ablesen', prerequisites: [s('second-order')], typicalBugs: [b('parts-swapped')] }),
  node({ id: s('forced'), title: 'Erzwungene Schwingung', canDo: '\\(y\'\'+4y=3\\cos x\\) mit einem Ansatz lösen', prerequisites: [s('vibration')], typicalBugs: [b('derive-twice'), b('resonance-ansatz')] }),
  node({ id: s('system'), title: 'Systeme mit Eigenwerten lösen', canDo: 'ausrechnen, wie sich zwei verbundene Wassertanks angleichen', prerequisites: [s('second-order')], typicalBugs: [b('one-tank')] }),
];
