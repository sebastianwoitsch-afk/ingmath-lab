import { expect, it } from 'vitest';
import { parseLatex } from '../cas/adapter/latex-parser';
import { compareComplex, evalComplex, polyRoots, showComplex, cx } from './complex';
const c = (a: string, b: string) => compareComplex(parseLatex(a), parseLatex(b)).relation;
const v = (s: string) => showComplex(evalComplex(parseLatex(s))!);
it('rechnet mit i', () => {
  expect(v('(2+3i)(1-i)')).toBe('5 + i');
  expect(v('\\frac{4+2i}{1+i}')).toBe('3 − i');
  expect(v('(1+i)^8')).toBe('16');
  expect(v('2e^{i\\frac{\\pi}{3}}')).toBe('1 + 1,73i');
  expect(v('2e^{\\frac{i\\pi}{3}}')).toBe('1 + 1,73i');
  expect(v('\\sqrt{-9}')).toBe('3i');
  expect(v('|3+4i|')).toBe('5');
  expect(v('i^{23}')).toBe('−i');
});
it('vergleicht Terme und Gleichungen', () => {
  expect(c('(2+3i)(1-i)', '2-2i+3i-3i^2')).toBe('equivalent');
  expect(c('(2+3i)(1-i)', '-1+i')).toBe('not-equivalent');
  for (const l of ['(z+2)^2=-9', 'z=-2\\pm\\sqrt{-9}', 'z=-2\\pm3i', 'z=-2+3i\\lor z=-2-3i', 'z+2=\\pm 3i', '2z^2+8z+26=0']) expect(c('z^2+4z+13=0', l), l).toBe('equivalent');
  expect(c('z^2+4z+13=0', 'z=-2+3i')).toBe('lost-solutions');
  expect(c('z^2+4z+13=0', 'z=-2\\pm3')).toBe('not-equivalent');
  expect(c('z^2+4z+4=0', 'z=-2')).toBe('equivalent');
  expect(c('z^3=8', 'z=2')).toBe('lost-solutions');
  expect(c('z=2', 'z^2=4')).toBe('implied');
});
it('Durand-Kerner', () => { expect(polyRoots([cx(-8), cx(0), cx(0), cx(1)]).every((z) => Math.abs(Math.hypot(z.re, z.im) - 2) < 1e-9)).toBe(true); });
