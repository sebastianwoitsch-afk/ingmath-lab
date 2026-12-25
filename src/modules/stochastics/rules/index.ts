/**
 * Regeln der Stochastik.
 *  - Ansatz-Regeln: ersetzen eine gebundene Größe (P(E), N …) durch ihr Modell.
 *    Das Modell steht in der Aufgabe (DomainSpec.bindings); deshalb entstehen die
 *    ausführbaren Fassungen erst pro Aufgabe (strategyFor), die statischen Fassungen
 *    tragen nur Namen und Gesetz für Registry, Hinweise und Wissenskarten.
 *  - Rechenregeln: exakte Bruch-, Potenz-, Fakultäts- und Binomialrechnung mit
 *    Kopfrechen-Grenzen. Große Werte (Lotto, (5/6)^{10}) bleiben als Term stehen.
 */
import { applyEverywhere } from '@core/cas/rules/helpers';
import type { RewriteRule } from '@core/cas/types';
import { add, div, equals, isNum, isOp, mul, neg, num, numR, op } from '@core/math/ast';
import { phiValue } from '@core/math/normal';
import { binomial, factorial } from '@core/math/combinatorics';
import * as Q from '@core/math/rational';
import { asLatex, type DomainSpec, type ExprNode, type Rational } from '@core/math/types';
import { stRule, stSkill } from '../ids';

/** Obergrenzen, bis zu denen ausgerechnet wird (sonst bleibt der Term stehen). */
export const LIMITS = { factorial: 5040, binomial: 5040, power: 1000 } as const;

/* ───────────── Zahlenwerte erkennen ───────────── */

/** Exakter Wert eines „Zahl-Knotens“: Zahl, Bruch aus Zahlen, negierte Zahl. */
export function numeric(e: ExprNode): Rational | undefined {
  if (isNum(e)) return e.value;
  if (isOp(e, 'Divide') && isNum(e.args[0]!) && isNum(e.args[1]!)) return Q.div(e.args[0].value, e.args[1].value);
  if (isOp(e, 'Negate')) {
    const v = numeric(e.args[0]!);
    return v && Q.neg(v);
  }
  return undefined;
}

const safe = <T>(f: () => T): T | undefined => {
  try {
    return f();
  } catch {
    return undefined;
  }
};

/** Zähler/Nenner einer Zahl als (ungekürzter) Bruchknoten. */
const asFraction = (num: number, den: number): ExprNode => (den === 1 ? numR(Q.rat(num)) : div(numR(Q.rat(num)), numR(Q.rat(den))));
const isIntNode = (e: ExprNode): e is Extract<ExprNode, { kind: 'num' }> => isNum(e) && e.value.den === 1;

/* ───────────── Ansatz-Regeln ───────────── */

export type ModelKind =
  | 'laplace'
  | 'complement'
  | 'addition'
  | 'path-product'
  | 'path-sum'
  | 'series'
  | 'parallel'
  | 'product-rule'
  | 'permutation'
  | 'variation'
  | 'combination'
  | 'urn-combination'
  | 'conditional'
  | 'total'
  | 'bayes'
  | 'independence'
  | 'distribution-sum'
  | 'expectation'
  | 'variance'
  | 'bernoulli'
  | 'binomial-mean'
  | 'binomial-sigma'
  | 'sigma-rule'
  | 'table'
  | 'hypergeometric'
  | 'poisson'
  | 'standardize'
  | 'inflection'
  | 'normal-cdf'
  | 'normal-interval'
  | 'quantile'
  | 'continuity'
  | 'test-error'
  | 'exponential'
  | 'memoryless';

interface ModelRuleSpec {
  readonly name: string;
  readonly law: string;
  readonly skill: string;
}

