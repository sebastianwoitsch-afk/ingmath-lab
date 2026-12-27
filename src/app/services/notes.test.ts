import { beforeEach, describe, expect, it } from 'vitest';
import { createRng } from '@core/learning/generator/rng';
import { asLatex } from '@core/math/types';
import { registry } from '../registry';
import { checkNotes, checkWanted, contextOf, freeContext, loadNotes, saveNotes, schemeContext, startShown, wantCheck, type NoteLine } from './notes';

const math = (...xs: string[]): NoteLine[] => xs.map((value) => ({ kind: 'math', value }));
const tones = (start: string, ...xs: string[]) => checkNotes(math(...xs), freeContext(start)).map((r) => r?.tone);
const last = (start: string, ...xs: string[]) => checkNotes(math(...xs), freeContext(start)).at(-1)!;

describe('Prüfung: Satz des Vieta', () => {
  it('Summe und Produkt müssen zur Aufgabe passen, egal wie die Buchstaben heißen', () => {
    expect(tones('x^2+5x+6', 'p\\cdot q=6', 'p+q=5', 'u\\cdot v=5', 'u+v=6')).toEqual(['ok', 'ok', 'bad', 'bad']);
    expect(last('x^2+5x+6', 'p+q=6').text).toContain('Summe und Produkt vertauscht');
    expect(tones('x^2-4x-12=0', 'x_1\\cdot x_2=-12', 'x_1+x_2=4')).toEqual(['ok', 'ok']);
    expect(last('x^2-4x-12=0', 'x_1+x_2=-4').text).toContain('gedrehtem Vorzeichen');
  });
  it('ein Zahlenpaar wird ausprobiert', () => {
    expect(tones('x^2+5x+6', 'p=2', 'q=3')).toEqual(['muted', 'ok']);
    expect(last('x^2+5x+6', 'p=1', 'q=6').text).toMatch(/Malgenommen .*6.* zusammengezählt .*7/);
    expect(last('x^2-3x+2=0', 'u=1', 'v=2').text).toContain('Es sind die Lösungen');
  });
  it('p und q der pq-Formel sind keine gesuchten Zahlen; Mitte und Abstand auch nicht', () => {
    expect(tones('x^2-4x-12=0', 'p=-4', 'q=-12', 'x=-\\frac{p}{2}\\pm\\sqrt{(\\frac{p}{2})^2-q}', 'x=2\\pm4')).toEqual(['ok', 'ok', 'ok', 'ok']);
    expect(tones('x^2-4x-12=0', 'm=2', 'd=4')).toEqual(['muted', 'muted']);
  });
  it('geratene Klammern werden ausmultipliziert, auch nach dem Ausklammern', () => {
    expect(last('x^2+5x+6', '(x-2)(x-3)').text).toContain('Dreh in beiden Klammern das Vorzeichen um');
    expect(last('x^2+5x+6', 'x^2+5x+6=(x+1)(x+6)').text).toContain('aber die Summe nicht');
    expect(tones('2x^3-16x^2+30x', 'p\\cdot q=15', '(x-3)(x-5)', '2x(x-3)(x-5)', '2x(x+3)(x+5)')).toEqual(['ok', 'ok', 'ok', 'bad']);
  });
});

describe('Prüfung: Zahlen, Umformungen, Widersprüche', () => {
  it('Zahlenrechnungen', () => {
    expect(tones('x', '2\\cdot3=6', '2+3=6', '\\frac14=0,25', '\\frac13=0,33', '\\frac13\\approx0,33', '\\frac10=0', '3<2')).toEqual(['ok', 'bad', 'ok', 'warn', 'ok', 'bad', 'bad']);
    expect(last('x', '3^2=6').bug).toBeTruthy();
  });
  it('Gleichungen: Probe, falsche Umformung, Folgefehler', () => {
    expect(tones('3x+5=11', '3x=6', 'x=2', 'x=3')).toEqual(['ok', 'ok', 'bad']);
    const r = checkNotes(math('3x=16', 'x=\\frac{16}{3}', '6x=32'), freeContext('3x+5=11'));
    expect(r[0]!.tone).toBe('bad');
    expect(r[2]!.text).toContain('Folgt richtig aus Zeile 1');
  });
  it('Scheinlösungen heißen auch so', () => {
    const r = checkNotes(math('-x+3=(x+3)^2', 'x=-6'), freeContext('\\sqrt{-x+3}=x+3'));
    expect(r[1]).toMatchObject({ tone: 'warn', bug: 'Scheinlösung' });
  });
  it('eine eigene Nebenrechnung gilt nicht als Fehler', () => {
    expect(tones('x^2+5x+6', 'x+2', '7', 'a+b', 'D=9')).not.toContain('bad');
  });
  it('eigene Buchstaben: Werte und Gleichungen müssen zusammenpassen', () => {
    expect(tones('5', 'a=2', 'b=3', 'a+b=5', 'a\\cdot b=5')).toEqual(['muted', 'muted', 'ok', 'bad']);
  });
  it('Text bleibt ungeprüft, Unlesbares wird nicht als falsch gemeldet', () => {
    const r = checkNotes([{ kind: 'text', value: 'erst ausklammern' }, { kind: 'math', value: '\\frac{1}{}' }], freeContext('x'));
    expect(r[0]).toBeUndefined();
    expect(r[1]!.tone).toBe('muted');
  });
});

