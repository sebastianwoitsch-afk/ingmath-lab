/** p29 (Lieferung 1 „Denkfehler der Grundlagen“): Auswahlaufgaben stimmen, Tafeln stimmen, Einheitenfehler werden benannt. */
import { describe, expect, it } from 'vitest';
import { evalFloat } from '@core/math/evaluate';
import { isRelation } from '@core/math/ast';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { isPrime, PREFIXES, RULES } from '../ui/knowledge/BasicTables';
import { registry } from './registry';
import { exerciseFromPlan } from './services/exercises';

const at = (latex: string, x: number): number | undefined => evalFloat(parseLatex(latex), { x });
const make = (id: string, difficulty: number, seed: number): any => exerciseFromPlan({ skillId: registry.generator(id as never)!.skills[0]!, generatorId: id, mode: 'scratchpad', difficulty, reason: 'practice' } as never, seed);

describe('Welche Umformung stimmt?', () => {
  it.each(['pr.root-or-stay', 'pr.split-exponent', 'pr.log-or-stay', 'pr.root-exists'])('%s: nur die richtige Zeile ist eine wahre Gleichung', (id) => {
    let seen = 0;
    for (const d of registry.generator(id as never)!.difficulties) for (let s = 1; s <= 60; s++) {
      const e = make(id, d, s);
      for (const o of e.choice.options) {
        const latex = o.text.slice(2, -2);
        const ast = parseLatex(latex);
        if (!isRelation(ast)) continue;
        seen++;
        const [l, r] = latex.split('=') as [string, string];
        // zwei Stellen: Eine falsche Zeile darf an einer davon zufällig passen
        const same = [11.3, 14.7].every((x) => { const [a, b] = [at(l, x), at(r, x)]; return a !== undefined && b !== undefined && Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a)); });
        expect(same, `${id} ${latex}`).toBe(o.correct);
      }
    }
    expect(seen).toBeGreaterThan(100);
  });
  it('gedrehte Differenz: Wert stimmt', () => {
    for (const d of [2, 4]) for (let s = 1; s <= 40; s++) {
      const e = make('fr.opposite-difference', d, s);
      const term = /\\\((.+?)\\\)/.exec(e.instruction)![1]!;
      expect(at(e.choice.options.find((o: any) => o.correct).text.slice(2, -2), 0.5)).toBeCloseTo(at(term, 0.5)!, 9);
    }
  });
});

describe('Einheiten', () => {
  it('jeder benannte Fehlwert unterscheidet sich vom richtigen Wert', () => {
    const names = new Set<string>();
    for (const id of ['gr.unit-convert', 'gr.prefixes', 'gr.speed']) for (const d of registry.generator(id as never)!.difficulties) for (let s = 1; s <= 60; s++)
      for (const c of make(id, d, s).table?.cells.flat() ?? []) for (const m of c.mistakes ?? []) {
        expect(m.value.num / m.value.den, `${id} ${d} ${s}`).not.toBeCloseTo(c.answer.num / c.answer.den, 12);
        if (m.bug) names.add(m.bug);
      }
    expect([...names]).toEqual(expect.arrayContaining(['gr/minutes-decimal', 'gr/speed-direction', 'gr/unit-direction', 'gr/prefix-step', 'gr/unit-square']));
  });
});

describe('Tafeln', () => {
  it('Primzahlen bis 100, Vorsätze und Teilbarkeitsregeln', () => {
    expect(Array.from({ length: 100 }, (_, i) => i + 1).filter(isPrime)).toEqual([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97]);
    expect(PREFIXES.map((p) => p[2])).toEqual([9, 6, 3, 0, -1, -2, -3, -6, -9]);
    expect(RULES.map((r) => r[0])).toEqual([2, 3, 4, 5, 6, 8, 9, 10, 11]);
  });
});
