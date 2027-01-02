/** Die zwölf Schemata aus p31: gegen unabhängig gerechnete Ergebnisse. */
import { describe, expect, it } from 'vitest';
import * as C from './index';
import { readTask, valueOf } from './scheme-basics';
import { latex, readFormula, value } from './scheme-formula';
import { peel } from './scheme-formula';
import { binomialCdf } from '../cas/prob/tables';
import { SCHEMES } from './schemes';

type In = Record<string, string | number>;
const values = (id: string, raw: In): Record<string, string> => Object.fromEntries(C.schemeById(id)!.inputs.map((i) => [i.key, String(raw[i.key] ?? '') || (i.empty ?? '')]));
const problem = (id: string, raw: In) => C.schemeById(id)!.problem?.(values(id, raw));
function run(id: string, raw: In) {
  const s = C.schemeById(id)!;
  const v = values(id, raw);
  expect(problem(id, raw), `${id} ${JSON.stringify(raw)}`).toBeUndefined();
  const done: string[] = [];
  const wants: (number | string)[] = [];
  const asks: string[] = [];
  for (let i = 0; i < 60; i++) {
    const step = s.next(v, done);
    if (!step) {
      const result = s.result(v, done);
      expect(result, `${id} ${JSON.stringify(raw)}`).not.toMatch(/NaN|undefined|Infinity|\+-|--/);
      return { result, wants, asks };
    }
    const all = [step.ask, step.tip ?? '', ...(step.options ?? [])].join(' ');
    expect(all, `${id} ${JSON.stringify(raw)}`).not.toMatch(/NaN|undefined|Infinity|\+ −|− −|\\/);
    const w = step.want!;
    if (step.options) {
      expect(step.options, step.ask).toContain(w);
      expect(new Set(step.options).size, `${id}: ${step.ask}`).toBe(step.options.length);
      expect(step.options.length, `${id}: ${step.ask}`).toBeGreaterThan(1);
      done.push(w as string);
    } else {
      expect(Number.isFinite(w), `${id}: ${step.ask}`).toBe(true);
      expect(C.answerOk(step, C.show(w as number)), `${id}: ${step.ask} → ${w}`).toBe(true);
      done.push(C.show(w as number));
    }
    wants.push(w);
    asks.push(step.ask);
  }
  throw new Error(`${id} endet nicht`);
}
let seed = 23;
const rnd = (a: number, b: number) => a + ((seed = (seed * 48271) % 2147483647) % (b - a + 1));
const not0 = (a: number, b: number): number => rnd(a, b) || not0(a, b);

it('154 Schemata; Beispiele laufen durch', () => {
  expect(SCHEMES).toHaveLength(154);
  for (const s of SCHEMES) if (!['bisection', 'insert'].includes(s.id)) if (s.inputs.some((i) => i.options) || ['ratio', 'radical', 'peel', 'order', 'factors', 'domain', 'moves', 'expect'].includes(s.id)) expect(run(s.id, Object.fromEntries(s.inputs.map((i) => [i.key, i.example]))).result.length).toBeGreaterThan(5);
});

it('Mitte und Abstand: findet jedes ganzzahlige Paar', () => {
  expect(run('middle', { b: -4, c: -12 }).result).toBe('Nullstellen 6 und −2, also \\(\\left(x-6\\right)\\left(x+2\\right)\\)');
  expect(run('middle', { b: -10, c: -119 }).result).toContain('17 und −7');
  expect(run('middle', { b: 6, c: 9 }).result).toContain('left(x+3\\right)^2');
  expect(run('middle', { b: -3 }).result).toContain('\\(x\\left(x-3\\right)\\)');
  expect(run('middle', { b: 1, c: 1 }).result).toContain('nicht zerlegen');
  expect(run('middle', { b: 2, c: -1 }).result).toContain('−1 ± √2');
  for (let r = -12; r <= 12; r++) for (let s = r + 1; s <= 12; s++) expect(run('middle', { b: -(r + s), c: r * s }).wants.slice(3, 5), `${r}, ${s}`).toEqual([s, r]);
});

