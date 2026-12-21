/** Quadratische Gleichungen und Fallstricke – rückwärts aus den Nullstellen gebaut. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { bugPatternId } from '@core/ids';
import { eqBug, eqGen, eqSkill } from '../ids';
import { EQ_STRATEGY } from '../rules';
import { frLaw } from '@modules/fractions-terms/ids';

/** pq-/abc-Formel erkennbar an Wurzelzeilen (x = −p/2 + √… ∨ x = −p/2 − √…). */
const usedFormula = (lines: readonly string[]): boolean => lines.some((l) => l.includes('\\pm') || l.includes('\\sqrt'));
import { ALL, coef, ineqOp, ISOLATED, nonZero, shape, signed, X, type Spec } from './common';

const P = parseLatex;
const core = (s: string) => bugPatternId('core', s);

/** x² + p x + q als LaTeX aus Koeffizienten */
function quad(a: number, b: number, c: number): string {
  const head = a === 1 ? 'x^2' : a === -1 ? '-x^2' : `${a}x^2`;
  const mid = b === 0 ? '' : b === 1 ? '+x' : b === -1 ? '-x' : `${signed(b)}x`;
  return `${head}${mid}${c === 0 ? '' : signed(c)}`;
}

const distinct = (rng: Parameters<Spec['makeCore']>[0], lo: number, hi: number): [number, number] => {
  for (;;) {
    const r = rng.int(lo, hi);
    const s = rng.int(lo, hi);
    if (r !== s) return [Math.min(r, s), Math.max(r, s)];
  }
};

export const pureGen: Spec = {
  id: eqGen('pure'),
  skills: [eqSkill('pure-quadratic')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('sqrt-one-root'), eqBug('divide-by-variable'), eqBug('zero-product-nonzero')],
  strategy: EQ_STRATEGY.pure,
  makeCore(rng, d, mode) {
    const kind = mode === 'bug-hunt' ? rng.pick([1, 2]) : rng.int(0, Math.min(3, d));
    let latex: string;
    if (kind === 0) {
      const k = rng.int(2, 9);
      latex = `x^2=${k * k}`;
    } else if (kind === 1) {
      const k = rng.int(1, 6);
      const a = rng.int(2, 4);
      latex = `${a}x^2-${a * k * k}=0`;
    } else if (kind === 2) {
      const b = nonZero(rng, -8, 8);
      latex = d >= 3 ? `${rng.int(2, 3)}x^2=${coef(b * 2)}` : `x^2=${coef(b)}`;
    } else {
      const [r, s] = distinct(rng, -6, 6);
      latex = `${quad(1, -(r + s), r * s)}=0`;
      if (r + s === 0 || r * s === 0) return pureGen.makeCore(rng, d, mode);
    }
    return { start: P(latex), instruction: 'Löse ohne Formel – alle Lösungen.', targetForms: ISOLATED, domain: X, askSolutionSet: true };
  },
};

export const completeSquareGen: Spec = {
  id: eqGen('complete-square'),
  skills: [eqSkill('complete-square')],
  modes: ['scratchpad', 'blitz', 'gap-fill', 'target-challenge'],
  difficulties: ALL,
  provokes: [core('binomial-missing-cross-term'), eqBug('sqrt-one-root')],
  strategy: EQ_STRATEGY.completeSquare,
  makeCore(rng, d) {
    const h = nonZero(rng, -5, 5);
    const k = rng.int(1, d >= 3 ? 6 : 4);
    const a = d >= 4 ? rng.int(2, 3) : 1;
    const latex = `${quad(a, a * 2 * h, a * (h * h - k * k))}=0`;
    return {
      start: P(latex),
      instruction: 'Löse durch quadratische Ergänzung.',
      targetForms: ISOLATED,
      domain: X,
      targetShape: shape('\\left(x+d\\right)^2=e'),
      askSolutionSet: true,
    };
  },
};

