/** Fehler aus der Gesamtprüfung (p27): Jeder Fall war einmal falsch bewertet oder falsch angezeigt. */
import { describe, expect, it } from 'vitest';
import { hintFor } from '@core/cas/hints/hints';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { createRng } from '@core/learning/generator/rng';
import { evalFloat } from '@core/math/evaluate';
import { toLatex } from '@core/math/latex';
import { asLatex, type DomainSpec } from '@core/math/types';
import { adapter, engine, lookupTargetForm, registry } from './registry';
import { referenceSets } from './services/reference-sets';

const T = (s: string) => {
  const p = adapter.parse(asLatex(s));
  if (!p.ok) throw new Error(`nicht lesbar: ${s}`);
  return p.term;
};
const X: DomainSpec = { variables: [{ name: 'x', set: 'R', role: 'unknown' }] };
const mods = registry.modules().map((m) => m.manifest.id);
const step = (from: string, to: string, origin?: string, domain: DomainSpec = X) =>
  engine.evaluateStep({ previous: T(from), current: asLatex(to), lineIndex: 1, domain, targetForms: [], bugPatterns: registry.activeBugPatterns(mods), rules: [], ...(origin ? { origin: T(origin) } : {}) });
const make = (id: string, seed: number, difficulty: number): any => {
  const g = registry.generator(id as never)! as any;
  const m = registry.modules().find((x) => x.generators.includes(g))!;
  return g.generate({ rng: createRng(seed), mode: 'scratchpad', difficulty, policy: g.policy?.(difficulty) ?? m.numberPolicy(difficulty as never) });
};

describe('Nicht definierte Zahlenterme', () => {
  it.each([
    [String.raw`\frac{7}{5}-\frac{1}{5}`, String.raw`\frac{6}{0}`, 'durch 0'],
    [String.raw`4`, String.raw`\sqrt{-4}`, 'negative Zahl'],
    [String.raw`\sqrt{5^2-3^2}`, String.raw`5+\sqrt{-9}`, 'negative Zahl'],
    [String.raw`\log_3(9)`, String.raw`\log_3(-9)`, 'positiven Zahlen'],
  ])('%s ⟶ %s ist falsch und sagt warum', (a, b, why) => {
    const ev = step(a, b);
    expect(ev.verdict).toBe('not-equivalent');
    expect(ev.note).toContain(why);
  });
  it('der Bruchquetscher (3−2)/(8−8) wird erkannt', () => {
    expect(step(String.raw`\frac{3}{8}-\frac{2}{8}`, String.raw`\frac{3-2}{8-8}`).bugMatches[0]?.mutation.patternId).toBe('core/fraction-add-across');
  });
  it('Kürzen mit x bleibt „eingeschränkt richtig“', () => {
    expect(step(String.raw`\frac{x^2-1}{x-1}`, 'x+1').verdict).toBe('equivalent-restricted');
  });
});

describe('Hochzahl hinter der Funktion', () => {
  it.each([
    [String.raw`\sin(x)^2`, Math.sin(2) ** 2],
    [String.raw`\ln(x)^3`, Math.log(2) ** 3],
    [String.raw`\log_2(x)^2`, 1],
    [String.raw`\ln^2(x)`, Math.log(2) ** 2],
    [String.raw`\ln x^2`, Math.log(4)],
    [String.raw`\ln(x^3)`, Math.log(8)],
    [String.raw`\sin(30)^{\circ}`, 0.5],
    [String.raw`\sin(30^\circ)`, 0.5],
  ])('%s', (s, want) => {
    const e = parseLatex(s);
    expect(evalFloat(e, { x: 2 })).toBeCloseTo(want, 9);
    // Drucken und wieder lesen ergibt denselben Wert
    expect(evalFloat(parseLatex(toLatex(e)), { x: 2 })).toBeCloseTo(want, 9);
  });
  it('ln(x³) = ln(x)³ ist falsch', () => {
    expect(step(String.raw`\ln(x^3)`, String.raw`\ln(x)^3`, undefined, { variables: [{ name: 'x', set: 'R', role: 'unknown', min: 1 }] } as never).verdict).toBe('not-equivalent');
  });
});

describe('Scheinlösungen und Rundung', () => {
  it('eine Scheinlösung darf wegfallen, eine echte nicht', () => {
    const ok = step(String.raw`x=1\lor x=6`, 'x=6', String.raw`\sqrt{x+3}=x-3`);
    expect(ok.verdict).toBe('equivalent');
    expect(ok.remark).toContain('Scheinlösung aussortiert');
    expect(step(String.raw`x=1\lor x=6`, 'x=1', String.raw`\sqrt{x+3}=x-3`).verdict).toBe('lost-solutions');
    expect(step(String.raw`x=1\lor x=6`, 'x=6', 'x^2-7x+6=0').verdict).toBe('lost-solutions');
  });
  it('gerundet statt genau: eigener Hinweis', () => {
    expect(step('e^x=3', 'x=1{,}099').note).toContain('gerundet');
    expect(step('e^x=3', 'L=\\{1{,}099\\}', 'e^x=3').note).toContain('gerundet');
    expect(step('e^x=3', 'x=1{,}2').note).not.toContain('gerundet');
  });
  it('gemischte Zahl: Hinweis statt nur „falsch“', () => {
    for (let i = 0; i < 2; i++) expect(step(String.raw`\frac{1}{2}+2`, String.raw`2\frac{1}{2}`).note).toContain('gemischte Zahl');
  });
  it('mehrere Lösungen mit Komma: sagt, wie es geht', () => {
    expect(step('x^2-5x+6=0', 'x=2, x=3').note).toContain('∨');
  });
  it('Tipp für L ist genau und wird angenommen', () => {
    for (let s = 1; s <= 12; s++) for (const d of [3, 4, 5]) {
      const e = make('eq.exp-equation', s * 101, d);
      const L = referenceSets(e, 'paren')?.solution;
      if (!L) continue;
      expect(L).not.toMatch(/\d\{,\}\d/);
      expect(engine.evaluateStep({ previous: e.reference.at(-1).term, current: asLatex(`L=${L}`), lineIndex: 9, domain: e.domain, targetForms: [], bugPatterns: [], rules: [], origin: e.start }).verdict).toBe('equivalent');
    }
  });
});

