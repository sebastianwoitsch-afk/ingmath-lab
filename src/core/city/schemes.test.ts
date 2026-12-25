/** Die 18 Schemata aus Lieferung 4b: gegen unabhängig gerechnete Ergebnisse. */
import { describe, expect, it } from 'vitest';
import * as C from './index';
import { registry } from '../../app/registry';

type In = Record<string, string | number>;
const values = (id: string, raw: In): Record<string, string> => Object.fromEntries(C.schemeById(id)!.inputs.map((i) => [i.key, String(raw[i.key] ?? '') || (i.empty ?? '')]));
const problem = (id: string, raw: In) => C.schemeById(id)!.problem?.(values(id, raw));

function run(id: string, raw: In): { result: string; wants: (number | string)[]; asks: string[] } {
  const s = C.schemeById(id)!;
  const v = values(id, raw);
  expect(problem(id, raw), `${id} ${JSON.stringify(raw)}`).toBeUndefined();
  const done: string[] = [];
  const wants: (number | string)[] = [];
  const asks: string[] = [];
  for (let i = 0; i < 40; i++) {
    const step = s.next(v, done);
    if (!step) return { result: s.result(v, done), wants, asks };
    expect(step.ask + (step.tip ?? ''), `${id} ${JSON.stringify(raw)}`).not.toMatch(/NaN|undefined|Infinity|\+ −|− −/);
    const w = step.want!;
    if (typeof w === 'number') expect(Number.isFinite(w), `${id}: ${step.ask}`).toBe(true);
    const text = typeof w === 'number' ? C.show(w) : w;
    expect(C.stepOk(w, text, step.tol), `${id}: ${step.ask} → ${text}`).toBe(true);
    if (typeof w === 'number') expect(C.stepOk(w, C.show(-w || 1), step.tol), `${id}: Vorzeichen bei ${step.ask}`).toBe(Math.abs(w) < 5e-5 && w !== 0);
    done.push(text);
    wants.push(w);
    asks.push(step.ask);
  }
  throw new Error(`${id} endet nicht`);
}
let seed = 11;
const rnd = (a: number, b: number) => a + ((seed = (seed * 48271) % 2147483647) % (b - a + 1));
const not0 = (a: number, b: number): number => rnd(a, b) || not0(a, b);
const last = (r: { wants: (number | string)[] }, k = 1) => r.wants.at(-k) as number;

describe('Schemata allgemein', () => {
  it('jeder genannte Skill existiert, Texte sind vollständig', () => {
    for (const s of C.SCHEMES) {
      expect(s.skills.length, s.id).toBeGreaterThan(0);
      for (const id of s.skills) expect(registry.skill(id as never), `${s.id}: ${id}`).toBeDefined();
      expect(s.skills.some((k) => k.startsWith(`${s.district}.`)), s.id).toBe(true);
      for (const t of [s.works, s.drawback]) expect(t, s.id).not.toMatch(/[.]$/);
      expect(s.faster, s.id).toMatch(/[.?]$/);
    }
  });
  it('Zwischenwerte: kleine Zahlen werden genauer geprüft, Tafelwerte auf 4 Stellen', () => {
    expect(C.stepOk(0.0064, '0')).toBe(false);
    expect(C.stepOk(0.0064, '0,0064')).toBe(true);
    expect(C.stepOk(0.6915, '0,69')).toBe(true);
    expect(C.stepOk(0.6915, '0,6879', 0.00011)).toBe(false);
    expect(C.stepOk(1 / 3, '1/3')).toBe(true);
    expect(C.asFraction(0.1 + 0.2)).toEqual([3, 10]);
    expect(C.asFraction(-1.25)).toEqual([-5, 4]);
    expect(C.asFraction(Math.SQRT2)).toBeUndefined();
  });
});

