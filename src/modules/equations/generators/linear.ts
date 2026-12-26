/** Lineare Gleichungen, Brüche, Formeln, Gleichungssysteme, lineare Ungleichungen – alle rückwärts aus der Lösung gebaut. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { again, askCore, tx } from '@core/learning/generator/ask';
import * as Q from '@core/math/rational';
import type { DomainSpec } from '@core/math/types';
import { eqBug, eqGen, eqSkill } from '../ids';
import { EQ_STRATEGY } from '../rules';
import { ALL, coef, ineqOp, ISOLATED, nonZero, par, plus, shape, signed, X, XY, type Spec } from './common';

const P = parseLatex;

export const linearGen: Spec = {
  id: eqGen('linear'),
  skills: [eqSkill('linear')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill', 'target-challenge'],
  difficulties: ALL,
  provokes: [eqBug('one-side-only'), eqBug('move-without-sign'), eqBug('divide-coefficient-wrong'), eqBug('negative-divisor')],
  strategy: EQ_STRATEGY.linear,
  makeCore(rng, d) {
    for (;;) {
      const x = nonZero(rng, -9, 9);
      const [a, c, b] = [nonZero(rng, 2, 6), nonZero(rng, -5, 5), nonZero(rng, -12, 12)];
      const base = { instruction: 'Löse nach x auf.', targetForms: ISOLATED, domain: X, targetShape: shape('x=\\ldots'), askSolutionSet: d >= 2 };
      if (d <= 1) return { ...base, start: P(`${coef(a)}${signed(b)}=${a * x + b}`) };
      if (d === 2) {
        // Jede dritte Aufgabe beginnt mit einer negativen Zahl vor x
        const k = rng.chance(0.35) ? -a : a;
        if (k === c) continue;
        return { ...base, start: P(`${coef(k)}${signed(b)}=${coef(c)}${plus((k - c) * x + b)}`) };
      }
      const [k, m] = [nonZero(rng, 2, 4), nonZero(rng, -6, 6)];
      if (d === 3) {
        if (k === c) continue;
        return { ...base, start: P(`${k}\\left(x${signed(m)}\\right)${signed(b)}=${coef(c)}${plus(k * (x + m) + b - c * x)}`) };
      }
      // Stufe 4: zwei Klammern, vor der zweiten ein Minus
      const [l, n] = [nonZero(rng, 2, 4), nonZero(rng, -5, 5)];
      if (k === l || k === l + c || Math.abs(k * m - l * n) > 40) continue;
      return { ...base, start: P(`${k}\\left(x${signed(m)}\\right)-${l}\\left(x${signed(n)}\\right)=${coef(c)}${plus(k * (x + m) - l * (x + n) - c * x)}`) };
    }
  },
  asks: {
    5: again((rng) => {
      const [x, a, c, b] = [nonZero(rng, -5, 5), nonZero(rng, -6, 6), nonZero(rng, -5, 5), nonZero(rng, -9, 9)];
      if (a === c) return null;
      if (rng.chance(0.3)) {
        // Parallele Geraden: keine Lösung
        return askCore({
          instruction: `Für welche Zahl ${tx('a')} hat die Gleichung ${tx(`a\\cdot x${signed(b)}=${coef(c)}${signed(b + (rng.chance(0.5) ? 3 : -4))}`)} keine Lösung?`,
          find: [{ name: 'a', value: c, wrong: [[-c, 'Bring die x auf eine Seite: Sie müssen sich ganz wegheben.'], [0, 'Mit a = 0 bleibt rechts noch ein x stehen, die Gleichung ist also lösbar.']] }],
          hints: ['Keine Lösung heißt: Beim Umstellen fällt x weg und übrig bleibt etwas Falsches.', `Links und rechts muss gleich oft x stehen. Rechts steht ${tx(coef(c))}.`],
          solution: `Nur für ${tx(`a=${c}`)} fällt x weg. Dann bleibt eine falsche Aussage, also gibt es keine Lösung.`,
        });
      }
      const d = (a - c) * x + b;
      return askCore({
        instruction: `Die Gleichung ${tx(`a\\cdot x${signed(b)}=${coef(c)}${plus(d)}`)} hat die Lösung ${tx(`x=${x}`)}. Wie groß ist ${tx('a')}?`,
        find: [{ name: 'a', value: a, wrong: [[a * x, `Das ist a · x. Teile noch durch ${x}.`], [Q.rat(c * x + d + b, x), 'Beim Hinüberbringen ist ein Vorzeichen verrutscht.', eqBug('move-without-sign')]] }],
        check: `a\\cdot ${par(x)}${signed(b)}=${c}\\cdot ${par(x)}${plus(d)}`,
        hints: [`Eine Lösung darf man einsetzen. Setz überall ${x} für x ein.`, `${tx(`a\\cdot ${par(x)}${signed(b)}=${c * x + d}`)}. Jetzt nach a auflösen.`],
        solution: `${tx(`a\\cdot ${par(x)}=${c * x + d - b}`)}, also ${tx(`a=${a}`)}.`,
      });
    }),
  },
};

export const fractionEqGen: Spec = {
  id: eqGen('fractions'),
  title: 'Gleichungen mit Brüchen lösen',
  skills: [eqSkill('fractions')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('one-side-only')],
  strategy: EQ_STRATEGY.linear,
  makeCore(rng, d) {
    const x = nonZero(rng, -6, 6) * 6; // durch 2, 3, 6 teilbar → ganze Zwischenwerte
    const [a, q] = rng.pick([[2, 3], [3, 2], [4, 3], [2, 5], [3, 4], [6, 4]] as const);
    const p = nonZero(rng, -5, 5);
    const base = { instruction: 'Löse nach x auf.', targetForms: ISOLATED, domain: X, askSolutionSet: true };
    const lcd = 'Multipliziere mit dem Hauptnenner und löse nach x auf.';
    if (d <= 1) {
      // x/a + p = R, alles ganz
      const n = rng.int(2, 6);
      const r = nonZero(rng, -8, 8);
      return { ...base, start: P(`\\frac{x}{${n}}${signed(p)}=${r + p}`) };
    }
    const right = (num: number) => `\\frac{${num}}{${a * q}}`;
    if (d === 2) return { ...base, start: P(`\\frac{x}{${a}}${p < 0 ? '-' : '+'}\\frac{${Math.abs(p)}}{${q}}=${right(x * q + a * p)}`) };
    const m = nonZero(rng, -6, 6);
    // Stufe 3: (x + m)/a − x/q = R
    if (d === 3) return { ...base, start: P(`\\frac{x${signed(m)}}{${a}}-\\frac{x}{${q}}=${right((x + m) * q - x * a)}`), instruction: lcd, plain: 'Löse nach x auf.' };
    // Stufe 4: auch der zweite Zähler ist eine Summe, das Minus gilt für beide Teile
    const n = nonZero(rng, -6, 6);
    return { ...base, start: P(`\\frac{x${signed(m)}}{${a}}-\\frac{x${signed(n)}}{${q}}=${right((x + m) * q - (x + n) * a)}`), instruction: lcd, plain: 'Löse nach x auf.' };
  },
  asks: {
    5: again((rng) => {
      const [a, b] = [rng.int(2, 6), rng.int(2, 6)];
      const x = a * b * nonZero(rng, -2, 2);
      if (a === b || Math.abs(x) > 40) return null;
      const r = x / a + x / b;
      const eq = `\\frac{${x}}{a}+\\frac{${x}}{${b}}=${r}`;
      return askCore({
        instruction: `Die Gleichung ${tx(`\\frac{x}{a}+\\frac{x}{${b}}=${r}`)} hat die Lösung ${tx(`x=${x}`)}. Wie groß ist ${tx('a')}?`,
        find: [{ name: 'a', value: a, wrong: [[x / a, 'Das ist der Wert des Bruchs. Gesucht ist sein Nenner.'], [Q.rat(1, a), 'Der Bruch steht auf dem Kopf.']] }],
        check: eq,
        hints: [`Setz ${x} für x ein. Der zweite Bruch ist dann ${x / b}.`, `${tx(`\\frac{${x}}{a}=${r}-${par(x / b)}=${x / a}`)}. Durch welche Zahl wird ${x} geteilt?`],
        solution: `${tx(`\\frac{${x}}{a}=${x / a}`)}, also ${tx(`a=${x}:${par(x / a)}=${a}`)}.`,
      });
    }),
  },
};

/** Formelkatalog: Ingenieurformeln mit möglichen Zielgrößen, nach Schwierigkeit sortiert. */
const FORMULAS: readonly { latex: string; vars: readonly string[]; targets: readonly string[]; level: number }[] = [
  { latex: 'U=R\\cdot I', vars: ['U', 'R', 'I'], targets: ['R', 'I'], level: 1 },
  { latex: 'M=F\\cdot l', vars: ['M', 'F', 'l'], targets: ['F', 'l'], level: 1 },
  { latex: 'P=U\\cdot I', vars: ['P', 'U', 'I'], targets: ['U', 'I'], level: 1 },
  { latex: 'F=m\\cdot a', vars: ['F', 'm', 'a'], targets: ['m', 'a'], level: 1 },
  { latex: 'W=F\\cdot s', vars: ['W', 'F', 's'], targets: ['F', 's'], level: 1 },
  { latex: 's=v\\cdot t', vars: ['s', 'v', 't'], targets: ['v', 't'], level: 1 },
  { latex: '\\sigma=\\frac{F}{A}', vars: ['sigma', 'F', 'A'], targets: ['F', 'A'], level: 2 },
  { latex: 'v=\\frac{s}{t}', vars: ['v', 's', 't'], targets: ['s', 't'], level: 2 },
  { latex: 'p=\\frac{F}{A}', vars: ['p', 'F', 'A'], targets: ['F', 'A'], level: 2 },
  { latex: 'P=\\frac{W}{t}', vars: ['P', 'W', 't'], targets: ['W', 't'], level: 2 },
  { latex: 'R=\\frac{U}{I}', vars: ['R', 'U', 'I'], targets: ['U', 'I'], level: 2 },
  { latex: 'F_1\\cdot l_1=F_2\\cdot l_2', vars: ['F_1', 'l_1', 'F_2', 'l_2'], targets: ['F_1', 'l_1', 'F_2', 'l_2'], level: 3 },
  { latex: 'p\\cdot V=n\\cdot R\\cdot T', vars: ['p', 'V', 'n', 'R', 'T'], targets: ['V', 'T', 'n'], level: 3 },
  { latex: 'W=m\\cdot g\\cdot h', vars: ['W', 'm', 'g', 'h'], targets: ['m', 'h'], level: 3 },
  { latex: 'P=\\frac{F\\cdot s}{t}', vars: ['P', 'F', 's', 't'], targets: ['F', 's', 't'], level: 3 },
  { latex: '\\omega=\\sqrt{\\frac{c}{m}}', vars: ['omega', 'c', 'm'], targets: ['c', 'm'], level: 4 },
  { latex: 'E=\\frac{m\\cdot v^2}{2}', vars: ['E', 'm', 'v'], targets: ['m', 'v'], level: 4 },
  { latex: 's=\\frac{a\\cdot t^2}{2}', vars: ['s', 'a', 't'], targets: ['a', 't'], level: 4 },
  { latex: 'P=\\frac{U^2}{R}', vars: ['P', 'U', 'R'], targets: ['U', 'R'], level: 4 },
  { latex: 'v=\\sqrt{2\\cdot g\\cdot h}', vars: ['v', 'g', 'h'], targets: ['h'], level: 4 },
  { latex: 's=v\\cdot t+s_0', vars: ['s', 'v', 't', 's_0'], targets: ['v', 't', 's_0'], level: 5 },
  { latex: 'v=a\\cdot t+v_0', vars: ['v', 'a', 't', 'v_0'], targets: ['a', 't', 'v_0'], level: 5 },
  { latex: 'U=U_0-R\\cdot I', vars: ['U', 'U_0', 'R', 'I'], targets: ['R', 'I', 'U_0'], level: 5 },
  { latex: 'F=D\\cdot \\left(l-l_0\\right)', vars: ['F', 'D', 'l', 'l_0'], targets: ['D', 'l'], level: 5 },
];

