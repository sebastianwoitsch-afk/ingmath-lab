import { describe, expect, it } from 'vitest';
import { adapter, P } from '../../../test/parse';
import { rat } from '../../math/rational';
import type { DomainSpec } from '../../math/types';
import { checkEquivalence } from '.';

const R: DomainSpec = { variables: [] };
const check = (a: string, b: string, domain = R) => checkEquivalence(P(a), P(b), { domain, adapter });

describe('Termäquivalenz', () => {
  it.each([
    ['(x+1)^2', 'x^2+2x+1'],
    ['x^2\\cdot x^3', 'x^5'],
    ['a^{-2}', '\\frac{1}{a^2}'],
    ['\\sqrt{8}', '2\\sqrt{2}'],
    ['\\frac{1}{2}+\\frac{1}{3}', '\\frac{5}{6}'],
    ['(a-b)(a+b)', 'a^2-b^2'],
    ['\\sqrt[3]{x^2}', 'x^{\\frac{2}{3}}'],
  ])('%s ≡ %s', (a, b) => {
    const r = check(a, b);
    expect(r.relation).toBe('equivalent');
    expect(r.evidence.confidence).toBeGreaterThan(0.999);
  });

  it.each([
    ['(a+b)^2', 'a^2+b^2'],
    ['\\frac{a+b}{a}', 'b'],
    ['-(a-b)', '-a-b'],
  ])('%s ≢ %s (exakter Gegenbeweis)', (a, b) => {
    const r = check(a, b);
    expect(r.relation).toBe('not-equivalent');
    expect(r.evidence.confidence).toBe(1);
    expect(r.witness).toBeDefined();
  });

  it('irrationale Werte: Gegenbeweis per Näherung', () => {
    const r = check('\\sqrt{a+b}', '\\sqrt{a}+\\sqrt{b}');
    expect(r.relation).toBe('not-equivalent');
    expect(r.evidence.confidence).toBeGreaterThanOrEqual(0.99);
  });

  it('beweist symbolisch, wenn die Engine es kann', () => {
    expect(check('(x+1)^2', 'x^2+2x+1').evidence.method).toBe('symbolic+numeric');
  });

  it('erkennt Definitionslücken beim Kürzen', () => {
    const r = check('\\frac{x^2-1}{x-1}', 'x+1');
    expect(r.relation).toBe('equivalent-restricted');
    expect(r.lostPoints.some((p) => p.x?.num === 1 && p.x.den === 1)).toBe(true);
  });

  it('kein Verlust, wenn der Bereich die Lücke ausschließt', () => {
    const domain: DomainSpec = { variables: [{ name: 'x', set: 'R', role: 'unknown', excluded: [rat(1)] }] };
    expect(check('\\frac{x^2-1}{x-1}', 'x+1', domain).relation).toBe('equivalent');
  });

  it('√(x²) = x nur für x ≥ 0', () => {
    expect(check('\\sqrt{x^2}', 'x').relation).toBe('not-equivalent');
    expect(check('\\sqrt{x^2}', '\\left|x\\right|').relation).toBe('equivalent');
    const pos: DomainSpec = { variables: [{ name: 'x', set: 'R0+', role: 'parameter' }] };
    expect(check('\\sqrt{x^2}', 'x', pos).relation).toBe('equivalent');
  });

  it('Term vs. Gleichung ist nicht äquivalent', () => {
    expect(check('x+1', 'x=1').relation).toBe('not-equivalent');
  });
});

describe('Gleichungsäquivalenz', () => {
  it.each([
    ['2x+4=10', 'x+2=5'],
    ['2x+4=10', 'x=3'],
    ['\\frac{x}{2}=3', 'x=6'],
    ['\\frac{1}{x}=2', '1=2x'],
    ['3(x-1)=x+5', '2x=8'],
  ])('%s ⇔ %s', (a, b) => {
    expect(check(a, b).relation).toBe('equivalent');
  });

  it('Division durch x verliert die Lösung x = 0', () => {
    const r = check('x^2=3x', 'x=3');
    expect(r.relation).toBe('lost-solutions');
    expect(r.witness?.x).toEqual(rat(0));
    expect(r.note).toContain('x = 0');
  });

  it('Wurzelziehen ohne ± verliert eine (irrationale) Lösung', () => {
    expect(check('x^2=2', 'x=\\sqrt{2}').relation).toBe('lost-solutions');
  });

  it('Rechenfehler beim Umstellen wird erkannt', () => {
    expect(check('2x+4=10', 'x=7').relation).toBe('not-equivalent');
  });

  it('Scheinlösung durch Multiplikation mit dem Nenner', () => {
    // x = 1 erfüllt die neue Zeile, die alte hat gar keine Lösung → nur Folgerung
    expect(check('\\frac{x}{x-1}=\\frac{1}{x-1}', 'x=1').relation).toBe('implied');
  });

  it('Quadrieren ist nur eine Folgerung', () => {
    const r = check('\\sqrt{x+5}=x-1', 'x+5=(x-1)^2');
    expect(r.relation).toBe('implied');
    expect(r.note).toContain('x = -1');
  });

  it('Ungleichungen: Richtungswechsel vergessen ist falsch, richtig ist äquivalent', () => {
    expect(check('-2x<6', 'x>-3').relation).toBe('equivalent');
    expect(check('-2x<6', 'x<-3').relation).toBe('not-equivalent');
    expect(check('x^2<4', '-2<x<2').relation).toBe('equivalent');
    expect(check('\\left|x-3\\right|=5', 'x=8').relation).toBe('lost-solutions');
    expect(check('x^2-5x+6=0', 'x=2\\lor x=3').relation).toBe('equivalent');
  });
});
