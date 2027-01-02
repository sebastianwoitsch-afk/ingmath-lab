/** Lernfeld Grundrechnen: Lücken, Feldrunde, Wappen, Große Aufträge und zweite Jagdstufe. */
import { describe, expect, it } from 'vitest';
import { GIANTS, checkMilestones, crestOf, finishJob, newCity, orderOffers, payMode, schemesFor, statueOf, tickCreatures, creatureTask, CREATURES, type CityState } from '@core/city';
import type { EpochMs, ModuleId, SkillId } from '@core/ids';
import { EMPTY_FIELD, noteFieldTask, noteHelp, type FieldProgress } from '@core/learning/field';
import type { FSRSState } from '@core/learning/types';
import { DEFAULT_SETTINGS } from '@core/persistence/store';
import type { Settings } from '@core/persistence/schema';
import { registry } from '../registry';
import { cityWorld, exerciseForItem, jobItems, couldSlip } from './city';
import { exerciseFromPlan } from './exercises';
import { bugsOfSkill, fieldRound, fieldView, growItem, readySizes, seedField, trapBug } from './field';

const GR = 'gr' as ModuleId;
const NOW = new Date(2027, 0, 7, 12).getTime(); // Donnerstag
const ids = registry.topologicalSkills().filter((id) => registry.skill(id)!.moduleId === GR);
const st = (level: 1 | 2 | 3 | 4 | 5): FSRSState => ({ phase: 'review', level, stability: 50, difficulty: 5, due: (NOW + 9 * 86_400_000) as EpochMs, lastReview: NOW as EpochMs, reps: 5, lapses: 0, learningStep: 0 });
const states = (level: 1 | 2 | 3 | 4 | 5 = 4) => new Map<SkillId, FSRSState>(ids.map((id) => [id, st(level)]));
const withField = (field: FieldProgress): Settings => ({ ...DEFAULT_SETTINGS, field });

