/** A3: Abkürzung Symmetrie der Binomialverteilung – Tafeln mit p ≤ 0,5 auch für p > 0,5 nutzen. */
import type { Law } from '@core/knowledge/types';
import { stBug, stSkill } from '../ids';
import { L, law, NONE, R, tex } from './helpers';

export const SHORTCUT_LAWS: readonly Law[] = [
  law({
    id: L('binomial-distribution-symmetry'),
    kind: 'shortcut',
    code: 'A3',
    title: 'Symmetrie der Binomialverteilung',
    statement: tex`P_{n;p}(X\le k)=P_{n;1-p}(Y\ge n-k)`,
    check: 'none',
    conditions: NONE,
    conditionsText: 'Y = n − X zählt die Nieten und ist binomialverteilt mit 1 − p; mit Z7: P(Y ≥ n − k) = 1 − P(Y ≤ n − k − 1)',
    derivedFrom: [L('bernoulli'), L('cumulative-complement'), L('binomial-symmetry')],
    derivation: {
      idea: 'Treffer und Nieten tauschen die Rollen: k Treffer mit p sind n − k Nieten mit 1 − p. Beispiel n = 4, p = 4/5, höchstens 1 Treffer:',
      kind: 'argument',
      steps: [
        { latex: tex`\binom{4}{0}\cdot\left(\frac{1}{5}\right)^4+\binom{4}{1}\cdot\frac{4}{5}\cdot\left(\frac{1}{5}\right)^3`, because: 'P(X ≤ 1) mit p = 4/5' },
        { latex: tex`\binom{4}{4}\cdot\left(\frac{1}{5}\right)^4+\binom{4}{3}\cdot\left(\frac{1}{5}\right)^3\cdot\frac{4}{5}`, because: 'P(Y ≥ 3) mit p = 1/5 – dieselben Summanden' },
        { latex: tex`\frac{17}{625}`, because: 'ausrechnen' },
      ],
    },
    howTo: ['p > 0,5 und die Tafel hat nur p ≤ 0,5: auf Nieten umrechnen.', 'Y = n − X, neue Erfolgswahrscheinlichkeit 1 − p.', '„X ≤ k“ wird zu „Y ≥ n − k“, dann mit Z7 auf „≤“ bringen.'],
    mnemonics: [{ text: 'Treffer zählen mit p = Nieten zählen mit 1 − p.', type: 'satz' }],
    pitfalls: [stBug('complement-off-by-one')],
    mistakes: ['Nur p tauschen, die Grenze aber nicht: P(X ≤ 1) mit 4/5 ist nicht P(Y ≤ 1) mit 1/5.'],
    rules: [R('model-table')],
    skills: [stSkill('cumulative')],
    replaces: {
      lawIds: [L('bernoulli')],
      when: 'p > 0,5 und die kumulierte Tafel enthält nur p ≤ 0,5.',
      shortWay: [tex`P_{4;\frac{4}{5}}(X\le 1)=1-P_{4;\frac{1}{5}}(Y\le 2)`, tex`1-\frac{608}{625}`, tex`\frac{17}{625}`],
      longWay: [tex`\left(\frac{1}{5}\right)^4+4\cdot\frac{4}{5}\cdot\left(\frac{1}{5}\right)^3`, tex`\frac{1}{625}+\frac{16}{625}`, tex`\frac{17}{625}`],
    },
    tags: ['formelsammlung', 'klausur'],
  }),
];
