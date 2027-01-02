/** Lernfelder: wann große Zahlen kommen, was schon geschafft ist und was als Nächstes dran ist. */
import { CREATURES, creatureById, isGiant, schemesFor, type CityState } from '@core/city';
import type { BugPatternId, GeneratorId, ModuleId, SkillId } from '@core/ids';
import { EMPTY_FIELD, SHOP_FROM, SIZE_BIT, chooseSize, sizesOf, type BigSize, type FieldProgress } from '@core/learning/field';
import { closestLevel, taskLevel } from '@core/learning/level';
import type { ExerciseGenerator, FSRSState, NumberSize, PlannedItem } from '@core/learning/types';
import type { AttemptRow, Settings } from '@core/persistence/schema';
import { registry } from '../registry';
import { generatorsFor, isDaily } from './tracks';

/** Ausgebaute Lernfelder; weitere Bereiche folgen. */
export const FIELDS: readonly ModuleId[] = ['gr' as ModuleId];
export const hasField = (id: string): boolean => (FIELDS as readonly string[]).includes(id);

export const SIZE_NAME: Readonly<Record<NumberSize, string>> = { small: 'kleine Zahlen', big: 'große Zahlen', shop: 'Werkstatt' };

type FieldSettings = Pick<Settings, 'skillStatus' | 'accepted' | 'disabledGenerators' | 'field' | 'bigNumbers'>;
type States = ReadonlyMap<SkillId, FSRSState>;

/** Stufe 3 sitzt: Die nächste Aufgabe wäre mindestens Stufe 4. */
export const isSteady = (state: FSRSState | undefined): boolean => state?.phase === 'review' && !state.entry && taskLevel(state) >= 4;

const offers = (g: ExerciseGenerator, size: NumberSize): boolean => size === 'small' || !!g.sizes?.includes(size);
/** Zahlengrößen, die es zu diesem Skill überhaupt gibt. */
export const offeredSizes = (skill: SkillId, settings: FieldSettings): readonly BigSize[] => (['big', 'shop'] as const).filter((z) => generatorsFor(skill, settings, 'scratchpad').some((g) => offers(g, z)));

/** Größen, die für Große Aufträge infrage kommen: Der Skill muss sie schon kennen. */
export function readySizes(skill: SkillId, settings: FieldSettings, state: FSRSState | undefined): readonly BigSize[] {
  if (settings.bigNumbers === false) return [];
  const s = sizesOf(settings.field, skill);
  if (s.pin === 'small' || !(isSteady(state) || (s.big ?? 0) > 0)) return [];
  return offeredSizes(skill, settings).filter((z) => z === 'big' || (s.big ?? 0) >= SHOP_FROM);
}

function planSized(skill: SkillId, size: NumberSize, settings: FieldSettings, state: FSRSState | undefined, rand: () => number = Math.random, only?: (g: ExerciseGenerator) => boolean): PlannedItem | undefined {
  const gens = generatorsFor(skill, settings, 'scratchpad').filter((g) => offers(g, size) && (only?.(g) ?? true));
  const gen = gens[Math.floor(rand() * gens.length)];
  return gen && { skillId: skill, generatorId: gen.id, mode: 'scratchpad', difficulty: closestLevel(gen, taskLevel(state)), reason: 'practice', size };
}
export const sizedTask = planSized;

/** Aus einer normalen Aufgabe wird ab und zu eine große. Fehlersuche, Einstieg und Prüfungen bleiben, wie sie sind. */
export function growItem(item: PlannedItem, settings: FieldSettings, state: FSRSState | undefined, rand: () => number = Math.random): PlannedItem {
  if (item.size || item.focusBug || settings.bigNumbers === false || !['due', 'practice', 'shaky-foundation'].includes(item.reason)) return item;
  const size = chooseSize(sizesOf(settings.field, item.skillId), offeredSizes(item.skillId, settings), isSteady(state));
  const big = size === 'small' ? undefined : planSized(item.skillId, size, settings, state, rand);
  return big ? { ...big, reason: item.reason } : item;
}

