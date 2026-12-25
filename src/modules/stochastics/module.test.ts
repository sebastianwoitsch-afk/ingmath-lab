import { describe, expect, it } from 'vitest';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { createLiteAdapter } from '@core/cas/adapter/lite';
import { CORE_BUG_PATTERNS, CORE_SET_PATTERNS, CORE_VALUE_PATTERNS } from '@core/cas/bugs/library';
import { createStepEngine } from '@core/cas/engine';
import { shapeKey } from '@core/cas/value-line';
import { evaluate, valueToNumber } from '@core/math/evaluate';
import { CORE_TARGET_FORMS } from '@core/cas/target-forms';
import { verifyLaw } from '@core/knowledge/verify';
import { createRng } from '@core/learning/generator/rng';
import type { ScratchpadExercise } from '@core/learning/types';
import { asLatex, type Rational } from '@core/math/types';
import { createRegistry } from '@core/plugin/registry';
import { equationsModule } from '@modules/equations';
import { fractionsTermsModule } from '@modules/fractions-terms';
import { powersRootsModule } from '@modules/powers-roots';
import { stochasticsModule } from '.';
import { ST_BUG_PATTERNS } from './bugs';
import { ST_GENERATORS, stLookup, stNumberPolicy } from './generators';
import { ST_LAWS } from './knowledge';
import { treeLab } from './labs/tree';
import { fourfoldLab } from './labs/fourfold';
import { galtonLab } from './labs/galton';
import { bellLab } from './labs/bell';
import { testLab } from './labs/test';
import * as Q from '@core/math/rational';
import { ST_RULES } from './rules';

const P = parseLatex;
const engine = createStepEngine({ adapter: createLiteAdapter(), extraTargetForms: stochasticsModule.targetForms });
const patterns = [...ST_BUG_PATTERNS, ...CORE_BUG_PATTERNS, ...CORE_VALUE_PATTERNS];

/** Erste Schmierblatt-Aufgabe eines Generators, deren Instruktion `pred` erfüllt – zuerst auf der gewünschten Stufe. */
function exercise(slug: string, pred: (e: ScratchpadExercise) => boolean, difficulty: 1 | 2 | 3 | 4 | 5 = 3): ScratchpadExercise {
  const gen = ST_GENERATORS.find((g) => g.id === `st.${slug}`)!;
  for (const d of [difficulty, ...gen.difficulties.filter((x) => x !== difficulty)]) {
    for (let seed = 1; seed < 400; seed++) {
      const e = gen.generate({ rng: createRng(seed), mode: 'scratchpad', difficulty: d, policy: stNumberPolicy(d) }) as ScratchpadExercise;
      if (!e.table?.solution && pred(e)) return e;
    }
  }
  throw new Error(`keine passende Aufgabe für ${slug}`);
}

const step = (e: ScratchpadExercise, line: string, previous = e.start) =>
  engine.evaluateStep({ previous, current: asLatex(line), lineIndex: 1, domain: e.domain, targetForms: e.targetForms, bugPatterns: patterns, rules: ST_RULES, origin: e.start });
const bugOf = (e: ScratchpadExercise, line: string) => step(e, line).bugMatches.map((b) => b.mutation.patternId);
const latexOfModel = (e: ScratchpadExercise) => e.reference[0]!.term.latex;

describe('Modul „Stochastik“', () => {
  it('besteht die Registry-Validierung mit allen Modulen', () => {
    const reg = createRegistry({ bugPatterns: [...CORE_BUG_PATTERNS, ...CORE_SET_PATTERNS, ...CORE_VALUE_PATTERNS], targetForms: CORE_TARGET_FORMS });
    reg.register(powersRootsModule);
    reg.register(fractionsTermsModule);
    reg.register(equationsModule);
    reg.register(stochasticsModule);
    expect(reg.validate()).toEqual([]);
    expect(stochasticsModule.skills).toHaveLength(32);
    expect(reg.lawsForBug('st/path-add' as never)[0]?.code).toBe('W5');
  });

  it.each(ST_LAWS.map((l) => [`${l.code} ${l.title}`, l] as const))('Wissenskarte %s ist korrekt und vollständig', (_n, law) => {
    expect(verifyLaw(law)).toEqual([]);
  });

  it('eine falsche Wahrscheinlichkeitsregel würde auffallen', () => {
    const strip = (code: string) => {
      const { derivation: _d, ...rest } = ST_LAWS.find((l) => l.code === code)!;
      return { ...rest, kind: 'definition' as const };
    };
    const w4 = strip('W4');
    expect(verifyLaw({ ...w4, statement: asLatex('P(A\\cup B)=P(A)+P(B)') })).toEqual(['Aussage gilt nicht in allen Wahrscheinlichkeitsräumen'].map((message) => ({ lawId: w4.id, message })));
    const w5 = strip('W5');
    expect(verifyLaw({ ...w5, statement: asLatex('P(A\\cap B)=P(A)\\cdot P(B)') })).not.toEqual([]);
  });
});

