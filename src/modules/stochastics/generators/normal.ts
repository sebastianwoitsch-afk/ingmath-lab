/**
 * Strang F: Normalverteilung. Kopfrechen-Garantie: Grenzen liegen auf μ + z·σ mit
 * z aus {0,5; 1; 1,5; 2; 2,5} (oder Tafel-Quantilen), σ ist glatt, z hat höchstens zwei
 * Nachkommastellen – die Φ-Werte kommen exakt aus der Tafel (4 Stellen).
 */
import { rvName, type RvExpr } from '@core/cas/prob/event-expr';
import type { Rng, TaskCore } from '@core/learning/types';
import { add, div, mul, neg, num, numR, op, sym } from '@core/math/ast';
import { phiValue, QUANTILES } from '@core/math/normal';
import * as Q from '@core/math/rational';
import type { ExprNode, Rational } from '@core/math/types';
import { stBug, stGen, stSkill } from '../ids';
import { ALL, base, Bindings, dec, m, valueCore, type Spec } from './common';
import { choiceCore, shuffle } from '@core/learning/generator/choice';

const n = (x: number): ExprNode => numR(Q.rat(Math.round(x * 1000), 1000));
const Pr = (r: RvExpr): string => rvName(r);
const bound = (x: Rational, strict: boolean) => ({ value: x, strict });
const leq = (x: Rational, strict = false): RvExpr => ({ v: 'X', hi: bound(x, strict) });
const geq = (x: Rational, strict = false): RvExpr => ({ v: 'X', lo: bound(x, strict) });
const btw = (a: Rational, b: Rational, strict = false): RvExpr => ({ v: 'X', lo: bound(a, strict), hi: bound(b, strict) });

/** Sachsituationen mit glatten μ und σ (σ so, dass μ + z·σ für z = 0,5 … 2,5 glatt ist). */
interface NormalContext {
  readonly text: string;
  readonly unit: string;
  readonly mu: number;
  readonly sigmas: readonly number[];
  readonly what: string;
}

const CONTEXTS: readonly NormalContext[] = [
  { text: 'Die Füllmenge X von Kaffeepackungen (in g) ist normalverteilt', unit: 'g', mu: 500, sigmas: [2, 4, 6, 10], what: 'Packung' },
  { text: 'Der Durchmesser X gedrehter Wellen (in mm) ist normalverteilt', unit: 'mm', mu: 40, sigmas: [0.2, 0.4, 0.6], what: 'Welle' },
  { text: 'Die Brenndauer X von LED-Treibern (in h) ist normalverteilt', unit: 'h', mu: 2000, sigmas: [100, 200, 40], what: 'Treiber' },
  { text: 'Die Körpergröße X junger Erwachsener (in cm) ist normalverteilt', unit: 'cm', mu: 178, sigmas: [6, 8, 4], what: 'Person' },
  { text: 'Die Zugfestigkeit X eines Stahldrahts (in N/mm²) ist normalverteilt', unit: 'N/mm²', mu: 800, sigmas: [20, 40, 10], what: 'Probe' },
];

const Z_STEPS = [0.5, 1, 1.5, 2, 2.5] as const;

const num$ = (x: number): string => dec(Q.rat(Math.round(x * 1000), 1000));
const params = (c: NormalContext, sigma: number): string => `${c.text} mit ${m(`\\mu=${num$(c.mu)}`)} und ${m(`\\sigma=${num$(sigma)}`)}.`;

function pickContext(rng: Rng): { c: NormalContext; sigma: number } {
  const c = rng.pick(CONTEXTS);
  return { c, sigma: rng.pick(c.sigmas) };
}

/** Standardisieren: z = (x − μ)/σ als Ansatz-Term. */
const zTerm = (x: number, mu: number, sigma: number): ExprNode => div(add(n(x), neg(n(mu))), n(sigma));
const phiOf = (x: number, mu: number, sigma: number): ExprNode => op('Phi', zTerm(x, mu, sigma));

/** Alle Schreibweisen (≤ und <, ≥ und >) mit demselben Wert binden – X ist stetig. */
function bindContinuous(bind: Bindings, r: RvExpr, value: Rational, strictToo = true): void {
  bind.given(Pr(r), value);
  if (!strictToo) return;
  const strict = (b?: { value: Rational; strict: boolean }) => b && { value: b.value, strict: !b.strict };
  const alt: RvExpr = { v: r.v, ...(r.lo ? { lo: strict(r.lo)! } : {}), ...(r.hi ? { hi: strict(r.hi)! } : {}) };
  bind.given(Pr(alt), value);
}

