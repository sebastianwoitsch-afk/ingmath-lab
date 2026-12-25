import { describe, expect, it } from 'vitest';
import { isAcceptedVerdict } from '@core/cas/verdict';
import type { AttemptId, EpochMs, GeneratorId } from '@core/ids';
import { openMisses, type MissNote } from '@core/learning/miss';
import type { Exercise, PlannedItem, TrainingMode } from '@core/learning/types';
import { asLatex } from '@core/math/types';
import { createMemoryStore } from '@core/persistence/memory-store';
import { exportBackup, importBackup } from '@core/persistence/backup';
import type { AttemptLine, AttemptRow } from '@core/persistence/schema';
import { adapter, engine, registry } from '../registry';
import { exerciseFromPlan } from './exercises';
import { isPassed, missNote, similarTask } from './misses';
import type { ExerciseOutcome } from './progress';

const outcome = (lines: readonly [string, AttemptLine['verdict'], string?][] = [], extra: Partial<ExerciseOutcome> = {}): ExerciseOutcome => ({
  solved: false,
  wrongSteps: lines.filter((l) => l[1] === 'not-equivalent').length,
  maxHintLevel: 0,
  bugs: [],
  lines: lines.map(([latex, verdict, bug]) => ({ latex: asLatex(latex), verdict, bugs: bug ? [bug as never] : [], hintLevel: 0, at: 0 as EpochMs })),
  startedAt: 0 as EpochMs,
  finishedAt: 1 as EpochMs,
  ...extra,
});
const make = (generatorId: string, mode: TrainingMode, difficulty: 1 | 2 | 3 | 4 | 5, seed: number): Exercise =>
  exerciseFromPlan({ skillId: registry.generator(generatorId as GeneratorId)!.skills[0]!, generatorId: generatorId as GeneratorId, mode, difficulty, reason: 'practice' }, seed);
const noteOf = (e: Exercise, o: ExerciseOutcome): MissNote => missNote(e, { skillId: e.skills[0]! }, o)!;
const generators = registry.modules().flatMap((m) => m.generators);

