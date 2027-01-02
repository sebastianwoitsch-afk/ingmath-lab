/**
 * Baut aus einem TaskCore die Aufgabe für einen Trainingsmodus.
 * Der Referenzweg stammt aus der Regel-Strategie, Fehler aus der Bug-Library:
 *   Bug-Hunt  = Referenzweg mit genau einer eingebauten Fehlregel
 *   Blitz     = Distraktoren aus Fehlregeln (diagnostisch statt zufällig)
 */
import { and, equal, isStatement, key } from '../../math/ast';
import { toLatex, withDecimalDisplay } from '../../math/latex';
import { normalize, tidy, tidyStructure } from '../../math/normalize';
import { asLatex, type ExprNode, type MathTerm } from '../../math/types';
import { lineKindOf } from '../../cas/adapter/mathjson';
import { bindValues, checkEquivalence } from '../../cas/equivalence';
import { evaluate, valueToNumber } from '../../math/evaluate';
import { solvePath } from '../../cas/rules/strategy';
import { PROBE_RULE_ID } from '../../cas/rules/common';
import { probeLine } from '../../cas/solve/probe';
import { checkTargetForms } from '../../cas/target-forms';
import type { BugPattern, RewriteRule, TargetFormChecker, TargetFormId } from '../../cas/types';
import type { BugPatternId, ExerciseId, GeneratorId, ModuleId, RuleId, SkillId } from '../../ids';
import type {
  BlitzOption,
  BlitzQuestion,
  DifficultyLevel,
  Exercise,
  NumberPolicy,
  Rng,
  SizedParts,
  SolutionStep,
  TaskCore,
  TrainingMode,
} from '../types';
import { checkPolicy } from './policy';

export const toTerm = (ast: ExprNode): MathTerm => ({ latex: asLatex(toLatex(ast)), ast, kind: lineKindOf(ast) });

export interface BuildContext {
  readonly generatorId: GeneratorId;
  readonly moduleId: ModuleId;
  readonly skills: readonly SkillId[];
  readonly mode: TrainingMode;
  readonly difficulty: DifficultyLevel;
  readonly rng: Rng;
  readonly policy: NumberPolicy;
  readonly rules: readonly RewriteRule[];
  readonly lawPool: readonly RewriteRule[];
  /** Bevorzugte Fehlermuster zuerst (provokes / focusBug), dann alle übrigen. */
  readonly bugPatterns: readonly BugPattern[];
  readonly lookup: (id: TargetFormId) => TargetFormChecker | undefined;
  readonly focusBug?: BugPatternId;
}

export type BuildResult = { ok: true; exercise: Exercise } | { ok: false; reason: string };

const relationOf = (a: ExprNode, b: ExprNode, core: TaskCore) => checkEquivalence(a, b, { domain: core.domain, samples: 12 }).relation;
/** Ein eingebauter Fehler muss nachweisbar falsch sein – nicht bloß überall undefiniert (z. B. Nenner ≡ 0). */
const isProvablyWrong = (buggy: ExprNode, correct: ExprNode, core: TaskCore): boolean => {
  // Richtung wie im Lösungsweg: von der korrekten Vorzeile zur fehlerhaften Zeile
  const r = relationOf(correct, buggy, core);
  return r === 'not-equivalent' || r === 'lost-solutions';
};

export function buildExercise(core: TaskCore, ctx: BuildContext): BuildResult {
  return withDecimalDisplay(!!core.domain.params?.decimals, () => buildInner(core, ctx));
}

