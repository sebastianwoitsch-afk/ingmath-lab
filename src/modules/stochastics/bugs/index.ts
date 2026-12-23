/**
 * Fehlermuster der Stochastik (Namespace "st"). Sie mutieren den Rechenansatz
 * (das Modell der gesuchten Größe): Die Engine ersetzt P(E) vor der Diagnose
 * durch sein Modell, deshalb greifen die Muster schon in der ersten Zeile.
 */
import { mutateEverywhere, type LocalMutation } from '@core/cas/bugs/helpers';
import type { BugCategory, BugPattern } from '@core/cas/types';
import { parseProbExpr, parseRvExpr } from '@core/cas/adapter/latex-parser';
import { probName, rvName } from '@core/cas/prob/event-expr';
import { add, div, isNum, isOp, mul, num, numR, op, pow, sym } from '@core/math/ast';
import * as Q from '@core/math/rational';
import { evaluate } from '@core/math/evaluate';
import { asLatex, type ExprNode } from '@core/math/types';
import { numeric } from '../rules';
import { ST_EXTRA_PATTERNS } from './extra';
import { stBug, stSkill } from '../ids';

function pattern(
  slug: string,
  category: BugCategory,
  p: Omit<BugPattern, 'id' | 'mutate' | 'category' | 'applicableTo'>,
  local: (n: ExprNode) => readonly LocalMutation[],
): BugPattern {
  const id = stBug(slug);
  return { id, category, applicableTo: ['expression'], ...p, mutate: (ast) => mutateEverywhere(ast, id, local) };
}

/** Faktor ist eine echte Wahrscheinlichkeit als Bruch (0 < p < 1)? */
const isProbFactor = (e: ExprNode): boolean => {
  const v = numeric(e);
  return !!v && v.num > 0 && v.num < v.den;
};
const intOf = (e: ExprNode): number | undefined => (isNum(e) && e.value.den === 1 ? e.value.num : undefined);

export const pathAdd = pattern(
  'path-add',
  'probability',
  {
    title: 'Entlang des Pfades addiert',
    misconception: 'Entlang eines Pfades wird multipliziert: Erst muss das eine eintreten UND danach das andere – dabei schrumpft die Wahrscheinlichkeit. Addiert werden nur verschiedene Pfade.',
    wrongLaw: asLatex('P(A\\cap B)=P(A)+P(B\\mid A)'),
    correctLaw: asLatex('P(A\\cap B)=P(A)\\cdot P(B\\mid A)'),
    remediationSkills: [stSkill('tree')],
  },
  (n) => (isOp(n, 'Multiply') && n.args.length >= 2 && n.args.every(isProbFactor) ? [{ buggy: add(...n.args), correct: n }] : []),
);

export const pathsMultiply = pattern(
  'paths-multiply',
  'probability',
  {
    title: 'Verschiedene Pfade multipliziert',
    misconception: 'Gehören mehrere Pfade zum Ereignis, tritt der eine ODER der andere ein. Ihre Wahrscheinlichkeiten werden addiert – multipliziert wird nur entlang eines Pfades.',
    wrongLaw: asLatex('P(\\text{Pfad}_1\\cup\\text{Pfad}_2)=P(\\text{Pfad}_1)\\cdot P(\\text{Pfad}_2)'),
    correctLaw: asLatex('P(\\text{Pfad}_1\\cup\\text{Pfad}_2)=P(\\text{Pfad}_1)+P(\\text{Pfad}_2)'),
    remediationSkills: [stSkill('tree')],
  },
  (n) => (isOp(n, 'Add') && n.args.length >= 2 && n.args.every((a) => isOp(a, 'Multiply')) ? [{ buggy: mul(...n.args), correct: n }] : []),
);

