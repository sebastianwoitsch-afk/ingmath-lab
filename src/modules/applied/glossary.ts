/** Lexikon: Wörter rund ums Übersetzen und Entscheiden. */
import { glossary } from '@core/knowledge/glossary';
import { EQ } from '../equations/ids';
import { WORD, CHOOSE } from './ids';

const words = Object.values(WORD);
const choices = Object.values(CHOOSE);

export const APPLIED_GLOSSARY = glossary(EQ, [
  { id: 'setup-equation', kind: 'term', name: 'Ansatz', aliases: ['Ansatz aufstellen'], meaning: 'Die Gleichung, die eine Geschichte in Mathematik übersetzt. Beim Ansatz wird noch nichts ausgerechnet.', example: '„5 € Grundgebühr und 2 € je Kilometer, zusammen 19 €“ wird zu \\(5+2x=19\\).', skills: words, cards: ['V1'] },
  { id: 'the-unknown', kind: 'term', name: 'Gesuchte Größe', aliases: ['gesuchte Größe'], meaning: 'Das, wonach gefragt wird, mit einem Buchstaben als Namen und einer Einheit.', example: 'x ist die Breite des Beets in m.', skills: words, cards: ['V1'] },
  { id: 'the-whole', kind: 'term', name: 'Das Ganze', aliases: ['Bezugsgröße'], meaning: 'Die Menge, auf die sich ein Bruch oder ein Prozentsatz bezieht. Sie steht im Text oft hinter dem Wort „von“.', example: 'Bei „ein Viertel der Stange“ ist die ganze Stange das Ganze.', skills: [WORD.fractions] },
  { id: 'growth-factor', kind: 'term', name: 'Wachstumsfaktor', aliases: ['Faktor je Schritt'], meaning: 'Die Zahl, mit der in jedem Schritt malgenommen wird. Plus 20 % ist der Faktor 1,2 und minus 20 % der Faktor 0,8.', example: '\\(100\\cdot 1{,}2^x\\)', skills: [WORD.growth], cards: [] },
  { id: 'extraneous-in-context', kind: 'term', name: 'Unmögliche Lösung', aliases: ['unmögliche Lösung'], meaning: 'Eine Lösung der Gleichung, die nicht zur Geschichte passt, etwa eine negative Länge. Sie wird am Ende gestrichen.', example: 'Ein Beet mit \\(x=-12\\) Metern Breite gibt es nicht.', skills: [WORD.quadratic, WORD.linear], cards: ['V1'] },
  { id: 'method-choice', kind: 'term', name: 'Verfahren', aliases: ['Lösungsverfahren'], meaning: 'Ein fester Rechenweg für eine bestimmte Sorte von Aufgaben, etwa Ausklammern oder die pq-Formel. Oft führen mehrere zum Ziel.', example: '\\(x^2=49\\) geht mit der Wurzel schneller als mit der pq-Formel.', skills: choices, cards: ['V4', 'V5'] },
]);
