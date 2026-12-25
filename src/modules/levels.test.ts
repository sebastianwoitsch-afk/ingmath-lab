/**
 * Wächter für alle Aufgabentypen aller Bereiche:
 *  - Benachbarte Stufen liefern wirklich andere Aufgaben. Wer nur eine Schwierigkeit hat, bietet auch nur eine an.
 *  - Jeder Typ kennt mindestens 20 verschiedene Aufgaben.
 *  - Text außerhalb der Formeln enthält kein LaTeX und kein Computer-Minus.
 */
import { describe, expect, it } from 'vitest';
import { registry } from '../app/registry';
import { createRng } from '@core/learning/generator/rng';
import type { DifficultyLevel, Exercise } from '@core/learning/types';

const SEEDS = 60;
const MAX_SAME = 0.35;
const MIN_FRESH = 0.5;
const MIN_TASKS = 20;

/** Aufgabe ohne Zufallsreihenfolge der Antworten. */
function signature(e: Exercise): string {
  const x = e as unknown as { start?: { latex: string }; instruction: string; table?: unknown; plot?: unknown; choice?: { question?: string; options: { text: string; correct: boolean; plot?: unknown }[] } };
  const options = x.choice ? x.choice.options.map((o) => JSON.stringify([o.text, o.correct, o.plot ?? null])).sort() : null;
  return JSON.stringify([x.start?.latex, x.instruction, x.table ?? null, x.plot ?? null, x.choice?.question ?? '', options]);
}

const plain = (text: string): string => text.replace(/\\\((?:[^\\]|\\(?!\)))*\\\)/g, ' ');

function texts(e: Exercise): string[] {
  const x = e as unknown as { instruction: string; table?: { solution?: string; hints?: string[] }; choice?: { question?: string; explanation?: string; options: { text: string; feedback?: string }[] } };
  return [x.instruction, x.table?.solution, ...(x.table?.hints ?? []), x.choice?.question, x.choice?.explanation, ...(x.choice?.options ?? []).flatMap((o) => [o.text, o.feedback])].filter((t): t is string => !!t);
}

describe.each(registry.modules().map((m) => [m.manifest.id, m] as const))('Stufen %s', (_, module) => {
  for (const gen of module.generators) {
    const mode = gen.modes.includes('scratchpad') ? 'scratchpad' : gen.modes[0]!;
    it(String(gen.id), () => {
      const sets = new Map<DifficultyLevel, string[]>();
      const odd = new Set<string>();
      for (const difficulty of gen.difficulties)
        sets.set(
          difficulty,
          Array.from({ length: SEEDS }, (_, s) => {
            const e = gen.generate({ rng: createRng((s + 1) * 7919), mode, difficulty, policy: gen.policy?.(difficulty) ?? module.numberPolicy(difficulty) });
            for (const t of texts(e)) if (/\\[a-z]+|\{,\}|(?:^|[\s(=])-\d/.test(plain(t))) odd.add(plain(t));
            return signature(e);
          }),
        );
      expect([...odd].slice(0, 3), 'Formel oder Computer-Minus im Fließtext').toEqual([]);
      gen.difficulties.slice(1).forEach((d, i) => {
        const [low, high] = [sets.get(gen.difficulties[i]!)!, sets.get(d)!];
        const known = new Set(low);
        const label = `Stufe ${gen.difficulties[i]} und ${d}`;
        expect(high.filter((x, k) => x === low[k]).length / SEEDS, `${label} gleich`).toBeLessThanOrEqual(MAX_SAME);
        expect(high.filter((x) => !known.has(x)).length / SEEDS, `${label} neu`).toBeGreaterThanOrEqual(MIN_FRESH);
      });
      expect(new Set([...sets.values()].flat()).size, 'verschiedene Aufgaben').toBeGreaterThanOrEqual(MIN_TASKS);
    }, 60_000);
  }
});

it('jeder Skill hat im Schmierblatt eine Aufgabe auf Stufe 5 (Risiko in der Rechenstadt)', () => {
  const missing = registry.topologicalSkills().filter((id) => !registry.generatorsFor(id, 'scratchpad').some((g) => g.difficulties.includes(5)));
  expect(missing).toEqual([]);
});