describe('Werkstatt, Energie, Brücken', () => {
  it('Über ein Prozent: jede der drei Größen lässt sich finden', () => {
    expect(run('one-percent', { w: 204, p: 85 }).result).toBe('Grundwert: 240');
    expect(run('one-percent', { g: 240, p: 15 }).result).toBe('Prozentwert: 36');
    expect(run('one-percent', { w: 36, g: 240 }).result).toBe('Prozentsatz: 15 %');
    expect(problem('one-percent', { w: 1 })).toContain('genau zwei');
    expect(problem('one-percent', { w: 1, g: 2, p: 50 })).toContain('genau zwei');
    expect(problem('one-percent', { w: 1, p: 0 })).toContain('0 Prozent');
  });
  it('Kehrwert nehmen', () => {
    expect(run('flip', { a: 5, b: 6, c: 3, d: 4 }).result).toBe('\\(\\frac{10}{9}\\)');
    expect(run('flip', { a: 5, b: 2, c: 6 }).result).toBe('\\(\\frac{5}{12}\\)');
    expect(run('flip', { a: 2, b: 8, c: 2, d: 8 }).result).toBe('\\(1\\)');
    expect(problem('flip', { a: 1, b: 2, c: 0, d: 3 })).toContain('teilen');
    for (let i = 0; i < 200; i++) {
      const [a, b, c, d] = [not0(-9, 9), rnd(1, 9), not0(-9, 9), rnd(1, 9)];
      const r = run('flip', { a, b, c, d });
      expect(last(r, 2) / last(r)).toBeCloseTo(a / b / (c / d), 9);
    }
  });
  it('Zuhaltemethode: Summe der Teile ergibt den Bruch', () => {
    expect(run('cover', { p: 5, q: -1, r: 1, s: -1 }).result).toBe('\\(\\frac{2}{x-1}+\\frac{3}{x+1}\\)');
    expect(run('cover', { p: -2, q: 3, r: 0, s: -3 }).result).toBe('\\(\\frac{1}{x}-\\frac{3}{x+3}\\)');
    expect(run('cover', { q: 1, r: 1, s: -2 }).result).toBe('\\(\\frac{1}{3(x-1)}-\\frac{1}{3(x+2)}\\)');
    expect(run('cover', { p: 1, q: -1, r: 1, s: -2 }).result).toBe('\\(\\frac{1}{x+2}\\)');
    expect(problem('cover', { p: 1, r: 2, s: 2 })).toContain('doppelten');
    for (let i = 0; i < 300; i++) {
      const [p, q, r, s] = [rnd(-6, 6), not0(-9, 9), rnd(-5, 5), rnd(-5, 5)];
      if (r === s) continue;
      const w = run('cover', { p, q, r, s });
      const [A, B] = [w.wants[2] as number, w.wants[5] as number];
      expect(A / (7.3 - r) + B / (7.3 - s)).toBeCloseTo((p * 7.3 + q) / ((7.3 - r) * (7.3 - s)), 9);
      expect(A + B).toBeCloseTo(p, 9);
    }
  });
  it('Hochzahlen-Kassenbuch', () => {
    expect(run('ledger', { m: 3, p: 2, n: 4, k: 12 }).result).toBe('\\(x^{-2}=\\frac{1}{x^{2}}\\)');
    expect(run('ledger', { m: 2, n: 3 }).result).toBe('\\(x^{5}\\)');
    expect(run('ledger', { m: 4, k: 4 }).result).toBe('\\(x^{0}=1\\)');
    expect(run('ledger', { m: -4, n: 1 }).result).toBe('\\(x^{-3}=\\frac{1}{x^{3}}\\)');
    expect(run('ledger', { m: -4 }).result).toBe('\\(x^{-4}=\\frac{1}{x^{4}}\\)');
    expect(run('ledger', { m: 5, k: 4 }).result).toBe('\\(x\\)');
    expect(problem('ledger', { m: 4 })).toContain('nichts zu rechnen');
    for (let i = 0; i < 200; i++) {
      const [m, p, n, k] = [rnd(-4, 6), rnd(1, 4), rnd(-4, 6), rnd(-3, 9)];
      if (p === 1 && !n && !k) continue;
      const e = m * p + n - k;
      expect(last(run('ledger', { m, p, n, k }))).toBe(e < 0 ? -e : e === 0 ? 1 : e);
    }
  });
  it('Paare unter der Wurzel: k²·Rest = Zahl, Rest quadratfrei', () => {
    expect(run('pairs', { a: 72 }).result).toBe('\\(6\\sqrt{2}\\)');
    expect(run('pairs', { a: 8, b: 18 }).result).toBe('\\(12\\)');
    expect(run('pairs', { a: 15 }).result).toBe('\\(\\sqrt{15}\\)');
    for (let n = 2; n < 400; n++) {
      const r = run('pairs', { a: n });
      const [k, rest] = [last(r, 2), last(r)];
      expect(k * k * rest).toBe(n);
      for (let q = 2; q * q <= rest; q++) expect(rest % (q * q)).not.toBe(0);
    }
  });
  it('Nenner wegräumen: Lösung erfüllt die Gleichung', () => {
    expect(run('away', { a: 3, b: 2, r: -1, c: 5, d: 9, e: 10 }).result).toBe('\\(x=-2\\)');
    expect(run('away', { b: 2, s: -5, c: 3, d: 8, e: 6 }).result).toBe('\\(x=6\\)');
    expect(run('away', { b: 3, d: 2 }).result).toBe('\\(x=6\\)');
    expect(problem('away', { b: 2, r: -1, c: 2, d: 1 })).toContain('keine Lösung');
    expect(problem('away', { a: 2, b: 2, r: -1, c: 2, d: 1 })).toContain('Jede Zahl');
    for (let i = 0; i < 300; i++) {
      const g = { a: rnd(-6, 6), b: rnd(1, 9), r: rnd(-4, 4), s: rnd(-6, 6), c: rnd(1, 9), d: rnd(-9, 9), e: rnd(1, 9) };
      if (problem('away', g)) continue;
      const x = last(run('away', g));
      expect((x + g.a) / g.b + (g.r * x + g.s) / g.c).toBeCloseTo(g.d / g.e, 8);
    }
  });
  it('Horner-Tafel: Quotient mal (x − r) plus Rest ergibt das Polynom', () => {
    expect(run('horner', { b: 1, c: -4, d: 1, e: 6, r: -1 }).result).toBe('Rest 0, also ist −1 eine Nullstelle. Es bleibt \\(x^2-5x+6\\).');
    expect(run('horner', { b: 1, c: -3, d: -1, e: 3, r: 4 }).result).toContain('Rest 15');
    expect(run('horner', { a: 1, e: -16, r: 2 }).result).toContain('\\(x^3+2x^2+4x+8\\)');
    for (let i = 0; i < 200; i++) {
      const c = [rnd(-3, 3), not0(-4, 4), rnd(-6, 6), rnd(-9, 9), rnd(-12, 12)];
      const r = rnd(-4, 4);
      const w = run('horner', { a: c[0]!, b: c[1]!, c: c[2]!, d: c[3]!, e: c[4]!, r }).wants as number[];
      const at = (p: readonly number[], x: number) => p.reduce((s, k) => s * x + k, 0);
      expect(at(w.slice(0, -1), 1.7) * (1.7 - r) + w.at(-1)!).toBeCloseTo(at(c, 1.7), 8);
    }
  });
  it('Newton-Tafel gegen direkte Rechnung', () => {
    expect(run('newton', { b: 1, d: -5, x: 2 }).result).toBe('\\(x_1=\\frac{9}{4}\\approx 2{,}25\\) und \\(x_2\\approx 2{,}2361\\)');
    expect(run('newton', { a: 1, c: -2, d: -5, x: 2 }).result).toContain('x_2\\approx 2{,}0946');
    expect(run('newton', { b: 1, c: -2, d: 1, x: 3 }).result).toContain('x_1=2');
    expect(problem('newton', { b: 1, d: -4, x: 2 })).toContain('schon eine Nullstelle');
    expect(problem('newton', { b: 1, d: -4, x: 0 })).toContain('waagerecht');
    for (let i = 0; i < 200; i++) {
      const g = { a: rnd(0, 2), b: not0(-3, 3), c: rnd(-5, 5), d: rnd(-9, 9), x: rnd(-3, 3) };
      if (problem('newton', g)) continue;
      const f = (x: number) => g.a * x ** 3 + g.b * x * x + g.c * x + g.d;
      const df = (x: number) => 3 * g.a * x * x + 2 * g.b * x + g.c;
      const w = run('newton', g).wants as number[];
      const x1 = g.x - f(g.x) / df(g.x);
      expect(w[2]).toBeCloseTo(x1, 9);
      if (w.length === 6) expect(w[5]).toBeCloseTo(x1 - f(x1) / df(x1), 7);
    }
  });
});