const SYMBOL: Readonly<Record<string, string>> = { sigma: '\\sigma', omega: '\\omega' };
const show = (v: string) => SYMBOL[v] ?? v;

export const formulaGen: Spec = {
  id: eqGen('formulas'),
  title: 'Formeln umstellen',
  skills: [eqSkill('formulas')],
  modes: ['scratchpad', 'blitz', 'gap-fill', 'target-challenge'],
  difficulties: ALL,
  provokes: [eqBug('move-without-sign')],
  strategy: EQ_STRATEGY.formula('x', true),
  // Formelkatalog: alle Größen positiv → aus v² = … wird v = √…
  strategyFor: (domain: DomainSpec) => {
    const u = domain.variables.find((v) => v.role === 'unknown');
    return EQ_STRATEGY.formula(u?.name ?? 'x', u?.set === 'R+');
  },
  makeCore(rng, d, mode) {
    // Lückentext braucht ≥ 2 Schritte: Zielgröße unter der Wurzel, im Quadrat oder in einer Summe
    const pool = FORMULAS.filter((f) => (mode === 'gap-fill' ? f.level >= 4 : f.level === d));
    const f = rng.pick(pool);
    const target = rng.pick(mode === 'gap-fill' ? f.targets.filter((t) => !t.endsWith('_0')) : f.targets);
    return {
      start: P(f.latex),
      instruction: `Stelle die Formel nach ${show(target)} um (alle Größen positiv).`,
      targetForms: [{ id: 'isolated-variable', params: { variable: target } }],
      domain: { variables: f.vars.map((v) => ({ name: v, set: 'R+' as const, role: v === target ? ('unknown' as const) : ('parameter' as const) })) },
      targetShape: shape(`${show(target)}=\\ldots`),
    };
  },
};

