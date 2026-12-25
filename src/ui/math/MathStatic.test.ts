import { describe, expect, it } from 'vitest';
import { openIntervals, stackRelations } from './MathStatic';

describe('stackRelations', () => {
  it('setzt Gleichungsketten untereinander', () => {
    expect(stackRelations('(a+b)^3=a^3+3a^2b+3ab^2+b^3=x')).toBe('\\begin{aligned}&(a+b)^3\\\\&\\quad =a^3+3a^2b+3ab^2+b^3\\\\&\\quad =x\\end{aligned}');
  });
  it('lässt Relationen in Klammern in Ruhe', () => {
    expect(stackRelations('a+b')).toBe('a+b');
    expect(stackRelations('a=b')).toBe('\\begin{aligned}&a\\\\&\\quad =b\\end{aligned}');
    expect(stackRelations('\\frac{a=b}{c}')).toBe('\\frac{a=b}{c}');
    expect(stackRelations('\\left(x=1\\right)=y=z')).toBe('\\begin{aligned}&\\left(x=1\\right)\\\\&\\quad =y\\\\&\\quad =z\\end{aligned}');
  });
  it('bricht auch an ⇔', () => {
    expect(stackRelations('|x|=c\\iff x=c\\lor x=-c')).toBe('\\begin{aligned}&|x|=c\\\\&\\quad \\iff x=c\\\\&\\quad \\lor x=-c\\end{aligned}');
  });
});

describe('openIntervals', () => {
  it('setzt nach außen gedrehte Klammern als Klammern, nicht als Rechenzeichen', () => {
    expect(openIntervals('D=]-5;\\infty[')).toBe('D=\\mathopen{]}-5;\\infty\\mathclose{[}');
    expect(openIntervals('L=[-1;3[')).toBe('L=\\mathopen{[}-1;3\\mathclose{[}');
  });
  it('lässt alles andere in Ruhe', () => {
    for (const l of ['[1;2]', '\\left]-\\infty;2\\right[', '\\sqrt[3]{x};\\sqrt[3]{y}', '\\left[-\\frac{\\pi}{2};\\frac{\\pi}{2}\\right]', 'x^2']) expect(openIntervals(l)).toBe(l);
  });
});
