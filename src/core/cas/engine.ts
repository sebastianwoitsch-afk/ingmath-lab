/**
 * Fassade der CAS-Schicht: bewertet einen Schmierblatt-Schritt vollständig.
 */
import { equals, variables } from '../math/ast';
import { complexity } from '../math/complexity';
import { normalize } from '../math/normalize';
import type { DomainSpec, ExprNode } from '../math/types';
import { detectBugs } from './bugs/detect';
import { DEFAULT_COUNTEREXAMPLE_POLICY, findCounterexample } from './counterexample/counterexample';
import { checkEquivalence } from './equivalence';
import { evaluateSetLine } from './set-line';
import { evaluateValueStep } from './value-line';
import { looksLikeSet } from './solve/notation';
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
          bugMatches: r.bugMatches,
          targetForm: r.targetForm,
          progress: neutral,
          note: r.note,
          setLine: r.label,
          ...(r.sets ? { sets: r.sets } : {}),
          elapsedMs: now() - t0,
        };
      }
      const parsed = deps.adapter.parse(req.current);
      if (!parsed.ok) {
        return {
          ...base,
          verdict: 'parse-error',
          targetForm: EMPTY_REPORT,
          progress: { complexity: 0, delta: 0, direction: 'neutral' },
          elapsedMs: now() - t0,
        };
      }
      const prev = req.previous.ast;
      const cur = parsed.term.ast;
      const targetForm = checkTargetForms(cur, req.targetForms, lookup);
      const progress = towardsGoal(progressOf(prev, cur), prev, targetForm);

      if (equals(prev, cur)) {
        return { ...base, verdict: 'unchanged', targetForm, progress, elapsedMs: now() - t0 };
      }

      const eq = checkEquivalence(prev, cur, { domain: req.domain, adapter: deps.adapter });
      const verdict: StepVerdict = eq.relation;
      const extra = { ...(eq.note && eq.relation !== 'equivalent' ? { note: eq.note } : {}), ...(eq.sets ? { sets: eq.sets } : {}) };
      const domainNote =
        eq.relation === 'equivalent-restricted'
          ? { lostPoints: eq.lostPoints, message: eq.note ?? 'Gilt nur eingeschränkt.' }
          : undefined;

      if (eq.relation === 'not-equivalent' || eq.relation === 'lost-solutions') {
        const bugMatches = detectBugs(prev, cur, parsed.term.kind, req.bugPatterns, req.domain);
        const hasVars = variables(prev).size + variables(cur).size > 0;
        const counterexample =
          hasVars && parsed.term.kind === 'expression' && req.previous.kind === 'expression'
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
