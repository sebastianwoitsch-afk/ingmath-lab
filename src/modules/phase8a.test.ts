/** Phase 8a: Logarithmen, Exponentialgleichungen, Gauß 3×3, Horner, Beträge, Partialbrüche – Schmierblatt und Diagnose. */
import { describe, expect, it } from 'vitest';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { createLiteAdapter } from '@core/cas/adapter/lite';
import { CORE_BUG_PATTERNS, CORE_SET_PATTERNS, CORE_VALUE_PATTERNS } from '@core/cas/bugs/library';
import { createStepEngine } from '@core/cas/engine';
import { createRng } from '@core/learning/generator/rng';
import type { ScratchpadExercise } from '@core/learning/types';
import { evaluate } from '@core/math/evaluate';
import * as Q from '@core/math/rational';
import { asLatex, type DomainSpec } from '@core/math/types';
import { EQ_BUG_PATTERNS } from './equations/bugs';
import { EQ_GENERATORS, eqNumberPolicy } from './equations/generators';
import { EQ_RULES } from './equations/rules';
import { newtonLab } from './equations/labs/newton';
import { FR_GENERATORS, frNumberPolicy } from './fractions-terms/generators';
import { PR_BUG_PATTERNS } from './powers-roots/bugs';
import { PR_RULES } from './powers-roots/rules';
import { logScaleLab } from './powers-roots/labs/log-scale';

const adapter = createLiteAdapter();
const engine = createStepEngine({ adapter });
const patterns = [...PR_BUG_PATTERNS, ...EQ_BUG_PATTERNS, ...CORE_BUG_PATTERNS, ...CORE_SET_PATTERNS, ...CORE_VALUE_PATTERNS];
const X: DomainSpec = { variables: [{ name: 'x', set: 'R', role: 'unknown' }] };
const XYZ: DomainSpec = { variables: ['x', 'y', 'z'].map((name) => ({ name, set: 'R' as const, role: 'unknown' as const })) };

const step = (prev: string, cur: string, domain: DomainSpec = X) => {
  const parsed = adapter.parse(asLatex(prev));
  if (!parsed.ok) throw new Error(prev);
  const p = parsed.term.ast;
  return engine.evaluateStep({
    previous: parsed.term,
    current: asLatex(cur),
    lineIndex: 1,
    domain,
    targetForms: [],
    bugPatterns: patterns,
    rules: [...PR_RULES, ...EQ_RULES],
    origin: { latex: asLatex(prev), ast: p, kind: 'expression' },
  });
};
const bugs = (prev: string, cur: string, d?: DomainSpec) => step(prev, cur, d).bugMatches.map((b) => b.mutation.patternId);
const val = (s: string) => {
  const v = evaluate(parseLatex(s), {});
  return v && (v.exact ? Q.toNumber(v.value) : v.value);
};