describe('Grundrechnen', () => {
  const [D, I] = ['je mehr, desto mehr', 'je mehr, desto weniger'];
  it('Dreisatz-Tafel', () => {
    expect(run('triple', { r: D, a: 10, b: 85, c: 5 }).result).toContain('Zu 5 gehört 42,5');
    expect(run('triple', { r: I, a: 6, b: 16, c: 2 }).result).toContain('Zu 2 gehört 48. Das ist wie erwartet größer');
    expect(run('triple', { r: D, a: '3/4', b: 60, c: 1 }).wants.at(-1)).toBeCloseTo(80, 9);
    expect(problem('triple', { r: D, a: 0, b: 1, c: 2 })).toContain('größer als 0');
  });
  it('Einheiten-Treppe', () => {
    const cases: [string, string, string, string][] = [
      ['7,6', 'm²', 'dm²', '7,6 m² = 760 dm²'], ['3', 'm²', 'cm²', '3 m² = 30000 cm²'], ['500', 'mm', 'm', '500 mm = 0,5 m'], ['2', 'm³', 'dm³', '2 m³ = 2000 dm³'], ['1,5', 'h', 'min', '1,5 h = 90 min'], ['0,2', 'd', 'h', '0,2 d = 4,8 h'],
      ['72', 'km/h', 'm/s', '72 km/h = 20 m/s'], ['35', 'm/s', 'km/h', '35 m/s = 126 km/h'], ['0,23', 'Milli (m)', 'Mikro (µ)', '0,23 Milli (m) = 230 Mikro (µ)'], ['5', 'nm', 'm', '5 nm = 5 · 10⁻⁹ m'], ['2', 't', 'kg', '2 t = 2000 kg'], ['30', 'cl', 'l', '30 cl = 0,3 l'], ['3', 'mm²', 'km²', '3 mm² = 3 · 10⁻¹² km²'], ['100', 's', 'h', '100 s ≈ 0,0278 h'],
    ];
    for (const [x, from, to, want] of cases) expect(run('stairs', { x, from, to }).result).toBe(want);
    expect(problem('stairs', { x: 1, from: 'dm³', to: 'l' })).toContain('1 l = 1 dm³');
    expect(problem('stairs', { x: 1, from: 'kg', to: 'm' })).toContain('Verschiedenes');
  });
  it('Primfaktor-Tabelle: kgV ist das kleinste gemeinsame Vielfache', () => {
    for (let k = 0; k < 150; k++) {
      const [a, b] = [rnd(2, 120), rnd(2, 120)];
      let g = Math.min(a, b);
      while (a % g || b % g) g--;
      let l = Math.max(a, b);
      while (l % a || l % b) l += Math.max(a, b);
      expect(run('factors', { a, b }).result).toBe(`ggT = ${g} und kgV = ${l}`);
    }
  });
  it('Rechenbaum: Ergebnis und Reihenfolge', () => {
    const js = (t: string) => Function(`return ${t.replace(/\^/g, '**').replace(/:/g, '/')}`)() as number;
    for (const t of ['31-5*(1+2)^2', '5*(4-6)^2-(15+20):5', '24:6:2', '43-15+3-4', '6-(10-15)-(-6)', '(-7)*(-8)-4*(-5)', '2*((3+4)*2-5)^2', '8-6*(2+4)', '-5+3*2', '100:(2+3)*4', '2+3*4^2-1', '(-5)^2+(-7)*(-8)', '10-(3-(2-5))']) {
      expect(run('order', { t }).wants.at(-1), t).toBeCloseTo(js(t), 9);
      expect(valueOf(readTask(t) as never), t).toBeCloseTo(js(t), 9);
    }
    // Zufällige Aufgaben
    for (let k = 0; k < 300; k++) {
      const o = () => '+-*'[rnd(0, 2)]!;
      const t = `${rnd(1, 9)}${o()}${rnd(1, 9)}${o()}(${rnd(1, 9)}${o()}${rnd(1, 9)})${o()}${rnd(1, 9)}`;
      expect(run('order', { t }).wants.at(-1), t).toBeCloseTo(js(t), 9);
    }
    const r = run('order', { t: '31 − 5 · (1 + 2)²' });
    expect(r.asks[0]).toBe('31 − 5 · (1 + 2)²: Was rechnest du zuerst?');
    expect(r.wants).toEqual(['1 + 2', 3, '3²', 9, '5 · 9', 45, -14]);
    expect(run('order', { t: '-5^2' }).wants.at(-1)).toBe(-25);
    expect(run('order', { t: '5(1+2)' }).wants.at(-1)).toBe(15);
    expect(problem('order', { t: '3/(2-2)' })).toContain('Durch 0');
    for (const t of ['3+', '(3+4', '3+4)', '3++4', 'a+2', '7', '2^3^2', '4:-2^2', '']) expect(problem('order', { t }), t).toBeTruthy();
  });
});

