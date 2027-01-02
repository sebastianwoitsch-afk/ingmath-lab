/** p30 (Lieferung 2 „Gleichungen und Funktionen“): Auswahlzeilen nachgerechnet, Mengenzeilen und „keine Lösung“ werden benannt. */
import { describe, expect, it } from 'vitest';
import { createLiteAdapter } from '@core/cas/adapter/lite';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { createStepEngine } from '@core/cas/engine';
import { checkEquivalence } from '@core/cas/equivalence';
import type { ModuleId } from '@core/ids';
import { isRelation, isStatement } from '@core/math/ast';
import { evalFloat } from '@core/math/evaluate';
import { asLatex, type DomainSpec } from '@core/math/types';
import { registry } from './registry';
import { exerciseFromPlan } from './services/exercises';

const make = (id: string, difficulty: number, seed: number): any => exerciseFromPlan({ skillId: registry.generator(id as never)!.skills[0]!, generatorId: id, mode: 'scratchpad', difficulty, reason: 'practice' } as never, seed);
const make2 = (id: string, skill: string, difficulty: number, seed: number, size?: string): any => exerciseFromPlan({ skillId: skill, generatorId: id, mode: 'scratchpad', difficulty, reason: 'practice', ...(size ? { size } : {}) } as never, seed);
const term = (l: string) => {
  const r = createLiteAdapter().parse(asLatex(l));
  if (!r.ok) throw new Error(`${l}: ${r.error.message}`);
  return r.term;
};
const ALL = registry.activeBugPatterns(registry.modules().map((m) => m.manifest.id as ModuleId));
const X: DomainSpec = { variables: [{ name: 'x', set: 'R', role: 'unknown' }] };
const engine = createStepEngine({ adapter: createLiteAdapter() });
const step = (origin: string, previous: string, current: string) =>
  engine.evaluateStep({ previous: term(previous), origin: term(origin), current: asLatex(current), lineIndex: 1, targetForms: [], domain: X, rules: [], bugPatterns: ALL } as never);

describe('Welche Zeile folgt?', () => {
  const ids = ['eq.formula-step', 'eq.fraction-step', 'eq.quadratic-step', 'eq.back-substitution', 'eq.rational-step', 'eq.ineq-quadratic-set', 'eq.ineq-absolute-set', 'eq.exp-step', 'eq.absolute-step', 'eq.abs-equal'];
  it.each(ids)('%s: genau die richtige Antwort hat dieselbe Lösungsmenge', (id) => {
    let seen = 0;
    const wrong: string[] = [];
    for (const d of registry.generator(id as never)!.difficulties) for (let s = 1; s <= 40; s++) {
      const e = make(id, d, s);
      const from = term(/\\\((.+?)\\\)/.exec(e.instruction)![1]!).ast;
      const formula = id === 'eq.formula-step';
      const vars = formula ? { variables: [...new Set([...e.instruction.matchAll(/[A-Za-z](?:_0)?/g)].map((m: any) => m[0]))].map((name) => ({ name: name as string, set: 'R*' as const })) } : X;
      expect(e.choice.options.filter((o: any) => o.correct)).toHaveLength(1);
      for (const o of e.choice.options) {
        const latex = o.text.slice(2, -2);
        seen++;
        const same = latex.startsWith('L=')
          ? engine.evaluateStep({ previous: term(/\\\((.+?)\\\)/.exec(e.instruction)![1]!), origin: term(/\\\((.+?)\\\)/.exec(e.instruction)![1]!), current: asLatex(latex), lineIndex: 1, targetForms: [], domain: X, rules: [], bugPatterns: [] } as never).verdict === 'equivalent'
          : ['equivalent', 'equivalent-restricted'].includes(checkEquivalence(from, term(latex).ast, { domain: vars as never }).relation);
        if (same !== o.correct) wrong.push(`${id} ${d}/${s} ${e.instruction} → ${latex}`);
      }
    }
    expect(wrong.slice(0, 5)).toEqual([]);
    expect(seen).toBeGreaterThan(100);
  });
  it('Fall mit negativem Nenner', () => {
    for (const d of [2, 4]) for (let s = 1; s <= 40; s++) {
      const e = make('eq.ineq-rational-case', d, s);
      const [edge, ineq] = [...e.instruction.matchAll(/\\\((.+?)\\\)/g)].map((m: any) => m[1]);
      const p = Number(edge.split('<')[1]);
      const holds = (l: string, x: number) => { const m = /^(.*?)([<>])(.*)$/.exec(l)!; const [a, b] = [evalFloat(parseLatex(m[1]!), { x })!, evalFloat(parseLatex(m[3]!), { x })!]; return m[2] === '<' ? a < b : a > b; };
      for (const o of e.choice.options) expect([0.1, 1, 3, 20].every((t) => holds(o.text.slice(2, -2), p - t) === holds(ineq, p - t)), o.text).toBe(o.correct);
    }
  });
});

