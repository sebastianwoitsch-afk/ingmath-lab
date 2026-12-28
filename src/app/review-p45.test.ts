/** p45: Kontrollen, Tricks zum Hinschreiben und Trick-Blick – alles unabhängig nachgerechnet. */
import { describe, expect, it } from 'vitest';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { evalFloat } from '@core/math/evaluate';
import { HIGHER_POOLS, HIGHER_TRICKS, NUMBER_POOLS, NUMBER_TRICKS } from '@modules/applied/spot';
import { CLAIMS, dimOf, FIT_CASES, FORMULA_CHECKS, QUANTITIES, UNIT_CASES } from '@modules/basics-arithmetic/generators/checks';
import { SPOT } from '@modules/integrals/generators/odd-zero';
import { createRng } from '@core/learning/generator/rng';
import { registry } from './registry';
import { exerciseFromPlan } from './services/exercises';

const make = (id: string, d: number, seed: number): any => exerciseFromPlan({ skillId: registry.generator(id as never)!.skills[0]!, generatorId: id, mode: 'scratchpad', difficulty: d, reason: 'practice' } as never, seed);
const each = (id: string, run: (e: any, d: number) => void, n = 80) => { for (const d of registry.generator(id as never)!.difficulties) for (let s = 1; s <= n; s++) run(make(id, d, s), d); };
const vals = (e: any): number[] => e.table.cells.map((r: any) => r[0].answer.num / r[0].answer.den);
const inner = (s: string): string[] => [...s.matchAll(/\\\((.+?)\\\)/g)].map((x) => x[1]!);
const val = (l: string, env: Record<string, number> = {}) => evalFloat(parseLatex(l), env)!;
const right = (e: any) => e.choice.options.find((o: any) => o.correct);

describe('Einheitenprobe', () => {
  it('genau die richtige Formel hat die gesuchte Einheit; die Hochzahlen gehören zur Formel', () => {
    // Formel mit Zahlen rechnen, wenn alle Einheiten um Faktoren gestreckt werden: unabhängig von den Hochzahlen im Code
    const env = (k: readonly [number, number, number]) => Object.fromEntries(Object.entries(QUANTITIES).map(([q, x]) => [q.replace('\\', ''), 2 * k[0] ** x.dim[0] * k[1] ** x.dim[1] * k[2] ** x.dim[2]]));
    const tidy = (t: string) => t.replaceAll('\\rho', 'q').replace(/\bE\b/g, 'j').replace(/\bA\b/g, 'w').replace(/\bV\b/g, 'z').replace(/\bQ\b/g, 'o').replace(/\bF\b/g, 'f').replace(/\bP\b/g, 'n');
    const rename = (e: Record<string, number>) => { const m: Record<string, string> = { rho: 'q', E: 'j', A: 'w', V: 'z', Q: 'o', F: 'f', P: 'n' }; return Object.fromEntries(Object.entries(e).map(([k, v]) => [m[k] ?? k, v])); };
    for (const c of UNIT_CASES) {
      const goal = QUANTITIES[c.target]!.dim;
      const fits = (tex: string) => ([[3, 1, 1], [1, 3, 1], [1, 1, 3]] as const).every((k) => { const a = val(tidy(tex), rename(env(k))) / val(tidy(tex), rename(env([1, 1, 1]))); return Math.abs(a - k[0] ** goal[0] * k[1] ** goal[1] * k[2] ** goal[2]) < 1e-6 * Math.max(1, a); });
      expect(fits(c.right.tex), c.right.tex).toBe(true);
      expect(c.wrong.length).toBeGreaterThanOrEqual(2);
      for (const w of c.wrong) expect(fits(w.tex), `${c.target}: ${w.tex}`).toBe(false);
    }
    for (const cs of Object.values(FIT_CASES)) for (const c of cs) expect(dimOf({ ...(c.fixed ? { [c.fixed]: 1 } : {}), [c.x[0]]: c.x[1], [c.y[0]]: c.y[1] })).toEqual(QUANTITIES[c.target]!.dim);
    each('gr.unit-formula', (e) => expect(e.choice.options.filter((o: any) => o.correct)).toHaveLength(1));
  });
});

