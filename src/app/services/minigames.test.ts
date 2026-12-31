import { describe, expect, it } from 'vitest';
import { registry } from '../registry';
import { claims, pairs } from './minigames';

const all = registry.topologicalSkills();

describe('Minispiele', () => {
  it('jeder Skill für sich: „Wahr oder falsch“ liefert Fragen mit Auflösung', () => {
    let none = 0;
    let yes = 0;
    let no = 0;
    for (const id of all) {
      const list = claims([id], 4, 5, {});
      if (!list.length) none++;
      for (const c of list) {
        expect(c.skillId).toBe(id);
        expect(c.truth, `${id} ${c.latex}`).toBeTruthy();
        expect(c.latex).not.toMatch(/undefined|NaN/);
        if (!c.isTrue) expect(c.truth).not.toBe(c.latex);
        if (c.isTrue) yes++;
        else no++;
      }
    }
    // Reine Auswahl-Skills wie der Trick-Blick liefern hier nichts
    expect(none).toBeLessThan(115);
    expect(Math.abs(yes - no) / (yes + no)).toBeLessThan(0.2);
  }, 120_000);

  it('gemischte Runden sind voll, bunt und wiederholbar', () => {
    for (let s = 1; s <= 12; s++) {
      const list = claims(all, 8, s, {});
      expect(list).toHaveLength(8);
      expect(new Set(list.map((c) => c.latex)).size).toBe(8);
      expect(new Set(list.map((c) => c.skillId)).size).toBeGreaterThan(5);
    }
    expect(claims(all, 8, 3, {})).toEqual(claims(all, 8, 3, {}));
    expect(claims([], 8, 3, {})).toEqual([]);
  }, 60_000);

  it('Paare: jede linke Seite passt nur zu ihrer rechten', () => {
    let full = 0;
    for (let s = 1; s <= 20; s++) {
      const list = pairs(s % 2 ? all : all.slice(0, 6), 5, s, {});
      if (list.length === 5) full++;
      expect(new Set(list.map((p) => p.left)).size).toBe(list.length);
      expect(new Set(list.map((p) => p.right)).size).toBe(list.length);
      for (const p of list) expect(p.left).not.toBe(p.right);
    }
    expect(full).toBe(20);
  }, 60_000);

  it('Paare auch bei einem einzigen Haus, wo der Skill es hergibt', () => {
    // Auch wenn viele Skills keine Paare liefern, kommt eine volle Runde zusammen (p45)
    for (let s = 1; s <= 60; s++) expect(pairs(registry.allSkills().map((k) => k.id), 5, s, {}).length, `Runde ${s}`).toBeGreaterThanOrEqual(3);
    expect(pairs(['fr.distribute' as never], 5, 9, {}).length).toBeGreaterThanOrEqual(3);
  }, 120_000);
});