describe('Nacharbeit', () => {
  it('jede Aufgabenform liefert zu jedem Aufgabentyp, was richtig gewesen wäre', () => {
    for (const g of generators)
      for (const mode of g.modes) {
        const e = make(g.id, mode, g.difficulties[0]!, 4711);
        const n = noteOf(e, outcome());
        expect(n, `${g.id} ${mode}`).toBeDefined();
        const shown = n.right?.latex ?? n.right?.text ?? n.cells?.[0]?.value ?? n.way?.[1];
        expect(shown, `${g.id} ${mode}`).toBeTruthy();
      }
  });

  it('die gezeigte nächste Zeile ist wirklich ein richtiger Schritt', () => {
    let checked = 0;
    // Stufe 5 fragt oft rückwärts nach einem Wert, dort gibt es keine nächste Zeile
    for (const [g, d] of generators.filter((x) => x.modes.includes('scratchpad')).flatMap((x) => x.difficulties.map((l) => [x, l] as const))) {
      const e = make(g.id, 'scratchpad', d, 99);
      if (e.mode !== 'scratchpad' || e.choice || e.table) continue;
      const n = noteOf(e, outcome([['1=2', 'not-equivalent']]));
      expect(n.kind).toBe('line');
      expect(n.yours?.latex).toBe('1=2');
      const right = n.right?.latex;
      expect(right, g.id).toBeTruthy();
      const ev = engine.evaluateStep({
        previous: e.start,
        current: right!,
        lineIndex: 1,
        domain: e.domain,
        targetForms: e.targetForms,
        bugPatterns: [],
        rules: registry.rulesFor([e.moduleId]),
        origin: e.start,
      });
      expect(isAcceptedVerdict(ev.verdict), `${g.id}: ${e.start.latex} → ${right} (${ev.verdict})`).toBe(true);
      checked++;
    }
    expect(checked).toBeGreaterThan(250);
  }, 120_000);

  it('rechnet nach der letzten richtigen Zeile weiter und nennt Fehlermuster und Gesetz', () => {
    const e = make('eq.linear', 'scratchpad', 3, 5);
    if (e.mode !== 'scratchpad') throw new Error('Schmierblatt erwartet');
    const first = e.reference[0]!.term.latex;
    const bug = registry.generator('eq.linear' as GeneratorId)!.provokes[0]!;
    const n = noteOf(e, outcome([[first, 'equivalent'], ['x=999', 'not-equivalent', bug]]));
    expect(n.from).toBe(adapter.parse(first).ok ? first : undefined);
    expect(n.right?.latex).toBe(e.reference[1]!.term.latex);
    expect(n.bug).toBe(bug);
    expect(n.lawId).toBeTruthy();
    expect(n.way!.length).toBeGreaterThan(2);
  });

  it('falsche Lösungsmenge: zeigt die richtige Menge, keine Umformung', () => {
    const e = make('eq.ineq-linear', 'scratchpad', 2, 5);
    if (e.mode !== 'scratchpad') throw new Error('Schmierblatt erwartet');
    const n = noteOf(e, outcome([...e.reference.map((s): [string, 'equivalent'] => [s.term.latex, 'equivalent']), ['L=\\{1\\}', 'not-equivalent']]));
    expect(n.right?.latex).toMatch(/^L=/);
  });

  it('Auswahl und Blitz: eigene Wahl neben der richtigen, mit Begründung', () => {
    const e = make('st.hypotheses', 'scratchpad', 1, 3);
    if (e.mode !== 'scratchpad' || !e.choice) throw new Error('Auswahl erwartet');
    const wrong = e.choice.options.findIndex((o) => !o.correct);
    const n = noteOf(e, outcome([[`\\text{Wahl ${wrong + 1}}`, 'not-equivalent']]));
    expect(n.yours?.text).toBe(e.choice.options[wrong]!.text);
    expect(n.right?.text).toBe(e.choice.options.find((o) => o.correct)!.text);
    expect(n.why).toBe(e.choice.options[wrong]!.feedback);
    const b = make('eq.linear', 'blitz', 1, 3);
    expect(noteOf(b, outcome()).question).toBeTruthy();
  });

  it('Tabellen: jeder Wert hat eine eigene, nicht leere Beschriftung', () => {
    for (const g of generators.filter((x) => x.modes.includes('scratchpad'))) {
      const e = make(g.id, 'scratchpad', g.difficulties[0]!, 5);
      if (e.mode !== 'scratchpad' || !e.table) continue;
      const at = noteOf(e, outcome()).cells!.map((c) => c.at.trim());
      expect(new Set(at).size, `${g.id} ${at.join(' | ')}`).toBe(at.length);
      expect(at, g.id).not.toContain('');
    }
  });

  it('geschafft ist nur, wer die nächste Zeile nicht hat verraten lassen', () => {
    expect(isPassed({ solved: true, maxHintLevel: 2 })).toBe(true);
    expect(isPassed({ solved: true, maxHintLevel: 3 })).toBe(false);
    expect(isPassed({ solved: false, maxHintLevel: 0 })).toBe(false);
  });

  it('ähnliche Aufgabe: gleicher Typ und gleiche Form, ab Stufe 3 eine leichter, nie unter der kleinsten', () => {
    const from = (difficulty: 1 | 2 | 3 | 4 | 5, generatorId = 'eq.linear'): PlannedItem => ({ skillId: 'eq.linear' as never, generatorId: generatorId as GeneratorId, mode: 'scratchpad', difficulty, reason: 'due' });
    expect([1, 2, 3, 5].map((d) => similarTask(from(d as 1), 'retry')!.difficulty)).toEqual([1, 2, 2, 4]);
    const late = generators.find((g) => g.difficulties[0] === 2)!;
    expect(similarTask(from(2, late.id), 'retry')!.difficulty).toBe(2);
    expect(similarTask(from(3, 'gibt.es-nicht'), 'retry')).toBeUndefined();
  });
});

describe('Fehlerheft', () => {
  const note = (id: string) => ({ generatorId: id, instruction: id }) as MissNote;
  const row = (id: string, at: number, miss = true): AttemptRow =>
    ({ id: `${id}${at}` as AttemptId, generatorId: id, startedAt: at, finishedAt: at, outcome: miss ? 'failed' : 'solved', ...(miss ? { miss: note(id) } : {}) }) as unknown as AttemptRow;

  it('verschwindet, sobald eine ähnliche Aufgabe geschafft ist, und kommt nach dem nächsten Fehler wieder', () => {
    expect(openMisses([row('a', 1), row('b', 2), row('a', 3, false)]).map((m) => m.note.generatorId)).toEqual(['b']);
    const again = openMisses([row('a', 1), row('a', 3, false), row('a', 5), row('a', 6)]);
    expect(again).toHaveLength(1);
    expect(again[0]).toMatchObject({ at: 6, count: 2 });
  });

  it('jüngste zuerst, höchstens zwanzig', () => {
    const many = Array.from({ length: 30 }, (_, i) => row(`g${i}`, i));
    const open = openMisses(many);
    expect(open).toHaveLength(20);
    expect(open[0]!.note.generatorId).toBe('g29');
  });

  it('steht in der Sicherung und übersteht die Wiederherstellung', async () => {
    const a = createMemoryStore();
    await a.putAttempt(row('a', 1));
    const file = await exportBackup(a, 'test', {});
    const b = createMemoryStore();
    expect((await importBackup(b, JSON.stringify(file), 'merge-newer')).ok).toBe(true);
    expect(openMisses(await b.recentAttempts(10))).toHaveLength(1);
  });
});