describe('Schmierblatt Stochastik: Ansatz, Kette, Diagnose', () => {
  it('Pfadregel: richtiger Ansatz, Kette und gekürztes Ergebnis', () => {
    const e = exercise('tree', (x) => x.instruction.includes('eide Kugeln sind rot'));
    expect(step(e, latexOfModel(e)).verdict).toBe('equivalent');
    const final = e.reference.at(-1)!.term.latex;
    const r = step(e, `P(E)=${latexOfModel(e)}=${final}`);
    expect(r.verdict).toBe('equivalent');
    expect(r.targetForm.satisfied).toBe(true);
  });

  it('erkennt „entlang addiert“ schon in der ersten Zeile', () => {
    const e = exercise('tree', (x) => x.instruction.includes('eide Kugeln sind rot'));
    const wrong = latexOfModel(e).replace('\\cdot', '+');
    expect(bugOf(e, wrong)).toContain('st/path-add');
  });

  it('erkennt „ohne Zurücklegen ignoriert“', () => {
    const e = exercise('no-replacement', (x) => x.instruction.includes('eide Kugeln sind rot'));
    const [, r, n] = /In einer Urne liegen (\d+) rote Kugeln? und (\d+) blaue/.exec(e.instruction)!.map(Number) as [number, number, number];
    const total = r + n;
    expect(bugOf(e, `\\frac{${r}}{${total}}\\cdot\\frac{${r}}{${total}}`)).toContain('st/no-replacement-ignored');
  });

  it('erkennt „mindestens einmal = n·p“ und fehlendes „1 minus“', () => {
    const e = exercise('at-least-once', (x) => x.instruction.includes('Münze'), 2);
    const n = Number(/(\d+)-mal/.exec(e.instruction)![1]);
    expect(bugOf(e, `${n}\\cdot\\frac{1}{2}`)).toContain('st/at-least-direct');
    expect(bugOf(e, `\\left(\\frac{1}{2}\\right)^{${n}}`)).toContain('st/complement-missing');
    expect(step(e, `1-\\left(\\frac{1}{2}\\right)^{${n}}`).verdict).toBe('equivalent');
  });

  it('Additionssatz: Schnitt vergessen; P(…) aus dem Aufgabentext darf benutzt werden', () => {
    const e = exercise('addition', (x) => x.start.latex === 'P(A\\cup B)');
    expect(step(e, 'P(A)+P(B)-P(A\\cap B)').verdict).toBe('equivalent');
    expect(bugOf(e, 'P(A)+P(B)')).toContain('st/addition-no-intersection');
  });

  it('Kombinatorik: Reihenfolge verwechselt, Lotto als Term', () => {
    const e = exercise('combination', (x) => x.targetForms.length > 1);
    const [n, k] = /\\binom\{(\d+)\}\{(\d+)\}/.exec(latexOfModel(e))!.slice(1).map(Number) as [number, number];
    if (k >= 2) expect(bugOf(e, `\\frac{${n}!}{${n - k}!}`)).toContain('st/order-confusion');
    const lotto = exercise('combination', (x) => x.instruction.includes('Lotto'), 5);
    const r = step(lotto, '\\binom{49}{6}');
    expect(r.verdict).toBe('equivalent');
    expect(r.targetForm.satisfied).toBe(true);
  });

  it('Rundung bei exakten Aufgaben: ≈ erlaubt, aber nicht als Endergebnis', () => {
    const e = exercise('laplace', (x) => /\\frac\{1\}\{3\}|\\frac\{2\}\{3\}/.test(x.reference.at(-1)!.term.latex) || false, 3);
    const exact = e.reference.at(-1)!.term.latex;
    const dec = exact === '\\frac{1}{3}' ? '0{,}33' : '0{,}67';
    const prev = { latex: asLatex(exact), ast: P(exact), kind: 'expression' as const };
    expect(step(e, `${exact}\\approx ${dec}`, prev).targetForm.satisfied).toBe(true);
    const only = step(e, dec, prev);
    expect(only.verdict).toBe('rounded');
    expect(only.targetForm.satisfied).toBe(false);
  });
});

