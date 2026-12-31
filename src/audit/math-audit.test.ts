/**
 * Mathematik-Prüfung über alle Bereiche: jede Wissenskarte, die gezeigte Aussage neben der
 * Prüf-Instanz, jedes Fehlermuster, exakte Werte am Einheitskreis und ein Regel-Fuzzing an
 * echten Aufgaben (jede Regel an jeder Stelle jeder Zeile des Referenzwegs). Nicht äquivalent
 * dürfen nur die bewusst folgernden Schritte sein (Quadrieren, mit Nenner multiplizieren,
 * Probe, x und y tauschen).
 */
import { describe, expect, it } from 'vitest';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { checkEquivalence } from '@core/cas/equivalence';
import { verifyLaw } from '@core/knowledge/verify';
import { createRng } from '@core/learning/generator/rng';
import { evalFloat } from '@core/math/evaluate';
import { toLatex } from '@core/math/latex';
import { trigExact } from '@core/math/trig';
import { registry } from '../app/registry';

/** Regeln, die absichtlich nur folgern (Verdikt ⚠ bzw. Probe nötig) oder Rollen tauschen. */
const NOT_EQUIVALENCE = new Set(['eq/square-both', 'eq/multiply-denominators', 'core/probe', 'fn/swap-xy', 'it/substitute', 'it/back']);

describe('Mathematik-Prüfung', () => {
  it('alle Wissenskarten sind korrekt (Aussage, Bedingung, Herleitung)', () => {
    const issues = registry.allLaws().flatMap((l) => verifyLaw(l).map((i) => `${l.code} ${i.message}`));
    expect(issues).toEqual([]);
  });

  it('exakte Werte am Einheitskreis stimmen für Vielfache von π/6 und π/4', () => {
    const bad: string[] = [];
    for (const den of [1, 2, 3, 4, 6])
      for (let k = -4 * den; k <= 4 * den; k++)
        for (const [fn, f] of [['Sin', Math.sin], ['Cos', Math.cos], ['Tan', Math.tan]] as const) {
          const x = (k * Math.PI) / den;
          const v = trigExact(fn, parseLatex(`\\frac{${k}\\pi}{${den}}`));
          if (!v) {
            if (fn !== 'Tan' || Math.abs(Math.cos(x)) > 1e-9) bad.push(`${fn}(${k}π/${den}) fehlt`);
          } else if (Math.abs((evalFloat(v, {}) ?? NaN) - f(x)) > 1e-9) bad.push(`${fn}(${k}π/${den}) = ${toLatex(v)}`);
        }
    expect(bad).toEqual([]);
  });

  it('Regeln und Referenzwege bleiben an echten Aufgaben äquivalent', { timeout: 300_000 }, () => {
    const rules = registry.rulesFor(registry.modules().map((m) => m.manifest.id));
    const bad: string[] = [];
    const seen = new Set<string>();
    for (const m of registry.modules())
      for (const g of m.generators) {
        if (!g.modes.includes('scratchpad')) continue;
        for (const d of g.difficulties)
          for (let seed = 1; seed <= 3; seed++) {
            const ex = g.generate({ rng: createRng(seed * 7919 + d), mode: 'scratchpad', difficulty: d, policy: m.numberPolicy(d) });
            if (ex.mode !== 'scratchpad' || ex.table || ex.choice) continue;
            const lines = [ex.start.ast, ...ex.reference.map((s) => s.term.ast)];
            ex.reference.forEach((s, i) => {
              if (NOT_EQUIVALENCE.has(s.ruleId)) return;
              const rel = checkEquivalence(lines[i]!, lines[i + 1]!, { domain: ex.domain, samples: 24 }).relation;
              if (rel !== 'equivalent') bad.push(`${g.id} Schritt ${i + 1} (${s.ruleId}): ${rel}`);
            });
            for (const line of lines)
              // Bei Differenzialgleichungen ist y eine Funktion, bei komplexen Zahlen i keine Variable: Dort gelten nur die Regeln des eigenen Bereichs
              for (const r of ex.domain.ode || ex.domain.complex ? (g.strategyFor?.(ex.domain) ?? g.strategy) : rules) {
                if (NOT_EQUIVALENCE.has(r.id)) continue;
                for (const a of r.apply(line).slice(0, 3)) {
                  const key = `${r.id}|${toLatex(a.before)}`;
                  if (seen.has(key)) continue;
                  seen.add(key);
                  const rel = checkEquivalence(line, a.result, { domain: ex.domain, samples: 24 }).relation;
                  if (rel !== 'equivalent') bad.push(`${r.id}: ${toLatex(line)} → ${toLatex(a.result)} (${rel})`);
                }
              }
          }
      }
    expect(bad).toEqual([]);
    expect(seen.size).toBeGreaterThan(5000);
  });
});