describe('Verkehrsviertel', () => {
  it('Zwei Punkte, eine Gerade', () => {
    expect(run('line', { x: 1, y: 2, u: 4, w: -4 }).result).toBe('\\(y=-2x+4\\)');
    expect(run('line', { x: -2, y: 6, u: 4, w: -4 }).result).toBe('\\(y=-\\frac{5}{3}x+\\frac{8}{3}\\)');
    expect(run('line', { x: 1, y: 3, u: 5, w: 3 }).result).toContain('y=3');
    expect(problem('line', { x: 1, y: 3, u: 1, w: 4 })).toContain('senkrecht');
    for (let i = 0; i < 200; i++) {
      const [x, y, u, w] = [rnd(-6, 6), rnd(-6, 6), rnd(-6, 6), rnd(-6, 6)];
      if (x === u) continue;
      const r = run('line', { x, y, u, w });
      expect((r.wants[2] as number) * x + (r.wants[4] as number)).toBeCloseTo(y, 9);
      expect((r.wants[2] as number) * u + (r.wants[4] as number)).toBeCloseTo(w, 9);
    }
  });
  it('Scheitel zuerst', () => {
    expect(run('peak', { b: -6, c: 4 }).result).toBe('Scheitel \\(S\\left(3\\mid -5\\right)\\), also \\(f(x)=\\left(x-3\\right)^2-5\\)');
    expect(run('peak', { a: -1, b: -6, c: -14 }).result).toContain('f(x)=-\\left(x+3\\right)^2-5');
    expect(run('peak', { a: 2 }).result).toContain('f(x)=2x^2\\)');
    expect(run('peak', { b: 1, c: 1 }).result).toContain('\\left(x+\\frac{1}{2}\\right)^2+\\frac{3}{4}');
  });
  it('Bezugswinkel: alle Vielfachen von 30° und 45° von −720° bis 720°', () => {
    expect(run('quarter', { f: 'sin', g: 210 }).result).toBe('\\(\\sin(210^{\\circ})=-\\frac{1}{2}\\)');
    expect(run('quarter', { f: 'cos', p: '7/3' }).result).toBe('\\(\\cos(60^{\\circ})=\\frac{1}{2}\\)');
    expect(run('quarter', { f: 'TAN', p: '2/3' }).result).toBe('\\(\\tan(120^{\\circ})=-\\sqrt{3}\\)');
    const num = (t: string): number => {
      const m = /=(-?)(.*)\\\)$/.exec(t)!;
      const v = ({ '0': 0, '1': 1, '\\frac{1}{2}': 0.5, '\\frac{\\sqrt{2}}{2}': Math.SQRT1_2, '\\frac{\\sqrt{3}}{2}': Math.sqrt(3) / 2, '\\frac{\\sqrt{3}}{3}': 1 / Math.sqrt(3), '\\sqrt{3}': Math.sqrt(3) } as Record<string, number>)[m[2]!];
      return (m[1] ? -1 : 1) * v!;
    };
    let n = 0;
    for (let g = -720; g <= 720; g += 15) {
      for (const f of ['sin', 'cos', 'tan'] as const) {
        const p = problem('quarter', { f, g });
        if (g % 30 && g % 45) {
          expect(p).toContain('kein Vielfaches');
          continue;
        }
        if (f === 'tan' && Math.abs(g % 180) === 90) {
          expect(p).toContain('nicht definiert');
          continue;
        }
        n++;
        expect(num(run('quarter', { f, g }).result), `${f} ${g}`).toBeCloseTo(Math[f]((g * Math.PI) / 180), 9);
        expect(run('quarter', { f, p: `${g / 15}/12` }).result).toBe(run('quarter', { f, g }).result);
      }
    }
    expect(n).toBeGreaterThan(150);
    expect(problem('quarter', { f: 'sin', g: 30, p: '1/6' })).toContain('einmal');
    expect(problem('quarter', { f: 'sinus', g: 30 })).toContain('sin, cos oder tan');
  });
  it('Wellen-Steckbrief: Kurve trifft Hoch- und Tiefpunkt', () => {
    expect(run('wave', { M: 9, s: 1, m: 3, t: 7 }).result).toBe('\\(f(x)=3\\sin\\left(\\frac{1}{6}\\pi\\left(x+2\\right)\\right)+6\\), Periode 12');
    for (let i = 0; i < 100; i++) {
      const m = rnd(-5, 5);
      const M = m + rnd(1, 9);
      const s = rnd(-4, 4);
      const t = s + rnd(1, 9);
      const w = run('wave', { M, m, s, t }).wants as number[];
      const f = (x: number) => w[1]! * Math.sin(w[5]! * Math.PI * (x - w[6]!)) + w[2]!;
      expect(f(s)).toBeCloseTo(M, 8);
      expect(f(t)).toBeCloseTo(m, 8);
    }
  });
});

