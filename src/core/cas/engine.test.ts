import { describe, expect, it } from 'vitest';
import { adapter, term } from '../../test/parse';
import { add, isOp, pow, replaceAt, walk } from '../math/ast';
import { asLatex, type DomainSpec, type ExprNode } from '../math/types';
import { ruleId } from '../ids';
import { CORE_BUG_PATTERNS } from './bugs/library';
import { createStepEngine } from './engine';
import type { RewriteRule, StepEvaluationRequest, TargetFormSpec } from './types';

const engine = createStepEngine({ adapter });
const R: DomainSpec = { variables: [] };

/** Mini-Regel für den Test: a^m·a^n = a^{m+n} (die echten Regeln liefert das Modul in Phase 3). */
const productRule: RewriteRule = {
  id: ruleId('core', 'test-product-same-base'),
  name: 'Gleiche Basis multiplizieren',
  law: asLatex('a^m a^n=a^{m+n}'),
  skills: [],
  apply(ast) {
    const out = [];
    for (const [n, at] of walk(ast)) {
      if (!isOp(n, 'Multiply') || n.args.length !== 2) continue;
      const [f, g] = n.args as [ExprNode, ExprNode];
      if (isOp(f, 'Power') && isOp(g, 'Power') && JSON.stringify(f.args[0]) === JSON.stringify(g.args[0])) {
        const after = pow(f.args[0]!, add(f.args[1]!, g.args[1]!));
        out.push({ ruleId: this.id, at, before: n, after, result: replaceAt(ast, at, after) });
      }
    }
    return out;
  },
};

function step(prev: string, cur: string, targetForms: TargetFormSpec[] = [], domain = R) {
  const req: StepEvaluationRequest = {
    previous: term(prev),
    current: asLatex(cur),
    lineIndex: 1,
    domain,
    targetForms,
    bugPatterns: CORE_BUG_PATTERNS,
    rules: [productRule],
  };
  return engine.evaluateStep(req);
}

describe('StepEngine', () => {
  it('korrekter Schritt: äquivalent, Regel erkannt, Zielform erreicht', () => {
    const e = step('x^2\\cdot x^3', 'x^5', [{ id: 'single-power' }]);
    expect(e.verdict).toBe('equivalent');
    expect(e.appliedRules).toEqual([productRule.id]);
    expect(e.targetForm.satisfied).toBe(true);
    expect(e.progress.direction).toBe('closer');
    expect(e.bugMatches).toEqual([]);
  });

  it('falscher Schritt: Fehlermuster + Zahlen-Gegenbeweis', () => {
    const e = step('x^2\\cdot x^3', 'x^6');
    expect(e.verdict).toBe('not-equivalent');
    expect(e.bugMatches[0]?.mutation.patternId).toBe('core/product-multiplies-exponents');
    expect(e.counterexample?.assignment.x).toEqual({ num: 2, den: 1 });
    expect(e.counterexample?.before.value).toEqual({ num: 32, den: 1 });
    expect(e.counterexample?.after.value).toEqual({ num: 64, den: 1 });
  });

  it('Zielform noch nicht erreicht, obwohl korrekt', () => {
    const e = step('\\frac{a^3}{a^5}', 'a^{-2}', [{ id: 'no-negative-exponents' }]);
    expect(e.verdict).toBe('equivalent');
    expect(e.targetForm.satisfied).toBe(false);
  });

  it('Kürzen mit Definitionslücke → eingeschränkt äquivalent mit Hinweis', () => {
    const e = step('\\frac{x^2-x}{x}', 'x-1');
    expect(e.verdict).toBe('equivalent-restricted');
    expect(e.domainNote?.lostPoints.length).toBeGreaterThan(0);
  });

  it('unveränderte Zeile', () => {
    expect(step('a+b', 'a+b').verdict).toBe('unchanged');
  });

  it('Eingabefehler', () => {
    expect(step('a+b', '\\frac{}{2}').verdict).toBe('parse-error');
    expect(step('a+b', '').verdict).toBe('parse-error');
  });

  it('Gleichungsschritt: falsch umgestellt, kein Term-Gegenbeweis', () => {
    const e = step('2x+4=10', 'x=7');
    expect(e.verdict).toBe('not-equivalent');
    expect(e.counterexample).toBeUndefined();
  });

  it('bleibt schnell (< 300 ms pro Schritt, inkl. Bug-Suche)', () => {
    const e = step('\\frac{(a+b)^2}{a}+\\sqrt{a^2+b^2}', '\\frac{a^2+b^2}{a}+a+b');
    expect(e.verdict).toBe('not-equivalent');
    expect(e.elapsedMs).toBeLessThan(300);
  });

  it('findCounterexample ist auch einzeln nutzbar', () => {
    const ce = engine.findCounterexample(term('a^{-1}').ast, term('-a').ast, R);
    expect(ce?.exact).toBe(true);
  });
});
