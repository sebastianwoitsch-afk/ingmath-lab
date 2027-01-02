/** Verbindet die Rechenstadt mit Lernstand, Lerninhalten und Aufgaben. */
import { CREATURES, DISTRICTS, SITE, STAGE, STATIONS, bigStep, creatureById, districtById, examSkills, isGiant, isStrict, riskOf, riskOption, type BuildOrder, type CityJob, type CityState, type CityWorld } from '@core/city';
import type { BugPatternId, EpochMs, SkillId } from '@core/ids';
import { createRng } from '@core/learning/generator/rng';
import { closestLevel } from '@core/learning/level';
import type { Exercise, FSRSState, PlannedItem, TrainingMode } from '@core/learning/types';
import type { Settings } from '@core/persistence/schema';
import { registry } from '../registry';
import { sheetForSkill } from './sheets';
import { exerciseFromPlan } from './exercises';
import { SIZE_NAME, readySizes, sizedTask } from './field';
import { examFocus, generatorsFor, isDaily, isSkillLearning } from './tracks';

type CitySettings = Pick<Settings, 'skillStatus' | 'accepted' | 'disabledGenerators' | 'labsTried' | 'examPlan' | 'field' | 'bigNumbers'>;

let cached: Pick<CityWorld, 'skills'> & { byId: ReadonlyMap<string, CityWorld['skills'][number]> };

/** Skills mit Viertel (Bereich) und Gasse (Themenkarte) in Lernreihenfolge. */
function citySkills() {
  if (!cached) {
    const skills = registry.topologicalSkills().map((id) => {
      const s = registry.skill(id)!;
      return { id, prerequisites: s.prerequisites, district: s.moduleId as string, lane: sheetForSkill(id)?.id ?? (s.moduleId as string), ...(s.trick ? { trick: true as const } : {}) };
    });
    cached = { skills, byId: new Map(skills.map((s) => [s.id as string, s])) };
  }
  return cached;
}

let lairs: ReadonlyMap<string, readonly string[]> | undefined;
/** Fehlermuster → Skills, bei denen es vorkommt (typisch für den Skill oder von einer Aufgabe provoziert). */
function lairMap() {
  lairs ??= new Map(
    CREATURES.map((c) => {
      const trap = registry.trapFor(c.id);
      return [c.id as string, registry.topologicalSkills().filter((id) => registry.skill(id)!.typicalBugs.includes(c.id) || trap?.skills.includes(id) || registry.generatorsFor(id).some((g) => g.provokes.includes(c.id))) as readonly string[]] as const;
    }),
  );
  return lairs;
}

/** Häufigste erkannte Fehler der letzten acht Wochen, der häufigste zuerst. */
export function recentBugs(events: readonly { readonly patternId: BugPatternId; readonly at: EpochMs }[], now: number): readonly string[] {
  const n = new Map<string, number>();
  for (const e of events) if (now - e.at < 56 * 86_400_000) n.set(e.patternId, (n.get(e.patternId) ?? 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1]).map(([id]) => id);
}

/**
 * War dieser Fehler in der Aufgabe überhaupt möglich? Nur dann ist es ein Treffer, ihn nicht zu machen.
 * Umformungen werden Zeile für Zeile geprüft, Auswahl- und Tabellenaufgaben über ihre Fallen.
 */
export function couldSlip(e: Exercise, bug: string): boolean {
  if (e.mode === 'bug-hunt') return e.bug === bug;
  if (e.mode === 'blitz') return e.question.kind === 'which-equivalent' && e.question.options.some((o) => o.fromBug === bug);
  if (e.mode === 'gap-fill') return false;
  if (e.mode === 'scratchpad' && e.guide && ([e.guide.before, e.guide.after].some((c) => c?.options.some((o) => o.bug === bug)) || e.guide.setup?.mistakes.some((m) => m.bug === bug))) return true;
  if (e.mode === 'scratchpad' && e.choice) return e.choice.options.some((o) => o.bug === bug);
  if (e.mode === 'scratchpad' && e.table) return e.table.cells.flat().some((c) => 'answer' in c && (c.wrongSign === bug || !!c.mistakes?.some((m) => m.bug === bug)));
  if (registry.generator(e.generatorId)?.provokes.includes(bug as BugPatternId)) return true;
  const pattern = registry.bugPattern(bug as BugPatternId);
  if (!pattern) return false;
  const lines = [e.start, ...e.reference.map((r) => r.term)];
  return lines.some((l) => pattern.applicableTo.includes(l.kind) && pattern.mutate(l.ast).length > 0);
}

