import { describe, expect, it } from 'vitest';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { CORE_BUG_PATTERNS, CORE_SET_PATTERNS, CORE_VALUE_PATTERNS } from '@core/cas/bugs/library';
import { detectBugs } from '@core/cas/bugs/detect';
import { lineKindOf } from '@core/cas/adapter/mathjson';
import { solvePath } from '@core/cas/rules/strategy';
import { CORE_TARGET_FORMS } from '@core/cas/target-forms';
import { verifyLaw } from '@core/knowledge/verify';
import { createRng } from '@core/learning/generator/rng';
import { toLatex } from '@core/math/latex';
import { createRegistry } from '@core/plugin/registry';
import { equationsModule } from '@modules/equations';
import { fractionsTermsModule } from '@modules/fractions-terms';
import { powersRootsModule } from '@modules/powers-roots';
import { functionsModule } from '.';
import { FN_BUG_PATTERNS } from './bugs';
import { FN_GENERATORS } from './generators';
import { FN_LAWS } from './knowledge';
import { inverseLab } from './labs/inverse';
import { transformLab } from './labs/transform';
import { additionTheorem, combineConstants, evaluateFn, expOfLn, foldExactProducts, foldExactSums, hyperbolicDef, solveForX, trigValue, vertexForm } from './rules';
import { growthLab } from './labs/growth';
import { sineLab } from './labs/sine';
import { rationalLab } from './labs/rational';
import { epsilonDeltaLab } from './labs/epsilon-delta';
import { cancelFactor, rationalDivide } from './rules';
import { vertexFormTarget } from './target-forms';

const P = parseLatex;
const X = { variables: [{ name: 'x', set: 'R' as const, role: 'unknown' as const }] };

describe('Modul „Funktionen“', () => {
  it('besteht die Registry-Validierung', () => {
    const reg = createRegistry({ bugPatterns: [...CORE_BUG_PATTERNS, ...CORE_SET_PATTERNS, ...CORE_VALUE_PATTERNS], targetForms: CORE_TARGET_FORMS });
    reg.register(powersRootsModule);
    reg.register(fractionsTermsModule);
    reg.register(equationsModule);
    reg.register(functionsModule);
    expect(reg.validate()).toEqual([]);
    expect(reg.lawsForBug('fn/shift-direction' as never)[0]?.code).toBe('FN6');
  });

  it('jeder Skill hat Generatoren, jeder Generator einen Rechnerweg-Eintrag', () => {
    for (const s of functionsModule.skills) expect(FN_GENERATORS.some((g) => g.skills.includes(s.id)), s.id).toBe(true);
    for (const g of FN_GENERATORS) expect(functionsModule.calculator?.[g.id], g.id).toBeDefined();
  });
});

describe('Regeln', () => {
  const path = (t: string) => solvePath(P(t), [vertexForm, combineConstants, evaluateFn]).map((s) => toLatex(s.ast));

  it('quadratische Ergänzung mit sichtbarem Ausgleich, dann zusammenfassen', () => {
    expect(path('x^2+6x+5')).toEqual(['\\left(x+3\\right)^{2}-3^{2}+5', '\\left(x+3\\right)^{2}-9+5', '\\left(x+3\\right)^{2}-4']);
    expect(path('2x^2-8x+3').at(-1)).toBe('2\\cdot \\left(x-2\\right)^{2}-5');
    expect(path('-x^2+4x').at(-1)).toBe('-\\left(x-2\\right)^{2}+4');
  });

  it('Zielform Scheitelpunktform', () => {
    expect(vertexFormTarget.check(P('2\\left(x-2\\right)^{2}-5'), { id: 'fn/vertex-form' } as never)).toEqual([]);
    expect(vertexFormTarget.check(P('\\left(x+3\\right)^{2}-9+5'), { id: 'fn/vertex-form' } as never)).not.toEqual([]);
    expect(vertexFormTarget.check(P('x^2+6x+5'), { id: 'fn/vertex-form' } as never)).not.toEqual([]);
  });

  it('nach x auflösen', () => {
    const r = solveForX.apply(P('y=2x+4'));
    expect(r).toHaveLength(1);
    expect(toLatex(r[0]!.result)).toContain('x=');
  });
});

describe('Fehlermuster', () => {
  it.each([
    ['fn/vertex-sign', 'x^2+6x+5', '\\left(x-3\\right)^2-4'],
    ['fn/square-no-balance', 'x^2+6x+5', '\\left(x+3\\right)^2+5'],
  ])('erkennt %s', (id, prev, cur) => {
    const c = P(cur);
    const ids = detectBugs(P(prev), c, lineKindOf(c), [...FN_BUG_PATTERNS, ...CORE_BUG_PATTERNS], X).map((m) => m.mutation.patternId);
    expect(ids).toContain(id);
  });
});

