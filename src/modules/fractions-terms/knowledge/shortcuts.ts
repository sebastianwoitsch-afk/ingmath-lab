/** A1: Abkürzung Zuhaltemethode – ersetzt den Koeffizientenvergleich bei der Partialbruchzerlegung. */
import type { Law } from '@core/knowledge/types';
import { frBug, frSkill } from '../ids';
import { L, law, tex } from './helpers';

export const SHORTCUT_LAWS: readonly Law[] = [
  law({
    id: L('cover-up'),
    kind: 'shortcut',
    code: 'A1',
    title: 'Zuhaltemethode',
    statement: tex`\frac{p(x)}{(x-a)(x-b)}=\frac{A}{x-a}+\frac{B}{x-b},\quad A=\frac{p(a)}{a-b}`,
    check: 'none',
    conditions: { variables: [] },
    conditionsText: 'Nenner zerfällt in verschiedene Linearfaktoren, Zählergrad kleiner als Nennergrad',
    derivedFrom: [L('partial-fractions')],
    derivation: {
      idea: 'Mit (x − a) multiplizieren und x = a einsetzen: Alle anderen Brüche werden 0, übrig bleibt A. Beispiel (5x − 1)/((x − 1)(x + 1)):',
      kind: 'argument',
      steps: [
        { latex: tex`\frac{5\cdot 1-1}{1+1}`, because: 'A: (x − 1) zuhalten, x = 1 einsetzen' },
        { latex: tex`2`, because: 'A = 2' },
      ],
    },
    howTo: ['Nenner in Linearfaktoren zerlegen.', 'Für A: Faktor (x − a) im Nenner zuhalten, im Rest x = a einsetzen.', 'Genauso für jeden weiteren Faktor.', 'Bei doppelten Nullstellen liefert die Methode nur den Koeffizienten der höchsten Potenz – den Rest per Einsetzen eines weiteren x-Werts.'],
    mnemonics: [{ text: 'Zuhalten, einsetzen, ablesen.', type: 'satz', caveat: 'bei doppelten Nullstellen nur der Koeffizient vor (x − a)²' }],
    pitfalls: [frBug('pbz-missing-square')],
    mistakes: ['Den zugehaltenen Faktor mit einsetzen – dann steht eine Division durch 0 da.'],
    rules: [],
    skills: [frSkill('partial-fractions'), frSkill('partial-fractions-double')],
    replaces: {
      lawIds: [L('partial-fractions')],
      when: 'Der Nenner hat nur einfache Nullstellen (verschiedene Linearfaktoren).',
      shortWay: [tex`A=\frac{5\cdot 1-1}{1+1}`, tex`B=\frac{5\cdot(-1)-1}{-1-1}`, tex`\frac{2}{x-1}+\frac{3}{x+1}`],
      longWay: [
        tex`5x-1=A\cdot(x+1)+B\cdot(x-1)`,
        tex`5x-1=(A+B)\cdot x+(A-B)`,
        tex`A+B=5\ \text{und}\ A-B=-1`,
        tex`A=2,\ B=3`,
        tex`\frac{2}{x-1}+\frac{3}{x+1}`,
      ],
    },
    tags: ['formelsammlung', 'ingenieur'],
  }),
];
