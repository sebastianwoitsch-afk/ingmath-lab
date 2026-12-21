/** Lineare Gleichungen, Brüche, Formeln, Gleichungssysteme, lineare Ungleichungen – alle rückwärts aus der Lösung gebaut. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import type { DomainSpec } from '@core/math/types';
import { eqBug, eqGen, eqSkill } from '../ids';
import { EQ_STRATEGY } from '../rules';
import { ALL, coef, ineqOp, ISOLATED, nonZero, shape, signed, X, XY, type Spec } from './common';

const P = parseLatex;

export const linearGen: Spec = {
  id: eqGen('linear'),
  skills: [eqSkill('linear')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill', 'target-challenge'],
  difficulties: ALL,
  provokes: [eqBug('one-side-only'), eqBug('move-without-sign'), eqBug('divide-coefficient-wrong')],
  strategy: EQ_STRATEGY.linear,
  makeCore(rng, d) {
    const x = nonZero(rng, -9, 9);
    let a = nonZero(rng, 2, 6);
    let c = d >= 2 ? nonZero(rng, -5, 5) : 0;
    while (a === c) c = nonZero(rng, -5, 5);
    const b = nonZero(rng, -12, 12);
    let left: string;
    let leftValue: number;
    let leftX: number;
    if (d >= 3) {
      const k = nonZero(rng, 2, 4) * (d >= 4 && rng.chance(0.5) ? -1 : 1);
      const m = nonZero(rng, -6, 6);
      left = `${k}\\left(x${signed(m)}\\right)${signed(b)}`;
      leftX = k;
      leftValue = k * (x + m) + b;
      if (leftX === c) c += 1;
    } else {
      left = `${coef(a)}${signed(b)}`;
      leftX = a;
      leftValue = a * x + b;
    }
    a = leftX;
    const dd = leftValue - c * x;
    const right = c === 0 ? String(leftValue) : `${coef(c)}${dd === 0 ? '' : signed(dd)}`;
    return {
      start: P(`${left}=${right}`),
      instruction: 'Löse nach x auf.',
      targetForms: ISOLATED,
      domain: X,
      targetShape: shape('x=\\ldots'),
      askSolutionSet: d >= 2,
    };
  },
};

export const fractionEqGen: Spec = {
  id: eqGen('fractions'),
  skills: [eqSkill('fractions')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('one-side-only')],
  strategy: EQ_STRATEGY.linear,
  makeCore(rng, d) {
    const x = nonZero(rng, -6, 6) * 6; // durch 2, 3, 6 teilbar → ganze Zwischenwerte
    const [a, q] = rng.pick([
      [2, 3],
      [3, 2],
      [4, 3],
      [2, 5],
      [3, 4],
      [6, 4],
    ] as const);
    const p = nonZero(rng, -5, 5);
    if (d <= 2) {
      // x/a + p/q = R
      const num = x * q + a * p;
      const den = a * q;
      return {
        start: P(`\\frac{x}{${a}}${p < 0 ? '-' : '+'}\\frac{${Math.abs(p)}}{${q}}=\\frac{${num}}{${den}}`),
        instruction: 'Löse nach x auf.',
        targetForms: ISOLATED,
        domain: X,
        askSolutionSet: true,
      };
    }
    // (x + m)/a − x/q = R
    const m = nonZero(rng, -6, 6);
    const num = (x + m) * q - x * a;
    const den = a * q;
    return {
      start: P(`\\frac{x${signed(m)}}{${a}}-\\frac{x}{${q}}=\\frac{${num}}{${den}}`),
      instruction: 'Multipliziere mit dem Hauptnenner und löse nach x auf.',
      targetForms: ISOLATED,
      domain: X,
      askSolutionSet: true,
    };
  },
};

/** Formelkatalog: Ingenieurformeln mit möglichen Zielgrößen, nach Schwierigkeit sortiert. */
const FORMULAS: readonly { latex: string; vars: readonly string[]; targets: readonly string[]; level: number }[] = [
  { latex: 'U=R\\cdot I', vars: ['U', 'R', 'I'], targets: ['R', 'I'], level: 1 },
  { latex: 'M=F\\cdot l', vars: ['M', 'F', 'l'], targets: ['F', 'l'], level: 1 },
  { latex: '\\sigma=\\frac{F}{A}', vars: ['sigma', 'F', 'A'], targets: ['F', 'A'], level: 2 },
  { latex: 'v=\\frac{s}{t}', vars: ['v', 's', 't'], targets: ['s', 't'], level: 2 },
  { latex: 'F_1\\cdot l_1=F_2\\cdot l_2', vars: ['F_1', 'l_1', 'F_2', 'l_2'], targets: ['F_1', 'l_1', 'F_2', 'l_2'], level: 3 },
  { latex: 'p\\cdot V=n\\cdot R\\cdot T', vars: ['p', 'V', 'n', 'R', 'T'], targets: ['V', 'T', 'n'], level: 3 },
  { latex: '\\omega=\\sqrt{\\frac{c}{m}}', vars: ['omega', 'c', 'm'], targets: ['c', 'm'], level: 4 },
  { latex: 'E=\\frac{m\\cdot v^2}{2}', vars: ['E', 'm', 'v'], targets: ['m', 'v'], level: 4 },
  { latex: 's=v\\cdot t+s_0', vars: ['s', 'v', 't', 's_0'], targets: ['v', 't', 's_0'], level: 5 },
];

