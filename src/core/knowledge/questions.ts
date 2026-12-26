/**
 * Gesetzeskarten als Wiederholungsfragen. Alle fünf Fragetypen entstehen
 * automatisch aus den Kartendaten – keine handgeschriebenen Fragen.
 *
 *   complete   Formel vervollständigen: linke Seite gegeben, rechte eintippen
 *   condition  Bedingung nennen: richtige Gültigkeitsbedingung unter vier wählen
 *   true-false Wahr oder falsch: echte Aussage oder die „falsche Regel“ eines Fehlermusters
 *   order      Herleitung ordnen: Schritte in die richtige Reihenfolge bringen
 *   apply      Anwenden: einen Schritt mit genau diesem Gesetz ausführen (UI baut die Aufgabe)
 */
import { checkEquivalence } from '../cas/equivalence';
import type { BugPattern } from '../cas/types';
import type { Rng, Rating } from '../learning/types';
import { toLatex } from '../math/latex';
import { asLatex, type ExprNode, type Latex } from '../math/types';
import { claimContext } from './claim-context';
import type { Law } from './types';
import { holdsInRandomSpaces, lawSides } from './verify';

export type LawQuestionKind = 'complete' | 'condition' | 'true-false' | 'order' | 'apply';

export type LawQuestion =
  | { readonly kind: 'complete'; readonly law: Law; readonly given: Latex; readonly joiner: string; readonly expected: ExprNode; readonly answer: Latex }
  | { readonly kind: 'condition'; readonly law: Law; readonly options: readonly { readonly text: string; readonly correct: boolean }[] }
  | { readonly kind: 'true-false'; readonly law: Law; readonly claim: Latex; /** Lage, in der die Aussage gelten soll. */ readonly context?: string; readonly isTrue: boolean; readonly fromBug?: BugPattern }
  | { readonly kind: 'order'; readonly law: Law; readonly steps: readonly { readonly latex: Latex; readonly because: string; readonly index: number }[] }
  | { readonly kind: 'apply'; readonly law: Law };

/** Welche Fragetypen sind für diese Karte möglich? */
export function availableKinds(law: Law, pitfalls: readonly BugPattern[], others: readonly Law[]): LawQuestionKind[] {
  const out: LawQuestionKind[] = [];
  if (lawSides(law, false)) out.push('complete');
  if (others.filter((o) => o.conditionsText !== law.conditionsText).length >= 3) out.push('condition');
  if (law.check !== 'none' || pitfalls.length) out.push('true-false');
  if ((law.derivation?.steps.length ?? 0) >= 3) out.push('order');
  if (law.rules.length) out.push('apply');
  return out;
}

/**
 * Fragetyp passend zum Lernstand: neue Karten erst wiedererkennen (vervollständigen,
 * wahr/falsch), später verstehen (Bedingung, Herleitung, Anwenden). Nie zweimal derselbe Typ hintereinander.
 */
export function chooseKind(available: readonly LawQuestionKind[], reps: number, last: string | undefined, rng: Rng): LawQuestionKind | undefined {
  const early: LawQuestionKind[] = ['complete', 'true-false'];
  const late: LawQuestionKind[] = ['condition', 'order', 'apply', 'complete', 'true-false'];
  const pool = available.filter((k) => (reps < 2 ? early.includes(k) : late.includes(k)));
  const candidates = (pool.length ? pool : [...available]).filter((k) => k !== last);
  const list = candidates.length ? candidates : [...available];
  return list.length ? rng.pick(list) : undefined;
}

const JOINER: Record<string, string> = { identity: '=', equivalence: '\\iff', implication: '\\implies' };

export function buildQuestion(kind: LawQuestionKind, law: Law, ctx: { readonly rng: Rng; readonly pitfalls: readonly BugPattern[]; readonly others: readonly Law[] }): LawQuestion | undefined {
  const { rng } = ctx;
  switch (kind) {
    case 'complete': {
      const sides = lawSides(law, false);
      if (!sides) return undefined;
      return { kind, law, given: asLatex(toLatex(sides[0])), joiner: JOINER[law.check] ?? '=', expected: sides[1], answer: asLatex(toLatex(sides[1])) };
    }
    case 'condition': {
      const wrong = rng.shuffle(ctx.others.filter((o) => o.conditionsText !== law.conditionsText).map((o) => o.conditionsText)).slice(0, 3);
      if (wrong.length < 3) return undefined;
      return { kind, law, options: rng.shuffle([{ text: law.conditionsText, correct: true }, ...wrong.map((text) => ({ text, correct: false }))]) };
    }
    case 'true-false': {
      const bug = ctx.pitfalls.length ? rng.pick(ctx.pitfalls) : undefined;
      const showFalse = !!bug && rng.chance(0.5);
      const context = claimContext(law, showFalse ? bug : undefined);
      return { kind, law, ...(context ? { context } : {}), ...(showFalse ? { claim: bug.wrongLaw, isTrue: false, fromBug: bug } : { claim: law.statement, isTrue: true }) };
    }
    case 'order': {
      const steps = law.derivation?.steps ?? [];
      if (steps.length < 3) return undefined;
      let shuffled = steps.map((s, index) => ({ latex: s.latex, because: s.because, index }));
      for (let i = 0; i < 5 && shuffled.every((s, k) => s.index === k); i++) shuffled = rng.shuffle(shuffled);
      return { kind, law, steps: shuffled };
    }
    case 'apply':
      return { kind, law };
  }
}

/** Antwort für „Formel vervollständigen“ prüfen (Term- oder Aussagengleichheit auf dem Gültigkeitsbereich). */
export function checkCompletion(q: Extract<LawQuestion, { kind: 'complete' }>, answer: ExprNode): boolean {
  if (q.law.check === 'probability') return holdsInRandomSpaces(q.expected, answer);
  const r = checkEquivalence(q.expected, answer, { domain: q.law.conditions, samples: 20 }).relation;
  return r === 'equivalent' || r === 'equivalent-restricted';
}

/** Rating aus Ergebnis und Zeit: sicher und schnell → Leicht, sicher → Gut, mit Fehlversuch → Schwer, falsch → Nochmal. */
export function lawRating(correct: boolean, attempts: number, ms: number): Rating {
  if (!correct) return 1;
  if (attempts > 1) return 2;
  return ms < 8000 ? 4 : 3;
}