export const noReplacementIgnored = pattern(
  'no-replacement-ignored',
  'probability',
  {
    title: 'Ohne Zurücklegen, aber mit festem Nenner gerechnet',
    misconception: 'Ohne Zurücklegen liegt beim zweiten Zug eine Kugel weniger in der Urne: Der Nenner wird um 1 kleiner – und war die gezogene Kugel von derselben Farbe, auch der Zähler.',
    wrongLaw: asLatex('P(rr)=\\frac{3}{5}\\cdot\\frac{3}{5}'),
    correctLaw: asLatex('P(rr)=\\frac{3}{5}\\cdot\\frac{2}{4}'),
    remediationSkills: [stSkill('no-replacement')],
  },
  (n) => {
    if (!isOp(n, 'Multiply') || n.args.length < 2) return [];
    const fr = n.args.map((a) => (isOp(a, 'Divide') ? [intOf(a.args[0]!), intOf(a.args[1]!)] : undefined));
    if (fr.some((f) => !f || f[0] === undefined || f[1] === undefined)) return [];
    const ps = fr as [number, number][];
    const d0 = ps[0]![1];
    if (!ps.every(([, d], i) => d === d0 - i) || ps.length < 2) return [];
    const sameDen = mul(...ps.map(([p]) => div(num(p), num(d0))));
    const restored = mul(...ps.map(([p, d]) => div(num(p + (d0 - d)), num(d0))));
    return [
      { buggy: sameDen, correct: n },
      { buggy: restored, correct: n },
    ];
  },
);

export const atLeastDirect = pattern(
  'at-least-direct',
  'probability',
  {
    title: '„Mindestens einmal“ als n · p gerechnet',
    misconception: 'Wahrscheinlichkeiten für mehrere Versuche darf man nicht einfach addieren: Bei 7 Würfen käme für eine Sechs mehr als 1 heraus. Rechne über das Gegenereignis „nie“.',
    wrongLaw: asLatex('P(\\text{mind. eine 6 bei } n \\text{ Würfen})=n\\cdot\\frac{1}{6}'),
    correctLaw: asLatex('P(\\text{mind. eine 6})=1-\\left(\\frac{5}{6}\\right)^n'),
    remediationSkills: [stSkill('at-least-once')],
  },
  (n) => {
    if (!isOp(n, 'Add') || n.args.length !== 2) return [];
    const [one, negated] = n.args as [ExprNode, ExprNode];
    if (!(isNum(one) && Q.eq(one.value, Q.ONE)) || !isOp(negated, 'Negate') || !isOp(negated.args[0]!, 'Power')) return [];
    const [q, k] = negated.args[0].args as [ExprNode, ExprNode];
    const qv = numeric(q);
    const kv = intOf(k);
    if (!qv || kv === undefined || kv < 2) return [];
    return [{ buggy: mul(num(kv), numR(Q.sub(Q.ONE, qv))), correct: n }];
  },
);

export const complementMissing = pattern(
  'complement-missing',
  'probability',
  {
    title: 'Gegenereignis vergessen',
    misconception: 'Wer über das Gegenereignis rechnet, muss am Ende „1 minus“ rechnen: P(E) = 1 − P(Ē). Sonst steht die Wahrscheinlichkeit des Gegenteils da.',
    wrongLaw: asLatex('P(E)=P(\\overline{E})'),
    correctLaw: asLatex('P(E)=1-P(\\overline{E})'),
    remediationSkills: [stSkill('events')],
  },
  (n) => {
    if (!isOp(n, 'Add') || n.args.length !== 2) return [];
    const [one, negated] = n.args as [ExprNode, ExprNode];
    return isNum(one) && Q.eq(one.value, Q.ONE) && isOp(negated, 'Negate') ? [{ buggy: negated.args[0]!, correct: n }] : [];
  },
);

export const additionNoIntersection = pattern(
  'addition-no-intersection',
  'probability',
  {
    title: 'Schnittmenge doppelt gezählt',
    misconception: 'Bei „A oder B“ liegen die Ergebnisse von A ∩ B in beiden Ereignissen. Wer P(A) + P(B) rechnet, zählt sie doppelt – deshalb einmal P(A ∩ B) abziehen.',
    wrongLaw: asLatex('P(A\\cup B)=P(A)+P(B)'),
    correctLaw: asLatex('P(A\\cup B)=P(A)+P(B)-P(A\\cap B)'),
    remediationSkills: [stSkill('addition')],
  },
  (n) => {
    if (!isOp(n, 'Add') || n.args.length !== 3) return [];
    const negs = n.args.filter((a) => isOp(a, 'Negate'));
    if (negs.length !== 1) return [];
    return [{ buggy: add(...n.args.filter((a) => !isOp(a, 'Negate'))), correct: n }];
  },
);

const fact = (k: number): ExprNode => op('Factorial', num(k));

