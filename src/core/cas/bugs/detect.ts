/**
 * Semantische Fehlerdiagnose: Welches Fehlermuster erklärt den falschen Schritt?
 * Für jede Mutation m der Vorzeile: ist m.result ≡ aktuelle Zeile?
 *  - strukturell gleich nach normalize()  → confidence 1
 *  - nur numerisch äquivalent             → confidence 0.8
 *    (Lernende haben nach dem Fehler noch korrekt weitergerechnet)
 */
import { equals } from '../../math/ast';
import { toLatex } from '../../math/latex';
import { normalize, tidy, tidyStructure } from '../../math/normalize';
import { asLatex, type DomainSpec, type ExprNode, type LineKind } from '../../math/types';
import { checkEquivalence } from '../equivalence';
import type { BugExplanation, BugMatch, BugMutation, BugPattern } from '../types';

const MAX_MUTATIONS_PER_PATTERN = 60;

export function explainMutation(pattern: BugPattern, m: BugMutation, keepStructure = false): BugExplanation {
  const before = toLatex(m.before);
  const t = keepStructure ? tidyStructure : tidy;
  return {
    short: pattern.misconception,
    wrong: asLatex(`${before}\\neq ${toLatex(t(m.buggy))}`),
    right: m.correct ? asLatex(`${before}=${toLatex(t(m.correct))}`) : pattern.correctLaw,
  };
}

export function detectBugs(
  previous: ExprNode,
  current: ExprNode,
  kind: LineKind,
  patterns: readonly BugPattern[],
  domain: DomainSpec,
): BugMatch[] {
  const target = normalize(current);
  const best = new Map<string, BugMatch>();
  // Aussagen kosten je Vergleich eine Lösungsmengen-Berechnung → Budget
  const statement = kind !== 'expression';
  let budget = statement ? 40 : Infinity;

  for (const pattern of patterns) {
    if (!pattern.applicableTo.includes(kind)) continue;
    for (const m of pattern.mutate(previous).slice(0, statement ? 12 : MAX_MUTATIONS_PER_PATTERN)) {
      let confidence = 0;
      if (equals(normalize(m.result), target)) confidence = 1;
      else if (!m.exact && budget-- > 0) {
        const eq = checkEquivalence(m.result, current, { domain, samples: 10 });
        if (eq.relation === 'equivalent' || eq.relation === 'equivalent-restricted') confidence = 0.8;
      }
      const prev = best.get(pattern.id);
      if (confidence > 0 && (!prev || confidence > prev.confidence)) {
        best.set(pattern.id, { mutation: m, confidence, explanation: explainMutation(pattern, m, !!domain.bindings) });
      }
      if (confidence === 1) break;
    }
  }
  return [...best.values()].sort((a, b) => b.confidence - a.confidence);
}