describe('Wissenskarten FN und A5', () => {
  it.each(FN_LAWS.map((l) => [`${l.code} ${l.title}`, l] as const))('%s ist korrekt und vollständig', (_n, law) => {
    expect(verifyLaw(law)).toEqual([]);
  });

  it('A5 ersetzt die quadratische Ergänzung', () => {
    const a5 = FN_LAWS.find((l) => l.code === 'A5')!;
    expect(a5.kind).toBe('shortcut');
    expect(a5.replaces?.lawIds).toContain('fn/vertex-form');
  });
});

describe('Generatoren', () => {
  it('liefern in allen Modi und Stufen Aufgaben; Graph-Aufgaben haben einen Plot', () => {
    for (const g of FN_GENERATORS)
      for (const mode of g.modes)
        for (const difficulty of [1, 3, 5] as const) {
          const ex = g.generate({ rng: createRng(7 + difficulty), mode, difficulty, policy: functionsModule.numberPolicy(difficulty) });
          expect(ex.generatorId).toBe(g.id);
          // Rückwärtsaufgaben („fehlender Wert") kommen ohne Bild aus
          const ask = 'table' in ex && !!ex.table?.solution;
          if (!ask && ['fn.match-graph', 'fn.mirror-graph', 'fn.transform-params', 'fn.restrict-domain'].includes(g.id)) {
            const plotted = 'plot' in ex && !!ex.plot;
            const optionPlots = 'choice' in ex && !!ex.choice?.options.some((o) => o.plot);
            expect(plotted || optionPlots, g.id).toBe(true);
          }
        }
  });

  it('Musterlösungen wiederholen keine Zeile (keine Schleifen)', () => {
    for (const g of FN_GENERATORS)
      for (const difficulty of [1, 3, 5] as const) {
        if (!g.modes.includes('scratchpad')) continue;
        const ex = g.generate({ rng: createRng(11 + difficulty), mode: 'scratchpad', difficulty, policy: functionsModule.numberPolicy(difficulty) });
        const ref = 'reference' in ex ? ex.reference.map((r) => String(r.term.latex)) : [];
        expect(new Set(ref).size, `${g.id}: ${ref.join(' | ')}`).toBe(ref.length);
        // Ab Stufe 4 stehen zwei Hyperbelfunktionen im Term, jede wird einzeln eingesetzt
        expect(ref.length, g.id).toBeLessThan(difficulty > 3 ? 14 : 10);
      }
  });

  it('Auswahlaufgaben zur Umkehrfunktion enthalten die typischen Fehler als Ablenker', () => {
    const g = FN_GENERATORS.find((x) => x.id === 'fn.inverse-choice')!;
    const ex = g.generate({ rng: createRng(3), mode: 'scratchpad', difficulty: 2, policy: functionsModule.numberPolicy(2) });
    const bugs = 'choice' in ex ? ex.choice!.options.map((o) => o.bug) : [];
    expect(bugs).toEqual(expect.arrayContaining(['fn/inverse-reciprocal', 'fn/inverse-not-swapped']));
  });
});

describe('Labs (bidirektional)', () => {
  it('Transformationen', () => {
    expect(transformLab.fromTerm(P('y=2\\left(x-3\\right)^2+1'))).toEqual({ f: 0, a: 2, b: 1, c: 3, d: 1 });
    expect(transformLab.fromTerm(P('y=-\\sqrt{x+2}-1'))).toEqual({ f: 1, a: -1, b: 1, c: -2, d: -1 });
    const p = { f: 2, a: -2, b: 2, c: 1, d: 3 };
    expect(transformLab.fromTerm(transformLab.toTerm(p))).toEqual(p);
    const scene = transformLab.scene({ f: 0, a: 1, b: 1, c: 2, d: -1 });
    expect(scene.plot?.curves).toHaveLength(2);
    expect(scene.plot?.points?.[0]).toMatchObject({ x: 2, y: -1 });
  });

  it('Umkehrfunktion', () => {
    expect(inverseLab.fromTerm(P('y=\\frac{x-3}{2}'))).toMatchObject({ f: 0, k: 3 });
    expect(inverseLab.fromTerm(inverseLab.toTerm({ f: 2, k: -1, t: 1.5 }))).toMatchObject({ f: 2, k: -1 });
    const pts = inverseLab.scene({ f: 1, k: -2, t: 1.5 }).plot!.points!;
    expect(pts[1]).toMatchObject({ x: pts[0]!.y, y: pts[0]!.x });
  });
});