export const orderConfusion = pattern(
  'order-confusion',
  'counting',
  {
    title: 'Reihenfolge falsch berücksichtigt',
    misconception: 'Erst fragen: Kommt es auf die Reihenfolge an? Beim Siegertreppchen ja (n!/(n−k)!), beim Lotto oder einer Auswahl nein: dann durch k! teilen, also (n über k).',
    wrongLaw: asLatex('\\binom{5}{2}=\\frac{5!}{3!}'),
    correctLaw: asLatex('\\binom{5}{2}=\\frac{5!}{2!\\cdot 3!}'),
    remediationSkills: [stSkill('combination')],
  },
  (n) => {
    if (isOp(n, 'Binomial')) {
      const [a, b] = [intOf(n.args[0]!), intOf(n.args[1]!)];
      return a !== undefined && b !== undefined && b >= 2 && b < a ? [{ buggy: div(fact(a), fact(a - b)), correct: n }] : [];
    }
    if (isOp(n, 'Divide') && isOp(n.args[0]!, 'Factorial') && isOp(n.args[1]!, 'Factorial')) {
      const [a, m] = [intOf(n.args[0].args[0]!), intOf(n.args[1].args[0]!)];
      return a !== undefined && m !== undefined && a - m >= 2 ? [{ buggy: op('Binomial', num(a), num(a - m)), correct: n }] : [];
    }
    return [];
  },
);

export const repetitionConfusion = pattern(
  'repetition-confusion',
  'counting',
  {
    title: 'Mit und ohne Wiederholung verwechselt',
    misconception: 'Darf jedes Element mehrfach vorkommen (Zahlenschloss), hat jede Stelle n Möglichkeiten: nᵏ. Darf keins doppelt vorkommen, wird es pro Stelle eine Möglichkeit weniger: n·(n−1)·…',
    wrongLaw: asLatex('\\frac{10!}{6!}=10^4'),
    correctLaw: asLatex('\\frac{10!}{6!}=10\\cdot 9\\cdot 8\\cdot 7'),
    remediationSkills: [stSkill('product-rule'), stSkill('permutation')],
  },
  (n) => {
    if (isOp(n, 'Power')) {
      const [a, k] = [intOf(n.args[0]!), intOf(n.args[1]!)];
      return a !== undefined && k !== undefined && k >= 2 && k <= a ? [{ buggy: div(fact(a), fact(a - k)), correct: n }] : [];
    }
    if (isOp(n, 'Divide') && isOp(n.args[0]!, 'Factorial') && isOp(n.args[1]!, 'Factorial')) {
      const [a, m] = [intOf(n.args[0].args[0]!), intOf(n.args[1].args[0]!)];
      return a !== undefined && m !== undefined && a - m >= 2 ? [{ buggy: pow(num(a), num(a - m)), correct: n }] : [];
    }
    return [];
  },
);

export const ST_BUG_PATTERNS_7A: readonly BugPattern[] = [
  pathAdd,
  pathsMultiply,
  noReplacementIgnored,
  atLeastDirect,
  complementMissing,
  additionNoIntersection,
  orderConfusion,
  repetitionConfusion,
];

/* ───────────── Phase 7b: bedingte Wahrscheinlichkeit und Verteilungen ───────────── */

const isP = (e: ExprNode): e is Extract<ExprNode, { kind: 'sym' }> => e.kind === 'sym' && e.name.startsWith('P(');

export const conditionSwapped = pattern(
  'condition-swapped',
  'probability',
  {
    title: 'Bedingung vertauscht',
    misconception: 'P(A | B) und P(B | A) sind verschiedene Anteile: „krank unter den Positiven“ ist etwas anderes als „positiv unter den Kranken“. Bei seltenen Ursachen liegen sie weit auseinander.',
    wrongLaw: asLatex('P(K\\mid T)=P(T\\mid K)'),
    correctLaw: asLatex('P(K\\mid T)=\\frac{P(K)\\cdot P(T\\mid K)}{P(T)}'),
    remediationSkills: [stSkill('bayes')],
  },
  (n) => {
    // P(A|B) → P(B|A) auf Symbolebene
    if (isP(n)) {
      const p = parseProbExpr(n.name);
      return p?.given ? [{ buggy: sym(probName({ event: p.given, given: p.event })), correct: n }] : [];
    }
    // Bayes-Bruch: Zähler P(K)·P(T|K) → nur P(T|K)
    if (isOp(n, 'Divide') && isOp(n.args[0]!, 'Multiply')) {
      const cond = n.args[0].args.find((f) => isP(f) && /\\mid/.test(f.name));
      return cond ? [{ buggy: cond, correct: n }] : [];
    }
    return [];
  },
);