const ANY: readonly TrainingMode[] = ['scratchpad', 'target-challenge', 'gap-fill', 'bug-hunt', 'blitz'];
/** Abnahme und Risiko: nur selbst gerechnete Aufgaben. */
const STRICT: readonly TrainingMode[] = ['scratchpad', 'target-challenge'];

export function cityWorld(settings: CitySettings, states: ReadonlyMap<SkillId, FSRSState>, now = Date.now()): CityWorld {
  const { skills, byId } = citySkills();
  return {
    skills,
    skill: (id) => byId.get(id),
    learning: (id) => isSkillLearning(id as SkillId, settings),
    daily: (id) => isDaily(id as SkillId, settings, states),
    state: (id) => states.get(id as SkillId),
    offers: (id) => [...new Set(STRICT.flatMap((m) => generatorsFor(id as SkillId, settings, m).flatMap((g) => g.difficulties)))].sort((a, b) => a - b),
    labs: new Set(settings.labsTried).size,
    focus: examFocus(settings, now),
    // Riesen kommen erst, wenn ein Skill große Zahlen kennt
    lairs: (bug) => (lairMap().get(bug) ?? []).filter((id) => isDaily(id as SkillId, settings, states) && (!isGiant(bug) || readySizes(id as SkillId, settings, states.get(id as SkillId)).length > 0)),
    ...(settings.field ? { field: settings.field } : {}),
    sizes: (id) => readySizes(id as SkillId, settings, states.get(id as SkillId)),
  };
}

export const projectTitles = (district: string): readonly string[] => (districtById(district) ?? DISTRICTS[0]!).projects;
export const orderTitles = (district: string): readonly string[] => districtById(district)?.orders ?? DISTRICTS[0]!.orders;

/** Eine Aufgabe möglichst genau auf dieser Stufe; der erste angebotene Modus gewinnt. */
export function planAtLevel(skillId: SkillId, level: number, modes: readonly TrainingMode[], settings: CitySettings, rand: () => number = Math.random): PlannedItem | undefined {
  for (const mode of modes) {
    const gens = generatorsFor(skillId, settings, mode);
    if (!gens.length) continue;
    const best = Math.min(...gens.map((g) => Math.abs(closestLevel(g, level) - level)));
    const fit = gens.filter((g) => Math.abs(closestLevel(g, level) - level) === best);
    const gen = fit[Math.floor(rand() * fit.length)]!;
    return { skillId, generatorId: gen.id, mode, difficulty: closestLevel(gen, level), reason: 'practice' };
  }
  return undefined;
}


const ROUND: readonly (readonly TrainingMode[])[] = [ANY, ['target-challenge', ...ANY], ANY];
/** Wenig Zeit: erst die kurzen Aufgabenarten. */
const QUICK: readonly TrainingMode[] = ['blitz', 'bug-hunt', ...ANY];
/** Schnuppern beginnt mit einem geführten Lückentext. */
const TRIAL: readonly (readonly TrainingMode[])[] = [['gap-fill', ...ANY], ANY, ANY];

/** Aufgabe zum Eintrag; soll ein bestimmter Fehler geübt werden, muss er darin auch möglich sein. */
export function exerciseForItem(item: PlannedItem): Exercise {
  const bug = item.focusBug;
  let e = exerciseFromPlan(item);
  if (!bug || (item.mode !== 'scratchpad' && item.mode !== 'bug-hunt')) return e;
  // Nicht jede Zufallsaufgabe enthält die Falle, und manche Fehler passen in keinen kurzen Bug-Hunt
  for (let i = 0; i < (item.mode === 'bug-hunt' ? 5 : 120) && !couldSlip(e, bug); i++) e = exerciseFromPlan(item);
  if (item.mode === 'bug-hunt' && !couldSlip(e, bug) && registry.generator(item.generatorId)?.modes.includes('scratchpad')) return exerciseForItem({ ...item, mode: 'scratchpad' });
  // Manche Fehler lauern nur auf bestimmten Stufen: dann die nächstgelegene Stufe nehmen, auf der es klappt
  const others = couldSlip(e, bug) ? [] : [...(registry.generator(item.generatorId)?.difficulties ?? [])].filter((d) => d !== item.difficulty).sort((a, b) => Math.abs(a - item.difficulty) - Math.abs(b - item.difficulty));
  for (const difficulty of others)
    for (let i = 0; i < 60; i++) {
      const other = exerciseFromPlan({ ...item, difficulty });
      if (couldSlip(other, bug)) return other;
    }
  return e;
}