describe('Schritt 3: Wachstum, Trigonometrie, Hyperbelfunktionen', () => {
  const path = (t: string, rules: Parameters<typeof solvePath>[1]) => solvePath(P(t), rules).map((s) => toLatex(s.ast));
  const ADD = [additionTheorem, trigValue, foldExactProducts, combineConstants, evaluateFn, foldExactSums];

  it('Additionstheorem bis zur Zahl', () => {
    expect(path('\\sin\\left(\\frac{\\pi}{3}+\\frac{\\pi}{6}\\right)', ADD).at(-1)).toBe('1');
    expect(path('\\cos\\left(\\frac{2\\pi}{3}-\\frac{\\pi}{6}\\right)', ADD).at(-1)).toBe('0');
    expect(path('\\cos\\left(\\frac{\\pi}{3}+\\frac{\\pi}{3}\\right)', ADD).at(-1)).toBe('-\\frac{1}{2}');
  });

  it('Werte am Einheitskreis in einem Schritt', () => {
    expect(path('2\\cdot \\sin\\left(\\frac{5\\pi}{6}\\right)-\\cos\\left(\\frac{2\\pi}{3}\\right)', ADD)[0]).toBe('2\\cdot \\frac{1}{2}-\\left(-\\frac{1}{2}\\right)');
  });

  it('cosh(ln a) über e-Terme', () => {
    expect(path('\\cosh\\left(\\ln 2\\right)', [hyperbolicDef, expOfLn, combineConstants, evaluateFn]).at(-1)).toBe('\\frac{5}{4}');
  });

  it('erkennt sin(α + β) = sin α + sin β', () => {
    const prev = P('\\sin\\left(\\frac{\\pi}{4}+\\frac{\\pi}{6}\\right)');
    const cur = P('\\sin\\left(\\frac{\\pi}{4}\\right)+\\sin\\left(\\frac{\\pi}{6}\\right)');
    const ids = detectBugs(prev, cur, lineKindOf(cur), [...FN_BUG_PATTERNS, ...CORE_BUG_PATTERNS], { variables: [] }).map((m) => m.mutation.patternId);
    expect(ids).toContain('fn/sin-additive');
  });

  it('Gleichungsaufgabe sin x = c bringt die Einheitskreis-Tafel mit', () => {
    const g = FN_GENERATORS.find((x) => x.id === 'fn.trig-equation')!;
    const ex = g.generate({ rng: createRng(5), mode: 'scratchpad', difficulty: 3, policy: functionsModule.numberPolicy(3) });
    expect('table' in ex && ex.table?.panel).toEqual({ kind: 'unit-circle' });
  });

  it('Labs Wachstum und Sinus (bidirektional)', () => {
    const g = { model: 1, a: 3, k: 0.2, S: 15 };
    expect(growthLab.fromTerm(growthLab.toTerm(g))).toEqual(g);
    expect(growthLab.fromTerm(growthLab.toTerm({ model: 0, a: 2, k: 0.5, S: 10 }))).toMatchObject({ model: 0, a: 2, k: 0.5 });
    const s = { a: 2, b: 2, c: 1, d: -1, t: 2 };
    expect(sineLab.fromTerm(sineLab.toTerm(s))).toEqual(s);
    expect(sineLab.scene(s).plot?.curves).toHaveLength(3);
    expect(sineLab.fromTerm(P('y=-2\\sin\\left(2x\\right)'))).toMatchObject({ a: -2, b: 2, c: 0, d: 0 });
  });
});

describe('Schritt 4: rationale Funktionen, Grenzwerte, Stetigkeit, ε-δ', () => {
  it('Polynomdivision und Kürzen', () => {
    expect(toLatex(rationalDivide.apply(P('\\frac{x^2+1}{x-1}'))[0]!.result)).toBe('x+1+\\frac{2}{x-1}');
    expect(toLatex(cancelFactor.apply(P('\\frac{x^2-9}{x-3}'))[0]!.result)).toBe('x+3');
    expect(cancelFactor.apply(P('\\frac{x^2+1}{x-1}'))).toEqual([]);
  });

  it('Labs Rationale Funktionen und ε-δ', () => {
    expect(rationalLab.fromTerm(P('y=\\frac{2(x+1)(x-3)}{(x-2)(x-3)}'))).toEqual({ k: 2, a: -1, c: 2, h: 3 });
    const r = { k: -1, a: 2, c: -1, h: 0 };
    expect(rationalLab.fromTerm(rationalLab.toTerm(r))).toEqual(r);
    const sc = rationalLab.scene({ k: 1, a: -2, c: 1, h: 3 });
    expect(sc.plot?.asymptotes).toEqual([{ kind: 'v', at: 1 }, { kind: 'h', at: 1 }]);
    const ok = epsilonDeltaLab.scene({ m: 2, t: 1, x0: 1, eps: 1, delta: 0.5 });
    const bad = epsilonDeltaLab.scene({ m: 2, t: 1, x0: 1, eps: 1, delta: 0.8 });
    expect(ok.shapes.some((x) => x.type === 'label' && x.text.includes('passt'))).toBe(true);
    expect(bad.shapes.some((x) => x.type === 'label' && x.text.includes('zu groß'))).toBe(true);
    expect(epsilonDeltaLab.fromTerm(P('y=3x-2'))).toMatchObject({ m: 3, t: -2 });
  });
});
