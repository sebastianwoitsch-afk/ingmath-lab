/** Nebelwesen: Jedes hat ein Fehlermuster, eine Jagdaufgabe und wird – wo möglich – in einer Zeile erkannt. */
import { describe, expect, it } from 'vitest';
import { CREATURES } from '@core/city';
import { evalFloat } from '@core/math/evaluate';
import { comparable } from '@core/math/functions';
import { createRng } from '@core/learning/generator/rng';
import { trapTexts } from '@core/learning/generator/trap';
import type { ScratchpadExercise } from '@core/learning/types';
import { evaluate } from '@core/math/evaluate';
import { convertLatexToMarkup } from 'mathlive';
import { detectBugs } from '@core/cas/bugs/detect';
import { createLiteAdapter } from '@core/cas/adapter/lite';
import type { ModuleId } from '@core/ids';
import { asLatex } from '@core/math/types';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { P } from '../test/parse';
import { registry } from './registry';

const num = (latex: string, x = 7, anti = false): number | undefined => {
  try {
    // Stammfunktionen stimmen, wenn ihre Ableitungen gleich sind
    if (anti) return evalFloat(comparable(parseLatex(latex), { variables: [], upTo: 'x' }), { x: x / 9 });
    // letzter Teil einer Gleichungskette zählt, x wird eingesetzt
    const v = evaluate((latex.includes('mathcal') ? parseLatex : P)(latex.split('=').at(-1)!.replaceAll('{,}', '.')), { x: { num: x, den: 3 }, s: { num: x, den: 3 }, t: { num: x, den: 3 } } as never);
    return v ? (v.exact ? v.value.num / v.value.den : (v.value as unknown as number)) : undefined;
  } catch {
    return undefined;
  }
};

