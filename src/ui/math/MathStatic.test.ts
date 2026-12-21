import { describe, expect, it } from 'vitest';
import { stackRelations } from './MathStatic';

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