describe('Formel schälen', () => {
  it('bekannte Formeln', () => {
    const cases: [string, string, string][] = [
      ['v = v0 + a·t', 't', 't=\\frac{v-v_{0}}{a}'], ['W=mgh', 'h', 'h=\\frac{W}{m\\cdot g}'], ['P=U²/R', 'R', 'R=\\frac{U^{2}}{P}'], ['P=U²/R', 'U', 'U=\\sqrt{P\\cdot R}'], ['U=U_0-RI', 'I', 'I=\\frac{U_{0}-U}{R}'], ['U=U_0-RI', 'U0', 'U_{0}=U+R\\cdot I'],
      ['s=1/2*a*t^2', 't', 't=\\sqrt{\\frac{2\\cdot s}{a}}'], ['T=2π·√(l/g)', 'l', 'l=\\left(\\frac{T}{2\\cdot \\pi}\\right)^{2}\\cdot g'], ['A=(a+c)/2*h', 'a', 'a=\\frac{2\\cdot A}{h}-c'], ['P=W/t', 't', 't=\\frac{W}{P}'], ['V=a^3', 'a', 'a=\\sqrt[3]{V}'], ['F=q(v-w)', 'w', 'w=v-\\frac{F}{q}'],
    ];
    for (const [f, x, want] of cases) expect(run('peel', { f, x }).result, f).toBe(`\\(${want}\\)`);
  });
  it('Umgestellt eingesetzt stimmt die Formel wieder', () => {
    for (const f of ['v=v0+a*t', 'W=mgh', 'P=U²/R', 's=1/2a*t^2+v*t0', 'T=2√(l/g)', 'A=(a+c)/2*h', 'R=(ab)/(c+d)', 'E=m*c^2-W', 'p=p0+rgh', 'Q=mc(T-B)', 'y=(3a-b)/(2(c+4))']) {
      const vars = [...new Set(f.replace('√', '').match(/\p{L}\d*/gu)!)];
      for (const x of vars) {
        const v = values('peel', { f, x });
        const g = readFormula(v);
        if (typeof g === 'string') { expect(g).toMatch(/schon allein|mehrmals/); continue; }
        run('peel', { f, x });
        // erst alle Größen außer der linken wählen, die linke folgt aus der Formel
        const at: Record<string, number> = Object.fromEntries(vars.map((n, i) => [n, 1.3 + i * 0.37]));
        const lhs = vars.find((n) => f.startsWith(`${n}=`))!;
        at[lhs] = value(g.right, at);
        if (at[lhs]! <= 0) at[lhs] = value(g.right, { ...at, ...(f.startsWith('E') ? { m: 9 } : { T: 9 }) }), Object.assign(at, f.startsWith('E') ? { m: 9 } : { T: 9 });
        expect(value(peel(v).end, at), `${f} nach ${x}: ${latex(peel(v).end)}`).toBeCloseTo(at[x]!, 9);
      }
    }
  });
  it('sagt, was nicht geht', () => {
    for (const [f, x, t] of [['a=b+c', 'd', 'kommt in der Formel nicht vor'], ['a=b+b*c', 'b', 'mehrmals'], ['a=b+c', 'a', 'schon allein'], ['a+b', 'a', 'Gleichheitszeichen'], ['a=(b+c', 'b', 'offen'], ['a=-b+c', 'b', 'Minus'], ['a=b^c', 'b', 'Hochzahl'], ['a=b+', 'b', 'fehlt'], ['a=b+c)', 'b', 'nie aufging']] as const) expect(problem('peel', { f, x }), f).toContain(t);
  });
});

