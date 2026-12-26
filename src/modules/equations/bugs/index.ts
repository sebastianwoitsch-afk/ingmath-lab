/** Fehlermuster beim Umformen von Aussagen (Namespace "eq"). */
import { mutateEverywhere } from '@core/cas/bugs/helpers';
import type { BugPattern } from '@core/cas/types';
import { add, div, isNum, isOp, mul, neg, num, numR, op, or, pow, sym } from '@core/math/ast';
import { evalFloat } from '@core/math/evaluate';
import { tidy } from '@core/math/normalize';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode, type LineKind, type Rational } from '@core/math/types';
import { EQ_EXTRA_PATTERNS } from './extra';
import { EQ_NAMED_PATTERNS } from './named';
import { eqBug, eqSkill } from '../ids';
import { rel, surd } from '../rules/atoms';
import { degree, fromPoly, isRel, soleVar, toPoly } from '../rules/poly';
import { lineN } from '../rules/advanced';
import { systemRows } from '@core/cas/solve/system';
import { variables as variablesOf } from '@core/math/ast';

type Rel = Extract<ExprNode, { kind: 'op' }>;
const EQ: readonly LineKind[] = ['equation'];
const BOTH: readonly LineKind[] = ['equation', 'inequality'];
const INEQ: readonly LineKind[] = ['inequality'];

function pattern(
  slug: string,
  p: Omit<BugPattern, 'id' | 'mutate' | 'category' | 'applicableTo'> & { applicableTo?: readonly LineKind[] },
  local: (r: Rel) => (ExprNode | { readonly exact: ExprNode })[],
): BugPattern {
  const id = eqBug(slug);
  return {
    id,
    category: 'equation-solving',
    applicableTo: p.applicableTo ?? BOTH,
    ...p,
    mutate: (ast) => mutateEverywhere(ast, id, (n) => (isRel(n) ? local(n as Rel).map((b) => ('exact' in b ? { buggy: tidy(b.exact), exact: true } : { buggy: tidy(b) })) : [])),
  };
}

const constTerm = (e: ExprNode): ExprNode | undefined => (isOp(e, 'Add') ? e.args.find((t) => isNum(t)) : undefined);
const without = (e: ExprNode, t: ExprNode): ExprNode => {
  if (!isOp(e, 'Add')) return e;
  const rest = e.args.filter((a) => a !== t);
  return rest.length === 1 ? rest[0]! : add(...rest);
};
const isZero = (e: ExprNode) => isNum(e) && Q.isZero(e.value);

export const oneSideOnly = pattern(
  'one-side-only',
  {
    title: 'Nur auf einer Seite umgeformt',
    misconception: 'Eine Gleichung ist eine Waage: Was du links abziehst oder dazurechnest, musst du auch rechts tun.',
    wrongLaw: asLatex('2x+3=7\\iff 2x=7'),
    correctLaw: asLatex('2x+3=7\\iff 2x=7-3'),
    remediationSkills: [eqSkill('linear')],
  },
  (r) => {
    const k = constTerm(r.args[0]!);
    return k && !isZero(r.args[1]!) ? [rel(r.op, without(r.args[0]!, k), r.args[1]!)] : [];
  },
);

export const moveWithoutSign = pattern(
  'move-without-sign',
  {
    title: 'Seitenwechsel ohne Vorzeichenwechsel',
    misconception: '„Rüberbringen“ heißt: auf beiden Seiten dasselbe abziehen. Aus +4 links wird −4 rechts.',
    wrongLaw: asLatex('x-4=6\\iff x=6-4'),
    correctLaw: asLatex('x-4=6\\iff x=6+4'),
    remediationSkills: [eqSkill('linear')],
  },
  (r) => {
    const [l, rr] = r.args as [ExprNode, ExprNode];
    const k = constTerm(l);
    const out = k ? [rel(r.op, without(l, k), add(rr, k))] : [];
    // auch ein x-Term oder ein Formelzeichen, und beides auch von rechts nach links
    const move = (from: ExprNode, to: ExprNode, back: (f: ExprNode, t: ExprNode) => ExprNode) => {
      if (isOp(from, 'Add')) for (const t of from.args) if (t !== k || from !== l) out.push(back(without(from, t), add(to, t)) as Rel);
    };
    move(l, rr, (f, t) => rel(r.op, f, t));
    move(rr, l, (f, t) => rel(r.op, t, f));
    if (!isOp(rr, 'Add') && isOp(rr, 'Multiply') && soleVar(r) && !isZero(rr) && variablesOf(rr).size && variablesOf(l).size) out.push(rel(r.op, add(l, rr), num(0)));
    return out;
  },
);

