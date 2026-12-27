/** Rechnet die Aufgaben zu Differenzialgleichungen unabhängig nach: Lösungen werden schrittweise (Runge-Kutta) mit der Gleichung verglichen. */
import { describe, expect, it } from 'vitest';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { detectBugs } from '@core/cas/bugs/detect';
import { checkEquivalence } from '@core/cas/equivalence';
import { nextVisible, solvePath } from '@core/cas/rules/strategy';
import { steps } from '@core/knowledge/sheet-build';
import type { TopicSheet } from '@core/knowledge/sheet';
import { verifySheet } from '@core/knowledge/verify-sheet';
import { createRng } from '@core/learning/generator/rng';
import type { DifficultyLevel, ScratchpadExercise } from '@core/learning/types';
import { evalFloat } from '@core/math/evaluate';
import { toLatex } from '@core/math/latex';
import { odeText } from '@core/math/ode';
import type { DomainSpec, ExprNode } from '@core/math/types';
import { probe } from '../../app/services/probe';
import { DG_BUG_PATTERNS } from './bugs';
import { DG_GENERATORS, dgNumberPolicy } from './generators';
import { fieldEquations } from './labs/field';
import { explicit } from './rules';
import { generalTarget, particularTarget } from './target-forms';

const task = (rhs: string, at?: readonly [string, string], vary?: string): DomainSpec => ({ variables: [], ode: { rhs: parseLatex(rhs), ...(at ? { at: { x: parseLatex(at[0]), y: parseLatex(at[1]) } } : {}), ...(vary ? { vary } : {}) } });
const rel = (a: string, b: string, d: DomainSpec) => checkEquivalence(parseLatex(odeText(a, d.ode)), parseLatex(odeText(b, d.ode)), { domain: d }).relation;
const make = (slug: string, d: number, seed: number): ScratchpadExercise => DG_GENERATORS.find((x) => x.id === `dg.${slug}`)!.generate({ rng: createRng(seed), mode: 'scratchpad', difficulty: d as DifficultyLevel, policy: dgNumberPolicy(d as DifficultyLevel) }) as ScratchpadExercise;
type Values = Record<string, number>;
const each = (slug: string, levels: readonly number[], run: (t: string, v: Values, d: number) => void) => {
  for (const d of levels) for (let i = 0; i < 40; i++) {
    const e = make(slug, d, i * 131 + d);
    run(e.instruction.replaceAll('−', '-'), Object.fromEntries(e.table!.rowHeads.map((h, k) => { const c = e.table!.cells[k]![0]!; if (!('answer' in c)) throw new Error('leer'); return [h, c.answer.num / c.answer.den]; })), d);
  }
};
const near = (a: number, b: number, what: string, tol = 1e-4) => expect(Math.abs(a - b), `${what}: ${a} statt ${b}`).toBeLessThan(tol * Math.max(1, Math.abs(b)));
/** Runge-Kutta von x0 nach x1. */
const walk = (f: (x: number, y: number) => number, x0: number, y0: number, x1: number, n = 400): number => { const h = (x1 - x0) / n; let y = y0; for (let k = 0; k < n; k++) { const x = x0 + k * h; const a = f(x, y); const b = f(x + h / 2, y + (h * a) / 2); const c = f(x + h / 2, y + (h * b) / 2); const d = f(x + h, y + h * c); y += (h * (a + 2 * b + 2 * c + d)) / 6; } return y; };
const fn2 = (s: string) => { const n = parseLatex(s.replaceAll('{,}', '.')); return (x: number, y: number): number => evalFloat(n, { x, y, t: x, T: y }) as number; };
const inside = (t: string): string[] => [...t.matchAll(/\\\((.*?)\\\)/g)].map((m) => m[1]!);

