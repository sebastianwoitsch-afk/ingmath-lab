/** Keypad Zahlensysteme: Ziffern 0–9 und A–F, Basis-Indizes, Stellenwert-Rechnung. */
import type { KeyAction, KeySpec, KeypadSpec, KeyVariant } from '@core/plugin/keypad';

const k = (id: string, label: string, action: KeyAction, variant: KeyVariant, aria: string, latex = true): KeySpec => ({ id, label, labelIsLatex: latex, ariaLabel: aria, action, variant });
const ins = (latex: string): KeyAction => ({ type: 'insert', latex });
const d = (n: string): KeySpec => k(`d${n}`, n, ins(n), 'digit', n, false);
const hex = (c: string): KeySpec => k(`h${c}`, c, ins(c), 'digit', `Hexziffer ${c}`, false);
const sub = (b: string): KeySpec => k(`b${b}`, `\\square_{${b}}`, ins(`#@_{${b}}`), 'structure', `Basis ${b}`);

export const NS_KEYPAD: KeypadSpec = {
  defaultPageId: 'num',
  pages: [
    {
      id: 'num',
      label: '0–F',
      rows: [
        [d('7'), d('8'), d('9'), hex('A'), hex('B'), hex('C')],
        [d('4'), d('5'), d('6'), hex('D'), hex('E'), hex('F')],
        [d('1'), d('2'), d('3'), sub('2'), sub('8'), sub('16')],
        [d('0'), k('mul', '\\cdot', ins('\\cdot'), 'operator', 'mal'), k('plus', '+', ins('+'), 'operator', 'plus'), k('minus', '-', ins('-'), 'operator', 'minus'), k('pow', '\\square^{\\square}', ins('#@^{#?}'), 'structure', 'Potenz'), k('gap', '␣', ins('\\,'), 'operator', 'Gruppenabstand', false)],
      ],
    },
  ],
};
