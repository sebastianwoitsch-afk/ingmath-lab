/**
 * Keypad Stochastik: Zahlenseite mit Bruch, Potenz, ≈, %, ! und \binom;
 * Ereignisseite mit P( ), Bedingungsstrich, ∩, ∪, Gegenereignis und Ereignisnamen;
 * Seite „Φ“ für Normalverteilung, Tests und Exponentialverteilung.
 */
import type { KeyAction, KeySpec, KeypadSpec, KeyVariant } from '@core/plugin/keypad';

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
const v = (name: string): KeySpec => k(`v-${name}`, name, ins(name), 'variable', `Ereignis ${name}`);

const frac = k('frac', '\\frac{\\square}{\\square}', ins('\\frac{#@}{#?}'), 'structure', 'Bruch');
const lp = k('lp', '(', ins('\\left(#0\\right)'), 'operator', 'Klammer', false);
const rp = k('rp', ')', { type: 'command', command: 'moveToNextChar' }, 'operator', 'Klammer schließen', false);
const eq = k('eq', '=', ins('='), 'operator', 'gleich');
const approx = k('approx', '\\approx', ins('\\approx '), 'operator', 'ungefähr gleich');
const prob = k('P', 'P(\\square)', ins('P\\left(#0\\right)'), 'structure', 'Wahrscheinlichkeit von');

