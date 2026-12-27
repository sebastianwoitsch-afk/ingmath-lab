/** Keypad Integrieren: ∫ … dx auf beiden Seiten, Grenzen, u und Betrag auf der zweiten. */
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
  pow: k(`pow${p}`, '\\square^{\\square}', ins('#@^{#?}'), 'structure', 'Potenz', true, { longPress: { action: ins('#@^{2}'), label: 'x²' } }),
  int: k(`int${p}`, '\\int\\!dx', ins('\\int #0\\,dx'), 'structure', 'Integral nach x'),
  c: k(`c${p}`, 'C', ins('C'), 'variable', 'Konstante C'),
});
const [a, b] = [both(''), both('2')];

export const IT_KEYPAD: KeypadSpec = {
  defaultPageId: 'num',
  pages: [
    {
      id: 'num',
      label: '123',
      rows: [
        [d('7'), d('8'), d('9'), a.frac, a.lp, a.rp],
        [d('4'), d('5'), d('6'), a.mul, a.pow, a.int],
        [d('1'), d('2'), d('3'), a.minus, a.plus, a.x],
        [d('0'), k('dec', ',', ins('{,}'), 'digit', 'Dezimalkomma', false), k('e', 'e^{\\square}', ins('e^{#?}'), 'structure', 'e hoch'), k('sqrt', '\\sqrt{\\square}', ins('\\sqrt{#0}'), 'structure', 'Wurzel', true, { longPress: { action: ins('\\sqrt[#?]{#0}'), label: 'ⁿ√' } }), k('eq', '=', ins('='), 'operator', 'gleich'), a.c],
      ],
    },
    {
      id: 'fun',
      label: '∫ₐᵇ sin',
      rows: [
        [k('sin', '\\sin\\square', ins('\\sin\\left(#0\\right)'), 'structure', 'Sinus'), k('cos', '\\cos\\square', ins('\\cos\\left(#0\\right)'), 'structure', 'Kosinus'), k('lnabs', '\\ln|\\square|', ins('\\ln\\left|#0\\right|'), 'structure', 'ln vom Betrag', true, { longPress: { action: ins('\\ln\\left(#0\\right)'), label: 'ln( )' } }), b.frac, b.lp, b.rp],
        [k('defint', '\\int_a^b', ins('\\int_{#?}^{#?}#0\\,dx'), 'structure', 'Integral mit Grenzen'), k('at', '[\\,]_a^b', ins('\\left[#0\\right]_{#?}^{#?}'), 'structure', 'eckige Klammer mit Grenzen'), k('ln', '\\ln\\square', ins('\\ln\\left(#0\\right)'), 'structure', 'natürlicher Logarithmus'), b.mul, b.pow, b.int],
        [k('intu', '\\int\\!du', ins('\\int #0\\,du'), 'structure', 'Integral nach u'), k('u', 'u', ins('u'), 'variable', 'u'), k('pi', '\\pi', ins('\\pi'), 'variable', 'Pi'), b.minus, b.plus, b.x],
        [d('1', 'b'), d('2', 'b'), d('3', 'b'), k('ex', 'e^{x}', ins('e^{x}'), 'structure', 'e hoch x'), k('euler', 'e', ins('e'), 'variable', 'eulersche Zahl e'), b.c],
      ],
    },
  ],
};