function buildInner(core: TaskCore, ctx: BuildContext): BuildResult {
  if (core.table) return buildTable(core, ctx);
  if (core.choice) return buildChoice(core, ctx);
  const raw = solvePath(core.start, ctx.rules);
  const probe = raw.length ? probeLine(core.start, raw.at(-1)!.ast, core.domain) : undefined;
  const path = probe ? [...raw, { ast: probe, application: { ruleId: PROBE_RULE_ID, at: [], before: raw.at(-1)!.ast, after: probe, result: probe } }] : raw;
  const lines = [core.start, ...path.map((p) => p.ast)];
  const final = lines.at(-1)!;

  if (path.length === 0) return { ok: false, reason: 'Kein Lösungsschritt' };
  if (!checkTargetForms(final, core.targetForms, ctx.lookup).satisfied) return { ok: false, reason: 'Zielform nicht erreicht' };
  const violations = checkPolicy(lines, ctx.policy);
  if (violations.length) return { ok: false, reason: `Kopfrechen-Grenze: ${violations[0]!.value} (${violations[0]!.reason})` };

  const reference: SolutionStep[] = path.map((p) => ({ term: toTerm(p.ast), ruleId: p.application.ruleId, focus: p.application.at }));
  const base = {
    id: `${ctx.generatorId}#${ctx.rng.seed}@${ctx.difficulty}:${ctx.mode}${core.size ? `:${core.size}` : ''}` as ExerciseId,
    generatorId: ctx.generatorId,
    moduleId: ctx.moduleId,
    skills: ctx.skills,
    difficulty: ctx.difficulty,
    seed: ctx.rng.seed,
    instruction: core.instruction,
    domain: core.domain,
    ...(ctx.focusBug ? { focusBug: ctx.focusBug } : {}),
    ...(core.requireDomain ? { requireDomain: true } : {}),
    ...(core.askSolutionSet ? { askSolutionSet: true } : {}),
    ...(core.plot ? { plot: core.plot } : {}),
    ...(core.next ? { next: core.next } : {}),
    ...(core.plain ? { plain: core.plain } : {}),
  };

  switch (ctx.mode) {
    case 'scratchpad':
      return { ok: true, exercise: { ...base, mode: 'scratchpad', start: toTerm(core.start), targetForms: core.targetForms, reference, ...(core.guide ? { guide: core.guide } : {}) } };
    case 'target-challenge':
      if (!core.targetShape) return { ok: false, reason: 'Keine Zielstruktur' };
      return {
        ok: true,
        exercise: { ...base, mode: 'target-challenge', start: toTerm(core.start), targetForms: core.targetForms, targetShape: core.targetShape, reference },
      };
    case 'bug-hunt':
      return buildBugHunt(core, ctx, lines, base);
    case 'gap-fill':
      return buildGapFill(core, ctx, lines, path.map((p) => p.application.ruleId), base);
    case 'blitz':
      return buildBlitz(core, ctx, lines, path.map((p) => p.application.ruleId), base);
  }
}

/** Zahlengröße, Schätzfrage, Hilfe und Probe wandern unverändert in die Aufgabe. */
const sizedParts = (c: TaskCore): SizedParts => ({ ...(c.size ? { size: c.size } : {}), ...(c.estimate ? { estimate: c.estimate } : {}), ...(c.help ? { help: c.help } : {}), ...(c.proof ? { proof: c.proof } : {}) });

/** Tabellenaufgaben haben keinen Umformungsweg – jede Zelle wird einzeln geprüft. */
function buildTable(core: TaskCore, ctx: BuildContext): BuildResult {
  if (ctx.mode !== 'scratchpad') return { ok: false, reason: 'Tabellenaufgaben nur im Schmierblatt' };
  const answers = core.table!.cells.flat().filter((c) => 'answer' in c);
  if (answers.length === 0) return { ok: false, reason: 'Keine Zelle zum Ausfüllen' };
  return {
    ok: true,
    exercise: {
      id: `${ctx.generatorId}#${ctx.rng.seed}@${ctx.difficulty}:${ctx.mode}${core.size ? `:${core.size}` : ''}` as ExerciseId,
      generatorId: ctx.generatorId,
      moduleId: ctx.moduleId,
      skills: ctx.skills,
      difficulty: ctx.difficulty,
      seed: ctx.rng.seed,
      instruction: core.instruction,
      domain: core.domain,
      ...(core.plot ? { plot: core.plot } : {}),
      ...(core.next ? { next: core.next } : {}),
      ...sizedParts(core),
      mode: 'scratchpad',
      start: toTerm(core.start),
      targetForms: [],
      reference: [],
      table: core.table!,
      ...(core.guide ? { guide: core.guide } : {}),
    },
  };
}