describe('Kann das stimmen?', () => {
  it('das richtige Ergebnis stimmt, keine falsche Zahl liegt daneben', () => {
    for (const d of [1, 2, 3, 4, 5] as const) for (const make of CLAIMS[d]) for (let s = 1; s <= 200; s++) {
      const c = make(createRng(s));
      if (!c) continue;
      const n = [...c.text.replaceAll('{,}', '.').replace(/(\d),(\d)/g, '$1.$2').matchAll(/\d+(?:\.\d+)?/g)].map((x) => Number(x[0]));
      const t = c.text;
      const v = /Jacke/.test(t) ? n[0]! * (1 - n[1]! / 100) : /Messwerte/.test(t) ? (n[0]! + n[1]! + n[2]! + n[3]!) / 4 : /Was ergibt/.test(t) ? n[0]! * n[1]! : /Draht/.test(t) ? n[0]! / n[1]! : /Platz/.test(t) ? Math.hypot(n[0]!, n[1]!) : /Pumpe/.test(t) ? n[0]! * n[1]! : /Widerst/.test(t) ? 1 / (1 / n[0]! + 1 / n[1]!) : /gemischt/.test(t) ? (n[0]! * n[1]! + n[2]! * n[3]!) / (n[0]! + n[2]!) : /zurück/.test(t) ? 2 / (1 / n[0]! + 1 / n[1]!) : n[0]! * (1 + n[2]! / 100) ** n[1]!;
      expect(c.right, t).toBeCloseTo(v, 1);
      expect(new Set([c.right, ...c.wrong.map((w) => w[0])]).size, t).toBe(4);
      for (const [w] of c.wrong) expect(Math.abs(w - c.right) / Math.max(c.right, 0.01), `${t} ${w}`).toBeGreaterThan(/wachsen/.test(t) ? 0.005 : 0.02); // ohne Zinseszins liegt man absichtlich knapp darunter
      const [lo, hi] = [Math.min(...c.wrong.map((w) => w[0])), Math.max(...c.wrong.map((w) => w[0]))];
      if (!/Pumpe/.test(t)) expect(lo < c.right && hi > c.right, t).toBe(true);
    }
  });
  it('jede Formelaufgabe hat drei verschiedene falsche Vorschläge und je Stufe genug Auswahl', () => {
    for (const c of FORMULA_CHECKS) expect(new Set([c.right, ...c.wrong.map((w) => w[0])]).size).toBe(4);
    for (const d of [2, 3, 4, 5]) expect(FORMULA_CHECKS.filter((c) => c.level === d).length).toBeGreaterThanOrEqual(5);
  });
  it('die richtigen Formeln bestehen ihre bekannten Fälle, die falschen fallen auf', () => {
    const by = (part: string) => FORMULA_CHECKS.find((c) => c.text.includes(part))!;
    const cases: [string, [Record<string, number>, number][]][] = [
      ['Umfang', [[{ a: 1, b: 1 }, 4], [{ a: 2, b: 5 }, 14]]], ['1+2+3', [[{ n: 1 }, 1], [{ n: 2 }, 3]]], ['Zaun', [[{ n: 1 }, 2], [{ n: 2 }, 3]]], ['Mitte zwischen', [[{ a: 4, b: 4 }, 4]]],
      ['gesenkt', [[{ P: 200, p: 0 }, 200], [{ P: 200, p: 100 }, 0]]], ['Feier', [[{ n: 2 }, 1], [{ n: 3 }, 3]]], ['Kette', [[{ n: 1 }, 0], [{ n: 3 }, 2]]], ['Ring', [[{ R: 2, r: 2 }, 0], [{ R: 2, r: 0 }, 4 * Math.PI], [{ R: 2, r: 1 }, 3 * Math.PI]]],
      ['Trapez', [[{ a: 3, c: 3, h: 2 }, 6], [{ a: 3, c: 0, h: 2 }, 3]]], ['andere \\(b\\) Stunden', [[{ a: 6, b: 6 }, 3], [{ a: 6, b: 1e9 }, 6]]], ['Zinssatz', [[{ K: 100, p: 0.1, n: 0 }, 100], [{ K: 100, p: 0, n: 3 }, 100], [{ K: 100, p: 0.1, n: 2 }, 121]]],
      ['Durchschnittsgeschwindigkeit', [[{ a: 5, b: 5 }, 5], [{ a: 5, b: 0 }, 0]]], ['Hebel', [[{ F: 7, a: 2, b: 2 }, 7], [{ F: 7, a: 4, b: 2 }, 14]]], ['Hohlkugel', [[{ R: 2, r: 2 }, 0], [{ R: 2, r: 0 }, (32 * Math.PI) / 3]]], ['Akku', [[{ U: 5, t: 0, T: 2 }, 0], [{ U: 5, t: 90, T: 2 }, 5]]],
    ];
    const clean = (t: string) => t.replace(/\\left|\\right/g, '');
    for (const [part, tests] of cases) {
      const c = by(part);
      const near = (tex: string) => tests.every(([env, want]) => { const v = val(clean(tex), env); return Number.isFinite(v) && Math.abs(v - want) < 1e-3; });
      expect(near(c.right), `${part}: ${c.right}`).toBe(true);
      for (const [w] of c.wrong) expect(near(w), `${part}: ${w}`).toBe(false);
    }
  });
});

