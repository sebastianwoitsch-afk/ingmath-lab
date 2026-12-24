/** Rechnerwege (fx-87DE X) je Aufgabentyp: Zahlensysteme (MENU 2 Basis-N). */
import type { CalculatorKind } from '@core/plugin/types';

export const NS_CALCULATOR: Readonly<Record<string, CalculatorKind>> = {
  'ns.place-value': 'value',
  'ns.bin-to-dec': 'base-n',
  'ns.dec-to-bin': 'base-n',
  'ns.hex': 'base-n',
  'ns.octal': 'base-n',
  'ns.groups': 'base-n',
  'ns.twos-complement': 'none',
  'ns.binary-add': 'base-n',
  'ns.binary-carry-table': 'base-n',
  'ns.binary-fraction': 'value',
  'ns.binary-doubling': 'value',
  'ns.binary-fraction-choice': 'value',
};
