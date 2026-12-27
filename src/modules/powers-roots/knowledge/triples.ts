/** Abkürzung A15: Pythagoras-Zahlen. */
import { bugPatternId } from '@core/ids';
import type { Law } from '@core/knowledge/types';
import { prSkill } from '../ids';
import { dom, L, LAB, law, tex } from './helpers';

export const TRIPLE_LAWS: readonly Law[] = [
  law({
    id: L('pythagoras-numbers'),
    kind: 'shortcut',
    code: 'A15',
    title: 'Pythagoras-Zahlen',
    statement: tex`(3\cdot k)^2+(4\cdot k)^2=(5\cdot k)^2`,
    check: 'identity',
    conditions: dom({ k: 'R+' }),
    conditionsText: 'genauso mit 5-12-13, 8-15-17 und 7-24-25; die größte Zahl gehört zur Seite gegenüber dem rechten Winkel',
    derivedFrom: [L('def-root')],
    derivation: {
      idea: 'Im rechtwinkligen Dreieck ergeben die Quadrate der kurzen Seiten zusammen das Quadrat der langen. Bei wenigen Zahlen geht das glatt auf, und ihre Vielfachen gehen genauso auf. Beispiel mit den kurzen Seiten 6 und 8:',
      kind: 'argument',
      steps: [
        { latex: tex`\sqrt{6^2+8^2}`, because: 'Satz des Pythagoras' },
        { latex: tex`\sqrt{4\cdot 3^2+4\cdot 4^2}`, because: '6 und 8 sind das Doppelte von 3 und 4' },
        { latex: tex`2\cdot\sqrt{3^2+4^2}`, because: 'die 2 herausziehen' },
        { latex: tex`2\cdot 5`, because: 'Muster 3-4-5' },
      ],
    },
    howTo: ['Teile beide bekannten Seiten durch ihren gemeinsamen Teiler.', 'Passt das Ergebnis zu 3-4-5, 5-12-13, 8-15-17 oder 7-24-25?', 'Dann fehlt nur die dritte Zahl. Nimm sie wieder mit dem Teiler mal.', 'Prüf vorher: Ist die längste Seite schon gegeben, suchst du eine kurze.'],
    mnemonics: [{ text: 'Drei, vier, fünf: So prüft der Maurer die Ecke.', type: 'bild', caveat: 'nur wenn die 5 die Diagonale ist; mit den kurzen Seiten 3 und 5 geht es nicht glatt auf' }],
    pitfalls: [bugPatternId('core', 'root-of-sum')],
    outlook: ['Mit der dritten Seite kennst du auch Fläche und Umfang.', 'Stehen zwei Kräfte senkrecht aufeinander, ist die lange Seite die Gesamtkraft. Danach suchst du mit dem Tangens ihre Richtung.', 'Genauso rechnest du den Betrag von Vektoren und komplexen Zahlen aus.'],
    rules: [],
    skills: [prSkill('pythagoras')],
    visual: LAB.square,
    replaces: {
      lawIds: [L('def-root')],
      when: 'Zwei Seiten passen zu einem der Muster oder einem Vielfachen davon.',
      shortWay: [tex`6=2\cdot 3,\quad 8=2\cdot 4`, tex`c=2\cdot 5`, tex`c=10`],
      longWay: [tex`c^2=6^2+8^2`, tex`c^2=36+64`, tex`c^2=100`, tex`c=10`],
    },
    tags: ['formelsammlung', 'klausur', 'ingenieur'],
  }),
];
