import { describe, expect, it } from 'vitest';
import type { TopicSheet } from '@core/knowledge/sheet';
import { verifySheet } from '@core/knowledge/verify-sheet';
import { registry } from '../registry';
import { SHEET_WEB } from './sheet-web';
import { allSheets, sheetLinks } from './sheets';

describe('Themenkarten', () => {
  it.each(allSheets().map((s) => [s.title, s] as const))('%s: jede Formel, jeder Rechenweg und jede Zahl stimmt', (_t, sheet) => {
    expect(verifySheet(sheet).map((i) => `${i.where}: ${i.message}`)).toEqual([]);
  });

  it('verweisen nur auf vorhandene Wissenskarten und Skills, jeder Skill hat höchstens eine Karte', () => {
    const laws = new Set(registry.allLaws().map((l) => l.id));
    const seen = new Set<string>();
    for (const sheet of allSheets()) {
      for (const s of [...sheet.skills, ...(sheet.related ?? [])]) expect(registry.skill(s), `${sheet.id} → ${s}`).toBeDefined();
      for (const s of sheet.skills) {
        expect(seen.has(s), `${s} doppelt`).toBe(false);
        seen.add(s);
        expect(sheet.sections.some((sec) => sec.forSkills?.includes(s)), `${sheet.id}: Einstieg für ${s}`).toBe(true);
      }
      expect(new Set(sheet.sections.map((s) => s.id)).size).toBe(sheet.sections.length);
      for (const sec of sheet.sections) for (const b of sec.blocks) if (b.kind === 'formula' && b.law) expect(laws.has(b.law), b.law).toBe(true);
    }
  });

  it('jeder Skill hat eine Themenkarte', () => {
    const covered = new Set(allSheets().flatMap((s) => s.skills));
    expect(registry.modules().flatMap((m) => m.skills.map((s) => s.id)).filter((id) => !covered.has(id))).toEqual([]);
  });

  it.each(allSheets().map((s) => [s.title, s] as const))('%s hat Leitbild, Alltagsbeispiele und Lückenbeispiele', (_t, sheet) => {
    const kinds = sheet.sections.flatMap((s) => s.blocks.map((b) => b.kind));
    expect(kinds.filter((k) => k === 'analogy').length).toBeGreaterThanOrEqual(1);
    expect(kinds.filter((k) => k === 'life').length).toBeGreaterThanOrEqual(6);
    expect(kinds.filter((k) => k === 'faded').length).toBeGreaterThanOrEqual(3);
  });

  it('Formeln in Texten sind vollständig ausgezeichnet', () => {
    const bad: string[] = [];
    const walk = (v: unknown, path: string): void => {
      if (typeof v === 'string') {
        if (/latex|formula|verifyAs|wrong|right|instance|answer|check|approx|^ask$/.test(path.split('.').at(-1)!)) return;
        if ((v.match(/\\\(/g) ?? []).length !== (v.match(/\\\)/g) ?? []).length) bad.push(`${path}: ${v}`);
        if ((v.match(/\*\*/g) ?? []).length % 2) bad.push(`${path}: ${v}`);
        if (/\\[a-z]/.test(v.replace(/\\\(.*?\\\)/g, ''))) bad.push(`${path}: ${v}`);
      } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
      else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!['facts', 'numbers', 'lines'].includes(k)) walk(x, `${path}.${k}`);
    };
    for (const s of allSheets()) walk(s, s.id);
    expect(bad).toEqual([]);
  });

  it('falsche Angaben würden auffallen', () => {
    const base = allSheets()[0]!;
    const broken = { ...base, facts: ['\\log_2 32=6'], numbers: [['\\lg 2', '0.31']] } as unknown as TopicSheet;
    expect(verifySheet(broken)).toHaveLength(2);
  });
});

describe('Verweise zwischen den Karten', () => {
  const ids = new Set(allSheets().map((s) => s.id));
  it('Grundlagen und weiterführende Karten ergeben sich aus den Voraussetzungen', () => {
    for (const s of allSheets()) {
      const { base, next } = sheetLinks(s);
      expect(base.length + next.length, s.id).toBeGreaterThan(0);
      for (const x of [...base, ...next]) expect(x.id).not.toBe(s.id);
      expect(base.filter((x) => next.includes(x)), s.id).toEqual([]);
    }
    expect(sheetLinks(allSheets().find((s) => s.id === 'pr/logarithm')!).base.map((s) => s.id)).toContain('pr/powers');
  });
  it('Verweise im Text führen zu vorhandenen Karten', () => {
    const refs = [...JSON.stringify(allSheets()).matchAll(/\[\[([^|\]]+)\|([^\]]+)\]\]/g)];
    expect(refs.length).toBeGreaterThanOrEqual(6);
    for (const r of refs) expect(ids.has(r[1]!), r[0]).toBe(true);
  });
  it('jede Karte hat mindestens eine Seite im Netz, nur https und bekannte Anbieter', () => {
    expect(Object.keys(SHEET_WEB).sort()).toEqual([...ids].sort());
    for (const l of Object.values(SHEET_WEB).flat()) expect(l.url).toMatch(/^https:\/\/de\.(serlo|wikipedia|wikibooks)\.org\/\S+$/);
  });
});