export const conditionalAsJoint = pattern(
  'conditional-as-joint',
  'probability',
  {
    title: 'Nicht durch die Bedingung geteilt',
    misconception: 'Bei „unter der Bedingung A“ ist A die neue Gesamtheit: Der Anteil P(A ∩ B) muss noch durch P(A) geteilt werden.',
    wrongLaw: asLatex('P(B\\mid A)=P(A\\cap B)'),
    correctLaw: asLatex('P(B\\mid A)=\\frac{P(A\\cap B)}{P(A)}'),
    remediationSkills: [stSkill('conditional')],
  },
  (n) => {
    if (!isOp(n, 'Divide')) return [];
    const [top] = n.args as [ExprNode, ExprNode];
    const probLike = isP(top) || (isOp(top, 'Multiply') && top.args.some(isP));
    return probLike ? [{ buggy: top, correct: n }] : [];
  },
);

export const independentVsDisjoint = pattern(
  'independent-vs-disjoint',
  'probability',
  {
    title: 'Unabhängig mit unvereinbar verwechselt',
    misconception: 'Unvereinbar heißt: A und B können nicht zusammen eintreten (P(A ∩ B) = 0). Unabhängig heißt: A verrät nichts über B (P(A ∩ B) = P(A) · P(B)). Das ist fast das Gegenteil.',
    wrongLaw: asLatex('A,B\\text{ unabhängig}\\Rightarrow P(A\\cap B)=0'),
    correctLaw: asLatex('A,B\\text{ unabhängig}\\Rightarrow P(A\\cap B)=P(A)\\cdot P(B)'),
    remediationSkills: [stSkill('independence')],
  },
  (n) => (isOp(n, 'Multiply') && n.args.length === 2 && n.args.every(isP) ? [{ buggy: num(0), correct: n }] : []),
);

export const expectationUnweighted = pattern(
  'expectation-unweighted',
  'probability',
  {
    title: 'Erwartungswert ohne Gewichte',
    misconception: 'Der Erwartungswert ist ein gewichteter Mittelwert: Jeder Wert zählt so stark, wie er wahrscheinlich ist. Das einfache Mittel der Werte stimmt nur bei gleich wahrscheinlichen Werten.',
    wrongLaw: asLatex('E(X)=\\frac{x_1+x_2+\\ldots+x_n}{n}'),
    correctLaw: asLatex('E(X)=x_1p_1+x_2p_2+\\ldots+x_np_n'),
    remediationSkills: [stSkill('expectation')],
  },
  (n) => {
    if (!isOp(n, 'Add') || n.args.length < 2) return [];
    const xs = n.args.map((t) => (isOp(t, 'Multiply') && t.args.length === 2 ? numeric(t.args[0]!) : undefined));
    if (xs.some((x) => !x)) return [];
    return [{ buggy: div(add(...xs.map((x) => numR(x!))), num(xs.length)), correct: n }];
  },
);

export const sigmaVsVariance = pattern(
  'sigma-vs-variance',
  'probability',
  {
    title: 'σ und σ² verwechselt',
    misconception: 'Die Varianz σ² hat die Einheit „zum Quadrat“. Die Standardabweichung σ ist ihre Wurzel – erst mit σ werden Bereiche wie μ ± 2σ gebildet.',
    wrongLaw: asLatex('\\sigma=n\\cdot p\\cdot(1-p)'),
    correctLaw: asLatex('\\sigma=\\sqrt{n\\cdot p\\cdot(1-p)}'),
    remediationSkills: [stSkill('sigma-rules'), stSkill('expectation')],
  },
  (n) => (isOp(n, 'Sqrt') ? [{ buggy: n.args[0]!, correct: n }] : []),
);

export const binomCoefficientMissing = pattern(
  'binom-coefficient-missing',
  'probability',
  {
    title: 'Binomialkoeffizient vergessen',
    misconception: 'p^k(1 − p)^{n−k} ist die Wahrscheinlichkeit EINES Pfades mit k Treffern. Es gibt aber (n über k) solche Pfade – deshalb mal Binomialkoeffizient.',
    wrongLaw: asLatex('P(X=k)=p^k(1-p)^{n-k}'),
    correctLaw: asLatex('P(X=k)=\\binom{n}{k}p^k(1-p)^{n-k}'),
    remediationSkills: [stSkill('bernoulli')],
  },
  (n) => {
    if (!isOp(n, 'Multiply')) return [];
    const i = n.args.findIndex((a) => isOp(a, 'Binomial'));
    if (i < 0 || n.args.length < 2) return [];
    const rest = n.args.filter((_, j) => j !== i);
    return [{ buggy: rest.length === 1 ? rest[0]! : mul(...rest), correct: n }];
  },
);