export const pqGen: Spec = {
  id: eqGen('pq'),
  skills: [eqSkill('pq')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('pq-not-normalized'), eqBug('pq-sign')],
  strategy: EQ_STRATEGY.pq,
  shortcut: { rules: EQ_STRATEGY.pure, lawId: frLaw('vieta'), label: 'Vieta statt pq-Formel', longWay: usedFormula },
  makeCore(rng, d, mode) {
    if (d === 4) {
      // irrationale Lösungen m ± √D
      const m = nonZero(rng, -5, 5);
      const D = rng.pick([2, 3, 5, 6, 7, 8, 12]);
      const k = mode === 'gap-fill' ? nonZero(rng, -9, 9) : 0;
      return { start: P(`${quad(1, -2 * m, m * m - D + k)}=${k}`), instruction: 'Löse mit der pq-Formel (exakt, mit Wurzel).', targetForms: ISOLATED, domain: X, askSolutionSet: true };
    }
    const [r, s] = distinct(rng, -7, 7);
    const a = d >= 3 ? rng.pick([2, 3, -1, -2]) : 1;
    let latex = `${quad(a, -a * (r + s), a * r * s)}=0`;
    if (d === 5 || (mode === 'gap-fill' && d < 3)) {
      const k = nonZero(rng, -9, 9);
      latex = `${quad(a, -a * (r + s), a * r * s + k)}=${k}`;
    }
    return { start: P(latex), instruction: 'Löse mit der pq-Formel.', targetForms: ISOLATED, domain: X, askSolutionSet: true };
  },
};

export const substitutionGen: Spec = {
  id: eqGen('substitution'),
  skills: [eqSkill('substitution')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('sqrt-one-root')],
  strategy: EQ_STRATEGY.substitution,
  makeCore(rng, d) {
    const pos = [1, 4, 9, 16];
    const z1 = rng.pick(pos);
    let z2 = d >= 3 && rng.chance(0.5) ? -rng.pick(pos) : rng.pick(pos);
    if (z2 === z1) z2 = z1 === 1 ? 4 : 1;
    return {
      start: P(`x^4${signed(-(z1 + z2))}x^2${signed(z1 * z2)}=0`.replace('+0x^2', '').replace('-0x^2', '')),
      instruction: 'Löse mit der Substitution z = x².',
      targetForms: ISOLATED,
      domain: X,
      askSolutionSet: true,
    };
  },
};

