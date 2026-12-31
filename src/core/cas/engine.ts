/**
 * Fassade der CAS-Schicht: bewertet einen Schmierblatt-Schritt vollständig.
 */
import { hasLaplace } from '../math/laplace';
import { equals, isStatement, variables } from '../math/ast';
import { complexity } from '../math/complexity';
import { hasDerive } from '../math/derive';
import { evalFloat } from '../math/evaluate';
import { comparable } from '../math/functions';
import { normalize } from '../math/normalize';
import { odeText } from '../math/ode';
import { plainPrimes } from './adapter/latex-parser';
import { asLatex, type DomainSpec, type ExprNode } from '../math/types';
import { lineKindOf } from './adapter/mathjson';
import { detectBugs } from './bugs/detect';
import { DEFAULT_COUNTEREXAMPLE_POLICY, findCounterexample } from './counterexample/counterexample';
import { checkEquivalence } from './equivalence';
import { evaluateSetLine, setAsStatement } from './set-line';
import { evaluateValueStep } from './value-line';
import { looksLikeSet } from './solve/notation';
import { onlyRounded, ROUNDED_NOTE } from './solve/rounded';
import { checkTargetForms, coreTargetFormLookup } from './target-forms';
import type {
  CasAdapter,
  CounterexamplePolicy,
  ProgressSignal,
  RewriteRule,
  StepEngine,
  StepEvaluation,
  StepEvaluationRequest,
  StepVerdict,
  TargetFormChecker,
  TargetFormId,
  TargetFormReport,
} from './types';

export interface StepEngineDeps {
  readonly adapter: CasAdapter;
  /** Zusätzliche Zielform-Prüfer der Module (Core-Prüfer sind immer aktiv). */
  readonly extraTargetForms?: readonly TargetFormChecker[];
  readonly now?: () => number;
}

const EMPTY_REPORT: TargetFormReport = { satisfied: false, results: [] };

function progressOf(prev: ExprNode, cur: ExprNode): ProgressSignal {
  const c = complexity(cur);
  const delta = c - complexity(prev);
  return { complexity: c, delta, direction: delta < 0 ? 'closer' : delta > 0 ? 'further' : 'neutral' };
}

function appliedRules(prev: ExprNode, cur: ExprNode, rules: readonly RewriteRule[]): RewriteRule['id'][] {
  const target = normalize(cur);
  return rules.filter((r) => r.apply(prev).some((app) => equals(normalize(app.result), target))).map((r) => r.id);
}

/** f'(x)= , g''(x)= , y'= am Zeilenanfang */
/** „F(x) = …“ vor einer Stammfunktion ist erlaubt. */
/** „F(s) = …“ oder „y(t) = …“ vor dem Ergebnis einer Laplace-Aufgabe */
const IMAGE_NAME = /^\s*[a-zA-Z]\s*(?:\\left)?\(\s*[st]\s*(?:\\right)?\)\s*=/;
const ANTI_NAME = /^\s*F\s*(?:\\left)?\(\s*[a-z]\s*(?:\\right)?\)\s*=/;
/** Falsche Stammfunktion: an einer Stelle zeigen, was beim Zurück-Ableiten herauskommt. */
function backwards(prev: ExprNode, cur: ExprNode, domain: DomainSpec): string | undefined {
  const [a, b] = [comparable(prev, domain), comparable(cur, domain)];
  const show = (y: number): string => String(Number(y.toFixed(2))).replace('.', ',').replace('-', '−');
  for (const x of [1, 2, 3, 0.5, 5]) {
    const [p, q] = [evalFloat(a, { [domain.upTo!]: x }), evalFloat(b, { [domain.upTo!]: x })];
    if (p !== undefined && q !== undefined && Math.abs(p - q) > 0.005) return `Probe durch Ableiten: Bei ${domain.upTo} = ${show(x)} müsste ${show(p)} herauskommen, deine Zeile ergibt ${show(q)}.`;
  }
  return undefined;
}
const DERIVED_NAME = /^\s*[fghy]\s*'+\s*(?:(?:\\left)?\(\s*[a-z]\s*(?:\\right)?\))?\s*=/;
/** Zahl direkt vor einem Zahlenbruch: 2\frac{1}{2} */
const MIXED_NUMBER = /(?<![\d.,}^])(\d+)\s*(\\frac\{\d+\}\{\d+\})/g;
const MIXED_NOTE = 'Du meinst eine gemischte Zahl. Ohne Zeichen steht hier aber ein Mal: \\(2\\frac{1}{2}\\) wird als \\(2\\cdot\\frac{1}{2}\\) gelesen. Schreib \\(\\frac{5}{2}\\) oder \\(2+\\frac{1}{2}\\).';

