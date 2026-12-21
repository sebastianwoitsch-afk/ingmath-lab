/** PB: Partialbruchzerlegung (Phase 8a, Ingenieur). */
import type { Law } from '@core/knowledge/types';
import { frBug, frRule, frSkill } from '../ids';
import { dom, L, law, tex } from './helpers';

export const PARTIAL_LAWS: readonly Law[] = [
  law({
    id: L('partial-fractions'),
    kind: 'law',
    code: 'PB',
    title: 'Partialbruchzerlegung',
    statement: tex`\frac{5x-1}{(x-1)(x+1)}=\frac{2}{x-1}+\frac{3}{x+1}`,
    check: 'identity',
    conditions: { variables: [{ name: 'x', set: 'R', role: 'parameter', excluded: [{ num: 1, den: 1 }, { num: -1, den: 1 }] }] },
    conditionsText: 'Zählergrad kleiner als Nennergrad (sonst erst Polynomdivision); x ≠ Nullstellen des Nenners',
    derivedFrom: [L('add-different')],
    derivation: {
      idea: 'Zuhalte-Methode: Für A die Nullstelle x = 1 in den Rest einsetzen, den Faktor (x − 1) zuhalten.',
      kind: 'argument',
      steps: [
        { latex: tex`\frac{5\cdot 1-1}{1+1}`, because: 'A: x = 1, Faktor (x − 1) zugehalten' },
        { latex: tex`2`, because: 'A = 2; ebenso B = (−5 − 1)/(−1 − 1) = 3' },
      ],
    },
    howTo: ['Nenner in Linearfaktoren zerlegen.', 'Ansatz: je einfacher Nullstelle A/(x − a); bei doppelter A/(x − a) + B/(x − a)².', 'Koeffizienten: Nullstellen einsetzen (Zuhalte-Methode) oder Koeffizientenvergleich.', 'Probe: wieder zusammenfassen.'],
    mnemonics: [{ text: 'Zuhalten, einsetzen, ablesen.', type: 'satz' }],
    pitfalls: [frBug('pbz-missing-square')],
    rules: [frRule('pbz-factor-denominator'), frRule('pbz-split')],
    skills: [frSkill('partial-fractions'), frSkill('partial-fractions-double')],
    tags: ['formelsammlung', 'ingenieur'],
  }),
];

export { dom };