describe('Gleichungen', () => {
  it('Bruchgleichung: bekannte und zufällige', () => {
    expect(run('ratio', { b: -16, p: 2, d: 4 }).result).toBe('\\(D=\\mathbb{R}\\setminus\\{2\\}\\) und \\(L=\\left\\{-2\\right\\}\\)');
    expect(run('ratio', { b: 2, p: 2, d: 4, q: 3 }).result).toBe('\\(D=\\mathbb{R}\\setminus\\{2;\\,3\\}\\) und \\(L=\\left\\{1\\right\\}\\)');
    expect(run('ratio', { e: 1, p: 2, d: 4, q: 2 }).result).toContain('L=\\left\\{-2\\right\\}');
    expect(run('ratio', { a: 1, p: 1, d: 1, q: 1 }).result).toContain('L=\\{\\}');
    expect(run('ratio', { a: 1, b: -1, p: 1, d: 1 }).result).toContain('Jede Zahl aus D');
    expect(problem('ratio', { e: 1, p: 1, d: 1, q: 2 })).toContain('gleich');
    for (let k = 0; k < 400; k++) {
      const g = { a: rnd(-3, 3), b: rnd(-6, 6), p: rnd(-4, 4), c: rnd(-3, 3), d: rnd(-6, 6), q: rnd(0, 3) ? rnd(-4, 4) : '' };
      if (problem('ratio', g)) continue;
      const r = run('ratio', g);
      const f = (x: number) => (g.a * x + g.b) / (x - g.p) - (g.c * x + g.d) / (g.q === '' ? 1 : x - (g.q as number));
      const xs = r.asks.flatMap((a, i) => (a.includes('verbotenen Zahlen') && r.wants[i] === 'erlaubt' ? [Number(/x = (\S+):/.exec(a)![1]!.replace('−', '-').replace(',', '.'))] : []));
      for (const x of xs) expect(Math.abs(f(x)), JSON.stringify(g)).toBeLessThan(0.05 * Math.max(1, 1 / Math.min(Math.abs(x - g.p), g.q === '' ? 1 : Math.abs(x - (g.q as number))) ** 2));
      // Vorzeichenwechsel außerhalb der gefundenen Lösungen darf es nur an Polen geben
      if (!r.result.includes('Jede Zahl')) for (let x = -30.013; x < 30; x += 0.05) if (f(x) * f(x + 0.05) < 0 && ![g.p, g.q].some((s) => s !== '' && Math.abs((s as number) - x - 0.025) < 0.06)) expect(xs.some((s) => Math.abs(s - x - 0.025) < 0.06), `${JSON.stringify(g)} bei ${x}`).toBe(true);
    }
  });
  it('Wurzelgleichung: Lösungen erfüllen die Gleichung, Scheinlösungen nicht', () => {
    expect(run('radical', { a: -2, b: 16, c: 4, d: 1 }).result).toBe('\\(L=\\left\\{6\\right\\}\\)');
    expect(run('radical', { a: 4, b: -16, e: 2 }).result).toBe('\\(L=\\left\\{5\\right\\}\\)');
    expect(run('radical', { a: 1, e: -2 }).result).toContain('nie negativ');
    for (let k = 0; k < 400; k++) {
      const g = { a: not0(-4, 4), b: rnd(-9, 20), c: rnd(-4, 4), d: rnd(-2, 2), e: rnd(-6, 6) };
      const r = run('radical', g);
      const f = (x: number) => Math.sqrt(g.a * x + g.b) + g.c - g.d * x - g.e;
      let hits = 0;
      for (let x = -60.0137; x < 60; x += 0.05) if (f(x) * f(x + 0.05) < 0) hits++;
      const fits = r.wants.filter((w) => w === 'passt').length + (g.d === 0 && g.e >= g.c ? 1 : 0);
      if (hits > fits) throw new Error(`${JSON.stringify(g)}: ${r.result}`);
      if (r.result.includes('L=\\{\\}')) expect(hits, JSON.stringify(g)).toBe(0);
    }
  });
});

