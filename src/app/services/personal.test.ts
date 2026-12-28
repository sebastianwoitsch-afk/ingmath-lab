import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '@core/persistence/store';
import { valuePart } from '../../ui/notes/target';
import { registry } from '../registry';
import { exerciseFromPlan } from './exercises';
import { isPinned, movePin, noteOf, notesFor, pinKey, pinsOf, togglePin, warningFor, withNote } from './personal';

const S = DEFAULT_SETTINGS;
const DAY = 86_400_000;
const task = (id: string, difficulty: number): any => exerciseFromPlan({ skillId: registry.generator(id as never)!.skills[0]!, generatorId: id, mode: 'scratchpad', difficulty, reason: 'practice' } as never, 7);

describe('Eigene Eselsbrücken und Merkzettel', () => {
  it('schreiben, ändern, leeren', () => {
    let s = withNote(S, 'fr/vieta', '  Summe vorne, Produkt hinten  ');
    expect(noteOf(s, 'fr/vieta')).toBe('Summe vorne, Produkt hinten');
    s = withNote(s, 'fr/vieta', ' ');
    expect(noteOf(s, 'fr/vieta')).toBeUndefined();
    expect(withNote(S, 'x', 'a'.repeat(999)).lawNotes!.x).toHaveLength(300);
  });
  it('erscheinen nur bei passenden Aufgaben, das Gesetz des Tipps zuerst, höchstens zwei', () => {
    const laws = registry.allLaws().filter((l) => l.skills.includes('fr.factor-vieta' as never));
    let s = S;
    for (const l of laws) s = withNote(s, l.id, `Satz ${l.code}`);
    const last = laws.at(-1)!;
    expect(notesFor(s, ['fr.factor-vieta' as never], [last.id])[0]!.law.id).toBe(last.id);
    expect(notesFor(s, ['fr.factor-vieta' as never]).length).toBeLessThanOrEqual(2);
    expect(notesFor(s, ['st.binomial' as never])).toEqual([]);
  });
  it('anheften, sortieren, abnehmen; Unbekanntes fällt weg', () => {
    const [a, b] = [pinKey('law', registry.allLaws()[0]!.id), pinKey('scheme', 'middle')];
    let s = togglePin(togglePin(togglePin(S, a), b), 'law:gibt/es-nicht');
    expect(pinsOf(s).map((p) => p.key)).toEqual([a, b]);
    s = movePin(s, b, -1);
    expect(pinsOf(s).map((p) => p.key)).toEqual([b, a]);
    expect(movePin(s, b, -1)).toBe(s);
    expect(isPinned(togglePin(s, b), b)).toBe(false);
  });
});

describe('Vorwarnung', () => {
  const now = 100 * DAY;
  const e = task('fr.vieta', 3);
  const bug = registry.generator('fr.vieta' as never)!.provokes[0]!;
  const ev = (...ago: number[]): any[] => ago.map((d) => ({ patternId: bug, attemptId: 'a', skillIds: e.skills, at: now - d * DAY }));
  const good = (n: number, ago: number): any[] => Array.from({ length: n }, () => ({ skillIds: e.skills, startedAt: now - ago * DAY, outcome: 'solved' }));
  it('erst beim zweiten Mal, nur frisch, nur beim selben Skill', () => {
    expect(warningFor(e, ev(1), [], now)).toBeUndefined();
    expect(warningFor(e, ev(1, 3), [], now)).toBe(bug);
    expect(warningFor(e, ev(1, 20), [], now)).toBeUndefined();
    expect(warningFor(task('eq.pq', 3), ev(1, 3), [], now)).toBeUndefined();
  });
  it('endet nach drei glatten Aufgaben', () => {
    expect(warningFor(e, ev(2, 3), good(2, 1), now)).toBe(bug);
    expect(warningFor(e, ev(2, 3), good(3, 1), now)).toBeUndefined();
    expect(warningFor(e, ev(2, 3), good(3, 5), now)).toBe(bug);
  });
  it('verrät nichts bei Fehlersuche und Auswahl', () => {
    expect(warningFor({ ...e, mode: 'bug-hunt' } as never, ev(1, 3), [], now)).toBeUndefined();
    const c = task('gr.unit-formula', 2);
    expect(warningFor(c, [1, 2].map((d) => ({ patternId: 'gr/unit-mismatch', attemptId: 'a', skillIds: c.skills, at: now - d * DAY })) as never, [], now)).toBeUndefined();
  });
});

it('Zeile übernehmen: Ins Wertefeld kommt nur die rechte Seite', () => {
  expect(valuePart('p=2')).toBe('2');
  expect(valuePart('2\\cdot 3=6')).toBe('6');
  expect(valuePart('x\\approx 0{,}33')).toBe('0{,}33');
  expect(valuePart('\\frac{3}{4}')).toBe('\\frac{3}{4}');
});