export const divideCoefficientWrong = pattern(
  'divide-coefficient-wrong',
  {
    title: 'Koeffizient abgezogen statt geteilt',
    misconception: 'Die Zahl VOR x ist ein Faktor. Ein Faktor verschwindet durch Teilen, nicht durch Abziehen.',
    wrongLaw: asLatex('3x=12\\iff x=12-3'),
    correctLaw: asLatex('3x=12\\iff x=\\frac{12}{3}'),
    remediationSkills: [eqSkill('linear')],
  },
  (r) => {
    const [l, c] = r.args as [ExprNode, ExprNode];
    // Formeln: U = R · I, also I = U − R
    if (variablesOf(r).size >= 3 && r.op === 'Equal')
      return ([[l, c], [c, l]] as const).flatMap(([p, o]) => (isOp(p, 'Multiply') && p.args.length === 2 ? [0, 1].filter((i) => p.args[1 - i]!.kind === 'sym').map((i) => rel('Equal', p.args[1 - i]!, add(o, neg(p.args[i]!)))) : []));
    if (!isOp(l, 'Multiply') || l.args.length !== 2 || !isNum(l.args[0]!) || l.args[1]!.kind !== 'sym' || !isNum(c)) return [];
    const a = l.args[0].value;
    if (a.den !== 1 || Math.abs(a.num) < 2) return [];
    return [rel(r.op, l.args[1]!, numR(Q.sub(c.value, a)))];
  },
);

export const divideByVariable = pattern(
  'divide-by-variable',
  {
    title: 'Durch x geteilt – Lösung x = 0 verloren',
    misconception: 'Durch x teilen darf man nur, wenn x ≠ 0 ist. Sicher ist: alles auf eine Seite und x ausklammern.',
    wrongLaw: asLatex('x^2=3x\\iff x=3'),
    correctLaw: asLatex('x^2=3x\\iff x=0\\lor x=3'),
    applicableTo: EQ,
    remediationSkills: [eqSkill('pure-quadratic')],
  },
  (r) => {
    if (r.op !== 'Equal') return [];
    const v = soleVar(r);
    if (!v) return [];
    const [l, rr] = r.args as [ExprNode, ExprNode];
    if (isOp(l, 'Multiply') && isZero(rr)) {
      const rest = l.args.filter((f) => !(f.kind === 'sym' && f.name === v));
      if (rest.length && rest.length < l.args.length) return [rel('Equal', rest.length === 1 ? rest[0]! : mul(...rest), num(0))];
    }
    const pl = toPoly(l, v);
    const pr = toPoly(rr, v);
    if (!pl || !pr || !Q.isZero(pl[0] ?? Q.ZERO) || !Q.isZero(pr[0] ?? Q.ZERO) || Math.max(degree(pl), degree(pr)) !== 2) return [];
    const shift = (p: typeof pl) => (p.length > 1 ? p.slice(1) : [Q.ZERO]);
    return [rel('Equal', fromPoly(shift(pl), v), fromPoly(shift(pr), v))];
  },
);

export const sqrtOneRoot = pattern(
  'sqrt-one-root',
  {
    title: 'Beim Wurzelziehen nur die positive Lösung',
    misconception: 'Ein Quadrat vergisst das Vorzeichen: Auch (−3)² = 9. Wurzelziehen liefert ± beide Werte.',
    wrongLaw: asLatex('x^2=9\\iff x=3'),
    correctLaw: asLatex('x^2=9\\iff x=3\\lor x=-3'),
    applicableTo: EQ,
    remediationSkills: [eqSkill('pure-quadratic')],
  },
  (r) => {
    const [l, c] = r.args as [ExprNode, ExprNode];
    if (r.op !== 'Equal' || !isOp(l, 'Power') || !isNum(l.args[1]!) || !Q.eq(l.args[1].value, Q.rat(2)) || !isNum(c) || c.value.num <= 0) return [];
    return [rel('Equal', l.args[0]!, surd(c.value))];
  },
);

