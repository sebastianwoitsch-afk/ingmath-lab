/** Keypad Ableiten: Ziffern und Funktionen auf zwei Seiten, der Strich für „Ableitung von“ auf beiden. */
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
  x: k(`x${p}`, 'x', ins('x'), 'variable', 'x'),
  pow: k(`pow${p}`, '\\square^{\\square}', ins('#@^{#?}'), 'structure', 'Potenz'),
  prime: k(`prime${p}`, "(\\square)'", ins("\\left(#0\\right)'"), 'structure', 'Ableitung von'),
});
const [a, b] = [both(''), both('2')];

export const DF_KEYPAD: KeypadSpec = {
  defaultPageId: 'num',
  pages: [
    {
      id: 'num',
      label: '123',
      rows: [
        [d('7'), d('8'), d('9'), a.frac, a.lp, a.rp],
        [d('4'), d('5'), d('6'), a.mul, a.pow, k('sq', '\\square^{2}', ins('#@^{2}'), 'structure', 'Quadrat', true, { longPress: { action: ins('#@^{3}'), label: 'x³' } })],
        [d('1'), d('2'), d('3'), a.minus, a.plus, k('sqrt', '\\sqrt{\\square}', ins('\\sqrt{#0}'), 'structure', 'Wurzel', true, { longPress: { action: ins('\\sqrt[#?]{#0}'), label: 'ⁿ√' } })],
        [d('0'), a.x, k('dec', ',', ins('{,}'), 'digit', 'Dezimalkomma', false), k('e', 'e^{\\square}', ins('e^{#?}'), 'structure', 'e hoch'), a.prime, k('eq', '=', ins('='), 'operator', 'gleich')],
      ],
    },
    {
      id: 'fun',
      label: 'sin',
      rows: [
        [k('sin', '\\sin\\square', ins('\\sin\\left(#0\\right)'), 'structure', 'Sinus'), k('cos', '\\cos\\square', ins('\\cos\\left(#0\\right)'), 'structure', 'Kosinus'), k('ln', '\\ln\\square', ins('\\ln\\left(#0\\right)'), 'structure', 'natürlicher Logarithmus'), b.frac, b.lp, b.rp],
        [k('ex', 'e^{x}', ins('e^{x}'), 'structure', 'e hoch x'), k('emx', 'e^{-x}', ins('e^{-x}'), 'structure', 'e hoch minus x'), k('e2', 'e^{\\square}', ins('e^{#?}'), 'structure', 'e hoch beliebig'), b.mul, b.pow, b.prime],
        [d('1', 'b'), d('2', 'b'), d('3', 'b'), b.minus, b.plus, b.x],
        [d('4', 'b'), d('5', 'b'), d('6', 'b'), d('7', 'b'), d('8', 'b'), k('t', 't', ins('t'), 'variable', 't')],
      ],
    },
  ],
};