describe('Markt und Boten', () => {
  const pick = (n: number, k: number): number => (k === 0 || k === n ? 1 : k < 0 || k > n ? 0 : pick(n - 1, k - 1) + pick(n - 1, k));
  it('Plätze füllen', () => {
    expect(run('seats', { n: 7, k: 3, o: 'nein' }).result).toContain('=35');
    expect(run('seats', { n: 10, k: 4, o: 'ja' }).result).toContain('5040');
    expect(run('seats', { n: 5, k: 5, o: 'Ja' }).result).toContain('120');
    for (let n = 1; n <= 12; n++) for (let k = 1; k <= Math.min(n, 10); k++) expect(last(run('seats', { n, k, o: 'n' }))).toBe(pick(n, k));
    expect(problem('seats', { n: 3, k: 4, o: 'ja' })).toContain('höchstens');
    expect(problem('seats', { n: 3, k: 2, o: 'egal' })).toContain('ja oder nein');
  });
  it('Gute zu Guten: alle Fälle bis N = 10 ergeben zusammen 1', () => {
    expect(run('crate', { N: 8, K: 2, n: 3, k: 1 }).result).toContain('\\frac{15}{28}');
    for (let N = 2; N <= 10; N++)
      for (let K = 0; K <= N; K++)
        for (let n = 1; n <= N; n++) {
          let sum = 0;
          for (let k = 0; k <= n; k++) {
            if (problem('crate', { N, K, n, k })) continue;
            const r = run('crate', { N, K, n, k });
            sum += last(r, 2) / last(r);
          }
          expect(sum).toBeCloseTo(1, 9);
        }
  });
  it('Bernoulli: Summe über k ist 1, Brüche bleiben genau', () => {
    expect(run('hits', { n: 3, k: 2, p: '0,4' }).result).toBe('P(X = 2) = \\(\\frac{36}{125}\\), das sind etwa 0,288');
    expect(run('hits', { n: 4, k: 3, p: '1/3' }).result).toContain('\\frac{8}{81}');
    for (const p of [0.1, 0.25, 0.5, 0.8]) for (const n of [1, 4, 7, 10]) {
      let sum = 0;
      for (let k = 0; k <= n; k++) sum += last(run('hits', { n, k, p }));
      expect(sum).toBeCloseTo(1, 9);
    }
  });
  it('Sigma-Zaun', () => {
    expect(run('sigma', { n: 100, p: '0,2', k: 2 }).result).toBe('Der Bereich geht von 12 bis 28. Als Annahmebereich im Test rundest du nach außen: 12 bis 28.');
    expect(run('sigma', { n: 100, p: '0,2', k: '1,96' }).result).toContain('nach außen: 12 bis 28');
    expect(run('sigma', { n: 16, p: '0,5', k: 1 }).result).toContain('Achtung');
  });
  it('Auf die Standardglocke: Tafelwerte', () => {
    expect(run('bell', { m: 2000, s: 100, b: 2050 }).result).toContain('0,6915');
    expect(run('bell', { m: 500, s: 6, b: 488 }).result).toContain('0,0228');
    expect(run('bell', { m: 50, s: 5, b: '49,5' }).result).toContain('0,4602');
    expect(run('bell', { m: 50, s: 5, a: '47,5', b: '48,5' }).result).toContain('0,0736');
    expect(run('bell', { m: 0, s: 1, a: 1 }).result).toContain('0,1587');
    expect(run('bell', { m: 0, s: 1, a: -1 }).result).toContain('0,8413');
    expect(problem('bell', { m: 0, s: 1 })).toContain('mindestens eine Grenze');
  });
  it('Übertrag für Übertrag: 400 Zufallspaare', () => {
    expect(run('carry', { a: '1011', b: '110' }).result).toContain('10001_{2}');
    for (let i = 0; i < 400; i++) {
      const [a, b] = [rnd(0, 1023), rnd(0, 1023)];
      expect(last(run('carry', { a: a.toString(2), b: b.toString(2) }))).toBe((a + b).toString(2));
    }
    expect(problem('carry', { a: '12', b: '1' })).toContain('nur aus 0 und 1');
  });
  it('Kippen und eins dazu: alle 256 Muster hin und zurück', () => {
    for (let n = -128; n <= 127; n++) {
      const pattern = (n & 255).toString(2).padStart(8, '0');
      expect(last(run('invert', { z: String(n) }))).toBe(pattern);
      expect(last(run('invert', { z: pattern }))).toBe(n);
    }
    expect(problem('invert', { z: '200' })).toContain('−128 bis 127');
  });
});
