/** Keypad Folgen und Reihen: Ziffern, Bruch, Potenz, n und Vorzeichen. */
import type { KeyAction, KeySpec, KeypadSpec, KeyVariant } from '@core/plugin/keypad';

const k = (id: string, label: string, action: KeyAction, variant: KeyVariant, aria: string, latex = true, more: Partial<KeySpec> = {}): KeySpec => ({ id, label, labelIsLatex: latex, ariaLabel: aria, action, variant, ...more });
const ins = (latex: string): KeyAction => ({ type: 'insert', latex });
const d = (n: string): KeySpec => k(`d${n}`, n, ins(n), 'digit', n, false);

export const SQ_KEYPAD: KeypadSpec = {
  defaultPageId: 'num',
  pages: [
    {
      id: 'num',
      label: '123',
      rows: [
        [d('7'), d('8'), d('9'), k('frac', '\\frac{\\square}{\\square}', ins('\\frac{#@}{#?}'), 'structure', 'Bruch'), k('lp', '(', ins('\\left(#0\\right)'), 'operator', 'Klammer auf', false), k('rp', ')', { type: 'command', command: 'moveToNextChar' }, 'operator', 'Klammer schließen', false)],
        [d('4'), d('5'), d('6'), k('mul', '\\cdot', ins('\\cdot'), 'operator', 'mal'), k('colon', ':', ins(':'), 'operator', 'geteilt', false), k('sq', '\\square^{2}', ins('#@^{2}'), 'structure', 'Quadrat')],
        [d('1'), d('2'), d('3'), k('minus', '-', ins('-'), 'operator', 'minus'), k('plus', '+', ins('+'), 'operator', 'plus'), k('pow', '\\square^{\\square}', ins('#@^{#?}'), 'structure', 'Potenz')],
        [d('0'), k('dec', ',', ins('{,}'), 'digit', 'Dezimalkomma', false), k('eq', '=', ins('='), 'operator', 'gleich'), k('n', 'n', ins('n'), 'variable', 'n'), k('x', 'x', ins('x'), 'variable', 'x'), k('sqrt', '\\sqrt{\\square}', ins('\\sqrt{#0}'), 'structure', 'Wurzel', true, { longPress: { action: ins('\\sqrt[#?]{#0}'), label: 'ⁿ√' } })],
      ],
    },
  ],
};