/** Erster Start mit Lernfeldern: Was schon geübt, benutzt und gefangen ist, zählt mit. */
export function seedField(attempts: readonly Pick<AttemptRow, 'generatorId' | 'outcome'>[], city: CityState | undefined): FieldProgress {
  const solved = new Set(attempts.filter((a) => a.outcome === 'solved').map((a) => a.generatorId as string));
  return {
    ...EMPTY_FIELD,
    done: Object.fromEntries([...solved].map((id) => [id, SIZE_BIT.small])),
    helps: Object.fromEntries(Object.keys(city?.schemeUse ?? {}).map((id) => [id, city!.updatedAt as number])),
    bugs: Object.fromEntries(Object.entries(city?.creatures ?? {}).filter(([, c]) => c.caught).map(([id]) => [id, SIZE_BIT.small])),
  };
}

/** Denkfehler hinter einer Jagdaufgabe; fehlt bei normalen Aufgabentypen. */
export function trapBug(id: GeneratorId): BugPatternId | undefined {
  const bug = registry.generator(id)?.provokes[0];
  return bug && registry.trapFor(bug)?.id === id ? bug : undefined;
}

/* ───────────────────────── Lernfeld-Seite ───────────────────────── */

export type FieldStart = { readonly kind: 'tasks'; readonly items: readonly PlannedItem[] } | { readonly kind: 'help'; readonly scheme: string };
export interface FieldCell {
  readonly id: string;
  readonly kind: 'calc' | 'help' | 'bug';
  readonly skillId: SkillId;
  readonly size?: NumberSize;
  readonly label: string;
  readonly done: number;
  readonly total: number;
  /** Aufgaben (oder Hilfe), die diese Lücke schließen. */
  start(count: number): FieldStart;
}
export interface FieldRing {
  readonly done: number;
  readonly total: number;
}
export interface FieldView {
  readonly skills: readonly { readonly id: SkillId; readonly title: string; readonly cells: readonly FieldCell[] }[];
  readonly calc: FieldRing;
  readonly help: FieldRing;
  readonly bug: FieldRing;
  /** Offene Zellen in der Reihenfolge, in der sie dran sind. */
  readonly open: readonly FieldCell[];
}

const SIZES: readonly NumberSize[] = ['small', 'big', 'shop'];
const has = (mask: number | undefined, size: NumberSize): boolean => ((mask ?? 0) & SIZE_BIT[size]) > 0;

/** Denkfehler eines Skills, zu denen es eine Jagdaufgabe gibt. */
export const bugsOfSkill = (id: SkillId): readonly BugPatternId[] =>
  [...new Set([...registry.skill(id)!.typicalBugs, ...registry.modules().flatMap((m) => (m.traps ?? []).filter((t) => t.skills.includes(id)).flatMap((t) => t.provokes))])].filter((b) => registry.trapFor(b) && creatureById(b));

