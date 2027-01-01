/** Aus einem misslungenen Versuch wird eine Nacharbeit: falsche Zeile, richtige Zeile, Gesetz. */
import { plainCell } from '@core/learning/cell-name';
import { nextVisible } from '@core/cas/rules/strategy';
import { normalizeDecimalComma, valueHead } from '@core/cas/value-line';
import { isAcceptedVerdict, isWrongVerdict } from '@core/cas/verdict';
import type { BugPatternId, LawId, RuleId } from '@core/ids';
import { closestLevel } from '@core/learning/level';
import type { MissNote } from '@core/learning/miss';
import type { BlitzExercise, Exercise, PlannedItem, PlanReason, ScratchpadExercise, TargetChallengeExercise } from '@core/learning/types';
import { toLatex, withDecimalDisplay } from '@core/math/latex';
import { odeText } from '@core/math/ode';
import { asLatex, type Latex, type MathTerm } from '@core/math/types';
import type { Settings } from '@core/persistence/schema';
import { adapter, registry } from '../registry';
import { guideStep } from './guide-lines';
import { blitzPrompt } from './blitz-text';
import type { ExerciseOutcome } from './progress';
import { referenceSets } from './reference-sets';

/** Geschafft heißt: gelöst, ohne dass die nächste Zeile verraten wurde. */
export const isPassed = (o: Pick<ExerciseOutcome, 'solved' | 'maxHintLevel'>): boolean => o.solved && o.maxHintLevel < 3;

type Body = Omit<MissNote, 'skillId' | 'generatorId' | 'mode' | 'difficulty' | 'instruction'>;

const lawOf = (rule: RuleId | undefined, bug?: BugPatternId): { lawId?: LawId } => {
  const law = (rule ? registry.lawsForRule(rule)[0] : undefined) ?? (bug ? registry.lawsForBug(bug)[0] : undefined);
  return law ? { lawId: law.id } : {};
};
const withBug = (bug: BugPatternId | undefined): { bug?: BugPatternId } => (bug && registry.bugPattern(bug) ? { bug } : {});

function fromLines(e: ScratchpadExercise | TargetChallengeExercise, o: ExerciseOutcome, style: Settings['intervalStyle']): Body {
  const read = (latex: string): MathTerm | undefined => {
    const r = adapter.parse(asLatex(e.domain.bindings ? normalizeDecimalComma(latex) : odeText(latex, e.domain.ode)));
    return r.ok ? r.term : undefined;
  };
  // Kommt D oder L in der Aufgabe selbst vor (Federkonstante D), ist „D = …“ eine gewöhnliche Zeile
  const names = e.domain.variables.map((v) => v.name);
  const isSetLine = (latex: string): 'D' | 'L' | undefined => {
    const label = /^\s*([DL])\s*=/.exec(latex)?.[1];
    return label && !names.includes(label) ? (label as 'D' | 'L') : undefined;
  };
  let valid: MathTerm = e.start;
  let bad: { readonly from: MathTerm; readonly latex: Latex; readonly bug?: BugPatternId } | undefined;
  for (const l of o.lines) {
    if (isWrongVerdict(l.verdict)) bad = { from: valid, latex: l.latex, ...(l.bugs[0] ? { bug: l.bugs[0] } : {}) };
    else if (isAcceptedVerdict(l.verdict) && !isSetLine(l.latex)) valid = read(l.latex) ?? valid;
  }
  const at = bad?.from ?? valid;
  const sets = referenceSets(e, style);
  const generator = registry.generator(e.generatorId);
  const app = nextVisible(e.domain.bindings ? valueHead(at.ast) : at.ast, generator?.strategyFor?.(e.domain) ?? generator?.strategy ?? []);
  const setLine = bad ? isSetLine(bad.latex) : undefined;
  // Mengenzeile falsch oder schon fertig umgeformt: Dann fehlt nur noch D bzw. L
  const right = sets && (setLine === 'D' || setLine === 'L' || !app) ? asLatex(setLine === 'D' ? `D=${sets.domain}` : `L=${sets.solution}`) : app && asLatex(toLatex(app.result));
  return {
    kind: bad ? 'line' : 'stuck',
    start: e.start.latex,
    ...(at !== e.start ? { from: at.latex } : {}),
    ...(bad ? { yours: { latex: bad.latex } } : {}),
    ...(right ? { right: { latex: right } } : {}),
    ...withBug(bad?.bug),
    ...lawOf(setLine ? undefined : app?.ruleId, bad?.bug),
    way: [e.start.latex, ...e.reference.map((s) => s.term.latex), ...(e.askSolutionSet && sets ? [asLatex(`L=${sets.solution}`)] : [])],
  };
}

