/**
 * Zahlen im Fließtext der Aufgaben. Generatoren setzen Zahlen direkt in Sätze ein; hier werden daraus
 * echte Minuszeichen, Klammern nach Rechenzeichen und einfache Kommas. Formeln bleiben unberührt.
 */
import type { ChoiceTask, TableCell, TableTask, TaskCore } from '../types';

export const prose = (text: string): string =>
  text
    .split(/(\\\(.*?\\\))/)
    .map((part) =>
      part.startsWith('\\(')
        ? part
        : part
            .replace(/\{,\}/g, ',')
            .replace(/([·+]) -(\d+(?:,\d+)?)/g, '$1 (−$2)')
            .replace(/(^|[\s(])([a-z][²³]?) -(?=\d)/g, '$1$2 − ')
            .replace(/(^|[\s(„=])-(?=\d)/g, '$1−'),
    )
    .join('');

const cell = (c: TableCell): TableCell => ('answer' in c && c.mistakes ? { ...c, mistakes: c.mistakes.map((x) => ({ ...x, text: prose(x.text) })) } : c);

const table = (t: TableTask): TableTask => ({
  ...t,
  cells: t.cells.map((row) => row.map(cell)),
  ...(t.hints ? { hints: [prose(t.hints[0]), prose(t.hints[1])] as const } : {}),
  ...(t.solution ? { solution: prose(t.solution) } : {}),
});

const choice = (c: ChoiceTask): ChoiceTask => ({
  ...c,
  ...(c.question ? { question: prose(c.question) } : {}),
  options: c.options.map((o) => ({ ...o, text: prose(o.text), feedback: prose(o.feedback) })),
  explanation: prose(c.explanation),
});

/** Alle Texte einer Aufgabe säubern. */
export const proseCore = (core: TaskCore): TaskCore => ({
  ...core,
  instruction: prose(core.instruction),
  ...(core.table ? { table: table(core.table) } : {}),
  ...(core.choice ? { choice: choice(core.choice) } : {}),
});
