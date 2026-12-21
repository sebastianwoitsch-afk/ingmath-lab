import { describe, expect, it } from 'vitest';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { registry, lookupTargetForm } from '../registry';
import { shortcutOffer } from './shortcut';

const gen = (id: string) => registry.generator(id as never)!;
const ISOLATED = [{ id: 'isolated-variable' as const }];

describe('Es geht kürzer', () => {
  const pqLines = ['x=\\frac{5}{2}\\pm\\sqrt{\\frac{25}{4}-6}', 'x=\\frac{5}{2}\\pm\\sqrt{\\frac{1}{4}}', 'x=\\frac{5}{2}\\pm\\frac{1}{2}', 'x=3\\lor x=2'];

  it('bietet Vieta an, wenn die pq-Formel deutlich länger war', () => {
    const o = shortcutOffer(gen('eq.pq'), parseLatex('x^2-5x+6=0'), ISOLATED, pqLines, lookupTargetForm);
    expect(o).toBeDefined();
    expect(o!.label).toContain('Vieta');
    expect(o!.refCount).toBeLessThan(o!.userCount);
    expect(o!.lines.at(-1)!.latex).toBe('x=2\\lor x=3');
    expect(registry.law(o!.lawId)?.code).toBe('V');
  });

  it('schweigt bei kurzem Weg', () => {
    expect(shortcutOffer(gen('eq.pq'), parseLatex('x^2-5x+6=0'), ISOLATED, ['(x-2)(x-3)=0', 'x=2\\lor x=3'], lookupTargetForm)).toBeUndefined();
  });

  it('schweigt, wenn der lange Weg nicht die Formel war', () => {
    const long = ['x^2-5x=-6', 'x^2-5x+6=0', '(x-2)(x-3)=0', 'x-2=0\\lor x-3=0', 'x=2\\lor x=3'];
    expect(shortcutOffer(gen('eq.pq'), parseLatex('x^2-5x+6=0'), ISOLATED, long, lookupTargetForm)).toBeUndefined();
  });

  it('schweigt, wenn die Abkürzung nicht zum Ziel führt (irrationale Lösungen)', () => {
    expect(shortcutOffer(gen('eq.pq'), parseLatex('x^2-4x+1=0'), ISOLATED, pqLines, lookupTargetForm)).toBeUndefined();
  });
});