/** Nummer der ersten falschen Wahl; Auswahl und Blitz schreiben sie als „Wahl n“ mit. */
const pickedOf = (o: ExerciseOutcome): number | undefined => {
  const n = o.lines.filter((l) => isWrongVerdict(l.verdict)).map((l) => /Wahl (\d+)/.exec(l.latex)?.[1])[0];
  return n ? Number(n) - 1 : undefined;
};

function fromChoice(e: ScratchpadExercise, o: ExerciseOutcome): Body {
  const c = e.choice!;
  const picked = c.options[pickedOf(o) ?? -1];
  const right = c.options.find((x) => x.correct)!;
  const part = (x: typeof right) => ({ text: x.text, ...(x.plot ? { plot: x.plot } : {}) });
  return {
    kind: 'pick',
    ...(c.question ? { question: c.question } : {}),
    ...(picked ? { yours: part(picked) } : {}),
    right: part(right),
    why: picked?.feedback ?? c.explanation,
    ...withBug(picked?.bug),
    ...lawOf(undefined, picked?.bug),
  };
}

/** Geführte Aufgabe: Die erste falsche Stelle entscheidet, ob Wahl, Ansatz, Rechnung oder Antwort gezeigt wird. */
function fromGuide(e: ScratchpadExercise, o: ExerciseOutcome, style: Settings['intervalStyle']): Body {
  const g = e.guide!;
  const first = o.lines.find((l) => isWrongVerdict(l.verdict));
  const step = first && guideStep(first.latex);
  if (step && step.at !== 'setup') {
    const task = step.at === 'before' ? g.before : g.after!;
    return fromChoice({ ...e, choice: task }, { ...o, lines: [{ ...first, latex: asLatex(`\\text{Wahl ${step.pick + 1}}`) }] });
  }
  if (step?.at === 'setup' && g.setup) {
    const known = g.setup.mistakes.find((m) => m.bug && first!.bugs.includes(m.bug));
    return { kind: 'pick', question: g.setup.prompt, yours: { latex: step.latex }, right: { latex: e.start.latex }, why: known?.text ?? g.setup.hints[1], ...withBug(first!.bugs[0]), ...lawOf(undefined, first!.bugs[0]), way: [e.start.latex, ...e.reference.map((s) => s.term.latex)] };
  }
  const rest = { ...o, lines: o.lines.filter((l) => !guideStep(l.latex)) };
  return e.table ? fromTable(e) : withDecimalDisplay(!!e.domain.params?.decimals, () => fromLines(e, rest, style));
}

function fromTable(e: ScratchpadExercise): Body {
  const t = e.table!;
  // Bei nur einer Zeile oder Spalte sagt deren Kopf nichts Neues
  const head = (r: number, k: number): Latex => asLatex(plainCell(t, r, k) ? `\\text{${plainCell(t, r, k)}}` : [t.rowHeads.length > 1 || !t.colHeads[k] ? t.rowHeads[r] : '', t.colHeads.length > 1 || t.rowHeads.length === 1 || !t.rowHeads[r] ? t.colHeads[k] : ''].filter(Boolean).join(',\\;'));
  const cells = t.cells.flatMap((row, r) =>
    row.flatMap((c, k) => ('answer' in c ? [{ at: head(r, k), value: c.answerLatex }] : [])),
  );
  return { kind: 'cells', cells, ...(t.solution ? { why: t.solution } : {}) };
}