function pqWith(v: string, p: Rational, q: Rational, centerSign: 1 | -1): ExprNode | undefined {
  const m = Q.mul(Q.rat(-centerSign), Q.div(p, Q.rat(2))!);
  const half = Q.div(p, Q.rat(2))!;
  const D = Q.sub(Q.mul(half, half), q);
  if (D.num < 0) return undefined;
  const s = surd(D);
  const center = Q.isZero(m) ? [] : [numR(m)];
  return or(rel('Equal', sym(v), tidy(add(...center, neg(s)))), rel('Equal', sym(v), tidy(add(...center, s))));
}

export const pqNotNormalized = pattern(
  'pq-not-normalized',
  {
    title: 'pq-Formel ohne vorher zu normieren',
    misconception: 'Die pq-Formel gilt nur für x² + px + q = 0 mit dem Faktor 1 vor x². Vorher durch die Zahl vor x² teilen.',
    wrongLaw: asLatex('2x^2+8x+6=0\\iff x=-4\\pm\\sqrt{16-6}'),
    correctLaw: asLatex('2x^2+8x+6=0\\iff x^2+4x+3=0'),
    applicableTo: EQ,
    remediationSkills: [eqSkill('pq')],
  },
  (r) => {
    const v = soleVar(r);
    if (!v || r.op !== 'Equal' || !isZero(r.args[1]!)) return [];
    const p = toPoly(r.args[0]!, v);
    if (!p || degree(p) !== 2 || Q.eq(p[2]!, Q.ONE)) return [];
    const res = pqWith(v, p[1]!, p[0]!, 1);
    return res ? [res] : [];
  },
);

export const pqSign = pattern(
  'pq-sign',
  {
    title: 'pq-Formel: Vorzeichen von −p/2 vertauscht',
    misconception: 'Vorne steht −p/2: bei x² − 6x + 8 = 0 ist p = −6, also −p/2 = +3.',
    wrongLaw: asLatex('x^2-6x+8=0\\iff x=-3\\pm 1'),
    correctLaw: asLatex('x^2-6x+8=0\\iff x=3\\pm 1'),
    applicableTo: EQ,
    remediationSkills: [eqSkill('pq')],
  },
  (r) => {
    const v = soleVar(r);
    if (!v || r.op !== 'Equal' || !isZero(r.args[1]!)) return [];
    const p = toPoly(r.args[0]!, v);
    if (!p || degree(p) !== 2 || !Q.eq(p[2]!, Q.ONE) || Q.isZero(p[1]!)) return [];
    const res = pqWith(v, p[1]!, p[0]!, -1);
    return res ? [res] : [];
  },
);

export const zeroProductNonzero = pattern(
  'zero-product-nonzero',
  {
    title: 'Nullprodukt bei rechter Seite ≠ 0',
    misconception: 'Nur „Produkt = 0“ erzwingt einen Nullfaktor. Bei (x − 1)(x − 2) = 6 erst ausmultiplizieren und auf 0 bringen.',
    wrongLaw: asLatex('(x-1)(x-2)=6\\iff x-1=6\\lor x-2=6'),
    correctLaw: asLatex('(x-1)(x-2)=6\\iff x^2-3x-4=0'),
    applicableTo: EQ,
    remediationSkills: [eqSkill('pure-quadratic')],
  },
  (r) => {
    const [l, k] = r.args as [ExprNode, ExprNode];
    if (r.op !== 'Equal' || !isOp(l, 'Multiply') || !isNum(k) || Q.isZero(k.value)) return [];
    const fs = l.args.filter((f) => soleVar(f));
    return fs.length === 2 ? [or(...fs.map((f) => rel('Equal', f, k)))] : [];
  },
);

export const squareTermwise = pattern(
  'square-termwise',
  {
    title: 'Gliedweise quadriert',
    misconception: '(x − 1)² ist nicht x² − 1. Beim Quadrieren einer Summe braucht man die binomische Formel.',
    wrongLaw: asLatex('\\sqrt{x+5}=x-1\\implies x+5=x^2-1'),
    correctLaw: asLatex('\\sqrt{x+5}=x-1\\implies x+5=x^2-2x+1'),
    applicableTo: EQ,
    remediationSkills: [eqSkill('radical')],
  },
  (r) => {
    const [l, b] = r.args as [ExprNode, ExprNode];
    if (r.op !== 'Equal' || !isOp(l, 'Sqrt') || !isOp(b, 'Add')) return [];
    return [rel('Equal', l.args[0]!, add(...b.args.map((t) => pow(t, num(2)))))];
  },
);

