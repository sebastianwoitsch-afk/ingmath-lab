/** Keypad Matrizen: wie bei den Vektoren, dazu λ. */
import type { KeyAction, KeySpec, KeypadSpec, KeyVariant } from '@core/plugin/keypad';

const k = (id: string, label: string, action: KeyAction, variant: KeyVariant, aria: string, latex = true, more: Partial<KeySpec> = {}): KeySpec => ({ id, label, labelIsLatex: latex, ariaLabel: aria, action, variant, ...more });
const ins = (latex: string): KeyAction => ({ type: 'insert', latex });
const d = (n: string, p = ''): KeySpec => k(`d${n}${p}`, n, ins(n), 'digit', n, false);
const fn = (name: string, aria: string): KeySpec => k(name, `\\${name}\\square`, ins(`\\${name}\\left(#0\\right)`), 'structure', aria);
const both = (p: string) => ({
  frac: k(`frac${p}`, '\\frac{\\square}{\\square}', ins('\\frac{#@}{#?}'), 'structure', 'Bruch'),
  lp: k(`lp${p}`, '(', ins('\\left(#0\\right)'), 'operator', 'Klammer auf', false),
  rp: k(`rp${p}`, ')', { type: 'command', command: 'moveToNextChar' }, 'operator', 'Klammer schließen', false),
  mul: k(`mul${p}`, '\\cdot', ins('\\cdot'), 'operator', 'mal'),
  minus: k(`minus${p}`, '-', ins('-'), 'operator', 'minus'),
  plus: k(`plus${p}`, '+', ins('+'), 'operator', 'plus'),
  pow: k(`pow${p}`, '\\square^{\\square}', ins('#@^{#?}'), 'structure', 'Potenz', true, { longPress: { action: ins('#@^{2}'), label: 'x²' } }),
  sqrt: k(`sqrt${p}`, '\\sqrt{\\square}', ins('\\sqrt{#0}'), 'structure', 'Wurzel', true, { longPress: { action: ins('\\sqrt[#?]{#0}'), label: 'ⁿ√' } }),
  dec: k(`dec${p}`, ',', ins('{,}'), 'digit', 'Dezimalkomma', false),
});
const [a, b] = [both(''), both('2')];
const abs = k('abs', '|\\square|', ins('\\left|#0\\right|'), 'structure', 'Betrag');

export const MX_KEYPAD: KeypadSpec = {
  defaultPageId: 'num',
  pages: [
    { id: 'num', label: '123', rows: [
      [d('7'), d('8'), d('9'), a.frac, a.lp, a.rp],
      [d('4'), d('5'), d('6'), a.mul, a.pow, a.sqrt],
      [d('1'), d('2'), d('3'), a.minus, a.plus, abs],
      [d('0'), a.dec, k('k', 'k', ins('k'), 'variable', 'k'), k('lam', '\\lambda', ins('\\lambda'), 'variable', 'Lambda'), k('approx', '\\approx', ins('\\approx '), 'operator', 'ungefähr gleich'), k('eq', '=', ins('='), 'operator', 'gleich')],
    ] },
    { id: 'trig', label: 'sin', rows: [
      [fn('sin', 'Sinus'), fn('cos', 'Kosinus'), fn('tan', 'Tangens'), b.frac, b.lp, b.rp],
      [fn('arcsin', 'Arkussinus'), fn('arccos', 'Arkuskosinus'), fn('arctan', 'Arkustangens'), b.mul, b.pow, b.sqrt],
      [d('1', 'b'), d('2', 'b'), d('3', 'b'), d('4', 'b'), d('5', 'b'), b.minus],
      [d('6', 'b'), d('7', 'b'), d('8', 'b'), d('9', 'b'), d('0', 'b'), k('deg', '°', ins('^{\\circ}'), 'operator', 'Grad', false)],
    ] },
  ],
};
