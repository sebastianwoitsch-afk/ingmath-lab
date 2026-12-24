/**
 * Löser für eigene Eingaben: Module liefern Rezepte (geordnete Regelfolgen mit
 * Zielform), der Löser probiert alle passenden, prüft JEDEN Schritt auf Äquivalenz
 * und wählt die kürzesten vollständigen Wege. Lösungsmenge, Definitionsmenge und
 * Zahlenwert kommen unabhängig davon aus der exakten Engine – sie dienen als
 * Gegenprobe und als Ergebnis, wenn kein Rezept den Weg ganz schafft.
 */
import { isOp, isRelation, isStatement, key, op, variables } from '../../math/ast';
import { complexity } from '../../math/complexity';
import { evaluate, type Value } from '../../math/evaluate';
import type { DomainSpec, ExprNode, VarName } from '../../math/types';
import { checkEquivalence, type EquivalenceRelation } from '../equivalence';
import { PROBE_RULE_ID } from '../rules/common';
import { solvePath } from '../rules/strategy';
import { checkTargetForms } from '../target-forms';
import type { RewriteRule, TargetFormChecker, TargetFormId, TargetFormSpec } from '../types';
import { equalSets, intersect, REALS, type IntervalSet } from './intervals';
import { probeLine } from './probe';
import { definitionSet, solutionSet } from './solve';
import { solveSystem, type SystemSolution } from './system';

export type SolverGoal = 'evaluate' | 'simplify' | 'expand' | 'factor' | 'solve' | 'rearrange' | 'system' | 'convert' | 'check' | 'domain';

export const GOAL_LABEL: Readonly<Record<SolverGoal, string>> = {
  evaluate: 'Ausrechnen',
  simplify: 'Vereinfachen',
  expand: 'Ausmultiplizieren',
  factor: 'Faktorisieren',
  solve: 'Lösen',
  rearrange: 'Umstellen',
  system: 'System lösen',
  convert: 'Umrechnen',
  check: 'Aussage prüfen',
  domain: 'Definitionsmenge',
};

export interface SolverInput {
  readonly ast: ExprNode;
  readonly goal: SolverGoal;
  /** Gesuchte Variable (Lösen, Umstellen). */
  readonly variable?: VarName;
  /** Ziel-Basis beim Umrechnen. */
  readonly base?: number;
}

/** Ein Lösungsrezept eines Moduls. */
export interface SolverRecipe {
  /** `<modul>/<slug>` */
  readonly id: string;
  /** Name des Verfahrens, z. B. „pq-Formel“. */
  readonly label: string;
  readonly goals: readonly SolverGoal[];
  /** Schneller Formtest, bevor Regeln laufen. */
  accepts?(input: SolverInput): boolean;
  rules(input: SolverInput): readonly RewriteRule[];
  targetForms(input: SolverInput): readonly TargetFormSpec[];
  /** Bereich für die Schrittprüfung; fehlt → alle Variablen reell. */
  domain?(input: SolverInput): DomainSpec;
  /** Annahme, die angezeigt wird (z. B. „alle Variablen > 0“). */
  readonly assumption?: string;
  /** Kennregeln: Der Weg zählt nur für dieses Rezept, wenn mindestens eine davon vorkommt. */
  readonly signature?: readonly string[];
  /** Kleiner = wird zuerst gezeigt; bei gleicher Priorität der kürzere Weg. */
  readonly priority?: number;
}

export interface SolvedStep {
  readonly ast: ExprNode;
  readonly ruleId: string;
  readonly relation: EquivalenceRelation;
}

export interface SolvedWay {
  readonly recipeId: string;
  readonly label: string;
  readonly assumption?: string;
  readonly steps: readonly SolvedStep[];
  readonly final: ExprNode;
  /** Zielform erreicht (und bei Gleichungen: Lösungsmenge stimmt). */
  readonly reached: boolean;
  /** Kennregel des Rezepts fehlt – nur als Teilweg brauchbar. */
  readonly offLabel?: boolean;
}

export interface CustomSolution {
  readonly input: SolverInput;
  /** Vollständige Wege (bester zuerst); ist keiner vollständig, höchstens ein Teilweg. */
  readonly ways: readonly SolvedWay[];
  readonly unknown?: VarName;
  /** Nur gesetzt, wenn D ≠ ℝ. */
  readonly definition?: IntervalSet;
  readonly solution?: IntervalSet;
  readonly system?: { readonly solution: SystemSolution; readonly x: VarName; readonly y: VarName };
  readonly value?: Value;
  readonly truth?: boolean;
  /** Linke und rechte Seite einer variablenfreien Aussage. */
  readonly sides?: readonly [Value | undefined, Value | undefined];
}

export interface GoalOptions {
  readonly goals: readonly SolverGoal[];
  readonly goal: SolverGoal;
  readonly variables: readonly VarName[];
  readonly variable?: VarName;
  /** Basen, in die umgerechnet werden kann (ohne die Quellbasis). */
  readonly bases: readonly number[];
  readonly base?: number;
}

const MAX_STEPS = 24;
const MAX_WAYS = 3;
const BASES = [2, 8, 10, 16] as const;

