/** A2: Abkürzung Koeffizientensumme 0 – ersetzt das Raten der ersten Nullstelle vor Horner. */
import type { Law } from '@core/knowledge/types';
import { eqBug, eqRule, eqSkill } from '../ids';
import { L, law, NONE_X, tex } from './helpers';

export const SHORTCUT_LAWS: readonly Law[] = [
  law({
    id: L('coefficient-sum'),
    kind: 'shortcut',
    code: 'A2',
    title: 'Koeffizientensumme 0: x = 1 ist Nullstelle',
    statement: tex`a_n+\ldots+a_1+a_0=0\implies p(1)=0`,
    check: 'none',
    conditions: NONE_X,
    conditionsText: 'p(x) = aₙxⁿ + … + a₁x + a₀; entsprechend: Summe mit wechselnden Vorzeichen 0 → x = −1 ist Nullstelle',
    derivedFrom: [L('horner')],
    derivation: {
      idea: 'In p(1) wird jede Potenz von x zu 1 – übrig bleibt die Summe der Koeffizienten. Beispiel x³ − 2x² − 5x + 6:',
      kind: 'argument',
      steps: [
        { latex: tex`1^3-2\cdot 1^2-5\cdot 1+6`, because: 'x = 1 einsetzen' },
        { latex: tex`1-2-5+6`, because: 'Potenzen von 1 sind 1: nur die Koeffizienten bleiben' },
        { latex: tex`0`, because: 'Summe 0 → x = 1 ist Nullstelle' },
      ],
    },
    howTo: ['Koeffizienten addieren (fehlende Potenzen zählen als 0).', 'Summe 0 → (x − 1) abspalten (Horner).', 'Sonst mit wechselnden Vorzeichen addieren (gerade Potenzen +, ungerade −): 0 → x = −1.', 'Erst danach weitere Teiler des Absolutglieds probieren.'],
    mnemonics: [{ text: 'Erst die Koeffizienten zusammenzählen, dann raten.', type: 'satz' }],
    pitfalls: [eqBug('horner-missing-zero')],
    mistakes: ['Das Vorzeichen vergessen: x³ − 2x² − 5x + 6 hat Summe 1 − 2 − 5 + 6 = 0, nicht 1 + 2 + 5 + 6.'],
    rules: [eqRule('factor-by-root')],
    skills: [eqSkill('poly-division'), eqSkill('sum-zero')],
    replaces: {
      lawIds: [L('horner')],
      when: 'Die Koeffizienten addieren sich zu 0 (dann x = 1) oder ergeben mit wechselnden Vorzeichen 0 (dann x = −1).',
      shortWay: [tex`1-2-5+6=0`, tex`x=1`],
      longWay: [tex`\text{Teiler von 6: }\pm 1,\pm 2,\pm 3,\pm 6`, tex`p(-1)=8`, tex`p(1)=0`, tex`x=1`],
    },
    tags: ['formelsammlung', 'klausur'],
  }),
];
