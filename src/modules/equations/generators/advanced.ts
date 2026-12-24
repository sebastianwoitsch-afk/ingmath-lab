/** Phase 8a: Exponentialgleichungen, Gauß 3×3, Polynome mit Horner, Newton, Bisektion, mehrere Beträge, Mengenschreibweise. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { CellMistake, DifficultyLevel, TableCell, TaskCore } from '@core/learning/types';
import * as Q from '@core/math/rational';
import { asLatex, type DomainSpec, type Rational } from '@core/math/types';
import { eqBug, eqGen, eqSkill } from '../ids';
import { EQ_STRATEGY } from '../rules';
import { hornerDivide } from '../rules/advanced';
import { ALL, coef, ISOLATED, nonZero, signed, type Spec, X } from './common';

const P = parseLatex;
const m = (s: string) => `\\(${s}\\)`;
const dec = (r: Rational): string => {
  for (let d = 0; d <= 4; d++) {
    if (10 ** d % r.den === 0) {
      const v = (r.num * 10 ** d) / r.den;
      if (d === 0) return String(v);
      const s = String(Math.abs(v)).padStart(d + 1, '0');
      return `${v < 0 ? '-' : ''}${s.slice(0, -d)}{,}${s.slice(-d)}`;
    }
  }
  return `\\frac{${r.num}}{${r.den}}`;
};
const cell = (r: Rational, extra: { mistakes?: CellMistake[]; tolerance?: number } = {}): TableCell => ({ answer: r, answerLatex: asLatex(dec(r)), ...extra });
const given = (s: string): TableCell => ({ given: asLatex(s) });

/* ───────────── L3 Exponentialgleichungen ───────────── */

export const expEquationGen: Spec = {
  id: eqGen('exp-equation'),
  skills: [eqSkill('exp-equations')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('ln-one-summand')],
  strategy: EQ_STRATEGY.exponential,
  makeCore(rng, d, mode): TaskCore {
    const kind = mode === 'bug-hunt' ? 'ln' : d <= 1 ? 'same' : d === 2 ? rng.pick(['same', 'ln'] as const) : d === 3 ? rng.pick(['ln', 'other-base', 'same-shift'] as const) : d === 4 ? rng.pick(['subst', 'ln', 'same-shift'] as const) : rng.pick(['subst', 'two-bases'] as const);
    let latex: string;
    if (kind === 'same') {
      const [b, k] = rng.pick([[2, 5], [2, 3], [3, 4], [3, 2], [5, 2], [2, 4], [10, 3]] as const);
      const s = rng.int(-2, 2);
      latex = `${b}^{${s === 0 ? 'x' : `x${signed(s)}`}}=${b ** k}`;
    } else if (kind === 'same-shift') {
      const [b, k] = rng.pick([[2, 3], [2, 4], [3, 2], [5, 2]] as const);
      const a = rng.int(2, 5);
      const c = rng.int(-5, 5);
      latex = `${a}\\cdot ${b}^{x}${c === 0 ? '' : signed(c)}=${a * b ** k + c}`;
    } else if (kind === 'ln') {
      const a = rng.int(2, 4);
      const k = rng.int(1, 3);
      const c = rng.pick([2, 3, 4, 5, 7]);
      latex = `${a}e^{${coef(k)}}=${a * c}`;
    } else if (kind === 'other-base') {
      const [b, c] = rng.pick([[2, 5], [2, 3], [3, 2], [10, 2], [5, 3]] as const);
      latex = `${b}^{x}=${c}`;
    } else if (kind === 'subst') {
      const [u1, u2] = rng.pick([[1, 2], [1, 3], [2, 3], [1, 4], [2, 5]] as const);
      latex = `e^{2x}${signed(-(u1 + u2))}e^{x}${signed(u1 * u2)}=0`;
    } else {
      const [b1, b2] = rng.pick([[2, 3], [3, 2], [2, 5], [5, 2]] as const);
      latex = `${b1}^{x}=${b2}^{x+1}`;
    }
    return {
      start: P(latex),
      instruction: kind === 'subst' ? 'Löse die Gleichung mit der Substitution u = eˣ. Gib L exakt an (ln-Terme sind erlaubt).' : 'Löse die Exponentialgleichung. Gib L exakt an (ln-Terme sind erlaubt).',
      targetForms: ISOLATED,
      domain: X,
      askSolutionSet: true,
    };
  },
};

/* ───────────── E15 Gauß 3×3 ───────────── */

const XYZ: DomainSpec = {
  variables: ['x', 'y', 'z'].map((name) => ({ name, set: 'R' as const, role: 'unknown' as const })),
};