/** Auswahlaufgaben: genau eine richtige Option, jede mit Rückmeldung. */
function buildChoice(core: TaskCore, ctx: BuildContext): BuildResult {
  if (ctx.mode !== 'scratchpad') return { ok: false, reason: 'Auswahlaufgaben nur im Schmierblatt' };
  const c = core.choice!;
  if (c.options.filter((o) => o.correct).length !== 1 || c.options.length < 2) return { ok: false, reason: 'Auswahl braucht genau eine richtige Option' };
  return {
    ok: true,
    exercise: {
      id: `${ctx.generatorId}#${ctx.rng.seed}@${ctx.difficulty}:${ctx.mode}${core.size ? `:${core.size}` : ''}` as ExerciseId,
      generatorId: ctx.generatorId,
      moduleId: ctx.moduleId,
      skills: ctx.skills,
      difficulty: ctx.difficulty,
      seed: ctx.rng.seed,
      instruction: core.instruction,
      domain: core.domain,
      ...(core.plot ? { plot: core.plot } : {}),
      ...(core.next ? { next: core.next } : {}),
      ...sizedParts(core),
      mode: 'scratchpad',
      start: toTerm(core.start),
      targetForms: [],
      reference: [],
      choice: c,
    },
  };
}

type Base = Omit<Extract<Exercise, { mode: 'scratchpad' }>, 'mode' | 'start' | 'targetForms' | 'reference'>;

function buildBugHunt(core: TaskCore, ctx: BuildContext, lines: ExprNode[], base: Base): BuildResult {
  // Reine Zahlenaufgaben: Der Fehler soll als Rechnung dastehen, nicht nur als sein Ergebnis
  const numbersOnly = ctx.moduleId === ('gr' as ModuleId);
  const candidates: { lines: ExprNode[]; faulty: number; bug: BugPatternId }[] = [];
  for (let i = 1; i < lines.length; i++) {
    for (const pattern of ctx.bugPatterns) {
      for (const m of pattern.mutate(lines[i - 1]!)) {
        // Sachaufgaben: den falschen Ansatz zeigen, nicht nur seine ausgerechnete Zahl
        const buggy = core.domain.bindings || numbersOnly ? tidyStructure(m.result) : tidy(m.result);
        if (!isProvablyWrong(buggy, lines[i - 1]!, core)) continue;
        const cont = solvePath(buggy, ctx.rules).map((s) => s.ast);
        const all = [...lines.slice(0, i), buggy, ...cont].slice(0, 5);
        if (all.length < 3 || i >= all.length) continue; // fehlerhafte Zeile muss in den gezeigten Zeilen liegen
        if (checkPolicy(all, { ...ctx.policy, maxAbsCoefficient: ctx.policy.maxAbsIntermediate }).length) continue;
        candidates.push({ lines: all, faulty: i, bug: pattern.id });
      }
    }
  }
  // Vier Zeilen sind der Normalfall; nur die kurzen Wege der Stufen 1 und 2 dürfen mit dreien auskommen
  const long = candidates.filter((c) => c.lines.length >= 4);
  const usable = long.length || ctx.difficulty > 2 ? long : candidates;
  if (usable.length === 0) return { ok: false, reason: 'Kein passender Fehler für Bug-Hunt' };
  // Sachaufgaben: Fehler im stochastischen Ansatz vor allgemeinen Bruchrechenfehlern
  const own = core.domain.bindings ? usable.filter((c) => !c.bug.startsWith('core/')) : [];
  const preferred = ctx.focusBug ? usable.filter((c) => c.bug === ctx.focusBug) : own;
  const pick = ctx.rng.pick(preferred.length ? preferred : usable);
  return {
    ok: true,
    exercise: {
      ...base,
      mode: 'bug-hunt',
      lines: pick.lines.map(toTerm),
      faultyIndex: pick.faulty,
      bug: pick.bug,
      correctedLine: toTerm(lines[pick.faulty]!),
    },
  };
}

