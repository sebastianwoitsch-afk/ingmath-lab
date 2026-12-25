import { describe, expect, it } from 'vitest';
import { fitLabel, labText } from './lab-text';

describe('Beschriftung der Labs', () => {
  it.each([
    ['Gleichgewicht für x = -2.25', 'Gleichgewicht für x = −2,25'],
    ['a^-3', 'a⁻³'],
    ['2^1.5 = ≈ 2.83', '2^(1,5) = ≈ 2,83'],
    ['7^5 = 16807   ⇔   log_7(16807) = 5', '7⁵ = 16807   ⇔   log₇(16807) = 5'],
    ['|f(x) − -1| < 2·δ', '|f(x) − (−1)| < 2·δ'],
    ['f(x) = x²-5  ·  Newton', 'f(x) = x²−5  ·  Newton'],
    ['Newton- und Bisektionsverfahren', 'Newton- und Bisektionsverfahren'],
    ['a^(5·2)', 'a^(5·2)'],
    ['P(-1,50 | -1,38)', 'P(−1,50 | −1,38)'],
    ['x-Kisten links', 'x-Kisten links'],
  ])('%s', (a, b) => expect(labText(a)).toBe(b));
});

describe('Beschriftung passt ins Bild', () => {
  it('kurz bleibt groß, etwas zu lang wird kleiner, sehr lang wird zwei Zeilen', () => {
    expect(fitLabel('a⁻³', 60)).toEqual({ lines: ['a⁻³'], size: 13 });
    expect(fitLabel('6 Faktoren 10 ergeben 1000000 – der Logarithmus zählt sie.', 354).lines).toHaveLength(1);
    const two = fitLabel('5 nach links · 4 nach unten · an der x-Achse gespiegelt · in y-Richtung ×2 · in x-Richtung gestaucht (×1/3)', 354);
    expect(two.lines).toEqual(['5 nach links · 4 nach unten · an der x-Achse gespiegelt', 'in y-Richtung ×2 · in x-Richtung gestaucht (×1/3)']);
    expect(two.size).toBeGreaterThan(11);
  });
});