const SYMBOL: Readonly<Record<string, string>> = { sigma: '\\sigma', omega: '\\omega' };
const show = (v: string) => SYMBOL[v] ?? v;

export const formulaGen: Spec = {
  id: eqGen('formulas'),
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
    const pool = mode === 'gap-fill' ? FORMULAS.filter((f) => f.level >= 4) : FORMULAS.filter((f) => f.level <= d && f.level >= Math.max(1, d - 2));
    const f = rng.pick(pool);
    const target = rng.pick(mode === 'gap-fill' ? f.targets.filter((t) => t !== 's_0') : f.targets);
    return {
      start: P(f.latex),
      instruction: `Stelle die Formel nach ${show(target)} um (alle Größen positiv).`,
      targetForms: [{ id: 'isolated-variable', params: { variable: target } }],
      domain: { variables: f.vars.map((v) => ({ name: v, set: 'R+' as const, role: v === target ? ('unknown' as const) : ('parameter' as const) })) },
      targetShape: shape(`${show(target)}=\\ldots`),
    };
  },
};

export const systemGen: Spec = {
  id: eqGen('system'),
  skills: [eqSkill('system')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('one-side-only')],
  strategy: EQ_STRATEGY.system,
  makeCore(rng, d) {
    for (;;) {
      const x = nonZero(rng, -5, 5);
      const y = nonZero(rng, -5, 5);
      const r = d <= 2 ? 3 : 5;
      const [a1, b1, a2, b2] = [nonZero(rng, -r, r), d <= 1 ? 1 : nonZero(rng, -r, r), nonZero(rng, -r, r), d <= 1 ? -1 : nonZero(rng, -r, r)];
      if (a1 * b2 - a2 * b1 === 0) continue;
      const c1 = a1 * x + b1 * y;
      const c2 = a2 * x + b2 * y;
      const eqn = (a: number, b: number, c: number) => `${coef(a)}${b === 1 ? '+y' : b === -1 ? '-y' : `${signed(b)}y`}=${c}`;
      return {
        start: P(`${eqn(a1, b1, c1)}\\land ${eqn(a2, b2, c2)}`),
        instruction: 'Löse das Gleichungssystem (jede Zeile ist das ganze System).',
        targetForms: ISOLATED,
        domain: XY,
      };
    }
  },
};

export const ineqLinearGen: Spec = {
  id: eqGen('ineq-linear'),
  skills: [eqSkill('ineq-linear')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('ineq-no-flip')],
  strategy: EQ_STRATEGY.inequality,
  makeCore(rng, d, mode) {
    const g = nonZero(rng, -8, 8);
    const a = d <= 1 && mode !== 'bug-hunt' ? nonZero(rng, 2, 5) : -nonZero(rng, 2, 5);
    const b = nonZero(rng, -10, 10);
    const c = d >= 3 ? nonZero(rng, -4, 4) : 0;
    const left = `${coef(a + c)}${signed(b)}`;
    const rightVal = (a + c) * g + b - c * g;
    if (a + c === 0) return ineqLinearGen.makeCore(rng, d, mode);
    const right = c === 0 ? String(rightVal) : `${coef(c)}${rightVal === 0 ? '' : signed(rightVal)}`;
    return {
      start: P(`${left}${ineqOp(rng)}${right}`),
      instruction: 'Löse die Ungleichung und gib die Lösungsmenge an.',
      targetForms: ISOLATED,
      domain: X,
      askSolutionSet: true,
    };
  },
};