/** Aufgaben, in denen genau dieser Fehler lockt: normale Aufgabe, Fehlersuche und Jagdaufgabe im Wechsel. */
export function huntItems(bug: string, skillId: SkillId, level: number, count: number, settings: CitySettings, world: CityWorld, rand: () => number = Math.random): PlannedItem[] {
  const id = bug as BugPatternId;
  const trap = registry.trapFor(id);
  const skills = [skillId, ...((world.lairs?.(bug) ?? []) as readonly SkillId[]).filter((s) => s !== skillId)];
  const of = (mode: TrainingMode): PlannedItem[] =>
    skills.flatMap((s) => generatorsFor(s, settings, mode).filter((g) => g.provokes.includes(id)).map((g): PlannedItem => ({ skillId: s, generatorId: g.id, mode, difficulty: closestLevel(g, level), reason: 'bug-focus', focusBug: id })));
  const traps: PlannedItem[] = trap ? [{ skillId, generatorId: trap.id, mode: 'scratchpad', difficulty: closestLevel(trap, level), reason: 'bug-focus', focusBug: id }] : [];
  const lists = [of('scratchpad'), of('bug-hunt'), traps].filter((l) => l.length);
  if (!lists.length) return [];
  return Array.from({ length: count }, (_, i) => {
    const l = lists[i % lists.length]!;
    return { ...l[Math.floor(rand() * l.length)]! };
  });
}

/** Zielhaus und gewähltes Risiko eines Bauauftrags. */
const targetOf = (o: BuildOrder): SkillId => o.stages.at(-1)!.skillId;

/** Grundlage, die am ehesten wackelt: niedrigste Stabilität unter den Voraussetzungen. */
function shakiest(id: SkillId, world: CityWorld): SkillId {
  const pre = (world.skill(id)?.prerequisites ?? []).filter((p) => world.learning(p));
  return [...pre].sort((a, b) => (world.state(a)?.stability ?? 0) - (world.state(b)?.stability ?? 0))[0] ?? id;
}