describe('Funktionen', () => {
  it('Umkehrfunktion', () => {
    expect(run('inverse', { f: 'x', a: 2, c: 5 }).result).toBe('\\(f^{-1}(x)=\\frac{x-5}{2}\\)');
    expect(run('inverse', { f: 'x', a: 5, b: 2, c: -4 }).result).toBe('\\(f^{-1}(x)=\\frac{x-6}{5}\\)');
    expect(run('inverse', { f: 'x', a: '3/4', c: 5 }).result).toBe('\\(f^{-1}(x)=\\frac{4}{3}x-\\frac{20}{3}\\)');
    expect(run('inverse', { f: 'x', a: -1, c: 3 }).result).toBe('\\(f^{-1}(x)=-x+3\\)');
    expect(run('inverse', { f: '√x', b: 4 }).result).toBe('\\(f^{-1}(x)=x^2-4\\) für \\(x\\ge 0\\)');
    expect(run('inverse', { f: 'x²', b: -1, c: 2 }).result).toContain('\\sqrt{x-2}+1\\) für \\(x\\ge 2\\)');
    expect(run('inverse', { f: 'eˣ', a: 2, c: 1 }).result).toBe('\\(f^{-1}(x)=\\ln\\left(\\frac{x-1}{2}\\right)\\) für \\(x>1\\)');
    expect(run('inverse', { f: 'ln x', a: -2, b: 3, c: 1 }).result).toBe('\\(f^{-1}(x)=e^{\\frac{-x+1}{2}}-3\\)');
    for (const f of ['x', 'x²', '√x', 'eˣ', 'ln x']) for (let k = 0; k < 60; k++) run('inverse', { f, a: not0(-4, 4), b: rnd(-5, 5), c: rnd(-5, 5) });
  });
  it('Definitionsbereich gegen Einsetzen', () => {
    expect(run('domain', { a: 1, b: -5, c: 1, d: -1 }).result).toBe('\\(D=[1;\\infty[\\setminus\\{5\\}\\)');
    expect(run('domain', { a: 1, b: -1, c: 1, d: -1 }).result).toBe('\\(D=]1;\\infty[\\)');
    expect(run('domain', { a: 2, b: 1 }).result).toBe('\\(D=\\mathbb{R}\\setminus\\{-\\frac{1}{2}\\}\\)');
    expect(run('domain', { c: 1, d: -4, e: -1, f: 2 }).result).toContain('D=\\{\\}');
    for (let k = 0; k < 600; k++) {
      const g: Record<string, number> = {};
      if (rnd(0, 1)) Object.assign(g, { a: not0(-2, 2), b: 2 * rnd(-3, 3) });
      if (rnd(0, 1)) Object.assign(g, { c: not0(-2, 2), d: 2 * rnd(-3, 3) });
      if (rnd(0, 1)) Object.assign(g, { e: not0(-2, 2), f: 2 * rnd(-3, 3) });
      if (!Object.keys(g).length) continue;
      const D = /D=(.*)\\\)$/.exec(run('domain', g).result)![1]!;
      const m = /^([[\]])(.*?);(.*?)([[\]])/.exec(D);
      const holes = /\\setminus\\\{(.*)\\\}/.exec(D)?.[1]?.split(';\\,').map(Number) ?? [];
      const one = /^\\\{(-?\d*)\\\}$/.exec(D);
      const num = (s: string) => (s.includes('infty') ? (s.startsWith('-') ? -Infinity : Infinity) : Number(s));
      const inD = (x: number) => (one ? one[1] !== '' && Number(one[1]) === x : (!m || ((m[1] === '[' ? x >= num(m[2]!) : x > num(m[2]!)) && (m[4] === ']' ? x <= num(m[3]!) : x < num(m[3]!)))) && !holes.includes(x));
      for (let x = -8; x <= 8; x += 0.5) expect(inD(x), `${JSON.stringify(g)} ${D} bei ${x}`).toBe((g.a === undefined || g.a * x + g.b! !== 0) && (g.c === undefined || g.c * x + g.d! >= 0) && (g.e === undefined || g.e * x + g.f! > 0));
    }
  });
  it('Verwandlungs-Reihe: der Punkt liegt auf g', () => {
    const f = (x: number) => x ** 3 - 2 * x + 1;
    for (let k = 0; k < 200; k++) {
      const [a, b, c, d, x] = [not0(-3, 3), not0(-3, 3), rnd(-4, 4), rnd(-4, 4), rnd(-3, 3)];
      const g = { a, b, c, d, x, y: f(x) };
      if (problem('moves', g)) continue;
      run('moves', g);
      const X = x / b + c;
      const y = run('moves', g).result;
      expect(a * f(b * (X - c)) + d).toBeCloseTo(a * f(x) + d, 9);
      if (Number.isInteger(X)) expect(y, JSON.stringify(g)).toContain(`wird \\((${X}\\mid ${a * f(x) + d})\\)`);
    }
    expect(run('moves', { a: -2, c: 3, d: 1, x: 1, y: 4 }).result).toBe('Aus \\((1\\mid 4)\\) wird \\((4\\mid -7)\\): gespiegelt an der x-Achse, senkrecht gestreckt auf das 2-Fache, um 3 nach rechts, um 1 nach oben.');
  });
});

