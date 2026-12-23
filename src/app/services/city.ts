/** Verbindet die Rechenstadt mit Lernstand, Lerninhalten und Aufgaben. */
import { DISTRICTS, STAGE, districtById, examSkills, isStrict, type CityJob, type CityState, type CityWorld } from '@core/city';
import type { SkillId } from '@core/ids';
import { createRng } from '@core/learning/generator/rng';
import type { DifficultyLevel, ExerciseGenerator, FSRSState, PlannedItem, TrainingMode } from '@core/learning/types';
import type { Settings } from '@core/persistence/schema';
import { registry } from '../registry';
import { sheetForSkill } from './sheets';
import { generatorsFor, isDaily, isSkillLearning } from './tracks';

type CitySettings = Pick<Settings, 'skillStatus' | 'accepted' | 'disabledGenerators'>;

let cached: Pick<CityWorld, 'skills'> & { byId: ReadonlyMap<string, CityWorld['skills'][number]> };

/** Skills mit Viertel (Bereich) und Gasse (Themenkarte) in Lernreihenfolge. */
function citySkills() {
  if (!cached) {
    const skills = registry.topologicalSkills().map((id) => {
      const s = registry.skill(id)!;
      return { id, prerequisites: s.prerequisites, district: s.moduleId as string, lane: sheetForSkill(id)?.id ?? (s.moduleId as string) };
    });
    cached = { skills, byId: new Map(skills.map((s) => [s.id as string, s])) };
  }
  return cached;
}

export function cityWorld(settings: CitySettings, states: ReadonlyMap<SkillId, FSRSState>): CityWorld {
  const { skills, byId } = citySkills();
  return {
    skills,
    skill: (id) => byId.get(id),
    learning: (id) => isSkillLearning(id as SkillId, settings),
    daily: (id) => isDaily(id as SkillId, settings, states),
    state: (id) => states.get(id as SkillId),
  };
}

export const orderTitles = (district: string): readonly string[] => districtById(district)?.orders ?? DISTRICTS[0]!.orders;

const nearest = (gen: ExerciseGenerator, want: number): DifficultyLevel => gen.difficulties.reduce<DifficultyLevel>((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a), gen.difficulties[0]!);

/** Eine Aufgabe möglichst genau auf dieser Stufe; der erste angebotene Modus gewinnt. */
export function planAtLevel(skillId: SkillId, level: number, modes: readonly TrainingMode[], settings: CitySettings, rand: () => number = Math.random): PlannedItem | undefined {
  for (const mode of modes) {
    const gens = generatorsFor(skillId, settings, mode);
    if (!gens.length) continue;
    const best = Math.min(...gens.map((g) => Math.abs(nearest(g, level) - level)));
    const fit = gens.filter((g) => Math.abs(nearest(g, level) - level) === best);
    const gen = fit[Math.floor(rand() * fit.length)]!;
    return { skillId, generatorId: gen.id, mode, difficulty: nearest(gen, level), reason: 'practice' };
  }
  return undefined;
}

const ANY: readonly TrainingMode[] = ['scratchpad', 'target-challenge', 'gap-fill', 'bug-hunt', 'blitz'];
const ROUND: readonly (readonly TrainingMode[])[] = [ANY, ['target-challenge', ...ANY], ANY];
/** Schnuppern beginnt mit einem geführten Lückentext. */
const TRIAL: readonly (readonly TrainingMode[])[] = [['gap-fill', ...ANY], ANY, ANY];

/** Die 3 Aufgaben einer Etappe. */
export function jobItems(job: CityJob, city: CityState, world: CityWorld, settings: CitySettings, seed = Date.now() >>> 0): PlannedItem[] {
  const levelOf = (id: SkillId): number => city.houses[id]?.level ?? 1;
  const rng = createRng(seed);
  const rand = () => rng.next();
  const compact = (xs: (PlannedItem | undefined)[]) => xs.filter((x): x is PlannedItem => !!x);
  if (job.kind === 'exam') {
    return compact(examSkills(city, world, rng, (id) => !!planAtLevel(id, levelOf(id), ['scratchpad'], settings)).map((id) => planAtLevel(id, levelOf(id), ['scratchpad'], settings, rand)));
  }
  if (job.kind === 'trial') return compact(TRIAL.map((modes) => planAtLevel(job.skillId, 1, modes, settings, rand)));
  const skillId = job.kind === 'small' ? job.skillId : city.orders.find((o) => o.id === job.orderId)?.stages[job.stage]?.skillId;
  if (!skillId) return [];
  const strict = isStrict(city, job);
  return compact(ROUND.slice(0, STAGE.tasks).map((modes) => planAtLevel(skillId, levelOf(skillId), strict ? ANY.slice(0, 2) : modes, settings, rand)));
}

/** Kopfzeile einer Etappe. */
export function jobTitle(job: CityJob, city: CityState | undefined): { readonly title: string; readonly sub: string } {
  if (job.kind === 'small') return { title: 'Kleinauftrag', sub: '3 Aufgaben' };
  if (job.kind === 'trial') return { title: 'Schnupperauftrag', sub: 'nicht gewertet' };
  if (job.kind === 'exam') return { title: 'Zeitalter-Prüfung', sub: `Etappe ${job.stage + 1}/3, nur Denkanstoß` };
  const o = city?.orders.find((x) => x.id === job.orderId);
  return { title: o?.title ?? 'Bauauftrag', sub: isStrict(city, job) ? 'Abnahme, nur Denkanstoß' : `Etappe ${job.stage + 1} von ${o?.stages.length ?? '?'}` };
}
