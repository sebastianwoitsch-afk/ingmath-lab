/** Aufgaben aus Planeinträgen bzw. freier Auswahl erzeugen. */
import type { BugPatternId, SkillId } from '@core/ids';
import { createRng } from '@core/learning/generator/rng';
import { closestLevel, pickForLevel, taskLevel } from '@core/learning/level';
import type { Exercise, ExerciseGenerator, FSRSState, PlannedItem, TrainingMode } from '@core/learning/types';
import type { Settings } from '@core/persistence/schema';
import { registry } from '../registry';
import { generatorsFor } from './tracks';

type Content = Pick<Settings, 'skillStatus' | 'disabledGenerators'>;
const NO_FILTER: Content = {};

const freshSeed = (): number => (Math.random() * 2 ** 31) >>> 0;

export function exerciseFromPlan(item: PlannedItem, seed = freshSeed()): Exercise {
  const gen = registry.generator(item.generatorId);
  if (!gen) throw new Error(`Generator ${item.generatorId} fehlt`);
  const plugin = registry.module(gen.moduleId)!;
  const make = (mode: TrainingMode, from: number): Exercise =>
    gen.generate({
      rng: createRng(from),
      mode,
      difficulty: item.difficulty,
      policy: plugin.numberPolicy(item.difficulty),
      ...(item.focusBug ? { focusBug: item.focusBug } : {}),
      ...(item.size ? { size: item.size } : {}),
    });
  // Sehr selten findet ein Startwert keine passende Aufgabe (z. B. keinen Fehler für den Bug-Hunt): dann neu würfeln
  for (let i = 0; i < 6; i++) {
    try {
      return make(item.mode, (seed + i * 7919) >>> 0);
    } catch {
      /* nächster Startwert */
    }
  }
  return make(gen.modes.includes('scratchpad') ? 'scratchpad' : item.mode, seed);
}

/** Freies Üben: Skill + Modus wählen; Schwierigkeit aus dem FSRS-Zustand. */
export function planFree(skillId: SkillId, mode: TrainingMode, state: FSRSState | undefined, focusBug?: BugPatternId, content: Content = NO_FILTER): PlannedItem | undefined {
  const gen = pickForLevel(generatorsFor(skillId, content, mode), taskLevel(state), Math.random);
  return gen && planned(gen, skillId, mode, state, focusBug);
}

function planned(gen: ExerciseGenerator, skillId: SkillId, mode: TrainingMode, state: FSRSState | undefined, focusBug?: BugPatternId): PlannedItem {
  return { skillId, generatorId: gen.id, mode, difficulty: closestLevel(gen, taskLevel(state)), reason: 'practice', ...(focusBug ? { focusBug } : {}) };
}

/** Alle Skills, die einen Modus anbieten. */
export const skillsWithMode = (mode: TrainingMode, content: Content = NO_FILTER): SkillId[] =>
  registry.topologicalSkills().filter((s) => generatorsFor(s, content, mode).length > 0);

const ALL_MODES: readonly TrainingMode[] = ['scratchpad', 'bug-hunt', 'blitz', 'target-challenge'];

/**
 * Vier Aufgaben zu einem Skill, über alle Modi verteilt, die der Skill anbietet.
 * Ein noch neuer Skill beginnt mit einem Lückentext (geführter Einstieg).
 */
export function practiceItems(skillId: SkillId, state: FSRSState | undefined, count = 4, content: Content = NO_FILTER): PlannedItem[] {
  const isNew = !state || state.phase === 'new';
  const modes = [...(isNew ? (['gap-fill'] as const) : []), ...ALL_MODES].filter((m) => generatorsFor(skillId, content, m).length > 0);
  return Array.from({ length: count }, (_, i) => planFree(skillId, modes[i % modes.length]!, state, undefined, content)).filter((x): x is PlannedItem => !!x);
}

/** Stufe, auf der „Kann ich schon“ geprüft wird: der Normalfall einer Klausur. */
const CHECK_LEVEL = 3;

/** „Kann ich schon“: zwei selbst gerechnete Aufgaben, möglichst aus verschiedenen Aufgabentypen. */
export function checkItems(skillId: SkillId, content: Content = NO_FILTER): PlannedItem[] {
  const all = [...generatorsFor(skillId, content, 'scratchpad')].sort(() => Math.random() - 0.5);
  if (!all.length) return [];
  return [0, 1].map((i) => {
    const gen = all[i % all.length]!;
    return { skillId, generatorId: gen.id, mode: 'scratchpad', difficulty: closestLevel(gen, CHECK_LEVEL), reason: 'check' };
  });
}

/** Schmierblatt-Aufgabe, in der dieser Fehler möglich ist: passender Aufgabentyp, sonst die Jagdaufgabe dazu, sonst irgendeine zum Skill. */
function slipperyTask(bug: BugPatternId, skill: SkillId, state: (s: SkillId) => FSRSState | undefined, content: Content): PlannedItem | undefined {
  const learning = [skill, ...registry.topologicalSkills()].filter((s) => (content.skillStatus?.[s] ?? 'learn') === 'learn');
  for (const s of learning) {
    const gens = generatorsFor(s, content, 'scratchpad').filter((g) => g.provokes.includes(bug));
    const gen = gens[Math.floor(Math.random() * gens.length)];
    if (gen) return planned(gen, s, 'scratchpad', state(s), bug);
  }
  const trap = registry.trapFor(bug);
  return trap ? planned(trap, trap.skills.includes(skill) ? skill : trap.skills[0]!, 'scratchpad', state(skill), bug) : planFree(skill, 'scratchpad', state(skill), bug, content);
}

/** Kontrastaufgaben zu einem Fehlermuster: Bug-Hunt, Blitz, Schmierblatt. */
export function contrastItems(bug: BugPatternId, fallbackSkill: SkillId, state: (s: SkillId) => FSRSState | undefined, content: Content = NO_FILTER): PlannedItem[] {
  const skill =
    registry.allSkills().find((s) => (content.skillStatus?.[s.id] ?? 'learn') === 'learn' && s.typicalBugs.includes(bug) && generatorsFor(s.id, content).some((g) => g.provokes.includes(bug)))?.id ?? fallbackSkill;
  return (['bug-hunt', 'blitz', 'scratchpad'] as const)
    .map((m) => (m === 'scratchpad' ? slipperyTask(bug, skill, state, content) : planFree(skill, m, state(skill), bug, content)))
    .filter((x): x is PlannedItem => !!x);
}