export const absOneCase = pattern(
  'abs-one-case',
  {
    title: 'Betrag nur mit einem Fall',
    misconception: '|x − 3| = 5 heißt: Abstand 5 von der 3 – das sind zwei Stellen, 8 und −2.',
    wrongLaw: asLatex('|x-3|=5\\iff x-3=5'),
    correctLaw: asLatex('|x-3|=5\\iff x-3=5\\lor x-3=-5'),
    remediationSkills: [eqSkill('absolute')],
  },
  (r) => {
    const [l, c] = r.args as [ExprNode, ExprNode];
    if (!isOp(l, 'Abs') || !isNum(c) || c.value.num <= 0) return [];
    return [rel(r.op, l.args[0]!, c)];
  },
);

/**
 * Steht links v · ln q oder q^v mit 0 < q < 1, ist der Teiler ln q negativ, ohne dass man ein Minus sieht.
 * Liefert v mit der Grenze, aber ohne umgedrehtes Zeichen. Bei q^v nur in genau dieser Schreibweise:
 * Wer schon beim Logarithmieren umdreht, macht einen anderen Fehler.
 */
function negativeLogSplit(r: Rel, v: string): (ExprNode | { readonly exact: ExprNode })[] | undefined {
  const [l, c] = r.args as [ExprNode, ExprNode];
  if (variablesOf(c).size) return undefined;
  const isV = (e: ExprNode) => e.kind === 'sym' && e.name === v;
  const value = (e: ExprNode) => (variablesOf(e).size ? undefined : evalFloat(e, {}));
  if (isOp(l, 'Power') && isV(l.args[1]!)) {
    const [q, rhs] = [value(l.args[0]!), value(c)];
    return q !== undefined && q > 0 && q < 1 && rhs !== undefined && rhs > 0
      ? [div(op('Ln', c), op('Ln', l.args[0]!)), op('Log', c, l.args[0]!)].map((b) => ({ exact: rel(r.op, sym(v), b) }))
      : undefined;
  }
  if (!isOp(l, 'Multiply') || l.args.filter(isV).length !== 1) return undefined;
  const rest = l.args.filter((a) => !isV(a));
  if (!rest.some((a) => isOp(a, 'Ln') || isOp(a, 'Log'))) return undefined;
  const k = rest.length === 1 ? rest[0]! : mul(...rest);
  const kv = value(k);
  return kv !== undefined && kv < 0 ? [rel(r.op, sym(v), div(c, k))] : undefined;
}

export const ineqNoFlip = pattern(
  'ineq-no-flip',
  {
    title: 'Ungleichheitszeichen nicht umgedreht',
    misconception: 'Beim Multiplizieren oder Teilen mit einer negativen Zahl dreht sich das Zeichen: Spiegeln an der Null kehrt die Reihenfolge um. Auch ein Logarithmus kann negativ sein: ln 0,9 ≈ −0,105.',
    wrongLaw: asLatex('-2x<6\\iff x<-3'),
    correctLaw: asLatex('-2x<6\\iff x>-3'),
    applicableTo: INEQ,
    remediationSkills: [eqSkill('ineq-linear')],
  },
  (r) => {
    if (r.op === 'Equal' || r.op === 'NotEqual') return [];
    const v = soleVar(r);
    if (!v) return [];
    const viaLog = negativeLogSplit(r, v);
    if (viaLog) return viaLog;
    const pl = toPoly(r.args[0]!, v);
    const pr = toPoly(r.args[1]!, v);
    if (!pl || !pr || degree(pl) !== 1 || degree(pr) > 0 || !Q.isZero(pl[0] ?? Q.ZERO) || pl[1]!.num >= 0) return [];
    return [rel(r.op, sym(v), numR(Q.div(pr[0] ?? Q.ZERO, pl[1]!)!))];
  },
);