export const MODEL_RULES: Readonly<Record<ModelKind, ModelRuleSpec>> = {
  laplace: { name: 'Laplace: günstige durch mögliche', law: 'P(E)=\\frac{|E|}{|\\Omega|}', skill: 'laplace' },
  complement: { name: 'Gegenereignis', law: 'P(E)=1-P(\\overline{E})', skill: 'events' },
  addition: { name: 'Additionssatz', law: 'P(A\\cup B)=P(A)+P(B)-P(A\\cap B)', skill: 'addition' },
  'path-product': { name: '1. Pfadregel: entlang multiplizieren', law: 'P(A\\cap B)=P(A)\\cdot P(B\\mid A)', skill: 'tree' },
  'path-sum': { name: '2. Pfadregel: Pfade addieren', law: 'P(E)=P(\\text{Pfad}_1)+P(\\text{Pfad}_2)+\\ldots', skill: 'tree' },
  series: { name: 'Reihenschaltung', law: 'R=R_1\\cdot R_2', skill: 'reliability' },
  parallel: { name: 'Parallelschaltung', law: 'R=1-(1-R_1)(1-R_2)', skill: 'reliability' },
  'product-rule': { name: 'Produktregel (Zählprinzip)', law: 'N=n_1\\cdot n_2\\cdot\\ldots\\cdot n_k', skill: 'product-rule' },
  permutation: { name: 'Permutation', law: 'N=n!', skill: 'permutation' },
  variation: { name: 'Variation ohne Wiederholung', law: 'N=\\frac{n!}{(n-k)!}', skill: 'permutation' },
  combination: { name: 'Kombination', law: 'N=\\binom{n}{k}', skill: 'combination' },
  'urn-combination': { name: 'Ziehen ohne Reihenfolge (Lotto-Prinzip)', law: 'P=\\frac{\\binom{M}{k}\\binom{N-M}{n-k}}{\\binom{N}{n}}', skill: 'laplace-combin' },
  conditional: { name: 'Bedingte Wahrscheinlichkeit', law: 'P(B\\mid A)=\\frac{P(A\\cap B)}{P(A)}', skill: 'conditional' },
  total: { name: 'Totale Wahrscheinlichkeit', law: 'P(B)=P(A\\cap B)+P(\\overline{A}\\cap B)', skill: 'fourfold' },
  bayes: { name: 'Satz von Bayes', law: 'P(A\\mid B)=\\frac{P(A)\\cdot P(B\\mid A)}{P(B)}', skill: 'bayes' },
  independence: { name: 'Unabhängige Ereignisse', law: 'P(A\\cap B)=P(A)\\cdot P(B)', skill: 'independence' },
  'distribution-sum': { name: 'Wahrscheinlichkeiten der Werte addieren', law: 'P(X\\le 2)=P(X=0)+P(X=1)+P(X=2)', skill: 'distribution' },
  expectation: { name: 'Erwartungswert', law: 'E(X)=\\sum x_i\\cdot P(X=x_i)', skill: 'expectation' },
  variance: { name: 'Varianz', law: 'V(X)=\\sum (x_i-\\mu)^2\\cdot P(X=x_i)', skill: 'expectation' },
  bernoulli: { name: 'Bernoulli-Formel', law: 'P(X=k)=\\binom{n}{k}p^k(1-p)^{n-k}', skill: 'bernoulli' },
  'binomial-mean': { name: 'Erwartungswert der Binomialverteilung', law: '\\mu=n\\cdot p', skill: 'sigma-rules' },
  'binomial-sigma': { name: 'Standardabweichung der Binomialverteilung', law: '\\sigma=\\sqrt{n\\cdot p\\cdot(1-p)}', skill: 'sigma-rules' },
  'sigma-rule': { name: 'σ-Regel', law: 'P(\\mu-2\\sigma\\le X\\le\\mu+2\\sigma)\\approx 0{,}954', skill: 'sigma-rules' },
  table: { name: 'Wert aus der Binomialtafel', law: 'P(X\\le k)=F(n;p;k)', skill: 'cumulative' },
  hypergeometric: { name: 'Hypergeometrische Verteilung', law: 'P(X=k)=\\frac{\\binom{M}{k}\\binom{N-M}{n-k}}{\\binom{N}{n}}', skill: 'hypergeometric' },
  poisson: { name: 'Poisson-Verteilung', law: 'P(X=k)=\\frac{\\lambda^k}{k!}e^{-\\lambda}', skill: 'poisson' },
  standardize: { name: 'Standardisieren', law: 'z=\\frac{x-\\mu}{\\sigma}', skill: 'normal' },
  inflection: { name: 'Wendestellen der Glockenkurve', law: 'x_W=\\mu\\pm\\sigma', skill: 'normal' },
  'normal-cdf': { name: 'Normalverteilung mit Φ', law: 'P(X\\le b)=\\Phi\\left(\\frac{b-\\mu}{\\sigma}\\right)', skill: 'normal-phi' },
  'normal-interval': { name: 'Intervall: Differenz zweier Φ-Werte', law: 'P(a\\le X\\le b)=\\Phi(z_b)-\\Phi(z_a)', skill: 'normal-phi' },
  quantile: { name: 'Grenze aus dem Quantil', law: 'x=\\mu+z\\cdot\\sigma', skill: 'normal-quantile' },
  continuity: { name: 'Näherung mit Stetigkeitskorrektur', law: 'P(X\\le k)\\approx\\Phi\\left(\\frac{k+0{,}5-\\mu}{\\sigma}\\right)', skill: 'normal-approx' },
  'test-error': { name: 'Fehler 2. Art', law: '\\beta=P_{p_1}(X\\in\\overline{K})', skill: 'test-errors' },
  exponential: { name: 'Exponentialverteilung', law: 'P(T\\le t)=1-e^{-\\lambda t}', skill: 'exponential' },
  memoryless: { name: 'Gedächtnislosigkeit', law: 'P(T>s+t\\mid T>s)=P(T>t)', skill: 'exponential' },
};

