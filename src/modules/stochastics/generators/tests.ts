/**
 * Strang G: Hypothesentests (S27–S31) und S32 Exponentialverteilung (Ing.).
 * Kopfrechen-Garantie: Tests mit σ-Regeln nutzen ganzzahlige σ, Tests mit der Tafel nur
 * Tafelwerte (n ∈ {20, 50, 100}, p aus der Tafel); Mindestumfänge entstehen aus Zweierpotenzen
 * oder einer mitgegebenen Potenzliste; die Exponentialverteilung bleibt als Term mit e.
 */
import { rvName, type RvExpr } from '@core/cas/prob/event-expr';
import { tableValue } from '@core/cas/prob/tables';
import type { CellMistake, TableCell, TaskCore } from '@core/learning/types';
import { add, div, neg, num, numR, pow, sym } from '@core/math/ast';
import * as Q from '@core/math/rational';
import { asLatex, type Rational } from '@core/math/types';
import { stBug, stGen, stSkill } from '../ids';
import { ALL, base, Bindings, dec, m, valueCore, type Spec } from './common';
import { choiceCore, shuffle } from '@core/learning/generator/choice';

const Pr = (r: RvExpr): string => rvName(r);
const le = (k: number): RvExpr => ({ v: 'X', hi: { value: Q.rat(k), strict: false } });
const ge = (k: number): RvExpr => ({ v: 'X', lo: { value: Q.rat(k), strict: false } });
const pTex = (p: Rational): string => dec(p);
const pct = (p: Rational): string => `${dec(Q.mul(p, Q.rat(100))).replace('{,}', ',')} %`;
const d4 = (r: Rational): string => (r.num / r.den).toFixed(4).replace('.', ',');
const cell = (r: Rational, mistakes: readonly CellMistake[] = []): TableCell => ({ answer: r, answerLatex: asLatex(dec(r)), ...(mistakes.length ? { mistakes } : {}) });
const given = (s: string): TableCell => ({ given: asLatex(s) });
const tableTask = (instruction: string, table: NonNullable<TaskCore['table']>): TaskCore => ({ start: sym('T'), instruction, targetForms: [], domain: { variables: [] }, table });
/** Typische Fehlwerte: nur verschiedene, nicht der richtige Wert. */
const mistakesOf = (right: number, xs: readonly (Omit<CellMistake, 'value'> & { readonly at: number })[]): CellMistake[] => {
  const seen = new Set<number>([right]);
  const out: CellMistake[] = [];
  for (const { at, ...mm } of xs) {
    if (seen.has(at) || !Number.isFinite(at)) continue;
    seen.add(at);
    out.push({ ...mm, value: Q.rat(at) });
  }
  return out;
};

/* ───────────── S27 Hypothesen aufstellen ───────────── */

type Side = 'right' | 'left' | 'two';
interface Claim {
  readonly side: Side;
  readonly ps: readonly Rational[];
  readonly text: (p: string) => string;
}

const CLAIMS: readonly Claim[] = [
  { side: 'right', ps: [Q.rat(1, 20), Q.rat(1, 10), Q.rat(1, 5)], text: (p) => `Ein Zulieferer garantiert, dass höchstens ${p} seiner Dichtungen undicht sind. Der Abnehmer vermutet, dass es mehr sind, und will das mit einer Stichprobe belegen.` },
  { side: 'left', ps: [Q.rat(1, 10), Q.rat(1, 5), Q.rat(1, 4)], text: (p) => `Bisher waren ${p} der Schweißnähte fehlerhaft. Nach einer Schulung will der Betrieb nachweisen, dass die Fehlerquote gesunken ist.` },
  { side: 'right', ps: [Q.rat(2, 5), Q.rat(1, 2), Q.rat(3, 5)], text: (p) => `Ein Medikament wirkt bei ${p} der Patienten. Ein Hersteller will nachweisen, dass sein neues Mittel häufiger wirkt.` },
  { side: 'left', ps: [Q.rat(3, 10), Q.rat(2, 5), Q.rat(1, 2)], text: (p) => `Ein Politiker behauptet, mindestens ${p} der Wähler unterstützen ihn. Eine Journalistin will zeigen, dass es weniger sind.` },
  { side: 'two', ps: [Q.rat(1, 2)], text: () => 'Eine Münze soll fair sein. Geprüft wird, ob sie in irgendeine Richtung von „Kopf mit Wahrscheinlichkeit 0,5“ abweicht.' },
  { side: 'two', ps: [Q.rat(1, 5)], text: (p) => `Eine Maschine ist auf einen Anteil von ${p} Teilen der Sorte B eingestellt. Geprüft wird, ob sich die Einstellung verstellt hat – nach oben oder unten.` },
];