describe('Zeilen vergleichen', () => {
  const D = task('x\\cdot y');
  it('jede Schreibweise desselben Wegs zählt', () => {
    for (const b of ['\\frac{dy}{dx}=xy', '\\frac{dy}{y}=x\\,dx', '\\frac{1}{y}dy=xdx', '\\int\\frac{dy}{y}=\\int x\\,dx', '\\ln|y|=\\frac{x^2}{2}+C', '\\ln y=\\frac{x^2}{2}+c', '|y|=e^{\\frac{x^2}{2}+C}', 'y=\\pm e^{\\frac{x^2}{2}+C}', 'y=C\\cdot e^{\\frac{x^2}{2}}', "\\frac{y'}{y}=x", 'y^{\\prime}(x)=x\\cdot y(x)', "y'-xy=0"]) expect(rel("y'=x\\cdot y", b, D), b).toBe('equivalent');
  });
  it('falsche und unvollständige Zeilen nicht', () => {
    for (const b of ['y=e^{\\frac{x^2}{2}}+C', 'y=C\\cdot e^{x^2}', '\\ln|y|=x^2+C', '\\int y\\,dy=\\int x\\,dx', "y'=x+y", 'y=C']) expect(rel("y'=x\\cdot y", b, D), b).toBe('not-equivalent');
    expect(rel("y'=x\\cdot y", 'y=5e^{\\frac{x^2}{2}}', D)).toBe('lost-solutions');
    expect(rel("y'=x\\cdot y", '\\ln|y|=\\frac{x^2}{2}', D)).toBe('lost-solutions');
  });
  it('Anfangswert: C und Kurve müssen passen', () => {
    const A = task('x-y', ['0', '4'], 'e^x');
    const G = 'y=x-1+C\\cdot e^{-x}';
    for (const [a, b] of [["y'+y=x", G], [G, '4=0-1+C\\cdot e^0'], [G, 'C=5'], ['4=-1+C', 'C=5'], ['C=5', 'y=x-1+5e^{-x}'], [G, 'y=x-1+5e^{-x}']] as const) expect(rel(a, b, A), b).toBe('equivalent');
    for (const [a, b] of [[G, 'C=4'], [G, 'y=x-1+4e^{-x}'], ['C=5', 'y=x+5e^{-x}']] as const) expect(rel(a, b, A), b).toBe('not-equivalent');
  });
  it('Variation und Störansatz: C(x), y_h und y_p sind erlaubte Zeilen', () => {
    const V = task('x-y', undefined, 'e^x');
    for (const b of ['y=C(x)\\cdot e^{-x}', "C'(x)\\cdot e^{-x}=x", "C'(x)=x\\cdot e^x", 'C(x)=\\int x\\cdot e^x\\,dx', 'C(x)=x\\cdot e^x-e^x+C', 'y=e^{-x}\\cdot\\int x\\cdot e^x\\,dx', 'y_h=C\\cdot e^{-x}', 'y_p=x-1']) expect(rel("y'+y=x", b, V), b).toBe('equivalent');
    for (const b of ["C'(x)=x", 'C(x)=x\\cdot e^x+C', 'y_h=C\\cdot e^x', 'y_p=x', 'y_h=x-1']) expect(rel("y'+y=x", b, V), b).toBe('not-equivalent');
    expect(rel('y=C(x)\\cdot e^{-x}', "C'(x)=x\\cdot e^x", V)).toBe('equivalent');
    expect(rel('y_p=x-1', 'y=x-1+C\\cdot e^{-x}', V)).toBe('equivalent');
  });
  it('fertig heißt: y allein, C nur ohne Anfangswert', () => {
    const g = (s: string) => generalTarget.check(parseLatex(s), {} as never)[0]?.message;
    const p = (s: string) => particularTarget.check(parseLatex(s), {} as never)[0]?.message;
    for (const s of ['y=C\\cdot e^{2x}', 'y=x-1+C\\cdot e^{-x}', 'y=\\frac{C}{x}', 'y=-\\frac{1}{x^2+C}']) expect(g(s), s).toBeUndefined();
    expect(g('y=e^{2x+C}')).toContain('Hochzahl');
    expect(g('y=5e^{2x}')).toContain('Konstante C');
    expect(g("y'=2y")).toContain('y′');
    expect(g('\\ln|y|=2x+C')).toContain('nach y');
    expect(p('y=5e^{2x}')).toBeUndefined();
    expect(p('y=C\\cdot e^{2x}')).toContain('Anfangswert');
  });
  it('erkennt die typischen Fehler, auch ein paar Zeilen später', () => {
    const bug = (a: string, b: string, d: DomainSpec) => detectBugs(parseLatex(a), parseLatex(b), 'equation', DG_BUG_PATTERNS, d)[0]?.mutation.patternId;
    expect(bug('\\ln|y|=\\frac{x^2}{2}+C', 'y=e^{\\frac{x^2}{2}}+C', D)).toBe('dg/constant-late');
    expect(bug("y'=x\\cdot y", 'y=\\frac{x^2}{2}\\cdot y+C', D)).toBe('dg/not-separated');
    expect(bug("y'+2y=0", 'y=C\\cdot e^{2x}', task('-2y'))).toBe('dg/sign-lost');
    expect(bug('80=C\\cdot e^0+20', 'C=80', task('-(y-20)', ['0', '80']))).toBe('dg/start-is-c');
    expect(bug("(y\\cdot e^x)'=e^{3x}", 'y\\cdot e^x=e^{3x}+C', task('e^{2x}-y'))).toBe('dg/variation-stop');
    expect(bug('y\\cdot e^x=e^{2x}+C', 'y=e^x+C', task('2e^x-y'))).toBe('dg/c-not-divided');
    expect(bug("y'+2y=6", 'y_p=6', task('6-2y'))).toBe('dg/stationary');
    expect(bug("y'+2y=6", 'y=6+C\\cdot e^{-2x}', task('6-2y'))).toBe('dg/stationary');
    expect(bug("y'=-2(y-20)", 'y=C\\cdot e^{-2x}', task('-2(y-20)'))).toBe('dg/room-forgotten');
  });
  it('Probe zeigt verlangte und tatsächliche Steigung', () => {
    const start = parseLatex("y'=x\\cdot y");
    const ok = probe(start, parseLatex('y=C\\cdot e^{\\frac{x^2}{2}}'), D);
    const bad = probe(start, parseLatex('y=C\\cdot e^{x^2}'), D);
    expect(ok.kind === 'terms' && ok.field && ok.rows.length === 2 && ok.rows.every((r) => r.equal)).toBe(true);
    expect(bad.kind === 'terms' && bad.rows.some((r) => !r.equal)).toBe(true);
  });
  it('Themenkarten: Eine falsche Zeile im Lösungsweg fällt auf', () => {
    const sheet = (...l: string[]) => ({ id: 'x', sections: [{ title: 'x', blocks: [steps('x', l)] }] }) as unknown as TopicSheet;
    expect(verifySheet(sheet("y'=2y", '→ y(0)=5', 'y=C\\cdot e^{2x}', 'C=5', 'y=5e^{2x}'))).toEqual([]);
    expect(verifySheet(sheet("T'=-0{,}1(T-20)", '\\ln|T-20|=-0{,}1t+C', 'T=20+C\\cdot e^{-0{,}1t}'))).toEqual([]);
    expect(verifySheet(sheet("y'=2y", 'y=C\\cdot e^{3x}'))).toHaveLength(1);
    expect(verifySheet(sheet("y'=2y", '→ y(0)=5', 'y=C\\cdot e^{2x}', 'y=4e^{2x}'))).toHaveLength(1);
  });
});

