import { expect, it } from 'vitest';
import { stepJoin } from './LawCard';
it('stepJoin', () => {
  expect(stepJoin('1-P(X<3)')).toBe('=');
  expect(stepJoin('1-P\\left(X\\le 2\\right)')).toBe('=');
  expect(stepJoin('x=8\\lor x=-2')).toBe('\\Leftrightarrow\\;');
  expect(stepJoin('39\\le x\\le 41')).toBe('\\Leftrightarrow\\;');
  expect(stepJoin('\\frac{a}{b}\\cdot\\frac{d}{c}')).toBe('=');
});