const rowLatex = (a: readonly number[], c: number): string => {
  const vars = ['x', 'y', 'z'];
  let s = '';
  a.forEach((k, i) => {
    if (k === 0) return;
    const t = coef(k, vars[i]!);
    s += s && k > 0 ? `+${t}` : t;
  });
  return `${s || '0'}=${c}`;
};

const det3 = (m3: number[][]): number =>
  m3[0]![0]! * (m3[1]![1]! * m3[2]![2]! - m3[1]![2]! * m3[2]![1]!) - m3[0]![1]! * (m3[1]![0]! * m3[2]![2]! - m3[1]![2]! * m3[2]![0]!) + m3[0]![2]! * (m3[1]![0]! * m3[2]![1]! - m3[1]![1]! * m3[2]![0]!);

export const gaussGen: Spec = {
  id: eqGen('gauss'),
  title: 'Gauß-Verfahren lösen',
  skills: [eqSkill('gauss')],
  modes: ['scratchpad', 'bug-hunt', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('gauss-rhs-forgotten')],
  strategy: EQ_STRATEGY.gauss,
  makeCore(rng, d): TaskCore {
    for (;;) {
      const sol = [nonZero(rng, -3, 3), rng.int(-3, 3), nonZero(rng, -3, 3)];
      const r = d <= 2 ? 2 : 3;
      const A = [0, 1, 2].map((i) => [0, 1, 2].map(() => (d <= 1 && i === 0 ? 1 : rng.int(-r, r))));
      if (A[0]![0] === 0 || det3(A) === 0) continue;
      if (d <= 2 && A.some((row) => row.filter((x) => x !== 0).length < 2)) continue;
      const c = A.map((row) => row.reduce((s, a, j) => s + a * sol[j]!, 0));
      return {
        start: P(A.map((row, i) => rowLatex(row, c[i]!)).join('\\land ')),
        instruction: 'Löse das Gleichungssystem mit dem Gauß-Verfahren: erst Stufenform, dann rückwärts einsetzen (jede Zeile ist das ganze System).',
        targetForms: ISOLATED,
        domain: XYZ,
      };
    }
  },
};

/** Sonderfälle: Nullzeile oder Widerspruch erkennen (Auswahl). */
export const gaussSpecialGen: Spec = {
  id: eqGen('gauss-special'),
  title: 'Sonderfälle (keine/unendlich viele Lösungen)',
  skills: [eqSkill('gauss')],
  modes: ['scratchpad'],
  difficulties: [2, 3, 4],
  provokes: [eqBug('null-row-empty')],
  strategy: EQ_STRATEGY.gauss,
  makeCore(rng): TaskCore {
    const kind = rng.pick(['none', 'many', 'one'] as const);
    const a = nonZero(rng, -3, 3);
    const b = nonZero(rng, -3, 3);
    const c = rng.int(-6, 6);
    const last = kind === 'none' ? `0=${nonZero(rng, -5, 5)}` : kind === 'many' ? '0=0' : `${coef(nonZero(rng, 2, 4), 'z')}=${2 * c}`;
    const sys = `x${signed(a)}y${signed(b)}z=${c}\\\\ \\phantom{x}${coef(nonZero(rng, 1, 3), 'y')}${signed(nonZero(rng, -3, 3))}z=${rng.int(-6, 6)}\\\\ ${last}`;
    const options = [
      { text: 'Genau eine Lösung', correct: kind === 'one', feedback: kind === 'one' ? 'Richtig: Die Stufenform ist vollständig; z, y, x folgen eindeutig.' : 'Dafür müsste die letzte Zeile noch eine Variable enthalten.' },
      { text: 'Keine Lösung', correct: kind === 'none', feedback: kind === 'none' ? 'Richtig: 0 = c mit c ≠ 0 ist ein Widerspruch.' : kind === 'many' ? '0 = 0 ist immer wahr – das ist kein Widerspruch.' : 'Es gibt keinen Widerspruch im System.', ...(kind === 'many' ? { bug: eqBug('null-row-empty') } : {}) },
      { text: 'Unendlich viele Lösungen', correct: kind === 'many', feedback: kind === 'many' ? 'Richtig: Eine Zeile ist weggefallen; z ist frei wählbar (Parameter t).' : kind === 'none' ? '0 = c mit c ≠ 0 kann nie stimmen – dann gibt es gar keine Lösung.' : 'Jede Variable ist durch eine Zeile festgelegt.' },
    ];
    return choiceCore({
      instruction: `Nach dem Gauß-Verfahren steht das System in Stufenform: ${m(`\\begin{aligned}${sys.replace(/\\\\ /g, '\\\\')}\\end{aligned}`)}`,
      question: 'Wie viele Lösungen hat das System?',
      options: shuffle(rng, options),
      explanation: 'Letzte Zeile prüfen: 0 = c (c ≠ 0) → keine Lösung; 0 = 0 → unendlich viele (Parameter); sonst genau eine.',
    });
  },
};