/* ───────────── S23 Standardisieren ───────────── */

export const normalStandardizeGen: Spec = {
  id: stGen('normal-standardize'),
  title: 'Standardisieren und Φ ablesen',
  skills: [stSkill('normal')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [stBug('z-sign'), stBug('z-variance')],
  ...base,
  makeCore(rng, d, mode): TaskCore {
    const { c, sigma } = pickContext(rng);
    const bind = new Bindings().given('mu', Q.rat(Math.round(c.mu * 1000), 1000)).given('sigma', Q.rat(Math.round(sigma * 1000), 1000));
    const kind = mode === 'bug-hunt' ? 'z' : d <= 2 ? 'z' : rng.pick(['z', 'z', 'inflection', 'from-z'] as const);
    if (kind === 'inflection') {
      const right = rng.chance(0.5);
      bind.model('x_W', add(n(c.mu), right ? n(sigma) : neg(n(sigma))), 'inflection');
      return valueCore({
        target: 'x_W',
        instruction: `${params(c, sigma)} Die Glockenkurve hat zwei Wendestellen. Gib die ${right ? 'rechte' : 'linke'} Wendestelle ${m('x_W')} an.`,
        bindings: bind,
        quantity: 'number',
        exact: true,
        decimals: true,
      });
    }
    const z = (rng.chance(0.5) ? -1 : 1) * rng.pick(d <= 1 ? [1, 2] : Z_STEPS);
    const x = c.mu + z * sigma;
    if (kind === 'from-z') {
      bind.model('x', add(n(c.mu), mul(n(z), n(sigma))), 'quantile');
      return valueCore({
        target: 'x',
        instruction: `${params(c, sigma)} Welcher Wert x liegt ${num$(Math.abs(z)).replace('{,}', ',')} Standardabweichungen ${z < 0 ? 'unter' : 'über'} dem Erwartungswert? Es gilt ${m(`z=${num$(z)}`)}.`,
        bindings: bind,
        quantity: 'number',
        exact: true,
        decimals: true,
      });
    }
    bind.model('z', zTerm(x, c.mu, sigma), 'standardize');
    return valueCore({
      target: 'z',
      instruction: `${params(c, sigma)} Welcher z-Wert gehört zu ${m(`x=${num$(x)}`)} ${c.unit}? Berechne ${m('z=\\frac{x-\\mu}{\\sigma}')}.`,
      bindings: bind,
      quantity: 'number',
      exact: true,
      decimals: true,
    });
  },
};

/* ───────────── S23 Glockenkurve deuten (Auswahl) ───────────── */

export const normalGraphGen: Spec = {
  id: stGen('normal-graph'),
  title: 'Glockenkurve deuten (Auswahl)',
  skills: [stSkill('normal')],
  modes: ['scratchpad'],
  difficulties: [1, 2, 3],
  provokes: [stBug('sigma-vs-variance')],
  ...base,
  makeCore(rng, d): TaskCore {
    if (d >= 3 && rng.chance(0.5)) {
      const bigger = rng.chance(0.5);
      return choiceCore({
        instruction: `Bei einer normalverteilten Größe wird die Standardabweichung σ ${bigger ? 'größer' : 'kleiner'}, μ bleibt gleich.`,
        question: 'Wie ändert sich die Glockenkurve?',
        options: shuffle(rng, [
          { text: bigger ? 'Sie wird flacher und breiter, das Maximum bleibt bei μ.' : 'Sie wird höher und schmaler, das Maximum bleibt bei μ.', correct: true, feedback: 'Genau: Die Fläche unter der Kurve bleibt immer 1. Wird die Kurve breiter, muss sie niedriger werden.' },
          { text: bigger ? 'Sie wird höher und schmaler.' : 'Sie wird flacher und breiter.', correct: false, feedback: 'Andersherum: σ misst die Streuung. Mehr Streuung heißt breiter – und weil die Fläche 1 bleibt, auch flacher.' },
          { text: `Sie verschiebt sich nach ${bigger ? 'rechts' : 'links'}.`, correct: false, feedback: 'Verschoben wird die Kurve nur durch μ. σ ändert ihre Breite.' },
          { text: `Die Fläche unter der Kurve wird ${bigger ? 'größer' : 'kleiner'}.`, correct: false, feedback: 'Die Fläche unter einer Dichtekurve ist immer 1 – das ist die Gesamtwahrscheinlichkeit.' },
        ]),
        explanation: 'Maximum bei μ, Wendestellen bei μ − σ und μ + σ; die Fläche unter der Kurve ist 1.',
      });
    }
    const { c, sigma } = pickContext(rng);
    const lo = c.mu - sigma;
    const hi = c.mu + sigma;
    const f = (x: number) => num$(x).replace('{,}', ',');
    return choiceCore({
      instruction: `Die Glockenkurve einer normalverteilten Größe (in ${c.unit}) hat ihr Maximum bei ${f(c.mu)} und Wendestellen bei ${f(lo)} und ${f(hi)}.`,
      question: 'Welche Parameter hat die Verteilung?',
      options: shuffle(rng, [
        { text: `${m(`\\mu=${num$(c.mu)}`)}, ${m(`\\sigma=${num$(sigma)}`)}`, correct: true, feedback: 'Richtig: Das Maximum liegt bei μ, die Wendestellen liegen je eine Standardabweichung daneben.' },
        { text: `${m(`\\mu=${num$(c.mu)}`)}, ${m(`\\sigma=${num$(2 * sigma)}`)}`, correct: false, feedback: 'Der Abstand der beiden Wendestellen ist 2σ. σ ist der Abstand einer Wendestelle von μ.' },
        { text: `${m(`\\mu=${num$(c.mu)}`)}, ${m(`\\sigma=${num$(sigma * sigma)}`)}`, correct: false, feedback: 'Das wäre σ² (die Varianz). Die Wendestellen liegen bei μ ± σ, nicht bei μ ± σ².', bug: stBug('sigma-vs-variance') },
        { text: `${m(`\\mu=${num$(lo)}`)}, ${m(`\\sigma=${num$(sigma)}`)}`, correct: false, feedback: 'μ ist die Stelle des Maximums, nicht eine Wendestelle.' },
      ]),
      explanation: 'Maximum bei μ, Wendestellen bei μ ± σ.',
    });
  },
};

/* ───────────── S24 Wahrscheinlichkeiten mit Φ ───────────── */

export const normalPhiGen: Spec = {
  id: stGen('normal-phi'),
  skills: [stSkill('normal-phi')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [stBug('phi-negative'), stBug('phi-interval-add'), stBug('complement-missing'), stBug('z-sign')],
  ...base,
  makeCore(rng, d, mode): TaskCore {
    const { c, sigma } = pickContext(rng);
    const bind = new Bindings().given('mu', Q.rat(Math.round(c.mu * 1000), 1000)).given('sigma', Q.rat(Math.round(sigma * 1000), 1000));
    const zOf = (x: number) => Q.rat(Math.round(((x - c.mu) / sigma) * 100), 100);
    const xr = (x: number) => Q.rat(Math.round(x * 1000), 1000);
    const kinds =
      mode === 'bug-hunt'
        ? (['below', 'between'] as const)
        : d <= 1
          ? (['at-most'] as const)
          : d === 2
            ? (['at-most', 'more'] as const)
            : d === 3
              ? (['below', 'more', 'between'] as const)
              : (['between', 'between', 'below'] as const);
    const kind = rng.pick(kinds);
    const z1 = rng.pick(d <= 2 ? [0.5, 1, 1.5, 2] : Z_STEPS);
    let target: RvExpr;
    let words: string;
    if (kind === 'at-most' || kind === 'more') {
      const x = c.mu + z1 * sigma;
      bindContinuous(bind, leq(xr(x)), phiValue(zOf(x))!);
      if (kind === 'at-most') {
        target = leq(xr(x));
        words = `höchstens ${num$(x)} ${c.unit}`;
        bind.model(Pr(target), phiOf(x, c.mu, sigma), 'normal-cdf');
      } else {
        target = geq(xr(x), true);
        words = `mehr als ${num$(x)} ${c.unit}`;
        bind.model(Pr(leq(xr(x))), phiOf(x, c.mu, sigma), 'normal-cdf');
        bind.model(Pr(target), add(num(1), neg(sym(Pr(leq(xr(x)))))), 'complement');
        bind.given(Pr(geq(xr(x))), bind.value(Pr(target)));
      }
    } else if (kind === 'below') {
      const x = c.mu - z1 * sigma;
      target = leq(xr(x));
      words = `höchstens ${num$(x)} ${c.unit}`;
      bindContinuous(bind, leq(xr(x)), phiValue(zOf(x))!);
      bind.model(Pr(target), phiOf(x, c.mu, sigma), 'normal-cdf');
    } else {
      const a = c.mu - rng.pick(d <= 3 ? [1, 2] : Z_STEPS) * sigma;
      const b = c.mu + z1 * sigma;
      target = btw(xr(a), xr(b));
      words = `zwischen ${num$(a)} und ${num$(b)} ${c.unit}`;
      bindContinuous(bind, leq(xr(a)), phiValue(zOf(a))!);
      bindContinuous(bind, leq(xr(b)), phiValue(zOf(b))!);
      bind.given(Pr(btw(xr(a), xr(b), true)), Q.sub(phiValue(zOf(b))!, phiValue(zOf(a))!));
      bind.model(Pr(target), add(phiOf(b, c.mu, sigma), neg(phiOf(a, c.mu, sigma))), 'normal-interval');
    }
    return valueCore({
      target: Pr(target),
      instruction: `${params(c, sigma)} Mit welcher Wahrscheinlichkeit misst eine zufällig gewählte ${c.what} ${words}? Berechne ${m(Pr(target))} mit der Φ-Tafel.`,
      bindings: bind,
      quantity: 'probability',
      exact: true,
      params: { table: 'phi' },
      decimals: true,
    });
  },
};

/* ───────────── S25 Rückwärts: Grenze, μ oder σ ───────────── */

/** Anteile, deren z exakt in der Tafel steht: 1 − Φ(z). */
const TAILS: readonly { z: number; pct: string }[] = [
  { z: 1, pct: '15,87' },
  { z: 1.5, pct: '6,68' },
  { z: 1.96, pct: '2,5' },
  { z: 2, pct: '2,28' },
  { z: 2.5, pct: '0,62' },
];

export const normalQuantileGen: Spec = {
  id: stGen('normal-quantile'),
  skills: [stSkill('normal-quantile')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: [2, 3, 4, 5],
  provokes: [stBug('z-sign')],
  ...base,
  makeCore(rng, d): TaskCore {
    const { c, sigma } = pickContext(rng);
    const bind = new Bindings();
    const kind = d <= 3 ? 'bound' : rng.pick(['bound', 'mu', 'sigma'] as const);
    if (kind === 'bound') {
      const q = rng.pick(QUANTILES);
      const z = Q.toNumber(q.z);
      const upper = rng.chance(0.5);
      bind.given('mu', Q.rat(Math.round(c.mu * 1000), 1000)).given('sigma', Q.rat(Math.round(sigma * 1000), 1000)).given('z', upper ? q.z : Q.neg(q.z));
      bind.model('x', add(n(c.mu), mul(upper ? n(z) : n(-z), n(sigma))), 'quantile');
      return valueCore({
        target: 'x',
        instruction: `${params(c, sigma)} Welcher Wert x wird ${upper ? `von ${q.label} aller Werte nicht überschritten` : `von ${q.label} aller Werte überschritten`}? Lies z aus der Tafel (${m(`\\Phi(z)=${dec(q.p)}`)}) und rechne ${m('x=\\mu+z\\cdot\\sigma')}.`,
        bindings: bind,
        quantity: 'number',
        exact: true,
        approx: Math.max(0.01, sigma * 0.011),
        params: { table: 'phi' },
        decimals: true,
      });
    }
    const t = rng.pick(TAILS);
    const above = rng.chance(0.5);
    const xBound = above ? c.mu + t.z * sigma : c.mu - t.z * sigma;
    if (kind === 'mu') {
      bind.given('sigma', Q.rat(Math.round(sigma * 1000), 1000));
      bind.model('mu', above ? add(n(xBound), neg(mul(n(t.z), n(sigma)))) : add(n(xBound), mul(n(t.z), n(sigma))), 'quantile');
      return valueCore({
        target: 'mu',
        instruction: `${c.text} mit ${m(`\\sigma=${num$(sigma)}`)}. Die Maschine soll so eingestellt werden, dass nur ${t.pct} % aller Werte ${above ? 'über' : 'unter'} ${num$(xBound).replace('{,}', ',')} ${c.unit} liegen. Bestimme ${m('\\mu')} (z aus der Tafel).`,
        bindings: bind,
        quantity: 'number',
        exact: true,
        params: { table: 'phi' },
        decimals: true,
      });
    }
    bind.given('mu', Q.rat(Math.round(c.mu * 1000), 1000));
    const diff = Math.round(Math.abs(xBound - c.mu) * 1000) / 1000;
    bind.model('sigma', div(n(diff), n(t.z)), 'quantile');
    return valueCore({
      target: 'sigma',
      instruction: `${c.text} mit ${m(`\\mu=${num$(c.mu)}`)}. ${t.pct} % aller Werte liegen ${above ? 'über' : 'unter'} ${num$(xBound).replace('{,}', ',')} ${c.unit}. Bestimme ${m('\\sigma')} (z aus der Tafel, dann ${m('z\\cdot\\sigma=x-\\mu')}).`,
      bindings: bind,
      quantity: 'number',
      exact: true,
      params: { table: 'phi' },
      decimals: true,
    });
  },
};

/* ───────────── S26 Binomial durch Normal nähern ───────────── */

/** n, p mit σ ∈ {5, 10}: dann hat (k ± 0,5 − μ)/σ höchstens zwei Nachkommastellen. */
const APPROX: readonly { n: number; p: Rational; mu: number; sigma: number; text: string }[] = [
  { n: 100, p: Q.rat(1, 2), mu: 50, sigma: 5, text: 'Bei einer Umfrage stimmt jede befragte Person unabhängig mit Wahrscheinlichkeit 0,5 zu. X ist die Anzahl der Zustimmungen unter 100 Befragten' },
  { n: 400, p: Q.rat(1, 2), mu: 200, sigma: 10, text: 'Ein Bit wird bei einer Übertragung unabhängig mit Wahrscheinlichkeit 0,5 als 1 gesendet. X ist die Anzahl der Einsen unter 400 Bits' },
  { n: 625, p: Q.rat(1, 5), mu: 125, sigma: 10, text: 'Ein Bauteil ist unabhängig mit Wahrscheinlichkeit 0,2 fehlerhaft. X ist die Anzahl fehlerhafter Bauteile unter 625' },
];

export const normalApproxGen: Spec = {
  id: stGen('normal-approx'),
  title: 'Binomial durch Normal annähern',
  skills: [stSkill('normal-approx')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: [2, 3, 4, 5],
  provokes: [stBug('continuity-missing'), stBug('point-zero')],
  ...base,
  makeCore(rng, d, mode): TaskCore {
    const a = rng.pick(APPROX);
    const bind = new Bindings().given('mu', Q.rat(a.mu)).given('sigma', Q.rat(a.sigma));
    const text = `${a.text} (${m(`\\mu=${a.mu}`)}, ${m(`\\sigma=${a.sigma}`)}).`;
    const kind = mode === 'bug-hunt' ? rng.pick(['at-most', 'point'] as const) : d <= 2 ? 'at-most' : d === 3 ? rng.pick(['at-most', 'at-least'] as const) : rng.pick(['at-least', 'between', 'point'] as const);
    const off = rng.int(1, a.sigma === 5 ? 9 : 18) * (rng.chance(0.5) ? 1 : -1);
    const k = a.mu + off;
    const half = Q.rat(1, 2);
    const cc = (x: number, sign: 1 | -1) => op('Phi', div(add(num(x), numR(sign > 0 ? half : Q.neg(half)), neg(num(a.mu))), num(a.sigma)));
    const phiAt = (x: number) => phiValue(Q.rat(Math.round(((x - a.mu) / a.sigma) * 100), 100))!;
    let target: RvExpr;
    let words: string;
    if (kind === 'at-most') {
      target = leq(Q.rat(k));
      words = `höchstens ${k}`;
      bind.model(Pr(target), cc(k, 1), 'continuity');
      bind.given(Pr(leq(Q.rat(k + 1), true)), phiAt(k + 0.5));
    } else if (kind === 'at-least') {
      target = geq(Q.rat(k));
      words = `mindestens ${k}`;
      bind.model(Pr(leq(Q.rat(k - 1))), cc(k - 1, 1), 'continuity');
      bind.model(Pr(target), add(num(1), neg(sym(Pr(leq(Q.rat(k - 1)))))), 'complement');
      bind.given(Pr(geq(Q.rat(k - 1), true)), bind.value(Pr(target)));
    } else if (kind === 'between') {
      const lo = k - rng.int(3, 8);
      target = btw(Q.rat(lo), Q.rat(k));
      words = `mindestens ${lo} und höchstens ${k}`;
      bind.given(Pr(leq(Q.rat(k))), phiAt(k + 0.5)).given(Pr(leq(Q.rat(lo - 1))), phiAt(lo - 0.5));
      bind.model(Pr(target), add(cc(k, 1), neg(cc(lo, -1))), 'continuity');
    } else {
      target = { v: 'X', eq: Q.rat(k) };
      words = `genau ${k}`;
      bind.model(Pr(target), add(cc(k, 1), neg(cc(k, -1))), 'continuity');
    }
    return valueCore({
      target: Pr(target),
      instruction: `${text} Bestimme näherungsweise mit der Normalverteilung und Stetigkeitskorrektur ${m(Pr(target))}, also die Wahrscheinlichkeit für ${words}.`,
      bindings: bind,
      quantity: 'probability',
      exact: true,
      params: { table: 'phi' },
      decimals: true,
    });
  },
};

/** S26: Ist die Näherung erlaubt? (Laplace-Bedingung σ > 3) */
export const approxConditionGen: Spec = {
  id: stGen('approx-condition'),
  title: 'Laplace-Bedingung prüfen',
  skills: [stSkill('normal-approx')],
  modes: ['scratchpad'],
  difficulties: [2, 3],
  provokes: [stBug('sigma-vs-variance')],
  ...base,
  makeCore(rng): TaskCore {
    const cases = [
      { n: 16, p: Q.rat(1, 2), s: 2 },
      { n: 36, p: Q.rat(1, 2), s: 3 },
      { n: 64, p: Q.rat(1, 2), s: 4 },
      { n: 100, p: Q.rat(1, 10), s: 3 },
      { n: 100, p: Q.rat(1, 5), s: 4 },
      { n: 400, p: Q.rat(1, 10), s: 6 },
      { n: 225, p: Q.rat(1, 5), s: 6 },
    ];
    const cs = rng.pick(cases);
    const ok = cs.s > 3;
    const v = cs.s * cs.s;
    return choiceCore({
      instruction: `X ist binomialverteilt mit ${m(`n=${cs.n}`)} und ${m(`p=${dec(cs.p)}`)}. Darf man X durch eine Normalverteilung nähern?`,
      question: 'Prüfe die Laplace-Bedingung σ > 3.',
      options: shuffle(rng, [
        { text: `${ok ? 'Ja' : 'Nein'}, denn ${m(`\\sigma=\\sqrt{${cs.n}\\cdot ${dec(cs.p)}\\cdot ${dec(Q.sub(Q.ONE, cs.p))}}=${cs.s}`)}${ok ? ' > 3' : ' ist nicht größer als 3'}.`, correct: true, feedback: `Richtig: ${m(`\\sigma^2=n\\cdot p\\cdot(1-p)=${v}`)}, also ${m(`\\sigma=${cs.s}`)}.` },
        { text: `${ok ? 'Nein' : 'Ja'}, denn ${m(`\\sigma=${cs.s}`)}${ok ? ' ist zu klein' : ' reicht'}.`, correct: false, feedback: `Die Bedingung heißt σ > 3. Bei σ = ${cs.s} ist sie ${ok ? 'erfüllt' : 'nicht erfüllt (3 ist nicht größer als 3)'}.` },
        { text: `${v > 3 ? 'Ja' : 'Nein'}, denn ${m(`\\sigma=${v}`)} ${v > 3 ? '> 3' : '≤ 3'}.`, correct: false, feedback: `${v} ist die Varianz σ², nicht σ. Erst die Wurzel ziehen: σ = ${cs.s}.`, bug: stBug('sigma-vs-variance') },
        { text: `Ja, denn ${m(`n=${cs.n}`)} ist größer als 30.`, correct: false, feedback: 'Die Faustregel „n > 30“ reicht nicht: Bei kleinem p ist die Verteilung schief. Entscheidend ist σ > 3.' },
      ]),
      explanation: 'Laplace-Bedingung: σ = √(n·p·(1 − p)) > 3. Dann ist das Histogramm nahezu glockenförmig.',
    });
  },
};
