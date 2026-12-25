/** Kontext-Keypad des Potenzmoduls: 3 Seiten à 4 × 6 (Zahlen, Strukturen, Logarithmen), Casio-inspiriert. */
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
const power = k('pow', '\\square^{\\square}', ins('#@^{#?}'), 'structure', 'Potenz', true, { longPress: { action: ins('#@^{2}'), label: 'x²' } });
const sq = k('sqrt', '\\sqrt{\\square}', ins('\\sqrt{#0}'), 'structure', 'Quadratwurzel', true, { longPress: { action: ins('\\sqrt[#?]{#0}'), label: 'ⁿ√' } });
const nroot = k('nroot', '\\sqrt[\\square]{\\square}', ins('\\sqrt[#?]{#0}'), 'structure', 'n-te Wurzel');
const lp = k('lp', '(', ins('\\left(#0\\right)'), 'operator', 'Klammer', false);
const rp = k('rp', ')', { type: 'command', command: 'moveToNextChar' }, 'operator', 'Klammer schließen', false);
const times = k('mul', '\\times', ins('\\cdot'), 'operator', 'mal');
const minus = k('minus', '-', ins('-'), 'operator', 'minus');
const plus = k('plus', '+', ins('+'), 'operator', 'plus');
const LOGB = k('logb', '\\log_{\\square}\\square', ins('\\log_{#?}\\left(#0\\right)'), 'structure', 'Logarithmus zur Basis');
const LN = k('ln', '\\ln\\square', ins('\\ln\\left(#0\\right)'), 'structure', 'natürlicher Logarithmus');
const LG = k('lg', '\\lg\\square', ins('\\lg\\left(#0\\right)'), 'structure', 'Zehnerlogarithmus');
const EXP = k('exp', 'e^{\\square}', ins('e^{#?}'), 'structure', 'e hoch');

export const PR_KEYPAD: KeypadSpec = {
  defaultPageId: 'num',
  pages: [
    {
      id: 'num',
      label: '123',
      rows: [
        [d('7'), d('8'), d('9'), frac, lp, rp],
        [d('4'), d('5'), d('6'), times, power, sq],
        [d('1'), d('2'), d('3'), minus, plus, nroot],
        [k('d0', '0', ins('0'), 'digit', '0', false, { longPress: { action: ins('{,}'), label: '0,' } }), v(0), v(1), k('pm', '\\pm', ins('\\pm '), 'operator', 'plus-minus'), k('inv', '\\square^{-1}', ins('#@^{-1}'), 'structure', 'hoch minus eins'), k('ratexp', '\\square^{\\frac{\\square}{\\square}}', ins('#@^{\\frac{#?}{#?}}'), 'structure', 'Bruch-Exponent')],
      ],
    },
    {
      id: 'struct',
      label: 'a b',
      rows: [
        [k('va', 'a', ins('a'), 'variable', 'a'), k('vb', 'b', ins('b'), 'variable', 'b'), k('vx', 'x', ins('x'), 'variable', 'x'), k('vy', 'y', ins('y'), 'variable', 'y'), frac, power],
        [k('sq2', '\\square^{2}', ins('#@^{2}'), 'structure', 'Quadrat'), k('sq3', '\\square^{3}', ins('#@^{3}'), 'structure', 'hoch drei'), k('negexp', '\\square^{-\\square}', ins('#@^{-#?}'), 'structure', 'negativer Exponent'), k('cbrt', '\\sqrt[3]{\\square}', ins('\\sqrt[3]{#0}'), 'structure', 'Kubikwurzel'), sq, nroot],
        [k('dot', ',', ins('{,}'), 'digit', 'Dezimalkomma', false), k('pi', '\\pi', ins('\\pi'), 'variable', 'Pi'), k('e', 'e', ins('e'), 'variable', 'Eulersche Zahl'), k('abs', '|\\square|', ins('\\left|#0\\right|'), 'structure', 'Betrag'), lp, rp],
        [k('eq', '=', ins('='), 'operator', 'gleich'), k('lt', '<', ins('<'), 'operator', 'kleiner'), k('gt', '>', ins('>'), 'operator', 'größer'), times, minus, plus],
      ],
    },
    {
      id: 'log',
      label: 'log',
      rows: [
        [LOGB, LN, LG, EXP, k('e2', 'e', ins('e'), 'variable', 'Eulersche Zahl'), power],
        [k('lx', 'x', ins('x'), 'variable', 'x'), k('la', 'a', ins('a'), 'variable', 'a'), k('lb', 'b', ins('b'), 'variable', 'b'), frac, lp, rp],
        [d('1'), d('2'), d('3'), k('leq', '=', ins('='), 'operator', 'gleich'), plus, minus],
        [d('0'), k('d10', '10', ins('10'), 'digit', 'zehn', false), d('5'), times, sq, k('ldot', ',', ins('{,}'), 'digit', 'Dezimalkomma', false)],
      ],
    },
  ],
};