export const complementOffByOne = pattern(
  'complement-off-by-one',
  'probability',
  {
    title: 'Gegenereignis um eins verschoben',
    misconception: 'Das Gegenteil von „mindestens 3“ ist „höchstens 2“, nicht „höchstens 3“. Beim Übersetzen in P(X ≤ …) die Grenze genau prüfen.',
    wrongLaw: asLatex('P(X\\ge 3)=1-P(X\\le 3)'),
    correctLaw: asLatex('P(X\\ge 3)=1-P(X\\le 2)'),
    remediationSkills: [stSkill('cumulative')],
  },
  (n) => {
    if (!isP(n)) return [];
    const r = parseRvExpr(n.name);
    if (!r || r.eq || (r.lo && r.hi)) return [];
    const b = r.hi ?? r.lo!;
    const shifted = [-1, 1].map((d) => ({ ...b, value: Q.add(b.value, Q.rat(d)) }));
    return shifted.map((nb) => ({ buggy: sym(rvName(r.hi ? { v: r.v, hi: nb } : { v: r.v, lo: nb })), correct: n }));
  },
);

export const ST_BUG_PATTERNS_7B: readonly BugPattern[] = [
  conditionSwapped,
  conditionalAsJoint,
  independentVsDisjoint,
  expectationUnweighted,
  sigmaVsVariance,
  binomCoefficientMissing,
  complementOffByOne,
];

/* ───────────── Phase 7c: Normalverteilung und Tests ───────────── */

const isNumeric = (e: ExprNode): boolean => numeric(e) !== undefined;
/** (a − b) / c aus Zahlen: so steht der Ansatz für z vor dem Ausrechnen. */
const zParts = (n: ExprNode): { a: ExprNode; b: ExprNode; c: ExprNode } | undefined => {
  if (!isOp(n, 'Divide')) return undefined;
  const [top, c] = n.args as [ExprNode, ExprNode];
  if (!isOp(top, 'Add') || top.args.length !== 2 || !isNumeric(c)) return undefined;
  const [a, nb] = top.args as [ExprNode, ExprNode];
  if (!isNumeric(a) || !isOp(nb, 'Negate') || !isNumeric(nb.args[0]!)) return undefined;
  return { a, b: nb.args[0]!, c };
};

export const zSign = pattern(
  'z-sign',
  'probability',
  {
    title: 'Vorzeichen beim Standardisieren vertauscht',
    misconception: 'z misst, wie viele σ der Wert x von μ entfernt ist – mit Richtung: Liegt x links von μ, ist z negativ. Immer x minus μ rechnen, nie μ minus x.',
    wrongLaw: asLatex('z=\\frac{\\mu-x}{\\sigma}'),
    correctLaw: asLatex('z=\\frac{x-\\mu}{\\sigma}'),
    remediationSkills: [stSkill('normal')],
  },
  (n) => {
    const z = zParts(n);
    return z ? [{ buggy: div(add(z.b, op('Negate', z.a)), z.c), correct: n }] : [];
  },
);

export const zVariance = pattern(
  'z-variance',
  'probability',
  {
    title: 'Beim Standardisieren durch σ² geteilt',
    misconception: 'Gegeben ist oft die Varianz σ² – geteilt wird aber durch die Standardabweichung σ, also durch die Wurzel daraus. Bei V(X) = 16 ist σ = 4.',
    wrongLaw: asLatex('z=\\frac{x-\\mu}{\\sigma^2}'),
    correctLaw: asLatex('z=\\frac{x-\\mu}{\\sigma}'),
    remediationSkills: [stSkill('normal'), stSkill('sigma-rules')],
  },
  (n) => {
    const z = zParts(n);
    const c = z && intOf(z.c);
    return z && c !== undefined && c >= 2 && c <= 40 ? [{ buggy: div(add(z.a, op('Negate', z.b)), num(c * c)), correct: n }] : [];
  },
);