describe('Lernfeld Grundrechnen', () => {
  it('zählt nur, was täglich geübt wird', () => {
    const none = fieldView(GR, DEFAULT_SETTINGS, new Map(), undefined);
    expect(none.skills).toEqual([]);
    expect(none.calc.total + none.help.total + none.bug.total).toBe(0);
    const one = fieldView(GR, { ...DEFAULT_SETTINGS, accepted: ['gr.nines'] }, new Map(), undefined);
    expect(one.skills.map((s) => s.id)).toEqual(['gr.nines']);
    expect(one.open[0]!.size).toBe('small');
  });

  it('deckt alle 32 Aufgabentypen, 13 Hilfen und 25 Denkfehler ab; jeder Skill hat mindestens eine Hilfe', () => {
    const v = fieldView(GR, DEFAULT_SETTINGS, states(), undefined);
    expect(v.skills).toHaveLength(15);
    const gens = registry.module(GR)!.generators;
    expect(v.calc.total).toBe(gens.length + gens.filter((g) => g.sizes?.includes('big')).length + gens.filter((g) => g.sizes?.includes('shop')).length);
    expect(v.help.total).toBe(13);
    expect(ids.filter((id) => !schemesFor(id).length)).toEqual([]);
    expect(new Set(ids.flatMap(bugsOfSkill).filter((b) => b.startsWith('gr/'))).size).toBe(25);
    expect(registry.module(GR)!.bugPatterns.filter((b) => !registry.trapFor(b.id))).toEqual([]);
  });

  it('jede Zelle startet Aufgaben, die sie auch wirklich schließen', () => {
    let f: FieldProgress = EMPTY_FIELD;
    const s = states();
    for (let round = 0; round < 400; round++) {
      const v = fieldView(GR, withField(f), s, undefined);
      const c = v.open[0];
      if (!c) break;
      const start = c.start(3);
      if (start.kind === 'help') {
        f = noteHelp(f, start.scheme, NOW);
        continue;
      }
      expect(start.items, c.id).toHaveLength(3);
      for (const item of start.items) {
        const e = exerciseForItem(item);
        const trap = trapBug(e.generatorId);
        if (trap) expect(couldSlip(e, trap)).toBe(true);
        f = noteFieldTask(f, { skillId: item.skillId, generatorId: e.generatorId, size: e.size ?? 'small', solved: true, ...(trap ? { trap } : {}) });
      }
    }
    const v = fieldView(GR, withField(f), s, undefined);
    expect(v.open).toEqual([]);
    for (const r of [v.calc, v.help, v.bug]) expect(r.done).toBe(r.total);
    // auch ohne Lücken gibt es eine Feldrunde
    expect(fieldRound(v, 5)).toHaveLength(5);
  });

  it('Feldrunde nimmt verschiedene Skills und ändert die tägliche Übung nicht', () => {
    const v = fieldView(GR, DEFAULT_SETTINGS, states(), undefined);
    for (const n of [3, 5, 10]) {
      const items = fieldRound(v, n);
      expect(items).toHaveLength(n);
      expect(new Set(items.map((i) => i.skillId)).size).toBe(n);
      expect(items.every((i) => i.reason === 'practice' && i.size)).toBe(true);
    }
  });

  it('ausgeschaltete große Zahlen tauchen nirgends mehr auf', () => {
    const off = { ...DEFAULT_SETTINGS, bigNumbers: false, field: { ...EMPTY_FIELD, skills: { 'gr.order': { turn: 9, pin: 'big' as const } } } };
    const v = fieldView(GR, off, states(), undefined);
    expect(v.skills.flatMap((s) => s.cells).filter((c) => c.size && c.size !== 'small')).toEqual([]);
    const item = { skillId: 'gr.order' as SkillId, generatorId: 'gr.order' as never, mode: 'scratchpad' as const, difficulty: 3 as const, reason: 'due' as const };
    expect(growItem(item, off, st(5))).toBe(item);
    expect(readySizes('gr.order' as SkillId, off, st(5))).toEqual([]);
  });

  it('wird nur aus gewöhnlichen Aufgaben groß, nicht im Einstieg, bei Fehlersuche oder Prüfungen', () => {
    const s = withField({ ...EMPTY_FIELD, skills: { 'gr.order': { turn: 5 } } });
    const item = { skillId: 'gr.order' as SkillId, generatorId: 'gr.order' as never, mode: 'blitz' as const, difficulty: 3 as const };
    expect(growItem({ ...item, reason: 'due' }, s, st(4))).toMatchObject({ size: 'big', mode: 'scratchpad', reason: 'due' });
    expect(growItem({ ...item, reason: 'due' }, s, st(3)).size).toBeUndefined();
    for (const reason of ['entry', 'new-skill', 'check', 'retry', 'bug-focus'] as const) expect(growItem({ ...item, reason }, s, st(5)).size).toBeUndefined();
    expect(growItem({ ...item, reason: 'due', focusBug: 'gr/left-to-right' as never }, s, st(5)).size).toBeUndefined();
    expect(growItem({ ...item, reason: 'due', size: 'small' }, s, st(5)).size).toBe('small');
  });

  it('übernimmt beim ersten Start, was schon geschafft ist', () => {
    const f = seedField([{ generatorId: 'gr.order' as never, outcome: 'solved' }, { generatorId: 'gr.speed' as never, outcome: 'failed' }], { schemeUse: { order: { skills: ['gr.order'] } }, creatures: { 'gr/cut-off': { seen: 1, hits: 0, caught: 2 } }, updatedAt: 7 } as unknown as CityState);
    expect(f).toMatchObject({ done: { 'gr.order': 1 }, helps: { order: 7 }, bugs: { 'gr/cut-off': 1 } });
  });
});

