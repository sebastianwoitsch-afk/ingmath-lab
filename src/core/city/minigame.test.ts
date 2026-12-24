import { describe, expect, it } from 'vitest';
import type { SkillId } from '../ids';
import * as C from './index';

const T0 = Date.UTC(2026, 11, 24, 10);
const SK: C.CitySkill[] = ['a', 'b', 'c', 'd'].map((id) => ({ id: id as SkillId, prerequisites: [], district: 'fr', lane: 'l0' }));
const w: C.CityWorld = { skills: SK, skill: (id) => SK.find((s) => s.id === id), learning: () => true, daily: () => true, state: () => undefined };
const city = (today: Record<string, number> = {}): C.CityState => ({ ...C.newCity(w, T0), houses: { a: { level: 3, builtAt: 0 }, b: { level: 2, builtAt: 0 } } as never, coins: 100, today: { day: C.dayKey(T0), skills: today } });
const round = (right: number, wrong: number, total = 8, skills = ['a', 'b', 'a']): C.MiniRound => ({ skills, right, wrong, total });

describe('Minispiele abrechnen', () => {
  it('fehlerfrei: halber Lohn der Stufe 1', () => {
    const r = C.payMini(city(), w, round(8, 0), T0);
    expect(r.pay).toBe(Math.max(1, Math.round(C.wageFor(city(), w, 1, T0) / 2)));
    expect(r.city.coins).toBe(100 + r.pay);
  });
  it('jede falsche Antwort hebt eine richtige auf', () => {
    expect(C.miniScore(round(6, 2))).toBe(0.5);
    expect(C.miniScore(round(4, 4))).toBe(0);
    expect(C.payMini(city(), w, round(3, 5), T0).pay).toBe(0);
    expect(C.miniScore(round(5, 7, 5))).toBe(0);
    expect(C.miniScore(round(5, 0, 5))).toBe(1);
  });
  it('zählt je Skill einmal für die Münzenjagd, aber nicht als Übungstag', () => {
    const before = city({ a: 1 });
    const r = C.payMini(before, w, round(8, 0), T0).city;
    expect(r.today.skills).toEqual({ a: 2, b: 1 });
    expect(r.week).toEqual(before.week);
    expect(r.pennants).toBe(before.pennants);
    expect(C.payMini(before, w, round(8, 0), T0 + 86_400_000).city.today.skills).toEqual({ a: 1, b: 1 });
  });
  it('schon oft geübte Skills zahlen weniger', () => {
    const rich = { ...city({ a: 9, b: 9 }), houses: Object.fromEntries(SK.map((x) => x.id).map((k) => [k, { level: 5, builtAt: 0 }])) as never };
    const fresh = { ...rich, today: { day: C.dayKey(T0), skills: {} } };
    expect(C.miniWage(rich, w, ['a', 'b'], T0)).toBeLessThan(C.miniWage(fresh, w, ['a', 'b'], T0));
  });
});