describe('Tipps führen bis zum Ende, auch wenn Brüche getippt sind', () => {
  it.each([['eq.complete-square', 3], ['fn.vertex-form', 4], ['fn.vertex-form', 5]] as const)('%s Stufe %i', (id, d) => {
    const g = registry.generator(id as never)!;
    for (let s = 1; s <= 10; s++) {
      const e = make(id, s * 977, d);
      if (e.table || e.choice) continue;
      let last = e.start;
      let done = false;
      for (let i = 0; i < 20 && !done; i++) {
        const h = hintFor({ current: last.ast, level: 3, rules: g.strategyFor?.(e.domain) ?? g.strategy, targetForms: e.targetForms, lookup: lookupTargetForm });
        expect(h.level, `${id} ${e.start.latex} hängt bei ${last.latex}`).toBe(3);
        const next = (h as { nextStep: { latex: string } }).nextStep.latex;
        const ev = engine.evaluateStep({ previous: last, current: asLatex(next), lineIndex: i + 1, domain: e.domain, targetForms: e.targetForms, bugPatterns: [], rules: [], origin: e.start });
        done = ev.targetForm.satisfied;
        last = T(next);
      }
      expect(done, `${id} ${e.start.latex} endet bei ${last.latex}`).toBe(true);
    }
  });
});

describe('Anzeige in allen Aufgaben', () => {
  const FLAWS: readonly [string, RegExp][] = [
    ['Vorzahl 1 vor Buchstabe', /\\\([^)]*(?<![\d.,}^_])1[a-z](?![a-z])/],
    ['Mehrzahl nach 1', /(?<![\d.,−])\b1 (Stunden|Sekunden|Minuten|Jahren?|Tagen?|Pumpen|Versuchen|Störungen|Antworten|Standardabweichungen|Personen|Kugeln)\b/],
    ['Punkt statt Komma', /(?<![\d.])\d\.\d(?![\d.]*\.)/],
    ['doppeltes Leerzeichen', /\S {2,}\S/],
    ['Leerzeichen vor Punkt', / \.(?!\.)/],
    ['kaputter Text', /undefined|NaN|\[object/],
  ];
  it('kein Text mit Schreibfehlern aus dem Baukasten', () => {
    const bad: string[] = [];
    const look = (id: string, v: unknown): void => {
      if (typeof v === 'string') for (const [name, re] of FLAWS) if (re.test(v)) bad.push(`${id}: ${name}: ${v.slice(0, 160)}`);
      if (Array.isArray(v)) v.forEach((x) => look(id, x));
      else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (['instruction', 'text', 'feedback', 'question', 'explanation', 'hints', 'solution', 'choice', 'options', 'table', 'guide', 'before', 'after', 'cells', 'mistakes', 'answer', 'noAnswer', 'check'].includes(k)) look(id, x);
    };
    for (const m of registry.modules()) for (const g of m.generators) for (const d of g.difficulties) for (let s = 0; s < 3; s++) {
      if (!g.modes.includes('scratchpad')) continue;
      try { look(g.id, make(g.id, s * 7919 + d * 13 + 5, d)); } catch { /* keine Aufgabe für diesen Startwert */ }
    }
    expect([...new Set(bad)]).toEqual([]);
  }, 120_000);
  it('Blitz zeigt nie zweimal dieselbe Antwort', () => {
    const g = registry.generator('eq.polynomial' as never)! as any;
    const m = registry.modules().find((x) => x.generators.includes(g))!;
    for (let s = 0; s < 80; s++) {
      const e = g.generate({ rng: createRng(s * 31 + 1), mode: 'blitz', difficulty: 1, policy: g.policy?.(1) ?? m.numberPolicy(1) });
      if (e.question.kind !== 'which-equivalent') continue;
      const shown = e.question.options.map((o: any) => o.content.latex);
      expect(new Set(shown).size).toBe(shown.length);
    }
  });
});

describe('Karten und Namen', () => {
  it('jedes Kürzel gehört zu genau einer Karte', () => {
    const codes = registry.allLaws().map((l) => l.code);
    expect(codes.filter((c, i) => codes.indexOf(c) !== i)).toEqual([]);
  });
  it('Skillnamen tragen kein Kürzel', () => {
    expect(registry.allSkills().filter((s) => /^[A-Z]{1,2}\d+ |\(Ing\.\)/.test(s.title)).map((s) => s.title)).toEqual([]);
  });
  it('Bruchquetscher führt zur Karte „ungleichnamig addieren“, alle Zuordnungen zeigen auf echte Karten', () => {
    expect(registry.lawsForBug('core/fraction-add-across' as never)[0]?.id).toBe('fr/add-different');
    for (const m of registry.modules()) for (const [bug, law] of Object.entries(m.bugLaws ?? {})) {
      expect(registry.bugPattern(bug as never), bug).toBeDefined();
      expect(registry.law(law as never), law).toBeDefined();
    }
  });
});
