/** Keypad Differenzialgleichungen: x, y, y′ und C vorn, Integrale nach y und x auf der zweiten Seite. */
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
  y: k(`y${p}`, 'y', ins('y'), 'variable', 'y', true, { longPress: { action: ins("y'"), label: 'y′' } }),
  ex: k(`ex${p}`, 'e^{\\square}', ins('e^{#?}'), 'structure', 'e hoch'),
  eq: k(`eq${p}`, '=', ins('='), 'operator', 'gleich'),
  pow: k(`pow${p}`, '\\square^{\\square}', ins('#@^{#?}'), 'structure', 'Potenz', true, { longPress: { action: ins('#@^{2}'), label: 'x²' } }),
  c: k(`c${p}`, 'C', ins('C'), 'variable', 'Konstante C'),
});
const [a, b] = [both(''), both('2')];

export const DG_KEYPAD: KeypadSpec = {
  defaultPageId: 'num',
  pages: [
    {
      id: 'num',
      label: '123',
      rows: [
        [d('7'), d('8'), d('9'), a.frac, a.lp, a.rp],
        [d('4'), d('5'), d('6'), a.mul, a.pow, a.y],
        [d('1'), d('2'), d('3'), a.minus, a.plus, a.x],
        [d('0'), k('dec', ',', ins('{,}'), 'digit', 'Dezimalkomma', false), a.ex, k('lnabs', '\\ln|\\square|', ins('\\ln\\left|#0\\right|'), 'structure', 'ln vom Betrag', true, { longPress: { action: ins('\\ln\\left(#0\\right)'), label: 'ln( )' } }), a.eq, a.c],
      ],
    },
    {
      id: 'dgl',
      label: '∫ y′ sin',
      rows: [
        [k('inty', '\\int\\!dy', ins('\\int #0\\,dy'), 'structure', 'Integral nach y'), k('intx', '\\int\\!dx', ins('\\int #0\\,dx'), 'structure', 'Integral nach x'), k('dash', "y'", ins("y'"), 'variable', 'y Strich'), b.frac, b.lp, b.rp],
        [k('yh', 'y_h', ins('y_h'), 'variable', 'homogene Lösung'), k('yp', 'y_p', ins('y_p'), 'variable', 'spezielle Lösung'), k('cx', 'C(x)', ins('C(x)'), 'variable', 'C von x'), b.mul, b.pow, b.y],
        [k('sin', '\\sin\\square', ins('\\sin\\left(#0\\right)'), 'structure', 'Sinus', true, { longPress: { action: ins('\\arcsin\\left(#0\\right)'), label: 'sin⁻¹' } }), k('cos', '\\cos\\square', ins('\\cos\\left(#0\\right)'), 'structure', 'Kosinus', true, { longPress: { action: ins('\\arccos\\left(#0\\right)'), label: 'cos⁻¹' } }), k('cdash', "C'(x)", ins("C'(x)"), 'variable', 'C Strich von x'), b.minus, b.plus, b.x],
        [d('1', 'b'), d('2', 'b'), d('3', 'b'), k('drv', "(\\square)'", ins("\\left(#0\\right)'"), 'structure', 'Ableitung einer Klammer'), b.eq, b.c],
      ],
    },
  ],
};