/* ───────────── E16 Polynome ───────────── */

const expand = (roots: readonly number[]): number[] => {
  let p = [1];
  for (const r of roots) {
    const q = Array.from({ length: p.length + 1 }, () => 0);
    p.forEach((c, i) => {
      q[i + 1]! += c;
      q[i]! -= r * c;
    });
    p = q;
  }
  return p; // aufsteigend
};

const polyLatex = (cs: readonly number[]): string => {
  let s = '';
  for (let i = cs.length - 1; i >= 0; i--) {
    const c = cs[i]!;
    if (c === 0) continue;
    const t = i === 0 ? String(Math.abs(c)) : `${Math.abs(c) === 1 ? '' : Math.abs(c)}x${i === 1 ? '' : `^{${i}}`}`;
    s += c < 0 ? `-${t}` : s ? `+${t}` : t;
  }
  return s || '0';
};

export const polynomialGen: Spec = {
  id: eqGen('polynomial'),
  title: 'Polynomgleichung mit geratener Nullstelle',
  skills: [eqSkill('poly-division')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('remainder-ignored')],
  strategy: EQ_STRATEGY.polynomial,
  makeCore(rng, d): TaskCore {
    for (;;) {
      const pool = d <= 2 ? [-2, -1, 1, 2, 3] : [-3, -2, -1, 1, 2, 3, 4];
      const roots = shuffle(rng, pool).slice(0, d >= 5 && rng.chance(0.5) ? 4 : 3);
      const cs = expand(roots);
      if (cs.some((c) => Math.abs(c) > 40)) continue;
      return {
        start: P(`${polyLatex(cs)}=0`),
        instruction: 'Löse die Gleichung: Nullstelle raten (Teiler des Absolutglieds), mit Horner abspalten, Rest lösen.',
        targetForms: ISOLATED,
        domain: X,
        askSolutionSet: true,
      };
    }
  },
};

