/** Denkfehler aus Lieferung 2 „Gleichungen und Funktionen“ (p30). */
import { mutateEverywhere, type LocalMutation } from '@core/cas/bugs/helpers';
import type { BugPattern } from '@core/cas/types';
import { add, and, div, isNum, isOp, mul, neg, num, numR, op, or, sym, variables } from '@core/math/ast';
import { tidy } from '@core/math/normalize';
import { termsOf } from '@core/math/polynomial';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode, type LineKind, type Rational } from '@core/math/types';
import { eqBug, eqSkill } from '../ids';
import { rel, surd } from '../rules/atoms';
import { degree, FLIP, isRel, soleVar, toPoly } from '../rules/poly';

type Rel = Extract<ExprNode, { kind: 'op' }>;
const EQ: readonly LineKind[] = ['equation'];
const X = (r: ExprNode) => soleVar(r);

const pattern = (slug: string, title: string, skill: string, wrong: string, right: string, misconception: string, local: (n: ExprNode) => readonly LocalMutation[], applicableTo = EQ): BugPattern => ({
  id: eqBug(slug),
  title,
  category: 'equation-solving',
  misconception,
  wrongLaw: asLatex(wrong),
  correctLaw: asLatex(right),
  applicableTo,
  remediationSkills: [eqSkill(skill)],
  mutate: (ast) => mutateEverywhere(ast, eqBug(slug), local),
});

/** Gleichung in beide Leserichtungen: 6 = 2x wird wie 2x = 6 behandelt. */
const bothWays = (n: ExprNode, f: (l: ExprNode, r: ExprNode) => readonly ExprNode[]): LocalMutation[] => {
  if (!isRel(n) || !isOp(n, 'Equal')) return [];
  const [l, r] = n.args as [ExprNode, ExprNode];
  return [...f(l, r), ...f(r, l)].map((buggy) => ({ buggy: tidy(buggy) }));
};
const eq = (l: ExprNode, r: ExprNode): ExprNode => rel('Equal', l, r);
const isZero = (e: ExprNode) => isNum(e) && Q.isZero(e.value);
const poly = (e: ExprNode, v: string | undefined) => (v ? toPoly(e, v) : undefined);
const at = (p: readonly Rational[], i: number): Rational => p[i] ?? Q.ZERO;

/** Rationale Nullstellen von a·z² + b·z + c, aufsteigend. */
const rationalRoots = (a: Rational, b: Rational, c: Rational): [Rational, Rational] | undefined => {
  const D = Q.sub(Q.mul(b, b), Q.mul(Q.rat(4), Q.mul(a, c)));
  if (D.num <= 0) return undefined;
  const s = Q.nthRoot(D, 2);
  if (s.kind !== 'exact') return undefined;
  const two = Q.mul(Q.rat(2), a);
  const rs = [Q.div(Q.sub(Q.neg(b), s.value), two)!, Q.div(Q.add(Q.neg(b), s.value), two)!];
  return Q.toNumber(rs[0]!) < Q.toNumber(rs[1]!) ? [rs[0]!, rs[1]!] : [rs[1]!, rs[0]!];
};
/** Nullstellen als Terme, auch mit Wurzel, aufsteigend. */
const realRoots = (p: readonly Rational[]): [ExprNode, ExprNode] | undefined => {
  const a = at(p, 2);
  const h = Q.div(Q.neg(at(p, 1)), Q.mul(Q.rat(2), a))!;
  const D = Q.sub(Q.mul(h, h), Q.div(at(p, 0), a)!);
  if (D.num <= 0) return undefined;
  const mid = Q.isZero(h) ? [] : [numR(h)];
  const s = surd(D);
  return [tidy(add(...mid, neg(s))), tidy(add(...mid, s))];
};
/** Bereich außen oder innen, mit demselben Rand (dazu oder nicht) wie im Zeichen o. */
const region = (inside: boolean, o: string, v: string, lo: ExprNode, hi: ExprNode): ExprNode => {
  const closed = o.endsWith('Equal');
  const [le, ge] = closed ? ['LessEqual', 'GreaterEqual'] : ['Less', 'Greater'];
  return inside ? and(rel(ge!, sym(v), lo), rel(le!, sym(v), hi)) : or(rel(le!, sym(v), lo), rel(ge!, sym(v), hi));
};
const recip = (t: ExprNode): ExprNode | undefined => {
  if (isOp(t, 'Negate')) {
    const r = recip(t.args[0]!);
    return r && neg(r);
  }
  if (isNum(t)) return t.value.num === 0 ? undefined : numR(Q.div(Q.ONE, t.value)!);
  if (isOp(t, 'Divide')) return isNum(t.args[0]!) && Q.eq(t.args[0].value, Q.ONE) ? t.args[1]! : div(t.args[1]!, t.args[0]!);
  return undefined;
};

