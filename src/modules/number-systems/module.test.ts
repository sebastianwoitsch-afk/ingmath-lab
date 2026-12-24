import { describe, expect, it } from 'vitest';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { createLiteAdapter } from '@core/cas/adapter/lite';
import { CORE_BUG_PATTERNS, CORE_SET_PATTERNS, CORE_VALUE_PATTERNS } from '@core/cas/bugs/library';
import { createStepEngine } from '@core/cas/engine';
import { CORE_TARGET_FORMS } from '@core/cas/target-forms';
import { verifyLaw } from '@core/knowledge/verify';
import { createRng } from '@core/learning/generator/rng';
import type { DifficultyLevel, ScratchpadExercise } from '@core/learning/types';
import { evaluate } from '@core/math/evaluate';
import { toLatex } from '@core/math/latex';
import { asLatex } from '@core/math/types';
import { createRegistry } from '@core/plugin/registry';
import { equationsModule } from '@modules/equations';
import { fractionsTermsModule } from '@modules/fractions-terms';
import { powersRootsModule } from '@modules/powers-roots';
import { stochasticsModule } from '@modules/stochastics';
import { verifyExercise } from '../../test/generator-check';
import { numberSystemsModule } from '.';
import { NS_BUG_PATTERNS } from './bugs';
import { inBase } from './digits';
import { NS_GENERATORS, nsLookup, nsNumberPolicy } from './generators';
import { NS_LAWS } from './knowledge';
import { bitsLab } from './labs/bits';
import { NS_RULES } from './rules';

const P = parseLatex;
const engine = createStepEngine({ adapter: createLiteAdapter(), extraTargetForms: numberSystemsModule.targetForms });

function exercise(slug: string, pred: (e: ScratchpadExercise) => boolean, d: DifficultyLevel = 3): ScratchpadExercise {
  const gen = NS_GENERATORS.find((g) => g.id === `ns.${slug}`)!;
  for (let seed = 1; seed < 500; seed++) {
    const e = gen.generate({ rng: createRng(seed), mode: 'scratchpad', difficulty: d, policy: nsNumberPolicy(d) }) as ScratchpadExercise;
    if (pred(e)) return e;
  }
  throw new Error(`keine Aufgabe ${slug}`);
}
const step = (e: ScratchpadExercise, line: string, prev = e.start) =>
  engine.evaluateStep({ previous: prev, current: asLatex(line), lineIndex: 1, domain: e.domain, targetForms: e.targetForms, bugPatterns: [...NS_BUG_PATTERNS, ...CORE_BUG_PATTERNS], rules: NS_RULES, origin: e.start });
const bugs = (e: ScratchpadExercise, line: string) => step(e, line).bugMatches.map((b) => b.mutation.patternId);

describe('Zahlen mit Basis', () => {
  it('Parser und Drucker: Rundlauf für alle Zahlen bis 4095 in Basis 2, 8, 16', () => {
    for (let n = 0; n <= 4095; n++) {
      for (const b of [2, 8, 16]) {
        const latex = toLatex(inBase(n, b));
        const v = evaluate(P(latex), {});
        expect(v?.exact && v.value.num === n, `${n} in ${b}: ${latex}`).toBe(true);
      }
    }
  });
  it('Ziffern außerhalb der Basis sind ein Fehler, Variablen bleiben Variablen', () => {
    expect(() => P('102_2')).toThrow(/Basis 2/);
    expect(P('E_2').kind).toBe('sym');
    expect(P('R_1').kind).toBe('sym');
    expect(evaluate(P('0010\\,1111_2'), {})).toEqual({ exact: true, value: { num: 47, den: 1 } });
  });
});

