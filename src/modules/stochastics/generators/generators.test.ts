import { describe, expect, it } from 'vitest';
import { createRng } from '@core/learning/generator/rng';
import type { DifficultyLevel, TableTask } from '@core/learning/types';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { evaluate } from '@core/math/evaluate';
import * as Q from '@core/math/rational';
import type { Rational } from '@core/math/types';
import { verifyExercise } from '../../../test/generator-check';
import { ST_GENERATORS, stLookup, stNumberPolicy } from '.';

/** Tabellenaufgaben: Summenzeile/-spalte und Zeilen mit Summe 1 stimmen. */
function checkTable(t: TableTask): void {
  const v = t.cells.map((row) => row.map((c) => ('answer' in c ? c.answer : (evaluate(parseLatex(c.given), {}) as { value: Rational }).value)));
  if (t.sums) {
    for (const row of v) expect(Q.eq(row.slice(0, -1).reduce(Q.add, Q.ZERO), row.at(-1)!)).toBe(true);
    for (let j = 0; j < v[0]!.length; j++) expect(Q.eq(v.slice(0, -1).reduce((s, r) => Q.add(s, r[j]!), Q.ZERO), v.at(-1)![j]!)).toBe(true);
  }
  for (const i of t.sumToOneRows ?? []) expect(Q.eq(v[i]!.reduce(Q.add, Q.ZERO), Q.ONE)).toBe(true);
  expect(t.cells.flat().some((c) => 'answer' in c)).toBe(true);
}

const SEEDS = { scratchpad: 12, 'target-challenge': 4, 'bug-hunt': 6, blitz: 6, 'gap-fill': 6 } as const;

describe('Generatoren Stochastik (Kopfrechen-Garantie, exakte Referenzwege)', () => {
  for (const gen of ST_GENERATORS) {
    for (const mode of gen.modes) {
      it(`${gen.id} · ${mode}`, () => {
        for (const d of gen.difficulties) {
          for (let seed = 1; seed <= SEEDS[mode]; seed++) {
            const ex = gen.generate({ rng: createRng(seed * 7919 + d), mode, difficulty: d as DifficultyLevel, policy: stNumberPolicy(d as DifficultyLevel) });
            expect(ex.mode).toBe(mode);
            if (ex.mode === 'scratchpad' && ex.table) {
              checkTable(ex.table);
              continue;
            }
            if (ex.mode === 'scratchpad' && ex.choice) {
              expect(ex.choice.options.filter((o) => o.correct)).toHaveLength(1);
              expect(new Set(ex.choice.options.map((o) => o.text)).size).toBe(ex.choice.options.length);
              expect(ex.choice.options.every((o) => o.feedback.length > 10)).toBe(true);
              continue;
            }
            expect(ex.domain.bindings).toBeDefined();
            verifyExercise(ex, stNumberPolicy, stLookup);
          }
        }
      }, 120_000);
    }
  }
});
