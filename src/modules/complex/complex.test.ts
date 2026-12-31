/** Rechnet die Aufgaben zu komplexen Zahlen und Schwingungen unabhängig nach: eigene Rechnung mit Paaren, Differenzialgleichungen numerisch eingesetzt. */
import { describe, expect, it } from 'vitest';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { detectBugs } from '@core/cas/bugs/detect';
import type { TargetFormId } from '@core/cas/types';
import { checkEquivalence } from '@core/cas/equivalence';
import { nextVisible, solvePath } from '@core/cas/rules/strategy';
import { createRng } from '@core/learning/generator/rng';
import type { DifficultyLevel, ScratchpadExercise } from '@core/learning/types';
import { complexSolutions, evalComplex } from '@core/math/complex';
import { evalFloat } from '@core/math/evaluate';
import { SCHEMES } from '@core/city';
import { checkNotes, contextOf } from '../../app/services/notes';
import { probe } from '../../app/services/probe';
import { CX_BUG_PATTERNS } from './bugs';
import { CX_GENERATORS, cxNumberPolicy } from './generators';
import { pointerLab } from './labs/pointer';
import { ARITH, CX_RULES, QUADRATIC, complexDomain } from './rules';
import { cartesianTarget, solutionsTarget } from './target-forms';

const T = complexDomain();
const E = complexDomain(true);
const rel = (a: string, b: string, d = T) => checkEquivalence(parseLatex(a), parseLatex(b), { domain: d }).relation;
const make = (slug: string, d: number, seed: number): ScratchpadExercise => CX_GENERATORS.find((x) => x.id === `cx.${slug}`)!.generate({ rng: createRng(seed), mode: 'scratchpad', difficulty: d as DifficultyLevel, policy: cxNumberPolicy(d as DifficultyLevel) }) as ScratchpadExercise;
type Values = Record<string, number>;
const each = (slug: string, levels: readonly number[], run: (t: string, v: Values, d: number) => void) => {
  for (const d of levels) for (let i = 0; i < 60; i++) {
    const e = make(slug, d, i * 131 + d);
    run(e.instruction.replaceAll('−', '-'), Object.fromEntries(e.table!.rowHeads.map((h, k) => { const c = e.table!.cells[k]![0]!; if (!('answer' in c)) throw new Error('leer'); return [h.replace(/^\\\(|\\\)$/g, ''), c.answer.num / c.answer.den]; })), d);
  }
};
type P = readonly [number, number];
const mul = ([a, b]: P, [c, d]: P): P => [a * c - b * d, a * d + b * c];
const pow = (z: P, n: number): P => (n === 0 ? [1, 0] : mul(z, pow(z, n - 1)));
/** „3-2i“, „-i“, „4“ → Paar */
const pair = (s: string): P => { const t = s.replace(/[()]/g, ''); const m = /^(-?\d+)?(?:([+-]?)(\d*)i)?$/.exec(t.endsWith('i') && !/^-?\d+[+-]/.test(t) ? `0${t.startsWith('-') ? '' : '+'}${t}` : t); if (!m) throw new Error(s); return [Number(m[1] ?? 0), t.endsWith('i') ? Number(`${m[2]}${m[3] || 1}`) : 0]; };
const maths = (t: string): string[] => [...t.matchAll(/\\\((.*?)\\\)/g)].map((m) => m[1]!);
/** Zahl vor einem Zeichen: „-3y'“ → −3 */
const coef = (eq: string, unit: string): number => { const m = new RegExp(`([+-]?)(\\d*)\\\\?,?${unit}(?!')`).exec(eq); return m ? Number(`${m[1]}${m[2] || 1}`) : 0; };
const ode = (eq: string) => { const m = /^(\d*)y''(.*?)=(.*)$/.exec(eq)!; const rest = m[2]!; return { m: Number(m[1] || 1), p: coef(rest, "y'"), q: coef(rest.replace(/[+-]?\d*y'/, ''), 'y'), right: m[3]! }; };
/** m·y″ + p·y′ + q·y − rechts an einer Stelle, Ableitungen als Differenzenquotient. */
const residual = (y: (x: number) => number, o: ReturnType<typeof ode>, x: number): number => { const h = 1e-3; const [a, b, c] = [y(x - h), y(x), y(x + h)]; return (o.m * (a - 2 * b + c)) / h ** 2 + (o.p * (c - a)) / (2 * h) + o.q * b - (evalFloat(parseLatex(o.right), { x }) ?? NaN); };
const solves = (y: (x: number) => number, o: ReturnType<typeof ode>): boolean => [0.13, 0.61, 1.07].every((x) => Math.abs(residual(y, o, x)) <= 2e-3 * Math.max(1, Math.abs(y(x)) * (Math.abs(o.q) + Math.abs(o.p) + 60), Math.abs(evalFloat(parseLatex(o.right), { x }) ?? 0)));
const rad = (d: number) => (d * Math.PI) / 180;

describe('Zeile für Zeile', () => {
  it.each(['arith-lines', 'divide-lines', 'quadratic-lines'])('%s: Jeder Weg endet in der Zielform, jede Zeile stimmt', (slug) => {
    const g = CX_GENERATORS.find((x) => x.id === `cx.${slug}`)!;
    const eq = slug === 'quadratic-lines';
    const seen = new Set<string>();
    for (const d of [1, 2, 3, 4, 5]) for (let i = 0; i < 80; i++) {
      const e = make(slug, d, i * 53 + d);
      seen.add(e.start.latex);
      const path = solvePath(e.start.ast, g.strategy);
      const lines = [e.start.ast, ...path.map((s) => s.ast)];
      for (let k = 1; k < lines.length; k++) expect(checkEquivalence(lines[k - 1]!, lines[k]!, { domain: e.domain }).relation, `${e.start.latex} Zeile ${k}`).toBe('equivalent');
      expect((eq ? solutionsTarget : cartesianTarget).check(lines.at(-1)!, e.targetForms[0]!), e.start.latex).toEqual([]);
      if (!eq) { const [a, b] = [evalComplex(lines[0]!)!, evalComplex(lines.at(-1)!)!]; expect(Math.hypot(a.re - b.re, a.im - b.im)).toBeLessThan(1e-9); }
      else {
        // Einsetzen in die Ausgangsgleichung
        for (const z of complexSolutions(lines.at(-1)!, 'z')!) { const [l, r] = (lines[0] as unknown as { args: never[] }).args.map((s) => evalComplex(s, { z })!); expect(Math.hypot(l!.re - r!.re, l!.im - r!.im)).toBeLessThan(1e-6); }
        expect(complexSolutions(lines[0]!, 'z')).toHaveLength(2);
      }
    }
    expect(seen.size).toBeGreaterThan(150);
  });
  it('andere richtige Schreibweisen gelten, falsche nicht', () => {
    for (const [a, b] of [['(2+3i)(1-i)', '5+i'], ['(2+3i)(1-i)', 'i+5'], ['\\frac{4+2i}{1+i}', '3-i'], ['(1+i)^8', '16'], ['2e^{i\\frac{\\pi}{3}}', '1+\\sqrt{3}i'], ['\\sqrt{-9}', '3i'], ['i^{23}', '-i'], ['\\frac{1}{i}', '-i']] as const) expect(rel(a, b), `${a} ${b}`).toBe('equivalent');
    for (const [a, b] of [['(2+3i)(1-i)', '-1+i'], ['\\sqrt{-9}', '3'], ['(2+i)^2', '3']] as const) expect(rel(a, b), `${a} ${b}`).toBe('not-equivalent');
    for (const [a, b] of [['z^2+4z+13=0', 'z=-2\\pm 3i'], ['z^2+4z+13=0', '(z+2)^2=-9'], ['z^2+4z+13=0', 'z+2=\\pm 3i'], ['z^2=-9', 'z=3i\\lor z=-3i'], ['z^2+4z+13=0', 'z=-2-3i\\lor z=-2+3i']] as const) expect(rel(a, b, E), `${a} ${b}`).toBe('equivalent');
    expect(rel('z^2=-9', 'z=3i', E)).toBe('lost-solutions');
    expect(rel('z^2=-9', 'z=\\pm 3', E)).toBe('not-equivalent');
  });
  it('Zielform: i im Nenner, unfertige Brüche und nicht zusammengefasste Teile fallen auf', () => {
    for (const s of ['5+i', '-3i', '\\frac{3}{5}+\\frac{4}{5}i', '\\frac{3i}{2}', '0{,}5-2i', '7']) expect(cartesianTarget.check(parseLatex(s), { id: 'cx/cartesian' as TargetFormId }), s).toEqual([]);
    for (const s of ['\\frac{6-2i}{2}', '2+i+3', '3i^2', '(1+i)^2', '\\frac{1}{i}', '\\frac{2}{4}+i']) expect(cartesianTarget.check(parseLatex(s), { id: 'cx/cartesian' as TargetFormId }).length, s).toBe(1);
    expect(solutionsTarget.check(parseLatex('z=-2\\pm 3i'), { id: 'cx/solutions' as TargetFormId })).toHaveLength(0);
  });
  it('Denkfehler werden erkannt', () => {
    const find = (a: string, b: string, kind: 'expression' | 'equation' = 'expression') => detectBugs(parseLatex(a), parseLatex(b), kind, CX_BUG_PATTERNS, kind === 'equation' ? E : T)[0]?.mutation.patternId;
    expect(find('(2+3i)(1-i)', '-1+i')).toBe('cx/i-squared');
    expect(find('8+4i-4i^2', '4+4i')).toBe('cx/i-squared');
    expect(find('(2+3i)^2', '-5')).toBe('cx/square-split');
    expect(find('\\frac{4+2i}{1+i}', '\\frac{4+2i}{2}')).toBe('cx/conj-below-only');
    expect(find('z^2+4z+13=0', 'z=-2\\pm 3', 'equation')).toBe('cx/minus-lost');
    expect(find('z=-2\\pm\\sqrt{-9}', 'z=-2\\pm 3', 'equation')).toBe('cx/minus-lost');
  });
  it('eigene Zeilen kommen mit einem Tipp weiter', () => {
    for (const s of ['5+3+i', '\\frac{6-2i}{2}', '4-9i^2', '3\\cdot 2i+4']) expect(nextVisible(parseLatex(s), ARITH), s).toBeDefined();
    for (const s of ['z^2+4z=-13', 'z=-2\\pm\\sqrt{4-13}', '2z^2+8=0']) expect(nextVisible(parseLatex(s), QUADRATIC), s).toBeDefined();
    expect(new Set(CX_RULES.map((r) => r.id)).size).toBe(CX_RULES.length);
  });
});

describe('Zahlenwerte, unabhängig nachgerechnet', () => {
  it('Konjugieren, Zahlenebene, Betrag, Winkel', () => {
    each('conjugate-values', [1], (t, v) => { const [a, b] = pair(maths(t)[0]!); expect([v['\\text{Realteil}'], v['\\text{vor }i']]).toEqual([a, -b]); });
    each('conjugate-values', [2], (t, v) => { const [x, y] = maths(t)[0]!.split('\\cdot ').map(pair) as [P, P]; expect(mul(x, y)).toEqual([v['\\text{Produkt}'], 0]); });
    each('conjugate-values', [3], (t, v) => { const a = Number(/Realteil (-?\d+)/.exec(t)![1]); const n = Number(/=(\d+)/.exec(t)![1]); expect(a * a + v['\\text{vor }i']! ** 2).toBe(n); expect(v['\\text{vor }i']).toBeGreaterThan(0); });
    each('plane-modulus', [1, 2], (t, v) => expect(Math.hypot(...pair(maths(t)[0]!))).toBeCloseTo(v['|z|']!, 9));
    each('plane-modulus', [3], (t, v) => { const [x, y] = maths(t)[0]!.split('\\cdot ').map(pair) as [P, P]; expect(Math.hypot(...mul(x, y))).toBeCloseTo(v['\\text{Betrag}']!, 7); });
    each('plane-modulus', [4], (t, v) => { const [x, y] = maths(t).map(pair) as [P, P]; expect(Math.hypot(x[0] - y[0], x[1] - y[1])).toBeCloseTo(v['\\text{Abstand}']!, 9); });
    each('plane-angle', [1, 2, 3], (t, v) => { const w = evalComplex(parseLatex(maths(t)[0]!))!; const r = Math.hypot(w.re, w.im); const a = rad(v['\\varphi\\text{ in Grad}']!); expect(a).toBeLessThan(2 * Math.PI); expect(r * Math.cos(a)).toBeCloseTo(w.re, 7); expect(r * Math.sin(a)).toBeCloseTo(w.im, 7); });
    each('plane-angle', [4], (t, v) => { const a = rad(Number(/(\d+)\^/.exec(t)![1])); expect(Math.sin(rad(v['\\overline{z}']!))).toBeCloseTo(-Math.sin(a), 9); expect(Math.cos(rad(v['\\overline{z}']!))).toBeCloseTo(Math.cos(a), 9); expect(Math.cos(rad(v['-z']!))).toBeCloseTo(-Math.cos(a), 9); expect(Math.sin(rad(v['-z']!))).toBeCloseTo(-Math.sin(a), 9); });
  });
  it('Polarform, Potenzen, Wurzeln', () => {
    each('polar-to-cart', [1, 2, 3, 4, 5], (t, v) => { const w = evalComplex(parseLatex(maths(t)[0]!))!; expect(w.re).toBeCloseTo(v.a!, 7); expect(w.im).toBeCloseTo('n' in v ? v.n! * Math.sqrt(3) : v.b!, 7); });
    each('polar-multiply', [1, 2, 3], (t, v) => { const w = evalComplex(parseLatex(maths(t)[0]!))!; const [r, a] = [v['\\text{Länge}']!, rad(v['\\text{Winkel}']!)]; expect(a >= 0 && a < 2 * Math.PI).toBe(true); expect(w.re).toBeCloseTo(r * Math.cos(a), 6); expect(w.im).toBeCloseTo(r * Math.sin(a), 6); });
    each('polar-power', [2, 3], (t, v) => { const m = /^\((.*)\)\^\{(\d+)\}$/.exec(maths(t)[0]!)!; expect(pow(pair(m[1]!), Number(m[2]))).toEqual([v.a, v.b].map((x) => (x === 0 ? expect.closeTo(0) : x))); });
    each('polar-power', [4, 5], (t, v) => { const [r, a] = /z=(\d+).*?(\d+)\^\{\\circ/.exec(t)!.slice(1).map(Number) as [number, number]; const n = Number(/z\^(\d)/.exec(t)![1]); expect(v['\\text{Länge}']).toBe(r ** n); expect((a * n - v['\\text{Winkel}']!) % 360).toBe(0); expect(v['\\text{Winkel}']).toBeLessThan(360); });
    each('roots-circle', [2, 3, 4], (t, v) => { const m = /^z\^(\d)=(.*)$/.exec(maths(t)[0]!)!; const w = evalComplex(parseLatex(m[2]!))!; for (const f of ['\\varphi_1', '\\varphi_2']) { const a = rad(v[f]! * Number(m[1])); expect(v['\\text{Länge}']! ** Number(m[1]) * Math.cos(a)).toBeCloseTo(w.re, 6); expect(v['\\text{Länge}']! ** Number(m[1]) * Math.sin(a)).toBeCloseTo(w.im, 6); } expect(v['\\varphi_2']! - v['\\varphi_1']!).toBeCloseTo(360 / Number(m[1]), 9); expect(v['\\varphi_1']).toBeLessThan(360 / Number(m[1])); });
    each('quadratic-build', [2, 3], (t, v) => { const z = pair(maths(t)[1]!); const s = mul(z, z); expect([s[0] + v.p! * z[0] + v.q!, s[1] + v.p! * z[1]]).toEqual([0, 0]); });
  });
  it('Wechselstrom', () => {
    each('phasor-impedance', [1, 2, 3], (t, v, d) => { const n = [...t.replace(/\\\(Z=.*?\\\)/, '').matchAll(/(\d+)(?=i\\\) Ω| Ω)/g)].map((m) => Number(m[1])); if (d === 1) expect(Math.hypot(n[0]!, n[1]!)).toBeCloseTo(v['|Z|']!, 9); if (d === 2) expect(Math.hypot(n[1]!, v.X!)).toBeCloseTo(n[0]!, 9); if (d === 3) { expect(v.X).toBe(n[1]! - n[2]!); expect(v['|Z|']).toBeCloseTo(Math.hypot(n[0]!, v.X!), 9); } });
    each('phasor-current', [2], (t, v) => { const [R, X, U] = [...t.matchAll(/(\d+) (?:Ω|V)/g)].map((m) => Number(m[1])) as [number, number, number]; expect(v.I! * Math.hypot(R, X)).toBeCloseTo(U, 9); });
    each('phasor-current', [3, 4], (t, v, d) => { const [R, X] = pair(maths(t)[0]!.replace('Z=', '')); if (d === 3) { expect(Math.hypot(v.U_R!, v.U_L!)).toBeCloseTo(v.U!, 9); expect(v.U_R! / R).toBeCloseTo(v.U_L! / X, 9); } else { expect(v['\\cos\\varphi']).toBeCloseTo(R / Math.hypot(R, X), 9); expect(Math.tan(rad(v['\\varphi']!))).toBeCloseTo(X / R, 1); } });
  });
  it('Wechselstrom und Betrag auf Stufe 5', () => {
    each('phasor-current', [5], (t, v) => { const [R, X] = pair(maths(t)[0]!.replace('Z=', '')); const [Z0, Z1] = /von (\d+) auf (\d+)/.exec(t)!.slice(1).map(Number) as [number, number]; const U = Number(/bei (\d+) V/.exec(t)![1]); expect(Math.hypot(R, X)).toBeCloseTo(Z0, 9); expect(Math.hypot(R, X - v.X_C!)).toBeCloseTo(Z1, 9); expect(v.X_C).toBeLessThan(X); expect(v.I! * Z1).toBeCloseTo(U, 9); });
    each('plane-modulus', [5], (t, v) => { const a = Number(/Realteil (-?\d+)/.exec(t)![1]); const [, w, n] = /z\\cdot (\(.*?\))\|=(\d+)/.exec(t)!; const b = v['\\text{vor }i']!; expect(b).toBeLessThan(0); expect(Math.hypot(...mul([a, b], pair(w!)))).toBeCloseTo(Number(n), 7); });
    for (let k = 0; k < 80; k++) { const e = make('system-kind', 5, k * 7); const [f, g] = maths(e.instruction)[0]!.split(',\\quad '); const [a, b, c, d] = [coef(f!.slice(3), 'x'), coef(f!.slice(3), 'y'), coef(g!.slice(3), 'x'), coef(g!.slice(3), 'y')]; const [s, D] = [(a + d) / 2, ((a + d) / 2) ** 2 - (a * d - b * c)]; const top = D < 0 ? s : s + Math.sqrt(D); expect(e.choice!.options.find((x) => x.correct)!.text).toMatch(top > 0 ? /wächst/ : D >= 0 ? /ohne zu schwingen/ : s < 0 ? /klingen dabei ab/ : /immer gleich weit/); }
  });
  it('Differenzialgleichungen: Lösung numerisch eingesetzt', () => {
    each('second-roots', [1, 2, 3], (t, v) => { const o = ode(maths(t)[1]!); expect(v['\\lambda_1']).toBeLessThan(v['\\lambda_2']!); for (const l of [v['\\lambda_1']!, v['\\lambda_2']!]) expect(l * l + o.p * l + o.q).toBe(0); });
    each('second-roots', [4], (t, v) => { const o = ode(maths(t)[1]!); const s = mul([v.a!, v.b!], [v.a!, v.b!]); expect([s[0] + o.p * v.a! + o.q, s[1] + o.p * v.b!]).toEqual([0, 0]); });
    each('second-initial', [2, 3, 4, 5], (t, v) => { const [f, a, b] = maths(t); const y = (x: number) => evalFloat(parseLatex(f!.replace('y=', '').replace('C_1', `(${v.C_1})\\cdot `).replace('C_2', `(${v.C_2})\\cdot `)), { x })!; expect(y(0)).toBeCloseTo(Number(a!.split('=')[1]), 9); expect((y(1e-5) - y(-1e-5)) / 2e-5).toBeCloseTo(Number(b!.split('=')[1]), 3); });
    for (const d of [1, 2, 3, 4, 5]) for (let i = 0; i < 60; i++) {
      const e = make('second-form', d, i * 37 + d);
      const o = ode(maths(e.instruction)[0]!);
      for (const opt of e.choice!.options) {
        const f = maths(opt.text)[0]!.replace('y=', '');
        const y = (x: number) => evalFloat(parseLatex(f.replace('C_1', '1{,}3\\cdot ').replace('C_2', '0{,}7\\cdot ').replace(/^C\\cdot/, '1{,}3\\cdot')), { x })!;
        // Eine Konstante oder zweimal dieselbe Funktion löst zwar, ist aber nicht die allgemeine Lösung
        const full = f.includes('C_2') && !/^C_1(e\^\{[^}]*\})\+C_2\1$/.test(f);
        expect(solves(y, o) && full, `${e.instruction} ${opt.text}`).toBe(opt.correct);
      }
    }
  });
  it('Schwingungen: Dämpfung, Tempo, Antrieb', () => {
    each('vibration-read', [2, 3], (t, v) => { const o = ode(maths(t)[0]!); expect(solves((x) => Math.exp(-v['\\delta']! * x) * Math.cos(v['\\omega']! * x), o)).toBe(true); });
    each('vibration-read', [4], (t, v) => { const f = parseLatex(maths(t)[0]!.replace('y=', '').replaceAll('t}', 'x}').replace('t)', 'x)')); expect(solves((x) => evalFloat(f, { x })!, { m: 1, p: v.p!, q: v.q!, right: '0' })).toBe(true); });
    each('vibration-mass', [3], (t, v) => { const m = /(\d+)y''\+d\\cdot y'\+(\d+)y/.exec(t)!; expect(v.d! ** 2).toBe(4 * Number(m[1]) * Number(m[2])); });
    each('vibration-mass', [5], (t, v) => { expect(solves((x) => Math.exp(-v['\\delta']! * x) * Math.sin(v['\\omega']! * x), ode(maths(t)[0]!))).toBe(true); });
    each('forced-values', [1, 2, 3, 4, 5], (t, v) => { const f = maths(t).find((s) => s.startsWith('y_p'))!.replace('y_p=', '').replace('A', `(${v.A})`).replace('B', `(${v.B})`); expect(solves((x) => evalFloat(parseLatex(f), { x })!, ode(maths(t).find((s) => s.startsWith("y''"))!)), t).toBe(true); });
    for (const d of [2, 3]) for (let i = 0; i < 80; i++) { const e = make('vibration-case', d, i * 11 + d); const o = ode(maths(e.instruction)[0]!); const D = o.p ** 2 - 4 * o.m * o.q; const right = e.choice!.options.find((x) => x.correct)!.text; expect(right).toMatch(o.p === 0 ? /immer gleich/ : D < 0 ? /immer schwächer/ : D === 0 ? /am schnellsten/ : /kriecht/); }
  });
  it('Systeme: Eigenwerte und Tanks', () => {
    each('system-eigen', [1, 2, 3, 4], (t, v) => { const [f, g] = maths(t)[0]!.split(',\\quad '); const [a, b, c, e] = [coef(f!.slice(3), 'x'), coef(f!.slice(3), 'y'), coef(g!.slice(3), 'x'), coef(g!.slice(3), 'y')]; for (const l of [v['\\lambda_1']!, v['\\lambda_2']!]) expect((a - l) * (e - l) - b * c).toBeCloseTo(0, 12); expect(v['\\lambda_1']).toBeLessThan(v['\\lambda_2']!); });
    each('system-tanks', [3, 4, 5], (t, v) => { const [x, y, h, T1] = /stehen (\d+) cm, im zweiten (\d+) cm.*alle (\d+) Minuten.*nach (\d+) Minuten/.exec(t)!.slice(1).map(Number) as [number, number, number, number]; let [p, q] = [x, y]; const k = Math.log(2) / (2 * h); const n = 20000; for (let i = 0; i < n; i++) { const s = (k * (p - q) * T1) / n; [p, q] = [p - s, q + s]; } expect(p).toBeCloseTo(v['\\text{Tank 1}']!, 1); expect(q).toBeCloseTo(v['\\text{Tank 2}']!, 1); });
  });
});

describe('Drumherum', () => {
  const note = (slug: string, ...lines: string[]) => checkNotes(lines.map((value) => ({ kind: 'math' as const, value })), { ...contextOf(make(slug, 2, 3)), ...(slug === 'quadratic-lines' ? { start: parseLatex('z^2+4z+13=0') } : { start: parseLatex('(2+3i)(1-i)') }) }).map((c) => c?.tone);
  it('freies Schmierblatt rechnet mit i', () => {
    expect(note('arith-lines', 'i^2=-1', '3i\\cdot 2i=6', '2+i-3i^2', '5+i', '2+7i')).toEqual(['ok', 'bad', 'ok', 'ok', 'warn']);
    expect(note('quadratic-lines', '\\sqrt{-9}=3i', 'z=-2\\pm 3i', 'z=-2+3i', 'z_1=-2+3i', 'z=2+3i')).toEqual(['ok', 'ok', 'ok', 'ok', 'bad']);
  });
  it('Probe: Lösungen einsetzen, Terme ausrechnen', () => {
    const p = probe(parseLatex('z^2+4z+13=0'), parseLatex('z=-2\\pm 3i'), E);
    expect(p.kind === 'solutions' && p.rows.map((r) => r.holds)).toEqual([true, true]);
    const f = probe(parseLatex('z^2+4z+13=0'), parseLatex('z=2+3i'), E);
    expect(f.kind === 'solutions' && f.rows.map((r) => r.holds)).toEqual([false]);
    const t = probe(parseLatex('(2+3i)(1-i)'), parseLatex('5+i'), T);
    expect(t.kind === 'terms' && t.rows[0]!.equal).toBe(true);
  });
  it('Lab: Spitze und Schatten liegen gleich hoch', () => {
    for (const phi of [0, 35, 90, 200, 355]) { const s = pointerLab.scene({ r: 4, phi, damp: 2 }); const seg = s.shapes.filter((x) => x.type === 'segment'); const link = seg.at(-1)! as { y1: number; y2: number }; expect(link.y1).toBeCloseTo(link.y2, 9); for (const x of seg as unknown as { x1: number; x2: number; y1: number }[]) expect(x.x1 >= 0 && x.x2 <= 360 && x.y1 > 0 && x.y1 < s.height).toBe(true); }
  });
  it('Schemata: Endergebnisse stimmen mit eigener Rechnung', () => {
    const run = (id: string, v: Record<string, string>): (number | string)[] => { const s = SCHEMES.find((x) => x.id === id)!; expect(s.problem?.(v), id).toBeUndefined(); const done: string[] = []; const out: (number | string)[] = []; for (;;) { const n = s.next(v, done); if (!n) return out; out.push(n.want!); done.push(String(n.want)); } };
    for (let k = 0; k < 200; k++) {
      const r = createRng(k + 1); const n = () => r.int(-9, 9); const [a, b, c, d] = [n(), n(), n(), n()];
      const S = { a: String(a), b: String(b), c: String(c), d: String(d) };
      expect(run('four-little-products', S).slice(-2)).toEqual(mul([a, b], [c, d]).map((x) => (x === 0 ? expect.closeTo(0) : x)));
      if (c || d) { const [x, y] = run('mirror-divide', S).slice(-2) as [number, number]; const back = mul([x, y], [c, d]); expect(back[0]).toBeCloseTo(a, 9); expect(back[1]).toBeCloseTo(b, 9); }
      if (a || b) { const o = run('measure-the-pointer', S); const [len, w] = [o[1] as number, rad(o.at(-1) as number)]; expect(len * Math.cos(w)).toBeCloseTo(a, 9); expect(len * Math.sin(w)).toBeCloseTo(b, 9); }
      const [t, det] = [a + d, a * d - b * c]; const l = run('sum-and-product-lambda', S); if (t * t >= 4 * det) for (const x of l.slice(-2) as number[]) expect(x * x - t * x + det).toBeCloseTo(0, 8);
      const q = r.int(1, 30); const w = r.int(1, 6); const s = r.int(1, 9); const A = run('push-in-time', { q: String(q), s: String(s), w: String(w) }).at(-1) as number;
      expect(solves((x) => (q === w * w ? A * x * Math.sin(w * x) : A * Math.cos(w * x)), { m: 1, p: 0, q, right: `${s}\\cos(${w}x)` })).toBe(true);
    }
  });
});