export const ST_KEYPAD: KeypadSpec = {
  defaultPageId: 'num',
  pages: [
    {
      id: 'num',
      label: '123',
      rows: [
        [d('7'), d('8'), d('9'), frac, lp, rp],
        [d('4'), d('5'), d('6'), k('mul', '\\cdot', ins('\\cdot'), 'operator', 'mal'), eq, k('pow', '\\square^{\\square}', ins('#@^{#?}'), 'structure', 'Potenz')],
        [d('1'), d('2'), d('3'), k('minus', '-', ins('-'), 'operator', 'minus'), k('plus', '+', ins('+'), 'operator', 'plus'), approx],
        [d('0'), k('comma', '{,}', ins('{,}'), 'digit', 'Dezimalkomma'), k('pct', '\\%', ins('\\%'), 'operator', 'Prozent'), k('fact', '\\square!', ins('#@!'), 'structure', 'Fakultät'), k('binom', '\\binom{\\square}{\\square}', ins('\\binom{#@}{#?}'), 'structure', 'n über k'), prob],
      ],
    },
    {
      id: 'events',
      label: 'P(A)',
      rows: [
        [prob, k('mid', '\\mid', ins('\\mid '), 'operator', 'unter der Bedingung'), k('cap', '\\cap', ins('\\cap '), 'operator', 'und (Schnitt)'), k('cup', '\\cup', ins('\\cup '), 'operator', 'oder (Vereinigung)'), k('bar', '\\overline{\\square}', ins('\\overline{#0}'), 'structure', 'Gegenereignis'), k('Omega', '\\Omega', ins('\\Omega'), 'variable', 'Ergebnisraum')],
        [v('A'), v('B'), v('E'), v('C'), v('K'), v('D')],
        [k('N', 'N', ins('N'), 'variable', 'N'), v('M'), k('RS', 'R_S', ins('R_S'), 'variable', 'Systemzuverlässigkeit'), k('R1', 'R_1', ins('R_1'), 'variable', 'R 1'), k('R2', 'R_2', ins('R_2'), 'variable', 'R 2'), k('sub', '\\square_{\\square}', ins('#@_{#?}'), 'structure', 'Index')],
        [eq, approx, frac, rp, k('minus2', '-', ins('-'), 'operator', 'minus'), k('one', '1', ins('1'), 'digit', '1', false)],
      ],
    },
      {
      id: 'rv',
      label: 'X',
      rows: [
        [
          k('Peq', 'P(X=\\square)', ins('P\\left(X=#0\\right)'), 'structure', 'P von X gleich'),
          k('Ple', 'P(X\\le\\square)', ins('P\\left(X\\le #0\\right)'), 'structure', 'P von X höchstens'),
          k('Pge', 'P(X\\ge\\square)', ins('P\\left(X\\ge #0\\right)'), 'structure', 'P von X mindestens'),
          k('Plt', 'P(X<\\square)', ins('P\\left(X<#0\\right)'), 'structure', 'P von X kleiner'),
          k('Pgt', 'P(X>\\square)', ins('P\\left(X>#0\\right)'), 'structure', 'P von X größer'),
          k('X', 'X', ins('X'), 'variable', 'Zufallsgröße X'),
        ],
        [
          k('EX', 'E(X)', ins('E\\left(X\\right)'), 'variable', 'Erwartungswert'),
          k('VX', 'V(X)', ins('V\\left(X\\right)'), 'variable', 'Varianz'),
          k('sigma', '\\sigma', ins('\\sigma'), 'variable', 'sigma'),
          k('mu', '\\mu', ins('\\mu'), 'variable', 'mü'),
          k('sqrt', '\\sqrt{\\square}', ins('\\sqrt{#0}'), 'structure', 'Wurzel', true, { longPress: { action: ins('\\sqrt[#?]{#0}'), label: 'ⁿ√' } }),
          k('exp', 'e^{\\square}', ins('e^{#?}'), 'structure', 'e hoch'),
        ],
        [
          k('le', '\\le', ins('\\le '), 'operator', 'kleiner gleich'),
          k('ge', '\\ge', ins('\\ge '), 'operator', 'größer gleich'),
          k('lt', '<', ins('<'), 'operator', 'kleiner'),
          k('gt', '>', ins('>'), 'operator', 'größer'),
          eq,
          approx,
        ],
        [frac, k('pow2', '\\square^{\\square}', ins('#@^{#?}'), 'structure', 'Potenz'), lp, rp, k('minus3', '-', ins('-'), 'operator', 'minus'), k('plus3', '+', ins('+'), 'operator', 'plus')],
      ],
    },
    {
      id: 'normal',
      label: 'Φ',
      rows: [
        [
          k('Phi', '\\Phi(\\square)', ins('\\Phi\\left(#0\\right)'), 'structure', 'Phi von'),
          k('mu4', '\\mu', ins('\\mu'), 'variable', 'mü'),
          k('sigma4', '\\sigma', ins('\\sigma'), 'variable', 'sigma'),
          k('z', 'z', ins('z'), 'variable', 'z'),
          frac,
          k('sqrt4', '\\sqrt{\\square}', ins('\\sqrt{#0}'), 'structure', 'Wurzel', true, { longPress: { action: ins('\\sqrt[#?]{#0}'), label: 'ⁿ√' } }),
        ],
        [
          k('H0', 'H_0', ins('H_0'), 'variable', 'H null'),
          k('H1', 'H_1', ins('H_1'), 'variable', 'H eins'),
          k('p', 'p', ins('p'), 'variable', 'p'),
          k('alpha', '\\alpha', ins('\\alpha'), 'variable', 'alpha'),
          k('beta', '\\beta', ins('\\beta'), 'variable', 'beta'),
          k('n', 'n', ins('n'), 'variable', 'n'),
        ],
        [
          k('le4', '\\le', ins('\\le '), 'operator', 'kleiner gleich'),
          k('ge4', '\\ge', ins('\\ge '), 'operator', 'größer gleich'),
          k('lt4', '<', ins('<'), 'operator', 'kleiner'),
          k('gt4', '>', ins('>'), 'operator', 'größer'),
          k('ne4', '\\ne', ins('\\ne '), 'operator', 'ungleich'),
          approx,
        ],
        [
          k('exp4', 'e^{\\square}', ins('e^{#?}'), 'structure', 'e hoch'),
          k('PT', 'P(T\\le\\square)', ins('P\\left(T\\le #0\\right)'), 'structure', 'P von T höchstens'),
          k('xW', 'x_W', ins('x_W'), 'variable', 'Wendestelle'),
          lp,
          rp,
          eq,
        ],
      ],
    },
  ],
};
