/** Schätzfrage vor einer großen Aufgabe: drei Größenordnungen, eine passt. */
import { toNumber } from '../../math/rational';
import type { Estimate, Rng, TaskCore } from '../types';

const clean = (x: number): number => Number(x.toPrecision(6));

/**
 * Die nächstliegende runde Größe und zwei weitere, jeweils um den Faktor 10 auseinander.
 * Werte wie 3 000 liegen zwischen zwei Zehnerpotenzen; dann sind es 300, 3 000 und 30 000.
 */
export function estimateOf(value: number, rng: Rng): Estimate | undefined {
  const size = Math.abs(value);
  if (!(size >= 30) || !Number.isFinite(size)) return undefined;
  const log = Math.log10(size);
  const part = log - Math.floor(log);
  const right = clean((part < 0.25 ? 1 : part > 0.75 ? 10 : 3) * 10 ** Math.floor(log) * Math.sign(value));
  // Trifft eine Vorgabe den genauen Wert, wäre die Aufgabe damit gelöst
  if (Math.abs(right - value) < 1e-9 * size) return undefined;
  const low = rng.pick([-2, -1, 0]);
  const options = [low, low + 1, low + 2].map((k) => clean(right * 10 ** k));
  return options.some((x) => Math.abs(x) < 1 || x === value) ? { right, options: [right, clean(right * 10), clean(right * 100)] } : { right, options };
}

/** Geschätzt wird das Endergebnis, also der letzte gesuchte Wert. */
export function withEstimate(core: TaskCore, rng: Rng): TaskCore {
  if (core.noEstimate || core.estimate || !core.table) return core;
  const last = core.table.cells.flat().filter((c) => 'answer' in c).at(-1);
  const estimate = last && 'answer' in last ? estimateOf(toNumber(last.answer), rng) : undefined;
  return estimate ? { ...core, estimate } : core;
}