const hasOp = (e: ExprNode, o: string): boolean => e.kind === 'op' && (e.op === o || e.args.some((a) => hasOp(a, o)));

/** Summe aus Zahlen derselben Basis: 1011_2 + 110_2. */
export const isBasedSum = (ast: ExprNode): boolean => isOp(ast, 'Add') && ast.args.every((a) => isOp(a, 'InBase') && sourceBase(a) === sourceBase(ast.args[0]!));

/** Quellbasis einer Eingabe wie 1011_2 (sonst 10). */
export function sourceBase(ast: ExprNode): number {
  if (isOp(ast, 'Add') && isBasedSum(ast)) return sourceBase(ast.args[0]!);
  const b = isOp(ast, 'InBase') ? ast.args[1] : undefined;
  return b?.kind === 'num' ? b.value.num : 10;
}

/** Lässt sich im Dualsystem ohne Ende-Problem schreiben: ganze Zahlen und Brüche mit Zweierpotenz im Nenner. */
const isConvertible = (e: ExprNode): boolean => e.kind === 'num' && e.value.num >= 0 && e.value.den <= 256 && Number.isInteger(Math.log2(e.value.den));

/** Welche Ziele passen zur Eingabe – und welches ist voreingestellt? */
export function goalOptions(ast: ExprNode): GoalOptions {
  const vars = [...variables(ast)].sort();
  if (isStatement(ast)) {
    // quadratische Systeme: 2×2 und 3×3 (Gauß)
    if (isOp(ast, 'And') && ast.args.length >= 2 && ast.args.length <= 4 && ast.args.every((a) => isOp(a, 'Equal')) && vars.length === ast.args.length) {
      return { goals: ['system'], goal: 'system', variables: vars, bases: [] };
    }
    if (vars.length === 0) return { goals: ['check'], goal: 'check', variables: [], bases: [] };
    if (vars.length === 1) return { goals: ['solve'], goal: 'solve', variables: vars, variable: vars[0]!, bases: [] };
    // Formel: Steht links schon eine Größe allein, will man meist nach einer anderen umstellen
    const lone = isRelation(ast) ? [ast.args[0]!, ast.args[1]!].find((s) => s.kind === 'sym') : undefined;
    const preferred = vars.includes('x') ? 'x' : (vars.find((v) => lone?.kind !== 'sym' || v !== lone.name) ?? vars[0]!);
    return { goals: ['rearrange'], goal: 'rearrange', variables: vars, variable: preferred, bases: [] };
  }
  if (hasOp(ast, 'InBase')) {
    const from = sourceBase(ast);
    const sum = isBasedSum(ast);
    const bases = BASES.filter((b) => sum || b !== from);
    return { goals: ['convert'], goal: 'convert', variables: [], bases, base: sum ? from : from === 10 ? 2 : 10 };
  }
  if (vars.length === 0) {
    const convertible = isConvertible(ast);
    return {
      goals: convertible ? ['evaluate', 'convert'] : ['evaluate'],
      goal: 'evaluate',
      variables: [],
      bases: convertible ? BASES.filter((b) => b !== 10) : [],
      ...(convertible ? { base: 2 } : {}),
    };
  }
  // Terme mit Nenner, Wurzel oder ln: Definitionsmenge als weiteres Ziel
  const restricted = vars.length === 1 && ['Divide', 'Sqrt', 'Root', 'Ln', 'Log'].some((o) => hasOp(ast, o));
  return { goals: restricted ? ['simplify', 'expand', 'factor', 'domain'] : ['simplify', 'expand', 'factor'], goal: 'simplify', variables: vars, ...(restricted ? { variable: vars[0]! } : {}), bases: [] };
}

export function defaultDomain(input: SolverInput): DomainSpec {
  const vars = [...variables(input.ast)].sort();
  const isUnknown = (v: VarName) => input.goal !== 'rearrange' || v === input.variable;
  return { variables: vars.map((name) => ({ name, set: 'R' as const, role: isUnknown(name) ? ('unknown' as const) : ('parameter' as const) })) };
}

const ACCEPTED: ReadonlySet<EquivalenceRelation> = new Set(['equivalent', 'equivalent-restricted', 'implied', 'undecided']);

function runRecipe(recipe: SolverRecipe, input: SolverInput, lookup: (id: TargetFormId) => TargetFormChecker | undefined): SolvedWay | undefined {
  const domain = recipe.domain?.(input) ?? defaultDomain(input);
  let raw;
  try {
    raw = solvePath(input.ast, recipe.rules(input), MAX_STEPS);
  } catch {
    return undefined;
  }
  // Jeden Schritt prüfen; ein falscher Schritt beendet den Weg davor
  const steps: SolvedStep[] = [];
  let prev = input.ast;
  for (const s of raw) {
    let relation: EquivalenceRelation;
    try {
      relation = checkEquivalence(prev, s.ast, { domain, samples: 10 }).relation;
    } catch {
      break;
    }
    if (!ACCEPTED.has(relation)) break;
    steps.push({ ast: s.ast, ruleId: s.application.ruleId, relation });
    prev = s.ast;
  }
  if (steps.length === 0) return undefined;
  const offLabel = !!recipe.signature && !steps.some((s) => recipe.signature!.includes(s.ruleId));
  if (isStatement(input.ast) && steps.some((s) => s.relation === 'implied')) {
    const p = probeLine(input.ast, prev, domain);
    if (p) {
      steps.push({ ast: p, ruleId: PROBE_RULE_ID, relation: 'equivalent' });
      prev = p;
    }
  }
  let reached = false;
  try {
    reached = checkTargetForms(prev, recipe.targetForms(input), lookup).satisfied;
  } catch {
    reached = false;
  }
  return {
    recipeId: recipe.id,
    label: recipe.label,
    ...(recipe.assumption ? { assumption: recipe.assumption } : {}),
    steps,
    final: prev,
    reached: reached && !offLabel,
    ...(offLabel ? { offLabel: true } : {}),
  };
}

