/**
 * Bewertung einer Mengenzeile (L = … oder D = …) gegen die Ausgangsaussage.
 * Unterscheidet: Scheinlösung behalten, Definitionsmenge missachtet, Lösung vergessen.
 */
import { and, isStatement, numR, op, or, sym, variables } from '../math/ast';
import { expandFunctions } from '../math/functions';
import { asLatex, type DomainSpec, type ExprNode, type MathTerm } from '../math/types';
import { DOMAIN_IGNORED, EXTRANEOUS_KEPT, INTERVAL_BRACKET, SOLUTION_MISSING } from './bugs/library';
import { allowedSet, unknownOf } from './equivalence/statement';
import { difference, intersect, isPoint, subtract, TOL, type IntervalSet } from './solve/intervals';
import { parseSet, setToLatex, SetNotationError, withExactPoints } from './solve/notation';
import { onlyRounded, ROUNDED_NOTE } from './solve/rounded';
import { definitionSet, solutionSet } from './solve/solve';
import type { BugMatch, StepVerdict, TargetFormReport, TargetFormSpec } from './types';

export interface SetLineResult {
  readonly verdict: StepVerdict;
  readonly label: 'L' | 'D' | 'W';
  readonly note: string;
  readonly bugMatches: readonly BugMatch[];
  readonly targetForm: TargetFormReport;
  readonly sets?: { readonly unknown: string; readonly before: IntervalSet; readonly after: IntervalSet };
}

const fmtPts = (s: IntervalSet): string => setToLatex(s, 'paren');

function synthetic(patternId: BugMatch['mutation']['patternId'], origin: MathTerm, short: string, wrong: string, right: string): BugMatch {
  return {
    mutation: { patternId, at: [], before: origin.ast, buggy: origin.ast, result: origin.ast },
    confidence: 1,
    explanation: { short, wrong: asLatex(wrong), right: asLatex(right) },
  };
}

/**
 * Unterscheiden sich zwei Mengen nur darin, ob ein Rand dazugehört? Ein Loch wie bei ℝ \\ {2} zählt nicht:
 * Dort fehlt eine Bedingung, keine Klammer.
 */
export function onlyBrackets(want: IntervalSet, got: IntervalSet): boolean {
  const diff = [...subtract(want, got), ...subtract(got, want)];
  const edge = (s: IntervalSet, v: number) => s.some((i) => !isPoint(i) && [i.lo.value, i.hi.value].some((e) => Math.abs(e - v) < TOL)) && !s.some((i) => i.lo.value < v - TOL && i.hi.value > v + TOL);
  return diff.length > 0 && diff.every((i) => isPoint(i) && edge(want, i.lo.value) && edge(got, i.lo.value));
}
const bracketBug = (origin: MathTerm, label: string, want: IntervalSet, got: IntervalSet): BugMatch[] =>
  onlyBrackets(want, got)
    ? [synthetic(INTERVAL_BRACKET, origin, 'Nur eine Klammer stimmt nicht. Setz die Grenze selbst ein: Ist die Zeile dann wahr und alles definiert, gehört sie dazu und die Klammer ist eckig. Sonst ist sie rund.', `${label}\\neq ${fmtPts(got)}`, `${label}=${fmtPts(want)}`)]
    : [];
const hasLog = (n: ExprNode): boolean => n.kind === 'op' && (n.op === 'Ln' || n.op === 'Log' || n.args.some(hasLog));

/** Menge als Aussage, damit die Fehlermuster für Gleichungen auch L = … prüfen können; nur mit exakten Rändern. */
export function setAsStatement(set: IntervalSet, x: string): ExprNode | undefined {
  const parts: ExprNode[] = [];
  for (const i of set) {
    const ends = [i.lo, i.hi].map((b) => (Number.isFinite(b.value) ? (b.ast ?? (b.exact ? numR(b.exact) : undefined)) : null));
    if (ends.some((e) => e === undefined)) return undefined;
    const [lo, hi] = ends as [ExprNode | null, ExprNode | null];
    if (isPoint(i)) parts.push(op('Equal', sym(x), lo!));
    else {
      const rels = [...(lo ? [op(i.lo.closed ? 'GreaterEqual' : 'Greater', sym(x), lo)] : []), ...(hi ? [op(i.hi.closed ? 'LessEqual' : 'Less', sym(x), hi)] : [])];
      if (!rels.length) return undefined;
      parts.push(and(...rels));
    }
  }
  return parts.length ? or(...parts) : undefined;
}