describe('Phase 8a', () => {
  it('Logarithmen: exakte Werte und Gesetze im Schmierblatt', () => {
    expect(val('\\log_2 8')).toBe(3);
    expect(val('\\log_{3}\\left(\\frac{1}{9}\\right)')).toBe(-2);
    expect(val('\\ln e^{3}')).toBe(3);
    expect(val('\\log 100')).toBe(2); // log ohne Basis = lg
    expect(step('\\lg 25+\\lg 4', '\\lg 100').verdict).toBe('equivalent');
    expect(bugs('\\lg 25+\\lg 4', '\\lg 29')).toContain('pr/log-sum-of-arguments');
    expect(bugs('\\log_2 8', '4')).toContain('pr/log-wrong-definition');
  });

  it('Exponentialgleichung: richtige Kette, ln nur auf einen Teil wird erkannt', () => {
    expect(step('3e^{2x}=12', 'e^{2x}=4').verdict).toBe('equivalent');
    expect(step('e^{2x}=4', '2x=\\ln 4').verdict).toBe('equivalent');
    expect(step('2x=\\ln 4', 'x=\\ln 2').verdict).toBe('equivalent');
    expect(bugs('3e^{2x}=12', '\\ln 3+2x=12')).toContain('eq/ln-one-summand');
    expect(step('3^{x}=2^{x+1}', 'x\\ln 3=(x+1)\\ln 2').verdict).toBe('equivalent');
  });

  it('Gauß 3×3: Zeilenumformung äquivalent, vergessene rechte Seite erkannt', () => {
    const sys = 'x+y+z=6\\land 2x-y+z=3\\land x+2y-z=2';
    expect(step(sys, 'x+y+z=6\\land -3y-z=-9\\land x+2y-z=2', XYZ).verdict).toBe('equivalent');
    expect(step(sys, 'x=1\\land y=2\\land z=3', XYZ).verdict).toBe('equivalent');
    expect(step(sys, 'x=1\\land y=2\\land z=4', XYZ).verdict).not.toBe('equivalent');
    expect(bugs(sys, 'x+y+z=6\\land -3y-z=3\\land x+2y-z=2', XYZ)).toContain('eq/gauss-rhs-forgotten');
  });

  it('Polynom: Nullstelle abspalten, Lösungsmenge', () => {
    expect(step('x^3-2x^2-5x+6=0', '(x-1)(x^2-x-6)=0').verdict).toBe('equivalent');
    expect(step('x^3-2x^2-5x+6=0', 'x=1\\lor x=-2\\lor x=3').verdict).toBe('equivalent');
  });

  it('Mehrere Beträge: Fallunterscheidung äquivalent, Betrag weggelassen erkannt', () => {
    expect(step('|x-1|+|x+2|=5', 'x=-3\\lor x=2').verdict).toBe('equivalent');
    expect(bugs('|x-1|+|x+2|=5', 'x-1+x+2=5')).toContain('eq/abs-no-cases');
  });

  it('Generatoren: Horner-Tabelle mit Rest 0, Newton mit Toleranz, Partialbrüche erreichen die Zielform', () => {
    const horner = EQ_GENERATORS.find((g) => g.id === 'eq.horner-table')!.generate({ rng: createRng(5), mode: 'scratchpad', difficulty: 3, policy: eqNumberPolicy(3) }) as ScratchpadExercise;
    const lastSum = horner.table!.cells[2]!.at(-1)!;
    expect('answer' in lastSum && Q.isZero(lastSum.answer)).toBe(true);
    const newton = EQ_GENERATORS.find((g) => g.id === 'eq.newton')!.generate({ rng: createRng(2), mode: 'scratchpad', difficulty: 2, policy: eqNumberPolicy(2) }) as ScratchpadExercise;
    expect(newton.table!.cells[1]![0]).toMatchObject({ tolerance: expect.any(Number) });
    const pbz = FR_GENERATORS.find((g) => g.id === 'fr.partial-fractions')!.generate({ rng: createRng(7), mode: 'scratchpad', difficulty: 2, policy: frNumberPolicy(2) }) as ScratchpadExercise;
    expect(pbz.reference.at(-1)!.term.latex).toMatch(/\\frac\{\d+\}\{x/);
  });

  it('Labs: Logarithmus-Leiter und Newton bidirektional', () => {
    expect(logScaleLab.fromTerm(logScaleLab.toTerm({ b: 2, k: 5 }))).toEqual({ b: 2, k: 5 });
    expect(newtonLab.fromTerm(newtonLab.toTerm({ fn: 2, mode: 0, steps: 2 }))).toEqual({ fn: 2, mode: 0, steps: 2 });
    const rows = newtonLab.scene({ fn: 0, mode: 0, steps: 3 }).shapes.filter((s) => s.type === 'label').map((s) => (s as { text: string }).text);
    expect(rows.some((t) => t.startsWith('x3 = 1,4142'))).toBe(true);
  });
});
