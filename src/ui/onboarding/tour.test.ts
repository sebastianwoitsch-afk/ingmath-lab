import { describe, expect, it } from 'vitest';
import { DOC_SECTIONS } from '../docs/content';
import { TOUR } from './tour';

describe('Einführung', () => {
  it('hat eindeutige Themen mit Text', () => {
    expect(new Set(TOUR.map((s) => s.id)).size).toBe(TOUR.length);
    for (const s of TOUR) {
      expect(s.title, s.id).not.toBe('');
      expect(s.text.length, s.id).toBeGreaterThan(20);
    }
  });

  it('verweist nur auf vorhandene Kapitel der Dokumentation', () => {
    const ids = new Set(DOC_SECTIONS.map((d) => d.id));
    for (const s of TOUR) if (s.docId) expect(ids.has(s.docId), s.id).toBe(true);
  });

  it('beschreibt alle Reiter, Modi und Werkzeuge', () => {
    const all = JSON.stringify(TOUR);
    for (const w of ['Training', 'Stadt', 'Schnuppern', 'Dashboard', 'Wissen', 'Labs', 'Mehr', 'Schmierblatt', 'Bug-Hunt', 'Blitz', 'Zielform', 'Lückentext', 'Klausur-Simulation', 'Eigene Aufgabe lösen', 'Lernlandkarte', 'Fehler-Check', 'Mini-Lektion', 'Warum?', 'Probe', 'Lexikon', 'Tafeln', 'Einstufungstest', 'Lerninhalte', 'fx-87DE X', 'Sicherung', 'Dokumentation', 'offline'])
      expect(all, w).toContain(w);
  });
});