function fromBlitz(e: BlitzExercise, o: ExerciseOutcome): Body {
  const q = e.question;
  const base = { kind: 'pick' as const, question: blitzPrompt(e) };
  if (q.kind === 'true-false') {
    const right = q.isTrue ? { text: 'Stimmt.' } : q.truth ? { latex: q.truth.latex } : { text: 'Stimmt nicht.' };
    return { ...base, start: q.claim.latex, right, ...withBug(q.fromBug), ...lawOf(undefined, q.fromBug) };
  }
  const picked = q.options[pickedOf(o) ?? -1];
  return {
    ...base,
    start: q.kind === 'which-law' ? asLatex(`${q.from.latex}\\;\\longrightarrow\\;${q.to.latex}`) : q.stem.latex,
    ...(picked ? { yours: picked.content } : {}),
    right: q.options.find((x) => x.correct)!.content,
    ...withBug(picked?.fromBug),
    ...lawOf(undefined, picked?.fromBug),
  };
}

function bodyOf(e: Exercise, o: ExerciseOutcome, style: Settings['intervalStyle']): Body {
  switch (e.mode) {
    case 'blitz':
      return fromBlitz(e, o);
    case 'bug-hunt':
      return { kind: 'hunt', start: e.lines[0]!.latex, ...(e.faultyIndex > 1 ? { from: e.lines[e.faultyIndex - 1]!.latex } : {}), yours: { latex: e.lines[e.faultyIndex]!.latex }, right: { latex: e.correctedLine.latex }, ...withBug(e.bug), ...lawOf(undefined, e.bug) };
    case 'gap-fill': {
      const bad = o.lines.filter((l) => isWrongVerdict(l.verdict)).at(-1);
      const gap = e.gaps.length === 1 ? e.gaps[0]! : undefined;
      return {
        kind: 'gap',
        start: e.lines[0]!.latex,
        ...(gap !== undefined && gap > 1 ? { from: e.lines[gap - 1]!.latex } : {}),
        ...(bad ? { yours: { latex: bad.latex } } : {}),
        ...(gap !== undefined ? { right: { latex: e.lines[gap]!.latex } } : {}),
        ...withBug(bad?.bugs[0]),
        ...lawOf(gap !== undefined ? e.ruleIds[gap - 1] : undefined, bad?.bugs[0]),
        way: e.lines.map((l) => l.latex),
      };
    }
    default:
      if (e.mode === 'scratchpad' && e.guide) return fromGuide(e, o, style);
      if (e.mode === 'scratchpad' && e.choice) return fromChoice(e, o);
      if (e.mode === 'scratchpad' && e.table) return fromTable(e);
      return withDecimalDisplay(!!e.domain.params?.decimals, () => fromLines(e, o, style));
  }
}

/** Nacharbeit zu einer misslungenen Aufgabe; geht dabei etwas schief, gibt es eben keine. */
export function missNote(e: Exercise, item: Pick<PlannedItem, 'skillId'>, o: ExerciseOutcome, style?: Settings['intervalStyle']): MissNote | undefined {
  try {
    return {
      skillId: item.skillId,
      generatorId: e.generatorId,
      mode: e.mode,
      difficulty: e.difficulty,
      instruction: e.instruction,
      ...(e.plot ? { plot: e.plot } : {}),
      ...bodyOf(e, o, style),
    };
  } catch (err) {
    console.warn('Nacharbeit konnte nicht erstellt werden', e.id, err);
    return undefined;
  }
}

/** Ähnliche Aufgabe: gleicher Typ und gleiche Form, ab Stufe 3 eine Stufe leichter. */
export function similarTask(from: Pick<PlannedItem, 'skillId' | 'generatorId' | 'mode' | 'difficulty' | 'focusBug'>, reason: PlanReason): PlannedItem | undefined {
  const gen = registry.generator(from.generatorId);
  if (!gen || !gen.modes.includes(from.mode)) return undefined;
  const want = from.difficulty >= 3 ? from.difficulty - 1 : from.difficulty;
  return { skillId: from.skillId, generatorId: gen.id, mode: from.mode, difficulty: closestLevel(gen, want), reason, ...(from.focusBug ? { focusBug: from.focusBug } : {}) };
}
