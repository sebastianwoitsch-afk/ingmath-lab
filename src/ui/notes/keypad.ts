/** Tastatur des freien Schmierblatts: vorn Ziffern, Gleichheitszeichen, p und q auf einer Seite, dann die Seiten des Bereichs, hinten weitere Buchstaben. */
import type { KeypadPage, KeypadSpec, KeySlot } from '@core/plugin/keypad';

const key = (label: string, ariaLabel: string, variant: 'digit' | 'operator' | 'variable' | 'structure', insert = label): KeySlot => ({ id: `note-${ariaLabel}`, label, labelIsLatex: variant !== 'digit', ariaLabel, action: { type: 'insert', latex: insert }, variant });
const digit = (d: string): KeySlot => key(d, d, 'digit');
const letter = (l: string): KeySlot => key(l, `Buchstabe ${l}`, 'variable');
const sign = (l: string, name: string): KeySlot => key(l, name, 'operator');
const FIRST: KeypadPage = {
  id: 'notes',
  label: '= pq',
  rows: [
    [digit('7'), digit('8'), digit('9'), letter('p'), letter('q'), sign('=', 'gleich')],
    [digit('4'), digit('5'), digit('6'), letter('x'), sign('\\cdot', 'mal'), key('\\frac{\\square}{\\square}', 'Bruch', 'structure', '\\frac{#@}{#?}')],
    [digit('1'), digit('2'), digit('3'), sign('-', 'minus'), sign('+', 'plus'), key('\\square^2', 'hoch zwei', 'structure', '#@^2')],
    [digit('0'), key(',', 'Komma', 'digit', '{,}'), sign('(', 'Klammer auf'), sign(')', 'Klammer zu'), key('\\sqrt{\\square}', 'Wurzel', 'structure', '\\sqrt{#0}'), sign('\\pm', 'plus minus')],
  ],
};
const LETTERS: KeypadPage = {
  id: 'notes-letters',
  label: '≈ abc',
  rows: [
    [sign('\\approx', 'ungefähr gleich'), sign('\\neq', 'ungleich'), sign('<', 'kleiner'), sign('>', 'größer'), sign('\\lor', 'oder'), sign(':', 'geteilt')],
    [letter('x_1'), letter('x_2'), letter('u'), letter('v'), letter('y'), letter('t')],
    [letter('a'), letter('b'), letter('c'), letter('d'), letter('m'), letter('n')],
    [letter('h'), letter('k'), letter('r'), letter('s'), letter('w'), letter('z')],
  ],
};
export const notesKeypad = (spec: KeypadSpec): KeypadSpec => ({ pages: [FIRST, ...spec.pages, LETTERS], defaultPageId: FIRST.id });
