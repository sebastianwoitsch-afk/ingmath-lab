/** p33: Rechenhilfen mit eigenem Haus – jede Aufgabe unabhängig nachgerechnet, Schemata mit Zufallszahlen. */
import { describe, expect, it } from 'vitest';
import { solvePath } from '@core/cas/rules/strategy';
import { SCHEMES } from '@core/city/schemes';
import { answerOk } from '@core/city/scheme-kit';
import { toLatex } from '@core/math/latex';
import { evalFloat } from '@core/math/evaluate';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { cityWorld } from './services/city';
import { registry } from './registry';
import { exerciseFromPlan } from './services/exercises';
import { CONTEXT_IDS, claimContext } from '@core/knowledge/claim-context';
import { buildQuestion } from '@core/knowledge/questions';
import { createRng } from '@core/learning/generator/rng';
import { pitfallsOf } from './services/laws';
import { DEFAULT_SETTINGS } from '@core/persistence/store';

const NEW = ['fr.fraction-compare', 'fr.factor-middle', 'fr.factor-leading', 'pr.pythagoras', 'gr.quick-times', 'gr.mean'];
const P45 = ['gr.nines', 'gr.plausible', 'gr.unit-check', 'eq.sum-zero', 'fn.root-ladder', 'it.odd-zero', 'it.trick-spot', 'fr.trick-spot'];
const make = (id: string, d: number, seed: number): any => exerciseFromPlan({ skillId: registry.generator(id as never)!.skills[0]!, generatorId: id, mode: 'scratchpad', difficulty: d, reason: 'practice' } as never, seed);
const plain = (s: string) => s.replace(/\\left|\\right|\\\(|\\\)/g, '').replaceAll('{,}', '.').replaceAll('−', '-');
const vals = (e: any): number[] => e.table.cells.map((r: any) => r[0].answer.num / r[0].answer.den);
const nums = (s: string): number[] => [...plain(s).matchAll(/-?\d+(?:[.,]\d+)?/g)].map((m) => Number(m[0].replace(',', '.')));
const fracs = (s: string): number[] => [...plain(s).matchAll(/(-?)\\frac\{(-?\d+)\}\{(\d+)\}/g)].map((m) => (m[1] ? -1 : 1) * Number(m[2]) / Number(m[3]));
const each = (id: string, run: (e: any, d: number) => void) => { for (const d of registry.generator(id as never)!.difficulties) for (let s = 1; s <= 80; s++) run(make(id, d, s), d); };
/** Vorzahlen eines quadratischen Terms aus drei Stellen. */
const coeffs = (l: string): [number, number, number] => { const f = (x: number) => evalFloat(parseLatex(l), { x })!; const c = f(0); const a = (f(1) + f(-1)) / 2 - c; return [a, (f(1) - f(-1)) / 2, c]; };
const inside = (s: string) => /\\\((.+?)\\\)/.exec(s)![1]!;

describe('Neue Häuser', () => {
  it('jeder Skill steht in der Stadt, hat mindestens zwei Aufgabentypen, Karte, Themenkarte, Lexikon und Nutzen', () => {
    const world = cityWorld(DEFAULT_SETTINGS, new Map());
    for (const id of [...NEW, ...P45]) {
      expect(world.skills.some((s) => s.id === id), id).toBe(true);
      const m = registry.modules().find((x) => x.skills.some((s) => s.id === id))!;
      expect(m.generators.filter((g) => g.skills.includes(id as never)).length, id).toBeGreaterThanOrEqual(2);
      expect(m.laws!.some((l) => l.skills.includes(id as never)), id).toBe(true);
      expect(m.sheets!.some((t) => t.skills.includes(id as never)), id).toBe(true);
      expect(m.glossary!.some((g) => (g.skills as readonly string[] | undefined)?.includes(id)), id).toBe(true);
      expect(m.uses?.[id], id).toBeTruthy();
    }
  });
});