it('Neunerprobe', () => {
  each('gr.nines-root', (e) => expect(vals(e)[0]).toBe(Number(/von (\d+)/.exec(e.instruction)![1]) % 9));
  each('gr.nines-check', (e, d) => {
    const [, a, b, r] = /(\d+)\\cdot (\d+)=(.*?)\\\)/.exec(e.instruction)! as unknown as [string, string, string, string];
    const p = Number(a) * Number(b);
    if (d === 5) {
      const digit = vals(e)[0]!;
      expect(Number(r.replace('\\square ', String(digit)))).toBe(p);
      expect(digit).toBeGreaterThan(0);
      expect(digit).toBeLessThan(9);
    } else {
      expect(vals(e)).toEqual([p % 9, Number(r) % 9]);
      expect(e.table.solution.includes('sicher falsch')).toBe(p !== Number(r));
      if (p !== Number(r)) expect(p % 9).not.toBe(Number(r) % 9);
    }
  });
  each('gr.nines-pick', (e) => {
    const [a, b] = inner(e.instruction)[0]!.split('\\cdot ').map(Number) as [number, number];
    expect(Number(inner(right(e).text)[0])).toBe(a * b);
    for (const o of e.choice.options) if (!o.correct) { const x = Number(inner(o.text)[0]); expect(x % 9).not.toBe((a * b) % 9); expect(x % 10).toBe((a * b) % 10); }
  });
});

it('Vorzahlen ergeben 0', () => {
  each('eq.sum-zero-roots', (e, d) => {
    if (d === 5) return expect(val(inner(e.instruction)[1]!.replace('=0', ''), { k: vals(e)[0]!, x: 1 })).toBeCloseTo(0);
    const f = inner(e.instruction)[0]!.replace('=0', '');
    const [u, v] = vals(e) as [number, number];
    for (const x of [u, v]) expect(val(f, { x }), `${f} ${x}`).toBeCloseTo(0, 6);
    expect(Math.abs(u)).toBe(1);
    expect(u).not.toBe(v);
    if (d < 4) expect(u).toBe(1);
  });
  each('eq.sum-zero-spot', (e) => { for (const o of e.choice.options) expect(Math.abs(val(inner(o.text)[0]!.replace('=0', ''), { x: 1 })) < 1e-9, o.text).toBe(o.correct); });
});

