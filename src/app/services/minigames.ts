/** Fragen für die Minispiele: aus echten Aufgaben der ausgewählten Skills, aufgefüllt mit Gesetzeskarten. */
import { claimContext } from '@core/knowledge/claim-context';
import { checkEquivalence } from '@core/cas/equivalence';
import type { SkillId } from '@core/ids';
import { lawSides, holdsInRandomSpaces } from '@core/knowledge/verify';
import type { Law } from '@core/knowledge/types';
import { createRng } from '@core/learning/generator/rng';
import type { DifficultyLevel, Rng, TrainingMode } from '@core/learning/types';
import { toLatex } from '@core/math/latex';
import type { DomainSpec, ExprNode } from '@core/math/types';
import type { Settings } from '@core/persistence/schema';
import { registry } from '../registry';
import { exerciseFromPlan } from './exercises';
import { pitfallsOf } from './laws';
import { generatorsFor } from './tracks';

type Content = Pick<Settings, 'skillStatus' | 'disabledGenerators'>;

export interface Claim {
  readonly skillId: SkillId;
  readonly prompt: string;
  /** Aufgabentext, wenn die Aussage ohne ihn nicht zu verstehen ist. */
  readonly context?: string;
  readonly latex: string;
  readonly isTrue: boolean;
  /** Auflösung: richtige Formel und eine Erklärung. */
  readonly truth?: string;
  readonly why?: string;
}

export interface Pair {
  readonly skillId: SkillId;
  readonly left: string;
  readonly right: string;
}

interface PairTerm extends Pair {
  readonly a: ExprNode;
  readonly b: ExprNode;
  readonly domain?: DomainSpec;
}

/** Eine leichte Aufgabe (Stufe 1 bis 2) aus einem aktiven Aufgabentyp des Skills. */
function easyTask(skillId: SkillId, mode: TrainingMode, rng: Rng, content: Content) {
  const gens = generatorsFor(skillId, content, mode);
  if (!gens.length) return undefined;
  const gen = rng.pick(gens);
  const easy = gen.difficulties.filter((d) => d <= 2);
  const difficulty = (easy.length ? rng.pick(easy) : Math.min(...gen.difficulties)) as DifficultyLevel;
  try {
    return exerciseFromPlan({ skillId, generatorId: gen.id, mode, difficulty, reason: 'practice' } as Parameters<typeof exerciseFromPlan>[0], rng.int(1, 2 ** 30));
  } catch {
    return undefined;
  }
}

const lawsOf = (skillId: SkillId): readonly Law[] => registry.allLaws().filter((l) => l.skills.includes(skillId));

const LONG = 260;

function taskClaim(skillId: SkillId, rng: Rng, content: Content): Claim | undefined {
  for (let i = 0; i < 6; i++) {
    const e = easyTask(skillId, 'blitz', rng, content);
    if (e?.mode !== 'blitz' || e.question.kind !== 'true-false' || e.plot) continue;
    const q = e.question;
    const valued = !!e.domain.bindings;
    if (valued && e.instruction.length > LONG) continue;
    const bug = q.fromBug ? registry.bugPattern(q.fromBug) : undefined;
    return {
      skillId,
      prompt: valued ? 'Stimmt dieser Wert?' : q.equivalence ? 'Haben beide Seiten dieselben Lösungen?' : 'Stimmt diese Gleichung?',
      ...(valued ? { context: e.instruction } : {}),
      latex: q.claim.latex,
      isTrue: q.isTrue,
      ...(q.truth ? { truth: q.truth.latex } : {}),
      ...(bug ? { why: bug.misconception } : {}),
    };
  }
  return undefined;
}

function lawClaim(skillId: SkillId, rng: Rng, used: ReadonlySet<string>): Claim | undefined {
  const laws = lawsOf(skillId).filter((l) => l.check !== 'none' && pitfallsOf(l).length > 0 && !used.has(l.statement));
  if (!laws.length) return undefined;
  const law = rng.pick(laws);
  const bug = rng.chance(0.5) ? rng.pick(pitfallsOf(law)) : undefined;
  const context = claimContext(law, bug);
  return { skillId, prompt: 'Gilt dieses Gesetz?', ...(context ? { context } : {}), latex: bug ? bug.wrongLaw : law.statement, isTrue: !bug, truth: law.statement, ...(bug ? { why: bug.misconception } : {}) };
}

