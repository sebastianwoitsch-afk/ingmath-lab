import { describe, expect, it } from 'vitest';
import type { EpochMs, GeneratorId, SkillId } from '@core/ids';
import { DEFAULT_FSRS_PARAMETERS } from '@core/learning/fsrs/params';
import { createScheduler } from '@core/learning/fsrs/scheduler';
import { createRng } from '@core/learning/generator/rng';
import { planSession } from '@core/learning/planner/planner';
import type { FSRSState } from '@core/learning/types';
import { exportBackup, importBackup } from '@core/persistence/backup';
import { createMemoryStore } from '@core/persistence/memory-store';
import type { Settings } from '@core/persistence/schema';
import { DEFAULT_SETTINGS } from '@core/persistence/store';
import { registry } from '../registry';
import { practiceItems } from './exercises';
import {
  acceptedNew,
  canDisableGenerator,
  generatorsFor,
  inactivePrerequisites,
  isDaily,
  isLawHidden,
  isLawOutOfPlan,
  isLawTest,
  learnGraph,
  learnStates,
  openPrerequisites,
  reconcileContent,
  statusCounts,
  statusOf,
  suggestSkills,
  withDaily,
  withGenerator,
  withoutDaily,
  withSkillStatus,
  withSuggestLater,
} from './tracks';

const S = (id: string) => id as SkillId;
const skills = registry.allSkills();
const engineering = skills.filter((s) => s.track === 'engineering').map((s) => s.id);
const settled = (): Settings => reconcileContent(DEFAULT_SETTINGS, skills)!;

describe('Lerninhalte: Migration und neue Skills', () => {
  it('erster Start: alles auf „Lernen“, alle Skills bekannt', () => {
    const s = settled();
    expect(s.knownSkills).toHaveLength(skills.length);
    expect(statusCounts(s)).toEqual({ learn: skills.length, test: 0, off: 0 });
    expect(s.newSkills ?? []).toHaveLength(0);
    expect(reconcileContent(s, skills)).toBeUndefined();
  });

  it('„Nur Abiturstoff“ wird zu Ingenieur-Skills auf „Aus“ und verschwindet', () => {
    const s = reconcileContent({ ...DEFAULT_SETTINGS, abiturOnly: true }, skills)!;
    expect(engineering.length).toBeGreaterThan(0);
    expect(engineering.every((id) => statusOf(id, s) === 'off')).toBe(true);
    expect(statusCounts(s).off).toBe(engineering.length);
    expect('abiturOnly' in s).toBe(false);
  });

  it('nach einem Update: unbekannte Skills kommen auf „Test“ und in den Hinweis', () => {
    const before = skills.slice(0, skills.length - 3);
    const old = reconcileContent(DEFAULT_SETTINGS, before)!;
    const next = reconcileContent(old, skills)!;
    const fresh = skills.slice(-3).map((s) => s.id);
    expect(fresh.every((id) => statusOf(id, next) === 'test')).toBe(true);
    expect(next.newSkills).toEqual(fresh);
    expect(before.every((s) => statusOf(s.id, next) === 'learn')).toBe(true);
    // eine bewusste Wahl wird nicht überschrieben
    const chosen = withSkillStatus(next, [fresh[0]!], 'learn');
    expect(reconcileContent(chosen, skills)).toBeUndefined();
  });

  it('„Lernen“ wird nicht gespeichert, Test/Aus schon', () => {
    let s = withSkillStatus(settled(), [S('eq.gauss')], 'test');
    expect(s.skillStatus).toEqual({ 'eq.gauss': 'test' });
    s = withSkillStatus(s, [S('eq.gauss')], 'learn');
    expect(s.skillStatus).toEqual({});
  });
});