export const EQ_NAMED_PATTERNS: readonly BugPattern[] = [
  pattern('negative-divisor', 'Beim Teilen durch eine negative Zahl das Minus verloren', 'linear', '-3x=12\\iff x=4', '-3x=12\\iff x=-4',
    'Vor dem x steht −3, also teilst du durch −3 und nicht durch 3. Stell dir ein Thermometer vor, das jede Stunde um 3 Grad fällt. Wann stand es 12 Grad höher als jetzt? Vor 4 Stunden, also bei −4. Mach kurz die Probe: −3 · 4 ist −12, erst −3 · (−4) ergibt 12.', (n) =>
      bothWays(n, (l, r) => {
        const v = X(n);
        const [pl, pr] = [poly(l, v), poly(r, v)];
        if (!v || !pl || !pr || degree(pl) !== 1 || degree(pr) > 0 || !Q.isZero(at(pl, 0)) || at(pl, 1).num >= 0 || Q.isZero(at(pr, 0))) return [];
        return [eq(sym(v), numR(Q.neg(Q.div(at(pr, 0), at(pl, 1))!)))];
      })),
  pattern('reverse-operation', 'Dieselbe Rechnung statt der Umkehrung genommen', 'linear', '\\frac{x+1}{2}=3\\iff x+1=\\frac{3}{2}', '\\frac{x+1}{2}=3\\iff x+1=6',
    'Um etwas loszuwerden, machst du das Gegenteil. Teilst du eine Pizza zu zweit und jeder bekommt 3 Stücke, dann waren es 3 · 2 = 6 Stücke und nicht 3 : 2. Geteilt nimmst du mit Mal zurück, Mal mit Geteilt.', (n) =>
      bothWays(n, (l, r) => {
        if (isOp(l, 'Divide') && variables(l.args[0]!).size && !variables(l.args[1]!).size) return [eq(l.args[0]!, div(r, l.args[1]!))];
        if (isOp(l, 'Multiply')) {
          const k = l.args.filter((a) => isNum(a));
          const rest = l.args.filter((a) => !isNum(a));
          if (k.length === 1 && rest.length && variables(l).size && !isZero(r)) return [eq(rest.length === 1 ? rest[0]! : mul(...rest), mul(k[0]!, r))];
        }
        return [];
      })),
  pattern('termwise-reciprocal', 'Kehrwert von jedem Bruch einzeln genommen', 'rational', '\\frac{1}{x}=\\frac{1}{2}+\\frac{1}{3}\\iff x=2+3', '\\frac{1}{x}=\\frac{5}{6}\\iff x=\\frac{6}{5}',
    'Den Kehrwert darfst du nur von der ganzen Seite nehmen. Zwei Pumpen füllen ein Becken, die eine allein in 2 Stunden, die andere allein in 3 Stunden. Zusammen brauchen sie bestimmt nicht 2 + 3 = 5 Stunden, sondern weniger als 2. Fass die Seite erst zu einem Bruch zusammen und dreh ihn dann um.', (n) => {
      if (!isRel(n) || !isOp(n, 'Equal')) return [];
      const sides = n.args.map((s) => termsOf(s));
      if (!sides.some((ts) => ts.length > 1) || !sides.flat().some((t) => isOp(t, 'Divide') && variables(t.args[1]!).size)) return [];
      const inv = sides.map((ts) => ts.map(recip));
      if (inv.flat().some((t) => !t)) return [];
      const [l, r] = inv.map((ts) => (ts.length === 1 ? ts[0]! : add(...(ts as ExprNode[])))) as [ExprNode, ExprNode];
      return [{ buggy: eq(tidy(l), tidy(r)) }];
    }),
  pattern('coefficient-under-root', 'Beim Wurzelziehen die Zahl vor x² stehen gelassen', 'pure-quadratic', '4x^2=36\\iff 4x=6', '4x^2=36\\iff x^2=9',
    'Die Wurzel gilt für die ganze Seite, also auch für die 4. Vier gleiche quadratische Platten haben zusammen 36 dm². Eine Platte hat dann 9 dm² und 3 dm Kante. Teil also erst durch 4 und zieh dann die Wurzel.', (n) =>
      bothWays(n, (l, r) => {
        const v = X(n);
        const p = poly(l, v);
        if (!v || !p || !isNum(r) || r.value.num <= 0 || degree(p) !== 2 || !Q.isZero(at(p, 1)) || !Q.isZero(at(p, 0)) || at(p, 2).num <= 0 || Q.eq(at(p, 2), Q.ONE)) return [];
        const [ax, s] = [mul(numR(at(p, 2)), sym(v)), surd(r.value)];
        return [or(eq(ax, s), eq(ax, neg(s))), eq(ax, s)];
      })),
  pattern('back-substitution', 'Rückweg von z zu x vergessen', 'substitution', 'x^4-5x^2+4=0\\iff x=1\\lor x=4', 'x^4-5x^2+4=0\\iff x^2=1\\lor x^2=4',
    'z war nur ein Ersatzname für x². Es ist wie bei einem Mietwagen: Am Ende musst du ihn zurückbringen und wieder in dein eigenes Auto steigen. Aus z = 4 wird x² = 4, und das gibt x = 2 oder x = −2.', (n) => {
      if (isOp(n, 'Or')) {
        const back = n.args.map((a) => (isOp(a, 'Equal') && isOp(a.args[0]!, 'Power') && a.args[0].args[0]!.kind === 'sym' && isNum(a.args[0].args[1]!) && a.args[0].args[1].value.num === 2 && isNum(a.args[1]!) ? eq(a.args[0].args[0]!, a.args[1]) : undefined));
        return back.every((b) => b) ? [{ buggy: or(...(back as ExprNode[])) }] : [];
      }
      const v = isRel(n) && isOp(n, 'Equal') ? X(n) : undefined;
      const [pl, pr] = [poly((n as Rel).args?.[0] ?? num(0), v), poly((n as Rel).args?.[1] ?? num(0), v)];
      if (!v || !pl || !pr) return [];
      const p = [0, 1, 2, 3, 4].map((i) => Q.sub(at(pl, i), at(pr, i)));
      if (Math.max(degree(pl), degree(pr)) !== 4 || Q.isZero(p[4]!) || !Q.isZero(p[3]!) || !Q.isZero(p[1]!) || Q.isZero(p[2]!)) return [];
      const z = rationalRoots(p[4]!, p[2]!, p[0]!);
      return z ? [{ buggy: or(eq(sym(v), numR(z[0])), eq(sym(v), numR(z[1]))) }] : [];
    }),
  pattern('parabola-side', 'Innen und außen bei der Parabel verwechselt', 'ineq-quadratic', 'x^2-4x+3\\le 0\\iff x\\le 1\\lor x\\ge 3', 'x^2-4x+3\\le 0\\iff 1\\le x\\le 3',
    'Denk an ein durchhängendes Seil zwischen zwei Pfosten: Zwischen den Pfosten hängt es unter der Linie, links und rechts davon liegt die Kurve darüber. Eine nach oben offene Parabel ist also zwischen den Nullstellen negativ und außen positiv. Setz zur Kontrolle eine einfache Zahl aus der Mitte ein.', (n) => {
      if (!isRel(n) || isOp(n, 'Equal') || isOp(n, 'NotEqual')) return [];
      const v = X(n);
      const [pl, pr] = [poly((n as Rel).args[0]!, v), poly((n as Rel).args[1]!, v)];
      if (!v || !pl || !pr) return [];
      const p = [0, 1, 2].map((i) => Q.sub(at(pl, i), at(pr, i)));
      if (Math.max(degree(pl), degree(pr)) !== 2 || Q.isZero(p[2]!)) return [];
      const z = realRoots(p);
      const o = (n as Rel).op;
      const insideTrue = o.startsWith('Less') === p[2]!.num > 0;
      return z ? [{ buggy: region(!insideTrue, o, v, z[0], z[1]) }] : [];
    }, ['inequality']),
  pattern('distance-side', 'Innen und außen beim Abstand verwechselt', 'ineq-absolute', '|x-4|<3\\iff x<1\\lor x>7', '|x-4|<3\\iff 1<x<7',
    '|x − 4| ist der Abstand von der 4. „Kleiner als 3“ heißt: höchstens drei Schritte weg, also dicht dran, zwischen 1 und 7. „Größer als 3“ heißt: weiter weg, also außerhalb. Es ist wie bei einem Hund an der 3 Meter langen Leine: Er bleibt im Kreis und läuft nicht draußen herum.', (n) => {
      if (!isRel(n) || isOp(n, 'Equal') || isOp(n, 'NotEqual')) return [];
      let [l, r] = (n as Rel).args as [ExprNode, ExprNode];
      let o: string = (n as Rel).op;
      if (isOp(r, 'Abs')) [l, r, o] = [r, l, FLIP[o]!];
      const v = X(n);
      if (!v || !isOp(l, 'Abs') || !isNum(r) || r.value.num <= 0) return [];
      const p = poly(l.args[0]!, v);
      if (!p || degree(p) !== 1) return [];
      const ends = [Q.neg(r.value), r.value].map((c) => Q.div(Q.sub(c, at(p, 0)), at(p, 1))!).sort((a, b) => Q.toNumber(a) - Q.toNumber(b));
      return [{ buggy: region(!o.startsWith('Less'), o, v, numR(ends[0]!), numR(ends[1]!)) }];
    }, ['inequality']),
  pattern('and-for-or', '„und“ statt „oder“ zwischen zwei Lösungen', 'pure-quadratic', 'x=2\\land x=3', 'x=2\\lor x=3',
    '„x = 2 und x = 3“ heißt: Dieselbe Zahl ist gleichzeitig 2 und 3. Das geht nicht. Ein Schrank mit zwei passenden Schlüsseln geht mit dem einen oder mit dem anderen auf, du steckst nie beide zugleich hinein. Zwei Lösungen verbindest du deshalb mit „oder“ (∨).', (n) => {
      const found = solutionsOf(n);
      if (!found) return [];
      const [a, b] = found;
      return [[a, b], [b, a]].map((xs) => ({ buggy: and(...(xs as ExprNode[])), correct: or(a, b), exact: true }));
    }, ['equation', 'inequality']),
  pattern('no-solution-denied', 'Eine Lösung angegeben, wo es keine gibt', 'pure-quadratic', '|x|=-3\\iff x=3\\lor x=-3', '|x|=-3\\iff L=\\emptyset',
    'Manche Terme können bestimmte Werte nie annehmen. Ein Betrag ist ein Abstand, und kein Weg ist −3 Meter lang. Ein Quadrat ist nie negativ, denn auch Minus mal Minus gibt Plus. Und eˣ wird zwar beliebig klein, aber nie 0. „Keine Lösung“ ist dann die richtige Antwort: L = { }.', (n) =>
      bothWays(n, (l, r) => {
        const v = X(n);
        if (!v || !isNum(r)) return [];
        const c = r.value;
        const minus = numR(Q.neg(c));
        const each = (u: ExprNode, s: ExprNode): ExprNode[] => [or(eq(u, s), eq(u, neg(s))), eq(u, s), eq(u, neg(s))];
        if (c.num < 0 && isOp(l, 'Abs')) return each(l.args[0]!, minus);
        if (c.num < 0 && isOp(l, 'Power') && isNum(l.args[1]!) && l.args[1].value.num % 2 === 0 && l.args[1].value.den === 1 && l.args[1].value.num === 2) return each(l.args[0]!, surd(Q.neg(c)));
        const p = poly(l, v);
        if (p && degree(p) === 2 && Q.isZero(at(p, 1))) {
          const q = Q.div(Q.sub(c, at(p, 0)), at(p, 2))!;
          return q.num < 0 ? each(sym(v), surd(Q.neg(q))) : [];
        }
        const base = isOp(l, 'Power') ? l.args[0]! : undefined;
        if (c.num > 0 || !base || !isOp(l, 'Power') || variables(base).size || (isNum(base) && base.value.num <= 0)) return [];
        const ln = (x: ExprNode) => op('Ln', x);
        return c.num === 0 ? [eq(l.args[1]!, num(0))] : [eq(l.args[1]!, neg(ln(minus))), eq(l.args[1]!, ln(minus)), eq(l.args[1]!, numR(c))];
      })),
  pattern('inner-before-outer', 'Nur einen Summanden geteilt', 'formulas', 'v=v_0+a\\cdot t\\iff\\frac{v}{a}=v_0+t', 'v=v_0+a\\cdot t\\iff\\frac{v-v_0}{a}=t',
    'Eine Formel ist verpackt wie ein Geschenk. Ausgepackt wird von außen nach innen: erst die Schleife, dann das Papier. Bei v = v₀ + a · t liegt das „+ v₀“ außen, also ziehst du zuerst v₀ ab. Wer trotzdem zuerst durch a teilt, muss jeden Summanden teilen, auch v₀.', (n) =>
      bothWays(n, (l, r) => {
        if (!isOp(l, 'Add')) return [];
        const out: ExprNode[] = [];
        l.args.forEach((t, i) => {
          const minus = isOp(t, 'Negate');
          const body = minus ? t.args[0]! : t;
          if (!isOp(body, 'Multiply') || body.args.length < 2) return;
          for (const k of body.args) {
            if (isNum(k) && Q.eq(k.value, Q.ONE)) continue;
            const rest = body.args.filter((f) => f !== k);
            if (!variables(rest.length === 1 ? rest[0]! : mul(...rest)).size) continue;
            const left = rest.length === 1 ? rest[0]! : mul(...rest);
            out.push(eq(div(r, k), add(...l.args.map((s, j) => (j === i ? (minus ? neg(left) : left) : s)))));
          }
        });
        return out.slice(0, 4);
      })),
];

