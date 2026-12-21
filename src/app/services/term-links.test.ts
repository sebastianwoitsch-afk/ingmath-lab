import { describe, expect, it } from 'vitest';
import { linkTerms } from './term-links';

const ids = (t: string) => linkTerms(t).filter((p) => typeof p !== 'string').map((p) => (p as { id: string }).id);

describe('Fachbegriffe in Aufgabentexten', () => {
  it('findet Begriffe mit Endung und verlinkt jeden nur einmal', () => {
    const t = 'Bestimme die Asymptoten und die Polstelle. Die Asymptote ist waagerecht.';
    expect(ids(t)).toEqual(['fn.asymptote', 'fn.pole']);
  });

  it('Text bleibt vollständig erhalten', () => {
    const t = 'Gib die Amplitude und die Periode der Sinuskurve an.';
    const joined = linkTerms(t).map((p) => (typeof p === 'string' ? p : p.text)).join('');
    expect(joined).toBe(t);
  });

  it('allgemeine Wörter werden nicht verlinkt', () => {
    expect(ids('Berechne die Summe der Zahlen.')).toEqual([]);
  });

  it('keine Treffer mitten im Wort', () => {
    expect(ids('Pole und Gegenpolstellenbetrachtung')).not.toContain('fn.pole');
  });
});

import { registry } from '../registry';
import { whyFor } from './why';

describe('„Warum?“ zu jedem Schritt', () => {
  it('jede Regel aller Module hat eine Begründung', () => {
    const missing = registry.modules().flatMap((m) => m.rules.map((r) => r.id)).filter((id) => !whyFor(id));
    expect(missing).toEqual([]);
  });
});

import { practiceUse } from './why';

describe('„Wofür brauchst du das?“', () => {
  it('jeder Skill hat einen Praxisbezug', () => {
    const missing = registry.allSkills().map((s) => s.id).filter((id) => !practiceUse(id));
    expect(missing).toEqual([]);
  });
});
