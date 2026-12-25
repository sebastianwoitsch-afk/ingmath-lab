/**
 * Wertzeilen (Stochastik): Jede Zeile ist ein Rechenausdruck für dieselbe
 * gesuchte Größe – kein Umformen einer Gleichung. Erlaubt sind
 *   P(E)=\frac{3}{6}=\frac{1}{2}        Ketten mit „=“ (müssen exakt stimmen)
 *   \frac{1}{3}\approx 0{,}33           Rundung mit „≈“ (im Rahmen der Rundung)
 *   \approx 0{,}33                      reine Näherungszeile
 * Gebundene Größen (P(E) …) haben feste Werte aus der Aufgabe; ihr Modell
 * (Rechenansatz) dient der Fehlerdiagnose: Fehlermuster mutieren den Ansatz.
 */
import { equals, isNum, isOp, key, numR, substitute, variables } from '../math/ast';
import * as Q from '../math/rational';
import { complexity } from '../math/complexity';
import { evaluate, valueToNumber, valuesEqual, type Value } from '../math/evaluate';
import { flatten, normalize } from '../math/normalize';
import { withDecimalDisplay } from '../math/latex';
import { asLatex, type DomainSpec, type ExprNode } from '../math/types';
import { PROB_RANGE, probRange } from './bugs/patterns/value-patterns';
import { detectBugs } from './bugs/detect';
import { bindValues } from './equivalence';
import { checkTargetForms } from './target-forms';
import type {
  BugMatch,
  CasAdapter,
  RewriteRule,
  StepEvaluation,
  StepEvaluationRequest,
  StepVerdict,
  TargetFormChecker,
  TargetFormId,
  TargetFormReport,
} from './types';

type Link = '=' | '≈';

export interface ValueChain {
  readonly parts: readonly ExprNode[];
  readonly links: readonly Link[];
}

/** a = b = c ≈ d → Teile und Verbindungen; andere Aussagen → undefined. */
export function chainOf(ast: ExprNode): ValueChain | undefined {
  const linkOf = (n: ExprNode): Link | undefined => (isOp(n, 'Equal') ? '=' : isOp(n, 'Approx') ? '≈' : undefined);
  const single = linkOf(ast);
  if (single && isOp(ast)) return { parts: [ast.args[0]!, ast.args[1]!], links: [single] };
  if (isOp(ast, 'And') && ast.args.every((a) => linkOf(a))) {
    const parts: ExprNode[] = [];
    const links: Link[] = [];
    for (const [i, rel] of ast.args.entries()) {
      const [l, r] = (rel as { args: readonly ExprNode[] }).args as [ExprNode, ExprNode];
      if (i === 0) parts.push(l);
      else if (!equals(parts.at(-1)!, l)) return undefined;
      parts.push(r);
      links.push(linkOf(rel)!);
    }
    return { parts, links };
  }
  if (ast.kind === 'op' && ['Less', 'LessEqual', 'Greater', 'GreaterEqual', 'NotEqual', 'Or', 'And'].includes(ast.op)) return undefined;
  return { parts: [ast], links: [] };
}

/** Index des letzten Teils, der nur über „=“ mit dem ersten verbunden ist. */
export const exactHead = (c: ValueChain): number => {
  const k = c.links.indexOf('≈');
  return k < 0 ? c.parts.length - 1 : k;
};

/** Der exakte Wert-Teil einer Zeile (für Hinweise): „P(E)=\frac{3}{6}\approx 0{,}5“ → \frac{3}{6}. */
export function valueHead(ast: ExprNode): ExprNode {
  const c = chainOf(ast);
  return c ? c.parts[exactHead(c)]! : ast;
}

/** Gebundene Größen durch ihr Modell ersetzen (rekursiv, Modelle dürfen Größen enthalten). */
export function expandModels(e: ExprNode, domain: DomainSpec, depth = 4): ExprNode {
  const b = domain.bindings;
  if (!b || depth === 0) return e;
  const env: Record<string, ExprNode> = {};
  for (const [k, v] of Object.entries(b)) if (v.model) env[k] = v.model;
  const next = substitute(e, env);
  return equals(next, e) ? e : expandModels(next, domain, depth - 1);
}