const modelRuleId = (k: ModelKind) => stRule(`model-${k}`);

/** Statische Fassung (nur Metadaten): greift nie ohne Aufgabe. */
export const MODEL_RULE_LIST: readonly RewriteRule[] = (Object.keys(MODEL_RULES) as ModelKind[]).map((k) => ({
  id: modelRuleId(k),
  name: MODEL_RULES[k].name,
  law: asLatex(MODEL_RULES[k].law),
  skills: [stSkill(MODEL_RULES[k].skill)],
  apply: () => [],
}));

/** Ausführbare Ansatz-Regeln für eine konkrete Aufgabe (Modelle aus den Bindungen). */
export function modelRulesFor(domain: DomainSpec): RewriteRule[] {
  const bindings = domain.bindings ?? {};
  return (Object.keys(MODEL_RULES) as ModelKind[]).map((k) => {
    const meta = MODEL_RULE_LIST.find((r) => r.id === modelRuleId(k))!;
    return {
      ...meta,
      apply: (ast: ExprNode) =>
        applyEverywhere(ast, meta.id, (n) => {
          if (n.kind !== 'sym') return undefined;
          const b = bindings[n.name];
          return b?.model && b.why === k ? b.model : undefined;
        }),
    };
  });
}

const GIVEN_ID = stRule('given');
/** Statische Fassung: gegebene Wahrscheinlichkeiten einsetzen. */
export const GIVEN_RULE: RewriteRule = { id: GIVEN_ID, name: 'Gegebene Werte einsetzen', law: asLatex('P(A)=0{,}5'), skills: [stSkill('addition')], apply: () => [] };

/** Gegebene Größen (ohne eigenes Modell) durch ihren Wert ersetzen. */
export function givenRuleFor(domain: DomainSpec): RewriteRule {
  const bindings = domain.bindings ?? {};
  return {
    ...GIVEN_RULE,
    apply: (ast: ExprNode) =>
      applyEverywhere(ast, GIVEN_ID, (n) => {
        if (n.kind !== 'sym') return undefined;
        const b = bindings[n.name];
        return b && !b.model ? numR(b.value) : undefined;
      }),
  };
}

/* ───────────── Rechenregeln ───────────── */

const rule = (slug: string, name: string, law: string, skills: string[], local: (n: ExprNode) => ExprNode | undefined): RewriteRule => {
  const id = stRule(slug);
  return { id, name, law: asLatex(law), skills: skills.map(stSkill), apply: (ast) => applyEverywhere(ast, id, local) };
};

/** \frac{7!}{4!} → 7\cdot 6\cdot 5 (höchstens vier Faktoren). */
export const cancelFactorials = rule('cancel-factorials', 'Fakultäten kürzen', '\\frac{n!}{(n-k)!}=n\\cdot(n-1)\\cdot\\ldots\\cdot(n-k+1)', ['permutation'], (n) => {
  if (!isOp(n, 'Divide') || !isOp(n.args[0]!, 'Factorial') || !isOp(n.args[1]!, 'Factorial')) return undefined;
  const [a, b] = [n.args[0].args[0]!, n.args[1].args[0]!];
  if (!isIntNode(a) || !isIntNode(b)) return undefined;
  const k = a.value.num - b.value.num;
  if (k < 1 || k > 4) return undefined;
  const fs = Array.from({ length: k }, (_, i) => num(a.value.num - i));
  return fs.length === 1 ? fs[0]! : mul(...fs);
});

/** Wendet eine lokale Auswertung auf ALLE passenden Stellen in einem Schritt an (\binom{3}{2}\cdot\binom{2}{1} → 3\cdot 2). */
function ruleAll(slug: string, name: string, law: string, skills: string[], local: (n: ExprNode) => ExprNode | undefined): RewriteRule {
  const id = stRule(slug);
  const all = (n: ExprNode): ExprNode => {
    const here = local(n);
    if (here) return here;
    return n.kind === 'op' ? { ...n, args: n.args.map(all) } : n;
  };
  return {
    id,
    name,
    law: asLatex(law),
    skills: skills.map(stSkill),
    apply(ast) {
      const result = all(ast);
      return equals(result, ast) ? [] : [{ ruleId: id, at: [], before: ast, after: result, result }];
    },
  };
}