/** Fragen für „Wahr oder falsch“; die Skills wechseln sich ab. */
export function claims(skills: readonly SkillId[], count: number, seed: number, content: Content): Claim[] {
  const rng = createRng(seed);
  const order = rng.shuffle(skills);
  const out: Claim[] = [];
  const used = new Set<string>();
  for (let i = 0; i < count * 10 && out.length < count && order.length; i++) {
    const id = order[i % order.length]!;
    const lawFirst = i % 3 === 2;
    const c = lawFirst ? (lawClaim(id, rng, used) ?? taskClaim(id, rng, content)) : (taskClaim(id, rng, content) ?? lawClaim(id, rng, used));
    if (!c || used.has(c.latex)) continue;
    used.add(c.latex).add(c.truth ?? c.latex);
    out.push(c);
  }
  return out;
}

const WIDE = 44;
const fits = (latex: string): boolean => latex.length <= WIDE && !/\\begin|\\text|\\lim/.test(latex);

/** Bedeuten beide dasselbe? Im Zweifel ja, dann kommt das Paar nicht in die Runde. */
function same(a: ExprNode, b: ExprNode, domain: DomainSpec | undefined): boolean {
  try {
    return domain ? checkEquivalence(a, b, { domain, samples: 12 }).relation !== 'not-equivalent' : holdsInRandomSpaces(a, b);
  } catch {
    return true;
  }
}

function taskPair(skillId: SkillId, rng: Rng, content: Content): PairTerm | undefined {
  for (let i = 0; i < 4; i++) {
    const e = easyTask(skillId, 'scratchpad', rng, content);
    if (e?.mode !== 'scratchpad' || e.table || e.choice || e.guide || e.plot || e.domain.bindings) continue;
    const end = e.reference.at(-1)?.term;
    if (!end || end.latex === e.start.latex || !fits(end.latex) || !fits(e.start.latex)) continue;
    // Nur Paare, bei denen die linke Seite die rechte ganz bestimmt, also keine Textaufgaben
    let ok = false;
    try {
      ok = checkEquivalence(e.start.ast, end.ast, { domain: e.domain, samples: 12 }).relation === 'equivalent';
    } catch {
      ok = false;
    }
    if (ok) return { skillId, left: e.start.latex, right: end.latex, a: e.start.ast, b: end.ast, domain: e.domain };
  }
  return undefined;
}

function lawPair(skillId: SkillId, rng: Rng): PairTerm | undefined {
  for (const law of rng.shuffle(lawsOf(skillId)).slice(0, 4)) {
    const sides = lawSides(law, false);
    if (!sides) continue;
    const [left, right] = [toLatex(sides[0]), toLatex(sides[1])];
    if (left === right || !fits(left) || !fits(right)) continue;
    return { skillId, left, right, a: sides[0], b: sides[1], ...(law.check === 'probability' ? {} : { domain: law.conditions }) };
  }
  return undefined;
}

/** Zwei Paare vertragen sich, wenn keine linke Seite auch zur fremden rechten passt. */
const clash = (p: PairTerm, q: PairTerm): boolean =>
  p.left === q.left || p.right === q.right || p.left === q.right || p.right === q.left || (!p.domain === !q.domain && same(p.a, q.b, p.domain && q.domain && merge(p.domain, q.domain)));

const merge = (a: DomainSpec, b: DomainSpec): DomainSpec => ({ ...a, ...b, variables: [...a.variables, ...b.variables.filter((v) => !a.variables.some((x) => x.name === v.name))] });

/** Paare für „Paare finden“: Aufgabe und Ergebnis oder die zwei Seiten eines Gesetzes. */
export function pairs(skills: readonly SkillId[], count: number, seed: number, content: Content): Pair[] {
  const rng = createRng(seed);
  const order = rng.shuffle(skills);
  const out: PairTerm[] = [];
  for (let i = 0; i < count * 20 && out.length < count && order.length; i++) {
    const id = order[i % order.length]!;
    const p = i % 3 === 2 ? (lawPair(id, rng) ?? taskPair(id, rng, content)) : (taskPair(id, rng, content) ?? lawPair(id, rng));
    if (p && !out.some((q) => clash(p, q))) out.push(p);
  }
  return out.map(({ skillId, left, right }) => ({ skillId, left, right }));
}
