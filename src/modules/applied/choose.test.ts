/** Verfahrenswahl: genau eine beste Antwort, der gewählte Weg löst die Aufgabe, keine doppelten Texte. */
import { describe, expect, it } from 'vitest';
import { createRng } from '@core/learning/generator/rng';
import type { ScratchpadExercise } from '@core/learning/types';
import { lookupTargetForm, registry } from '../../app/registry';
import { verifyExercise } from '../../test/generator-check';
import { CHOOSE } from './ids';

const SEEDS = 80;
const loose = { maxAbsCoefficient: 100_000, maxAbsIntermediate: 100_000, maxDenominator: 1000, maxExponent: 12, allowNegative: true };

describe.each(Object.values(CHOOSE).flatMap((s) => registry.generatorsFor(s).map((g) => [String(g.id), g] as const)))('%s', (_, g) => {
  it('Fragen und Rechenwege stimmen', () => {
    const bad = new Set<string>();
    for (const difficulty of g.difficulties)
      for (let s = 1; s <= SEEDS; s++) {
        const e = g.generate({ rng: createRng(s * 104729), mode: 'scratchpad', difficulty, policy: g.policy?.(difficulty) ?? registry.module(g.moduleId)!.numberPolicy(difficulty) }) as ScratchpadExercise;
        const c = e.guide?.before ?? e.choice!;
        const at = `${difficulty} ${e.start.latex} ${e.instruction}`;
        if (c.options.filter((o) => o.correct).length !== 1) bad.add(`${at}: nicht genau eine Antwort`);
        if (c.options.length < 3) bad.add(`${at}: nur ${c.options.length} Antworten`);
        if (new Set(c.options.map((o) => o.text)).size !== c.options.length) bad.add(`${at}: doppelte Antwort`);
        if (!e.choice) verifyExercise(e, () => loose, lookupTargetForm);
        for (const t of [e.instruction, c.question!, c.explanation, ...c.options.flatMap((o) => [o.text, o.feedback]), ...(e.table?.hints ?? []), e.table?.solution ?? ''])
          if (/undefined|NaN|Infinity|\{,\}|\\[a-z]+|\d\.\d/.test(t.replace(/\\\((?:[^\\]|\\(?!\)))*\\\)/g, ' '))) bad.add(`${difficulty} Text: ${t}`);
      }
    expect([...bad].slice(0, 12)).toEqual([]);
  }, 180_000);
});