export const evalFactorial = ruleAll('eval-factorial', 'Fakultät ausrechnen', 'n!=1\\cdot 2\\cdot\\ldots\\cdot n', ['permutation'], (n) => {
  if (!isOp(n, 'Factorial') || !isIntNode(n.args[0]!)) return undefined;
  const f = factorial(n.args[0].value.num);
  return f !== undefined && f <= LIMITS.factorial ? num(f) : undefined;
});

export const evalBinomial = ruleAll('eval-binomial', 'Binomialkoeffizient ausrechnen', '\\binom{n}{k}=\\frac{n!}{k!\\,(n-k)!}', ['combination'], (n) => {
  if (!isOp(n, 'Binomial') || !isIntNode(n.args[0]!) || !isIntNode(n.args[1]!)) return undefined;
  const c = binomial(n.args[0].value.num, n.args[1].value.num);
  return c !== undefined && c <= LIMITS.binomial ? num(c) : undefined;
});

export const evalPower = rule('eval-power', 'Potenz ausrechnen', '\\left(\\frac{a}{b}\\right)^n=\\frac{a^n}{b^n}', ['at-least-once'], (n) => {
  if (!isOp(n, 'Power') || !isIntNode(n.args[1]!)) return undefined;
  const b = numeric(n.args[0]!);
  const k = n.args[1].value.num;
  if (!b || k < 0) return undefined;
  const r = safe(() => Q.powInt(b, k));
  return r && Math.abs(r.num) <= LIMITS.power && r.den <= LIMITS.power ? asFraction(r.num, r.den) : undefined;
});

/** Produkt aus Zahlen/Brüchen → ein (ungekürzter) Bruch: \frac{3}{5}\cdot\frac{2}{4} → \frac{6}{20}. */
export const multiplyNumbers = rule('multiply', 'Brüche multiplizieren', '\\frac{a}{b}\\cdot\\frac{c}{d}=\\frac{a\\cdot c}{b\\cdot d}', ['tree'], (n) => {
  if (!isOp(n, 'Multiply') || n.args.length < 2) return undefined;
  const parts = n.args.map((a) => {
    if (isOp(a, 'Divide') && isIntNode(a.args[0]!) && isIntNode(a.args[1]!)) return { p: a.args[0].value.num, q: a.args[1].value.num };
    const v = numeric(a);
    return v ? { p: v.num, q: v.den } : undefined;
  });
  if (parts.some((x) => !x)) return undefined;
  const p = parts.reduce((s, x) => s * x!.p, 1);
  const q = parts.reduce((s, x) => s * x!.q, 1);
  return Number.isSafeInteger(p) && Number.isSafeInteger(q) && q !== 0 ? asFraction(p, q) : undefined;
});

/** Summe aus Zahlen/Brüchen → gekürzte Zahl. */
export const addNumbers = rule('add', 'Brüche addieren', '\\frac{a}{n}+\\frac{b}{n}=\\frac{a+b}{n}', ['tree'], (n) => {
  if (!isOp(n, 'Add')) return undefined;
  const vs = n.args.map(numeric);
  if (vs.some((v) => !v)) return undefined;
  const s = safe(() => (vs as Rational[]).reduce(Q.add, Q.ZERO));
  return s ? numR(s) : undefined;
});

/** Bruch aus ganzen Zahlen kürzen (oder Nenner 1 weglassen). */
export const reduceFraction = rule('reduce', 'Bruch kürzen', '\\frac{a\\cdot k}{b\\cdot k}=\\frac{a}{b}', ['laplace'], (n) => {
  if (!isOp(n, 'Divide') || !isIntNode(n.args[0]!) || !isIntNode(n.args[1]!)) return undefined;
  const a = n.args[0].value.num;
  const b = n.args[1].value.num;
  if (b === 0) return undefined;
  if (b === 1 || Q.gcd(Math.abs(a), Math.abs(b)) > 1 || b < 0) return numR(Q.rat(a, b));
  return undefined;
});