describe('Nebelwesen', () => {
  it('Newton-Tabelle erkennt auch den umgedrehten Bruch', () => {
    const gen = registry.modules().flatMap((m) => m.generators).find((g) => g.id === 'eq.newton')!;
    for (let seed = 1; seed <= 60; seed++) {
      const e = gen.generate({ rng: createRng(seed), mode: 'scratchpad', difficulty: gen.difficulties[seed % gen.difficulties.length]!, policy: registry.module('eq' as ModuleId)!.numberPolicy(3) }) as ScratchpadExercise;
      if (e.table!.solution) continue; // Rückwärtsaufgabe ohne Newton-Tabelle
      const c = e.table!.cells[0]![0]!;
      if (!('answer' in c)) throw new Error('Zelle ohne Antwort');
      const vals = c.mistakes!.map((x) => x.value.num / x.value.den);
      expect(c.mistakes!.every((x) => x.bug === 'eq/newton-sign')).toBe(true);
      expect(new Set(vals.map((v) => v.toFixed(6))).size).toBe(vals.length);
    }
  });

  it('jedes Wesen gehört zu genau einem Fehlermuster und jedes Muster hat ein Wesen', () => {
    const ids = CREATURES.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(CREATURES.map((c) => c.name)).size).toBe(ids.length);
    const patterns = [...registry.activeBugPatterns(registry.modules().map((m) => m.manifest.id as ModuleId)).map((b) => b.id as string)];
    const all = ids.filter((id) => !registry.bugPattern(id));
    expect(all).toEqual([]);
    expect(patterns.filter((p) => !ids.includes(p as never))).toEqual([]);
  });

  it('zu jedem Wesen gibt es Aufgaben für die Jagd', () => {
    const gens = registry.modules().flatMap((m) => m.generators);
    expect(CREATURES.filter((c) => !registry.trapFor(c.id) && !gens.some((g) => g.provokes.includes(c.id))).map((c) => c.id)).toEqual([]);
  });

  it('Jagdaufgaben: richtige Antwort stimmt, alle anderen sind falsch', () => {
    const bad: string[] = [];
    let checked = 0;
    for (const m of registry.modules())
      for (const t of m.traps ?? [])
        for (let seed = 1; seed <= (t.sizes ? 80 : 40); seed++) {
          const big = seed > 40;
          const x = trapTexts.get(t.id)!(createRng(seed), big);
          const texts = [x.right, x.wrong, ...(x.also ?? []).map(([l]) => l)];
          if (new Set(texts).size !== texts.length) bad.push(`${t.id}#${seed}: doppelte Antwort ${texts.join(' | ')}`);
          for (const l of [...texts, ...[...x.ask.matchAll(/\\\((.+?)\\\)/g)].map((q) => q[1]!)]) if (convertLatexToMarkup(l).includes('ML__error')) bad.push(`${t.id}: nicht darstellbar ${l}`);
          const e = t.generate({ rng: createRng(seed), mode: 'scratchpad', difficulty: 3, policy: m.numberPolicy(3), size: big ? 'big' : 'small' }) as ScratchpadExercise;
          if (e.choice!.options.filter((o) => o.bug === t.provokes[0]).length < 1) bad.push(`${t.id}: Falle fehlt`);
          if (!x.from) continue;
          const anti = x.from.startsWith('\\int ');
          const want = num(x.from, 7, anti);
          if (want === undefined) {
            bad.push(`${t.id}: ${x.from} nicht auswertbar`);
            continue;
          }
          checked++;
          if (Math.abs((num(x.right, 7, anti) ?? NaN) - want) > 1e-9 * Math.max(1, Math.abs(want)) || num(x.right, 7, anti) === undefined) bad.push(`${t.id}#${seed}: richtig? ${x.from} → ${x.right} (${num(x.right)} statt ${want})`);
          for (const l of texts.slice(1)) {
            const v = num(l, 7, anti);
            const w = num(l, anti ? 11 : -7, anti);
            if (v !== undefined && Math.abs(v - want) < 1e-9 && w !== undefined && Math.abs(w - num(x.from, anti ? 11 : -7, anti)!) < 1e-9) bad.push(`${t.id}#${seed}: ${l} ist auch richtig`);
          }
        }
    expect([...new Set(bad)].slice(0, 20)).toEqual([]);
    expect(checked).toBeGreaterThan(600);
  });

  const CASES: [string, string, string, string][] = [
    ['pr', 'core/power-product-from-sum', '\\sqrt{4^2+3^2}', '\\sqrt{(4\\cdot3)^2}'],
    ['pr', 'pr/zero-exponent-zero', '5^0', '0'],
    ['pr', 'pr/coefficient-not-powered', '(2x)^3', '2x^3'],
    ['pr', 'pr/add-exponents-on-sum', 'x^2+x^3', 'x^5'],
    ['pr', 'pr/log-of-one', '\\ln(1)', '1'],
    ['pr', 'pr/log-sum-of-arguments', '\\ln(a+b)', '\\ln a+\\ln b'],
    ['fr', 'fr/minus-before-fraction', '-\\frac{x-2}{3}', '\\frac{-x-2}{3}'],
    ['fr', 'fr/minus-before-fraction', '\\frac{x}{2}-\\frac{x-2}{3}', '\\frac{x}{2}+\\frac{-x-2}{3}'],
    ['fr', 'fr/integer-times-both', '3\\cdot\\frac{2}{5}', '\\frac{6}{15}'],
    ['fr', 'fr/factor-missing-one', 'x^2+x', 'x\\cdot x'],
    ['fr', 'fr/factor-missing-one', '3x+3', '3x'],
    ['fr', 'fr/binomial-last-sign', '(x-3)^2', 'x^2-6x-9'],
    ['fr', 'fr/pairwise-product', '(a+b)(c+d)', 'ac+bd'],
    ['fr', 'fr/pairwise-product', '(x+2)(x+3)', 'x^2+6'],
    ['fr', 'fr/left-to-right', '2+3\\cdot4', '20'],
    ['eq', 'eq/denominator-skips-term', '\\frac{1}{x}+2=\\frac{3}{x}', '1+2=3'],
    ['eq', 'eq/denominator-skips-term', '\\frac{x}{3}+2=5', 'x+2=15'],
    ['eq', 'eq/pq-sign-of-q', 'x^2+4x-1=0', 'x=-2+\\sqrt{4-1}\\lor x=-2-\\sqrt{4-1}'],
    ['ns', 'ns/sign-bit-ignored', '-2^7+2^1', '130'],
    ['eq', 'eq/ineq-no-flip', '-2x<6', 'x<-3'],
    ['eq', 'eq/ineq-no-flip', 'x\\cdot\\ln(0.9)\\le\\ln(0.05)', 'x\\le\\frac{\\ln(0.05)}{\\ln(0.9)}'],
    ['eq', 'eq/ineq-no-flip', '\\ln(0.9)\\cdot x\\le\\ln(0.05)', 'x\\le\\frac{\\ln(0.05)}{\\ln(0.9)}'],
    ['eq', 'eq/ineq-no-flip', '0.9^x\\le 0.05', 'x\\le\\frac{\\ln(0.05)}{\\ln(0.9)}'],
    ['st', 'st/zero-factorial', '\\binom{8}{0}', '0'],
    ['eq', 'eq/ineq-rational-no-cases', '\\frac{1}{x}<2', '1<2x'],
    ['eq', 'eq/ineq-rational-no-cases', '\\frac{1}{x}<2', 'x>\\frac{1}{2}'],
    ['eq', 'eq/ineq-rational-no-cases', '\\frac{x+1}{x-2}\\ge 3', 'x+1\\ge 3(x-2)'],
    ['ns', 'ns/carry-lost', '1011_2+110_2', '1101_2'],
    ['ns', 'ns/binary-point-decimal', '0{,}101_2', '0{,}101'],
    ['gr', 'gr/right-to-left', '10-3-2', '9'],
    ['gr', 'gr/right-to-left', '10-3-2', '10-1'],
    ['gr', 'gr/right-to-left', '10-3+2', '5'],
    ['gr', 'gr/right-to-left', '24:6:2', '24:3'],
    ['fr', 'fr/numerator-forgotten', '\\frac{1}{2}+\\frac{1}{3}', '\\frac{1}{6}+\\frac{1}{6}'],
    ['fr', 'fr/numerator-forgotten', '\\frac{1}{2}+\\frac{1}{3}', '\\frac{2}{6}'],
    ['fr', 'fr/numerator-forgotten', '\\frac{3}{4}-\\frac{1}{6}', '\\frac{3}{12}-\\frac{1}{12}'],
    ['fr', 'fr/numerator-forgotten', '\\frac{2}{x}+\\frac{3}{x+1}', '\\frac{2}{x(x+1)}+\\frac{3}{x(x+1)}'],
    ['fr', 'fr/cancel-to-zero', '\\frac{x-3}{x-3}', '0'],
    ['fr', 'fr/cancel-to-zero', '\\frac{x}{x(x+1)}', 'x+1'],
    ['fr', 'fr/cancel-to-zero', '\\frac{x-3}{(x-3)(x+3)}', 'x+3'],
    ['fr', 'fr/cancel-to-zero', '\\frac{4}{12}', '3'],
    ['fr', 'fr/swapped-difference', '\\frac{3-x}{x-3}', '1'],
    ['fr', 'fr/swapped-difference', '\\frac{2(3-x)}{x-3}', '2'],
    ['fr', 'fr/minus-factor-partial', '-2x+6', '-2(x+3)'],
    ['fr', 'fr/minus-factor-partial', '-3x^2+6x', '-3x(x+2)'],
    ['pr', 'pr/number-joins-power', '2\\cdot 3^2', '6^2'],
    ['pr', 'pr/number-joins-power', '2\\cdot 3^2', '36'],
    ['pr', 'pr/number-joins-power', '2x^2', '4x^2'],
    ['pr', 'pr/sqrt-sum-merge', '\\sqrt{2}+\\sqrt{3}', '\\sqrt{5}'],
    ['pr', 'pr/unlike-roots', '3\\sqrt{2}+2\\sqrt{3}', '5\\sqrt{5}'],
    ['pr', 'pr/exponent-sum-split', 'e^{x+2}', 'e^x+e^2'],
    ['pr', 'pr/exponent-sum-split', '2^{x-1}', '2^x-2'],
    ['pr', 'pr/factor-into-base', '3\\cdot 2^x', '6^x'],
    ['pr', 'pr/log-difference-split', '\\ln(x-2)', '\\ln(x)-\\ln(2)'],
    ['pr', 'pr/log-difference-split', '\\ln(20)-\\ln(5)', '\\ln(15)'],
    ['pr', 'pr/log-sum-of-arguments', '\\ln(x+2)', '\\ln(x)+\\ln(2)'],
    ['pr', 'pr/power-numerator-only', '\\left(\\frac{x}{3}\\right)^2', '\\frac{x^2}{3}'],
    ['pr', 'pr/power-numerator-only', '\\left(\\frac{3}{5}\\right)^2', '\\frac{9}{5}'],
    ['pr', 'pr/log-quotient-cancel', '\\frac{\\ln(8)}{\\ln(2)}', '4'],
    ['pr', 'pr/inverse-cancel-early', '\\ln(2e^x)', '2x'],
    ['pr', 'pr/inverse-cancel-early', 'e^{2\\ln(x)}', '2x'],
    ['pr', 'pr/root-of-negative', '\\sqrt{-9}', '-3'],
    ['pr', 'pr/root-number-only', '\\sqrt{4x}', '2x'],
    ['pr', 'pr/odd-power-sign', '(-2)^3', '8'],
    ['eq', 'eq/negative-divisor', '-3x=12', 'x=4'],
    ['eq', 'eq/negative-divisor', '-x=5', 'x=5'],
    ['eq', 'eq/reverse-operation', '\\frac{x+1}{2}=3', 'x+1=\\frac{3}{2}'],
    ['eq', 'eq/reverse-operation', '3x=12', 'x=36'],
    ['eq', 'eq/termwise-reciprocal', '\\frac{1}{x}=\\frac{1}{2}+\\frac{1}{3}', 'x=2+3'],
    ['eq', 'eq/termwise-reciprocal', '\\frac{1}{x+2}=\\frac{1}{x}+\\frac{1}{2}', 'x+2=x+2'],
    ['eq', 'eq/coefficient-under-root', '4x^2=36', '4x=6'],
    ['eq', 'eq/back-substitution', 'x^4-5x^2+4=0', 'x=1\\lor x=4'],
    ['eq', 'eq/parabola-side', 'x^2-4x+3\\le 0', 'x\\le 1\\lor x\\ge 3'],
    ['eq', 'eq/parabola-side', 'x^2-4x+3\\ge 0', '1\\le x\\le 3'],
    ['eq', 'eq/distance-side', '|x-4|<3', 'x<1\\lor x>7'],
    ['eq', 'eq/distance-side', '|x-4|>3', '1<x<7'],
    ['eq', 'eq/and-for-or', '(x-2)(x-3)=0', 'x=3\\land x=2'],
    ['eq', 'eq/and-for-or', 'x=2\\lor x=3', 'x=2\\land x=3'],
    ['eq', 'eq/no-solution-denied', '|x|=-3', 'x=3\\lor x=-3'],
    ['eq', 'eq/no-solution-denied', 'x^2=-9', 'x=-3'],
    ['eq', 'eq/no-solution-denied', 'e^x=0', 'x=0'],
    ['eq', 'eq/inner-before-outer', 'v=v_0+a\\cdot t', '\\frac{v}{a}=v_0+t'],
    ['eq', 'eq/inner-before-outer', '2x+6=10', 'x+6=5'],
    ['eq', 'eq/move-without-sign', '5x=2x+9', '7x=9'],
    ['eq', 'eq/divide-coefficient-wrong', 'U=R\\cdot I', 'I=U-R'],
    ['fn', 'fn/angle-factor-out', '\\sin(2x)', '2\\sin(x)'],
    ['fn', 'fn/angle-cancelled', '\\frac{\\sin(2x)}{2}', '\\sin(x)'],
    ['fn', 'fn/composition-order', 'f(x+3)', 'f(x)+3'],
    ['fr', 'fr/nested-fraction-flip', '\\frac{a}{\\frac{b}{c}}', '\\frac{a}{b\\cdot c}'],
    ['fr', 'core/minus-distribution', '(2x+y)-(2x-3y)', '-2y'],
  ];
  it('richtige Zeilen lösen keinen der neuen Denkfehler aus', () => {
    const right: [string, string][] = [['10-3-2', '7-2'], ['24:6:2', '2'], ['\\frac{1}{2}+\\frac{1}{3}', '\\frac{3}{6}+\\frac{2}{6}'], ['\\frac{3-x}{x-3}', '-1'], ['-2x+6', '-2(x-3)'], ['2\\cdot 3^2', '18'], ['\\sqrt{4}+\\sqrt{9}', '5'], ['3\\sqrt{2}+2\\sqrt{2}', '5\\sqrt{2}'], ['e^{x+2}', 'e^x\\cdot e^2'], ['\\ln(20)-\\ln(5)', '\\ln(4)'], ['(-2)^4', '16'], ['\\sqrt{4x}', '2\\sqrt{x}']];
    const all = registry.activeBugPatterns(registry.modules().map((m) => m.manifest.id as ModuleId));
    for (const [a, b] of right) {
      const cur = createLiteAdapter().parse(asLatex(b));
      // der Parser der App: 24:6:2 von links nach rechts
      const start = createLiteAdapter().parse(asLatex(a));
      if (!cur.ok || !start.ok) throw new Error(b);
      expect(detectBugs(start.term.ast, cur.term.ast, cur.term.kind, all, { variables: [] }).map((x) => x.mutation.patternId), `${a} → ${b}`).toEqual([]);
    }
  });
  it('zu frühes Umdrehen beim Logarithmieren gilt nicht als vergessenes Umdrehen', () => {
    const cur = P('x\\cdot\\ln(0.9)\\ge\\ln(0.05)');
    const found = detectBugs(P('0.9^x\\le 0.05'), cur, 'inequality', registry.activeBugPatterns(['eq' as ModuleId]), { variables: [] });
    expect(found.map((x) => x.mutation.patternId)).not.toContain('eq/ineq-no-flip');
  });
  it.each(CASES)('%s: %s in %s → %s wird erkannt', (mod, bug, from, to) => {
    // derselbe Parser wie im Schmierblatt (kennt auch n über k)
    const read = (l: string) => {
      const r = createLiteAdapter().parse(asLatex(l));
      if (!r.ok) throw new Error(`${l}: ${r.error.message}`);
      return r.term;
    };
    const cur = read(to);
    const found = detectBugs(read(from).ast, cur.ast, cur.kind, registry.activeBugPatterns([mod as ModuleId]), { variables: [] });
    expect(found.map((x) => x.mutation.patternId)[0]).toBe(bug);
  });
});