describe('Welche Zeile stimmt?', () => {
  it.each(['pr.power-or-stay', 'pr.zero-exponent', 'pr.rationalize-factor', 'pr.root-or-stay', 'pr.split-exponent', 'pr.log-or-stay', 'fr.reduce-or-stay', 'fr.bracket-times-bracket', 'fr.tempting-order', 'fr.subtract-fraction', 'st.nothing-chosen', 'st.draw-together', 'st.fourfold-or', 'st.bernoulli-path', 'st.quantile-sign'])('%s: nur die richtige Zeile ist wahr', (id) => {
    let seen = 0;
    const wrong: string[] = [];
    for (const d of registry.generator(id as never)!.difficulties) for (let s = 1; s <= 40; s++) {
      const e = make(id, d, s);
      const right = e.choice.options.find((o: any) => o.correct).text.slice(2, -2);
      for (const o of e.choice.options) {
        const latex = o.text.slice(2, -2);
        const ast = term(latex.replace(/^x=/, '')).ast;
        if (!isRelation(ast)) continue;
        seen++;
        const parts = latex.replaceAll('{,}', '.').replace(/^x=/, '').split('=');
        const val = (l: string, x: number) => evalFloat(term(l.replace('.', '{,}')).ast, { x });
        const same = [11.3, 14.7].every((x) => { const v = parts.map((p: string) => val(p, x)); return v.every((y: any) => y !== undefined && Math.abs(y - v[0]!) < 1e-6 * Math.max(1, Math.abs(v[0]!))); });
        // Sachaufgaben: Auch die falschen Ansätze sind richtig ausgerechnet, sie dürfen nur nicht denselben Wert haben
        if (id.startsWith('st.') && id !== 'st.nothing-chosen') { if (!same) wrong.push(`${latex} falsch gerechnet`); if (!o.correct && Math.abs(val(parts.at(-1)!, 1)! - val(right.split('=').at(-1)!.replaceAll('{,}', '.'), 1)!) < 1e-9) wrong.push(`${latex} = ${right}`); }
        else if (same !== o.correct) wrong.push(`${id} ${d}/${s} ${latex}`);
      }
    }
    expect(wrong.slice(0, 5)).toEqual([]);
    if (id !== 'st.bernoulli-path') expect(seen).toBeGreaterThan(60);
  });
});

describe('Rückmeldung im Schmierblatt', () => {
  const cases: [string, string, string, string, string?][] = [
    ['|x|=-3', '|x|=-3', 'x=3\\lor x=-3', 'eq/no-solution-denied'],
    ['x^2=-9', 'x^2=-9', 'x=-3', 'eq/no-solution-denied'],
    ['e^x=0', 'e^x=0', 'x=0', 'eq/no-solution-denied'],
    ['|x|=-3', '|x|=-3', 'L=\\{-3;3\\}', 'eq/no-solution-denied'],
    ['x^2-4x+3\\le 0', 'x^2-4x+3\\le 0', 'L=(-\\infty;1]\\cup[3;\\infty)', 'eq/parabola-side'],
    ['|x-4|<3', '|x-4|<3', 'L=(1;7]', 'eq/interval-bracket'],
    ['x^2-5x+6=0', 'x^2-5x+6=0', 'x=2\\land x=3', 'eq/and-for-or'],
    ['\\sqrt{x}=-2', 'x=4', 'L=\\{4\\}', 'core/extraneous-kept'],
    ['\\ln(x)+\\ln(x-3)=\\ln(4)', 'x=4\\lor x=-1', 'L=\\{-1;4\\}', 'core/extraneous-kept'],
    ['\\frac{x^2}{x-2}=\\frac{4}{x-2}', 'x=2\\lor x=-2', 'L=\\{-2;2\\}', 'core/domain-ignored'],
  ];
  it.each(cases)('%s: %s → %s heißt %s', (o, p, c, bug) => {
    const r = step(o, p, c);
    expect(r.bugMatches[0]?.mutation.patternId).toBe(bug);
    expect(['not-equivalent', 'lost-solutions']).toContain(r.verdict);
  });
  it('ln: D mit eckiger Klammer', () => {
    const r = engine.evaluateStep({ previous: term('\\ln(x)'), origin: term('\\ln(x)'), current: asLatex('D=[0;\\infty)'), lineIndex: 1, targetForms: [], domain: X, rules: [], bugPatterns: ALL } as never);
    expect(r.bugMatches[0]?.mutation.patternId).toBe('eq/interval-bracket');
    // Ein Loch ist keine Klammerfrage
    const hole = engine.evaluateStep({ previous: term('\\frac{1}{x-2}'), origin: term('\\frac{1}{x-2}'), current: asLatex('D=\\mathbb{R}'), lineIndex: 1, targetForms: [], domain: X, rules: [], bugPatterns: ALL } as never);
    expect(hole.bugMatches).toEqual([]);
  });
  it('richtiges Quadrieren bleibt eine Folgerung mit Probe', () => {
    expect(step('\\sqrt{x}=-2', '\\sqrt{x}=-2', 'x=4').verdict).toBe('implied');
    expect(step('\\sqrt{x+7}=x+1', '\\sqrt{x+7}=x+1', 'x+7=(x+1)^2')).toMatchObject({ verdict: 'implied', bugMatches: [] });
  });
  it('richtige Zeilen werden nie als Denkfehler gemeldet', () => {
    const right: [string, string][] = [['-3x=12', 'x=-4'], ['\\frac{x+1}{2}=3', 'x+1=6'], ['5x=2x+9', '3x=9'], ['4x^2=36', '2x=6\\lor 2x=-6'], ['x^2-4x+3\\le 0', '1\\le x\\le 3'], ['|x-4|<3', 'x>1\\land x<7'], ['x^2-5x+6=0', 'x=2\\lor x=3'], ['2x+6=10', 'x+3=5'], ['x^4-5x^2+4=0', 'x^2=1\\lor x^2=4'], ['|x|=-3', 'L=\\{\\}']];
    for (const [a, b] of right) expect(step(a, a, b).bugMatches, `${a} → ${b}`).toEqual([]);
  });
  it('Ungleichungen in der Antwort sind Aussagen', () => expect(isStatement(term('1<x<7').ast)).toBe(true));
});