describe('Lerninhalte: Filter', () => {
  it('Lernplan-Graph enthält nur Lern-Skills; Voraussetzungen auf „Test“ gelten als erfüllt', () => {
    const dependent = skills.find((s) => s.prerequisites.length > 0)!;
    const prereq = dependent.prerequisites[0]!;
    const s = withSkillStatus(settled(), [prereq], 'test');
    const g = learnGraph(s);
    expect(g.nodes.has(prereq)).toBe(false);
    expect(g.nodes.has(dependent.id)).toBe(true);
    expect(g.nodes.get(dependent.id)!.prerequisites).not.toContain(prereq);
    expect(inactivePrerequisites(dependent.id, s)).toContain(prereq);
    expect(learnGraph(settled()).nodes.size).toBe(skills.length);
  });

  it('der Tagesplan enthält keine Test- und Aus-Skills, auch wenn sie fällig wären', () => {
    const scheduler = createScheduler(DEFAULT_FSRS_PARAMETERS);
    const now = Date.UTC(2026, 11, 17) as EpochMs;
    const testIds = skills.filter((s) => s.moduleId === 'eq').map((s) => s.id);
    const offIds = skills.filter((s) => s.moduleId === 'st').map((s) => s.id);
    let s = withSkillStatus(settled(), testIds, 'test');
    s = withSkillStatus(s, offIds, 'off');
    // alle Skills fällig
    const due: FSRSState = {
      ...scheduler.newCard((now - 30 * 86_400_000) as EpochMs),
      phase: 'review',
      due: (now - 86_400_000) as EpochMs,
      stability: 2,
      difficulty: 5,
      reps: 3,
      lapses: 0,
      lastReview: (now - 3 * 86_400_000) as EpochMs,
    };
    const all = new Map(skills.map((x) => [x.id, due] as const));
    const blocked = new Set([...testIds, ...offIds]);
    for (let seed = 1; seed <= 5; seed++) {
      const items = planSession({
        now,
        size: 12,
        graph: learnGraph(s),
        states: learnStates(all, s),
        scheduler,
        generatorsFor: (id) => (statusOf(id, s) === 'learn' ? generatorsFor(id, s) : []),
        bugProfile: [],
        modes: ['scratchpad', 'bug-hunt', 'blitz', 'target-challenge', 'gap-fill'],
        newSkillsLimit: 3,
        rng: createRng(seed),
      });
      expect(items.length).toBeGreaterThan(0);
      expect(items.filter((i) => blocked.has(i.skillId))).toEqual([]);
    }
  });

  it('abgewählte Aufgabentypen kommen nicht mehr vor, der letzte bleibt immer an', () => {
    const skill = S('eq.poly-division');
    const gens = registry.generatorsFor(skill).map((g) => g.id);
    expect(gens.length).toBe(3);
    let s = withGenerator(settled(), gens[0]!, false);
    s = withGenerator(s, gens[1]!, false);
    expect(generatorsFor(skill, s).map((g) => g.id)).toEqual([gens[2]]);
    expect(canDisableGenerator(gens[2]!, skill, s)).toBe(false);
    for (let i = 0; i < 10; i++) for (const it of practiceItems(skill, undefined, 4, s)) expect(it.generatorId).toBe(gens[2]);
    // alle abgewählt (z. B. alte Sicherung) → wieder alle
    s = withGenerator(s, gens[2]!, false);
    expect(generatorsFor(skill, s)).toHaveLength(3);
  });

  it('Generatoren mit Auswahl haben einen lesbaren Namen', () => {
    const multi = skills.filter((x) => registry.generatorsFor(x.id).length > 1);
    expect(multi.length).toBeGreaterThan(5);
    for (const x of multi) for (const g of registry.generatorsFor(x.id)) expect(g.title, g.id).toBeTruthy();
  });

  it('Wissenskarten folgen ihren Skills', () => {
    const law = registry.allLaws().find((l) => l.skills.length === 1)!;
    const id = law.skills[0]!;
    const base = settled();
    expect([isLawHidden(law, base), isLawTest(law, base), isLawOutOfPlan(law, base)]).toEqual([false, false, false]);
    const t = withSkillStatus(base, [id], 'test');
    expect([isLawHidden(law, t), isLawTest(law, t), isLawOutOfPlan(law, t)]).toEqual([false, true, true]);
    const o = withSkillStatus(base, [id], 'off');
    expect([isLawHidden(law, o), isLawTest(law, o), isLawOutOfPlan(law, o)]).toEqual([true, false, true]);
  });

  it('Sicherung und Wiederherstellung behalten die Auswahl', async () => {
    const a = createMemoryStore();
    const chosen = withGenerator(withSkillStatus(settled(), [S('eq.gauss')], 'test'), 'eq.gauss-special' as GeneratorId, false);
    await a.putSettings(chosen);
    const file = await exportBackup(a, '2.0.0', {});
    const b = createMemoryStore();
    expect((await importBackup(b, JSON.stringify(file), 'replace')).ok).toBe(true);
    const restored = await b.settings();
    expect(restored.skillStatus).toEqual({ 'eq.gauss': 'test' });
    expect(restored.disabledGenerators).toEqual(['eq.gauss-special']);
    expect(restored.knownSkills).toHaveLength(skills.length);
  });
});

