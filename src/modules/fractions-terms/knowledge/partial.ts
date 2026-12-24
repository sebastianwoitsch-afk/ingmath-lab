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
  law({
    id: L('partial-fractions-special'),
    kind: 'law',
    code: 'PB2',
    title: 'Partialbrüche: Sonderfälle',
    statement: tex`\frac{3x^2+x+2}{(x-1)(x^2+1)}=\frac{3}{x-1}+\frac{1}{x^2+1}`,
    check: 'identity',
    conditions: { variables: [{ name: 'x', set: 'R', role: 'parameter', excluded: [{ num: 1, den: 1 }] }] },
    conditionsText: 'über x² + e (keine Nullstelle) steht im Ansatz Bx + C; Zählergrad ≥ Nennergrad: erst Polynomdivision',
    derivedFrom: [L('partial-fractions')],
    derivation: {
      idea: 'A durch Zuhalten, B über die Zahlen vor x², C durch Einsetzen von x = 0. Beispiel (3x² + x + 2)/((x − 1)(x² + 1)):',
      kind: 'argument',
      steps: [
        { latex: tex`\frac{3+1+2}{1+1}=3`, because: 'A: x = 1, Faktor (x − 1) zugehalten' },
        { latex: tex`3-3=0`, because: 'B: vor x² gilt A + B = 3' },
        { latex: tex`3-2=1`, because: 'C: x = 0 gibt 2 = 3 · 1 + C · (−1), also C = 1' },
      ],
    },
    howTo: ['Grade vergleichen: Zählergrad ≥ Nennergrad heißt erst teilen.', 'Hat x² + e keine Nullstelle, bleibt der Faktor ganz und bekommt Bx + C.', 'A durch Zuhalten, B und C durch Vergleichen und Einsetzen.', 'Probe mit einer bequemen Zahl.'],
    mnemonics: [{ text: 'Oben immer ein Grad weniger als unten.', type: 'satz' }],
    pitfalls: [frBug('pbz-special-ansatz')],
    rules: [frRule('pbz-divide-first'), frRule('pbz-quadratic-factor')],
    skills: [frSkill('partial-fractions-special')],
    tags: ['formelsammlung', 'ingenieur'],
  }),
];

export { dom };
