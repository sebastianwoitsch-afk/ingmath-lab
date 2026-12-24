/** Weitere Fehlermuster zu Gleichungen (Nebelwesen, p15). */
import { mutateEverywhere } from '@core/cas/bugs/helpers';
import type { BugPattern } from '@core/cas/types';
import { add, equals, isOp, neg, num, numR, or, sym } from '@core/math/ast';
import { tidy } from '@core/math/normalize';
import { termsOf } from '@core/math/polynomial';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode } from '@core/math/types';
import { eqBug, eqSkill } from '../ids';
import { rel, surd } from '../rules/atoms';
import { multipliedWithoutCases } from '../rules/rational-ineq';
import { degree, isRel, soleVar, toPoly } from '../rules/poly';

type Rel = Extract<ExprNode, { kind: 'op' }>;

export const pqSignOfQ: BugPattern = {
  id: eqBug('pq-sign-of-q'),
  title: 'pq-Formel: Vorzeichen von q vergessen',
  category: 'equation-solving',
  misconception: 'Unter der Wurzel steht (p/2)² − q. Ist q schon negativ, wird aus Minus Minus ein Plus: Bei x² + 4x − 5 = 0 steht dort 4 + 5 = 9.',
  wrongLaw: asLatex('x^2+4x-5=0\\iff x=-2\\pm\\sqrt{4-5}'),
  correctLaw: asLatex('x^2+4x-5=0\\iff x=-2\\pm\\sqrt{4+5}'),
  applicableTo: ['equation'],
  remediationSkills: [eqSkill('pq')],
  mutate: (ast) =>
    mutateEverywhere(ast, eqBug('pq-sign-of-q'), (n) => {
      if (!isRel(n) || !isOp(n, 'Equal') || !Q.isZero((toPoly(n.args[1]!, soleVar(n) ?? 'x') ?? [Q.ONE])[0] ?? Q.ZERO)) return [];
      const v = soleVar(n);
      const p = v ? toPoly(n.args[0]!, v) : undefined;
      if (!v || !p || degree(p) !== 2 || !Q.eq(p[2]!, Q.ONE) || Q.isZero(p[0] ?? Q.ZERO)) return [];
      const half = Q.div(p[1] ?? Q.ZERO, Q.rat(2))!;
      const D = Q.add(Q.mul(half, half), p[0]!);
      const center = Q.isZero(half) ? [] : [numR(Q.neg(half))];
      const root = D.num < 0 ? { kind: 'op' as const, op: 'Sqrt' as const, args: [numR(D)] } : surd(D);
      return [{ buggy: or(rel('Equal', sym(v), tidy(add(...center, neg(root)))), rel('Equal', sym(v), tidy(add(...center, root)))) }];
    }),
};

export const denominatorSkipsTerm: BugPattern = {
  id: eqBug('denominator-skips-term'),
  title: 'Summand ohne Bruch nicht mit multipliziert',
  category: 'equation-solving',
  misconception: 'Mal Hauptnenner heißt: Jeder Summand auf beiden Seiten wird multipliziert, auch einer ohne Bruch. Aus der 2 wird also 2 · Hauptnenner.',
  wrongLaw: asLatex('\\frac{x}{3}+2=5\\iff x+2=15'),
  correctLaw: asLatex('\\frac{x}{3}+2=5\\iff x+6=15'),
  applicableTo: ['equation'],
  remediationSkills: [eqSkill('fractions')],
  mutate: (ast) =>
    mutateEverywhere(ast, eqBug('denominator-skips-term'), (n) => {
      if (!isRel(n) || !isOp(n, 'Equal')) return [];
      const sides = (n as Rel).args.map((s) => termsOf(s));
      const dens = sides.flat().flatMap((t) => (isOp(t, 'Divide') ? [t.args[1]!] : isOp(t, 'Negate') && isOp(t.args[0]!, 'Divide') ? [t.args[0].args[1]!] : []));
      if (!dens.length || dens.some((d) => !equals(d, dens[0]!))) return [];
      const plain = (t: ExprNode) => !isOp(t, 'Divide') && !(isOp(t, 'Negate') && isOp(t.args[0]!, 'Divide'));
      if (!sides.flat().some((t) => plain(t) && !equals(t, num(0)))) return [];
      const numer = (t: ExprNode): ExprNode => (isOp(t, 'Divide') ? t.args[0]! : isOp(t, 'Negate') && isOp(t.args[0]!, 'Divide') ? neg(t.args[0].args[0]!) : t);
      const times = (t: ExprNode): ExprNode => ({ kind: 'op', op: 'Multiply', args: [t, dens[0]!] });
      const join = (ts: ExprNode[]) => (ts.length === 1 ? ts[0]! : add(...ts));
      const out: { buggy: ExprNode }[] = [];
      // Alle Summanden ohne Bruch vergessen – oder nur die einer Seite
      for (const skip of [[true, true], [true, false], [false, true]] as const) {
        if (!sides.some((ts, i) => skip[i] && ts.some((t) => plain(t) && !equals(t, num(0))))) continue;
        const [l, r] = sides.map((ts, i) => join(ts.map((t) => (plain(t) ? (skip[i] ? t : times(t)) : numer(t))))) as [ExprNode, ExprNode];
        out.push({ buggy: rel('Equal', tidy(l), tidy(r)) });
      }
      return out;
    }),
};

/** Entsteht in der Newton-Tabelle (falscher Zellenwert) und in den Jagdaufgaben. */
export const newtonSign: BugPattern = {
  id: eqBug('newton-sign'),
  title: 'Newton-Verfahren: Formel verdreht',
  category: 'equation-solving',
  misconception: 'Newton läuft entlang der Tangente zur x-Achse: x₁ = x₀ − f(x₀) : f′(x₀). Mit Plus läufst du von der Nullstelle weg, und die Ableitung gehört unter den Bruchstrich.',
  wrongLaw: asLatex("x_1=x_0+\\frac{f(x_0)}{f'(x_0)}"),
  correctLaw: asLatex("x_1=x_0-\\frac{f(x_0)}{f'(x_0)}"),
  applicableTo: ['equation'],
  remediationSkills: [eqSkill('newton')],
  mutate: () => [],
};

export const ineqRationalNoCases: BugPattern = {
  id: eqBug('ineq-rational-no-cases'),
  title: 'Mit dem Nenner malgenommen, ohne sein Vorzeichen zu prüfen',
  category: 'equation-solving',
  misconception: 'Der Nenner kann negativ sein, dann dreht sich das Zeichen. Bring lieber alles auf eine Seite und prüfe die Vorzeichen, oder sieh dir beide Fälle einzeln an.',
  wrongLaw: asLatex('\\frac{1}{x}<2\\iff 1<2x'),
  correctLaw: asLatex('\\frac{1}{x}<2\\iff x<0\\lor x>\\frac{1}{2}'),
  applicableTo: ['inequality'],
  remediationSkills: [eqSkill('ineq-rational')],
  mutate: (ast) =>
    mutateEverywhere(ast, eqBug('ineq-rational-no-cases'), (n) => {
      const v = isRel(n) ? soleVar(n) : undefined;
      return v ? multipliedWithoutCases(n as Rel, v).map((buggy) => ({ buggy })) : [];
    }),
};

export const EQ_EXTRA_PATTERNS: readonly BugPattern[] = [pqSignOfQ, denominatorSkipsTerm, newtonSign, ineqRationalNoCases];