describe('Tägliche Übung: nur von Hand', () => {
  const NOW = 1_800_000_000_000 as EpochMs;
  const st = (stability = 20): FSRSState => ({ phase: 'review', stability, difficulty: 5, due: NOW, lastReview: NOW, reps: 1, lapses: 0, learningStep: 0 });
  const none = new Map<SkillId, FSRSState>();
  const scheduler = createScheduler(DEFAULT_FSRS_PARAMETERS, () => 0.5);
  const R = (s: FSRSState) => scheduler.retrievability(s, NOW);

  it('„Lernen“ allein genügt nicht; aufgenommen oder schon geübt schon', () => {
    const s = settled();
    const a = S('fr.distribute');
    expect(isDaily(a, s, none)).toBe(false);
    expect(isDaily(a, s, new Map([[a, st()]]))).toBe(true);
    expect(isDaily(a, withDaily(s, [a]), none)).toBe(true);
    // aufgenommen hebt „Test“ auf, herausnehmen setzt „Test“ und lässt den Lernstand in Ruhe
    const test = withSkillStatus(s, [a], 'test');
    expect(isDaily(a, test, new Map([[a, st()]]))).toBe(false);
    expect(statusOf(a, withDaily(test, [a]))).toBe('learn');
    const out = withoutDaily(withDaily(s, [a]), a);
    expect(isDaily(a, out, new Map([[a, st()]]))).toBe(false);
    expect(out.accepted).toEqual([]);
  });

  it('der Tagesplan nimmt von allein nichts Neues dazu', () => {
    const s = settled();
    const plan = (x: Settings, states = none) =>
      planSession({ now: NOW, size: 6, graph: learnGraph(x), states, scheduler, generatorsFor: (id) => generatorsFor(id, x), bugProfile: [], modes: ['scratchpad', 'gap-fill', 'blitz'], newSkillsLimit: 3, newSkills: acceptedNew(x, states), rng: createRng(1) });
    expect(plan(s)).toEqual([]);
    const known = new Map([[S('fr.distribute'), st()]]);
    expect(new Set(plan(s, known).map((i) => i.skillId))).toEqual(new Set(['fr.distribute']));
    // aufgenommen: kommt dran, auch wenn Voraussetzungen fehlen
    const hard = S('st.bayes');
    expect(plan(withDaily(s, [hard])).some((i) => i.skillId === hard && i.reason === 'new-skill')).toBe(true);
    // nach der ersten Übung ist er kein neuer Skill mehr
    expect(acceptedNew(withDaily(s, [hard]), new Map([[hard, st()]]))).toEqual([]);
  });

  it('Vorschläge: nur mit sitzenden Voraussetzungen, „Später“ blendet eine Woche aus', () => {
    const s = settled();
    const first = suggestSkills(s, none, R, NOW, 3);
    expect(first).toHaveLength(3);
    for (const id of first) expect(registry.skill(id)!.prerequisites).toHaveLength(0);
    const later = withSuggestLater(s, [first[0]!], NOW);
    expect(suggestSkills(later, none, R, NOW, 3)).not.toContain(first[0]);
    expect(suggestSkills(later, none, R, NOW + 8 * 86_400_000, 3)).toContain(first[0]);
    expect(suggestSkills(withDaily(s, [first[0]!]), none, R, NOW, 3)).not.toContain(first[0]);
    const deep = skills.find((x) => x.prerequisites.length > 0)!;
    expect(openPrerequisites(deep.id, s, none)).toEqual(deep.prerequisites);
  });
});

describe('Grundrechnen bei bestehenden Nutzern', () => {
  it('alle zehn Skills kommen auf „Test“, nichts landet von selbst in der täglichen Übung', () => {
    const all = registry.allSkills();
    const old = all.filter((s) => s.moduleId !== 'gr').map((s) => s.id);
    const next = reconcileContent({ ...DEFAULT_SETTINGS, knownSkills: old, accepted: [old[0]!] }, all)!;
    const fresh = all.filter((s) => s.moduleId === 'gr').map((s) => s.id);
    expect(fresh).toHaveLength(10);
    expect(fresh.every((id) => next.skillStatus?.[id] === 'test')).toBe(true);
    expect(next.accepted).toEqual([old[0]]);
    // Nur die Sachaufgaben mit Prozent bauen darauf auf, kein älterer Skill
    expect(all.filter((s) => s.moduleId !== 'gr' && s.id !== 'fr.word-fractions').some((s) => s.prerequisites.some((p) => fresh.includes(p)))).toBe(false);
  });
});

describe('Sachaufgaben und Verfahrenswahl bei bestehenden Nutzern', () => {
  it('alle zehn Skills kommen auf „Test“ und keiner der älteren setzt sie voraus', () => {
    const all = registry.allSkills();
    const fresh = all.filter((s) => /\.(word|choose)-/.test(s.id)).map((s) => s.id);
    expect(fresh).toHaveLength(10);
    const next = reconcileContent({ ...DEFAULT_SETTINGS, knownSkills: all.map((s) => s.id).filter((id) => !fresh.includes(id)) }, all)!;
    expect(fresh.every((id) => next.skillStatus?.[id] === 'test')).toBe(true);
    expect(next.accepted ?? []).toEqual([]);
    expect(all.filter((s) => !fresh.includes(s.id)).some((s) => s.prerequisites.some((p) => fresh.includes(p)))).toBe(false);
  });
});