describe('Lösungswege', () => {
  const LINES = ['separate-lines', 'initial-lines', 'homogeneous-lines', 'variation-lines', 'ansatz-lines'];
  it('enden in einer Funktion, die der Gleichung folgt und durch den Startpunkt geht', () => {
    for (const slug of LINES) {
      const g = DG_GENERATORS.find((x) => x.id === `dg.${slug}`)!;
      for (const d of g.difficulties) for (let i = 0; i < 25; i++) {
        const e = make(slug, d, i * 77 + d);
        const what = `${slug} ${d}: ${e.start.latex}`;
        const ode = e.domain.ode!;
        // die Aufgabe, wie sie dasteht, sagt dasselbe wie y' = rhs
        expect(checkEquivalence(e.start.ast, { kind: 'op', op: 'Equal', args: [parseLatex("y'"), ode.rhs] } as ExprNode, { domain: { variables: [], ode: { rhs: ode.rhs } } }).relation, what).toBe('equivalent');
        const end = e.reference.at(-1)!.term.ast;
        expect((ode.at ? particularTarget : generalTarget).check(end, {} as never), what).toEqual([]);
        const y = (x: number): number => evalFloat(explicit(end)!, { x, C: 1.5 }) as number;
        const [a, b] = [0.4, 0.45];
        if (![y(a), y(b)].every((v) => Number.isFinite(v) && Math.abs(v) < 1e4)) continue;
        near(walk((x, v) => evalFloat(ode.rhs, { x, y: v }) as number, a, y(a), b), y(b), `${what} → ${toLatex(end)}`, 2e-3);
        if (ode.at) near(y(evalFloat(ode.at.x, {})!), evalFloat(ode.at.y, {})!, what);
        for (const s of e.reference) expect(s.term.latex, what).not.toMatch(/NaN|undefined|--/);
      }
    }
  });
  it('Hinweise führen auch von eigenen Zeilen ans Ziel', () => {
    const e = make('separate-lines', 1, 5);
    const g = DG_GENERATORS.find((x) => x.id === 'dg.separate-lines')!;
    const rules = g.strategyFor!(task('6x\\cdot y'));
    for (const own of ["\\frac{y'}{y}=6x", '\\ln y=3x^2+C', '2\\ln|y|=6x^2+C', '|y|=e^{3x^2+C}']) {
      const app = nextVisible(parseLatex(own), rules);
      expect(app, own).toBeDefined();
      expect(rel(own, toLatex(app!.result), task('6x\\cdot y')), own).toBe('equivalent');
      expect(toLatex(solvePath(parseLatex(own), rules).at(-1)!.ast), own).toBe('y=Ce^{3x^{2}}');
    }
    expect(e.reference.length).toBeGreaterThan(2);
  });
});