/** Doppelbruch/Quotient von Brüchen: \frac{\frac{a}{b}}{c} → Zahl. */
export const divideNumbers = rule('divide', 'Durch einen Bruch teilen', '\\frac{a}{b}:\\frac{c}{d}=\\frac{a}{b}\\cdot\\frac{d}{c}', ['laplace-combin'], (n) => {
  if (!isOp(n, 'Divide')) return undefined;
  if (isIntNode(n.args[0]!) && isIntNode(n.args[1]!)) return undefined; // das macht reduceFraction
  const a = numeric(n.args[0]!);
  const b = numeric(n.args[1]!);
  const q = a && b ? Q.div(a, b) : undefined;
  return q ? numR(q) : undefined;
});

/** Wurzel aus einer Quadratzahl: \\sqrt{25} → 5, \\sqrt{\\frac{9}{4}} → \\frac{3}{2}. */
export const evalSqrt = rule('eval-sqrt', 'Wurzel ziehen', '\\sqrt{a^2}=a\\ (a\\ge 0)', ['sigma-rules'], (n) => {
  if (!isOp(n, 'Sqrt')) return undefined;
  const v = numeric(n.args[0]!);
  if (!v || v.num < 0) return undefined;
  const r = Q.nthRoot(v, 2);
  return r.kind === 'exact' ? numR(r.value) : undefined;
});

/** Φ(−z) → 1 − Φ(z): die Tafel enthält nur z ≥ 0. */
export const phiSymmetry = rule('phi-symmetry', 'Symmetrie der Glockenkurve', '\\Phi(-z)=1-\\Phi(z)', ['normal-phi'], (n) => {
  if (!isOp(n, 'Phi')) return undefined;
  const z = numeric(n.args[0]!);
  return z && z.num < 0 ? add(num(1), neg(op('Phi', numR(Q.neg(z))))) : undefined;
});

/** Φ(1{,}5) → 0{,}9332 (alle Stellen in einem Schritt). */
export const evalPhi = ruleAll('eval-phi', 'Wert aus der Φ-Tafel', '\\Phi(1{,}5)=0{,}9332', ['normal-phi'], (n) => {
  if (!isOp(n, 'Phi')) return undefined;
  const z = numeric(n.args[0]!);
  const v = z && z.num >= 0 ? phiValue(z) : undefined;
  return v ? numR(v) : undefined;
});

/** Terme mit e: \\frac{1\\cdot e^{-3}}{1} → e^{-3}. */
export const dropOnes = ruleAll('drop-ones', 'Kürzen und Einsen weglassen', '\\frac{1\\cdot a}{1}=a', ['poisson'], (n) => {
  const one = (x: ExprNode) => isIntNode(x) && x.value.num === 1;
  const strip = (x: ExprNode): ExprNode => {
    if (isOp(x, 'Divide') && one(x.args[1]!) && !isIntNode(x.args[0]!)) return strip(x.args[0]!);
    if (isOp(x, 'Divide') && isIntNode(x.args[1]!) && x.args[1].value.num !== 0 && isOp(x.args[0]!, 'Multiply') && isIntNode(x.args[0].args[0]!) && x.args[0].args.length > 1) {
      // \\frac{216 e^{-6}}{6} → 36 e^{-6}
      const [head, ...tail] = x.args[0].args;
      const q = Q.rat((head as Extract<ExprNode, { kind: 'num' }>).value.num, x.args[1].value.num);
      if (q.den === x.args[1].value.num) return x;
      const top = strip({ ...x.args[0], args: [num(q.num), ...tail] });
      return q.den === 1 ? top : { ...x, args: [top, num(q.den)] };
    }
    if (!isOp(x, 'Multiply')) return x;
    const rest = x.args.filter((a) => !one(a));
    return rest.length === x.args.length || rest.length === 0 ? x : rest.length === 1 ? rest[0]! : { ...x, args: rest };
  };
  const out = strip(n);
  return out === n ? undefined : out;
});

export const ARITHMETIC: readonly RewriteRule[] = [cancelFactorials, evalFactorial, evalSqrt, evalBinomial, evalPower, dropOnes, multiplyNumbers, divideNumbers, addNumbers, reduceFraction, phiSymmetry, evalPhi];

/** Alle Regeln des Moduls (Registry, „Welches Gesetz?“). */
export const ST_RULES: readonly RewriteRule[] = [...MODEL_RULE_LIST, GIVEN_RULE, ...ARITHMETIC];

/** Strategie einer Aufgabe: erst den Ansatz einsetzen, dann exakt rechnen. */
export const strategyFor = (domain: DomainSpec): readonly RewriteRule[] => [...modelRulesFor(domain), givenRuleFor(domain), ...ARITHMETIC];
