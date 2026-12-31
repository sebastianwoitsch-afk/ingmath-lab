import { isStatement, numR, substitute } from '../../math/ast';
import type { DomainSpec, ExprNode } from '../../math/types';
import { checkExpressionEquivalence } from './expression';
import type { EquivalenceOptions, EquivalenceOutcome } from './outcome';
import { checkStatementEquivalence } from './statement';
import { evalFloat } from '../../math/evaluate';
import { compareComplex } from '../../math/complex';
import { comparable } from '../../math/functions';
import { compareOde, type OdeSpec } from '../../math/ode';
import { branches, expandStatement, hasPlusMinus } from '../../math/plusminus';

export type { EquivalenceOptions, EquivalenceOutcome, EquivalenceRelation } from './outcome';

/** Gebundene Größen (P(E) …) durch ihren Wert ersetzen – danach ist der Term eine reine Zahl. */
export function bindValues(e0: ExprNode, domain: DomainSpec): ExprNode {
  const e = comparable(e0, domain);
  const b = domain.bindings;
  if (!b) return e;
  return substitute(e, Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v.term ?? numR(v.value)])));
}

const show = (v: number): string => String(Number(v.toFixed(2))).replace('.', ',').replace('-', '−');
/** Zeilen einer Differenzialgleichung: verglichen werden die Steigungen, die sie verlangen. */
function checkOde(a: ExprNode, b: ExprNode, ode: OdeSpec): EquivalenceOutcome {
  const r = compareOde(a, b, ode);
  const out = (relation: EquivalenceOutcome['relation'], note?: string): EquivalenceOutcome => ({ relation, evidence: { method: 'numeric', samples: r.samples, confidence: 0.99 }, lostPoints: [], ...(note ? { note } : {}) });
  switch (r.relation) {
    case 'equivalent':
      return out('equivalent');
    case 'one-solution':
      return out('lost-solutions', 'Diese Kurve löst die Gleichung, aber sie ist nur eine von vielen. Es fehlt die Konstante C.');
    case 'wrong-start':
      return out('not-equivalent', `Diese Kurve löst die Gleichung, geht aber nicht durch den Anfangspunkt (${show(evalFloat(ode.at!.x, {})!)} | ${show(evalFloat(ode.at!.y, {})!)}).`);
    case 'no-general':
      return out('not-equivalent', ode.at ? 'Schreib zuerst die allgemeine Lösung mit C hin. Erst dann steht fest, welche Zahl C ist.' : 'Hier ist kein Anfangswert gegeben, also bleibt C eine beliebige Zahl.');
    case 'unreadable':
      return out('undecided', 'Diese Zeile kann die App nicht prüfen. Schreib sie als Gleichung mit y′, mit Integralen oder mit y und C.');
    case 'different': {
      const w = r.witness;
      return out('not-equivalent', w ? `Probe im Punkt (${show(w[0])} | ${show(w[1])}): Die Zeile davor verlangt dort die Steigung ${show(w[2])}, deine Zeile ergibt ${show(w[3])}.` : undefined);
    }
  }
}

export function checkEquivalence(rawA: ExprNode, rawB: ExprNode, opts: EquivalenceOptions): EquivalenceOutcome {
  if (opts.domain.ode) return checkOde(rawA, rawB, opts.domain.ode);
  if (opts.domain.complex) {
    const r = compareComplex(rawA, rawB, opts.domain.complex.unknown);
    return { relation: r.relation, evidence: { method: 'numeric', samples: 5, confidence: 0.99 }, lostPoints: [], ...(r.note ? { note: r.note } : {}) };
  }
  let a = bindValues(rawA, opts.domain);
  let b = bindValues(rawB, opts.domain);
  const relA = isStatement(a);
  const relB = isStatement(b);
  if (!relA && !relB) {
    if (hasPlusMinus(a) || hasPlusMinus(b)) return checkPlusMinusTerms(a, b, opts);
    return checkExpressionEquivalence(a, b, opts);
  }
  // Aussage mit ±: zwei Aussagen mit „oder“ (x = a ± b ⇔ x = a + b ∨ x = a − b)
  a = expandStatement(a);
  b = expandStatement(b);
  if (relA !== relB) {
    return {
      relation: 'not-equivalent',
      evidence: { method: 'identical', samples: 0, confidence: 1 },
      lostPoints: [],
      note: relA ? 'Aus der Gleichung ist ein Term geworden.' : 'Aus dem Term ist eine Gleichung geworden.',
    };
  }
  return checkStatementEquivalence(a, b, opts);
}

/**
 * Terme mit ±: Jeder steht für zwei Terme. Äquivalent, wenn die Zweige paarweise übereinstimmen
 * (+ mit + und − mit −, oder über Kreuz – a ± b und −b ± a meinen dasselbe Paar).
 */
function checkPlusMinusTerms(a: ExprNode, b: ExprNode, opts: EquivalenceOptions): EquivalenceOutcome {
  const [a1, a2] = branches(a);
  const [b1, b2] = branches(b);
  const same = (x: ExprNode, y: ExprNode) => checkExpressionEquivalence(x, y, opts);
  const straight = [same(a1, b1), same(a2, b2)];
  if (straight.every((o) => o.relation === 'equivalent')) return straight[0]!;
  const cross = [same(a1, b2), same(a2, b1)];
  if (cross.every((o) => o.relation === 'equivalent')) return cross[0]!;
  const failed = straight.find((o) => o.relation !== 'equivalent')!;
  const pmA = hasPlusMinus(a);
  const pmB = hasPlusMinus(b);
  const note =
    pmA && !pmB ? 'Aus zwei Termen (±) ist einer geworden – ein Zweig ging verloren.' : !pmA && pmB ? 'Aus einem Term sind zwei geworden (±) – sie stimmen nicht beide mit dem vorigen überein.' : 'Mindestens ein Zweig (+ oder −) stimmt nicht mehr.';
  return { ...failed, relation: 'not-equivalent', note };
}