/** „+3y“, „-y“ als zweiter Summand. */
const plusY = (n: number): string => (n === 1 ? '+y' : n === -1 ? '-y' : `${signed(n)}y`);

export const systemGen: Spec = {
  id: eqGen('system'),
  skills: [eqSkill('system')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('one-side-only')],
  strategy: EQ_STRATEGY.system,
  makeCore(rng, d) {
    for (;;) {
      const [x, y] = [nonZero(rng, -5, 5), nonZero(rng, -5, 5)];
      const r = d <= 3 ? 3 : 6;
      const [a1, b1, a2, b2] = [nonZero(rng, -r, r), d <= 1 ? 1 : nonZero(rng, -r, r), nonZero(rng, -r, r), d <= 1 ? -1 : nonZero(rng, -r, r)];
      if (a1 * b2 - a2 * b1 === 0) continue;
      const units = [a1, b1, a2, b2].filter((v) => Math.abs(v) === 1).length;
      // Stufe 2: eine Vorzahl ist 1, ein Schritt genügt. Stufe 3 und 4: beide Zeilen müssen malgenommen werden
      if (d === 2 && units === 0) continue;
      if (d >= 3 && (units > 0 || a1 % a2 === 0 || a2 % a1 === 0 || b1 % b2 === 0 || b2 % b1 === 0)) continue;
      const eqn = (a: number, b: number) => `${coef(a)}${b === 1 ? '+y' : b === -1 ? '-y' : `${signed(b)}y`}=${a * x + b * y}`;
      return {
        start: P(`${eqn(a1, b1)}\\land ${eqn(a2, b2)}`),
        instruction: 'Löse das Gleichungssystem (jede Zeile ist das ganze System).',
        targetForms: ISOLATED,
        domain: XY,
      };
    }
  },
  asks: {
    5: again((rng) => {
      const [x, y] = [nonZero(rng, -4, 4), nonZero(rng, -4, 4)];
      const [p, q, r, t] = [nonZero(rng, -4, 4), nonZero(rng, -4, 4), nonZero(rng, 2, 5), nonZero(rng, -5, 5)];
      if (rng.chance(0.35)) {
        // Zeilen sind Vielfache: keine eindeutige Lösung
        const k = rng.int(2, 4);
        const [a, b] = [rng.int(1, 5), nonZero(rng, -5, 5)];
        const c = rng.int(1, 9);
        return askCore({
          instruction: `Für welche Zahl ${tx('a')} hat das System keine Lösung? ${tx(`${coef(a)}${plusY(b)}=${c}`)} und ${tx(`a\\cdot x${plusY(k * b)}=${k * c + rng.pick([-2, 1, 3])}`)}`,
          find: [{ name: 'a', value: k * a, wrong: [[a, `Die y-Vorzahlen unterscheiden sich um den Faktor ${k}. Das muss auch für x gelten.`], [-k * a, 'Das Vorzeichen: Die Geraden sollen parallel liegen.']] }],
          hints: ['Keine Lösung heißt: Die beiden Geraden sind parallel.', `Die zweite Zeile muss links genau das ${k}-Fache der ersten sein.`],
          solution: `Links gilt ${tx(`${k}\\cdot \\left(${coef(a)}${plusY(b)}\\right)=${coef(k * a)}${plusY(k * b)}`)}. Für ${tx(`a=${k * a}`)} liegen die Geraden parallel.`,
        });
      }
      const first = `a\\cdot x${plusY(q)}=${p * x + q * y}`;
      const second = `${coef(r)}+b\\cdot y=${r * x + t * y}`;
      return askCore({
        instruction: `Das System ${tx(first)} und ${tx(second)} hat die Lösung ${tx(`x=${x}`)}, ${tx(`y=${y}`)}. Wie groß sind ${tx('a')} und ${tx('b')}?`,
        find: [
          { name: 'a', value: p, wrong: [[p * x, `Das ist a · x. Teile noch durch ${x}.`]] },
          { name: 'b', value: t, wrong: [[t * y, `Das ist b · y. Teile noch durch ${y}.`]] },
        ],
        check: `\\left(a\\cdot ${par(x)}${signed(q)}\\cdot ${par(y)}-${par(p * x + q * y)}\\right)^2+\\left(${r}\\cdot ${par(x)}+b\\cdot ${par(y)}-${par(r * x + t * y)}\\right)^2=0`,
        hints: ['Setz die Lösung in beide Zeilen ein.', `Erste Zeile: ${tx(`a\\cdot ${par(x)}${signed(q * y)}=${p * x + q * y}`)}. Zweite Zeile: ${tx(`${r * x}+b\\cdot ${par(y)}=${r * x + t * y}`)}.`],
        solution: `${tx(`a\\cdot ${par(x)}=${p * x}`)} gibt ${tx(`a=${p}`)}, und ${tx(`b\\cdot ${par(y)}=${t * y}`)} gibt ${tx(`b=${t}`)}.`,
      });
    }),
  },
};