const wayKey = (w: SolvedWay): string => w.steps.map((s) => key(s.ast)).join('|');

/** Endet der Weg wirklich bei der richtigen Lösungsmenge? (Gegenprobe mit der exakten Engine) */
function matchesSolution(w: SolvedWay, x: VarName, definition: IntervalSet, solution: IntervalSet): boolean {
  try {
    return equalSets(intersect(solutionSet(w.final, x), definition), solution);
  } catch {
    return false;
  }
}

export function solveCustom(input: SolverInput, recipes: readonly SolverRecipe[], lookup: (id: TargetFormId) => TargetFormChecker | undefined): CustomSolution {
  const vars = [...variables(input.ast)].sort();
  let extra: Omit<CustomSolution, 'input' | 'ways'> = {};

  if (input.goal === 'solve' && vars.length === 1) {
    const x = vars[0]!;
    try {
      const d = definitionSet(input.ast, x);
      const l = intersect(solutionSet(input.ast, x), d);
      extra = { unknown: x, solution: l, ...(equalSets(d, REALS) ? {} : { definition: d }) };
    } catch {
      extra = { unknown: x };
    }
  } else if (input.goal === 'system' && vars.length === 2) {
    const [x, y] = vars as [VarName, VarName];
    const s = solveSystem(input.ast, x, y);
    if (s) extra = { system: { solution: s, x, y } };
  } else if (input.goal === 'check' && isRelation(input.ast)) {
    const l = evaluate(input.ast.args[0]!, {});
    const r = evaluate(input.ast.args[1]!, {});
    let truth: boolean | undefined;
    try {
      truth = equalSets(solutionSet(input.ast, 'x'), REALS);
    } catch {
      truth = undefined;
    }
    extra = { sides: [l, r], ...(truth === undefined ? {} : { truth }) };
  } else if (input.goal === 'domain' && vars.length === 1) {
    const x = vars[0]!;
    try {
      extra = { unknown: x, definition: definitionSet(op('Equal', input.ast, input.ast), x) };
    } catch {
      extra = { unknown: x };
    }
  } else if (input.goal === 'evaluate' && vars.length === 0) {
    const v = evaluate(input.ast, {});
    if (v) extra = { value: v };
  }

  const candidates = recipes.filter((r) => r.goals.includes(input.goal) && (r.accepts?.(input) ?? true));
  const ran = candidates
    .map((r, i) => ({ way: runRecipe(r, input, lookup), priority: r.priority ?? 10, order: i }))
    .filter((x): x is { way: SolvedWay; priority: number; order: number } => !!x.way);

  // Gegenprobe: ein „fertiger“ Weg muss bei Gleichungen die exakte Lösungsmenge treffen
  const checked = ran.map((r) => {
    if (!r.way.reached || !extra.unknown || !extra.solution) return r;
    const ok = matchesSolution(r.way, extra.unknown, extra.definition ?? REALS, extra.solution);
    return ok ? r : { ...r, way: { ...r.way, reached: false } };
  });

  const complete = checked
    .filter((r) => r.way.reached)
    // erst das didaktisch bevorzugte Verfahren (Faktorisieren vor pq-Formel), dann der kürzere Weg
    .sort((a, b) => a.priority - b.priority || a.way.steps.length - b.way.steps.length || a.order - b.order);
  const seen = new Set<string>();
  const ways: SolvedWay[] = [];
  for (const { way } of complete) {
    const k = wayKey(way);
    if (seen.has(k)) continue;
    seen.add(k);
    ways.push(way);
    if (ways.length >= MAX_WAYS) break;
  }
  if (ways.length === 0) {
    // Kein Rezept kommt ans Ziel: den Teilweg zeigen, der am weitesten vereinfacht
    const start = complexity(input.ast);
    const partial = checked
      .map((r) => ({ ...r, c: complexity(r.way.final) }))
      .filter((r) => r.c < start || isStatement(input.ast))
      .sort((a, b) => a.c - b.c || a.priority - b.priority || b.way.steps.length - a.way.steps.length)[0];
    if (partial) {
      const { offLabel: _off, ...way } = partial.way;
      ways.push({ ...way, label: 'Soweit möglich', reached: false });
    }
  }
  return { input, ways, ...extra };
}