it('Wurzel-Leiter', () => {
  const rad = (g: number) => (g * Math.PI) / 180;
  each('fn.ladder-value', (e, d) => {
    const [, fn, angle] = /\\(sin|cos)(\d+)?/.exec(e.instruction.replace('\\alpha', ''))! as unknown as [string, 'sin' | 'cos', string];
    if (d === 5) return expect(Math[fn](rad(vals(e)[0]!))).toBeCloseTo(Math.sqrt(Number(/sqrt\{(\d)/.exec(e.instruction)![1])) / 2, 9);
    const w = Math[fn](rad(Number(angle)));
    if (d === 4) return expect(vals(e)[0]).toBeCloseTo(w * Number(/mit (\d+) N/.exec(e.instruction)![1]), 6);
    const [n, v = 1] = vals(e);
    expect((v * Math.sqrt(n!)) / 2, e.instruction).toBeCloseTo(w, 9);
  });
  each('fn.ladder-pick', (e) => { const [, fn, a] = /\\(sin|cos|tan)(\d+)/.exec(e.choice.question)! as unknown as [string, 'sin' | 'cos' | 'tan', string]; for (const o of e.choice.options) expect(Math.abs(val(inner(o.text)[0]!) - Math[fn](rad(Number(a)))) < 1e-9, `${e.choice.question} ${o.text}`).toBe(o.correct); });
});

describe('Ungerades fällt weg', () => {
  const area = (f: string, a: number, b: number): number => { const t = parseLatex(f); const n = 4000; let s = 0; for (let i = 0; i < n; i++) s += evalFloat(t, { x: a + ((i + 0.5) * (b - a)) / n })!; return (s * (b - a)) / n; };
  const read = (l: string) => /\\int_(?:\{?(-?\d)\}?)\^\{(\d)\}(.*?)(?:\\,)?dx/.exec(l)!;
  it('Werte mit der Mittelpunktsregel', () => {
    each('it.odd-zero-value', (e, d) => { const [, a, b, f] = read(e.instruction) as unknown as string[]; const v = area((d === 5 ? f!.replace('q', String(vals(e)[0])) : f!).replace(/\\left|\\right/g, ''), Number(a), Number(b)); expect(Math.abs(v - (d === 5 ? Number(/=(\d+)/.exec(e.instruction)![1]) : vals(e)[0]!)), e.instruction).toBeLessThan(2e-3 * Math.max(1, Math.abs(v))); }, 25);
  });
  it('nur eine Auswahl ist 0', () => {
    for (const [k, fs] of Object.entries(SPOT)) for (const f of fs) { const [p, q] = [val(f, { x: 0.7 }), val(f, { x: -0.7 })]; expect(k === 'odd' ? Math.abs(p + q) < 1e-9 : k === 'even' ? Math.abs(p - q) < 1e-9 : Math.abs(p + q) > 1e-3 && Math.abs(p - q) > 1e-3, f).toBe(true); }
    each('it.odd-zero-spot', (e) => { for (const o of e.choice.options) { const [, a, b, f] = read(inner(o.text)[0]!) as unknown as string[]; expect(Math.abs(area(f!.replace(/\\left|\\right/g, ''), Number(a), Number(b))) < 1e-6, o.text).toBe(o.correct); } }, 25);
  });
});

it('Trick-Blick: jede Stufe hat genug verträgliche Tricks, und die Zeichen stimmen', () => {
  for (const [tricks, pools] of [[NUMBER_TRICKS, NUMBER_POOLS], [HIGHER_TRICKS, HIGHER_POOLS]] as const) {
    const ids = tricks.map((t) => t.id);
    for (const p of Object.values(pools)) for (const id of p) expect(ids).toContain(id);
    for (const t of tricks) { expect(Object.values(pools).slice(0, 4).some((p) => p.includes(t.id)), t.id).toBe(true); for (const c of t.clash ?? []) expect(ids).toContain(c); }
  }
  const task = (id: string, s: number) => NUMBER_TRICKS.find((t) => t.id === id)!.task(createRng(s));
  for (let s = 1; s <= 200; s++) {
    const pair = (id: string) => inner(task(id, s))[0]!.split('\\cdot ').map(Number) as [number, number];
    const [a, b] = pair('conjugate'); expect(((a + b) / 2) % 10).toBe(0);
    const [c, d] = pair('teens'); expect(c > 10 && d < 20 && c + d !== 30).toBe(true);
    expect(pair('times-25')[1] % 4).toBe(0);
    const [x, y] = [...task('triples', s).matchAll(/\((\d+)\\/g)].map((m) => Number(m[1])); expect(Number.isInteger(Math.hypot(x!, y!))).toBe(true);
    const mid = inner(task('middle', s))[0]!; const q = -val(mid, { x: 0 }); const p = (q + val(mid, { x: 1 }) - 1) / -2; expect(Number.isInteger(Math.sqrt(p * p + q)), mid).toBe(true);
    const sum = HIGHER_TRICKS.find((t) => t.id === 'sum-zero')!.task(createRng(s)); expect(val(inner(sum)[0]!.replace('=0', ''), { x: 1 })).toBe(0);
  }
});
