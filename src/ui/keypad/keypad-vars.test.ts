import { describe, expect, it } from 'vitest';
import { FR_KEYPAD } from '@modules/fractions-terms/keypad';
import { EQ_KEYPAD } from '@modules/equations/keypad';
import { varLatex, withVariablePage } from './Keypad';

const insertsOf = (spec: ReturnType<typeof withVariablePage>, id: string) =>
  spec.pages.find((p) => p.id === id)?.rows.flat().flatMap((s) => ('action' in s && s.action.type === 'insert' ? [s.action.latex] : [])) ?? [];

describe('Keypad: jede Variable der Aufgabe ist erreichbar', () => {
  it('B3 (a, b, c, d) auf dem Bruch-Keypad bekommt eine Seite „Var“ mit c und d', () => {
    const spec = withVariablePage(FR_KEYPAD, ['a', 'b', 'c', 'd']);
    expect(spec.pages.map((p) => p.id)).toContain('__vars');
    expect(insertsOf(spec, '__vars')).toEqual(expect.arrayContaining(['a', 'b', 'c', 'd']));
    expect(spec.pages.find((p) => p.id === '__vars')!.rows.every((r) => r.length === 6)).toBe(true);
  });

  it('keine Extraseite, wenn schon alles erreichbar ist', () => {
    expect(withVariablePage(FR_KEYPAD, ['x']).pages).toHaveLength(FR_KEYPAD.pages.length);
    expect(withVariablePage(EQ_KEYPAD, ['F', 'l', 'sigma']).pages).toHaveLength(EQ_KEYPAD.pages.length);
  });

  it('Variablen nur auf einer Nebenseite zählen nicht: f, g, h auf dem Gleichungs-Keypad', () => {
    expect(insertsOf(withVariablePage(EQ_KEYPAD, ['f', 'g', 'h']), '__vars')).toEqual(['f', 'g', 'h']);
  });

  it('griechische Namen werden als LaTeX eingefügt', () => {
    expect(varLatex('sigma')).toBe('\\sigma');
    expect(varLatex('F_1')).toBe('F_1');
  });
});
