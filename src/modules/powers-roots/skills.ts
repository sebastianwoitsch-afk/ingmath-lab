/**
 * Referenzmodul „Potenz- & Wurzelgesetze“ – Micro-Skill-Graph (echte Daten).
 * Generatoren, Regeln, Bugs und Lab folgen in Phase 3.
 */
import { bugPatternId, labId, skillId } from '@core/ids';
import type { SkillNode } from '@core/learning/types';

import { PR } from './ids';

export { PR };

const s = (slug: string) => skillId(PR, slug);
const bug = (ns: 'core' | typeof PR, slug: string) => bugPatternId(ns, slug);

export const PR_SKILLS = [
  {
    id: s('power-definition'),
    moduleId: PR,
    tier: 1,
    title: 'Potenz als wiederholte Multiplikation',
    canDo: '\\(a^n\\) für natürliche n sicher auswerten',
    prerequisites: [],
    typicalBugs: [bug(PR, 'base-times-exponent'), bug(PR, 'minus-binding'), bug(PR, 'number-joins-power'), bug(PR, 'odd-power-sign')],
    labs: [labId(PR, 'power-scaling')],
  },
  {
    id: s('product-same-base'),
    moduleId: PR,
    tier: 1,
    title: 'Gleiche Basis multiplizieren',
    canDo: '\\(a^m\\cdot a^n=a^{m+n}\\) anwenden',
    prerequisites: [s('power-definition')],
    typicalBugs: [bug('core', 'product-multiplies-exponents'), bug(PR, 'add-exponents-on-sum'), bug(PR, 'exponent-sum-split')],
  },
  {
    id: s('quotient-same-base'),
    moduleId: PR,
    tier: 1,
    title: 'Gleiche Basis dividieren',
    canDo: '\\(\\frac{a^m}{a^n}=a^{m-n}\\) anwenden',
    prerequisites: [s('product-same-base')],
    typicalBugs: [bug(PR, 'quotient-divides-exponents')],
  },
  {
    id: s('power-of-power'),
    moduleId: PR,
    tier: 1,
    title: 'Potenz einer Potenz',
    canDo: '\\((a^m)^n=a^{mn}\\) – nicht mit \\(a^m a^n\\) verwechseln',
    prerequisites: [s('product-same-base')],
    typicalBugs: [bug(PR, 'power-of-power-adds')],
  },
  {
    id: s('same-exponent'),
    moduleId: PR,
    tier: 1,
    title: 'Gleicher Exponent',
    canDo: '\\(a^n b^n=(ab)^n\\) – gilt nicht für Summen',
    prerequisites: [s('power-definition')],
    typicalBugs: [bug('core', 'power-of-sum'), bug(PR, 'coefficient-not-powered'), bug('core', 'power-product-from-sum'), bug(PR, 'power-numerator-only'), bug(PR, 'factor-into-base')],
  },
  {
    id: s('zero-negative-exponent'),
    moduleId: PR,
    tier: 1,
    title: 'Null- und negative Exponenten',
    canDo: '\\(a^0=1\\) und \\(a^{-n}=\\frac{1}{a^n}\\) begründen',
    prerequisites: [s('quotient-same-base')],
    typicalBugs: [bug('core', 'negative-exponent-sign'), bug(PR, 'zero-exponent-zero')],
  },
  {
    id: s('root-definition'),
    moduleId: PR,
    tier: 1,
    title: 'n-te Wurzel',
    canDo: 'Wurzel als Umkehrung der Potenz, \\(\\sqrt{x^2}=|x|\\)',
    prerequisites: [s('power-definition')],
    typicalBugs: [bug('core', 'root-of-sum'), bug(PR, 'missing-absolute'), bug(PR, 'root-of-negative')],
  },
  {
    id: s('rational-exponent'),
    moduleId: PR,
    tier: 1,
    title: 'Wurzeln als Potenzen',
    canDo: '\\(\\sqrt[n]{a^m}=a^{\\frac{m}{n}}\\) in beide Richtungen',
    prerequisites: [s('root-definition'), s('power-of-power'), s('zero-negative-exponent')],
    typicalBugs: [bug(PR, 'rational-exponent-inverted')],
  },
  {
    id: s('root-laws'),
    moduleId: PR,
    tier: 1,
    title: 'Wurzelgesetze & teilweises Wurzelziehen',
    canDo: '\\(\\sqrt{ab}=\\sqrt{a}\\sqrt{b}\\), z. B. \\(\\sqrt{72}=6\\sqrt{2}\\)',
    prerequisites: [s('rational-exponent'), s('same-exponent')],
    typicalBugs: [bug('core', 'root-of-sum'), bug('core', 'power-product-from-sum'), bug(PR, 'sqrt-sum-merge'), bug(PR, 'unlike-roots'), bug(PR, 'root-number-only')],
  },
  {
    id: s('rationalize-denominator'),
    moduleId: PR,
    tier: 1,
    title: 'Nenner rational machen',
    canDo: 'Wurzeln aus dem Nenner entfernen, auch mit 3. Binom',
    prerequisites: [s('root-laws')],
    typicalBugs: [bug('core', 'binomial-missing-cross-term')],
  },
  {
    id: s('pythagoras'),
    trick: true,
    moduleId: PR,
    tier: 1,
    title: 'Pythagoras-Zahlen',
    canDo: 'bei den kurzen Seiten 6 und 8 sofort 10 sehen: Muster 3-4-5, 5-12-13, 8-15-17',
    prerequisites: [s('root-definition')],
    typicalBugs: [bug('core', 'root-of-sum')],
  },
  {
    id: s('mixed-simplification'),
    moduleId: PR,
    tier: 1,
    title: 'Gemischte Potenzterme vereinfachen',
    canDo: 'Mehrschritt-Terme bis zur geforderten Zielform umformen',
    prerequisites: [s('rational-exponent'), s('root-laws'), s('power-of-power')],
    typicalBugs: [bug('core', 'product-multiplies-exponents'), bug(PR, 'power-of-power-adds')],
  },
  // Phase 8a: Logarithmus
  {
    id: s('log-definition'),
    moduleId: PR,
    tier: 1,
    title: 'Logarithmus als Umkehrung',
    canDo: '\\(\\log_b x\\) als „b hoch wie viel ergibt x?“: \\(\\log_2 8\\), \\(\\lg 0{,}1\\), \\(\\ln e^3\\)',
    prerequisites: [s('zero-negative-exponent'), s('rational-exponent')],
    typicalBugs: [bug(PR, 'log-wrong-definition')],
    labs: [labId(PR, 'log-scale')],
  },
  {
    id: s('log-laws'),
    moduleId: PR,
    tier: 1,
    title: 'Logarithmengesetze',
    canDo: 'Produkt, Quotient, Potenz, Basiswechsel: Terme zusammenfassen und zerlegen',
    prerequisites: [s('log-definition'), s('product-same-base'), s('power-of-power')],
    typicalBugs: [bug(PR, 'log-sum-of-arguments'), bug(PR, 'log-power-outside'), bug(PR, 'log-quotient-as-difference'), bug(PR, 'log-of-one'), bug(PR, 'log-difference-split'), bug(PR, 'log-quotient-cancel'), bug(PR, 'inverse-cancel-early')],
    labs: [labId(PR, 'log-scale')],
  },
] as const satisfies readonly SkillNode[];