export const rationalGen: Spec = {
  id: eqGen('rational'),
  skills: [eqSkill('rational')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [core('domain-ignored'), core('extraneous-kept')],
  strategy: EQ_STRATEGY.rational,
  makeCore(rng, d) {
    if (d >= 3 && rng.chance(0.6)) {
      // Scheinlösung: x²/(x−p) = p²/(x−p) → x = −p (x = p liegt nicht in D)
      const p = nonZero(rng, -6, 6);
      return {
        start: P(`\\frac{x^2}{x${signed(-p)}}=\\frac{${p * p}}{x${signed(-p)}}`),
        instruction: 'Bestimme zuerst D, dann die Lösungsmenge.',
        targetForms: ISOLATED,
        domain: X,
        requireDomain: true,
        askSolutionSet: true,
      };
    }
    for (;;) {
      // a/(x−p) = b/(x−q)  ⇒  x = (a q − b p)/(a − b)
      const p = rng.int(-5, 5);
      const q = rng.int(-5, 5);
      const a = nonZero(rng, 1, 6);
      const b = nonZero(rng, 1, 6);
      if (p === q || a === b) continue;
      const num = a * q - b * p;
      if (num % (a - b) !== 0) continue;
      const x = num / (a - b);
      if (x === p || x === q) continue;
      const den = (r: number) => (r === 0 ? 'x' : `x${signed(-r)}`);
      return {
        start: P(`\\frac{${a}}{${den(p)}}=\\frac{${b}}{${den(q)}}`),
        instruction: d >= 2 ? 'Bestimme zuerst D, dann die Lösungsmenge.' : 'Multipliziere mit dem Hauptnenner und löse.',
        targetForms: ISOLATED,
        domain: X,
        requireDomain: d >= 2,
        askSolutionSet: true,
      };
    }
  },
};

export const radicalGen: Spec = {
  id: eqGen('radical'),
  skills: [eqSkill('radical')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('square-termwise'), core('extraneous-kept')],
  strategy: EQ_STRATEGY.radical,
  makeCore(rng, d) {
    for (;;) {
      const c = rng.int(-4, 3);
      const r1 = rng.int(Math.max(-c, -6), 8); // gültig: r1 + c ≥ 0
      const r2 = d >= 2 ? rng.int(-9, -c - 1) : rng.int(-c, 8); // ab Stufe 2 Scheinlösung (r2 + c < 0)
      if (r1 === r2) continue;
      const a = 2 * c + r1 + r2;
      const b = c * c - r1 * r2;
      if (a === 0 || Math.abs(a) > 12 || Math.abs(b) > 60) continue;
      const rad = `${coef(a)}${b === 0 ? '' : signed(b)}`;
      const right = `x${c === 0 ? '' : signed(c)}`;
      const k = d >= 4 ? nonZero(rng, 1, 5) : 0;
      const latex = k ? `\\sqrt{${rad}}+${k}=${right}+${k}` : `\\sqrt{${rad}}=${right}`;
      return { start: P(latex), instruction: 'Isolieren, quadrieren, Probe – gib die Lösungsmenge an.', targetForms: ISOLATED, domain: X, requireDomain: d >= 2, askSolutionSet: true };
    }
  },
};

export const absoluteGen: Spec = {
  id: eqGen('absolute'),
  skills: [eqSkill('absolute')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('abs-one-case')],
  strategy: EQ_STRATEGY.absolute,
  makeCore(rng, d) {
    const a = rng.int(-6, 6);
    const r = rng.int(1, 8);
    const k = d >= 3 ? rng.pick([2, 3]) : 1;
    const m = k * a;
    const inner = `${coef(k)}${m === 0 ? '' : signed(-m)}`;
    return { start: P(`\\left|${inner}\\right|=${k * r}`), instruction: 'Löse – denke an beide Fälle.', targetForms: ISOLATED, domain: X, askSolutionSet: true };
  },
};

export const ineqQuadGen: Spec = {
  id: eqGen('ineq-quadratic'),
  skills: [eqSkill('ineq-quadratic')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('ineq-square-root')],
  strategy: EQ_STRATEGY.quadIneq,
  makeCore(rng, d) {
    const [r, s] = distinct(rng, -6, 6);
    const op = ineqOp(rng);
    const latex = d >= 3 ? `${quad(1, -(r + s), 0)}${op}${-r * s}` : `${quad(1, -(r + s), r * s)}${op}0`;
    if (d >= 3 && r * s === 0) return ineqQuadGen.makeCore(rng, d, 'scratchpad');
    return { start: P(latex), instruction: 'Löse die Ungleichung und gib die Lösungsmenge an.', targetForms: ISOLATED, domain: X, askSolutionSet: true };
  },
};

export const ineqAbsGen: Spec = {
  id: eqGen('ineq-absolute'),
  skills: [eqSkill('ineq-absolute')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('abs-one-case')],
  strategy: EQ_STRATEGY.absIneq,
  makeCore(rng, d) {
    const a = rng.int(-6, 6);
    const r = rng.int(1, 6);
    const k = d >= 4 ? 2 : 1;
    const op = d >= 2 ? ineqOp(rng) : rng.pick(['<', '\\le '] as const);
    const inner = `${coef(k)}${a === 0 ? '' : signed(-k * a)}`;
    return { start: P(`\\left|${inner}\\right|${op}${k * r}`), instruction: 'Löse als Abstand und gib die Lösungsmenge als Intervall an.', targetForms: ISOLATED, domain: X, askSolutionSet: true };
  },
};
