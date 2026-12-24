/** Fester Zufall aus einem Text: gleicher Tag, gleiche Angebote. */
import { createRng } from '../learning/generator/rng';
import type { Rng } from '../learning/types';

export const hash = (s: string): number => [...s].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0, 0x811c9dc5);
export const seeded = (s: string): Rng => createRng(hash(s));