export const ineqLinearGen: Spec = {
  id: eqGen('ineq-linear'),
  skills: [eqSkill('ineq-linear')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('ineq-no-flip')],
  strategy: EQ_STRATEGY.inequality,
  makeCore(rng, d) {
    for (;;) {
      const g = nonZero(rng, -8, 8);
      const a = nonZero(rng, 2, 5) * (d <= 1 ? 1 : -1);
      const [b, c] = [nonZero(rng, -10, 10), d >= 3 ? nonZero(rng, -4, 4) : 0];
      const total = a + c;
      const op = ineqOp(rng);
      const base = { instruction: 'Löse die Ungleichung und gib die Lösungsmenge an.', targetForms: ISOLATED, domain: X, askSolutionSet: true };
      if (d >= 4) {
        // Stufe 4: eine Klammer mit Minus davor
        const [k, m] = [rng.int(2, 5), nonZero(rng, -5, 5)];
        if (k + c === 0) continue;
        return { ...base, start: P(`${b}-${k}\\left(x${signed(m)}\\right)${op}${coef(c)}${plus(b - k * (g + m) - c * g)}`) };
      }
      if (total === 0 || (d === 3 && total > 0)) continue;
      const rest = total * g + b - c * g;
      return { ...base, start: P(`${coef(total)}${signed(b)}${op}${c === 0 ? rest : `${coef(c)}${plus(rest)}`}`) };
    }
  },
  asks: {
    5: again((rng) => {
      const [g, k, a] = [nonZero(rng, -7, 7), nonZero(rng, -5, 5), nonZero(rng, -9, 9)];
      if (Math.abs(k) === 1) return null;
      const less = rng.chance(0.5);
      const flips = k < 0;
      const r = k * g + a;
      return askCore({
        instruction: `Die Ungleichung ${tx(`${coef(k)}+a${less ? '<' : '>'}${r}`)} hat die Lösung ${tx(`x${less !== flips ? '<' : '>'}${g}`)}. Wie groß ist ${tx('a')}?`,
        find: [{ name: 'a', value: a, wrong: [[r + k * g, 'Beim Umstellen ist ein Vorzeichen verrutscht.', eqBug('move-without-sign')], [r, 'Der Anteil von x fehlt noch.']] }],
        check: `${k}\\cdot ${par(g)}+a=${r}`,
        hints: ['An der Grenze sind beide Seiten genau gleich.', `Setz die Grenze ${g} ein: ${tx(`${k * g}+a=${r}`)}.`],
        solution: `${tx(`a=${r}-${par(k * g)}=${a}`)}. ${flips ? 'Beim Teilen durch die negative Zahl hat sich das Zeichen gedreht.' : 'Die Vorzahl ist positiv, das Zeichen bleibt.'}`,
      });
    }),
  },
};