/**
 * Rundungsgenauigkeit einer eingegebenen Dezimalzahl: 0,33 → 0,005; 33 % → 0,005; 2 → 0,5.
 * undefined, wenn kein endlicher Dezimalbruch (1/3) oder weniger als `minDecimals` Stellen.
 */
export function roundingTolerance(part: ExprNode, minDecimals = 0): number | undefined {
  if (!isNum(part)) return undefined;
  const den = part.value.den;
  for (let d = 0; d <= 8; d++) {
    if (10 ** d % den === 0) return d >= minDecimals ? 0.5 * 10 ** -d : undefined;
  }
  return undefined;
}

const valueOf = (e: ExprNode, domain: DomainSpec): Value | undefined => evaluate(bindValues(e, domain), {});
const near = (a: Value, b: Value, tol: number): boolean => Math.abs(valueToNumber(a) - valueToNumber(b)) <= tol + 1e-12;

function unknownName(e: ExprNode, domain: DomainSpec): string | undefined {
  return [...variables(bindValues(e, domain))][0];
}

export interface ValueStepDeps {
  readonly adapter: CasAdapter;
  readonly lookup: (id: TargetFormId) => TargetFormChecker | undefined;
}

const EMPTY: TargetFormReport = { satisfied: false, results: [] };
const fmt = (v: Value): string => {
  const x = valueToNumber(v);
  return Number.isInteger(x) ? String(x) : x.toFixed(4).replace(/0+$/, '').replace('.', '{,}');
};

/**
 * Gestalt eines Rechenausdrucks ohne Ausrechnen: kommutativ sortiert, gekürzte
 * Brüche aus ganzen Zahlen gelten als Zahl (\frac{3}{10} = 0{,}3), ungekürzte nicht.
 * Dient dem Lückentext: Die Lücke verlangt einen bestimmten Schritt, nicht nur den Wert.
 */
export function shapeKey(e: ExprNode): string {
  const n = flatten(e);
  if (isOp(n, 'Divide') && isNum(n.args[0]!) && isNum(n.args[1]!) && n.args[0].value.den === 1 && n.args[1].value.den === 1) {
    const [a, b] = [n.args[0].value.num, n.args[1].value.num];
    if (b !== 0 && Q.gcd(Math.abs(a), Math.abs(b)) === 1 && b > 0) return key(numR(Q.rat(a, b)));
  }
  if (n.kind !== 'op') return key(n);
  const args = n.args.map(shapeKey);
  if (n.op === 'Add' || n.op === 'Multiply') args.sort();
  return `${n.op}(${args.join(',')})`;
}

/** Tastatur-Komma zwischen Ziffern (0,25) ist in Wertzeilen ein Dezimalkomma – Mengen gibt es hier nicht. */
export const normalizeDecimalComma = (latex: string): string => latex.replace(/(\d),(?=\d)/g, '$1{,}');

/** Ansatz-Regeln, deren gebundene Größe in der Vorzeile stand und jetzt ersetzt ist. */
function usedModels(prev: ExprNode, cur: ExprNode, domain: DomainSpec): RewriteRule['id'][] {
  const now = variables(cur);
  return [...variables(prev)]
    .filter((v) => !now.has(v))
    .map((v) => domain.bindings?.[v]?.ruleId)
    .filter((r): r is string => !!r) as RewriteRule['id'][];
}

export function evaluateValueStep(req: StepEvaluationRequest, deps: ValueStepDeps, elapsed: () => number): StepEvaluation {
  return withDecimalDisplay(!!req.domain.params?.decimals, () => evaluateValueStepInner(req, deps, elapsed));
}