describe('Jeder typische Fehler kann in seinem Skill passieren', () => {
  it('Aufgaben aller Skills', () => {
    const open: string[] = [];
    // Zeigen sich erst an L = … oder an der Antwort im Sachzusammenhang, nicht an einer Aufgabe allein
    const byAnswer = new Set(['core/extraneous-kept', 'core/domain-ignored', 'core/solution-missing', 'eq/impossible-answer']);
    const pats = new Map([...ALL].map((p) => [p.id as string, p]));
    const all = registry.modules().flatMap((m) => m.generators);
    for (const m of registry.modules()) for (const s of m.skills) {
      const left = new Set((s.typicalBugs as readonly string[]).filter((b) => !byAnswer.has(b)));
      const gens = all.filter((g) => g.skills.includes(s.id) && g.modes.includes('scratchpad'));
      for (let i = 1; i <= 30 && left.size; i++) for (const g of gens) for (const [d, size] of [...g.difficulties.map((x) => [x, undefined] as const), ...(g.sizes ?? []).map((x) => [g.difficulties[0]!, x] as const)]) {
        const e: any = make2(g.id, s.id, d, i * 31 + d, size);
        for (const o of [...(e.choice?.options ?? []), ...(e.table?.cells.flat() ?? []).flatMap((c: any) => c.mistakes ?? [])]) left.delete(o.bug);
        if (e.reference?.length) for (const id of [...left]) if ([e.start, ...e.reference.map((r: any) => r.term)].some((l: any) => pats.get(id)?.applicableTo.includes(l.kind) && pats.get(id)!.mutate(l.ast).length)) left.delete(id);
      }
      for (const b of left) open.push(`${s.id}: ${b}`);
    }
    expect(open).toEqual([]);
  }, 60_000);
});

describe('Hinweis „Mitte und Abstand“ (p32)', () => {
  it('zweiter Hinweis nennt Mitte und d² mit den Zahlen der Aufgabe, der erste nicht', async () => {
    const { hintFor } = await import('@core/cas/hints/hints');
    const { factorVieta } = await import('../modules/fractions-terms/rules/factor');
    const { factorVieta: eqVieta } = await import('../modules/equations/rules/quadratic');
    const at = (l: string, rule: any, level: 1 | 2) => hintFor({ current: term(l).ast, level, rules: [rule], targetForms: [], lookup: () => undefined }).text;
    expect(at('x^2-4x-12', factorVieta, 2)).toContain('Mitte der beiden Nullstellen ist 2. Für ihren Abstand d zur Mitte gilt d² = 2² + 12.');
    expect(at('x^2-4x-12', factorVieta, 1)).not.toContain('Mitte');
    expect(at('x^2+5x+6', factorVieta, 2)).toContain('ist −2,5. Für ihren Abstand d zur Mitte gilt d² = (−2,5)² − 6.');
    expect(at('x^2-4x-12=0', eqVieta, 2)).toContain('d² = 2² + 12.');
  });
});