it('genau die Rechenhilfen tragen das Schild (p34)', () => {
  const world = cityWorld(DEFAULT_SETTINGS, new Map());
  expect(world.skills.filter((s) => s.trick).map((s) => s.id as string).sort()).toEqual([...NEW, ...P45, 'fr.mental-tricks'].sort());
});

describe('So geht es weiter (p35)', () => {
  it('jede Aufgabe einer Rechenhilfe sagt, was das Ergebnis bringt, und jede Gleichung darin stimmt', () => {
    const seen: string[] = [];
    for (const id of [...NEW, 'fr.mental-tricks']) for (const g of registry.generatorsFor(id as never, 'scratchpad')) for (const d of g.difficulties) for (let s = 1; s <= 40; s++) {
      const e = make(g.id, d, s);
      expect(e.next, `${g.id} ${d}`).toBeTruthy();
      expect(e.next).not.toMatch(/NaN|undefined|\+-|--|(^|[\s(])1x/);
      for (const [, l] of e.next.matchAll(/\\\((.+?)\\\)/g)) {
        if (!l.includes('=') || /pm|tan|^x=|=0$/.test(l)) continue;
        const parts = l.replace(/:2=/, '\\cdot 0{,}5=').split('=').map((t: string) => parseLatex(t));
        for (const x of [2.3, -1.7]) for (const q of parts) expect(evalFloat(q, { x }), l).toBeCloseTo(evalFloat(parts[0]!, { x })!, 6);
        seen.push(l);
      }
    }
    expect(seen.length).toBeGreaterThan(800);
  });
});

describe('So geht es weiter, überall (p36)', () => {
  it('jeder Aufgabentyp im Schmierblatt hat einen Text, jeder Text gehört zu einem Typ', () => {
    const missing: string[] = [];
    const texts = new Map<string, string[]>();
    for (const m of registry.modules()) for (const g of m.generators) {
      if (!g.modes.includes('scratchpad')) continue;
      for (const d of g.difficulties) for (let s = 1; s <= 6; s++) {
        const next = make(g.id, d, s).next as string | undefined;
        if (!next || next.length < 60) missing.push(`${g.id} ${d}`);
        else {
          expect(next.replace(/\\\(.*?\\\)/g, ''), g.id).not.toMatch(/\\|\*\*|NaN|undefined|\{,\}|(?:^|[\s(])-\d/);
          expect(next.split('\\(').length, g.id).toBe(next.split('\\)').length);
          texts.set(next, [...(texts.get(next) ?? []), g.id]);
        }
      }
    }
    expect([...new Set(missing)]).toEqual([]);
    // Zahlenrechnungen in den Texten stimmen
    let n = 0;
    for (const [t, ids] of texts) for (const [, l] of t.matchAll(/\\\((.+?)\\\)/g)) {
      if (!/=/.test(l!) || /[a-zA-Z]/.test(l!.replace(/\\(frac|cdot|sqrt|left|right|log|ln|lg|sin|cos|pi|circ)/g, '')) || /approx|\\[,lo]g?e?q?\b/.test(l!.replace(/\\log/g, ''))) continue;
      const v = l!.split('=').map((x) => evalFloat(parseLatex(x), {}));
      n++;
      for (const x of v) expect(x, `${ids[0]}: ${l}`).toBeCloseTo(v[0]!, 6);
    }
    expect(n).toBeGreaterThan(15);
  }, 240_000);
  it('quadratische Texte rechnen richtig', () => {
    let n = 0;
    for (const id of ['eq.pq', 'eq.pure', 'eq.complete-square', 'fr.vieta']) each(id, (e) => {
      for (const [, l] of e.next.matchAll(/\\\((x\^2.*?|-?\d*x\^2.*?)\\\)/g)) {
        if (!l.includes('=') || l.endsWith('=0') || /[a-wyz]/.test(l.replace(/left|right|cdot/g, ''))) continue;
        n++;
        const [a, b] = l.split('=').map((t: string) => parseLatex(t));
        for (const x of [2.3, -1.7]) expect(evalFloat(b!, { x }), l).toBeCloseTo(evalFloat(a!, { x })!, 6);
      }
    });
    expect(n).toBeGreaterThan(200);
  });
});

describe('Aufgaben nachgerechnet', () => {
  it('Brüche vergleichen', () => {
    each('fr.compare', (e, d) => {
      const right = e.choice.options.filter((o: any) => o.correct);
      expect(right, e.instruction).toHaveLength(1);
      const fs = fracs(e.instruction);
      if (d === 5) { const o = fracs(right[0].text); expect(o).toEqual([...fs].sort((a, b) => a - b)); expect(e.choice.options).toHaveLength(4); return; }
      const best = Math.max(...fs);
      expect(right[0].text === 'Mia' ? fs[0] : right[0].text === 'Jonas' ? fs[1] : fracs(right[0].text)[0], e.instruction).toBe(best);
    });
    each('fr.compare-cross', (e, d) => {
      const v = vals(e);
      const fs = fracs(e.instruction);
      if (d === 1) expect(v[0]! > v[1]!).toBe(fs[0]! > fs[1]!);
      if (d === 3) expect(v[0]).toBeCloseTo(fs[0]! - fs[1]!, 9);
      if (d === 5) { const b = Number(/\{n\}\{(\d+)\}|\\frac\{n\}\{(\d+)\}/.exec(e.instruction)![1] ?? /\\frac\{n\}\{(\d+)\}/.exec(e.instruction)![1]); expect(v[0]! / b).toBeGreaterThan(fs[0]!); expect((v[0]! - 1) / b).toBeLessThanOrEqual(fs[0]!); }
    });
  });
  it('Mitte und Abstand', () => {
    each('fr.middle-distance', (e, d) => {
      const [p, q] = vals(e) as [number, number];
      const [S, P] = d === 5 ? (nums(e.instruction) as [number, number]) : (([, b, c]) => [-b, c] as const)(coeffs(inside(e.instruction)));
      if (d === 1) { expect(p).toBeCloseTo(S / 2); expect(q * q).toBeCloseTo(p * p - P); } else { expect(p + q).toBeCloseTo(S); expect(p * q).toBeCloseTo(P); expect(p).toBeLessThan(q); }
    });
    each('fr.middle-exists', (e) => {
      const [, b, c] = coeffs(inside(e.instruction));
      const D = (b * b) / 4 - c;
      expect(e.choice.options.findIndex((o: any) => o.correct)).toBe(D < 0 ? 2 : Number.isInteger(Math.sqrt(D)) ? 0 : 1);
    });
  });
  it.each(['fr.middle-factor', 'fr.leading'])('%s: der Lösungsweg endet in der Zielform', (id) => {
    const g = registry.generator(id as never)!;
    const seen = new Set<string>();
    each(id, (e) => {
      if (e.table) { const [a, b] = vals(e) as [number, number]; const [l, rest] = inside(e.instruction).split('='); const r = rest!.replace('a\\cdot x+b', `${a}x${b < 0 ? b : `+${b}`}`); for (const x of [-3, 2, 5]) expect(evalFloat(parseLatex(r), { x })).toBeCloseTo(evalFloat(parseLatex(l!), { x })!, 6); return; }
      const path = solvePath(e.start.ast, g.strategy ?? registry.modules()[0]!.rules);
      const steps = path.map((p) => p.application.ruleId as string);
      seen.add(steps.join(' '));
      const last = path.at(-1)!.ast;
      expect(toLatex(last), e.start.latex).toMatch(/^\d*(\\cdot)?\s*\(?/);
      for (const x of [-3, 2, 5]) for (const p of path) expect(evalFloat(p.ast, { x }), toLatex(p.ast)).toBeCloseTo(evalFloat(e.start.ast, { x })!, 6);
      expect(registry.targetForm?.('fr/fully-factored' as never)?.check(last, { id: 'fr/fully-factored' } as never) ?? [], `${e.start.latex} → ${toLatex(last)}`).toEqual([]);
      if (id === 'fr.leading') expect(steps, e.start.latex).toContain('fr/split-middle');
    });
    expect(seen.size).toBeLessThan(6);
  });
  it('Zahlen zum Aufteilen', () => {
    each('fr.leading-numbers', (e, d) => {
      const v = vals(e);
      if (d === 5) return;
      const [a, b, c] = coeffs(inside(e.instruction));
      const [lo, up] = v.slice(-2) as [number, number];
      if (d === 1) expect(v[0]).toBeCloseTo(a * c);
      expect(lo + up).toBeCloseTo(b); expect(lo * up).toBeCloseTo(a * c); expect(lo).toBeLessThan(up);
    });
  });
  it('Malnehmen', () => {
    for (const id of ['gr.times-eleven', 'gr.times-teens']) each(id, (e, d) => {
      const l = [...e.instruction.matchAll(/\\\((.+?)\\\)/g)].map((m: any) => m[1]).at(-1) as string;
      if (d === 5) { const [f, , r] = /^(\d+)\\cdot n(=)(\d+)$/.exec(l)!.slice(1); expect(Number(f) * vals(e)[0]!).toBe(Number(r)); } else expect(vals(e)[0]).toBeCloseTo(evalFloat(parseLatex(l), {})!, 6);
    });
  });
  it('Mittelwert', () => {
    each('gr.mean-guess', (e, d) => {
      const ns = nums(e.instruction.replace(/Berechne.*|Nimm.*/, ''));
      const v = vals(e).at(-1)!;
      if (d === 5) expect((ns.slice(0, 4).reduce((a, b) => a + b, 0) + v) / 5).toBeCloseTo(ns.at(-1)!);
      else expect(v).toBeCloseTo(ns.reduce((a, b) => a + b, 0) / ns.length, 6);
    });
    each('gr.mean-weighted', (e, d) => {
      const n = nums(e.instruction.replaceAll('-mal', ' mal'));
      const v = vals(e)[0]!;
      if (d === 5) expect(v).toBeCloseTo((n[0]! * n[1]! + n[2]!) / (n[0]! + 1)); else expect(v).toBeCloseTo((n[1]! * n[2]! + n[3]! * n[4]! + n[5]! * n[6]!) / n[0]!, 6);
    });
  });
  it('Pythagoras', () => {
    each('pr.triple-side', (e, d) => {
      const [p, q] = nums(e.instruction) as [number, number];
      const v = vals(e);
      if (d === 3) expect(v[0]! ** 2 + Math.min(p, q) ** 2).toBeCloseTo(Math.max(p, q) ** 2);
      else if (d === 5) { expect(v[0]! ** 2 + p * p).toBeCloseTo(q * q); expect(v[1]).toBe(v[0]! * p); } else expect(v[0]! ** 2).toBeCloseTo(p * p + q * q);
    });
    each('pr.triple-check', (e) => {
      expect(e.choice.options).toHaveLength(3);
      for (const o of e.choice.options) { const [a, b, c] = nums(o.text) as [number, number, number]; expect(a * a + b * b === c * c, o.text).toBe(o.correct); }
    });
  });
});

describe('Schemata', () => {
  const run = (id: string, v: Record<string, string>) => {
    const s = SCHEMES.find((x) => x.id === id)!;
    if (s.problem?.(v)) return { problem: s.problem(v)! };
    const done: string[] = [];
    for (let i = 0; i < 30; i++) {
      const st = s.next(v, done);
      if (!st) break;
      const a = String(st.want);
      expect(answerOk(st, a), `${id} ${st.ask}`).toBe(true);
      expect(`${st.ask}${st.tip ?? ''}`).not.toMatch(/NaN|undefined|\+ −|− −|-\d/);
      done.push(a);
    }
    const r = s.result(v, done);
    expect(s.useOf!(v) ?? '').not.toMatch(/NaN|undefined|Infinity/);
    expect(r).not.toMatch(/NaN|undefined|\+-|--/);
    return { r, n: done.length };
  };
  it('Beispiele', () => {
    expect(run('cross', { a: '3', b: '7', c: '4', d: '9' }).r).toBe('3/7 ist kleiner als 4/9');
    expect(run('cross', { a: '-3', b: '7', c: '-4', d: '9' }).r).toContain('größer');
    expect(run('split', { a: '2', b: '7', c: '3' }).r).toBe('\\(\\left(2x+1\\right)\\left(x+3\\right)\\)');
    expect(run('split', { a: '4', b: '-14', c: '6' }).problem).toContain('2x² − 7x + 3');
    expect(run('split', { a: '-2', b: '7', c: '-3' }).problem).toContain('2x² − 7x + 3');
    expect(run('split', { a: '2', b: '1', c: '5' }).r).toContain('negativ');
    expect(run('split', { a: '2', b: '5', c: '1' }).r).toContain('pq-Formel');
    expect(run('split', { a: '4', b: '12', c: '9' }).r).toContain('^2');
    expect(run('mean', { w: '98; 103; 101; 106', m: '100' }).r).toContain('102');
    expect(run('mean', { w: '20,1 19,8 20,3', m: '20' }).r).toContain('20,0667');
    expect(run('mean', { w: '98; x', m: '100' }).problem).toBeTruthy();
  });
  it('Mitte aufteilen findet jede ganzzahlige Zerlegung', () => {
    let n = 0;
    for (const p of [1, 2, 3, 4, 6]) for (const r of [2, 3, 5]) for (let q = -5; q <= 5; q++) for (let s = -5; s <= 5; s++) {
      if (!q || !s) continue;
      const [a, b, c] = [p * r, p * s + q * r, q * s];
      const { r: out } = run('split', { a: String(a), b: String(b), c: String(c) });
      if (!out) continue;
      n++;
      for (const x of [-2, 1, 4]) expect(evalFloat(parseLatex(out.slice(2, -2)), { x }), `${a} ${b} ${c}: ${out}`).toBeCloseTo(a * x * x + b * x + c, 6);
    }
    expect(n).toBeGreaterThan(300);
  });
});

describe('Wahr oder falsch: Die Lage steht dabei', () => {
  it('Dreisatz mit Maschinen nennt die Maschinen', () => {
    const law = registry.allLaws().find((l) => l.code === 'R10')!;
    for (let s = 1; s <= 30; s++) {
      const q = buildQuestion('true-false', law, { rng: createRng(s), pitfalls: pitfallsOf(law), others: [] }) as any;
      expect(q.context).toContain(q.isTrue ? 'Kabel' : 'Maschinen');
    }
  });
  it('alle Kennungen gibt es, und eine Situation verrät die Antwort nicht', () => {
    for (const id of CONTEXT_IDS.bugs) expect(registry.bugPattern(id as never), id).toBeDefined();
    for (const id of CONTEXT_IDS.laws) expect(registry.allLaws().some((l) => l.id === id), id).toBe(true);
    const leaks: string[] = [];
    for (const l of registry.allLaws()) for (const b of pitfallsOf(l)) if (!!claimContext(l, b) !== !!claimContext(l)) leaks.push(`${l.code} ${b.id}`);
    expect(leaks).toEqual([]);
  });
  it('eine Aussage ist eine Aussage: ohne Gleichheits- oder Folgezeichen braucht sie eine Situation', () => {
    const bare = registry.allLaws().flatMap((l) => pitfallsOf(l).filter((b) => !/[=<>]|\\(le|ge|ne|iff|implies|approx|Rightarrow)\b/.test(b.wrongLaw) && !claimContext(l, b)).map((b) => b.id));
    expect(bare).toEqual([]);
  });
});