describe('Werte', () => {
  it('Probe-Zahlen', () => {
    const prime2 = (f: (x: number) => number, x: number, h = 1e-3) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
    const f1 = (s: string) => (x: number): number => evalFloat(parseLatex(s), { x }) as number;
    const d1 = (f: (x: number) => number, x: number, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
    each('check-number', [1], (t, v) => { const y = f1(inside(t)[0]!.slice(2)); near(d1(y, 0.1), v.k! * y(0.1), t); });
    each('check-number', [2], (t, v) => { const y = f1(inside(t)[0]!.slice(2)); near(1.3 * d1(y, 1.3), v.k! * y(1.3), t); });
    each('check-number', [3], (t, v) => { const y = f1(inside(t)[0]!.slice(2)); const a = Number(/\+(\d+)y=S/.exec(t)![1]); near(d1(y, 0.2) + a * y(0.2), v.S!, t); });
    each('check-number', [4], (t, v) => { const [, b, c] = /y''([+-]\d*)?y'([+-]\d*)y=0/.exec(t) ?? []; const num = (s: string | undefined) => (s === undefined ? 0 : s === '+' ? 1 : s === '-' ? -1 : Number(s)); if (b === undefined) return; for (const r of [v.r_1!, v.r_2!]) near(r * r + num(b) * r + num(c), 0, t); });
    each('check-number', [5], (t, v) => { const y = f1(inside(t)[0]!.slice(2)); near(prime2(y, 0.3), -v.k! * y(0.3), t, 1e-2); });
  });
  it('C, Hochzahlen, Variation, Störansatz', () => {
    const at = (s: string, env: Record<string, number>) => evalFloat(parseLatex(s.replace(/^y=/, '')), env) as number;
    each('initial-constant', [1, 3], (t, v) => { const [g, p] = inside(t); const [, x, y] = /y\((-?\d+)\)=(-?\d+)/.exec(p!)!; near(at(g!, { x: Number(x), C: v.C! }), Number(y), t); });
    each('initial-constant', [5], (t, v) => { const [g, p] = inside(t); const [, x, y] = /\((-?\d+)\\mid (.*)\)$/.exec(p!)!; near(at(g!, { x: Number(x), C: v.C! }), evalFloat(parseLatex(y!), {})!, t); });
    each('homogeneous-value', [1], (t, v) => { const m = /(\d+)y'([+-]\d*)y=0/.exec(t)!; const b = m[2] === '+' ? 1 : m[2] === '-' ? -1 : Number(m[2]); near(Number(m[1]) * v.k! + b, 0, t); });
    each('variation-steps', [5], (t, v) => { const s = /y'\+(.*?)=(.*)/.exec(inside(t)[0]!)!; const y = (x: number) => v.r! * x * x; near((y(1.3001) - y(1.2999)) / 2e-4 + fn2(s[1]!)(1.3, y(1.3)), fn2(s[2]!)(1.3, 0), t, 1e-3); });
    each('ansatz-values', [1, 2, 3], (t, v, d) => { const m = /y'\+(\d+)y=(.*)/.exec(inside(t)[0]!)!; const y = d === 1 ? () => v.A! : d === 2 ? (x: number) => v.A! * x + v.B! : (x: number) => v.A! * at(/e\^\{.*\}/.exec(inside(t)[1]!)![0], { x }); near((y(0.3001) - y(0.2999)) / 2e-4 + Number(m[1]) * y(0.3), fn2(m[2]!)(0.3, 0), t, 1e-3); });
  });
  it('Abkühlen und Laden: schrittweise nachgerechnet', () => {
    const run = (end: number, start: number, half: number, t: number) => walk((_x, y) => -(Math.LN2 / half) * (y - end), 0, start, t);
    each('apply-cool', [2], (t, v) => { const [s, u, h, T] = [...t.matchAll(/(\d+) (?:°C|Minuten)/g)].map((m) => Number(m[1])) as [number, number, number, number]; near(run(u, s, h, T), v.T!, t); });
    each('apply-cool', [3], (t, v) => { const [U, h, T] = [/an (\d+) Volt/, /Alle (\d+) Sek/, /nach (\d+) Sek/].map((r) => Number(r.exec(t)![1])) as [number, number, number]; near(run(U, 0, h, T), v.U!, t); });
    each('apply-cool', [5], (t, v) => { const [s, u, h, , z] = [...t.matchAll(/(\d+) (?:°C|Minuten)/g)].map((m) => Number(m[1])) as [number, number, number, number, number]; near(run(u, s, h, v.t!), z, t); near(v['T_{\\text{Ende}}']!, u, t); });
    each('apply-cool', [1], (t, v) => { const m = /T'=(.*?)\\\)/.exec(t)!; near(fn2(m[1]!)(0, Number(/hat (\d+) °C/.exec(t)![1])), v["T'"]!, t); });
    each('apply-cool', [4], (t, v) => { const m = /([yv])'=(.*?)\\\)/.exec(t)!; const f = fn2(m[2]!.replaceAll('v', 'y')); const [end, now] = Object.values(v) as [number, number]; near(f(0, end), 0, t); near(f(0, Number((/gerade (\d+) (?:Liter|m)/.exec(t))![1])), now, t); });
  });
  it('Lab: Kurven folgen dem Feld', () => {
    for (const e of fieldEquations) for (const y0 of [-2, 0.5, 6]) {
      const f = fn2(e.rhs);
      near(walk(f, 0, y0, 6), e.end(y0), e.name, 2e-2);
      near(fn2(e.solution(e.start(y0)).replaceAll('{,}', '.'))(3, 0), walk(f, 0, y0, 3), e.name, 1e-2);
    }
  });
});
