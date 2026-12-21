import { describe, expect, it } from 'vitest';
import { parseLatex } from './adapter/latex-parser';
import { visualFor } from './visual';

describe('Anschauung zu Gleichungen und Ungleichungen', () => {
  it('Gleichung: beide Seiten als Graphen, Lösungen als Schnittpunkte', () => {
    const v = visualFor(parseLatex('x^2-1=2x+2'), 'x');
    expect(v?.kind).toBe('graph');
    if (v?.kind !== 'graph') return;
    expect(v.plot.curves).toHaveLength(2);
    expect(v.plot.points?.map((p) => p.x).sort()).toEqual([-1, 3]);
  });

  it('Ungleichung: Lösungsmenge für den Zahlenstrahl', () => {
    const v = visualFor(parseLatex('2x-3<5'), 'x');
    expect(v?.kind).toBe('line');
    if (v?.kind !== 'line') return;
    expect(v.set).toHaveLength(1);
    expect(v.set[0]!.hi.value).toBe(4);
    expect(v.set[0]!.hi.closed).toBe(false);
  });

  it('mehrere Variablen: keine Anschauung', () => {
    expect(visualFor(parseLatex('x+y=3'), 'x')).toBeUndefined();
  });
});
