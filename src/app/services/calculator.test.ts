import { describe, expect, it } from 'vitest';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { createRng } from '@core/learning/generator/rng';
import { evalFloat } from '@core/math/evaluate';
import { registry } from '../registry';
import { calculatorRecipe } from './calculator';

describe('Rechnerwege fx-87DE X', () => {
  it('jeder Generator hat ein Rezept oder ist ausdrücklich „ohne Rechnerweg“', () => {
    const missing = registry.modules().flatMap((m) => m.generators.filter((g) => !m.calculator?.[g.id]).map((g) => g.id));
    expect(missing).toEqual([]);
  });

  it('erwartete Anzeige stimmt mit der Eingabe überein (Zahlrezepte)', () => {
    const seen: string[] = [];
    for (const m of registry.modules())
      for (const g of m.generators) {
        const kind = m.calculator?.[g.id];
        if (!kind || kind === 'none' || !g.modes.includes('scratchpad')) continue;
        for (const d of g.difficulties.slice(0, 3)) {
          for (let seed = 1; seed <= 4; seed++) {
            const ex = g.generate({ rng: createRng(seed * 131 + d), mode: 'scratchpad', difficulty: d, policy: g.policy?.(d) ?? m.numberPolicy(d) });
            const r = calculatorRecipe(ex, kind);
            if (!r) continue;
            seen.push(g.id);
            for (const s of r.steps) {
              if (!s.input || !s.expect || s.expect.startsWith('\\text')) continue;
              if (r.title === 'Mit Basis-N umrechnen') continue;
              const a = evalFloat(parseLatex(s.input), {});
              const approx = s.expect.startsWith('\\approx');
              const b = evalFloat(parseLatex(s.expect.replace('\\approx', '').replace('{,}', '.')), {});
              if (a === undefined || b === undefined) continue;
              expect(Math.abs(a - b), `${g.id}: ${s.input} = ${s.expect}`).toBeLessThan((approx ? 1e-5 : 1e-6) * Math.max(1, Math.abs(b)));
            }
          }
        }
      }
    // die meisten Aufgabentypen bekommen tatsächlich einen Rechnerweg
    expect(new Set(seen).size).toBeGreaterThan(60);
  });

  it('Gleichung: Lösung speichern und mit MENU 7 prüfen', () => {
    const g = registry.generator('eq.pq' as never)!;
    const ex = g.generate({ rng: createRng(7), mode: 'scratchpad', difficulty: 2, policy: registry.module(g.moduleId)!.numberPolicy(2) });
    const r = calculatorRecipe(ex, 'equation')!;
    expect(r.kind).toBe('check');
    expect(r.steps.some((s) => s.keys.includes('STO x'))).toBe(true);
    expect(r.steps.some((s) => s.keys.startsWith('MENU 7'))).toBe(true);
  });

  it('Zahlensysteme: Basis-N mit Ziel-Taste', () => {
    const g = registry.generator('ns.bin-to-dec' as never)!;
    const ex = g.generate({ rng: createRng(3), mode: 'scratchpad', difficulty: 2, policy: registry.module(g.moduleId)!.numberPolicy(2) });
    const r = calculatorRecipe(ex, 'base-n')!;
    expect(r.steps[0]!.keys).toContain('BIN');
    expect(r.steps[1]!.keys).toContain('DEC');
  });
});

describe('Rechnerweg Funktion', () => {
  it('Wertetabelle mit dem Term von f, Bogenmaß bei Trigonometrie', () => {
    const ex = {
      mode: 'scratchpad',
      start: { latex: 'f(x)=0', ast: parseLatex('f(x)=0'), kind: 'equation' },
      reference: [],
      targetForms: [],
      domain: { variables: [{ name: 'x', set: 'R', role: 'unknown' }], functions: { f: { param: 't', body: parseLatex('2\\sin(t)-1') } } },
      plot: { curves: [], x: [-4, 4], y: [-3, 3] },
    } as never;
    const r = calculatorRecipe(ex, 'function')!;
    expect(r.steps[0]!.keys).toContain('Bogenmaß');
    expect(r.steps[1]!.input).toContain('\\sin(x)-1');
    expect(r.steps[2]!.keys).toContain('Start -4, Ende 4');
  });
});
