import { describe, expect, it } from 'vitest';
import { KEYPAD_COLUMNS, KEYPAD_ROWS, validateKeypad, type KeySlot, type KeypadSpec } from './keypad';

const empty: KeySlot = { slot: 'empty' };
const row = (n: number): KeySlot[] => Array.from({ length: n }, () => empty);

describe('validateKeypad', () => {
  it('akzeptiert ein vollständiges 4×6-Raster', () => {
    const spec: KeypadSpec = {
      defaultPageId: 'a',
      pages: [{ id: 'a', label: 'A', rows: Array.from({ length: KEYPAD_ROWS }, () => row(KEYPAD_COLUMNS)) }],
    };
    expect(validateKeypad(spec)).toEqual([]);
  });

  it('meldet falsche Zeilenbreite unter Berücksichtigung von span', () => {
    const wide: KeySlot = {
      id: 'ok',
      label: 'OK',
      labelIsLatex: false,
      ariaLabel: 'Zeile übernehmen',
      action: { type: 'app', action: 'submit-line' },
      variant: 'accent',
      span: 2,
    };
    const spec: KeypadSpec = {
      defaultPageId: 'a',
      pages: [{ id: 'a', label: 'A', rows: [[...row(5), wide], row(6), row(6), row(6)] }],
    };
    expect(validateKeypad(spec)).toEqual(['Seite "a", Zeile 0: Breite 7 statt 6']);
  });

  it('meldet fehlende Default-Seite', () => {
    expect(validateKeypad({ defaultPageId: 'x', pages: [] })).toContain('defaultPageId "x" existiert nicht');
  });
});