export const phiNegative = pattern(
  'phi-negative',
  'probability',
  {
    title: 'Φ(−z) als −Φ(z) gerechnet',
    misconception: 'Eine Wahrscheinlichkeit ist nie negativ. Die Glockenkurve ist symmetrisch: Die Fläche links von −z ist so groß wie die Fläche rechts von z, also 1 − Φ(z).',
    wrongLaw: asLatex('\\Phi(-z)=-\\Phi(z)'),
    correctLaw: asLatex('\\Phi(-z)=1-\\Phi(z)'),
    remediationSkills: [stSkill('normal-phi')],
  },
  (n) => {
    if (!isOp(n, 'Phi')) return [];
    // der Ansatz steht oft noch als (x − μ)/σ da: Wert des Arguments ausrechnen
    const v = evaluate(n.args[0]!, {});
    const z = v?.exact ? v.value : undefined;
    return z && z.num < 0 ? [{ buggy: op('Negate', op('Phi', numR(Q.neg(z)))), correct: n }] : [];
  },
);

export const phiIntervalAdd = pattern(
  'phi-interval-add',
  'probability',
  {
    title: 'Φ-Werte eines Intervalls addiert',
    misconception: 'Φ(b) ist die ganze Fläche links von b. Davon wird die Fläche links von a abgezogen – übrig bleibt der Streifen zwischen a und b.',
    wrongLaw: asLatex('P(a\\le X\\le b)=\\Phi(z_b)+\\Phi(z_a)'),
    correctLaw: asLatex('P(a\\le X\\le b)=\\Phi(z_b)-\\Phi(z_a)'),
    remediationSkills: [stSkill('normal-phi')],
  },
  (n) => {
    if (!isOp(n, 'Add') || n.args.length !== 2) return [];
    const [u, v] = n.args as [ExprNode, ExprNode];
    return isOp(u, 'Phi') && isOp(v, 'Negate') && isOp(v.args[0]!, 'Phi') ? [{ buggy: add(u, v.args[0]!), correct: n }] : [];
  },
);

const HALF = Q.rat(1, 2);
export const continuityMissing = pattern(
  'continuity-missing',
  'probability',
  {
    title: 'Stetigkeitskorrektur vergessen',
    misconception: 'Bei der Binomialverteilung ist jeder Wert k ein Balken von k − 0,5 bis k + 0,5. „Höchstens k“ reicht deshalb bis k + 0,5, „mindestens k“ beginnt bei k − 0,5.',
    wrongLaw: asLatex('P(X\\le k)\\approx\\Phi\\left(\\frac{k-\\mu}{\\sigma}\\right)'),
    correctLaw: asLatex('P(X\\le k)\\approx\\Phi\\left(\\frac{k+0{,}5-\\mu}{\\sigma}\\right)'),
    remediationSkills: [stSkill('normal-approx')],
  },
  (n) => {
    if (!isOp(n, 'Phi') || !isOp(n.args[0]!, 'Divide')) return [];
    const [top, c] = n.args[0].args as [ExprNode, ExprNode];
    if (!isOp(top, 'Add') || top.args.length !== 3) return [];
    const i = top.args.findIndex((t) => {
      const v = numeric(t);
      return !!v && Q.eq(Q.abs(v), HALF);
    });
    if (i < 0) return [];
    return [{ buggy: op('Phi', div(add(...top.args.filter((_, j) => j !== i)), c)), correct: n }];
  },
);

export const pointZero = pattern(
  'point-zero',
  'probability',
  {
    title: 'P(X = k) = 0 bei der Binomialnäherung',
    misconception: 'Bei einer stetigen Zufallsgröße hat ein einzelner Wert die Wahrscheinlichkeit 0. Die Binomialverteilung ist aber diskret: Der Wert k ist der Streifen von k − 0,5 bis k + 0,5.',
    wrongLaw: asLatex('P(X=k)=0'),
    correctLaw: asLatex('P(X=k)\\approx\\Phi(z_{k+0{,}5})-\\Phi(z_{k-0{,}5})'),
    remediationSkills: [stSkill('normal-approx')],
  },
  (n) => {
    if (!isOp(n, 'Add') || n.args.length !== 2) return [];
    const [u, v] = n.args as [ExprNode, ExprNode];
    if (!isOp(u, 'Phi') || !isOp(v, 'Negate') || !isOp(v.args[0]!, 'Phi')) return [];
    // nur ein schmaler Streifen (ein Balken) – nicht jedes Intervall
    const strip = (e: ExprNode): boolean => isOp(e, 'Divide') && isOp(e.args[0]!, 'Add') && e.args[0].args.some((t) => {
      const x = numeric(t);
      return !!x && Q.eq(Q.abs(x), HALF);
    });
    return strip(u.args[0]!) && strip(v.args[0].args[0]!) ? [{ buggy: num(0), correct: n }] : [];
  },
);

