/**
 * Klausur-Simulation: gemischte Aufgaben aus den gewählten Bereichen im Stil einer IU-Klausur –
 * ohne Hinweise, mit Zeitlimit, Rechner fx-87DE X erlaubt. Gewichtet nach Bereich, bevorzugt
 * bereits gelernte Skills. Die Auswertung zählt Punkte je Bereich und empfiehlt die Skills zum Üben.
 * Klausurergebnisse ändern die Wiederholungsplanung nicht.
 */
import type { ModuleId, SkillId } from '@core/ids';
import type { DifficultyLevel, FSRSState, PlannedItem } from '@core/learning/types';
import type { Settings } from '@core/persistence/schema';
import { registry } from '../registry';
import { generatorsFor, isSkillLearning } from './tracks';

export interface ExamConfig {
  readonly modules: readonly ModuleId[];
  /** Dauer in Minuten (30, 60 oder 90). */
  readonly minutes: 30 | 60 | 90;
}

export const TASKS_FOR: Readonly<Record<ExamConfig['minutes'], number>> = { 30: 6, 60: 10, 90: 14 };
const EXAM_DIFFICULTY: DifficultyLevel = 3;

/** Aufgaben der Klausur: reihum aus den Bereichen, je Bereich zuerst gelernte Skills (zufällig), ohne Wiederholung. */
export function planExam(config: ExamConfig, states: ReadonlyMap<SkillId, FSRSState>, settings: Settings, rand: () => number = Math.random): PlannedItem[] {
  const n = TASKS_FOR[config.minutes];
  const pools = config.modules
    .map((m) => {
      const skills = (registry.module(m)?.skills ?? []).map((s) => s.id).filter((id) => isSkillLearning(id, settings) && generatorsFor(id, settings, 'scratchpad').length > 0);
      const learned = skills.filter((id) => states.get(id) && states.get(id)!.phase !== 'new');
      const rest = skills.filter((id) => !learned.includes(id));
      const shuffle = (xs: SkillId[]) => xs.map((x) => [rand(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
      return [...shuffle(learned), ...shuffle(rest)];
    })
    .filter((p) => p.length > 0);
  const items: PlannedItem[] = [];
  for (let round = 0; items.length < n && pools.some((p) => p.length > round); round++) {
    for (const pool of pools) {
      if (items.length >= n) break;
      const skillId = pool[round];
      if (!skillId) continue;
      const gens = generatorsFor(skillId, settings, 'scratchpad');
      const gen = gens[Math.floor(rand() * gens.length)]!;
      const difficulty = gen.difficulties.reduce<DifficultyLevel>((a, b) => (Math.abs(b - EXAM_DIFFICULTY) < Math.abs(a - EXAM_DIFFICULTY) ? b : a), gen.difficulties[0]!);
      items.push({ skillId, generatorId: gen.id, mode: 'scratchpad', difficulty, reason: 'practice' });
    }
  }
  return items;
}

export interface ExamAnswer {
  readonly item: PlannedItem;
  /** null = übersprungen oder Zeit abgelaufen */
  readonly solved: boolean | null;
  /** Bewusst übersprungen (nicht: Zeit abgelaufen). */
  readonly skipped?: boolean;
  readonly ms: number;
}

export interface ExamReport {
  readonly points: number;
  readonly max: number;
  readonly percent: number;
  readonly grade: string;
  readonly byModule: readonly { readonly moduleId: ModuleId; readonly title: string; readonly points: number; readonly max: number }[];
  readonly practice: readonly SkillId[];
  readonly secure: readonly SkillId[];
}

/** Grobe Orientierung an der üblichen Notenskala (50 % = bestanden). */
export function gradeFor(percent: number): string {
  const steps: [number, string][] = [
    [95, '1,0'],
    [90, '1,3'],
    [85, '1,7'],
    [80, '2,0'],
    [75, '2,3'],
    [70, '2,7'],
    [65, '3,0'],
    [60, '3,3'],
    [55, '3,7'],
    [50, '4,0'],
  ];
  return steps.find(([p]) => percent >= p)?.[1] ?? '5,0';
}

export function examReport(answers: readonly ExamAnswer[]): ExamReport {
  const max = answers.length;
  const points = answers.filter((a) => a.solved === true).length;
  const percent = max ? Math.round((points / max) * 100) : 0;
  const mods = new Map<ModuleId, { points: number; max: number }>();
  for (const a of answers) {
    const m = registry.skill(a.item.skillId)?.moduleId;
    if (!m) continue;
    const e = mods.get(m) ?? { points: 0, max: 0 };
    mods.set(m, { points: e.points + (a.solved ? 1 : 0), max: e.max + 1 });
  }
  return {
    points,
    max,
    percent,
    grade: gradeFor(percent),
    byModule: [...mods].map(([moduleId, v]) => ({ moduleId, title: registry.module(moduleId)?.manifest.shortTitle ?? moduleId, ...v })),
    practice: [...new Set(answers.filter((a) => a.solved !== true).map((a) => a.item.skillId))],
    secure: [...new Set(answers.filter((a) => a.solved === true).map((a) => a.item.skillId))],
  };
}