describe('Lernfeld und Stadt', () => {
  const grown = (n: number): FieldProgress => ({ ...EMPTY_FIELD, skills: Object.fromEntries(ids.slice(0, n).map((id) => [id, { big: 4 }])) });
  const town = (s: Settings) => {
    const world = cityWorld(s, states());
    return { world, city: newCity(world, NOW) };
  };

  it('Wappen: Bronze ab fünf Skills mit großen Zahlen, Silber mit je einer benutzten Hilfe; einmal verdient bleibt es', () => {
    const four = town(withField(grown(4)));
    expect(crestOf(four.city, four.world, 'gr')).toMatchObject({ big: 4, bronze: false, silver: false });
    const five = town(withField(grown(5)));
    const r = checkMilestones(five.city, five.world, NOW);
    expect(r.reached.map((m) => m.id)).toContain('crest-gr-bronze');
    const helps = Object.fromEntries(ids.map((id) => [schemesFor(id)[0]!.id, 1]));
    const all = town(withField({ ...EMPTY_FIELD, helps }));
    expect(crestOf(all.city, all.world, 'gr')).toMatchObject({ helped: 15, helpable: 15, silver: true, bronze: false });
    const back = checkMilestones(r.city, four.world, NOW);
    expect(back.city.milestones['crest-gr-bronze']).toBeDefined();
  });

  it('Großer Auftrag: nur für Häuser, die große Zahlen kennen, 25 oder 50 Prozent mehr Lohn', () => {
    const plain = town(withField(EMPTY_FIELD));
    const first = cityWorld(withField(EMPTY_FIELD), states(3));
    expect(orderOffers(plain.city, first, () => ['Probe'], NOW).every((o) => !o.size)).toBe(true);
    const { world, city } = town(withField(grown(15)));
    const sizes = new Set<string>();
    for (let d = 0; d < 20; d++) {
      const offers = orderOffers(city, world, () => ['Probe'], NOW + d * 86_400_000);
      expect(offers.filter((o) => o.size).length).toBeLessThanOrEqual(1);
      for (const o of offers.filter((x) => x.size)) {
        sizes.add(o.size!);
        const c = { ...city, orders: [o] };
        const job = { kind: 'build', orderId: o.id, stage: 0 } as const;
        const items = jobItems(job, c, world, withField(grown(15)), 5);
        expect(items).toHaveLength(3);
        expect(items.every((i) => i.size === o.size && exerciseFromPlan(i, 9).size === o.size)).toBe(true);
        expect(payMode(c, job).bonus! / payMode({ ...c, orders: [{ ...o, size: undefined } as never] }, job).bonus!).toBeCloseTo(o.size === 'big' ? 1.25 : 1.5);
      }
    }
    expect([...sizes].sort()).toEqual(['big', 'shop']);
  });

  it('Riesen kommen erst mit großen Zahlen, zählen nicht für die Statue und geben zu fünft ein Denkmal', () => {
    const small = cityWorld(withField(EMPTY_FIELD), states(3));
    const big = cityWorld(withField(grown(15)), states());
    for (const g of GIANTS) {
      expect(small.lairs!(g), g).toEqual([]);
      expect(big.lairs!(g).length, g).toBeGreaterThan(0);
      expect(jobItems({ kind: 'hunt', creature: g, skillId: big.lairs!(g)[0] as SkillId }, newCity(big, NOW), big, withField(grown(15))).every((i) => couldSlip(exerciseFromPlan(i, 3), g) && i.size === 'big')).toBe(true);
    }
    const caught = (xs: readonly string[]) => Object.fromEntries(xs.map((id) => [id, { seen: 1 as EpochMs, hits: 0, caught: 1 as EpochMs }]));
    const city = newCity(big, NOW);
    expect(statueOf({ ...city, creatures: caught(CREATURES.filter((c) => c.home === 'gr' && !GIANTS.includes(c.id)).map((c) => c.id)) }, 'gr')).toBeDefined();
    expect(checkMilestones({ ...city, creatures: caught(GIANTS.slice(1)) }, big, NOW).reached.map((m) => m.id)).not.toContain('giants');
    expect(checkMilestones({ ...city, creatures: caught(GIANTS) }, big, NOW).reached.map((m) => m.id)).toContain('giants');
    expect(tickCreatures(city, big, ['gr/zero-lost'], NOW).creatures!['gr/zero-lost']!.at).toBeDefined();
  });

  it('zweite Jagdstufe: gleiche Falle mit großen Zahlen, zwei von drei richtig genügen', () => {
    const { world, city } = town(withField(grown(15)));
    const id = 'gr/left-to-right';
    const c: CityState = { ...city, creatures: { [id]: { seen: 1 as EpochMs, hits: 0, caught: 1 as EpochMs } } };
    const job = { kind: 'hunt', creature: id, skillId: 'gr.order' as SkillId, big: true } as const;
    const items = jobItems(job, c, world, withField(grown(15)));
    expect(items.map((i) => exerciseFromPlan(i, 4).size)).toEqual(['big', 'big', 'big']);
    const log = (n: number) => [0, 1, 2].map((i) => ({ skillId: 'gr.order' as SkillId, passed: i < n, hint: 0 as const, pay: 1 }));
    expect(finishJob(c, world, job, log(1), NOW).city.creatures![id]!.big).toBeUndefined();
    expect(finishJob(c, world, job, log(2), NOW).city.creatures![id]!.big).toBe(NOW);
    // ein gefangener Riese gilt gleich als übertragen
    const giant = { ...city, creatures: { 'gr/zero-lost': { seen: 1 as EpochMs, hits: 2, at: 'gr.quick-times' } } };
    expect(creatureTask(giant, world, { skillId: 'gr.quick-times', slips: [], dodged: ['gr/zero-lost'] }, NOW).city.creatures!['gr/zero-lost']!.big).toBe(NOW);
  });
});