describe('Modul „Zahlensysteme“', () => {
  it('Registry-Validierung mit allen Modulen', () => {
    const reg = createRegistry({ bugPatterns: [...CORE_BUG_PATTERNS, ...CORE_SET_PATTERNS, ...CORE_VALUE_PATTERNS], targetForms: CORE_TARGET_FORMS });
    for (const m of [powersRootsModule, fractionsTermsModule, equationsModule, stochasticsModule, numberSystemsModule]) reg.register(m);
    expect(reg.validate()).toEqual([]);
  });

  it.each(NS_LAWS.map((l) => [`${l.code} ${l.title}`, l] as const))('Wissenskarte %s', (_n, law) => {
    expect(verifyLaw(law)).toEqual([]);
  });

  for (const gen of NS_GENERATORS) {
    for (const mode of gen.modes) {
      it(`Generator ${gen.id} · ${mode}`, () => {
        for (const d of gen.difficulties) {
          for (let seed = 1; seed <= (mode === 'scratchpad' ? 15 : 5); seed++) {
            const ex = gen.generate({ rng: createRng(seed * 7919 + d), mode, difficulty: d, policy: nsNumberPolicy(d) });
            verifyExercise(ex, gen.policy ?? nsNumberPolicy, nsLookup);
          }
        }
      });
    }
  }

  it('Schmierblatt: Hex → Dual Schritt für Schritt, Zielbasis wird verlangt', () => {
    const e = exercise('groups', (x) => x.domain.params?.from === 16 && x.domain.params?.to === 2);
    let prev = e.start;
    for (const r of e.reference) {
      expect(step(e, r.term.latex, prev).verdict).toBe('equivalent');
      prev = r.term;
    }
    const n = (evaluate(e.start.ast, {}) as { value: { num: number } }).value.num;
    const r = step(e, String(n));
    expect(r.verdict).toBe('equivalent');
    expect(r.targetForm.satisfied).toBe(false);
    expect(step(e, `${n.toString(2)}_2`).targetForm.satisfied).toBe(true);
  });

  it('Fehlermuster: Stellen gespiegelt, ab 1 gezählt, Hex-Buchstabe, Gruppen von links, Einerkomplement', () => {
    const b2d = exercise('bin-to-dec', (x) => {
      const n = (evaluate(x.start.ast, {}) as { value: { num: number } }).value.num;
      return parseInt([...n.toString(2)].reverse().join(''), 2) !== n;
    });
    const n = (evaluate(b2d.start.ast, {}) as { value: { num: number } }).value.num;
    expect(bugs(b2d, String(parseInt([...n.toString(2)].reverse().join(''), 2)))).toContain('ns/digit-order');
    expect(bugs(b2d, String(2 * n))).toContain('ns/exponent-from-one');
    const hx = exercise('hex', (x) => x.domain.params?.from === 16 && /[A-F]/.test(x.start.latex));
    const h = (evaluate(hx.start.ast, {}) as { value: { num: number } }).value.num;
    const plusOne = h
      .toString(16)
      .toUpperCase()
      .split('')
      .reverse()
      .reduce((s, c, i) => s + (parseInt(c, 16) >= 10 ? parseInt(c, 16) + 1 : parseInt(c, 16)) * 16 ** i, 0);
    expect(bugs(hx, String(plusOne))).toContain('ns/hex-letter');
    const g = exercise('groups', (x) => x.domain.params?.from === 2 && x.domain.params?.to === 16 && ((evaluate(x.start.ast, {}) as { value: { num: number } }).value.num.toString(2).length % 4 !== 0));
    const bits = (evaluate(g.start.ast, {}) as { value: { num: number } }).value.num.toString(2);
    const left: number[] = [];
    for (let i = 0; i < bits.length; i += 4) left.push(parseInt(bits.slice(i, i + 4), 2));
    expect(bugs(g, `${left.reduce((s, x) => s * 16 + x, 0).toString(16).toUpperCase()}_{16}`)).toContain('ns/groups-from-left');
    const tw = exercise('twos-complement', (x) => x.start.latex === 'B', 2);
    const z = Number(/−(\d+)/.exec(tw.instruction)![1]);
    expect(bugs(tw, `255-${z}`)).toContain('ns/ones-complement');
    expect(step(tw, `256-${z}`).verdict).toBe('equivalent');
  });

  it('Lab Bits: Schalter ↔ Zahl', () => {
    expect(bitsLab.fromTerm(P('2F_{16}'))).toEqual({ b7: 0, b6: 0, b5: 1, b4: 0, b3: 1, b2: 1, b1: 1, b0: 1 });
    expect(bitsLab.fromTerm(bitsLab.toTerm({ b7: 1, b6: 1, b5: 1, b4: 1, b3: 0, b2: 0, b1: 1, b0: 1 }))).toEqual({ b7: 1, b6: 1, b5: 1, b4: 1, b3: 0, b2: 0, b1: 1, b0: 1 });
    const labels = bitsLab.scene(bitsLab.fromTerm(P('243'))!).shapes.filter((s) => s.type === 'label').map((s) => (s as { text: string }).text);
    expect(labels).toContain('als Zweierkomplement: -13');
  });
});