export function evaluateSetLine(latex: string, origin: MathTerm, previous: MathTerm, domain: DomainSpec, targetForms: readonly TargetFormSpec[]): SetLineResult {
  const empty: TargetFormReport = { satisfied: false, results: [] };
  let parsed;
  try {
    parsed = parseSet(latex);
  } catch (e) {
    return { verdict: 'parse-error', label: 'L', note: e instanceof SetNotationError ? e.message : 'Menge nicht lesbar', bugMatches: [], targetForm: empty };
  }
  const label = parsed.label ?? 'L';
  const satisfied: TargetFormReport = { satisfied: true, results: targetForms.map((spec) => ({ spec, violations: [] })) };
  // Vorgegebene Soll-Menge der Aufgabe (z. B. W = [0; ∞[ bei Funktionsaufgaben)
  const expected = domain.params?.[label];
  if (typeof expected === 'string') {
    const want = parseSet(expected).set;
    const ok = difference(want, parsed.set) === undefined;
    const x = [...variables(origin.ast)][0] ?? 'x';
    return {
      verdict: ok ? 'equivalent' : 'not-equivalent',
      label,
      note: ok ? (label === 'W' ? 'Wertemenge stimmt.' : label === 'D' ? 'Definitionsmenge stimmt.' : 'Lösungsmenge stimmt.') : `Die richtige Menge ist \\(${label}=${fmtPts(want)}\\).`,
      bugMatches: ok ? [] : bracketBug(origin, label, want, parsed.set),
      targetForm: ok ? satisfied : empty,
      sets: { unknown: x, before: want, after: parsed.set },
    };
  }
  if (label === 'W') return { verdict: 'undecided', label, note: 'Die Wertemenge wird bei dieser Aufgabe nicht geprüft.', bugMatches: [], targetForm: empty };
  if (!isStatement(origin.ast)) {
    // Term (z. B. f(x) = 1/(x − 2)): D ist die Menge, auf der er definiert ist
    const term = expandFunctions(origin.ast, domain.functions);
    const vars = [...variables(term)];
    if (label !== 'D' || vars.length !== 1) return { verdict: 'undecided', label, note: 'Mengenangabe passt zu keiner Gleichung.', bugMatches: [], targetForm: empty };
    const dom = definitionSet(op('Equal', term, term), vars[0]!);
    const ok = difference(dom, parsed.set) === undefined;
    return {
      verdict: ok ? 'equivalent' : 'not-equivalent',
      label,
      note: ok ? 'Definitionsmenge stimmt.' : `Die Definitionsmenge ist \\(D=${fmtPts(dom)}\\).`,
      bugMatches: ok ? [] : bracketBug(origin, label, dom, parsed.set),
      targetForm: ok ? satisfied : empty,
      sets: { unknown: vars[0]!, before: dom, after: parsed.set },
    };
  }
  const x = unknownOf(variables(origin.ast), domain) ?? 'x';
  if ([...variables(origin.ast)].some((v) => v !== x)) {
    return { verdict: 'undecided', label, note: 'Mengenangaben werden nur bei einer Variablen geprüft.', bugMatches: [], targetForm: empty };
  }
  const allowed = allowedSet(domain.variables.find((v) => v.name === x));
  const dom = intersect(definitionSet(origin.ast, x), allowed);

  if (label === 'D') {
    const ok = difference(dom, parsed.set) === undefined;
    return {
      verdict: ok ? 'equivalent' : 'not-equivalent',
      label,
      note: ok ? 'Definitionsmenge stimmt.' : `Die Definitionsmenge ist \\(D=${fmtPts(dom)}\\).`,
      bugMatches: ok ? [] : bracketBug(origin, label, dom, parsed.set),
      targetForm: empty,
      sets: { unknown: x, before: dom, after: parsed.set },
    };
  }

  const truth = withExactPoints(intersect(solutionSet(origin.ast, x), allowed), previous.ast);
  const sets = { unknown: x, before: truth, after: parsed.set };
  const d = difference(truth, parsed.set);
  if (!d) {
    return {
      verdict: 'equivalent',
      label,
      note: 'Lösungsmenge stimmt.',
      bugMatches: [],
      targetForm: { satisfied: true, results: targetForms.map((spec) => ({ spec, violations: [] })) },
      sets,
    };
  }
  if (onlyRounded(truth, parsed.set)) return { verdict: 'not-equivalent', label, note: ROUNDED_NOTE, bugMatches: [], targetForm: empty, sets };
  const extra = subtract(parsed.set, truth);
  const missing = subtract(truth, parsed.set);
  const bugs: BugMatch[] = bracketBug(origin, label, truth, parsed.set);
  const prevSet = isStatement(previous.ast) ? solutionSet(previous.ast, x) : undefined;
  if (extra.length && !bugs.length) {
    const outsideDomain = subtract(extra, dom).length > 0;
    const fromPrevious = prevSet && subtract(extra, prevSet).length === 0;
    if (outsideDomain && fromPrevious && hasLog(origin.ast)) {
      bugs.push(synthetic(EXTRANEOUS_KEPT, origin, 'Diese Zahl erfüllt die umgeformte Zeile, aber in der Ausgangsgleichung stünde sie als negative Zahl oder 0 im Logarithmus. Das geht nicht.', `L\\ni ${fmtPts(extra)}`, `L=${fmtPts(truth)}`));
    } else if (outsideDomain) {
      bugs.push(synthetic(DOMAIN_IGNORED, origin, 'Diese Zahl liegt nicht in der Definitionsmenge.', `${fmtPts(extra)}\\not\\subset D`, `D=${fmtPts(dom)}`));
    } else if (fromPrevious) {
      bugs.push(synthetic(EXTRANEOUS_KEPT, origin, 'Diese Zahl erfüllt die umgeformte, aber nicht die Ausgangsgleichung – Probe!', `L\\ni ${fmtPts(extra)}`, `L=${fmtPts(truth)}`));
    }
  }
  if (missing.length && !extra.length && !bugs.length) {
    bugs.push(synthetic(SOLUTION_MISSING, origin, 'Es fehlt mindestens eine Lösung.', `L=${fmtPts(parsed.set)}`, `L=${fmtPts(truth)}`));
  }
  const parts: string[] = [];
  if (extra.length) parts.push(`zu viel: \\(${fmtPts(extra)}\\)`);
  if (missing.length) parts.push(`fehlt: \\(${fmtPts(missing)}\\)`);
  return {
    verdict: missing.length && !extra.length ? 'lost-solutions' : 'not-equivalent',
    label,
    note: `Lösungsmenge stimmt nicht (${parts.join('; ')}).`,
    bugMatches: bugs,
    targetForm: empty,
    sets,
  };
}
