/** Keypad für Gleichungen: Relationszeichen, „oder“/„und“, Mengen und Intervalle griffbereit. */
import type { KeyAction, KeySlot, KeySpec, KeypadSpec, KeyVariant } from '@core/plugin/keypad';

const k = (id: string, label: string, action: KeyAction, variant: KeyVariant, aria: string, latex = true, extra: Partial<KeySpec> = {}): KeySpec => ({
  id,
  label,
  labelIsLatex: latex,
  ariaLabel: aria,
  action,
  variant,
  ...extra,
});
const ins = (latex: string): KeyAction => ({ type: 'insert', latex });
const d = (n: string): KeySpec => k(`d${n}`, n, ins(n), 'digit', n, false);
const v = (index: number): KeySlot => ({ slot: 'exercise-variable', index });

const frac = k('frac', '\\frac{\\square}{\\square}', ins('\\frac{#@}{#?}'), 'structure', 'Bruch');
const lp = k('lp', '(', ins('\\left(#0\\right)'), 'operator', 'Klammer', false);
const rp = k('rp', ')', { type: 'command', command: 'moveToNextChar' }, 'operator', 'Klammer schließen', false);
const times = k('mul', '\\times', ins('\\cdot'), 'operator', 'mal');
const minus = k('minus', '-', ins('-'), 'operator', 'minus');
const plus = k('plus', '+', ins('+'), 'operator', 'plus');
const eq = k('eq', '=', ins('='), 'operator', 'gleich');
const sq = k('sq', '\\square^{2}', ins('#@^{2}'), 'structure', 'Quadrat', true, { longPress: { action: ins('#@^{#?}'), label: 'xⁿ' } });
const root = k('sqrt', '\\sqrt{\\square}', ins('\\sqrt{#0}'), 'structure', 'Wurzel', true, { longPress: { action: ins('\\sqrt[#?]{#0}'), label: 'ⁿ√' } });
const nroot = k('nroot', '\\sqrt[\\square]{\\square}', ins('\\sqrt[#?]{#0}'), 'structure', 'n-te Wurzel');
const zero = k('d0', '0', ins('0'), 'digit', '0', false, { longPress: { action: ins('{,}'), label: '0,' } });

export const EQ_KEYPAD: KeypadSpec = {
  defaultPageId: 'num',
  pages: [
    {
      id: 'num',
      label: '123',
      rows: [
        [d('7'), d('8'), d('9'), frac, lp, rp],
        [d('4'), d('5'), d('6'), times, eq, sq],
        [d('1'), d('2'), d('3'), minus, plus, root],
        [zero, v(0), k('pm', '\\pm', ins('\\pm '), 'operator', 'plus-minus'), k('or', '\\lor', ins('\\lor '), 'operator', 'oder'), k('lt', '<', ins('<'), 'operator', 'kleiner'), k('gt', '>', ins('>'), 'operator', 'größer')],
      ],
    },
    {
      id: 'sets',
      label: 'L =',
      rows: [
        [k('L', 'L=', ins('L='), 'variable', 'Lösungsmenge'), k('D', 'D=', ins('D='), 'variable', 'Definitionsmenge'), k('set', '\\{\\square\\}', ins('\\left\\{#0\\right\\}'), 'structure', 'Menge'), k('semi', ';', ins(';'), 'operator', 'Semikolon', false), k('empty', '\\emptyset', ins('\\emptyset'), 'variable', 'leere Menge'), k('R', '\\mathbb{R}', ins('\\mathbb{R}'), 'variable', 'reelle Zahlen')],
        [k('ivo', ']\\square;\\square[', ins(']#0;#?['), 'structure', 'offenes Intervall'), k('ivc', '[\\square;\\square]', ins('[#0;#?]'), 'structure', 'geschlossenes Intervall'), k('inf', '\\infty', ins('\\infty'), 'variable', 'unendlich'), k('cup', '\\cup', ins('\\cup '), 'operator', 'vereinigt'), k('setminus', '\\setminus', ins('\\setminus '), 'operator', 'ohne'), k('abs', '|\\square|', ins('\\left|#0\\right|'), 'structure', 'Betrag')],
        [k('le', '\\le', ins('\\le '), 'operator', 'kleiner gleich'), k('ge', '\\ge', ins('\\ge '), 'operator', 'größer gleich'), k('ne', '\\neq', ins('\\neq '), 'operator', 'ungleich'), k('and', '\\land', ins('\\land '), 'operator', 'und'), k('or2', '\\lor', ins('\\lor '), 'operator', 'oder'), eq],
        [k('lb', '[', ins('['), 'operator', 'eckige Klammer auf', false), k('rb', ']', ins(']'), 'operator', 'eckige Klammer zu', false), k('comma', ',', ins(','), 'operator', 'Komma', false), v(0), v(1), k('cap', '\\cap', ins('\\cap '), 'operator', 'geschnitten')],
      ],
    },
    {
      id: 'exp',
      label: 'ⁿ√ ln',
      rows: [
        [k('exp', 'e^{\\square}', ins('e^{#?}'), 'structure', 'e hoch'), k('ln', '\\ln\\square', ins('\\ln\\left(#0\\right)'), 'structure', 'natürlicher Logarithmus'), k('lg', '\\lg\\square', ins('\\lg\\left(#0\\right)'), 'structure', 'Zehnerlogarithmus'), k('logb', '\\log_{\\square}\\square', ins('\\log_{#?}\\left(#0\\right)'), 'structure', 'Logarithmus zur Basis'), k('pow', '\\square^{\\square}', ins('#@^{#?}'), 'structure', 'Potenz'), frac],
        [v(0), v(1), v(2), eq, lp, rp],
        [times, minus, plus, k('and3', '\\land', ins('\\land '), 'operator', 'und'), k('or3', '\\lor', ins('\\lor '), 'operator', 'oder'), k('approx', '\\approx', ins('\\approx '), 'operator', 'ungefähr')],
        [d('0'), d('1'), d('2'), d('3'), nroot, k('dec', ',', ins('{,}'), 'digit', 'Dezimalkomma', false)],
      ],
    },
    {
      id: 'greek',
      label: 'F σ',
      rows: [
        [k('F', 'F', ins('F'), 'variable', 'F'), k('A', 'A', ins('A'), 'variable', 'A'), k('l', 'l', ins('l'), 'variable', 'l'), k('m', 'm', ins('m'), 'variable', 'm'), k('v', 'v', ins('v'), 'variable', 'v'), k('t', 't', ins('t'), 'variable', 't')],
        [k('sigma', '\\sigma', ins('\\sigma'), 'variable', 'sigma'), k('omega', '\\omega', ins('\\omega'), 'variable', 'omega'), k('sub1', '\\square_1', ins('#@_1'), 'structure', 'Index 1'), k('sub2', '\\square_2', ins('#@_2'), 'structure', 'Index 2'), k('sub0', '\\square_0', ins('#@_0'), 'structure', 'Index 0'), frac],
        [k('s', 's', ins('s'), 'variable', 's'), k('c', 'c', ins('c'), 'variable', 'c'), k('E', 'E', ins('E'), 'variable', 'E'), k('V', 'V', ins('V'), 'variable', 'V'), k('T', 'T', ins('T'), 'variable', 'T'), root],
        [k('p', 'p', ins('p'), 'variable', 'p'), k('n', 'n', ins('n'), 'variable', 'n'), k('R2', 'R', ins('R'), 'variable', 'R'), k('I', 'I', ins('I'), 'variable', 'I'), k('U', 'U', ins('U'), 'variable', 'U'), times],
      ],
    },
  ],
};