function evaluateValueStepInner(req: StepEvaluationRequest, deps: ValueStepDeps, elapsed: () => number): StepEvaluation {
  const domain = req.domain;
  const base = { lineIndex: req.lineIndex, appliedRules: [] as RewriteRule['id'][], bugMatches: [] as BugMatch[] };
  const raw = normalizeDecimalComma(req.current.trim());
  const leadingApprox = raw.startsWith('\\approx');
  const parsed = deps.adapter.parse(asLatex(leadingApprox ? raw.slice('\\approx'.length) : raw));
  const neutral = { complexity: 0, delta: 0, direction: 'neutral' } as const;
  const done = (e: Omit<StepEvaluation, 'elapsedMs' | 'lineIndex' | 'appliedRules' | 'bugMatches'> & Partial<Pick<StepEvaluation, 'appliedRules' | 'bugMatches'>>): StepEvaluation => ({
    ...base,
    ...e,
    elapsedMs: elapsed(),
  });
  if (!parsed.ok) return done({ verdict: 'parse-error', targetForm: EMPTY, progress: neutral });

  const chain = chainOf(parsed.term.ast);
  const prevChain = chainOf(req.previous.ast) ?? { parts: [req.previous.ast], links: [] };
  const prevHead = prevChain.parts[exactHead(prevChain)]!;
  if (!chain) {
    return done({ verdict: 'not-equivalent', targetForm: EMPTY, progress: neutral, note: 'Hier wird ein Wert berechnet – schreibe einen Term oder eine Kette mit = bzw. ≈.' });
  }

  // Unbekannte Bezeichnungen
  for (const p of chain.parts) {
    const u = unknownName(p, domain);
    if (u) {
      const note = u.startsWith('P(')
        ? `\\(${u}\\) kommt in dieser Aufgabe nicht vor – nutze die Ereignisse aus dem Aufgabentext.`
        : `Unbekannte Größe \\(${u}\\) – rechne mit Zahlen oder den Bezeichnungen aus der Aufgabe.`;
      return done({ verdict: 'not-equivalent', targetForm: EMPTY, progress: neutral, note });
    }
  }
  const values = chain.parts.map((p) => valueOf(p, domain));
  const bad = values.findIndex((v) => !v);
  if (bad >= 0) return done({ verdict: 'not-equivalent', targetForm: EMPTY, progress: neutral, note: 'Ein Teil der Zeile ist nicht definiert (z. B. Division durch 0).' });
  const vs = values as Value[];

  // Fehlermuster auf jeder Ansatz-Ebene suchen: P(X\ge 2) → 1-P(X\le 1) → 1-(P(X=0)+P(X=1)) → …
  const diagnose = (before: ExprNode, after: ExprNode): BugMatch[] => {
    const levels: ExprNode[] = [];
    for (let d = 0; d <= 4; d++) {
      const e = expandModels(before, domain, d);
      if (!levels.some((l) => equals(l, e))) levels.push(e);
    }
    const best = new Map<string, BugMatch>();
    for (const l of levels.reverse()) {
      for (const m of detectBugs(l, after, 'expression', req.bugPatterns, domain)) {
        const prev = best.get(m.mutation.patternId);
        if (!prev || m.confidence > prev.confidence) best.set(m.mutation.patternId, m);
      }
    }
    return [...best.values()].sort((a, b) => b.confidence - a.confidence);
  };
  const tolFor = (p: ExprNode): number => Math.max(roundingTolerance(p) ?? 0, domain.approx?.abs ?? 0);

  // 1. Innere Verbindungen der Kette
  let roundedInside = false;
  for (let i = 0; i < chain.links.length; i++) {
    const [a, b] = [vs[i]!, vs[i + 1]!];
    if (chain.links[i] === '=') {
      if (valuesEqual(a, b)) continue;
      const tol = roundingTolerance(chain.parts[i + 1]!, 1);
      if (tol !== undefined && near(a, b, Math.max(tol, domain.approx?.abs ?? 0))) {
        roundedInside = true;
        continue;
      }
      return done({
        verdict: 'not-equivalent',
        targetForm: EMPTY,
        progress: neutral,
        bugMatches: diagnose(chain.parts[i]!, chain.parts[i + 1]!),
        note: `In deiner Zeile stimmt ein Gleichheitszeichen nicht: links ${fmt(a)}, rechts ${fmt(b)}.`,
      });
    }
    if (!near(a, b, tolFor(chain.parts[i + 1]!))) {
      return done({
        verdict: 'not-equivalent',
        targetForm: EMPTY,
        progress: neutral,
        note: `Das „≈“ ist zu grob: ${fmt(a)} gerundet ist nicht ${fmt(b)}.`,
      });
    }
  }

  // 2. Vergleich mit der Vorzeile
  const h = exactHead(chain);
  const head = chain.parts[h]!;
  const vHead = vs[h]!;
  // Bezugswert ist die gesuchte Größe selbst (Startzeile), nicht die Vorzeile:
  // nach einer gerundeten Zeile bleibt der exakte Wert richtig.
  const vPrev = (req.origin && valueOf(req.origin.ast, domain)) || valueOf(prevHead, domain);
  const c = complexity(head);
  const progress = { complexity: c, delta: c - complexity(prevHead), direction: c < complexity(prevHead) ? 'closer' : 'neutral' } as const;
  const approxOnly = leadingApprox;
  const exactTarget = checkTargetForms(head, req.targetForms, deps.lookup);
  const roundedTarget: TargetFormReport = domain.approx
    ? exactTarget
    : { satisfied: false, results: [{ spec: { id: 'numeric-value' }, violations: [{ formId: 'numeric-value', message: 'Gib das Ergebnis exakt an (z. B. als Bruch) – gerundete Werte zählen hier nicht.' }] }] };
  const targetForm: TargetFormReport = approxOnly || roundedInside ? roundedTarget : exactTarget;

  if (!vPrev) return done({ verdict: 'undecided', targetForm, progress });

  if (approxOnly) {
    const ok = near(vPrev, vHead, tolFor(head));
    return done({
      verdict: ok ? 'equivalent' : 'not-equivalent',
      targetForm,
      progress,
      ...(ok ? {} : { note: `Gerundet passt das nicht: richtig wäre etwa ${fmt(vPrev)}.` }),
    });
  }

  if (valuesEqual(vPrev, vHead)) {
    const target = normalize(head);
    const appliedRules = [...new Set([...usedModels(prevHead, head, domain), ...req.rules.filter((r) => r.apply(prevHead).some((app) => equals(normalize(app.result), target))).map((r) => r.id)])];
    return done({
      verdict: roundedInside ? 'rounded' : equals(prevHead, head) && chain.parts.length === 1 ? 'unchanged' : 'equivalent',
      targetForm,
      progress,
      appliedRules,
      ...(roundedInside ? { note: 'Hier wird gerundet – schreibe ≈ statt =.' } : {}),
    });
  }

  const tol = roundingTolerance(head, 1);
  // Ein bekannter Denkfehler, der zufällig in der Nähe landet (0,4 statt 0,35), ist keine Rundung. Und wer 0,35 hat, muss nicht runden.
  const rough = !domain.approx && tol !== undefined && tol > 0.005;
  const exactPrev = Q.fromNumber(Number(valueToNumber(vPrev).toFixed(10)));
  const finite = exactPrev !== undefined && (roundingTolerance(numR(exactPrev)) ?? 0) >= 0.0005;
  const noRounding = rough && (finite || diagnose(prevHead, head).length > 0);
  if (tol !== undefined && near(vPrev, vHead, Math.max(tol, domain.approx?.abs ?? 0)) && !noRounding) {
    return done({ verdict: 'rounded', targetForm: roundedTarget, progress, note: 'Hier wird gerundet – schreibe ≈ statt =.' });
  }

  let bugMatches = diagnose(prevHead, head);
  let note: string | undefined;
  const x = valueToNumber(vHead);
  if (domain.quantity === 'probability' && (x < 0 || x > 1)) {
    note = `Eine Wahrscheinlichkeit liegt immer zwischen 0 und 1 – hier kommt ${fmt(vHead)} heraus.`;
    if (bugMatches.length === 0) {
      const at = [] as const;
      bugMatches = [
        {
          mutation: { patternId: PROB_RANGE, at, before: prevHead, buggy: head, result: head },
          confidence: 0.5,
          explanation: { short: probRange.misconception, wrong: asLatex(`${parsed.term.latex}\\approx ${fmt(vHead)}`), right: probRange.correctLaw },
        },
      ];
    }
  }
  const verdict: StepVerdict = 'not-equivalent';
  return done({ verdict, targetForm, progress, bugMatches, ...(note ? { note } : {}) });
}