export const ineqSquareRoot = pattern(
  'ineq-square-root',
  {
    title: 'x² < c wie x < √c behandelt',
    misconception: 'x² < 4 gilt für alle x zwischen −2 und 2 – auch −5 erfüllt x < 2, aber nicht x² < 4.',
    wrongLaw: asLatex('x^2<4\\iff x<2'),
    correctLaw: asLatex('x^2<4\\iff -2<x<2'),
    applicableTo: INEQ,
    remediationSkills: [eqSkill('ineq-quadratic')],
  },
  (r) => {
    const [l, c] = r.args as [ExprNode, ExprNode];
    if ((r.op !== 'Less' && r.op !== 'LessEqual') || !isOp(l, 'Power') || !isNum(c) || c.value.num <= 0) return [];
    return [rel(r.op, l.args[0]!, surd(c.value))];
  },
);

/* ───────────── Phase 8a ───────────── */

const isEConst = (e: ExprNode): boolean => e.kind === 'const' && e.name === 'ExponentialE';

export const lnOneSummand = pattern(
  'ln-one-summand',
  {
    title: 'ln nur auf einen Teil angewandt',
    misconception: 'Logarithmieren wirkt auf beide GANZEN Seiten. Steht vor der Potenz noch ein Faktor, teile zuerst durch ihn: 3e²ˣ = 12 → e²ˣ = 4 → 2x = ln 4.',
    wrongLaw: asLatex('3e^{2x}=12\\implies \\ln 3+2x=12'),
    correctLaw: asLatex('3e^{2x}=12\\iff e^{2x}=4\\iff 2x=\\ln 4'),
    applicableTo: EQ,
    remediationSkills: [eqSkill('exp-equations')],
  },
  (r) => {
    if (r.op !== 'Equal') return [];
    const [l, c] = r.args as [ExprNode, ExprNode];
    if (!isOp(l, 'Multiply') || l.args.length !== 2 || !isNum(l.args[0]!) || !isNum(c) || c.value.num <= 0) return [];
    const pw = l.args[1]!;
    if (!isOp(pw, 'Power') || !isEConst(pw.args[0]!)) return [];
    const lnk = { kind: 'op', op: 'Ln', args: [l.args[0]] } as ExprNode;
    return [rel('Equal', add(lnk, pw.args[1]!), c), rel('Equal', add(lnk, pw.args[1]!), { kind: 'op', op: 'Ln', args: [c] } as ExprNode)];
  },
);

export const absNoCases = pattern(
  'abs-no-cases',
  {
    title: 'Beträge ohne Fallunterscheidung weggelassen',
    misconception: 'Ein Betrag ändert je nach Bereich sein Vorzeichen. Bei mehreren Beträgen zerlegen die Knickstellen die Zahlengerade – in jedem Bereich gelten eigene Vorzeichen.',
    wrongLaw: asLatex('|x-1|+|x+2|=(x-1)+(x+2)'),
    correctLaw: asLatex('|x-1|+|x+2|=\\begin{cases}-2x-1 & x<-2\\\\ 3 & -2\\le x<1\\\\ 2x+1 & x\\ge 1\\end{cases}'),
    applicableTo: EQ,
    remediationSkills: [eqSkill('abs-multiple')],
  },
  (r) => {
    let count = 0;
    const strip = (e: ExprNode): ExprNode => {
      if (isOp(e, 'Abs')) {
        count++;
        return strip(e.args[0]!);
      }
      return e.kind === 'op' ? { ...e, args: e.args.map(strip) } : e;
    };
    const out = rel(r.op, strip(r.args[0]!), strip(r.args[1]!));
    return count >= 2 ? [out] : [];
  },
);

