/** Micro-Skill-Graph „Differenzialrechnung“. */
import type { SkillNode } from '@core/learning/types';
import { CURVE_SKILLS } from './curves/skills';
import { DF, dfBug as b, dfLab, dfSkill as s } from './ids';

const node = (n: Omit<SkillNode, 'moduleId' | 'tier'>): SkillNode => ({ moduleId: DF, tier: 1, ...n });
const SECANT = dfLab('secant');

export const DF_SKILLS: readonly SkillNode[] = [
  node({ id: s('rate'), title: 'Änderungsrate und Differenzenquotient', canDo: 'die mittlere Steigung von \\(x^2\\) zwischen 1 und 3 ausrechnen und sagen, was die Steigung genau bei 1 ist', prerequisites: [], typicalBugs: [b('rate-no-divide'), b('rate-is-value')], labs: [SECANT] }),
  node({ id: s('power'), title: 'Potenzregel', canDo: '\\(x^5\\), \\(\\frac{1}{x^2}\\) und \\(\\sqrt{x}\\) ableiten', prerequisites: [s('rate')], typicalBugs: [b('exponent-kept'), b('exponent-not-multiplied'), b('negative-exponent')] }),
  node({ id: s('sum'), title: 'Faktor- und Summenregel', canDo: '\\(3x^4-5x+7\\) ableiten', prerequisites: [s('power')], typicalBugs: [b('constant-kept'), b('exponent-kept')] }),
  node({ id: s('elementary'), title: 'Ableitung von eˣ, ln x, sin x, cos x', canDo: '\\(2e^x-3\\cos x\\) ableiten', prerequisites: [s('sum')], typicalBugs: [b('exp-as-power'), b('cos-sign')] }),
  node({ id: s('product'), title: 'Produktregel', canDo: '\\(x^2\\cdot e^x\\) ableiten', prerequisites: [s('elementary')], typicalBugs: [b('product-termwise')] }),
  node({ id: s('quotient'), title: 'Quotientenregel', canDo: '\\(\\frac{x}{x^2+1}\\) ableiten', prerequisites: [s('product')], typicalBugs: [b('quotient-termwise'), b('quotient-order')] }),
  node({ id: s('chain'), title: 'Kettenregel', canDo: '\\((3x+1)^5\\) ableiten', prerequisites: [s('elementary')], typicalBugs: [b('inner-missing')] }),
  node({ id: s('combined'), title: 'Regeln verbinden, höhere Ableitungen', canDo: '\\(x\\cdot e^{-x}\\) zweimal ableiten', prerequisites: [s('product'), s('chain')], typicalBugs: [b('inner-missing'), b('product-termwise')] }),
  node({ id: s('tangent'), title: 'Tangente und Normale', canDo: 'die Tangente an \\(x^2\\) bei \\(x=3\\) aufstellen', prerequisites: [s('sum')], typicalBugs: [b('value-as-slope'), b('normal-slope')], labs: [SECANT] }),
  node({ id: s('hospital'), title: 'Regel von de l’Hospital', canDo: '\\(\\frac{\\sin x}{x}\\) für \\(x\\to 0\\) bestimmen', prerequisites: [s('elementary')], typicalBugs: [b('hospital-quotient'), b('hospital-unchecked')], track: 'engineering' }),
  ...CURVE_SKILLS,
];