/** Die Aufgaben einer Etappe. */
export function jobItems(job: CityJob, city: CityState, world: CityWorld, settings: CitySettings, seed = Date.now() >>> 0): PlannedItem[] {
  const levelOf = (id: SkillId): number => city.houses[id]?.level ?? 1;
  const rng = createRng(seed);
  const rand = () => rng.next();
  const compact = (xs: (PlannedItem | undefined)[]) => xs.filter((x): x is PlannedItem => !!x);
  if (job.kind === 'trip') {
    // Gemischt aus der täglichen Übung, möglichst jede Station mit anderen Häusern
    return compact(examSkills(city, world, rng, (id) => !!planAtLevel(id, levelOf(id), ANY, settings), city.trip?.used ?? []).map((id, i) => planAtLevel(id, levelOf(id), ROUND[i]!, settings, rand)));
  }
  if (job.kind === 'exam') {
    return compact(examSkills(city, world, rng, (id) => !!planAtLevel(id, levelOf(id), ['scratchpad'], settings)).map((id) => planAtLevel(id, levelOf(id), ['scratchpad'], settings, rand)));
  }
  if (job.kind === 'trial') return compact(TRIAL.map((modes) => planAtLevel(job.skillId, 1, modes, settings, rand)));
  if (job.kind === 'hunt' && (job.big || isGiant(job.creature))) {
    const trap = registry.trapFor(job.creature as BugPatternId);
    return trap ? Array.from({ length: STAGE.tasks }, () => ({ skillId: job.skillId, generatorId: trap.id, mode: 'scratchpad' as const, difficulty: closestLevel(trap, levelOf(job.skillId)), reason: 'bug-focus' as const, focusBug: job.creature as BugPatternId, size: 'big' as const })) : [];
  }
  if (job.kind === 'hunt') return huntItems(job.creature, job.skillId, levelOf(job.skillId), STAGE.tasks, settings, world, rand);
  if (job.kind === 'site') {
    const own = compact([ANY, ANY].map((modes) => planAtLevel(job.skillId, levelOf(job.skillId), modes, settings, rand)));
    const bug = city.sites?.[job.skillId]?.bug;
    const need = SITE.tasks - own.length;
    const cause = bug ? huntItems(bug, job.skillId, levelOf(job.skillId), need, settings, world, rand) : [];
    const base = shakiest(job.skillId, world);
    const ground = cause.length ? cause : compact(Array.from({ length: need }, () => planAtLevel(base, Math.max(1, levelOf(base)), ANY, settings, rand)));
    return [...ground, ...own];
  }
  const order = job.kind === 'build' ? city.orders.find((o) => o.id === job.orderId) : undefined;
  const skillId = job.kind === 'small' ? job.skillId : order?.stages[job.stage]?.skillId;
  if (!skillId) return [];
  const strict = isStrict(city, job);
  const risk = order && strict ? riskOf(order) : 0;
  if (order && risk) {
    const o = riskOption(city, world, targetOf(order), risk, Date.now());
    if (!o) return [];
    const near = world.skills.filter((s) => s.id !== skillId && world.daily(s.id) && (s.prerequisites.includes(skillId) || world.skill(skillId)!.prerequisites.includes(s.id) || s.lane === world.skill(skillId)!.lane)).map((s) => s.id);
    const mix = o.mixed && near.length ? rng.shuffle(near) : [];
    const skills = [skillId, mix[0] ?? skillId, mix[1] ?? mix[0] ?? skillId];
    return compact(skills.map((id) => planAtLevel(id, o.level, STRICT, settings, rand))).slice(order.attempt!.log.length);
  }
  // Großer Auftrag: Häuser, die es schon können, bekommen große Zahlen, die übrigen ihre gewohnten Aufgaben
  if (order?.size && world.sizes?.(skillId).includes(order.size)) {
    const size = order.size;
    const big = compact(Array.from({ length: STAGE.tasks }, () => sizedTask(skillId, size, settings, world.state(skillId), rand)));
    if (big.length === STAGE.tasks) return big;
  }
  const quick = job.kind === 'small' && job.quick;
  return compact(ROUND.slice(0, STAGE.tasks).map((modes) => planAtLevel(skillId, levelOf(skillId), strict ? STRICT : quick ? QUICK : modes, settings, rand)));
}

/** Kopfzeile einer Etappe. */
export function jobTitle(job: CityJob, city: CityState | undefined): { readonly title: string; readonly sub: string } {
  if (job.kind === 'small') return { title: job.quick ? 'Schnelle Runde' : 'Kleinauftrag', sub: '3 Aufgaben' };
  if (job.kind === 'trial') return { title: 'Schnupperauftrag', sub: 'nicht gewertet' };
  if (job.kind === 'exam') return { title: 'Zeitalter-Prüfung', sub: `Etappe ${job.stage + 1}/3, nur Denkanstoß` };
  if (job.kind === 'site') return { title: 'Baustelle', sub: `Etappe ${job.stage + 1} von ${city?.sites?.[job.skillId]?.lost ?? '?'}, Hinweise gratis` };
  if (job.kind === 'hunt') return { title: `Jagd: ${creatureById(job.creature)?.name ?? 'Nebelwesen'}`, sub: job.big ? '3 Aufgaben mit großen Zahlen' : '3 Aufgaben' };
  if (job.kind === 'trip') return { title: 'Expedition', sub: `Station ${job.stage + 1}/3: ${STATIONS[job.stage] ?? ''}` };
  const o = city?.orders.find((x) => x.id === job.orderId);
  const risk = riskOf(o);
  if (o?.big && !isStrict(city, job)) return { title: o.title, sub: `Großprojekt, ${bigStep(o, job.stage)} (${job.stage + 1} von ${o.stages.length})` };
  const crane = o?.size ? `🏗️ ${SIZE_NAME[o.size][0]!.toUpperCase()}${SIZE_NAME[o.size].slice(1)}, ` : '';
  return { title: o?.title ?? 'Bauauftrag', sub: crane + (isStrict(city, job) ? `Abnahme${risk ? ` mit Risiko ${risk}` : ''}, nur Denkanstoß` : `Etappe ${job.stage + 1} von ${o?.stages.length ?? '?'}`) };
}