const hyp = (side: Side, p: string): { h0: string; h1: string } =>
  side === 'right' ? { h0: `p\\le ${p}`, h1: `p>${p}` } : side === 'left' ? { h0: `p\\ge ${p}`, h1: `p<${p}` } : { h0: `p=${p}`, h1: `p\\ne ${p}` };
const pair = (h: { h0: string; h1: string }) => `${m(`H_0\\colon ${h.h0}`)} und ${m(`H_1\\colon ${h.h1}`)}`;

export const hypothesesGen: Spec = {
  id: stGen('hypotheses'),
  skills: [stSkill('hypotheses')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [stBug('hypotheses-swapped')],
  ...base,
  makeCore(rng, d): TaskCore {
    const c = rng.pick(CLAIMS);
    const p = rng.pick(c.ps);
    const ptex = pTex(p);
    const text = c.text(pct(p));
    const right = hyp(c.side, ptex);
    if (d >= 3 && rng.chance(0.5)) {
      const name: Record<Side, string> = { right: 'rechtsseitig', left: 'linksseitig', two: 'zweiseitig' };
      const where: Record<Side, string> = { right: 'große Trefferzahlen sprechen gegen H₀', left: 'kleine Trefferzahlen sprechen gegen H₀', two: 'zu kleine und zu große Trefferzahlen sprechen gegen H₀' };
      return choiceCore({
        instruction: text,
        question: 'Welche Testart passt, und wo liegt der Ablehnungsbereich?',
        options: shuffle(
          rng,
          (['right', 'left', 'two'] as const).map((s) => ({
            text: `${name[s][0]!.toUpperCase()}${name[s].slice(1)}: ${where[s]}.`,
            correct: s === c.side,
            feedback: s === c.side ? `Richtig: ${pair(right)}.` : `Nein. Was gezeigt werden soll, steht in H₁: ${m(`H_1\\colon ${right.h1}`)}. Der Ablehnungsbereich liegt auf der Seite von H₁.`,
          })),
        ),
        explanation: 'Der Ablehnungsbereich liegt dort, wohin H₁ zeigt: bei p > p₀ rechts, bei p < p₀ links, bei p ≠ p₀ auf beiden Seiten.',
      });
    }
    const swapped = { h0: right.h1, h1: right.h0 };
    const other = c.side === 'two' ? hyp('right', ptex) : hyp(c.side === 'right' ? 'left' : 'right', ptex);
    const third = c.side === 'two' ? hyp('left', ptex) : hyp('two', ptex);
    return choiceCore({
      instruction: text,
      question: 'Welche Hypothesen werden getestet?',
      options: shuffle(rng, [
        { text: pair(right), correct: true, feedback: 'Richtig: Was nachgewiesen werden soll, steht in H₁; H₀ ist das, was widerlegt werden soll.' },
        ...(c.side === 'two' ? [] : [{ text: pair(swapped), correct: false, feedback: 'H₀ und H₁ sind vertauscht. Ein Test kann nur H₀ ablehnen – deshalb kommt das, was gezeigt werden soll, in H₁.', bug: stBug('hypotheses-swapped') }]),
        { text: pair(other), correct: false, feedback: c.side === 'two' ? 'Gesucht ist eine Abweichung in beide Richtungen – das ist ein zweiseitiger Test mit p ≠ p₀.' : 'Die Richtung passt nicht zum Text: Wohin soll die Abweichung gehen, die belegt werden soll?' },
        { text: pair(third), correct: false, feedback: c.side === 'two' ? 'Einseitig wäre nur eine Richtung geprüft – hier zählt jede Abweichung.' : 'Hier ist nur eine Richtung interessant – das ist ein einseitiger Test.' },
      ]),
      explanation: 'Merksatz: Was man zeigen will, kommt in H₁. H₀ ist die Gegenbehauptung, die der Test widerlegen kann.',
    });
  },
};

/* ───────────── S28 Test mit σ-Regeln ───────────── */

const SIGMA_TESTS: readonly { n: number; p: Rational; mu: number; sigma: number }[] = [
  { n: 100, p: Q.rat(1, 2), mu: 50, sigma: 5 },
  { n: 100, p: Q.rat(1, 5), mu: 20, sigma: 4 },
  { n: 400, p: Q.rat(1, 5), mu: 80, sigma: 8 },
  { n: 900, p: Q.rat(1, 10), mu: 90, sigma: 9 },
  { n: 625, p: Q.rat(1, 5), mu: 125, sigma: 10 },
  { n: 1600, p: Q.rat(1, 2), mu: 800, sigma: 20 },
];

/** Signifikanzniveaus mit der passenden σ-Regel; `oneZ` ist der z-Wert, den man ohne α/2 erwischt. */
const LEVELS: readonly { alpha: string; two: boolean; z: number; zTex: string; oneZ: number }[] = [
  { alpha: '5 %', two: true, z: 1.96, zTex: '1{,}96', oneZ: 1.64 },
  { alpha: '10 %', two: true, z: 1.64, zTex: '1{,}64', oneZ: 1.28 },
  { alpha: '1 %', two: true, z: 2.58, zTex: '2{,}58', oneZ: 2.33 },
  { alpha: '5 %', two: false, z: 1.64, zTex: '1{,}64', oneZ: 1.64 },
];

/**
 * Runden zur sicheren Seite: Der Annahmebereich wird nach außen gerundet. Eine größere
 * Annahme heißt kleinere Ablehnung, der Fehler 1. Art bleibt damit unter α.
 * Nach innen gerundet überschreitet er α oft knapp (n = 400, p = 0,2: 5,24 % statt 3,89 %).
 */
const outer = { lo: (x: number) => Math.floor(x + 1e-9), hi: (x: number) => Math.ceil(x - 1e-9) };
const inner = { lo: (x: number) => Math.ceil(x - 1e-9), hi: (x: number) => Math.floor(x + 1e-9) };
const INWARD = 'Angenommen: Du hast nach innen gerundet, manche Kurse machen das so. Sicher unter α bleibst du nur, wenn du den Annahmebereich nach außen rundest. Nach innen gerundet kann das Risiko knapp über α liegen.';

/** Grenze mit sicherer Rundung; der nach innen gerundete Wert gilt ebenfalls, mit Erklärung. */
function boundary(side: 'lo' | 'hi', exact: number, mistakes: readonly (Omit<CellMistake, 'value'> & { readonly at: number })[]): TableCell {
  const right = outer[side](exact);
  const alt = inner[side](exact);
  const wrong = mistakesOf(right, mistakes.filter((x) => x.at !== alt));
  return { ...cell(Q.rat(right), wrong), ...(alt !== right ? { alsoAccepted: [{ value: Q.rat(alt), text: INWARD }] } : {}) };
}

export const sigmaTestGen: Spec = {
  id: stGen('test-sigma'),
  skills: [stSkill('test-sigma')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [stBug('alpha-not-halved')],
  ...base,
  makeCore(rng, d): TaskCore {
    const t = rng.pick(SIGMA_TESTS);
    const lv = rng.pick(d <= 2 ? LEVELS.filter((l) => l.two && l.z === 1.96) : LEVELS);
    const ctx = `Ein Hersteller gibt an, dass ${pct(t.p)} seiner Teile die Sorte A haben. Das wird an ${t.n} zufällig gewählten Teilen geprüft; X ist die Anzahl der Teile der Sorte A.`;
    const given$ = d <= 3 ? ` Unter ${m(`H_0`)} gilt ${m(`\\mu=${t.mu}`)} und ${m(`\\sigma=${t.sigma}`)}.` : ' Berechne zuerst μ und σ unter H₀.';
    const lo = t.mu - lv.z * t.sigma;
    const hi = t.mu + lv.z * t.sigma;
    const f2 = (x: number) => String(Math.round(x * 100) / 100).replace('.', ',');
    const zText = lv.zTex.replace('{,}', ',');
    const corner = asLatex('');
    const colHeads = [asLatex('\\text{von}'), asLatex('\\text{bis}')];
    const rowHeads = [asLatex('\\text{Annahme}')];
    const hints: [string, string] = [
      `Annahmebereich ${lv.two ? `μ ± ${zText}σ` : `bis μ + ${zText}σ`} (σ-Regel für ${lv.two ? 'zweiseitig' : 'einseitig'} ${lv.alpha}).`,
      `μ = ${t.mu}, σ = ${t.sigma}: ${lv.two ? `${f2(lo)} bis ${f2(hi)}` : `bis ${f2(hi)}`}. Zur sicheren Seite runden: Der Annahmebereich wird größer, nie kleiner.`,
    ];
    if (lv.two) {
      const notHalved = `Das ist z = ${String(lv.oneZ).replace('.', ',')} für einen einseitigen Test. Zweiseitig teilt sich ${lv.alpha} auf beide Ränder auf, also gilt z = ${zText}.`;
      const twoSigma = `Das passt zur 2σ-Regel (95,4 %). Für zweiseitig ${lv.alpha} gilt z = ${zText}.`;
      const at = (side: 'lo' | 'hi', z: number) => (side === 'lo' ? t.mu - z * t.sigma : t.mu + z * t.sigma);
      const slips = (side: 'lo' | 'hi') => [
        { at: outer[side](at(side, lv.oneZ)), text: notHalved, bug: stBug('alpha-not-halved') },
        { at: inner[side](at(side, lv.oneZ)), text: notHalved, bug: stBug('alpha-not-halved') },
        { at: at(side, 2), text: twoSigma },
      ];
      return tableTask(`${ctx} Getestet wird ${m(`H_0\\colon p=${pTex(t.p)}`)} zweiseitig auf dem Niveau ${lv.alpha}.${given$} Bestimme den Annahmebereich mit der σ-Regel. Runde auf ganze Zahlen, und zwar zur sicheren Seite.`, {
        corner,
        colHeads,
        rowHeads,
        cells: [[boundary('lo', lo, slips('lo')), boundary('hi', hi, slips('hi'))]],
        hints,
      });
    }
    return tableTask(`${ctx} Ein Kunde vermutet, dass der Anteil größer ist, und testet ${m(`H_0\\colon p\\le ${pTex(t.p)}`)} auf dem Niveau ${lv.alpha}.${given$} Bestimme die obere Grenze des Annahmebereichs mit der σ-Regel. Runde auf eine ganze Zahl, und zwar zur sicheren Seite.`, {
      corner,
      colHeads,
      rowHeads,
      cells: [
        [
          given('0'),
          boundary('hi', hi, [
            { at: outer.hi(t.mu + 1.96 * t.sigma), text: '1,96σ gehört zum zweiseitigen Test mit 5 %. Einseitig 5 % → z = 1,64.' },
            { at: inner.hi(t.mu + 1.96 * t.sigma), text: '1,96σ gehört zum zweiseitigen Test mit 5 %. Einseitig 5 % → z = 1,64.' },
          ]),
        ],
      ],
      hints,
    });
  },
};

/* ───────────── S29 Test mit der Binomialtafel ───────────── */

const TEST_N = [20, 50, 100] as const;
const TEST_P = [0.1, 0.2, 0.25, 0.3, 0.4, 0.5] as const;

/** Kleinstes k mit P(X ≥ k) ≤ α (rechtsseitig) bzw. größtes k mit P(X ≤ k) ≤ α (linksseitig). */
function criticalValue(n: number, p: number, alpha: Rational, side: 'right' | 'left'): number | undefined {
  const F = (k: number) => tableValue(n, p, k);
  if (side === 'right') {
    for (let k = 1; k <= n; k++) if (Q.cmp(Q.sub(Q.ONE, F(k - 1)), alpha) <= 0) return k;
    return undefined;
  }
  let best: number | undefined;
  for (let k = 0; k <= n; k++) if (Q.cmp(F(k), alpha) <= 0) best = k;
  return best;
}

/** k nach dem Fehlbild „P(X = k) ≤ α“ (einzelner Wert statt Randbereich). */
function pointCritical(n: number, p: number, alpha: Rational, side: 'right' | 'left'): number | undefined {
  const F = (k: number) => tableValue(n, p, k);
  const f = (k: number) => Q.sub(F(k), F(k - 1));
  const mu = Math.round(n * p);
  if (side === 'right') {
    for (let k = mu; k <= n; k++) if (Q.cmp(f(k), alpha) <= 0) return k;
    return undefined;
  }
  for (let k = mu; k >= 0; k--) if (Q.cmp(f(k), alpha) <= 0) return k;
  return undefined;
}

export const tableTestGen: Spec = {
  id: stGen('test-table'),
  skills: [stSkill('test-table')],
  modes: ['scratchpad'],
  difficulties: [2, 3, 4, 5],
  provokes: [stBug('alpha-point'), stBug('complement-off-by-one')],
  ...base,
  makeCore(rng, d): TaskCore {
    for (;;) {
      const n = rng.pick(d <= 3 ? TEST_N.filter((x) => x <= 50) : TEST_N);
      const p = rng.pick(TEST_P);
      const alpha = rng.pick(d <= 3 ? [Q.rat(1, 20)] : [Q.rat(1, 20), Q.rat(1, 10)]);
      const side = d <= 2 ? 'right' : rng.pick(['right', 'left'] as const);
      const k = criticalValue(n, p, alpha, side);
      if (k === undefined || k <= 1 || k >= n) continue;
      const F = (j: number) => tableValue(n, p, j);
      const prob = side === 'right' ? Q.sub(Q.ONE, F(k - 1)) : F(k);
      if (Q.isZero(prob)) continue;
      const pk = pointCritical(n, p, alpha, side);
      const ptex = pTex(Q.rat(Math.round(p * 100), 100));
      const claim =
        side === 'right'
          ? `Getestet wird ${m(`H_0\\colon p\\le ${ptex}`)} gegen ${m(`H_1\\colon p>${ptex}`)}`
          : `Getestet wird ${m(`H_0\\colon p\\ge ${ptex}`)} gegen ${m(`H_1\\colon p<${ptex}`)}`;
      const ask = side === 'right' ? 'Ab welcher Anzahl k wird H₀ abgelehnt? Gib das kleinste k und P(X ≥ k) an.' : 'Bis zu welcher Anzahl k wird H₀ abgelehnt? Gib das größte k und P(X ≤ k) an.';
      const next = side === 'right' ? k - 1 : k + 1;
      const nextProb = side === 'right' ? Q.sub(Q.ONE, F(k - 2)) : F(k + 1);
      return tableTask(`Stichprobe mit ${m(`n=${n}`)}, X ist die Anzahl der Treffer. ${claim} auf dem Signifikanzniveau ${m(`\\alpha=${dec(alpha)}`)}. ${ask}`, {
        corner: asLatex(''),
        colHeads: [asLatex('\\text{Wert}')],
        rowHeads: [asLatex(side === 'right' ? '\\text{kleinstes } k' : '\\text{größtes } k'), asLatex(side === 'right' ? 'P(X\\ge k)' : 'P(X\\le k)')],
        cells: [
          [
            cell(Q.rat(k), mistakesOf(k, [
              { at: next, text: `Bei k = ${next} wäre die Irrtumswahrscheinlichkeit ${d4(nextProb)} – größer als α.` },
              { at: side === 'right' ? k + 1 : k - 1, text: `Auch das hält α ein, aber der Ablehnungsbereich soll so groß wie möglich sein: ${side === 'right' ? 'das kleinste' : 'das größte'} passende k.` },
              ...(pk !== undefined ? [{ at: pk, text: 'Hier wurde nur P(X = k) ≤ α geprüft. Entscheidend ist die Wahrscheinlichkeit des ganzen Ablehnungsbereichs.', bug: stBug('alpha-point') }] : []),
            ])),
          ],
          [cell(prob, side === 'right' ? [{ value: F(k - 1), text: 'Das ist P(X ≤ k − 1). Gesucht ist das Gegenereignis: P(X ≥ k) = 1 − P(X ≤ k − 1).', bug: stBug('complement-missing') }, { value: Q.sub(Q.ONE, F(k)), text: 'Das ist 1 − P(X ≤ k) = P(X ≥ k + 1). Das Gegenteil von „mindestens k“ ist „höchstens k − 1“.', bug: stBug('complement-off-by-one') }] : [])],
        ],
        hints: [
          side === 'right' ? 'Der Ablehnungsbereich liegt rechts: P(X ≥ k) = 1 − P(X ≤ k − 1) muss ≤ α sein.' : 'Der Ablehnungsbereich liegt links: P(X ≤ k) muss ≤ α sein – das steht direkt in der Tafel.',
          side === 'right' ? `Suche in der Tafel (n = ${n}, p = ${String(p).replace('.', ',')}) den ersten Wert P(X ≤ k − 1) ≥ ${d4(Q.sub(Q.ONE, alpha))}.` : `Suche in der Tafel (n = ${n}, p = ${String(p).replace('.', ',')}) den letzten Wert P(X ≤ k) ≤ ${d4(alpha)}.`,
        ],
        panel: { kind: 'binomial', n, p },
      });
    }
  },
};

/* ───────────── S30 Fehler 1. und 2. Art, Alternativtest ───────────── */

const ERROR_CASES: readonly { n: number; p0: number; p1: number }[] = [
  { n: 20, p0: 0.2, p1: 0.4 },
  { n: 20, p0: 0.3, p1: 0.5 },
  { n: 50, p0: 0.2, p1: 0.3 },
  { n: 50, p0: 0.3, p1: 0.4 },
  { n: 50, p0: 0.1, p1: 0.2 },
  { n: 100, p0: 0.3, p1: 0.4 },
  { n: 100, p0: 0.2, p1: 0.3 },
];

export const testErrorGen: Spec = {
  id: stGen('test-errors'),
  title: 'Fehler 1. und 2. Art berechnen',
  skills: [stSkill('test-errors')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: [2, 3, 4, 5],
  provokes: [stBug('complement-missing')],
  ...base,
  makeCore(rng, d): TaskCore {
    const cs = rng.pick(ERROR_CASES);
    const k = criticalValue(cs.n, cs.p0, Q.rat(1, 20), 'right')!;
    const p0 = pTex(Q.rat(Math.round(cs.p0 * 100), 100));
    const p1 = pTex(Q.rat(Math.round(cs.p1 * 100), 100));
    const alt = d >= 4;
    const setup = alt
      ? `Alternativtest: Eine Maschine arbeitet entweder richtig (Ausschussquote ${m(`p_0=${p0}`)}) oder verstellt (${m(`p_1=${p1}`)}). In einer Stichprobe von ${cs.n} Teilen ist X die Anzahl der Ausschussteile. Entscheidungsregel: Ab ${k} Ausschussteilen gilt die Maschine als verstellt (${m(`H_0\\colon p=${p0}`)} wird abgelehnt).`
      : `Getestet wird ${m(`H_0\\colon p\\le ${p0}`)} mit ${m(`n=${cs.n}`)}; X ist die Anzahl der Treffer. H₀ wird abgelehnt, wenn ${m(`X\\ge ${k}`)}.`;
    const bind = new Bindings();
    if (rng.chance(0.5)) {
      const F = tableValue(cs.n, cs.p0, k - 1);
      bind.given(Pr(le(k - 1)), F).given(Pr(ge(k)), Q.sub(Q.ONE, F));
      bind.model('alpha', add(num(1), neg(sym(Pr(le(k - 1))))), 'complement');
      return valueCore({
        target: 'alpha',
        instruction: `${setup} Berechne die Wahrscheinlichkeit für den Fehler 1. Art ${m('\\alpha=P(X\\ge ' + k + ')')} unter ${m(`p=${p0}`)}.`,
        bindings: bind,
        quantity: 'probability',
        exact: true,
        params: { table: 'binomial', n: cs.n, p: cs.p0 },
        decimals: true,
      });
    }
    const F1 = tableValue(cs.n, cs.p1, k - 1);
    bind.given(Pr(le(k - 1)), F1).given(Pr({ v: 'X', hi: { value: Q.rat(k), strict: true } }), F1);
    bind.model('beta', sym(Pr(le(k - 1))), 'test-error');
    return valueCore({
      target: 'beta',
      instruction: `${setup} In Wahrheit ist ${m(`p=${p1}`)}. Mit welcher Wahrscheinlichkeit wird H₀ trotzdem beibehalten? Berechne den Fehler 2. Art ${m('\\beta')}.`,
      bindings: bind,
      quantity: 'probability',
      exact: true,
      params: { table: 'binomial', n: cs.n, p: cs.p1 },
      decimals: true,
    });
  },
};

/** S30: Fehlerarten im Sachkontext deuten (Auswahl). */
export const errorMeaningGen: Spec = {
  id: stGen('error-meaning'),
  title: 'Fehlerarten deuten (Auswahl)',
  skills: [stSkill('test-errors')],
  modes: ['scratchpad'],
  difficulties: [2, 3, 4],
  provokes: [stBug('error-types-swapped')],
  ...base,
  makeCore(rng): TaskCore {
    const ctxs = [
      { text: 'Ein Zulieferer garantiert höchstens 10 % undichte Dichtungen (H₀: p ≤ 0,1). Der Abnehmer testet, ob es mehr sind, und schickt die Lieferung bei zu vielen undichten Dichtungen zurück.', wrongReject: 'Die Lieferung wird zurückgeschickt, obwohl höchstens 10 % undicht sind.', wrongKeep: 'Die Lieferung wird angenommen, obwohl mehr als 10 % undicht sind.' },
      { text: 'Eine Schulung soll die Fehlerquote von 20 % senken (H₀: p ≥ 0,2). Nur bei wenigen Fehlern in der Stichprobe wird die Schulung für alle eingeführt.', wrongReject: 'Die Schulung wird eingeführt, obwohl sie die Fehlerquote nicht senkt.', wrongKeep: 'Die Schulung wird nicht eingeführt, obwohl sie die Fehlerquote senkt.' },
      { text: 'Eine Münze gilt als fair (H₀: p = 0,5). Bei auffällig vielen oder wenigen Köpfen wird sie aussortiert.', wrongReject: 'Die Münze wird aussortiert, obwohl sie fair ist.', wrongKeep: 'Die Münze bleibt im Spiel, obwohl sie gezinkt ist.' },
    ] as const;
    const c = rng.pick(ctxs);
    const first = rng.chance(0.5);
    return choiceCore({
      instruction: c.text,
      question: `Was bedeutet hier der Fehler ${first ? '1.' : '2.'} Art?`,
      options: shuffle(rng, [
        { text: first ? c.wrongReject : c.wrongKeep, correct: true, feedback: first ? 'Richtig: Fehler 1. Art heißt, H₀ stimmt, wird aber abgelehnt.' : 'Richtig: Fehler 2. Art heißt, H₀ ist falsch, wird aber beibehalten.' },
        { text: first ? c.wrongKeep : c.wrongReject, correct: false, feedback: first ? 'Das ist der Fehler 2. Art (H₀ falsch, aber beibehalten).' : 'Das ist der Fehler 1. Art (H₀ wahr, aber abgelehnt).', bug: stBug('error-types-swapped') },
        { text: 'Die Entscheidung stimmt mit der Wirklichkeit überein.', correct: false, feedback: 'Dann liegt gar kein Fehler vor.' },
        { text: 'Die Stichprobe war zu klein, um überhaupt zu entscheiden.', correct: false, feedback: 'Ein Test entscheidet immer; die Fehlerarten beschreiben, was dabei schiefgehen kann.' },
      ]),
      explanation: 'Vierfeldertafel: Wirklichkeit (H₀ wahr / falsch) × Entscheidung (abgelehnt / beibehalten). H₀ wahr und abgelehnt: Fehler 1. Art (≤ α). H₀ falsch und beibehalten: Fehler 2. Art (β).',
    });
  },
};

/* ───────────── S31 Mindeststichprobenumfang ───────────── */

/** (1 − p)^n als Dezimalzahl mit 3 Stellen (Potenzliste im Aufgabentext). */
const powDec = (q: number, k: number): string => (q ** k).toFixed(3).replace('.', ',');

function minAtLeastOne(q: number, target: number): number {
  for (let k = 1; k < 200; k++) if (q ** k <= 1 - target + 1e-12) return k;
  return 200;
}

export const sampleSizeGen: Spec = {
  id: stGen('sample-size'),
  skills: [stSkill('sample-size')],
  modes: ['scratchpad'],
  difficulties: ALL,
  provokes: [stBug('inequality-direction')],
  ...base,
  makeCore(rng, d): TaskCore {
    if (d <= 3 || rng.chance(0.5)) {
      const p = d <= 2 ? 0.5 : rng.pick([0.5, 0.2, 0.1]);
      const target = rng.pick(p === 0.5 ? [0.9, 0.95, 0.99, 0.999] : [0.9, 0.95, 0.99]);
      const q = 1 - p;
      const nn = minAtLeastOne(q, target);
      const qTex = String(q).replace('.', '{,}');
      const helper = p === 0.5 ? '' : ` Hilfe: ${[nn - 2, nn - 1, nn, nn + 1].map((k) => m(`${qTex}^{${k}}\\approx ${powDec(q, k).replace(',', '{,}')}`)).join(', ')}.`;
      const pText = String(p).replace('.', ',');
      return tableTask(
        `Bei jedem Versuch tritt unabhängig mit Wahrscheinlichkeit ${pText} ein Treffer auf. Wie viele Versuche braucht man mindestens, damit mit mindestens ${String(target * 100).replace('.', ',')} % Wahrscheinlichkeit mindestens ein Treffer dabei ist?${helper}`,
        {
          corner: asLatex(''),
          colHeads: [asLatex('\\text{mindestens}')],
          rowHeads: [asLatex('n')],
          cells: [
            [
              cell(Q.rat(nn), mistakesOf(nn, [
                { at: nn - 1, text: `Bei n = ${nn - 1} ist ${qTex.replace('{,}', ',')}^${nn - 1} ≈ ${powDec(q, nn - 1)} noch größer als ${String(Math.round((1 - target) * 1000) / 1000).replace('.', ',')}. Gesucht ist das kleinste n mit (1 − p)ⁿ ≤ 1 − P.`, bug: stBug('inequality-direction') },
              ])),
            ],
          ],
          hints: [`Gegenereignis: „kein Treffer“ hat die Wahrscheinlichkeit ${qTex.replace('{,}', ',')}ⁿ. Das muss ≤ ${String(Math.round((1 - target) * 1000) / 1000).replace('.', ',')} sein.`, `Probiere n: ${qTex.replace('{,}', ',')}^${nn - 1} ≈ ${powDec(q, nn - 1)}, ${qTex.replace('{,}', ',')}^${nn} ≈ ${powDec(q, nn)}.`],
        },
      );
    }
    const cases = [
      { p: '0,5', s: 0.5, eps: '0,1', e: 0.1 },
      { p: '0,5', s: 0.5, eps: '0,05', e: 0.05 },
      { p: '0,5', s: 0.5, eps: '0,04', e: 0.04 },
      { p: '0,2', s: 0.4, eps: '0,1', e: 0.1 },
      { p: '0,2', s: 0.4, eps: '0,08', e: 0.08 },
      { p: '0,2', s: 0.4, eps: '0,05', e: 0.05 },
    ];
    const c = rng.pick(cases);
    const root = Math.round((2 * c.s) / c.e);
    const nn = root * root;
    return tableTask(
      `Ein Anteil von etwa ${c.p} soll durch eine Umfrage geschätzt werden. Die relative Häufigkeit soll mit etwa 95,4 % Wahrscheinlichkeit (2σ-Regel) höchstens ${c.eps} vom wahren Anteil abweichen. Wie groß muss n mindestens sein? Es gilt ${m(`2\\cdot\\sqrt{\\frac{p(1-p)}{n}}\\le ${c.eps.replace(',', '{,}')}`)}.`,
      {
        corner: asLatex(''),
        colHeads: [asLatex('\\text{mindestens}')],
        rowHeads: [asLatex('n')],
        cells: [[cell(Q.rat(nn), mistakesOf(nn, [{ at: root, text: `Das ist √n. Die Ungleichung ergibt √n ≥ ${root} – zum Schluss noch quadrieren.` }, { at: Math.round(nn / 4), text: 'Hier fehlt der Faktor 2 aus der 2σ-Regel (er wird beim Quadrieren zu 4).' }]))]],
        hints: [`√(p(1 − p)) = ${String(c.s).replace('.', ',')}. Nach √n umstellen: √n ≥ 2 · ${String(c.s).replace('.', ',')} : ${c.eps}.`, `√n ≥ ${root}, also n ≥ ${root}².`],
      },
    );
  },
};

/* ───────────── S32 Exponentialverteilung (Ing.) ───────────── */

const E = { kind: 'const', name: 'ExponentialE' } as const;

export const exponentialGen: Spec = {
  id: stGen('exponential'),
  skills: [stSkill('exponential')],
  modes: ['scratchpad', 'blitz'],
  difficulties: ALL,
  provokes: [stBug('complement-missing')],
  ...base,
  makeCore(rng, d): TaskCore {
    const lambda = rng.pick([Q.rat(1, 2), Q.rat(1, 4), Q.rat(1, 5), Q.rat(1, 10)]);
    const lt = rng.pick([Q.rat(1, 2), Q.ONE, Q.rat(2)]);
    const t = Q.div(lt, lambda)!;
    const tT = dec(t).replace('{,}', ',');
    const text = `Die Lebensdauer T eines Lagers (in Jahren) ist exponentialverteilt mit der Ausfallrate ${m(`\\lambda=${dec(lambda)}`)} pro Jahr.`;
    const bind = new Bindings();
    const kind = d <= 1 ? 'le' : d === 2 ? rng.pick(['le', 'mean'] as const) : d === 3 ? rng.pick(['le', 'gt', 'mean'] as const) : rng.pick(['gt', 'memoryless', 'le'] as const);
    const tail = pow(E, numR(Q.neg(lt)));
    const le$: RvExpr = { v: 'T', hi: { value: t, strict: false } };
    const gt$: RvExpr = { v: 'T', lo: { value: t, strict: true } };
    if (kind === 'mean') {
      bind.model('E(T)', div(num(1), numR(lambda)), 'exponential');
      return valueCore({ target: 'E(T)', instruction: `${text} Berechne die mittlere Lebensdauer ${m('E(T)=\\frac{1}{\\lambda}')}.`, bindings: bind, quantity: 'number', exact: true });
    }
    if (kind === 'le') {
      bind.termModel(Pr(le$), add(num(1), neg(tail)), 'exponential');
      return valueCore({ target: Pr(le$), instruction: `${text} Wie wahrscheinlich fällt es in den ersten ${tT} Jahren aus? Berechne ${m(Pr(le$))}; ein Term mit e genügt.`, bindings: bind, quantity: 'probability', exact: false });
    }
    const s = rng.pick([1, 2, 3]);
    bind.termModel(Pr(gt$), tail, kind === 'memoryless' ? 'memoryless' : 'exponential');
    const instruction =
      kind === 'memoryless'
        ? `${text} Ein Lager läuft schon seit ${s} Jahr${s === 1 ? '' : 'en'} ohne Ausfall. Wie wahrscheinlich hält es noch mehr als ${tT} weitere Jahre? Die Exponentialverteilung „vergisst“ das Alter: Gesucht ist ${m(Pr(gt$))}; ein Term mit e genügt.`
        : `${text} Wie wahrscheinlich hält es länger als ${tT} Jahre? Berechne ${m(Pr(gt$))}; ein Term mit e genügt.`;
    return valueCore({ target: Pr(gt$), instruction, bindings: bind, quantity: 'probability', exact: false });
  },
};

export { criticalValue };
