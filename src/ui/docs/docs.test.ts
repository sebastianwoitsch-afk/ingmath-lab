import { describe, expect, it } from 'vitest';
import { registry } from '../../app/registry';
import { allSheets } from '../../app/services/sheets';
import { CREATURES, HUNT_ONLY } from '@core/city/bestiary';
import { FINDS } from '@core/city/museum';
import { RESIDENTS } from '@core/city/residents';
import { SCHEMES } from '@core/city/schemes';
import { DOC_SECTIONS } from './content';
import { searchDocs } from './DocsScreen';

describe('Dokumentation', () => {
  it('hat eindeutige Kapitel mit Inhalt', () => {
    expect(new Set(DOC_SECTIONS.map((s) => s.id)).size).toBe(DOC_SECTIONS.length);
    for (const s of DOC_SECTIONS) expect(s.blocks.length, s.id).toBeGreaterThan(0);
  });

  it('beschreibt alle Reiter, Modi und neuen Hilfen', () => {
    const all = JSON.stringify(DOC_SECTIONS);
    for (const w of ['Training', 'Dashboard', 'Wissen', 'Labs', 'Mehr', 'Schmierblatt', 'Bug-Hunt', 'Blitz', 'Zielform', 'Lückentext', 'Klausur-Simulation', 'Lernlandkarte', 'Fehler-Check', 'Warum?', 'Fachbegriffe', 'fx-87DE X', 'Sicherung', 'Eigene Aufgabe lösen', 'Themenkarten', 'Mini-Übung', 'Sachaufgabe', 'Fehlerheft', 'Grundrechnen', 'Rechenstadt']) expect(all, w).toContain(w);
  });

  it('nennt die Zahlen, die in der App wirklich gelten', () => {
    const all = JSON.stringify(DOC_SECTIONS);
    const words = ['Null', 'Ein', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn'];
    for (const text of [`insgesamt ${allSheets().length}.`, `Jedes der ${CREATURES.length} Wesen`, `${words[HUNT_ONLY.size]} Wesen triffst du nur auf der Jagd`, `${RESIDENTS.length} Figuren`, `${FINDS.length} Fundstücke`, `${SCHEMES.length} Rechenschemata`]) expect(all, text).toContain(text);
  });

  it('nennt jedes Lab', () => {
    const labs = JSON.stringify(DOC_SECTIONS.find((s) => s.id === 'labs'));
    for (const m of registry.modules()) for (const l of m.labs ?? []) expect(labs, l.title).toContain(l.title.replace(/ \(.*\)$/, ''));
  });

  it('Suche findet Kapitel über Wörter im Text', () => {
    expect(searchDocs('Halbwerts').map((s) => s.id)).toEqual([]);
    expect(searchDocs('Probe').map((s) => s.id)).toContain('scratchpad');
    expect(searchDocs('json importieren').map((s) => s.id)).toEqual(['data']);
    expect(searchDocs('').length).toBe(DOC_SECTIONS.length);
  });
});