function distractors(core: TaskCore, ctx: BuildContext, lines: ExprNode[], correct: ExprNode): { ast: ExprNode; bug: BugPatternId }[] {
  // Auch gleich aussehende Zeilen zählen als dieselbe Antwort
  const seen = new Set([key(normalize(correct)), toLatex(correct)]);
  const out: { ast: ExprNode; bug: BugPatternId }[] = [];
  for (const pattern of ctx.bugPatterns) {
    for (const line of lines.slice(0, -1)) {
      for (const m of pattern.mutate(line)) {
        const path = solvePath(tidy(m.result), ctx.rules);
        const end = path.at(-1)?.ast ?? tidy(m.result);
        const k = key(normalize(end));
        const shown = toLatex(end);
        if (seen.has(k) || seen.has(shown) || !isProvablyWrong(end, correct, core)) continue;
        // Wahrscheinlichkeiten über 1 oder unter 0 wären geschenkte Distraktoren
        if (core.domain.quantity === 'probability') {
          const v = evaluate(bindValues(end, core.domain), {});
          if (!v || valueToNumber(v) < 0 || valueToNumber(v) > 1) continue;
        }
        if (checkPolicy([end], { ...ctx.policy, maxAbsCoefficient: ctx.policy.maxAbsIntermediate }).length) continue;
        seen.add(k).add(shown);
        out.push({ ast: end, bug: pattern.id });
        break;
      }
    }
  }
  return out;
}

function buildBlitz(core: TaskCore, ctx: BuildContext, lines: ExprNode[], ruleIds: RuleId[], base: Base): BuildResult {
  const final = lines.at(-1)!;
  const ds = distractors(core, ctx, lines, final);
  const kinds: BlitzQuestion['kind'][] = [];
  if (ds.length >= 2) kinds.push('which-equivalent', 'true-false');
  if (new Set(ctx.lawPool.map((r) => r.name)).size >= 4) kinds.push('which-law');
  if (kinds.length === 0) return { ok: false, reason: 'Zu wenige Distraktoren' };
  const kind = ctx.rng.pick(kinds);

  let question: BlitzQuestion;
  if (kind === 'which-equivalent') {
    const options: BlitzOption[] = ctx.rng.shuffle([
      { id: 'ok', content: { latex: asLatex(toLatex(final)) }, correct: true },
      ...ds.slice(0, 3).map((d, i): BlitzOption => ({ id: `d${i}`, content: { latex: asLatex(toLatex(d.ast)) }, correct: false, fromBug: d.bug })),
    ]);
    question = { kind, stem: toTerm(core.start), options };
  } else if (kind === 'true-false') {
    const isTrue = ctx.rng.chance(0.5);
    const wrong = isTrue ? undefined : ctx.rng.pick(ds);
    const rhs = wrong?.ast ?? final;
    const solution = { truth: toTerm(final), ...(wrong ? { fromBug: wrong.bug } : {}) };
    if (isStatement(core.start)) {
      const left = toTerm(core.start);
      const right = toTerm(rhs);
      question = { kind, claim: { ...toTerm(and(core.start, rhs)), latex: asLatex(`${left.latex}\\iff ${right.latex}`) }, isTrue, ...solution, equivalence: { left, right } };
    } else question = { kind, claim: toTerm(equal(core.start, rhs)), isTrue, ...solution };
  } else {
    const known = ruleIds.map((id, k) => (ctx.rules.some((r) => r.id === id) ? k : -1)).filter((k) => k >= 0);
    // Reines Ausrechnen ist kein Gesetz, nach dem man fragen sollte – wenn es einen anderen Schritt gibt
    const meaningful = known.filter((k) => ctx.rules.find((r) => r.id === ruleIds[k])?.name !== 'Zahlen ausrechnen');
    const i = ctx.rng.pick(meaningful.length ? meaningful : known);
    const correctRule = ctx.rules.find((r) => r.id === ruleIds[i])!;
    // Ablenker zuerst aus demselben Themenfeld (gemeinsamer Skill), dann aus dem übrigen Modul
    const pool = ctx.lawPool.filter((r) => r.name !== correctRule.name);
    const near = pool.filter((r) => r.skills.some((s) => correctRule.skills.includes(s)));
    const others = [...ctx.rng.shuffle(near), ...ctx.rng.shuffle(pool.filter((r) => !near.includes(r)))].filter((r, k, a) => a.findIndex((x) => x.name === r.name) === k).slice(0, 3);
    const options: BlitzOption[] = ctx.rng.shuffle([correctRule, ...others]).map((r) => ({
      id: r.id,
      content: { text: r.name },
      correct: r.id === correctRule.id,
    }));
    question = { kind, from: toTerm(lines[i]!), to: toTerm(lines[i + 1]!), options };
  }
  return { ok: true, exercise: { ...base, mode: 'blitz', question, timeBudgetMs: 20_000 } };
}