describe('Lab Baumdiagramm (bidirektional)', () => {
  it('Formel ↔ Urne, Summe aller Pfade = 1', () => {
    expect(treeLab.fromTerm(P('\\frac{3}{5}\\cdot\\frac{2}{4}'))).toEqual({ r: 3, b: 2, rep: 0 });
    expect(treeLab.fromTerm(P('\\frac{3}{5}\\cdot\\frac{3}{5}'))).toEqual({ r: 3, b: 2, rep: 1 });
    expect(treeLab.fromTerm(treeLab.toTerm({ r: 4, b: 1, rep: 0 }))).toEqual({ r: 4, b: 1, rep: 0 });
    expect(treeLab.fromTerm(P('\\frac{3}{5}\\cdot\\frac{1}{4}'))).toBeNull();
    const labels = treeLab.scene({ r: 3, b: 2, rep: 0 }).shapes.filter((s) => s.type === 'label').map((s) => (s as { text: string }).text);
    expect(labels.some((t) => t.includes('P(rr) = 3/5 · 2/4 = 3/10') && t.includes('Summe aller Pfade: 1'))).toBe(true);
  });
});

void stLookup;

describe('Regressionen aus der Fehlersuche (Phase 7a)', () => {
  const gen = (slug: string, mode: 'scratchpad' | 'bug-hunt' | 'blitz' | 'gap-fill', d: 1 | 2 | 3 | 4 | 5, seed: number) =>
    ST_GENERATORS.find((g) => g.id === `st.${slug}`)!.generate({ rng: createRng(seed), mode, difficulty: d, policy: stNumberPolicy(d) });
  const term = (l: string) => ({ latex: asLatex(l), ast: P(l), kind: 'expression' as const });

  it('1: nach einer gerundeten Zeile bleibt der exakte Wert richtig', () => {
    const e = exercise('laplace', (x) => x.reference.at(-1)!.term.latex === '\\frac{1}{3}', 3);
    expect(step(e, '0{,}33').verdict).toBe('rounded');
    expect(step(e, '\\frac{1}{3}', term('0{,}33')).verdict).toBe('equivalent');
  });

  it('2: R_1, R_2 aus dem Aufgabentext sind erlaubt', () => {
    const e = exercise('reliability', (x) => x.instruction.includes('in Reihe geschaltet'), 1);
    expect(step(e, 'R_1\\cdot R_2').verdict).toBe('equivalent');
  });

  it('3: Gegenereignis ist in jeder P-Aufgabe ein richtiger Ansatz', () => {
    for (const slug of ['tree', 'laplace', 'no-replacement', 'laplace-combin']) {
      const e = exercise(slug, () => true, 3);
      expect(step(e, '1-P(\\overline{E})').verdict, slug).toBe('equivalent');
    }
  });

  it('4: Dezimalkomma von der Tastatur', () => {
    const e = exercise('laplace', (x) => x.reference.at(-1)!.term.latex === '\\frac{1}{4}', 3);
    const r = step(e, '0,25');
    expect(r.verdict).toBe('equivalent');
    expect(r.targetForm.satisfied).toBe(true);
  });

  it('5: Lückentext verlangt den Schritt, nicht nur den Wert; der Ansatz ist immer eine Lücke', () => {
    expect(shapeKey(P('\\frac{8}{30}'))).not.toBe(shapeKey(P('\\frac{4}{15}')));
    expect(shapeKey(P('\\frac{3}{10}'))).toBe(shapeKey(P('0{,}3')));
    expect(shapeKey(P('\\frac{2}{5}\\cdot\\frac{4}{6}'))).toBe(shapeKey(P('\\frac{4}{6}\\cdot\\frac{2}{5}')));
    for (let s = 1; s <= 20; s++) {
      const g = gen('tree', 'gap-fill', 2, s);
      if (g.mode === 'gap-fill') expect(g.gaps).toContain(1);
    }
  });

  it('6: Bug-Hunt zeigt den falschen Ansatz, nicht nur eine Zahl', () => {
    let seen = 0;
    for (let s = 1; s <= 30; s++) {
      const b = gen('no-replacement', 'bug-hunt', 3, s);
      if (b.mode !== 'bug-hunt' || b.bug !== 'st/no-replacement-ignored') continue;
      seen++;
      expect(b.lines[b.faultyIndex]!.latex).toContain('\\cdot');
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('7: Fehlererklärung zeigt den falschen Rechenweg', () => {
    const e = exercise('tree', (x) => x.instruction.includes('eide Kugeln sind rot'));
    const ev = step(e, latexOfModel(e).replace('\\cdot', '+'));
    expect(ev.bugMatches[0]!.explanation.wrong).toContain('+');
  });

  it('8: Blitz bietet keine Wahrscheinlichkeiten über 1 an', () => {
    let checked = 0;
    for (let s = 1; s <= 40; s++) {
      const b = gen('tree', 'blitz', 3, s);
      if (b.mode !== 'blitz' || b.question.kind !== 'which-equivalent') continue;
      for (const o of b.question.options) {
        if (!('latex' in o.content)) continue;
        const v = evaluate(P(o.content.latex), {});
        expect(v && valueToNumber(v)).toBeLessThanOrEqual(1);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(0);
  });

  it('9: der Ansatz bekommt seinen Gesetzes-Chip', () => {
    const e = exercise('tree', (x) => x.instruction.includes('eide Kugeln sind rot'));
    expect(step(e, latexOfModel(e)).appliedRules).toContain('st/model-path-product');
  });

  it('10: Binomialkoeffizienten werden in einem Schritt ausgerechnet', () => {
    for (let s = 1; s <= 20; s++) {
      const e = gen('laplace-combin', 'scratchpad', 3, s) as ScratchpadExercise;
      expect(e.reference.filter((r) => r.term.latex.includes('\\binom')).length).toBe(1);
    }
  });

  it('Texte: Grammatik, keine trivialen Ereignisse, A ≠ B', () => {
    for (let s = 1; s <= 150; s++) {
      for (const d of [1, 2, 3, 4, 5] as const) {
        const l = gen('laplace', 'scratchpad', d, s);
        expect(l.instruction).not.toMatch(/ 1 (rote|blaue|grüne) Kugeln|mindestens 1“|Genau 0-mal/);
        expect(gen('at-least-once', 'scratchpad', d, s).instruction).not.toContain('bzw.');
        expect(gen('tree', 'scratchpad', d, s).instruction).not.toMatch(/ 1 (rote|blaue) Kugeln/);
        const ev = gen('events', 'scratchpad', d, s);
        const sets = /A=\\\{([^}]*)\\\}.*B=\\\{([^}]*)\\\}/.exec(ev.instruction);
        if (sets) expect(sets[1]).not.toBe(sets[2]);
      }
    }
  });
});

describe('Phase 7b: bedingte Wahrscheinlichkeit und Verteilungen', () => {
  const first = (slug: string, pred: (e: ScratchpadExercise) => boolean = () => true, d: 1 | 2 | 3 | 4 | 5 = 3) => exercise(slug, pred, d);
  const valueOf = (e: ScratchpadExercise) => e.domain.bindings![e.start.ast.kind === 'sym' ? e.start.ast.name : '']!.value;

  it('Zufallsgrößen: P(3\\ge X) = P(X\\le 3), E(X) und V(X) sind Größen', () => {
    expect(P('P(3\\ge X)')).toEqual(P('P(X\\le 3)'));
    expect(P('E\\left(X\\right)').kind).toBe('sym');
  });

  it('Bayes: natürliche Häufigkeiten richtig, vertauschte Bedingung und fehlender Nenner erkannt', () => {
    const e = first('bayes', (x) => x.start.latex.includes('\\mid'));
    const b = e.domain.bindings!;
    const tk = b['P(T\\mid K)']!.value;
    expect(bugOf(e, `${tk.num === tk.den ? 1 : `\\frac{${tk.num}}{${tk.den}}`}`)).toContain('st/condition-swapped');
    const joint = Q.mul(b['P(K)']!.value, tk);
    expect(bugOf(e, `\\frac{${joint.num}}{${joint.den}}`)).toContain('st/conditional-as-joint');
    const v = valueOf(e);
    expect(step(e, `\\frac{${v.num}}{${v.den}}`).verdict).toBe('equivalent');
  });

  it('kumuliert: Gegenereignis um eins verschoben', () => {
    const e = first('cumulative', (x) => x.start.latex === 'P(X\\ge 2)');
    expect(step(e, '1-P(X\\le 1)').verdict).toBe('equivalent');
    expect(bugOf(e, '1-P(X\\le 2)')).toContain('st/complement-off-by-one');
  });

  it('Bernoulli: Binomialkoeffizient vergessen', () => {
    const e = first('bernoulli');
    const wrong = e.reference[0]!.term.latex.replace(/\\binom\{\d+\}\{\d+\}\\cdot ?/, '');
    expect(bugOf(e, wrong)).toContain('st/binom-coefficient-missing');
  });

  it('σ: Varianz statt Standardabweichung', () => {
    const e = first('sigma-rules', (x) => x.start.latex === '\\sigma', 2);
    const inner = e.reference[0]!.term.latex.replace(/^\\sqrt\{(.*)\}$/, '$1');
    expect(bugOf(e, inner)).toContain('st/sigma-vs-variance');
  });

  it('Erwartungswert ungewichtet; unabhängig ≠ unvereinbar', () => {
    const e = first('expectation', (x) => x.start.latex === 'E(X)', 1);
    const xs = [...e.instruction.matchAll(/P\(X=(-?\d+)\)/g)].map((m) => Number(m[1]));
    expect(bugOf(e, `\\frac{${xs.join('+')}}{${xs.length}}`)).toContain('st/expectation-unweighted');
    const i = first('independence', (x) => x.start.latex === 'P(A\\cap B)', 1);
    expect(bugOf(i, '0')).toContain('st/independent-vs-disjoint');
  });

  it('Poisson: Term mit e und gerundete Zusatzzeile', () => {
    const e = first('poisson', (x) => /P\(X=\d\)/.test(x.start.latex), 1);
    const r = step(e, e.reference[0]!.term.latex);
    expect(r.verdict).toBe('equivalent');
    expect(r.targetForm.satisfied).toBe(true);
  });

  it('Tafelaufgaben zeigen Dezimalzahlen und bieten die Tafel an', () => {
    const e = first('cumulative-table', (x) => x.reference.length > 1, 4);
    expect(e.domain.params?.table).toBe('binomial');
    expect(e.reference.map((r) => r.term.latex).join(' ')).toContain('{,}');
    const final = e.reference.at(-1)!.term.latex;
    expect(step(e, final.replace('{,}', ',')).verdict).toBe('equivalent');
  });

  it('Tabellenaufgaben: Vierfeldertafel und Verteilung', () => {
    const t = ST_GENERATORS.find((g) => g.id === 'st.fourfold-table')!.generate({ rng: createRng(3), mode: 'scratchpad', difficulty: 2, policy: stNumberPolicy(2) });
    expect(t.mode === 'scratchpad' && t.table?.sums).toBe('last-row-and-col');
    expect(() => ST_GENERATORS.find((g) => g.id === 'st.fourfold-table')!.generate({ rng: createRng(3), mode: 'blitz', difficulty: 2, policy: stNumberPolicy(2) })).toThrow();
  });

  it('Labs: Galton bidirektional, Vierfeldertafel zählt auf 1000', () => {
    expect(galtonLab.fromTerm(galtonLab.toTerm({ n: 6, p: 3, k: 2, bell: 0 }))).toEqual({ n: 6, p: 3, k: 2, bell: 0 });
    const labels = fourfoldLab.scene({ prev: 20, sens: 95, spec: 95 }).shapes.filter((s) => s.type === 'label').map((s) => (s as { text: string }).text);
    expect(labels.some((t) => t.startsWith('P(K | T) = 19/68'))).toBe(true);
  });
});

describe('Phase 7c: Normalverteilung und Tests', () => {
  const lineOf = (e: ScratchpadExercise) => e.reference.map((s) => s.term.latex);
  const muSigma = (e: ScratchpadExercise) => {
    const b = e.domain.bindings!;
    return { mu: Q.toNumber(b['mu']!.value), sigma: Q.toNumber(b['sigma']!.value) };
  };

  it('Standardisieren: richtige Kette, Vorzeichenfehler und σ² werden erkannt', () => {
    const e = exercise('normal-standardize', (x) => x.start.latex === 'z' && x.instruction.includes('x=') && !x.instruction.includes('{,}') && Q.toNumber(x.domain.bindings!['sigma']!.value) <= 40, 2);
    const { mu, sigma } = muSigma(e);
    const x = Number(/x=(-?\d+)/.exec(e.instruction)![1]);
    expect(step(e, `z=\\frac{${x}-${mu}}{${sigma}}`).verdict).toBe('equivalent');
    expect(step(e, `z=\\frac{${x}-${mu}}{${sigma}}=${lineOf(e).at(-1)}`).verdict).toBe('equivalent');
    if (x !== mu) expect(bugOf(e, `\\frac{${mu}-${x}}{${sigma}}`)).toContain('st/z-sign');
    if (sigma >= 2 && Number.isInteger(sigma)) expect(bugOf(e, `\\frac{${x}-${mu}}{${sigma * sigma}}`)).toContain('st/z-variance');
  });

  it('Φ: Tafelwerte im Schmierblatt, Symmetrie, Intervall, Fehlerbilder', () => {
    const e = exercise('normal-phi', (x) => x.instruction.includes('zwischen'), 4);
    const ref = lineOf(e);
    expect(ref.some((l) => l.includes('\\Phi'))).toBe(true);
    expect(step(e, `${e.start.latex}=${ref.at(-1)}`).verdict).toBe('equivalent');
    // Φ(z_b) − Φ(z_a) mit eingesetzten z-Werten aus dem Referenzweg
    const phis = ref.find((l) => /\\Phi.*-.*\\Phi/.test(l));
    if (phis) expect(bugOf(e, phis.replace(/-\\Phi/, '+\\Phi'))).toContain('st/phi-interval-add');
    const below = exercise('normal-phi', (x) => x.instruction.includes('höchstens') && x.reference.some((s) => s.term.latex.includes('\\Phi\\left(-')), 3);
    const neg = below.reference.find((s) => s.term.latex.includes('\\Phi\\left(-'))!.term.latex;
    expect(step(below, neg).verdict).toBe('equivalent');
    expect(bugOf(below, `-${neg.replace('\\Phi\\left(-', '\\Phi\\left(')}`)).toContain('st/phi-negative');
  });

  it('Φ: gerundetes Ergebnis mit ≈ wird angenommen', () => {
    const e = exercise('normal-phi', (x) => x.instruction.includes('höchstens'), 1);
    const exact = evaluate(P(lineOf(e).at(-1)!.replace(/\{,\}/g, '.')), {});
    const v = valueToNumber(exact!);
    const r = step(e, `${e.start.latex}\\approx ${v.toFixed(2).replace('.', '{,}')}`);
    expect(['rounded', 'equivalent']).toContain(r.verdict);
  });

  it('Binomialnäherung: Stetigkeitskorrektur vergessen wird erkannt', () => {
    const e = exercise('normal-approx', (x) => x.instruction.includes('höchstens'), 2);
    const { mu, sigma } = muSigma(e);
    const k = Number(/höchstens (\d+)/.exec(e.instruction)![1]);
    expect(step(e, `\\Phi\\left(\\frac{${k}+0{,}5-${mu}}{${sigma}}\\right)`).verdict).toBe('equivalent');
    expect(bugOf(e, `\\Phi\\left(\\frac{${k}-${mu}}{${sigma}}\\right)`)).toContain('st/continuity-missing');
  });

  it('Auswahl- und Tabellenaufgaben: Hypothesen, σ-Test, Tafel-Test, Mindestumfang', () => {
    const gen = (slug: string, d: 1 | 2 | 3 | 4 | 5, seed = 5) => ST_GENERATORS.find((g) => g.id === `st.${slug}`)!.generate({ rng: createRng(seed), mode: 'scratchpad', difficulty: d, policy: stNumberPolicy(d) }) as ScratchpadExercise;
    const h = [1, 2, 3, 4, 5, 6, 7, 8].map((sd) => gen('hypotheses', 1, sd)).find((x) => !x.instruction.includes('Münze') && !x.instruction.includes('oben oder unten'))!;
    expect(h.choice?.options.filter((o) => o.correct)).toHaveLength(1);
    expect(h.choice?.options.some((o) => o.bug === 'st/hypotheses-swapped')).toBe(true);
    const s = gen('test-sigma', 1);
    const [lo, hi] = s.table!.cells[0]!;
    expect('answer' in lo! && 'mistakes' in lo && lo.mistakes?.some((m) => m.bug === 'st/alpha-not-halved')).toBe(true);
    expect('answer' in hi!).toBe(true);
    const t = gen('test-table', 3);
    expect(t.table?.panel?.kind).toBe('binomial');
    const n = gen('sample-size', 1);
    expect('answer' in n.table!.cells[0]![0]!).toBe(true);
  });

  it('σ-Test: Annahmebereich zur sicheren Seite gerundet (n = 400, p = 0,2, 5 % zweiseitig → [64; 96], innen gilt mit Hinweis)', () => {
    for (let seed = 1; seed < 200; seed++) {
      const e = ST_GENERATORS.find((g) => g.id === 'st.test-sigma')!.generate({ rng: createRng(seed), mode: 'scratchpad', difficulty: 1, policy: stNumberPolicy(1) }) as ScratchpadExercise;
      if (!e.instruction.includes('an 400 ') || !e.instruction.includes('20 %')) continue;
      const [lo, hi] = e.table!.cells[0]! as unknown as { answer: Rational; alsoAccepted?: { value: Rational }[] }[];
      expect([Q.toNumber(lo!.answer), Q.toNumber(hi!.answer)]).toEqual([64, 96]);
      expect([lo, hi].map((c) => Q.toNumber(c!.alsoAccepted![0]!.value))).toEqual([65, 95]);
      return;
    }
    throw new Error('Fall nicht gefunden');
  });

  it('σ-Test: Mit dem gerundeten Annahmebereich bleibt der Fehler 1. Art exakt unter α', () => {
    const gen = ST_GENERATORS.find((g) => g.id === 'st.test-sigma')!;
    const seen = new Set<string>();
    for (let seed = 1; seed < 400; seed++) {
      const e = gen.generate({ rng: createRng(seed), mode: 'scratchpad', difficulty: 4, policy: stNumberPolicy(4) }) as ScratchpadExercise;
      const n = Number(/an (\d+) zufällig/.exec(e.instruction)![1]);
      const p0 = Number(/dass (\d+) %/.exec(e.instruction)![1]) / 100;
      const alpha = Number(/Niveau (\d+) %/.exec(e.instruction)![1]) / 100;
      const [l, h] = e.table!.cells[0]! as unknown as { answer?: Rational }[];
      const lo = l!.answer ? Q.toNumber(l!.answer) : 0;
      const hi = Q.toNumber(h!.answer!);
      const key = [n, p0, alpha, lo, hi].join();
      if (seen.has(key)) continue;
      seen.add(key);
      let logP = n * Math.log(1 - p0);
      let inside = 0;
      for (let k = 0; k <= hi; k++) {
        if (k >= lo) inside += Math.exp(logP);
        logP += Math.log(((n - k) * p0) / ((k + 1) * (1 - p0)));
      }
      expect(1 - inside, key).toBeLessThanOrEqual(alpha);
    }
    expect(seen.size).toBeGreaterThan(15);
  });

  it('Labs: Glockenkurve bidirektional, Test-Lab zeigt α und β', () => {
    const p = { mu: 50, sigma: 5, a: 45, b: 60 };
    expect(bellLab.fromTerm(bellLab.toTerm(p))).toEqual(p);
    const labels = bellLab.scene(p).shapes.filter((s) => s.type === 'label').map((s) => (s as { text: string }).text);
    expect(labels.some((l) => l.includes('0,8185'))).toBe(true); // Φ(2) − Φ(−1) = 0,9772 − 0,1587
    const tl = testLab.scene({ n: 20, p0: 3, p: 5, alpha: 5, sim: 3 }).shapes.filter((s) => s.type === 'label').map((s) => (s as { text: string }).text);
    expect(tl.some((l) => l.includes('abgelehnt ab k = 10'))).toBe(true);
    expect(tl.some((l) => l.startsWith('100 Stichproben'))).toBe(true);
  });
});
