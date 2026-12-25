/** Keypad für Funktionen: Seite f(x) mit Funktionsnamen, Umkehrfunktion, Mengen und Grundfunktionen. */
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
const sq = k('sq', '\\square^{2}', ins('#@^{2}'), 'structure', 'Quadrat', true, { longPress: { action: ins('#@^{3}'), label: 'x³' } });
const root = k('sqrt', '\\sqrt{\\square}', ins('\\sqrt{#0}'), 'structure', 'Wurzel', true, { longPress: { action: ins('\\sqrt[#?]{#0}'), label: 'ⁿ√' } });
const pm = k('pm', '\\pm', ins('\\pm '), 'operator', 'plus-minus');

export const FN_KEYPAD: KeypadSpec = {
  defaultPageId: 'num',
  pages: [
    {
      id: 'num',
      label: '123',
      rows: [
        [d('7'), d('8'), d('9'), frac, lp, rp],
        [d('4'), d('5'), d('6'), times, eq, sq],
        [d('1'), d('2'), d('3'), minus, plus, root],
        [d('0'), v(0), v(1), pm, k('dec', ',', ins('{,}'), 'digit', 'Dezimalkomma', false), k('pow', '\\square^{\\square}', ins('#@^{#?}'), 'structure', 'Potenz')],
      ],
    },
    {
      // Bedingungen wie 2x − 8 > 0: Vergleichszeichen und Ziffern auf einer Seite
      id: 'cmp',
      label: '< >',
      rows: [
        [v(0), k('lt', '<', ins('<'), 'operator', 'kleiner'), k('gt', '>', ins('>'), 'operator', 'größer'), k('le2', '\\le', ins('\\le '), 'operator', 'kleiner gleich'), k('ge2', '\\ge', ins('\\ge '), 'operator', 'größer gleich'), eq],
        [d('7'), d('8'), d('9'), k('or', '\\lor', ins('\\lor '), 'operator', 'oder'), k('and', '\\land', ins('\\land '), 'operator', 'und'), k('ne2', '\\neq', ins('\\neq '), 'operator', 'ungleich')],
        [d('4'), d('5'), d('6'), minus, plus, frac],
        [d('1'), d('2'), d('3'), d('0'), k('dec2', ',', ins('{,}'), 'digit', 'Dezimalkomma', false), root],
      ],
    },
    {
      id: 'fx',
      label: 'f(x)',
      rows: [
        [k('f', 'f(\\square)', ins('f\\left(#0\\right)'), 'structure', 'f von'), k('g', 'g(\\square)', ins('g\\left(#0\\right)'), 'structure', 'g von'), k('finv', 'f^{-1}(\\square)', ins('f^{-1}\\left(#0\\right)'), 'structure', 'f hoch minus eins von, Umkehrfunktion'), k('y', 'y', ins('y'), 'variable', 'y'), k('x', 'x', ins('x'), 'variable', 'x'), eq],
        [k('abs', '|\\square|', ins('\\left|#0\\right|'), 'structure', 'Betrag'), k('exp', 'e^{\\square}', ins('e^{#?}'), 'structure', 'e hoch'), k('ln', '\\ln\\square', ins('\\ln\\left(#0\\right)'), 'structure', 'natürlicher Logarithmus', true, { longPress: { action: ins('\\log_{#?}\\left(#0\\right)'), label: 'log' } }), k('cbrt', '\\sqrt[3]{\\square}', ins('\\sqrt[3]{#0}'), 'structure', 'dritte Wurzel'), lp, rp],
        [k('D', 'D=', ins('D='), 'variable', 'Definitionsmenge'), k('W', 'W=', ins('W='), 'variable', 'Wertemenge'), k('R', '\\mathbb{R}', ins('\\mathbb{R}'), 'variable', 'reelle Zahlen'), k('inf', '\\infty', ins('\\infty'), 'variable', 'unendlich'), k('ivo', ']\\square;\\square[', ins(']#0;#?['), 'structure', 'offenes Intervall'), k('ivc', '[\\square;\\square]', ins('[#0;#?]'), 'structure', 'geschlossenes Intervall')],
        [k('le', '\\le', ins('\\le '), 'operator', 'kleiner gleich'), k('ge', '\\ge', ins('\\ge '), 'operator', 'größer gleich'), k('ne', '\\neq', ins('\\neq '), 'operator', 'ungleich'), k('setminus', '\\setminus', ins('\\setminus '), 'operator', 'ohne'), k('set', '\\{\\square\\}', ins('\\left\\{#0\\right\\}'), 'structure', 'Menge'), k('semi', ';', ins(';'), 'operator', 'Semikolon', false)],
      ],
    },
    {
      id: 'trig',
      label: 'sin',
      rows: [
        [k('sin', '\\sin\\square', ins('\\sin\\left(#0\\right)'), 'structure', 'Sinus'), k('cos', '\\cos\\square', ins('\\cos\\left(#0\\right)'), 'structure', 'Kosinus'), k('tan', '\\tan\\square', ins('\\tan\\left(#0\\right)'), 'structure', 'Tangens'), k('pi', '\\pi', ins('\\pi'), 'variable', 'pi'), k('deg', '\\square^{\\circ}', ins('#@^{\\circ}'), 'structure', 'Grad'), frac],
        [k('arcsin', '\\arcsin\\square', ins('\\arcsin\\left(#0\\right)'), 'structure', 'Arkussinus'), k('arccos', '\\arccos\\square', ins('\\arccos\\left(#0\\right)'), 'structure', 'Arkuskosinus'), k('arctan', '\\arctan\\square', ins('\\arctan\\left(#0\\right)'), 'structure', 'Arkustangens'), root, lp, rp],
        [k('sinh', '\\sinh\\square', ins('\\sinh\\left(#0\\right)'), 'structure', 'Sinus hyperbolicus'), k('cosh', '\\cosh\\square', ins('\\cosh\\left(#0\\right)'), 'structure', 'Kosinus hyperbolicus'), k('tanh', '\\tanh\\square', ins('\\tanh\\left(#0\\right)'), 'structure', 'Tangens hyperbolicus'), times, minus, plus],
        [d('0'), d('1'), d('2'), d('3'), v(0), eq],
      ],
    },
  ],
};