describe('Bezug zur Aufgabe', () => {
  const all = registry.modules().flatMap((m) => m.generators.map((g) => ({ g, m })));
  it('kein richtiger Lösungsweg wird bemängelt, in keinem Bereich', () => {
    const bad: string[] = [];
    const warns: string[] = [];
    let seen = 0;
    let slowest = 0;
    for (const { g, m } of all) {
      if (!g.modes.includes('scratchpad')) continue;
      for (const d of [1, 3, 5] as const) {
        let e;
        try {
          e = g.generate({ rng: createRng(d * 77), mode: 'scratchpad', difficulty: d, policy: g.policy?.(d) ?? m.numberPolicy(d) });
        } catch {
          continue;
        }
        if (e.mode !== 'scratchpad' || !startShown(e)) continue;
        seen++;
        const t0 = performance.now();
        const lines = math(...e.reference.map((s) => s.term.latex as string));
        checkNotes(lines, contextOf(e)).forEach((r, i) => r?.tone === 'bad' && bad.push(`${g.id} ${d}: ${e.start.latex} | ${lines[i]!.value} | ${r.bug ?? ''} ${r.text}`));
        checkNotes(lines, contextOf(e)).forEach((r, i) => r?.tone === 'warn' && warns.push(`${g.id} ${d}: ${e.start.latex} | ${lines[i]!.value} | ${r.bug ?? ''} ${r.text}`));
        slowest = Math.max(slowest, performance.now() - t0);
      }
    }
    expect(bad).toEqual([]);
    expect(seen).toBeGreaterThan(300);
    // Gelb nur dort, wo wirklich eine Probe nötig ist
    expect(warns.filter((w) => !/Probe|Scheinlösung/.test(w))).toEqual([]);
    expect(slowest).toBeLessThan(3000);
  }, 240_000);
  it('eine falsche Zeile gilt nie als richtig', () => {
    const passed: string[] = [];
    let seen = 0;
    let red = 0;
    for (const { g, m } of all) {
      if (!g.modes.includes('bug-hunt')) continue;
      for (const d of [1, 3, 5] as const) {
        let e;
        try {
          e = g.generate({ rng: createRng(d * 31), mode: 'bug-hunt', difficulty: d, policy: g.policy?.(d) ?? m.numberPolicy(d) });
        } catch {
          continue;
        }
        if (e.mode !== 'bug-hunt') continue;
        seen++;
        const c = checkNotes(math(...e.lines.slice(1, e.faultyIndex + 1).map((l) => l.latex as string)), contextOf(e)).at(-1)!;
        if (c.tone === 'bad') red++;
        if (c.tone === 'ok') passed.push(`${g.id} ${d}: ${e.lines[0]!.latex} | ${e.lines[e.faultyIndex]!.latex} | ${c.text}`);
      }
    }
    expect(passed).toEqual([]);
    expect(red / seen).toBeGreaterThan(0.85);
  }, 240_000);
  it('ein gesuchter Ansatz wird nicht verraten', () => {
    const hidden = all.flatMap(({ g, m }) => {
      try {
        const e = g.generate({ rng: createRng(3), mode: 'scratchpad', difficulty: 3, policy: g.policy?.(3) ?? m.numberPolicy(3) });
        return e.mode === 'scratchpad' && (e.guide?.setup || e.table || e.choice) ? [e] : [];
      } catch {
        return [];
      }
    });
    expect(hidden.some((e) => e.guide?.setup)).toBe(true);
    for (const e of hidden) expect(contextOf(e).start).toBeUndefined();
  }, 60_000);
  it('Rechenschema: Bezug erst, wenn alle Zahlen dastehen', () => {
    expect(schemeContext('\\(x^2+b\\,x+c\\)', { b: '-4', c: '' }).ctx.start).toBeUndefined();
    const { ctx } = schemeContext('\\(x^2+b\\,x+c\\)', { b: '-4', c: '-12' });
    expect(checkNotes(math('(x-6)(x+2)', '(x+6)(x-2)'), ctx).map((r) => r!.tone)).toEqual(['ok', 'bad']);
  });
});

describe('Speicher', () => {
  const box = new Map<string, string>();
  beforeEach(() => {
    box.clear();
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => box.set(k, v), removeItem: (k: string) => box.delete(k) } });
  });
  it('je Aufgabe ein Blatt, höchstens 30', () => {
    saveNotes('a', math('x'), 1);
    expect(loadNotes('a')).toEqual(math('x'));
    expect(loadNotes('b')).toEqual([]);
    for (let i = 0; i < 30; i++) saveNotes(`n${i}`, math(asLatex('1')), 10 + i);
    expect(loadNotes('a')).toEqual([]);
    saveNotes('n5', []);
    expect(loadNotes('n5')).toEqual([]);
  });
  it('kaputte Daten stören nicht; die Prüfung ist am Anfang aus', () => {
    box.set('ingmath.notes.v1', '{kaputt');
    expect(loadNotes('a')).toEqual([]);
    expect(checkWanted()).toBe(false);
    wantCheck(true);
    expect(checkWanted()).toBe(true);
  });
});