/** Fehlerbilder ohne Termumformung: erkannt über Auswahl-Optionen und Tabellenzellen. */
const choicePattern = (slug: string, p: Omit<BugPattern, 'id' | 'mutate' | 'category' | 'applicableTo'>): BugPattern => pattern(slug, 'probability', p, () => []);

export const hypothesesSwapped = choicePattern('hypotheses-swapped', {
  title: 'H₀ und H₁ vertauscht',
  misconception: 'Was man nachweisen will, kommt in H₁ – nur H₀ kann abgelehnt werden. Wer eine Behauptung widerlegen will, setzt sie in H₀.',
  wrongLaw: asLatex('H_0:\\ \\text{das, was man zeigen will}'),
  correctLaw: asLatex('H_1:\\ \\text{das, was man zeigen will}'),
  remediationSkills: [stSkill('hypotheses')],
});

export const alphaNotHalved = choicePattern('alpha-not-halved', {
  title: 'α beim zweiseitigen Test nicht halbiert',
  misconception: 'Beim zweiseitigen Test wird an beiden Rändern abgelehnt. Bekäme jeder Rand das ganze α, wäre das Risiko doppelt so groß wie erlaubt. Deshalb gilt je Rand nur α/2, bei 5 % also μ ± 1,96σ statt μ ± 1,64σ.',
  wrongLaw: asLatex('\\mu\\pm 1{,}64\\sigma\\ \\text{bei }5\\,\\%'),
  correctLaw: asLatex('\\mu\\pm 1{,}96\\sigma\\ \\text{bei }5\\,\\%'),
  remediationSkills: [stSkill('test-sigma')],
});

export const alphaPoint = choicePattern('alpha-point', {
  title: 'Mit P(X = k) statt P(X ≥ k) getestet',
  misconception: 'Das Signifikanzniveau begrenzt die Wahrscheinlichkeit des ganzen Ablehnungsbereichs, also aller Werte ab k zusammen – nicht nur des einzelnen Werts k.',
  wrongLaw: asLatex('P(X=k)\\le\\alpha'),
  correctLaw: asLatex('P(X\\ge k)\\le\\alpha'),
  remediationSkills: [stSkill('test-table')],
});

export const errorTypesSwapped = choicePattern('error-types-swapped', {
  title: 'Fehler 1. und 2. Art vertauscht',
  misconception: 'Fehler 1. Art: H₀ stimmt, wird aber abgelehnt (Wahrscheinlichkeit höchstens α). Fehler 2. Art: H₀ ist falsch, wird aber beibehalten (β).',
  wrongLaw: asLatex('\\text{1. Art: } H_0 \\text{ falsch, beibehalten}'),
  correctLaw: asLatex('\\text{1. Art: } H_0 \\text{ wahr, abgelehnt}'),
  remediationSkills: [stSkill('test-errors')],
});

export const inequalityDirection = choicePattern('inequality-direction', {
  title: 'Beim Mindestumfang die Ungleichung falsch herum',
  misconception: '„Mindestens ein Treffer mit 95 %“ heißt: „kein Treffer“ darf höchstens 5 % haben. Gesucht ist das kleinste n mit (1 − p)ⁿ ≤ 0,05.',
  wrongLaw: asLatex('(1-p)^n\\ge 0{,}05'),
  correctLaw: asLatex('(1-p)^n\\le 0{,}05'),
  remediationSkills: [stSkill('sample-size')],
});

export const ST_BUG_PATTERNS_7C: readonly BugPattern[] = [
  zSign,
  zVariance,
  phiNegative,
  phiIntervalAdd,
  continuityMissing,
  pointZero,
  hypothesesSwapped,
  alphaNotHalved,
  alphaPoint,
  errorTypesSwapped,
  inequalityDirection,
];

export const ST_BUG_PATTERNS: readonly BugPattern[] = [...ST_BUG_PATTERNS_7A, ...ST_BUG_PATTERNS_7B, ...ST_BUG_PATTERNS_7C, ...ST_EXTRA_PATTERNS];
