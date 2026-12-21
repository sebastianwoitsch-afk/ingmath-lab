import { describe, expect, it } from 'vitest';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import type { DomainSpec } from '@core/math/types';
import { probe, probeQuota } from './probe';

const X: DomainSpec = { variables: [{ name: 'x', set: 'R', role: 'unknown' }] };
const P = (o: string, c: string, d: DomainSpec = X) => probe(parseLatex(o), parseLatex(c), d);

describe('Probe', () => {
  it('setzt Kandidaten exakt in die Ausgangsgleichung ein', () => {
    const r = P('2x+3=11', 'x=4');
    expect(r.kind).toBe('solutions');
    if (r.kind !== 'solutions') return;
    expect(r.rows).toHaveLength(1);
    expect(r.rows[0]!.holds).toBe(true);
    expect(r.rows[0]!.left?.latex).toBe('11');
  });

  it('erkennt eine Scheinlösung nach dem Quadrieren und bietet die bereinigte Zeile an', () => {
    const r = P('\\sqrt{x+2}=x', 'x=2\\lor x=-1');
    if (r.kind !== 'solutions') throw new Error(r.kind);
    expect(r.rows.map((x) => x.holds)).toEqual([true, false]);
    expect(r.remaining).toBeDefined();
  });

  it('meldet Kandidaten außerhalb von D', () => {
    const r = P('\\frac{1}{x-1}=\\frac{x}{x-1}', 'x=1');
    if (r.kind !== 'solutions') throw new Error(r.kind);
    expect(r.rows[0]!.outsideDomain).toBe(true);
    expect(r.rows[0]!.holds).toBe(false);
  });

  it('rechnet irrationale Kandidaten mit Näherung', () => {
    const r = P('x^2=2', 'x=\\sqrt{2}\\lor x=-\\sqrt{2}');
    if (r.kind !== 'solutions') throw new Error(r.kind);
    expect(r.rows.every((x) => x.holds)).toBe(true);
  });

  it('prüft eine noch nicht gelöste Gleichung über ihre Lösungen', () => {
    const r = P('x^2-5x+6=0', '(x-2)(x-3)=0');
    if (r.kind !== 'solutions') throw new Error(r.kind);
    expect(r.rows.map((x) => x.candidate)).toEqual(['2', '3']);
    expect(r.rows.every((x) => x.holds)).toBe(true);
  });

  it('vergleicht Terme an zwei Testwerten und meidet Polstellen', () => {
    const ok = P('\\frac{x^2-4}{x-2}', 'x+2', { variables: [{ name: 'x', set: 'R', role: 'unknown', excluded: [{ num: 2, den: 1 }] }] });
    if (ok.kind !== 'terms') throw new Error(ok.kind);
    expect(ok.rows).toHaveLength(2);
    expect(ok.rows.every((r) => r.equal)).toBe(true);
    expect(ok.rows.some((r) => r.at === 'x=2')).toBe(false);
    const bad = P('(x+1)^2', 'x^2+1');
    if (bad.kind !== 'terms') throw new Error(bad.kind);
    expect(bad.rows.some((r) => !r.equal)).toBe(true);
  });

  it('vergleicht Zahlterme einmal', () => {
    const r = P('35^2', '1225');
    if (r.kind !== 'terms') throw new Error(r.kind);
    expect(r.rows).toHaveLength(1);
    expect(r.rows[0]!.equal).toBe(true);
  });

  it('lehnt Sachaufgaben mit Werten ab', () => {
    expect(P('x=2', 'x=2', { variables: [], bindings: { a: { num: 1, den: 1 } } } as never).kind).toBe('unavailable');
  });
});

describe('Probe-Quote', () => {
  it('zählt nur gelöste Gleichungen und Proben vor der letzten Zeile', () => {
    const line = (at: number) => ({ at });
    const q = probeQuota([
      { moduleId: 'eq', probeEligible: true, outcome: 'solved', probeAt: 5, lines: [line(3), line(9)] },
      { moduleId: 'eq', probeEligible: true, outcome: 'solved', probeAt: 12, lines: [line(9)] },
      { moduleId: 'eq', probeEligible: true, outcome: 'failed', probeAt: 1, lines: [line(9)] },
      { moduleId: 'eq', probeEligible: true, outcome: 'solved-with-hints', lines: [line(9)] },
      { moduleId: 'fr', outcome: 'solved', lines: [line(9)] },
    ]);
    expect(q).toEqual([{ moduleId: 'eq', withProbe: 1, total: 3 }]);
  });
});

describe('Probe bei Funktionen', () => {
  const f = { param: 'x', body: parseLatex('2x+4') };
  const FD: DomainSpec = { variables: [{ name: 'x', set: 'R', role: 'unknown' }], functions: { f } };

  it('Nullstelle: f(x) = 0 wird mit dem Term von f geprüft', () => {
    const r = probe(parseLatex('f(x)=0'), parseLatex('x=-2'), FD);
    if (r.kind !== 'solutions') throw new Error(r.kind);
    expect(r.rows[0]!.holds).toBe(true);
  });

  it('Umkehrfunktion: f(g(t)) = t', () => {
    const D2: DomainSpec = { ...FD, params: { probe: 'inverse' } };
    const ok = probe(parseLatex('f(x)'), parseLatex('\\frac{x-4}{2}'), D2);
    if (ok.kind !== 'terms') throw new Error(ok.kind);
    expect(ok.inverse).toBe(true);
    expect(ok.rows.every((x) => x.equal)).toBe(true);
    const bad = probe(parseLatex('f(x)'), parseLatex('\\frac{1}{2x+4}'), D2);
    if (bad.kind !== 'terms') throw new Error(bad.kind);
    expect(bad.rows.some((x) => !x.equal)).toBe(true);
  });
});