export function createStepEngine(deps: StepEngineDeps): StepEngine {
  const now = deps.now ?? (() => (typeof performance !== 'undefined' ? performance.now() : Date.now()));
  const lookup = (id: TargetFormId): TargetFormChecker | undefined =>
    coreTargetFormLookup(id) ?? deps.extraTargetForms?.find((c) => c.id === id);

  /** Ausmultiplizieren macht Zeilen länger. Bringt das die Zielform näher, ist es kein Umweg. */
  const towardsGoal = (p: ProgressSignal, prev: ExprNode, goal: TargetFormReport): ProgressSignal => {
    if (p.direction !== 'further' || !goal.results.length) return p;
    const open = (r: TargetFormReport) => r.results.reduce((s, x) => s + x.violations.length, 0);
    return open(goal) < open(checkTargetForms(prev, goal.results.map((r) => r.spec), lookup)) ? { ...p, direction: 'closer' } : p;
  };

  /** L = {…} ohne eigenen Befund: dieselben Fehlermuster wie bei einer Zeile „x = 3 ∨ x = −3“. */
  const bugsInSet = (sets: { unknown: string; after: Parameters<typeof setAsStatement>[0] }, req: StepEvaluationRequest) => {
    const claim = setAsStatement(sets.after, sets.unknown);
    if (!claim) return [];
    const kind = lineKindOf(claim);
    for (const from of [req.previous, req.origin]) {
      const found = from && isStatement(from.ast) ? detectBugs(from.ast, claim, kind, req.bugPatterns, req.domain) : [];
      if (found.length) return found;
    }
    return [];
  };

  return {
    findCounterexample(before: ExprNode, after: ExprNode, domain: DomainSpec, policy?: CounterexamplePolicy) {
      return findCounterexample(before, after, domain, policy ?? DEFAULT_COUNTEREXAMPLE_POLICY);
    },

    evaluateStep(req: StepEvaluationRequest): StepEvaluation {
      const t0 = now();
      const base = { lineIndex: req.lineIndex, appliedRules: [], bugMatches: [] } as const;
      const neutral = { complexity: 0, delta: 0, direction: 'neutral' } as const;
      // Sachaufgaben mit gebundenen Größen (Stochastik): Wertzeilen statt Umformungen
      if (req.domain.bindings) return evaluateValueStep(req, { adapter: deps.adapter, lookup }, () => now() - t0);
      if (req.current.includes('\\approx')) {
        return { ...base, verdict: 'parse-error', targetForm: EMPTY_REPORT, progress: neutral, note: '≈ ist nur bei Näherungsrechnungen erlaubt – hier wird exakt umgeformt.', elapsedMs: now() - t0 };
      }
      if (looksLikeSet(req.current, req.domain.variables.map((v) => v.name))) {
        const r = evaluateSetLine(req.current, req.origin ?? req.previous, req.previous, req.domain, req.targetForms);
        return {
          ...base,
          verdict: r.verdict,
          bugMatches: r.bugMatches.length || !r.sets || r.label !== 'L' || r.verdict !== 'not-equivalent' ? r.bugMatches : bugsInSet(r.sets, req),
          targetForm: r.targetForm,
          progress: neutral,
          note: r.note,
          setLine: r.label,
          ...(r.sets ? { sets: r.sets } : {}),
          elapsedMs: now() - t0,
        };
      }
      // „f'(x) = …“ vor dem Ergebnis ist erlaubt: Verglichen wird die rechte Seite
      const typed = req.domain.ode ? asLatex(odeText(req.current, req.domain.ode)) : [req.previous.ast, req.origin?.ast].some((a) => a && hasDerive(a)) ? asLatex(plainPrimes(req.current).replace(DERIVED_NAME, '')) : req.domain.upTo ? asLatex(req.current.replace(ANTI_NAME, '')) : [req.previous.ast, req.origin?.ast].some((a) => a && hasLaplace(a)) ? asLatex(req.current.replace(IMAGE_NAME, '')) : req.current;
      const parsed = deps.adapter.parse(typed);
      if (!parsed.ok) {
        return {
          ...base,
          verdict: 'parse-error',
          targetForm: EMPTY_REPORT,
          progress: { complexity: 0, delta: 0, direction: 'neutral' },
          ...(/=.*(?:,(?!\d)|;|\\text).*=/.test(req.current.replace(/\{,\}/g, '')) ? { note: 'Mehrere Lösungen verbindest du mit ∨ (oder), zum Beispiel \\(x=2\\lor x=3\\), oder schreibst L = {2; 3}. Bei Gleichungssystemen steht ∧ (und) dazwischen.' } : {}),
          elapsedMs: now() - t0,
        };
      }
      const prev = req.previous.ast;
      const cur = parsed.term.ast;
      const targetForm = checkTargetForms(cur, req.targetForms, lookup);
      // Auf dem Weg zur Lösung einer Differenzialgleichung sagt die Länge der Zeile nichts
      const progress = req.domain.ode ? { ...progressOf(prev, cur), direction: 'neutral' as const } : towardsGoal(progressOf(prev, cur), prev, targetForm);

      if (equals(prev, cur)) {
        return { ...base, verdict: 'unchanged', targetForm, progress, elapsedMs: now() - t0 };
      }

      const eq = checkEquivalence(prev, cur, { domain: req.domain, adapter: deps.adapter });
      // „x = −3 ∨ x = 6“ → „x = 6“: Was die Ausgangsgleichung nicht erfüllt, durfte wegfallen
      if (eq.relation === 'lost-solutions' && req.origin && isStatement(req.origin.ast)) {
        const whole = checkEquivalence(req.origin.ast, cur, { domain: req.domain, adapter: deps.adapter }).relation;
        if (whole === 'equivalent' || whole === 'equivalent-restricted') {
          return { ...base, verdict: 'equivalent', evidence: eq.evidence, targetForm, progress, remark: `Scheinlösung aussortiert. ${(eq.note ?? '').replace(/^Verloren: /, 'Die Ausgangsgleichung erfüllt sie nicht: ')}`.trim(), elapsedMs: now() - t0 };
        }
      }
      // Aus „keine Lösung“ wird eine Lösung: Das ist kein Umformen mit Probe, wenn ein Denkfehler dahintersteckt (|x| = −3, also x = 3)
      const fromNothing = eq.relation === 'implied' && eq.sets?.before.length === 0;
      if (fromNothing) {
        const bugMatches = detectBugs(prev, cur, parsed.term.kind, req.bugPatterns, req.domain);
        if (bugMatches.length) return { ...base, verdict: 'not-equivalent', evidence: eq.evidence, bugMatches, note: 'Die Zeile darüber hat keine Lösung.', sets: eq.sets!, targetForm, progress, elapsedMs: now() - t0 };
      }
      const verdict: StepVerdict = eq.relation;
      // „2½“ heißt hier 2 · ½ – wer die gemischte Zahl meint, soll erfahren, warum es nicht passt
      const mixed = eq.relation === 'not-equivalent' && req.current.search(MIXED_NUMBER) >= 0 ? deps.adapter.parse(asLatex(req.current.replace(MIXED_NUMBER, '($1+$2)'))) : undefined;
      const meantMixed = !!mixed?.ok && checkEquivalence(prev, mixed.term.ast, { domain: req.domain }).relation === 'equivalent';
      const rounded = eq.relation === 'not-equivalent' && !!eq.sets && onlyRounded(eq.sets.before, eq.sets.after);
      const extra = { ...(rounded ? { note: ROUNDED_NOTE } : meantMixed ? { note: MIXED_NOTE } : fromNothing ? { note: `Die Zeile darüber hat keine Lösung, die neue schon. ${eq.note ?? ''}`.trim() } : req.domain.upTo && eq.relation === 'not-equivalent' ? ((n) => (n ? { note: n } : {}))(backwards(prev, cur, req.domain)) : eq.note && eq.relation !== 'equivalent' ? { note: eq.note } : {}), ...(eq.sets ? { sets: eq.sets } : {}) };
      const domainNote =
        eq.relation === 'equivalent-restricted'
          ? { lostPoints: eq.lostPoints, message: eq.note ?? 'Gilt nur eingeschränkt.' }
          : undefined;

      if (eq.relation === 'not-equivalent' || eq.relation === 'lost-solutions') {
        const bugMatches = detectBugs(prev, cur, parsed.term.kind, req.bugPatterns, req.domain);
        const hasVars = variables(prev).size + variables(cur).size > 0;
        const counterexample =
          hasVars && !req.domain.upTo && !req.domain.complex && parsed.term.kind === 'expression' && req.previous.kind === 'expression'
            ? findCounterexample(prev, cur, req.domain)
            : undefined;
        return {
          ...base,
          verdict,
          evidence: eq.evidence,
          bugMatches,
          ...(counterexample ? { counterexample } : {}),
          ...extra,
          targetForm,
          progress,
          elapsedMs: now() - t0,
        };
      }

      return {
        ...base,
        verdict,
        evidence: eq.evidence,
        ...(domainNote ? { domainNote } : {}),
        ...extra,
        appliedRules: verdict === 'undecided' ? [] : appliedRules(prev, cur, req.rules),
        targetForm,
        progress,
        elapsedMs: now() - t0,
      };
    },
  };
}
