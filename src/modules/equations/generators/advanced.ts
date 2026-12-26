/** Phase 8a: Exponentialgleichungen, Gauß 3×3, Polynome mit Horner, Newton, Bisektion, mehrere Beträge, Mengenschreibweise. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { again, askCore, noOnes, tx } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { CellMistake, DifficultyLevel, TableCell, TaskCore } from '@core/learning/types';
import * as Q from '@core/math/rational';
import { asLatex, type DomainSpec, type Rational } from '@core/math/types';
import { eqBug, eqGen, eqSkill } from '../ids';
import { EQ_STRATEGY } from '../rules';
import { hornerDivide } from '../rules/advanced';
import { ALL, coef, ISOLATED, nonZero, par, plus, signed, type Spec, X } from './common';

const P = parseLatex;
const m = (s: string) => `\\(${noOnes(s)}\\)`;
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
  title: 'Exponentialgleichungen lösen',
  skills: [eqSkill('exp-equations')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('ln-one-summand')],
  strategy: EQ_STRATEGY.exponential,
  makeCore(rng, d, mode): TaskCore {
    const kind = mode === 'bug-hunt' ? 'ln' : d <= 1 ? 'same' : d === 2 ? 'same-shift' : d === 3 ? rng.pick(['ln', 'ln', 'other-base'] as const) : d === 4 ? 'subst' : 'two-bases';
    let latex: string;
    if (kind === 'same') {
      const [b, k] = rng.pick([[2, 5], [2, 3], [3, 4], [3, 2], [5, 2], [2, 4], [10, 3], [4, 3], [6, 2]] as const);
      latex = `${b}^{x${plus(rng.int(-3, 3))}}=${b ** k}`;
    } else if (kind === 'same-shift') {
      const [b, k] = rng.pick([[2, 3], [2, 4], [3, 2], [5, 2], [2, 5], [3, 3], [10, 2]] as const);
      const [a, c] = [rng.int(2, 5), nonZero(rng, -6, 6)];
      latex = `${a}\\cdot ${b}^{x}${signed(c)}=${a * b ** k + c}`;
    } else if (kind === 'ln') {
      const [a, k, c] = [rng.int(2, 5), rng.int(1, 4), rng.pick([2, 3, 4, 5, 6, 7, 10])];
      latex = rng.chance(0.4) ? `${a}e^{${coef(k)}}${signed(a)}=${a * (c + 1)}` : `${a}e^{${coef(k)}}=${a * c}`;
    } else if (kind === 'other-base') {
      const [b, c] = rng.pick([[2, 5], [2, 3], [3, 2], [10, 2], [5, 3], [2, 7], [3, 5], [10, 7], [4, 3], [5, 2]] as const);
      latex = `${b}^{x}=${c}`;
    } else if (kind === 'subst') {
      const u1 = rng.int(1, 5);
      const u2 = u1 + rng.int(1, 4);
      latex = `e^{2x}${signed(-(u1 + u2))}e^{x}${signed(u1 * u2)}=0`;
    } else {
      const [b1, b2] = rng.pick([[2, 3], [3, 2], [2, 5], [5, 2], [3, 5], [5, 3], [2, 7], [3, 7], [7, 2], [10, 3]] as const);
      latex = `${b1}^{x}=${b2}^{x${signed(rng.pick([1, 2, -1]))}}`;
    }
    return {
      start: P(latex),
      instruction: kind === 'subst' ? 'Löse die Gleichung mit der Substitution u = eˣ. Gib L exakt an (ln-Terme sind erlaubt).' : 'Löse die Exponentialgleichung. Gib L exakt an (ln-Terme sind erlaubt).',
      plain: 'Löse die Gleichung. Gib L exakt an (ln-Terme sind erlaubt).',
      targetForms: ISOLATED,
      domain: X,
      askSolutionSet: true,
    };
  },
  asks: {
    5: again((rng) => {
      const [b, k] = rng.pick([[2, 3], [2, 4], [2, 5], [2, 6], [3, 2], [3, 3], [3, 4], [5, 2], [5, 3], [10, 3]] as const);
      const [x, s] = [nonZero(rng, -4, 4), nonZero(rng, -5, 5)];
      const a = Q.rat(k - s, x);
      if (a.den !== 1 || a.num === 0) return null;
      const v = a.num;
      return askCore({
        instruction: `Die Gleichung ${tx(`${b}^{a\\cdot x${signed(s)}}=${b ** k}`)} hat die Lösung ${tx(`x=${x}`)}. Wie groß ist ${tx('a')}?`,
        find: [{ name: 'a', value: v, wrong: [[k, 'Das ist der ganze Exponent. Da steckt noch mehr drin als a.'], [k - s, `Teile noch durch ${x}.`], [Q.rat(k + s, x), 'Beim Umstellen ist ein Vorzeichen verrutscht.', eqBug('move-without-sign')]] }],
        check: `${b}^{a\\cdot ${par(x)}${signed(s)}}=${b ** k}`,
        hints: [`Schreib rechts auch als Potenz von ${b}.`, `${tx(`${b ** k}=${b}^{${k}}`)}, also ${tx(`a\\cdot ${par(x)}${signed(s)}=${k}`)}.`],
        solution: `${tx(`a\\cdot ${par(x)}=${k - s}`)}, also ${tx(`a=${v}`)}.`,
      });
    }),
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
  makeCore(rng, level, mode): TaskCore {
    const d = mode === 'bug-hunt' ? Math.max(2, level) : level;
    for (;;) {
      const sol = [nonZero(rng, -3, 3), rng.int(-3, 3), nonZero(rng, -3, 3)];
      const r = d <= 3 ? 2 : 3;
      const A = [0, 1, 2].map((i) => [0, 1, 2].map(() => (d <= 2 && i === 0 ? 1 : rng.int(-r, r))));
      // Stufe 1: schon in Stufenform, nur noch rückwärts einsetzen
      if (d <= 1) {
        A[1] = [0, rng.int(1, 3), nonZero(rng, -3, 3)];
        A[2] = [0, 0, rng.int(2, 4)];
      }
      // Stufe 2: in den unteren Zeilen fehlt je eine Unbekannte
      if (d === 2) {
        A[1]![rng.int(0, 2)] = 0;
        A[2]![rng.int(0, 2)] = 0;
      }
      if (A[0]![0] === 0 || det3(A) === 0) continue;
      const zeros = A.flat().filter((x) => x === 0).length;
      if (d >= 2 && A.some((row) => row.filter((x) => x !== 0).length < 2)) continue;
      if (d >= 3 && zeros > (d >= 4 ? 1 : 3)) continue;
      const c = A.map((row) => row.reduce((s, a, j) => s + a * sol[j]!, 0));
      return {
        start: P(A.map((row, i) => rowLatex(row, c[i]!)).join('\\land ')),
        instruction: d <= 1 ? 'Das System steht schon in Stufenform. Setz von unten nach oben ein (jede Zeile ist das ganze System).' : 'Löse das Gleichungssystem mit dem Gauß-Verfahren: erst Stufenform, dann rückwärts einsetzen (jede Zeile ist das ganze System).',
        plain: 'Löse das Gleichungssystem (jede Zeile ist das ganze System).',
        targetForms: ISOLATED,
        domain: XYZ,
      };
    }
  },
  asks: {
    5: again((rng) => {
      // Zwei Zeilen, in denen ein Parameter das y verschwinden lässt oder nicht
      const [k, p, q, u] = [rng.int(2, 4), nonZero(rng, -4, 4), nonZero(rng, -4, 4), rng.int(1, 6)];
      const [z, y] = [nonZero(rng, -3, 3), nonZero(rng, -3, 3)];
      if (rng.chance(0.5)) {
        // Vielfaches: dritte Zeile a·z = c mit a = t − k·q
        const sum = `y${signed(p)}z`.replace(/([+-])1z/, '$1z');
        return askCore({
          instruction: `Nach dem ersten Schritt bleiben die Zeilen ${tx(`${sum}=${u}`)} und ${tx(`${k}y+a\\cdot z=${k * u + rng.pick([-3, -1, 2, 5])}`)}. Für welche Zahl ${tx('a')} hat das System keine Lösung?`,
          find: [{ name: 'a', value: k * p, wrong: [[p, `Die zweite Zeile ist beim y das ${k}-Fache. Das muss auch beim z so sein.`], [-k * p, 'Das Vorzeichen: Beim Abziehen müssen y und z beide wegfallen.']] }],
          hints: [`Zieh das ${k}-Fache der ersten Zeile von der zweiten ab.`, `Vor z bleibt ${tx(`a-${k}\\cdot ${par(p)}`)}. Wann wird das 0?`],
          solution: `Für ${tx(`a=${k}\\cdot ${par(p)}=${k * p}`)} bleibt links 0, rechts aber nicht. Das ist ein Widerspruch.`,
        });
      }
      const c = q * y + p * z;
      return askCore({
        instruction: `Zwei Zeilen eines Systems lauten ${tx(`${k}z=${k * z}`)} und ${tx(`a\\cdot y${signed(p)}z=${c}`.replace(/([+-])1z/, '$1z'))}. Bekannt ist ${tx(`y=${y}`)}. Wie groß sind ${tx('z')} und ${tx('a')}?`,
        find: [
          { name: 'z', value: z, wrong: [[k * z, `Teile noch durch ${k}.`]] },
          { name: 'a', value: q, wrong: [[q * y, `Das ist a · y. Teile noch durch ${y}.`]] },
        ],
        hints: ['Fang mit der Zeile an, in der nur eine Unbekannte steht.', `${tx(`z=${z}`)} einsetzen: ${tx(`a\\cdot ${par(y)}${signed(p * z)}=${c}`)}.`],
        solution: `${tx(`z=${z}`)}. Dann ist ${tx(`a\\cdot ${par(y)}=${c - p * z}`)}, also ${tx(`a=${q}`)}.`,
      });
    }),
  },
};

/** Sonderfälle: Nullzeile oder Widerspruch erkennen (Auswahl). */
export const gaussSpecialGen: Spec = {
  id: eqGen('gauss-special'),
  title: 'Sonderfälle (keine/unendlich viele Lösungen)',
  skills: [eqSkill('gauss')],
  modes: ['scratchpad'],
  difficulties: [2, 4],
  provokes: [eqBug('null-row-empty')],
  strategy: EQ_STRATEGY.gauss,
  makeCore(rng, d): TaskCore {
    const kind = rng.pick(['none', 'many', 'one'] as const);
    if (d >= 4) {
      // Letzte Zeile mit Parameter: (a − p)·z = q für einen bestimmten Wert von a
      const [p, q] = [rng.int(-5, 5), nonZero(rng, -6, 6)];
      const at = kind === 'one' ? p + nonZero(rng, -3, 3) : p;
      const rhs = kind === 'many' ? `a${p === 0 ? '' : signed(-p)}` : String(q);
      const row = `\\left(a${p === 0 ? '+0' : signed(-p)}\\right)\\cdot z=${rhs}`.replace('\\left(a+0\\right)', 'a');
      const left = at - p;
      const why = `Für a = ${at} steht dort ${m(`${left === 0 ? '0' : `${left}z`}=${kind === 'many' ? 0 : q}`)}.`;
      return choiceCore({
        instruction: `Die letzte Zeile eines Systems in Stufenform lautet ${m(row)}.`,
        question: `Wie viele Lösungen hat das System für ${m(`a=${at}`)}?`,
        options: shuffle(rng, [
          { text: 'Genau eine Lösung', correct: kind === 'one', feedback: kind === 'one' ? `Richtig: ${why} Damit ist z festgelegt.` : `${why} Damit ist z nicht festgelegt.` },
          { text: 'Keine Lösung', correct: kind === 'none', feedback: kind === 'none' ? `Richtig: ${why} Das ist nie wahr.` : `${why} Das ist kein Widerspruch.`, ...(kind === 'many' ? { bug: eqBug('null-row-empty') } : {}) },
          { text: 'Unendlich viele Lösungen', correct: kind === 'many', feedback: kind === 'many' ? `Richtig: ${why} Das ist immer wahr, z ist frei.` : kind === 'none' ? `${why} Das ist nie wahr, also gibt es gar keine Lösung.` : `${why} Damit ist z festgelegt.` },
        ]),
        explanation: 'Setz den Wert für a ein und schau auf die Zeile: Zahl mal z = Zahl → eine Lösung, 0 = Zahl → keine, 0 = 0 → unendlich viele.',
      });
    }
    const a = nonZero(rng, -3, 3);
    const b = nonZero(rng, -3, 3);
    const c = rng.int(-6, 6);
    const last = kind === 'none' ? `0=${nonZero(rng, -5, 5)}` : kind === 'many' ? '0=0' : `${coef(nonZero(rng, 2, 4), 'z')}=${2 * c}`;
    const sys = `x${signed(a)}y${signed(b)}z=${c}\\\\ \\phantom{x}${coef(nonZero(rng, 1, 3), 'y')}${signed(nonZero(rng, -3, 3))}z=${rng.int(-6, 6)}\\\\ ${last}`.replace(/([+-])1(?=[yz])/g, '$1');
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
      const pool = d <= 2 ? [-3, -2, -1, 1, 2, 3] : [-4, -3, -2, -1, 1, 2, 3, 4, 5];
      const three = shuffle(rng, pool);
      const lead = d === 4 ? rng.pick([2, 3, -1, -2]) : 1;
      // Stufe 1: eine Nullstelle ist 0, x lässt sich ausklammern. Stufe 4: Zahl vor x³. Stufe 5: Grad 4
      const roots = d <= 1 ? [0, ...shuffle(rng, [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]).slice(0, 2)] : d >= 5 ? shuffle(rng, [-3, -2, -1, 1, 2, 3, 4]).slice(0, 4) : three.slice(0, 3);
      const cs = expand(roots).map((c) => c * lead);
      if (cs.some((c) => Math.abs(c) > 60)) continue;
      return {
        start: P(`${polyLatex(cs)}=0`),
        instruction: d <= 1 ? 'Löse die Gleichung: Eine Nullstelle siehst du sofort, dann bleibt eine quadratische Gleichung.' : 'Löse die Gleichung: Nullstelle raten (Teiler des Absolutglieds), mit Horner abspalten, Rest lösen.',
        plain: 'Löse die Gleichung und gib alle Lösungen an.',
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
      // Stufe 3 ohne x²-Term (Wurzeln mit Summe 0): die 0 muss in die Kopfzeile
      const triple = d === 3 ? shuffle(rng, rng.pick([[1, 2, -3], [-1, -2, 3], [1, 3, -4], [-1, -3, 4], [1, 1, -2], [2, 2, -4], [1, 4, -5], [2, 3, -5]] as const)) : undefined;
      const r = triple ? triple[0]! : rng.pick(d <= 1 ? [1, -1] : d === 2 ? [2, -2, 3, -3] : [1, -1, 2, -2]);
      // Stufe 4: Grad 4
      const others = triple ? [triple[1]!, triple[2]!] : Array.from({ length: d >= 4 ? 3 : 2 }, () => rng.int(-3, 3));
      const cs = expand([r, ...others]);
      const rat = cs.map((c) => Q.rat(c));
      const { q, rest } = hornerDivide(rat, Q.rat(r));
      if (!Q.isZero(rest)) continue;
      if (cs.some((c) => Math.abs(c) > 40) || (d <= 2 && cs.some((c) => c === 0))) continue;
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
  asks: {
    5: again((rng) => {
      const [r, a, b] = [rng.pick([1, -1, 2, -2, 3]), nonZero(rng, -6, 6), nonZero(rng, -6, 6)];
      const c = -(r ** 3 + a * r * r + b * r);
      if (Math.abs(c) > 40 || c === 0) return null;
      const which = rng.int(0, 2);
      const [name, value] = which === 0 ? ['a', a] : which === 1 ? ['b', b] : ['c', c];
      const poly = `x^3${which === 0 ? '+a\\cdot x^2' : `${signed(a)}x^2`}${which === 1 ? '+b\\cdot x' : `${signed(b)}x`}${which === 2 ? '+c' : signed(c)}`.replace(/([+-])1x/g, '$1x');
      const at = `${par(r)}^3${which === 0 ? '+a' : signed(a)}\\cdot ${par(r)}^2${which === 1 ? '+b' : signed(b)}\\cdot ${par(r)}${which === 2 ? '+c' : signed(c)}`;
      const known = (which === 0 ? 0 : a * r * r) + (which === 1 ? 0 : b * r) + (which === 2 ? 0 : c) + r ** 3;
      const factor = which === 0 ? r * r : which === 1 ? r : 1;
      return askCore({
        instruction: `Für welche Zahl ${tx(name)} geht die Division von ${tx(poly)} durch ${tx(`x${signed(-r)}`)} ohne Rest auf?`,
        find: [{ name, value, wrong: [[-value, 'Das Vorzeichen: Der Rest muss 0 werden, also kommt der bekannte Teil mit umgekehrtem Vorzeichen auf die andere Seite.']] }],
        check: `${at}=0`,
        hints: ['Der Rest ist der Wert des Polynoms an der Nullstelle des Teilers.', `Setz ${r} ein: ${tx(`${known}${factor === 1 ? '+' : factor === -1 ? '-' : signed(factor)}${name}=0`)}.`],
        solution: `Aus ${tx(`${known}${factor === 1 ? '+' : factor === -1 ? '-' : signed(factor)}${name}=0`)} folgt ${tx(`${name}=${value}`)}.`,
      });
    }),
  },
};

/** Rest ≠ 0 heißt: keine Nullstelle (Auswahl). */
export const hornerRestGen: Spec = {
  id: eqGen('horner-rest'),
  title: 'Rest der Polynomdivision',
  skills: [eqSkill('poly-division')],
  modes: ['scratchpad'],
  difficulties: [2, 4],
  provokes: [eqBug('remainder-ignored')],
  strategy: EQ_STRATEGY.polynomial,
  makeCore(rng, d): TaskCore {
    const roots = shuffle(rng, [-3, -2, -1, 1, 2, 3, 4]).slice(0, 3);
    const cs = expand(roots);
    const isRoot = d <= 2 && rng.chance(0.3);
    const tryR = isRoot ? roots[0]! : rng.pick([1, 2, -1, -2, -3, 4, 5].filter((x) => !roots.includes(x)));
    const { rest } = hornerDivide(cs.map((c) => Q.rat(c)), Q.rat(tryR));
    const f = m(`p(x)=${polyLatex(cs)}`);
    if (d >= 4) {
      // Rest als Funktionswert nutzen, ohne das Schema noch einmal zu rechnen
      const factor = (r: number) => m(`x${signed(-r)}`);
      const other = roots.find((r) => !roots.includes(-r));
      if (other === undefined) return hornerRestGen.makeCore(rng, d, 'scratchpad');
      return choiceCore({
        instruction: `Bei ${f} ist der Rest für r = ${other} gleich 0 und für r = ${tryR} gleich ${rest.num}.`,
        question: 'Welcher Faktor steckt sicher in p(x)?',
        options: shuffle(rng, [
          { text: factor(other), correct: true, feedback: 'Richtig: Rest 0 heißt Nullstelle, und zu jeder Nullstelle r gehört der Faktor x − r.' },
          { text: factor(-other), correct: false, feedback: `Zur Nullstelle ${m(String(other))} gehört ${factor(other)}. Achte auf das Vorzeichen.` },
          ...(tryR === -other ? [] : [{ text: factor(tryR), correct: false, feedback: 'Dort ist der Rest nicht 0, also ist es keine Nullstelle.', bug: eqBug('remainder-ignored') }]),
          { text: 'Keiner, dafür müsste man alle Nullstellen kennen.', correct: false, feedback: 'Eine einzige Nullstelle genügt für einen Faktor.' },
        ]),
        explanation: 'Ist der Rest bei r gleich 0, dann ist r eine Nullstelle und p(x) = (x − r) · q(x).',
      });
    }
    const zero = rest.num === 0;
    return choiceCore({
      instruction: `Für ${f} liefert das Horner-Schema mit r = ${tryR} den Rest ${rest.num}.`,
      question: `Was folgt daraus für x = ${tryR}?`,
      options: shuffle(rng, [
        { text: `${tryR} ist ${zero ? 'eine' : 'keine'} Nullstelle, denn p(${tryR}) = ${rest.num}.`, correct: true, feedback: 'Richtig: Der Rest beim Horner-Schema ist genau der Funktionswert p(r).' },
        { text: zero ? `${tryR} ist keine Nullstelle, denn es blieb nichts übrig.` : `${tryR} ist eine Nullstelle; der Rest spielt keine Rolle.`, correct: false, feedback: 'Nur bei Rest 0 ist (x − r) ein Faktor. Der Rest ist p(r).', bug: eqBug('remainder-ignored') },
        { text: `${-tryR} ist eine Nullstelle.`, correct: false, feedback: 'Aus dem Rest bei r folgt nichts über −r – dafür müsste man neu rechnen.' },
        { text: zero ? 'Das Polynom hat sonst keine Nullstellen mehr.' : 'Das Polynom hat keine ganzzahligen Nullstellen.', correct: false, feedback: zero ? 'Nach dem Abspalten bleibt noch ein quadratischer Term, der weitere Nullstellen haben kann.' : 'Ein einzelner Fehlversuch sagt nichts über andere Teiler des Absolutglieds.' },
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
  difficulties: [1, 2, 3, 4, 5],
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
      a = d <= 1 ? 1 : d === 3 ? rng.int(1, 3) : nonZero(rng, -3, 3);
      n = rng.int(-5, 5);
    }
    // Stufe 4: das x² bzw. x wird beim Zusammenfassen negativ, das Zeichen dreht sich
    if (d === 3 && a <= k) return ineqRationalGen.makeCore(rng, d, mode);
    if (d >= 4 && a >= k) return ineqRationalGen.makeCore(rng, d, mode);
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
  asks: {
    5: again((rng) => {
      // Die Lösungsmenge steht da: Welcher Rand gehört zum Zähler, welcher zum Nenner?
      const [n, p] = [nonZero(rng, -7, 7), nonZero(rng, -7, 7)];
      if (n === p) return null;
      const [lo, hi] = [Math.min(n, p), Math.max(n, p)];
      const set = iv(String(lo), String(hi), lo === n, hi === n);
      return askCore({
        instruction: `Die Ungleichung ${tx('\\frac{x+a}{x+b}\\le 0')} hat die Lösungsmenge ${tx(`L=${set}`)}. Wie groß sind ${tx('a')} und ${tx('b')}?`,
        find: [
          { name: 'a', value: -n, wrong: [[n, 'Der Zähler muss dort 0 werden. Setz den Rand für x ein.'], [-p, 'Dieser Rand gehört nicht zur Lösung. Dort wird der Nenner 0.', eqBug('ineq-rational-no-cases')]] },
          { name: 'b', value: -p, wrong: [[p, 'Der Nenner muss dort 0 werden. Setz den Rand für x ein.'], [-n, 'Dieser Rand gehört zur Lösung. Dort wird der Zähler 0.', eqBug('ineq-rational-no-cases')]] },
        ],
        hints: ['An einem Rand ist der Zähler 0, am anderen der Nenner. Durch 0 darf man nicht teilen, dieser Rand gehört also nie dazu.', `${n} gehört dazu: Dort ist der Zähler 0. ${p} gehört nicht dazu: Dort ist der Nenner 0.`],
        solution: `Zähler: ${tx(`${n}+a=0`)}, also ${tx(`a=${-n}`)}. Nenner: ${tx(`${p}+b=0`)}, also ${tx(`b=${-p}`)}.`,
      });
    }),
  },
};

/** Vorzeichentabelle: +1 oder −1 für Zähler, Nenner und Bruch in jedem Bereich. */
export const ineqSignTableGen: Spec = {
  id: eqGen('ineq-sign-table'),
  title: 'Vorzeichentabelle ausfüllen',
  skills: [eqSkill('ineq-rational')],
  modes: ['scratchpad'],
  difficulties: [1, 3],
  provokes: [],
  strategy: EQ_STRATEGY.rationalIneq,
  makeCore(rng, d): TaskCore {
    const lo = rng.int(-5, 3);
    const hi = lo + rng.int(1, 5);
    const zeroFirst = rng.chance(0.5);
    const [n, p] = zeroFirst ? [lo, hi] : [hi, lo];
    const s = d >= 3 ? -1 : 1;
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
  difficulties: [2, 4],
  provokes: [eqBug('ineq-rational-no-cases')],
  strategy: EQ_STRATEGY.rationalIneq,
  makeCore(rng, d): TaskCore {
    // Stufe 4: die Lücke liegt nicht bei 0
    const p = d >= 4 ? nonZero(rng, -4, 4) : 0;
    const c = rng.int(1, 6);
    const k = rng.int(1, 5);
    const less = rng.chance(0.5);
    const b = Q.add(Q.rat(c, k), Q.rat(p));
    const lim = b.den === 1 ? String(b.num) : `${b.num < 0 ? '-' : ''}\\frac{${Math.abs(b.num)}}{${b.den}}`;
    const den = p === 0 ? 'x' : `x${signed(-p)}`;
    const outside = `x<${p}\\ \\text{oder}\\ x>${lim}`;
    const inside = `${p}<x<${lim}`;
    const [right, other] = less ? [outside, inside] : [inside, outside];
    const wrong = less ? `x>${lim}` : `x<${lim}`;
    const far = 2 * c + p;
    return choiceCore({
      instruction: `Löse ${m(`\\frac{${c}}{${den}}${less ? '<' : '>'}${k}`)}.`,
      question: 'Welche Lösung stimmt?',
      options: shuffle(rng, [
        { text: m(right), correct: true, feedback: less ? `Richtig: Für ${m(`x<${p}`)} ist der Bruch negativ und damit immer kleiner.` : `Richtig: Für ${m(`x<${p}`)} ist der Bruch negativ, diese Zahlen fallen alle weg.` },
        { text: m(wrong), correct: false, feedback: (less ? `Teste x = ${p - 1}: Der Bruch ist negativ, also kleiner. Diese Lösungen fehlen, weil nur mal ${den} gerechnet wurde.` : `Teste x = ${p - 1}: Der Bruch ist negativ, also nicht größer. Beim Malnehmen mit dem Nenner musst du sein Vorzeichen getrennt ansehen.`), bug: eqBug('ineq-rational-no-cases') },
        { text: m(other), correct: false, feedback: `Teste ${m(`x=${far}`)}: Dann ist der Bruch ${m('\\frac{1}{2}')}.` },
      ]),
      explanation: 'Der Nenner kann positiv oder negativ sein. Malnehmen dreht das Zeichen nur bei negativem Nenner. Deshalb zwei Fälle ansehen oder alles auf eine Seite bringen und die Vorzeichen prüfen.',
    });
  },
};

/* ───────────── E17 Newton, E20 Bisektion ───────────── */

export const newtonGen: Spec = {
  id: eqGen('newton'),
  skills: [eqSkill('newton')],
  modes: ['scratchpad'],
  difficulties: [2, 3, 4, 5],
  provokes: [],
  strategy: EQ_STRATEGY.polynomial,
  makeCore(rng, d): TaskCore {
    // Stufe 2: x² − a, Stufe 3: x² + bx − c, Stufe 4: x³ + px − q
    let cs: number[]; // aufsteigend
    let x0: number;
    if (d <= 2) {
      const a = rng.pick([2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24]);
      cs = [-a, 0, 1];
      x0 = Math.max(1, Math.round(Math.sqrt(a)));
    } else {
      const [p, q] = [nonZero(rng, -4, 5), rng.int(1, 19)];
      cs = d === 3 ? [-q, p, 1] : [-q, p, 0, 1];
      const f = (x: number) => cs.reduceRight((acc, c) => acc * x + c, 0);
      // Startwert: die ganze Zahl direkt neben dem Vorzeichenwechsel, die näher dran ist
      const lo = [0, 1, 2, 3, 4, 5].find((x) => f(x) < 0 && f(x + 1) > 0);
      if (lo === undefined) return newtonGen.makeCore(rng, d, 'scratchpad');
      x0 = Math.abs(f(lo)) < Math.abs(f(lo + 1)) ? lo : lo + 1;
      if (x0 === 0) x0 = 1;
    }
    const f = polyLatex(cs);
    const fp = polyLatex(cs.slice(1).map((c, i) => c * (i + 1)));
    const at = (poly: readonly number[], x: Rational) => poly.reduceRight((acc, c) => Q.add(Q.mul(acc, x), Q.rat(c)), Q.ZERO);
    const step = (x: Rational): Rational | undefined => {
      const slope = at(cs.slice(1).map((c, i) => c * (i + 1)), x);
      return Q.isZero(slope) ? undefined : Q.sub(x, Q.div(at(cs, x), slope)!);
    };
    const x1 = step(Q.rat(x0));
    const x2 = x1 && step(x1);
    // Nur Aufgaben, bei denen der Bruch handlich bleibt und das Verfahren schnell trifft
    if (!x1 || !x2 || x1.den > 40 || Q.eq(x1, Q.rat(x0)) || Math.abs(x1.num / x1.den - x0) > 1 || Math.abs(x2.num / x2.den - x1.num / x1.den) > 0.2) return newtonGen.makeCore(rng, d, 'scratchpad');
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
        cells: [[cell(x1, { tolerance: 5e-5, mistakes: [{ value: signErr, text: 'Vorzeichen: x₁ = x₀ − f(x₀)/f′(x₀). Mit „+“ läuft man von der Nullstelle weg.', bug: eqBug('newton-sign') }, ...flipped] })], [cell(Q.rat(Math.round((x2.num / x2.den) * 1e4), 1e4), { tolerance: 6e-4 })]],
        hints: [`x₁ = x₀ − f(x₀) : f′(x₀). Zuerst f(${x0}) und f′(${x0}) ausrechnen.`, `${m(`x_1=${dec(x1)}`)}. Für x₂ dieselbe Formel mit x₁.`],
      },
    };
  },
  asks: {
    5: again((rng) => {
      // f(x) = x² − a: aus Startwert und erstem Näherungswert zurück auf a
      const a = rng.int(2, 60);
      const x0 = Math.max(1, Math.round(Math.sqrt(a)) + rng.pick([0, 0, 1, -1]));
      if (x0 * x0 === a) return null;
      const x1 = Q.rat(x0 * x0 + a, 2 * x0);
      const slope = 2 * x0;
      return askCore({
        instruction: `Das Newton-Verfahren für ${tx('f(x)=x^2-a')} liefert mit dem Startwert ${tx(`x_0=${x0}`)} als Nächstes ${tx(`x_1=${dec(x1).includes('frac') ? `\\frac{${x1.num}}{${x1.den}}` : dec(x1)}`)}. Welche Zahl ${tx('a')} steckt in f, und wie groß ist die Steigung ${tx("s=f'(x_0)")}?`,
        find: [
          { name: 's', value: slope, wrong: [[x0 * x0 - a, 'Das ist der Funktionswert, nicht die Ableitung.'], [x0, 'Die Ableitung von x² ist 2x.']] },
          { name: 'a', value: a, wrong: [[2 * x0 * x0 - a, 'Vorzeichen: Newton zieht f(x₀) : f′(x₀) ab.', eqBug('newton-sign')], [x0 * x0, 'Dann wäre x₀ schon die Nullstelle und das Verfahren bliebe stehen.']] },
        ],
        hints: [`Setz in die Newton-Formel ein, was du kennst: ${tx('x_1=x_0-\\frac{f(x_0)}{s}')}.`, `Mit ${tx(`s=${slope}`)} steht dort ${tx(`${dec(x1).includes('frac') ? `\\frac{${x1.num}}{${x1.den}}` : dec(x1)}=${x0}-\\frac{${x0 * x0}-a}{${slope}}`)}.`],
        solution: `${tx(`s=2\\cdot ${x0}=${slope}`)}. Aus der Formel folgt ${tx(`${x0 * x0}-a=${x0 * x0 - a}`)}, also ${tx(`a=${a}`)}.`,
      });
    }),
  },
};

export const bisectionGen: Spec = {
  id: eqGen('bisection'),
  skills: [eqSkill('bisection')],
  modes: ['scratchpad'],
  difficulties: [2, 4, 5],
  provokes: [],
  strategy: EQ_STRATEGY.polynomial,
  makeCore(rng, d): TaskCore {
    // Stufe 2: x² − a, Stufe 4: x³ + px − q
    const cs = d <= 2 ? [-rng.pick([2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24]), 0, 1] : [-rng.int(1, 15), rng.int(-3, 4), 0, 1];
    const f = (x: Rational) => cs.reduceRight((acc, c) => Q.add(Q.mul(acc, x), Q.rat(c)), Q.ZERO);
    const sign = (n: number) => Math.sign(f(Q.rat(n)).num);
    const lo = [0, 1, 2, 3, 4].find((n) => sign(n) < 0 && sign(n + 1) > 0);
    if (lo === undefined) return bisectionGen.makeCore(rng, d, 'scratchpad');
    const latex = polyLatex(cs);
    let A = Q.rat(lo);
    let B = Q.rat(lo + 1);
    const rows: TableCell[][] = [];
    for (let k = 0; k < 2; k++) {
      const M = Q.div(Q.add(A, B), Q.rat(2))!;
      const fm = f(M);
      if (Q.isZero(fm)) return bisectionGen.makeCore(rng, d, 'scratchpad'); // Nullstelle genau getroffen
      const left = fm.num > 0; // Nullstelle links von M
      const [nA, nB] = left ? [A, M] : [M, B];
      const wrong = left ? M : A;
      // Bei x³ entstehen lange Dezimalzahlen: zwei Stellen genügen für das Vorzeichen
      const rounded = Q.rat(Math.round((fm.num / fm.den) * 100), 100);
      rows.push([cell(M), d <= 2 ? cell(fm) : cell(rounded, { tolerance: 0.006 }), cell(nA, { mistakes: [{ value: wrong, text: 'Behalte die Hälfte, an deren Rändern f verschiedene Vorzeichen hat.' }] }), cell(nB)]);
      A = nA;
      B = nB;
    }
    return {
      start: P(latex),
      instruction: `${m(`f(x)=${latex}`)} hat im Intervall ${m(`[${lo};\\,${lo + 1}]`)} eine Nullstelle (Vorzeichenwechsel). Führe zwei Schritte des Bisektionsverfahrens aus.${d <= 2 ? '' : ` ${m('f(m)')} genügt auf zwei Nachkommastellen.`}`,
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
  asks: {
    5(rng) {
      const [len, inv] = [rng.int(1, 6), rng.pick([10, 20, 50, 100, 200, 500, 1000])];
      let n = 0;
      while (len * inv > 2 ** n) n++;
      return askCore({
        instruction: `Das Startintervall ist ${len} lang. Bei jedem Schritt der Bisektion halbiert sich die Länge. Nach wie vielen Schritten ${tx('n')} ist das Intervall zum ersten Mal höchstens ${tx(`\\frac{1}{${inv}}`)} lang?`,
        find: [{ name: 'n', value: n, wrong: [[n - 1, 'Da ist das Intervall noch ein bisschen zu lang.'], [n + 1, 'Einen Schritt früher reicht es schon.'], [len * inv, 'So oft müsste man in gleich große Stücke teilen. Beim Halbieren geht es viel schneller.']] }],
        hints: ['Nach n Schritten ist die Länge durch 2 hoch n geteilt.', `Gesucht ist die kleinste Zweierpotenz mit ${tx(`2^n\\ge ${len * inv}`)}.`],
        solution: `${tx(`2^{${n - 1}}=${2 ** (n - 1)}`)} ist zu klein, ${tx(`2^{${n}}=${2 ** n}`)} reicht. Also ${tx(`n=${n}`)}.`,
      });
    },
  },
};

/* ───────────── E18 Mehrere Beträge ───────────── */

export const absMultipleGen: Spec = {
  id: eqGen('abs-multiple'),
  title: 'Mehrere Beträge lösen',
  skills: [eqSkill('abs-multiple')],
  modes: ['scratchpad', 'bug-hunt', 'gap-fill'],
  difficulties: [2, 4, 5],
  provokes: [eqBug('abs-no-cases')],
  strategy: EQ_STRATEGY.absMultiple,
  makeCore(rng, d): TaskCore {
    for (;;) {
      const p = rng.int(-4, 2);
      const q = p + rng.int(2, 5);
      const diff = d >= 4;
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
  asks: {
    5(rng) {
      const p = rng.int(-6, 4);
      const w = rng.int(2, 9);
      const q = p + w;
      const abs = (r: number) => (r === 0 ? '|x|' : `|x${signed(-r)}|`);
      const sum = rng.chance(0.5);
      return askCore({
        instruction: `Für welche kleinste Zahl ${tx('c')} hat ${tx(`${abs(p)}+${abs(q)}=c`)} überhaupt eine Lösung${sum ? '' : `, und wie groß ist die linke Seite bei ${tx(`x=${q + 2}`)}`}?`,
        find: [
          { name: 'c', value: w, wrong: [[0, 'Beide Beträge können nicht gleichzeitig 0 sein.'], [Math.abs(p) + Math.abs(q), 'Das ist der Wert bei x = 0. Zwischen den Knickstellen ist er am kleinsten.']] },
          ...(sum ? [] : [{ name: `x=${q + 2}`, value: w + 4, wrong: [[w, 'Außerhalb der Knickstellen wächst die Summe.', eqBug('abs-no-cases')]] as const }]),
        ],
        hints: ['Die beiden Beträge sind Abstände zu zwei festen Punkten auf dem Zahlenstrahl.', `Die Punkte sind ${p} und ${q}. Liegt x dazwischen, ergeben die Abstände zusammen genau die Strecke.`],
        solution: `Die Punkte ${tx(String(p))} und ${tx(String(q))} liegen ${w} auseinander, also ${tx(`c=${w}`)}.${sum ? '' : ` Bei ${tx(`x=${q + 2}`)} sind es ${w + 2} und 2, zusammen ${w + 4}.`}`,
      });
    },
  },
};

/* ───────────── E19 Mengenschreibweise (Auswahl) ───────────── */

const iv = (lo: string, hi: string, lc: boolean, hc: boolean) => `${lc ? '[' : '('}${lo};\\,${hi}${hc ? ']' : ')'}`.replace('(', '\\left(').replace(/\)$/, '\\right)').replace('[', '\\left[').replace(/\]$/, '\\right]');

export const setNotationGen: Spec = {
  id: eqGen('set-notation'),
  skills: [eqSkill('set-notation')],
  modes: ['scratchpad'],
  difficulties: [1, 2, 3, 4, 5],
  provokes: [eqBug('interval-bracket')],
  strategy: EQ_STRATEGY.linear,
  makeCore(rng, d): TaskCore {
    const kind = d <= 1 ? 'ray' : d === 2 ? 'builder' : d === 3 ? 'abs' : rng.pick(['cap', 'cup'] as const);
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
      const r = kind === 'abs' ? rng.int(1, 12) : 0;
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
  asks: {
    5(rng) {
      const [mid, r] = [nonZero(rng, -6, 6), rng.int(1, 9)];
      const closed = rng.chance(0.5);
      const [lo, hi] = [mid - r, mid + r];
      return askCore({
        instruction: `Das Intervall ${tx(iv(String(lo), String(hi), closed, closed))} soll als Menge ${tx(`\\{x\\in\\mathbb{R}\\mid |x-a|${closed ? '\\le' : '<'} r\\}`)} geschrieben werden. Wie groß sind ${tx('a')} und ${tx('r')}?`,
        find: [
          { name: 'a', value: mid, wrong: [[-mid, 'Im Betrag steht x minus a. Prüfe das Vorzeichen.'], [lo, 'a ist die Mitte des Intervalls, nicht der linke Rand.']] },
          { name: 'r', value: r, wrong: [[2 * r, 'Das ist die ganze Länge. r ist der Abstand von der Mitte bis zum Rand.'], [hi, 'r ist ein Abstand, kein Rand.']] },
        ],
        hints: [`Der Betrag ${tx('|x-a|')} ist der Abstand zwischen x und a. Gesucht sind also Mitte und halbe Länge.`, `Die Mitte ist ${tx(`\\frac{${lo}${signed(hi)}}{2}`)}.`],
        solution: `Mitte ${tx(`a=${mid}`)}, halbe Länge ${tx(`r=${r}`)}.`,
      });
    },
  },
};

export type { DifficultyLevel };
