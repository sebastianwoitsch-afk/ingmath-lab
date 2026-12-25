/** Kontext-Keypad für Brüche & Terme: Bruch, Geteilt, Klammern und Quadrate griffbereit. */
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
const colon = k('div', ':', ins(':'), 'operator', 'geteilt', false);
const minus = k('minus', '-', ins('-'), 'operator', 'minus');
const plus = k('plus', '+', ins('+'), 'operator', 'plus');
const sq = k('sq', '\\square^{2}', ins('#@^{2}'), 'structure', 'Quadrat', true, { longPress: { action: ins('#@^{3}'), label: 'x³' } });
const power = k('pow', '\\square^{\\square}', ins('#@^{#?}'), 'structure', 'Potenz');

export const FR_KEYPAD: KeypadSpec = {
  defaultPageId: 'num',
  pages: [
    {
      id: 'num',
      label: '123',
      rows: [
        [d('7'), d('8'), d('9'), frac, lp, rp],
        [d('4'), d('5'), d('6'), times, colon, sq],
        [d('1'), d('2'), d('3'), minus, plus, power],
        [k('d0', '0', ins('0'), 'digit', '0', false, { longPress: { action: ins('{,}'), label: '0,' } }), v(0), v(1), k('pm', '\\pm', ins('\\pm '), 'operator', 'plus-minus'), k('xsq', 'x^2', ins('x^{2}'), 'variable', 'x Quadrat'), k('bin', '\\left(\\square\\right)^2', ins('\\left(#0\\right)^{2}'), 'structure', 'Klammer hoch zwei')],
      ],
    },
    {
      id: 'struct',
      label: 'a b',
      rows: [
        [k('va', 'a', ins('a'), 'variable', 'a'), k('vb', 'b', ins('b'), 'variable', 'b'), k('vx', 'x', ins('x'), 'variable', 'x'), k('vy', 'y', ins('y'), 'variable', 'y'), frac, sq],
        [k('dfrac', '\\frac{\\frac{\\square}{\\square}}{\\square}', ins('\\frac{\\frac{#0}{#?}}{#?}'), 'structure', 'Doppelbruch'), k('cube', '\\square^{3}', ins('#@^{3}'), 'structure', 'hoch drei'), k('inv', '\\square^{-1}', ins('#@^{-1}'), 'structure', 'Kehrwert'), k('abs', '|\\square|', ins('\\left|#0\\right|'), 'structure', 'Betrag'), lp, rp],
        [k('dot', ',', ins('{,}'), 'digit', 'Dezimalkomma', false), k('eq', '=', ins('='), 'operator', 'gleich'), k('neq', '\\ne', ins('\\ne'), 'operator', 'ungleich'), k('lt', '<', ins('<'), 'operator', 'kleiner'), k('gt', '>', ins('>'), 'operator', 'größer'), colon],
        [d('0'), d('1'), d('2'), times, minus, plus],
      ],
    },
  ],
};