describe('Stochastik', () => {
  it('Erwartungswert-Tabelle', () => {
    expect(run('expect', { x1: 0, p1: '0,4', x2: 1, p2: '0,1', x3: 2, p3: '0,3', x4: 3, p4: '0,2' }).result).toBe('μ = 1,3, V(X) = 1,41, σ ≈ 1,1874');
    expect(run('expect', { x1: 1, p1: '0,5', x2: 9 }).result).toBe('μ = 5, V(X) = 16, σ = 4');
    expect(run('expect', { x1: -2, p1: '3/4', x2: 6, p2: '1/4' }).result).toBe('μ = 0, V(X) = 12, σ ≈ 3,4641');
    expect(problem('expect', { x1: 1, p1: '0,5', x2: 2, p2: '0,6' })).toContain('1,1');
    expect(problem('expect', { x1: 1, x2: 2 })).toContain('nur eine');
    expect(problem('expect', { x1: 1, p1: 1, p2: '0,5' })).toContain('fehlt der Wert');
  });
  it('Testrezept: Grenzen sind so groß wie möglich', () => {
    const S = ['p ist größer geworden', 'p ist kleiner geworden', 'p hat sich verändert'];
    const P = (n: number, p: number, from: number, to: number) => { const F = binomialCdf(n, p); return (to < 0 ? 0 : F[Math.min(to, n)]!) - (from <= 0 ? 0 : F[from - 1]!); };
    for (const n of [5, 10, 20, 50, 100]) for (const p of [0.05, 0.1, 0.2, 0.25, 0.3, 0.4, 0.5]) for (const a of [1, 5, 10]) for (const s of [0, 1, 2]) {
      const g = { s: S[s]!, p: String(p).replace('.', ','), n, a, x: 0 };
      const t = s === 2 ? a / 200 : a / 100;
      if (problem('testplan', g)) continue;
      const r = run('testplan', g).result;
      const lo = /höchstens (\d+)/.exec(r)?.[1];
      const hi = /mindestens (\d+)/.exec(r)?.[1];
      if (s !== 0) { const k = lo === undefined ? -1 : Number(lo); if (k >= 0) expect(P(n, p, 0, k)).toBeLessThanOrEqual(t + 1e-9); expect(P(n, p, 0, k + 1)).toBeGreaterThan(t); }
      if (s !== 1) { const k = hi === undefined ? n + 1 : Number(hi); if (k <= n) expect(P(n, p, k, n)).toBeLessThanOrEqual(t + 1e-9); expect(P(n, p, k - 1, n)).toBeGreaterThan(t); }
      expect(r.includes('wird H₀ abgelehnt'), JSON.stringify(g)).toBe(lo !== undefined);
    }
    expect(run('testplan', { s: S[0]!, p: '0,4', n: 50, a: 5, x: 27 }).result).toContain('mindestens 27 Treffern. Mit 27 Treffern wird H₀ abgelehnt');
  });
});

