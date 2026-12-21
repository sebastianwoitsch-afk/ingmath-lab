import { describe, expect, it } from 'vitest';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { divisibilityHint, divisibilityHintIn, divisibleByRule } from './divisibility';

describe('Teilbarkeitsregeln TB1–TB7', () => {
  it('stimmen für 1 bis 100 000 mit der echten Division überein', () => {
    const ds = [2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 15, 18, 25] as const;
    for (let n = 1; n <= 100_000; n++) for (const d of ds) if (divisibleByRule(n, d) !== (n % d === 0)) throw new Error(`${n} durch ${d}`);
  });
});

describe('Kürz-Hinweis', () => {
  it.each([
    [234, 378, 9, 'TB4'],
    [75, 125, 25, 'TB2'],
    [60, 90, 10, 'TB1'],
    [121, 143, 11, 'TB6'],
    [84, 132, 4, 'TB2'],
    [102, 153, 3, 'TB3'],
    [130, 455, 5, 'TB1'],
    [58, 62, 2, 'TB1'],
    [72, 120, 8, 'TB2'],
    [114, 174, 6, 'TB5'],
  ])('%i/%i → durch %i (%s)', (a, b, d, code) => {
    const h = divisibilityHint(a, b)!;
    expect(h.divisor).toBe(d);
    expect(h.code).toBe(code);
    expect(a % h.divisor).toBe(0);
    expect(b % h.divisor).toBe(0);
  });

  it('schweigt bei kleinen oder teilerfremden Brüchen', () => {
    expect(divisibilityHint(12, 18)).toBeUndefined();
    expect(divisibilityHint(101, 103)).toBeUndefined();
  });

  it('meldet einen Teiler ohne Schnelltest über die Primfaktoren', () => {
    expect(divisibilityHint(91, 133)?.code).toBe('TB7');
  });

  it('findet den Bruch im Term', () => {
    expect(divisibilityHintIn(parseLatex('\\frac{234}{378}+x'))?.divisor).toBe(9);
  });
});
