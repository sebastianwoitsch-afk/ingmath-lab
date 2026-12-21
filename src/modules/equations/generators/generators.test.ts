import { describe, expect, it } from 'vitest';
import { createRng } from '@core/learning/generator/rng';
import type { DifficultyLevel } from '@core/learning/types';
import { verifyExercise } from '../../../test/generator-check';
import { EQ_GENERATORS, eqLookup, eqNumberPolicy } from '.';

const SEEDS = { scratchpad: 12, 'target-challenge': 4, 'bug-hunt': 4, blitz: 4, 'gap-fill': 4 } as const;

describe('Generatoren Gleichungen & Ungleichungen', () => {
  for (const gen of EQ_GENERATORS) {
    for (const mode of gen.modes) {
      it(`${gen.id} · ${mode}`, () => {
        for (const d of gen.difficulties) {
          for (let seed = 1; seed <= SEEDS[mode]; seed++) {
            const ex = gen.generate({ rng: createRng(seed * 7919 + d), mode, difficulty: d as DifficultyLevel, policy: eqNumberPolicy(d as DifficultyLevel) });
            expect(ex.mode).toBe(mode);
            verifyExercise(ex, eqNumberPolicy, eqLookup);
          }
        }
      }, 120_000);
    }
  }
});
