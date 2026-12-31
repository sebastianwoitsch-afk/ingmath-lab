/** Keypad Komplexe Zahlen: i und z vorn, dazu ±, Wurzel und „oder“. */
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
  i: k(`i${p}`, 'i', ins('i'), 'variable', 'imaginäre Einheit i', true, { longPress: { action: ins('i^{2}'), label: 'i²' } }),
  z: k(`z${p}`, 'z', ins('z'), 'variable', 'z', true, { longPress: { action: ins('z^{2}'), label: 'z²' } }),
  pow: k(`pow${p}`, '\\square^{\\square}', ins('#@^{#?}'), 'structure', 'Potenz', true, { longPress: { action: ins('#@^{2}'), label: 'x²' } }),
  eq: k(`eq${p}`, '=', ins('='), 'operator', 'gleich'),
});
const [a, b] = [both(''), both('2')];

export const CX_KEYPAD: KeypadSpec = {
  defaultPageId: 'num',
  pages: [
    {
      id: 'num',
      label: '123',
      rows: [
        [d('7'), d('8'), d('9'), a.frac, a.lp, a.rp],
        [d('4'), d('5'), d('6'), a.mul, a.pow, a.z],
        [d('1'), d('2'), d('3'), a.minus, a.plus, a.i],
        [d('0'), k('dec', ',', ins('{,}'), 'digit', 'Dezimalkomma', false), k('sqrt', '\\sqrt{\\square}', ins('\\sqrt{#0}'), 'structure', 'Wurzel', true, { longPress: { action: ins('\\sqrt[#?]{#0}'), label: 'ⁿ√' } }), k('pm', '\\pm', ins('\\pm'), 'operator', 'plus minus'), a.eq, k('or', '\\lor', ins('\\lor'), 'operator', 'oder')],
      ],
    },
    {
      id: 'polar',
      label: 'e sin π',
      rows: [
        [k('ei', 'e^{i\\square}', ins('e^{i#?}'), 'structure', 'e hoch i mal'), k('ex', 'e^{\\square}', ins('e^{#?}'), 'structure', 'e hoch'), k('pi', '\\pi', ins('\\pi'), 'digit', 'Pi'), b.frac, b.lp, b.rp],
        [k('sin', '\\sin\\square', ins('\\sin\\left(#0\\right)'), 'structure', 'Sinus', true, { longPress: { action: ins('\\arcsin\\left(#0\\right)'), label: 'sin⁻¹' } }), k('cos', '\\cos\\square', ins('\\cos\\left(#0\\right)'), 'structure', 'Kosinus', true, { longPress: { action: ins('\\arccos\\left(#0\\right)'), label: 'cos⁻¹' } }), k('tan', '\\tan\\square', ins('\\tan\\left(#0\\right)'), 'structure', 'Tangens', true, { longPress: { action: ins('\\arctan\\left(#0\\right)'), label: 'tan⁻¹' } }), b.mul, b.pow, b.z],
        [k('deg', '^{\\circ}', ins('^{\\circ}'), 'operator', 'Grad'), k('x', 'x', ins('x'), 'variable', 'x'), k('lam', '\\lambda', ins('\\lambda'), 'variable', 'Lambda'), b.minus, b.plus, b.i],
        [d('1', 'b'), d('2', 'b'), d('3', 'b'), k('y', 'y', ins('y'), 'variable', 'y'), b.eq, k('or2', '\\lor', ins('\\lor'), 'operator', 'oder')],
      ],
    },
  ],
};