/** Gauß: Zeile kombiniert, rechte Seite vergessen (bleibt wie vorher). */
export const gaussRhsForgotten: BugPattern = {
  id: eqBug('gauss-rhs-forgotten'),
  title: 'Gauß: rechte Seite nicht mit umgeformt',
  category: 'equation-solving',
  misconception: 'Eine Zeilenumformung wie II − 2·I gilt für die ganze Gleichung – auch für die Zahl rechts vom Gleichheitszeichen.',
  wrongLaw: asLatex('\\text{II}-2\\cdot\\text{I}:\\;\\text{nur die linke Seite}'),
  correctLaw: asLatex('\\text{II}-2\\cdot\\text{I}:\\;\\text{beide Seiten}'),
  // ein System (\land) gilt für die Zeilenart als „Aussage mit mehreren Relationen“
  applicableTo: BOTH,
  remediationSkills: [eqSkill('gauss')],
  mutate: (ast) =>
    mutateEverywhere(ast, eqBug('gauss-rhs-forgotten'), (n) => {
      if (!isOp(n, 'And') || n.args.length < 3) return [];
      const vars = [...variablesOf(n)].sort();
      if (vars.length < 3) return [];
      const rows = systemRows(n, vars);
      if (!rows) return [];
      const out: { buggy: ExprNode }[] = [];
      for (let j = 1; j < rows.length && out.length < 2; j++) {
        const piv = rows[0]!;
        const r = rows[j]!;
        if (Q.isZero(piv[0]!) || Q.isZero(r[0]!)) continue;
        const k = Q.div(r[0]!, piv[0]!)!;
        const nr = r.map((x, i) => (i === vars.length ? x : Q.sub(x, Q.mul(k, piv[i]!))));
        if (Q.isZero(Q.mul(k, piv[vars.length]!))) continue;
        out.push({ buggy: { ...n, args: n.args.map((a, i) => (i === j ? lineN(nr.slice(0, vars.length), vars, nr[vars.length]!) : a)) } });
      }
      return out;
    }),
};

const choiceBug = (slug: string, p: Omit<BugPattern, 'id' | 'mutate' | 'category' | 'applicableTo'>): BugPattern => ({
  id: eqBug(slug),
  category: 'equation-solving',
  applicableTo: EQ,
  ...p,
  mutate: () => [],
});

export const nullRowEmpty = choiceBug('null-row-empty', {
  title: 'Nullzeile als „keine Lösung“ gelesen',
  misconception: '0 = 0 ist immer wahr: Diese Zeile schränkt nichts mehr ein, eine Variable bleibt frei – unendlich viele Lösungen. Nur 0 = c mit c ≠ 0 ist ein Widerspruch.',
  wrongLaw: asLatex('0=0\\implies L=\\emptyset'),
  correctLaw: asLatex('0=0\\implies\\text{unendlich viele Lösungen}'),
  remediationSkills: [eqSkill('gauss')],
});
export const hornerMissingZero = choiceBug('horner-missing-zero', {
  title: 'Horner: fehlende Potenz ohne 0',
  misconception: 'Im Horner-Schema braucht jede Potenz ihre Spalte. Fehlt x², steht dort eine 0 – sonst verrutschen alle folgenden Zahlen.',
  wrongLaw: asLatex('x^3-7x+6:\\;1\\;\\;-7\\;\\;6'),
  correctLaw: asLatex('x^3-7x+6:\\;1\\;\\;0\\;\\;-7\\;\\;6'),
  remediationSkills: [eqSkill('poly-division')],
});
export const remainderIgnored = choiceBug('remainder-ignored', {
  title: 'Rest ≠ 0 übersehen',
  misconception: 'Der Rest im Horner-Schema ist p(r). Nur bei Rest 0 ist r eine Nullstelle und (x − r) ein Faktor.',
  wrongLaw: asLatex('\\text{Rest }4\\implies p(r)=0'),
  correctLaw: asLatex('\\text{Rest}=p(r)'),
  remediationSkills: [eqSkill('poly-division')],
});
export const intervalBracket = choiceBug('interval-bracket', {
  title: 'Intervallklammer falsch',
  misconception: 'Eckige Klammer: Der Rand gehört dazu (≤, ≥). Runde Klammer: Der Rand gehört nicht dazu (<, >) – und bei ±∞ immer.',
  wrongLaw: asLatex('x<3\\implies(-\\infty;\\,3]'),
  correctLaw: asLatex('x<3\\implies(-\\infty;\\,3)'),
  remediationSkills: [eqSkill('set-notation')],
});

export const EQ_BUG_PATTERNS: readonly BugPattern[] = [
  ...EQ_EXTRA_PATTERNS,
  ...EQ_NAMED_PATTERNS,
  lnOneSummand,
  absNoCases,
  gaussRhsForgotten,
  nullRowEmpty,
  hornerMissingZero,
  remainderIgnored,
  intervalBracket,
  oneSideOnly,
  moveWithoutSign,
  divideCoefficientWrong,
  divideByVariable,
  sqrtOneRoot,
  pqNotNormalized,
  pqSign,
  zeroProductNonzero,
  squareTermwise,
  absOneCase,
  ineqNoFlip,
  ineqSquareRoot,
];

