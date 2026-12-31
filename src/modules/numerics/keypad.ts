/** Keypad Numerik: Zahlen und Rechenzeichen vorn, dazu eine Seite mit x, y, e und Logarithmus. */
import type { KeyAction, KeySpec, KeypadSpec, KeyVariant } from '@core/plugin/keypad';

const k = (id: string, label: string, action: KeyAction, variant: KeyVariant, aria: string, latex = true, more: Partial<KeySpec> = {}): KeySpec => ({ id, label, labelIsLatex: latex, ariaLabel: aria, action, variant, ...more });
const ins = (latex: string): KeyAction => ({ type: 'insert', latex });
const d = (n: string, p = ''): KeySpec => k(`d${n}${p}`, n, ins(n), 'digit', n, false);
const both = (p: string) => ({
  frac: k(`frac${p}`, '\\frac{\\square}{\\square}', ins('\\frac{#@}{#?}'), 'structure', 'Bruch'),
  lp: k(`lp${p}`, '(', ins('\\left(#0\\right)'), 'operator', 'Klammer auf', false),
  rp: k(`rp${p}`, ')', { type: 'command', command: 'moveToNextChar' }, 'operator', 'Klammer schließen', false),
  mul: k(`mul${p}`, '\\cdot', ins('\\cdot'), 'operator', 'mal'),
  minus: k(`minus${p}`, '-', ins('-'), 'operator', 'minus'),
  plus: k(`plus${p}`, '+', ins('+'), 'operator', 'plus'),
  pow: k(`pow${p}`, '\\square^{\\square}', ins('#@^{#?}'), 'structure', 'Potenz', true, { longPress: { action: ins('#@^{2}'), label: 'x²' } }),
  eq: k(`eq${p}`, '=', ins('='), 'operator', 'gleich'),
  x: k(`x${p}`, 'x', ins('x'), 'variable', 'x'),
  y: k(`y${p}`, 'y', ins('y'), 'variable', 'y'),
});
const [a, b] = [both(''), both('2')];

export const NU_KEYPAD: KeypadSpec = {
  defaultPageId: 'num',
  pages: [
    {
      id: 'num',
      label: '123',
      rows: [
        [d('7'), d('8'), d('9'), a.frac, a.lp, a.rp],
        [d('4'), d('5'), d('6'), a.mul, a.pow, a.x],
        [d('1'), d('2'), d('3'), a.minus, a.plus, a.y],
        [d('0'), k('dec', ',', ins('{,}'), 'digit', 'Dezimalkomma', false), k('sqrt', '\\sqrt{\\square}', ins('\\sqrt{#0}'), 'structure', 'Wurzel', true, { longPress: { action: ins('\\sqrt[#?]{#0}'), label: 'ⁿ√' } }), k('approx', '\\approx', ins('\\approx '), 'operator', 'ungefähr gleich'), a.eq, k('pct', '\\%', ins('\\%'), 'operator', 'Prozent')],
      ],
    },
    {
      id: 'func',
      label: 'e ln',
      rows: [
        [k('ex', 'e^{\\square}', ins('e^{#?}'), 'structure', 'e hoch'), k('ln', '\\ln\\square', ins('\\ln\\left(#0\\right)'), 'structure', 'natürlicher Logarithmus'), k('lg', '\\lg\\square', ins('\\lg\\left(#0\\right)'), 'structure', 'Zehnerlogarithmus'), b.frac, b.lp, b.rp],
        [k('ten', '10^{\\square}', ins('10^{#?}'), 'structure', 'zehn hoch'), k('pi', '\\pi', ins('\\pi'), 'digit', 'Pi'), k('abs', '|\\square|', ins('\\left|#0\\right|'), 'structure', 'Betrag'), b.mul, b.pow, b.x],
        [k('h', 'h', ins('h'), 'variable', 'h'), k('m', 'm', ins('m'), 'variable', 'm'), k('bb', 'b', ins('b'), 'variable', 'b'), b.minus, b.plus, b.y],
        [d('0', 'b'), d('1', 'b'), d('2', 'b'), k('dec2', ',', ins('{,}'), 'digit', 'Dezimalkomma', false), b.eq, k('sub', '\\square_{\\square}', ins('#@_{#?}'), 'structure', 'Index')],
      ],
    },
  ],
};