/** Stand eines Lernfelds. Gezählt wird nur, was in der täglichen Übung ist. */
export function fieldView(module: ModuleId, settings: FieldSettings, states: States, city: CityState | undefined, rand: () => number = Math.random): FieldView {
  const f = settings.field ?? EMPTY_FIELD;
  const sizes = settings.bigNumbers === false ? (['small'] as const) : SIZES;
  const ids = registry.topologicalSkills().filter((id) => registry.skill(id)!.moduleId === module && isDaily(id, settings, states));
  const seen = new Set<string>();
  const bugMask = (b: string): number => (f.bugs[b] ?? 0) | (city?.creatures?.[b]?.caught ? SIZE_BIT.small : 0) | (city?.creatures?.[b]?.big ? SIZE_BIT.big : 0);
  const skills = ids.map((id) => {
    const state = states.get(id);
    const cells: FieldCell[] = [];
    const gens = generatorsFor(id, settings, 'scratchpad').filter((g) => g.skills[0] === id);
    for (const size of sizes) {
      const mine = gens.filter((g) => offers(g, size));
      if (!mine.length) continue;
      const open = mine.filter((g) => !has(f.done[g.id], size));
      cells.push({
        id: `${id}/${size}`,
        kind: 'calc',
        skillId: id,
        size,
        label: SIZE_NAME[size][0]!.toUpperCase() + SIZE_NAME[size].slice(1),
        done: mine.length - open.length,
        total: mine.length,
        start(count) {
          const pool = open.length ? open : mine;
          const items = Array.from({ length: count }, (_, i) => planSized(id, size, settings, state, rand, (g) => g.id === pool[i % pool.length]!.id)!);
          return { kind: 'tasks', items };
        },
      });
    }
    for (const s of schemesFor(id)) {
      if (seen.has(s.id)) continue;
      seen.add(s.id);
      cells.push({ id: s.id, kind: 'help', skillId: id, label: `${s.icon} ${s.title}`, done: f.helps[s.id] || city?.schemeUse?.[s.id] ? 1 : 0, total: 1, start: () => ({ kind: 'help', scheme: s.id }) });
    }
    for (const b of bugsOfSkill(id)) {
      if (seen.has(b)) continue;
      seen.add(b);
      const trap = registry.trapFor(b)!;
      const stages = sizes.filter((z) => z === 'small' || (z === 'big' && trap.sizes?.includes('big')));
      const open = stages.filter((z) => !has(bugMask(b), z));
      // Riesen gibt es nur mit großen Zahlen, ihr Name verrät sich erst beim ersten Treffer nicht: er steht immer da
      cells.push({
        id: b,
        kind: 'bug',
        skillId: id,
        label: `${isGiant(b) ? '🗿 ' : ''}${creatureById(b)!.name}`,
        done: stages.length - open.length,
        total: stages.length,
        start: (count) => ({ kind: 'tasks', items: Array.from({ length: count }, (): PlannedItem => ({ skillId: id, generatorId: trap.id, mode: 'scratchpad', difficulty: closestLevel(trap, taskLevel(state)), reason: 'practice', size: open[0] ?? stages.at(-1)! })) }),
      });
    }
    return { id, title: registry.skill(id)!.title, cells };
  });
  const all = skills.flatMap((s) => s.cells);
  const ring = (kind: FieldCell['kind']): FieldRing => all.filter((c) => c.kind === kind).reduce((r, c) => ({ done: r.done + c.done, total: r.total + c.total }), { done: 0, total: 0 });
  // Erst verstehen, dann die Hilfe, dann groß, dann der Denkfehler, zuletzt die Werkstatt
  const rank = (c: FieldCell): number => (c.kind === 'calc' ? { small: 0, big: 2, shop: 4 }[c.size!] : c.kind === 'help' ? 1 : 3);
  const order = new Map(ids.map((id, i) => [id, i]));
  const open = all.filter((c) => c.done < c.total).sort((a, b) => rank(a) - rank(b) || order.get(a.skillId)! - order.get(b.skillId)!);
  return { skills, calc: ring('calc'), help: ring('help'), bug: ring('bug'), open };
}

/** Feldrunde: eine Aufgabe je Lücke, möglichst aus verschiedenen Skills. Sind alle zu, wird gemischt wiederholt. */
export function fieldRound(view: FieldView, count: number, rand: () => number = Math.random): readonly PlannedItem[] {
  const pool = view.open.filter((c) => c.kind !== 'help');
  const picked: FieldCell[] = [];
  const used = new Map<SkillId, number>();
  while (picked.length < count && pool.length) {
    const least = Math.min(...pool.map((c) => used.get(c.skillId) ?? 0));
    const next = pool.find((c) => (used.get(c.skillId) ?? 0) === least)!;
    pool.splice(pool.indexOf(next), 1);
    used.set(next.skillId, (used.get(next.skillId) ?? 0) + 1);
    picked.push(next);
  }
  const rest = view.skills.flatMap((s) => s.cells.filter((c) => c.kind !== 'help'));
  while (picked.length < count && rest.length) picked.push(rest[Math.floor(rand() * rest.length)]!);
  return picked.flatMap((c) => {
    const s = c.start(1);
    return s.kind === 'tasks' ? s.items : [];
  });
}

export const giantCount = (city: CityState | undefined): number => CREATURES.filter((c) => isGiant(c.id) && city?.creatures?.[c.id]?.caught).length;
