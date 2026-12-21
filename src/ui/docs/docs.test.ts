import { describe, expect, it } from 'vitest';
import { DOC_SECTIONS } from './content';
import { searchDocs } from './DocsScreen';

describe('Dokumentation', () => {
  it('hat eindeutige Kapitel mit Inhalt', () => {
    expect(new Set(DOC_SECTIONS.map((s) => s.id)).size).toBe(DOC_SECTIONS.length);
    for (const s of DOC_SECTIONS) expect(s.blocks.length, s.id).toBeGreaterThan(0);
  });

  it('beschreibt alle Reiter, Modi und neuen Hilfen', () => {
    const all = JSON.stringify(DOC_SECTIONS);
    for (const w of ['Training', 'Dashboard', 'Wissen', 'Labs', 'Mehr', 'Schmierblatt', 'Bug-Hunt', 'Blitz', 'Zielform', 'Lückentext', 'Klausur-Simulation', 'Lernlandkarte', 'Fehler-Check', 'Warum?', 'Fachbegriffe', 'fx-87DE X', 'Sicherung', 'Eigene Aufgabe lösen']) expect(all, w).toContain(w);
  });

  it('Suche findet Kapitel über Wörter im Text', () => {
    expect(searchDocs('Halbwerts').map((s) => s.id)).toEqual([]);
    expect(searchDocs('Probe').map((s) => s.id)).toContain('scratchpad');
    expect(searchDocs('json importieren').map((s) => s.id)).toEqual(['data']);
    expect(searchDocs('').length).toBe(DOC_SECTIONS.length);
  });
});
