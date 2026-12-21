import { describe, expect, it } from 'vitest';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { solvePath } from '@core/cas/rules/strategy';
import { toLatex } from '@core/math/latex';
import { EQ_STRATEGY } from '.';

const path = (s: string, rules: Parameters<typeof solvePath>[1]) => solvePath(parseLatex(s), rules).map((p) => toLatex(p.ast).replace(/\\left|\\right/g, ''));

describe('Referenzwege Modul 3', () => {
  it.each([
    ['linear', '3(x-2)+4=2x+5', 'x=7'],
    ['linear', '\\frac{x}{2}+\\frac{1}{3}=\\frac{5}{6}', 'x=1'],
    ['inequality', '-2x+1<7', 'x>-3'],
    ['pure', 'x^2=3x', 'x=0\\lor x=3'],
    ['pure', '2x^2-18=0', 'x=3\\lor x=-3'],
    ['completeSquare', 'x^2+6x+5=0', 'x=-1\\lor x=-5'],
    ['pq', '2x^2+8x+6=0', 'x=-3\\lor x=-1'],
    ['pq', 'x^2-4x+1=0', 'x=2-\\sqrt{3}\\lor x=2+\\sqrt{3}'],
    ['substitution', 'x^4-5x^2+4=0', 'x=1\\lor x=-1\\lor x=2\\lor x=-2'],
    ['radical', '\\sqrt{x+5}=x-1', 'x=-1\\lor x=4'],
    ['rational', '\\frac{2}{x-1}=\\frac{3}{x+1}', 'x=5'],
    ['absolute', '\\left|x-3\\right|=5', 'x=8\\lor x=-2'],
    ['absIneq', '\\left|x-3\\right|\\le 2', '1\\le x\\le 5'],
    ['absIneq', '\\left|x-3\\right|>2', 'x<1\\lor x>5'],
    ['quadIneq', 'x^2-x<6', '-2<x<3'],
    ['system', '2x+y=7\\land x-y=-1', 'y=3\\land x=2'],
  ] as const)('%s: %s', (strategy, start, end) => {
    const steps = path(start, EQ_STRATEGY[strategy] as never);
    expect(steps.at(-1)).toBe(end);
  });

  it('Formel nach l₂ umstellen', () => {
    const steps = path('F_1\\cdot l_1=F_2\\cdot l_2', EQ_STRATEGY.formula('l_2'));
    expect(steps.at(-1)).toBe('l_2=\\frac{F_1\\cdot l_1}{F_2}');
    expect(path('\\omega=\\sqrt{\\frac{c}{m}}', EQ_STRATEGY.formula('c')).at(-1)).toBe('c=\\omega^{2}m');
  });
});

describe('Umkehroperation beim Quadrat', () => {
  it('ohne Vorzeichenangabe: plus und minus (keine Lösung verloren)', () => {
    expect(path('x^2=9', EQ_STRATEGY.formula('x')).at(-1)).toMatch(/x=-3\\lor x=3|x=3\\lor x=-3/);
  });
  it('alle Größen positiv: nur die positive Wurzel', () => {
    expect(path('E=\\frac{m\\cdot v^2}{2}', EQ_STRATEGY.formula('v', true)).at(-1)).not.toContain('\\pm');
  });
});