describe('Lernfeld Grundrechnen', () => {
  const de = (x: number) => String(Number(x.toFixed(6))).replace('.', ',');
  it('Vorzeichen-Dreher, Kommaschieber und Mal-Zerleger rechnen richtig', () => {
    for (let i = 0; i < 300; i++) {
      const [a, b] = [not0(-900, 900), not0(-900, 900)];
      for (const [o, y] of [['+', a + b], ['−', a - b], ['·', a * b]] as const) expect(run('sign-turn', { a, o, b }).wants.at(-1), `${a} ${o} ${b}`).toBe(y);
      expect(run('sign-turn', { a: a * b, o: ':', b }).wants.at(-1)).toBe(a);
      const [u, v, p, q] = [rnd(2, 980), rnd(2, 98), rnd(0, 3), rnd(1, 3)];
      const [x, w] = [u / 10 ** p, v / 10 ** q];
      if (v % 10) {
        expect(Number(run('decimal-shift', { a: de(x), o: '·', b: de(w) }).wants.at(-1))).toBeCloseTo(x * w, 6);
        expect(Number(run('decimal-shift', { a: de(x * w * 10), o: ':', b: de(w) }).wants.at(-1)) / (x * 10)).toBeCloseTo(1, 4);
      }
      const [m, n] = [rnd(2, 980) * 10 ** rnd(0, 2), rnd(2, 99) * 10 ** rnd(0, 2)];
      expect(run('times-split', { a: m, b: n }).wants.at(-1), `${m} · ${n}`).toBe(m * n);
    }
    expect(run('times-split', { a: 47, b: 29 }).wants).toEqual([0, 1410, 47, 1363]);
    expect(run('times-split', { a: 1200, b: 340 }).result).toBe('1200 · 340 = 408000');
  });
  it('Rundungslupe, Neunerwaage und Schranke entscheiden richtig', () => {
    expect(run('round-digit', { x: 348762, k: 'Tausender' }).result).toBe('348762 ≈ 349000');
    expect(run('round-digit', { x: '2,449', k: 'eine Stelle hinter dem Komma' }).result).toBe('2,449 ≈ 2,4');
    expect(run('round-digit', { x: '9,96', k: 'eine Stelle hinter dem Komma' }).result).toBe('9,96 ≈ 10');
    expect(run('round-digit', { x: '-3,78', k: 'eine Stelle hinter dem Komma' }).result).toBe('−3,78 ≈ −3,8');
    for (let i = 0; i < 200; i++) {
      const [a, b] = [rnd(12, 989), rnd(12, 989)];
      expect(run('nine-check', { a, o: '·', b, c: a * b }).result).toContain('besteht');
      expect(run('nine-check', { a, o: '·', b, c: a * b + 10 }).result).toContain('sicher falsch');
      expect(run('nine-check', { a, o: '+', b, c: a + b }).result).toContain('besteht');
      expect(run('plausible-gate', { a, o: '·', b, c: a * b }).result, `${a} · ${b}`).toContain('Kann stimmen');
      expect(run('plausible-gate', { a, o: '·', b, c: a * b * 10 }).result).toContain('nicht');
      expect(run('plausible-gate', { a: a * b, o: ':', b, c: a }).result, `${a * b} : ${b}`).toContain('Kann stimmen');
      const x = rnd(1000, 999999);
      expect(run('round-digit', { x, k: 'Hunderter' }).wants.at(-1)).toBe(Math.round(x / 100) * 100);
    }
    expect(run('plausible-gate', { a: 4500, o: '·', b: '0,8', c: 5625 }).result).toContain('nicht');
  });
  it('Einheiten-Kürzer', () => {
    for (const [a, b, c, w] of [['N', 'm', 's', 'W'], ['kg', 'm/s²', 'ohne Einheit', 'N'], ['N', 'ohne Einheit', 'm²', 'Pa'], ['m', 'ohne Einheit', 'm/s', 's'], ['Pa', 'm³/s', 'ohne Einheit', 'W'], ['kg/m³', 'm³/s', 's²', 'ohne Einheit']]) {
      const r = run('unit-cancel', { a: a!, b: b!, c: c!, w: w! }).result;
      if (w === 'ohne Einheit') expect(r).toContain('stimmt nicht');
      else expect(r, `${a} · ${b} : ${c}`).toContain(`kommt ${w} heraus`);
    }
    expect(problem('unit-cancel', { a: 'ohne Einheit', b: 'ohne Einheit', c: 'ohne Einheit', w: 'm' })).toContain('nichts zu kürzen');
  });
});