/** Zwei Lösungen einer Gleichung als einzelne Gleichungen: aus „oder“, Nullprodukt oder quadratischer Gleichung. */
function solutionsOf(n: ExprNode): [ExprNode, ExprNode] | undefined {
  if (isOp(n, 'Or')) return n.args.length === 2 && n.args.every((a) => isOp(a, 'Equal')) && new Set(n.args.flatMap((a) => [...variables(a)])).size === 1 ? [n.args[0]!, n.args[1]!] : undefined;
  if (!isRel(n) || !isOp(n, 'Equal')) return undefined;
  const v = X(n);
  const [pl, pr] = [poly(n.args[0]!, v), poly(n.args[1]!, v)];
  if (v && pl && pr && Math.max(degree(pl), degree(pr)) === 2) {
    const p = [0, 1, 2].map((i) => Q.sub(at(pl, i), at(pr, i)));
    const z = Q.isZero(p[2]!) ? undefined : realRoots(p);
    return z && [eq(sym(v), z[0]), eq(sym(v), z[1])];
  }
  const c = n.args[1]!;
  return v && isOp(n.args[0]!, 'Abs') && isNum(c) && c.value.num > 0 ? [eq(n.args[0].args[0]!, c), eq(n.args[0].args[0]!, neg(c))] : undefined;
}