/** Horner-Schema als Tabelle. */
export const hornerTableGen: Spec = {
  id: eqGen('horner-table'),
  title: 'Horner-Schema (Tabelle)',
  skills: [eqSkill('poly-division')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [eqBug('horner-missing-zero')],
  strategy: EQ_STRATEGY.polynomial,
  makeCore(rng, d): TaskCore {
    for (;;) {
      // ab Stufe 3 oft ohne x²-Term (Wurzeln mit Summe 0): die 0 muss in die Kopfzeile
      const zeroSq = d >= 3 && rng.chance(0.5);
      const triple = zeroSq ? rng.pick([[1, 2, -3], [-1, -2, 3], [2, 1, -3], [-2, -1, 3], [1, 3, -4]] as const) : undefined;
      const r = triple ? triple[0] : rng.pick(d <= 2 ? [1, -1, 2] : [1, -1, 2, -2, 3]);
      const others = triple ? [triple[1], triple[2]] : [rng.int(-3, 3), rng.int(-3, 3)];
      const cs = expand([r, ...others]);
      const rat = cs.map((c) => Q.rat(c));
      const { q, rest } = hornerDivide(rat, Q.rat(r));
      if (!Q.isZero(rest)) continue;
      if (cs.some((c) => Math.abs(c) > 30)) continue;
      const desc = [...cs].reverse();
      const sums = [...[...q].reverse().map((x) => x.num), 0];
      const prods = sums.slice(0, -1).map((s) => s * r);
      const zeroCol = desc.findIndex((c, i) => i > 0 && c === 0);
      return {
        start: P(`${polyLatex(cs)}`),
        instruction: `Teile ${m(polyLatex(cs))} mit dem Horner-Schema durch ${m(`x${signed(-r)}`)} (also r = ${r}). Mittlere Zeile: r mal die Summe links davor; untere Zeile: Summe der Spalte.`,
        targetForms: [],
        domain: X,
        table: {
          corner: asLatex(`r=${r}`),
          colHeads: desc.map((_, i) => asLatex(i === desc.length - 1 ? '\\text{Rest}' : `x^{${desc.length - 1 - i}}`)),
          rowHeads: [asLatex('\\text{Koeff.}'), asLatex('+\\,r\\cdot'), asLatex('\\text{Summe}')],
          cells: [
            desc.map((c) => given(String(c))),
            [given(''), ...prods.map((p) => cell(Q.rat(p), p === 0 ? {} : { mistakes: [{ value: Q.rat(-p), text: 'Vorzeichen: Bei Horner wird mit r multipliziert, nicht mit −r. Für x − 2 ist r = 2.' }] }))],
            sums.map((s, i) => cell(Q.rat(s), i > 0 ? { mistakes: [{ value: Q.rat(desc[i]! - prods[i - 1]!), text: 'In der Summenzeile wird addiert: Koeffizient + mittlere Zahl.' }, ...(i === zeroCol ? [{ value: Q.rat(prods[i - 1]!), text: 'Hier steht in der Kopfzeile eine 0 für die fehlende Potenz – sie gehört dazu.', bug: eqBug('horner-missing-zero') }] : [])] } : {})),
          ],
          hints: ['Erste Summe = erster Koeffizient. Dann immer: r mal Summe nach rechts oben schreiben, mit dem Koeffizienten addieren.', `Mit r = ${r}: ${desc[0]} · ${r} = ${desc[0]! * r} in die zweite Spalte, dann ${desc[1]} + ${desc[0]! * r} = ${desc[1]! + desc[0]! * r}.`],
        },
      };
    }
  },
};

/** Rest ≠ 0 heißt: keine Nullstelle (Auswahl). */
export const hornerRestGen: Spec = {
  id: eqGen('horner-rest'),
  title: 'Rest der Polynomdivision',
  skills: [eqSkill('poly-division')],
  modes: ['scratchpad'],
  difficulties: [2, 3, 4],
  provokes: [eqBug('remainder-ignored')],
  strategy: EQ_STRATEGY.polynomial,
  makeCore(rng): TaskCore {
    const roots = shuffle(rng, [-2, -1, 1, 3]).slice(0, 3);
    const cs = expand(roots);
    const tryR = rng.pick([2, -3, 4].filter((x) => !roots.includes(x)));
    const { rest } = hornerDivide(cs.map((c) => Q.rat(c)), Q.rat(tryR));
    return choiceCore({
      instruction: `Für ${m(`p(x)=${polyLatex(cs)}`)} liefert das Horner-Schema mit r = ${tryR} den Rest ${rest.num}.`,
      question: `Was folgt daraus für x = ${tryR}?`,
      options: shuffle(rng, [
        { text: `${tryR} ist keine Nullstelle, denn p(${tryR}) = ${rest.num}.`, correct: true, feedback: 'Richtig: Der Rest beim Horner-Schema ist genau der Funktionswert p(r).' },
        { text: `${tryR} ist eine Nullstelle; der Rest spielt keine Rolle.`, correct: false, feedback: 'Nur bei Rest 0 ist (x − r) ein Faktor. Der Rest ist p(r).', bug: eqBug('remainder-ignored') },
        { text: `${-tryR} ist eine Nullstelle.`, correct: false, feedback: 'Aus dem Rest bei r folgt nichts über −r – dafür müsste man neu rechnen.' },
        { text: `Das Polynom hat keine ganzzahligen Nullstellen.`, correct: false, feedback: 'Ein einzelner Fehlversuch sagt nichts über andere Teiler des Absolutglieds.' },
      ]),
      explanation: 'Horner liefert p(x) = (x − r) · q(x) + Rest, und der Rest ist p(r).',
    });
  },
};

/* ───────────── Bruchungleichungen ───────────── */

const REL = { '<': 'kleiner als', '\\le ': 'höchstens', '>': 'größer als', '\\ge ': 'mindestens' } as const;

/** (a·x + b)/(x − p) ∘ k mit ganzzahligen Grenzen n (Zähler) und p (Nenner). */
export const ineqRationalGen: Spec = {
  id: eqGen('ineq-rational'),
  title: 'Bruchungleichung lösen',
  skills: [eqSkill('ineq-rational')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('ineq-rational-no-cases')],
  strategy: EQ_STRATEGY.rationalIneq,
  makeCore(rng, d, mode): TaskCore {
    const p = rng.int(-5, 5);
    const op = rng.pick(['<', '\\le ', '>', '\\ge '] as const);
    const twoSteps = mode === 'gap-fill';
    const k = d <= 1 && !twoSteps ? 0 : nonZero(rng, -4, 4);
    let a: number;
    let n: number;
    if (d === 2) {
      // c/(x − p) ∘ k: Zähler nur eine Zahl
      a = 0;
      n = p + nonZero(rng, -4, 4);
    } else {
      a = d <= 1 ? 1 : nonZero(rng, -3, 3);
      n = rng.int(-5, 5);
    }
    if (n === p || a === k) return ineqRationalGen.makeCore(rng, d, mode);
    const b = -(a - k) * n - k * p; // (a − k)x + b + kp hat die Nullstelle n
    const top = a === 0 ? String(b) : `${coef(a)}${b === 0 ? '' : signed(b)}`;
    if (Math.abs(b) > 30 || (a === 0 && b === 0) || b === -a * p) return ineqRationalGen.makeCore(rng, d, mode);
    return {
      start: P(`\\frac{${top}}{${p === 0 ? 'x' : `x${signed(-p)}`}}${op}${k}`),
      instruction: k === 0 ? 'Löse die Ungleichung. Schau auf die Vorzeichen von Zähler und Nenner.' : `Für welche x ist der Bruch ${REL[op]} ${k < 0 ? `−${-k}` : k}? Bring erst alles auf eine Seite.`,
      targetForms: ISOLATED,
      domain: { variables: [{ name: 'x', set: 'R', role: 'unknown', excluded: [Q.rat(p)] }] },
      askSolutionSet: true,
    };
  },
};

/** Vorzeichentabelle: +1 oder −1 für Zähler, Nenner und Bruch in jedem Bereich. */
export const ineqSignTableGen: Spec = {
  id: eqGen('ineq-sign-table'),
  title: 'Vorzeichentabelle ausfüllen',
  skills: [eqSkill('ineq-rational')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [],
  strategy: EQ_STRATEGY.rationalIneq,
  makeCore(rng, d): TaskCore {
    const lo = rng.int(-5, 3);
    const hi = lo + rng.int(1, 5);
    const zeroFirst = rng.chance(0.5);
    const [n, p] = zeroFirst ? [lo, hi] : [hi, lo];
    const s = d >= 3 && rng.chance(0.5) ? -1 : 1;
    const top = s > 0 ? `x${n === 0 ? '' : signed(-n)}` : n === 0 ? '-x' : `${n}-x`;
    const bottom = p === 0 ? 'x' : `x${signed(-p)}`;
    const probe = [lo - 1, (lo + hi) / 2, hi + 1];
    const sign = (x: number): number => (x > 0 ? 1 : -1);
    const tops = probe.map((x) => sign(s * (x - n)));
    const bots = probe.map((x) => sign(x - p));
    const mk = (v: number, text: string): TableCell => cell(Q.rat(v), { mistakes: [{ value: Q.rat(-v), text }] });
    return {
      start: P(`\\frac{${top}}{${bottom}}`),
      instruction: `Fülle die Vorzeichentabelle für ${m(`\\frac{${top}}{${bottom}}`)} aus. Trag 1 für plus und −1 für minus ein.`,
      targetForms: [],
      domain: X,
      table: {
        corner: asLatex(''),
        colHeads: [asLatex(`x<${lo}`), asLatex(`${lo}<x<${hi}`), asLatex(`x>${hi}`)],
        rowHeads: [asLatex(top), asLatex(bottom), asLatex('\\text{Bruch}')],
        cells: [
          tops.map((v) => mk(v, `Setz eine Zahl aus dem Bereich in den Zähler ein.`)),
          bots.map((v) => mk(v, `Setz eine Zahl aus dem Bereich in den Nenner ein.`)),
          tops.map((v, i) => mk(v * bots[i]!, 'Gleiche Vorzeichen geben plus, verschiedene minus.')),
        ],
        hints: ['Nimm aus jedem Bereich eine Testzahl und setz sie ein. Nur das Vorzeichen zählt.', 'Bruch: plus durch plus und minus durch minus gibt plus, sonst minus.'],
      },
    };
  },
};

/** Warum nicht einfach mal x? */
export const ineqRationalChoiceGen: Spec = {
  id: eqGen('ineq-rational-choice'),
  title: 'Bruchungleichung: Falle erkennen',
  skills: [eqSkill('ineq-rational')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [eqBug('ineq-rational-no-cases')],
  strategy: EQ_STRATEGY.rationalIneq,
  makeCore(rng): TaskCore {
    const c = rng.int(1, 6);
    const k = rng.int(1, 5);
    const less = rng.chance(0.5);
    const b = Q.rat(c, k);
    const lim = b.den === 1 ? String(b.num) : `\\frac{${b.num}}{${b.den}}`;
    const right = less ? `x<0\\ \\text{oder}\\ x>${lim}` : `0<x<${lim}`;
    const wrong = less ? `x>${lim}` : `x<${lim}`;
    const other = less ? `0<x<${lim}` : `x<0\\ \\text{oder}\\ x>${lim}`;
    return choiceCore({
      instruction: `Löse ${m(`\\frac{${c}}{x}${less ? '<' : '>'}${k}`)}.`,
      question: 'Welche Lösung stimmt?',
      options: shuffle(rng, [
        { text: m(right), correct: true, feedback: less ? 'Richtig: Für negative x ist der Bruch negativ und damit immer kleiner.' : 'Richtig: Für negative x ist der Bruch negativ, die fallen alle weg.' },
        { text: m(wrong), correct: false, feedback: less ? 'Teste x = −1: Der Bruch ist negativ, also kleiner. Diese Lösungen fehlen, weil nur mal x gerechnet wurde.' : 'Teste x = −1: Der Bruch ist negativ, also nicht größer. Beim Malnehmen mit x muss man negative x getrennt ansehen.', bug: eqBug('ineq-rational-no-cases') },
        { text: m(other), correct: false, feedback: `Teste ${m(`x=${2 * c}`)}: Dann ist der Bruch ${m('\\frac{1}{2}')}.` },
      ]),
      explanation: 'x kann positiv oder negativ sein. Mal x dreht das Zeichen nur bei negativem x. Deshalb zwei Fälle ansehen oder alles auf eine Seite bringen und die Vorzeichen prüfen.',
    });
  },
};

/* ───────────── E17 Newton, E20 Bisektion ───────────── */

const sq = (a: number): string => `x^{2}-${a}`;

export const newtonGen: Spec = {
  id: eqGen('newton'),
  skills: [eqSkill('newton')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [],
  strategy: EQ_STRATEGY.polynomial,
  makeCore(rng, d): TaskCore {
    const cubic = d >= 4 && rng.chance(0.5);
    let f: string;
    let fp: string;
    let x0: number;
    let x1: Rational;
    let x2: Rational;
    if (cubic) {
      f = 'x^{3}-2x-5';
      fp = '3x^{2}-2';
      x0 = 2;
      const F = (x: Rational) => Q.sub(Q.sub(Q.powInt(x, 3)!, Q.mul(Q.rat(2), x)), Q.rat(5));
      const Fp = (x: Rational) => Q.sub(Q.mul(Q.rat(3), Q.powInt(x, 2)!), Q.rat(2));
      x1 = Q.sub(Q.rat(x0), Q.div(F(Q.rat(x0)), Fp(Q.rat(x0)))!);
      x2 = Q.sub(x1, Q.div(F(x1), Fp(x1))!);
    } else {
      const a = rng.pick(d <= 2 ? [2, 3, 5, 10] : [2, 3, 5, 6, 7, 8, 10, 11]);
      f = sq(a);
      fp = '2x';
      x0 = Math.max(1, Math.round(Math.sqrt(a)));
      const step = (x: Rational) => Q.sub(x, Q.div(Q.sub(Q.mul(x, x), Q.rat(a)), Q.mul(Q.rat(2), x))!);
      x1 = step(Q.rat(x0));
      x2 = step(x1);
    }
    const signErr = Q.add(Q.rat(x0), Q.sub(Q.rat(x0), x1));
    // Ableitung durch Funktion statt umgekehrt: Kehrwert des Schritts
    const flip = Q.div(Q.ONE, Q.sub(Q.rat(x0), x1));
    const flipErr = flip && Q.sub(Q.rat(x0), flip);
    const flipped = flipErr && !Q.eq(flipErr, x1) && !Q.eq(flipErr, signErr) ? [{ value: flipErr, text: 'Der Bruch steht auf dem Kopf: Funktion durch Ableitung, also f(x₀)/f′(x₀).', bug: eqBug('newton-sign') }] : [];
    return {
      start: P(f),
      instruction: `Bestimme mit dem Newton-Verfahren Näherungen für eine Nullstelle von ${m(`f(x)=${f}`)}. Es gilt ${m(`f'(x)=${fp}`)}, Startwert ${m(`x_0=${x0}`)}. ${m('x_1')} exakt als Bruch, ${m('x_2')} auf 4 Nachkommastellen (≈).`,
      targetForms: [],
      domain: X,
      table: {
        corner: asLatex('n'),
        colHeads: [asLatex('x_n')],
        rowHeads: [asLatex('1'), asLatex('2')],
        cells: [[cell(x1, { tolerance: 5e-5, mistakes: [{ value: signErr, text: 'Vorzeichen: x₁ = x₀ − f(x₀)/f′(x₀). Mit „+“ läuft man von der Nullstelle weg.', bug: eqBug('newton-sign') }, ...flipped] })], [cell(x2, { tolerance: 6e-4 })]],
        hints: [`x₁ = x₀ − f(x₀) : f′(x₀). Zuerst f(${x0}) und f′(${x0}) ausrechnen.`, `x₁ = ${dec(x1).replace('{,}', ',')}; für x₂ dieselbe Formel mit x₁.`],
      },
    };
  },
};

export const bisectionGen: Spec = {
  id: eqGen('bisection'),
  skills: [eqSkill('bisection')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [],
  strategy: EQ_STRATEGY.polynomial,
  makeCore(rng): TaskCore {
    const a = rng.pick([2, 3, 5, 6, 7, 10, 11, 13]);
    const lo = Math.floor(Math.sqrt(a));
    const f = (x: Rational) => Q.sub(Q.mul(x, x), Q.rat(a));
    let A = Q.rat(lo);
    let B = Q.rat(lo + 1);
    const rows: TableCell[][] = [];
    for (let k = 0; k < 2; k++) {
      const M = Q.div(Q.add(A, B), Q.rat(2))!;
      const fm = f(M);
      const left = fm.num > 0; // Nullstelle links von M
      const [nA, nB] = left ? [A, M] : [M, B];
      const wrong = left ? M : A;
      rows.push([cell(M), cell(fm), cell(nA, { mistakes: [{ value: wrong, text: 'Behalte die Hälfte, an deren Rändern f verschiedene Vorzeichen hat.' }] }), cell(nB)]);
      A = nA;
      B = nB;
    }
    return {
      start: P(sq(a)),
      instruction: `${m(`f(x)=${sq(a)}`)} hat im Intervall ${m(`[${lo};\\,${lo + 1}]`)} eine Nullstelle (Vorzeichenwechsel). Führe zwei Schritte des Bisektionsverfahrens aus.`,
      targetForms: [],
      domain: X,
      table: {
        corner: asLatex('\\text{Schritt}'),
        colHeads: [asLatex('m'), asLatex('f(m)'), asLatex('a_{neu}'), asLatex('b_{neu}')],
        rowHeads: [asLatex('1'), asLatex('2')],
        cells: rows,
        hints: ['m ist die Mitte von a und b. Ist f(m) > 0, liegt die Nullstelle links von m (f(a) < 0).', 'Neues Intervall: die Hälfte, an deren Rändern f das Vorzeichen wechselt.'],
      },
    };
  },
};

/* ───────────── E18 Mehrere Beträge ───────────── */

export const absMultipleGen: Spec = {
  id: eqGen('abs-multiple'),
  skills: [eqSkill('abs-multiple')],
  modes: ['scratchpad', 'bug-hunt', 'gap-fill'],
  difficulties: [2, 3, 4, 5],
  provokes: [eqBug('abs-no-cases')],
  strategy: EQ_STRATEGY.absMultiple,
  makeCore(rng, d): TaskCore {
    for (;;) {
      const p = rng.int(-4, 2);
      const q = p + rng.int(2, 5);
      const diff = d >= 4 && rng.chance(0.5);
      const ab = (s: number) => `\\left|x${signed(-s)}\\right|`.replace('x+0', 'x').replace('x-0', 'x');
      if (!diff) {
        const c = q - p + 2 * rng.int(1, 3);
        return { start: P(`${ab(p)}+${ab(q)}=${c}`), instruction: 'Löse die Gleichung mit Fallunterscheidung an den Knickstellen.', targetForms: ISOLATED, domain: X, askSolutionSet: true };
      }
      const c = rng.int(-(q - p) + 1, q - p - 1);
      if ((c + p + q) % 2 !== 0) continue;
      return { start: P(`${ab(p)}-${ab(q)}=${c}`), instruction: 'Löse die Gleichung mit Fallunterscheidung an den Knickstellen.', targetForms: ISOLATED, domain: X, askSolutionSet: true };
    }
  },
};

/* ───────────── E19 Mengenschreibweise (Auswahl) ───────────── */

const iv = (lo: string, hi: string, lc: boolean, hc: boolean) => `${lc ? '[' : '('}${lo};\\,${hi}${hc ? ']' : ')'}`.replace('(', '\\left(').replace(/\)$/, '\\right)').replace('[', '\\left[').replace(/\]$/, '\\right]');

export const setNotationGen: Spec = {
  id: eqGen('set-notation'),
  skills: [eqSkill('set-notation')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [eqBug('interval-bracket')],
  strategy: EQ_STRATEGY.linear,
  makeCore(rng, d): TaskCore {
    const kind = d <= 2 ? rng.pick(['builder', 'ray'] as const) : rng.pick(['builder', 'abs', 'cap', 'cup'] as const);
    const bug = eqBug('interval-bracket');
    if (kind === 'ray') {
      const a = rng.int(-5, 5);
      const strict = rng.chance(0.5);
      const right = rng.chance(0.5);
      const ineq = `x${right ? (strict ? '>' : '\\ge') : strict ? '<' : '\\le'} ${a}`;
      const good = right ? iv(String(a), '\\infty', !strict, false) : iv('-\\infty', String(a), false, !strict);
      return choiceCore({
        instruction: `Schreibe die Lösungsmenge von ${m(ineq)} als Intervall.`,
        options: shuffle(rng, [
          { text: m(good), correct: true, feedback: `Richtig: ${strict ? 'der Rand gehört nicht dazu – runde Klammer' : 'der Rand gehört dazu – eckige Klammer'}; bei ∞ immer rund.` },
          { text: m(right ? iv(String(a), '\\infty', strict, false) : iv('-\\infty', String(a), false, strict)), correct: false, feedback: strict ? 'Bei < bzw. > gehört der Rand nicht dazu: runde Klammer.' : 'Bei ≤ bzw. ≥ gehört der Rand dazu: eckige Klammer.', bug },
          { text: m(right ? iv(String(a), '\\infty', !strict, true) : iv('-\\infty', String(a), true, !strict)), correct: false, feedback: '∞ ist keine Zahl und gehört nie dazu – dort steht immer eine runde Klammer.', bug },
          { text: m(right ? iv('-\\infty', String(a), false, !strict) : iv(String(a), '\\infty', !strict, false)), correct: false, feedback: 'Falsche Richtung: Prüfe mit einer Zahl, die die Ungleichung erfüllt.' },
        ]),
        explanation: 'Eckige Klammer = Rand gehört dazu (≤, ≥), runde Klammer = Rand gehört nicht dazu (<, >) und immer bei ±∞.',
      });
    }
    if (kind === 'builder' || kind === 'abs') {
      const a = rng.int(-4, 1);
      const b = a + rng.int(2, 6);
      const [lc, hc] = [rng.chance(0.5), rng.chance(0.5)];
      const r = kind === 'abs' ? rng.int(1, 5) : 0;
      const text = kind === 'abs' ? `\\{x\\in\\mathbb{R}\\mid |x|${lc ? '\\le' : '<'} ${r}\\}` : `\\{x\\in\\mathbb{R}\\mid ${a}${lc ? '\\le' : '<'} x${hc ? '\\le' : '<'} ${b}\\}`;
      const [L, H, cl, ch] = kind === 'abs' ? [String(-r), String(r), lc, lc] : [String(a), String(b), lc, hc];
      return choiceCore({
        instruction: `Welches Intervall beschreibt die Menge ${m(text)}?`,
        options: shuffle(rng, [
          { text: m(iv(L, H, cl, ch)), correct: true, feedback: 'Richtig: Klammern passend zu ≤ (eckig) und < (rund).' },
          { text: m(iv(L, H, !cl, ch)), correct: false, feedback: 'Linker Rand: Die Klammer passt nicht zum Zeichen.', bug },
          { text: m(iv(L, H, cl, !ch)), correct: false, feedback: 'Rechter Rand: Die Klammer passt nicht zum Zeichen.', bug },
          { text: m(iv(L, H, !cl, !ch)), correct: false, feedback: 'Beide Klammern sind vertauscht: eckig heißt „dazu“, rund heißt „nicht dazu“.', bug },
        ]),
        explanation: kind === 'abs' ? '|x| < r heißt −r < x < r: alle Zahlen mit Abstand kleiner r von 0.' : 'Die Menge zwischen zwei Grenzen ist ein Intervall; die Zeichen bestimmen die Klammern.',
      });
    }
    const a = rng.int(-3, 1);
    const b = a + rng.int(3, 5);
    const c = a + rng.int(1, 2);
    const e = b + rng.int(1, 3);
    const A = iv(String(a), String(b), true, false);
    const B = iv(String(c), String(e), false, true);
    const cap = kind === 'cap';
    return choiceCore({
      instruction: `Bestimme ${m(`A${cap ? '\\cap' : '\\cup'} B`)} für ${m(`A=${A}`)} und ${m(`B=${B}`)}.`,
      options: shuffle(rng, [
        { text: m(cap ? iv(String(c), String(b), false, false) : iv(String(a), String(e), true, true)), correct: true, feedback: cap ? 'Richtig: Im Schnitt liegen nur Zahlen, die in beiden Mengen sind.' : 'Richtig: Die Vereinigung umfasst alles, was in A oder B liegt.' },
        { text: m(cap ? iv(String(a), String(e), true, true) : iv(String(c), String(b), false, false)), correct: false, feedback: cap ? 'Das ist die Vereinigung, nicht der Schnitt.' : 'Das ist der Schnitt, nicht die Vereinigung.' },
        { text: m(cap ? iv(String(c), String(b), true, true) : iv(String(a), String(e), false, false)), correct: false, feedback: 'Prüfe die Ränder einzeln: Gehört die Grenze zu der Menge, aus der sie stammt?', bug },
        { text: m(cap ? iv(String(a), String(c), true, true) : iv(String(a), String(b), true, false)), correct: false, feedback: 'Skizze auf dem Zahlenstrahl: Wo überlappen bzw. wo reichen die Intervalle hin?' },
      ]),
      explanation: 'Schnitt ∩: in beiden Mengen. Vereinigung ∪: in mindestens einer. Ränder einzeln prüfen.',
    });
  },
};

export type { DifficultyLevel };
