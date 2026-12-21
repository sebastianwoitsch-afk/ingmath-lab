import { describe, expect, it } from 'vitest';
import { createRng } from '@core/learning/generator/rng';
import type { DifficultyLevel } from '@core/learning/types';
import { verifyExercise } from '../../../test/generator-check';
import { FR_GENERATORS, frLookup, frNumberPolicy } from '.';

const SEEDS = { scratchpad: 200, 'target-challenge': 25, 'bug-hunt': 12, blitz: 12, 'gap-fill': 25 } as const;

describe('Generatoren Brüche, Terme & Faktorisieren', () => {
  for (const gen of FR_GENERATORS) {
    for (const mode of gen.modes) {
      it(`${gen.id} · ${mode}`, () => {
        for (const d of gen.difficulties) {
          for (let seed = 1; seed <= SEEDS[mode]; seed++) {
            const ex = gen.generate({ rng: createRng(seed * 7907 + d), mode, difficulty: d as DifficultyLevel, policy: frNumberPolicy(d as DifficultyLevel) });
            expect(ex.mode).toBe(mode);
            verifyExercise(ex, gen.policy ?? frNumberPolicy, frLookup);
          }
        }
      });
    }
  }
});
