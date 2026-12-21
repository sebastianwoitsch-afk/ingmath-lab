import { createRng as createSeeded } from '../../math/random';
import type { Rng } from '../types';

/** Generator-Rng (mulberry32) – Aufgaben sind über den Seed reproduzierbar. */
export const createRng = (seed: number): Rng => createSeeded(seed);