/** Anzahl der Lücken wächst mit der Stufe (Fading): Stufe 1–2 eine, 3–4 zwei, 5 alle bis auf die Startzeile. */
export function gapCount(difficulty: DifficultyLevel, steps: number): number {
  const want = difficulty <= 2 ? 1 : difficulty <= 4 ? 2 : steps;
  return Math.max(1, Math.min(want, steps));
}

function buildGapFill(core: TaskCore, ctx: BuildContext, lines: ExprNode[], ruleIds: RuleId[], base: Base): BuildResult {
  const steps = lines.length - 1;
  if (steps < 2) return { ok: false, reason: 'Zu kurzer Weg für einen Lückentext' };
  const n = gapCount(ctx.difficulty, steps);
  // bevorzugt mittlere Zeilen ausblenden; die letzte Zeile nur, wenn alles ausgeblendet wird
  const candidates = Array.from({ length: steps }, (_, i) => i + 1).filter((i) => n === steps || i < steps);
  // Sachaufgaben: Der Ansatz (Zeile 1) ist der Kern – er ist immer eine der Lücken
  const shuffled = ctx.rng.shuffle(candidates);
  const ordered = core.domain.bindings ? [1, ...shuffled.filter((i) => i !== 1)] : shuffled;
  const gaps = ordered.slice(0, n).sort((a, b) => a - b);
  return { ok: true, exercise: { ...base, mode: 'gap-fill', lines: lines.map(toTerm), ruleIds, gaps, targetForms: core.targetForms } };
}

/** Erwartete Bearbeitungszeit (für das automatische Rating). */
export function expectedDurationMs(e: Exercise): number {
  switch (e.mode) {
    case 'scratchpad':
      // Fragen mit Lösungsweg brauchen Überlegung, nicht nur Eintragen
      if (e.table?.solution) return 30_000 + 20_000 * e.table.cells.length;
      if (e.table) return 15_000 * e.table.cells.flat().filter((c) => 'answer' in c).length;
      if (e.choice) return 25_000;
      return 20_000 + 20_000 * e.reference.length;
    case 'target-challenge':
      return 20_000 + 20_000 * e.reference.length;
    case 'bug-hunt':
      return 45_000;
    case 'blitz':
      return 12_000;
    case 'gap-fill':
      return 10_000 + 20_000 * e.gaps.length;
  }
}
