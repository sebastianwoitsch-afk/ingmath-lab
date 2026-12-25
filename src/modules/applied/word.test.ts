/** Sachaufgaben: Lösungsweg, falsche Ansätze und Antworten jeder Situation werden nachgerechnet. */
import { describe, expect, it } from 'vitest';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { coreTargetFormLookup } from '@core/cas/target-forms';
import { defineGenerator } from '@core/learning/generator/factory';
import { judgeSetup, sameEquation } from '@core/learning/guide/setup';
import { isOp } from '@core/math/ast';
import { createRng } from '@core/learning/generator/rng';
import type { DifficultyLevel, ScratchpadExercise } from '@core/learning/types';
import { verifyExercise } from '../../test/generator-check';
import { WORD_FRACTIONS } from './word/fractions';
import { WORD_GROWTH } from './word/growth';
import { WORD_LINEAR } from './word/linear';
import { WORD_QUADRATIC } from './word/quadratic';
import { WORD_SYSTEM } from './word/system';

const env = { lawPool: [], bugPatterns: () => [], lookup: coreTargetFormLookup };
const ALL = [WORD_FRACTIONS, WORD_LINEAR, WORD_SYSTEM, WORD_QUADRATIC, WORD_GROWTH];
const SEEDS = 60;
const roomy = { maxAbsCoefficient: 20_000, maxAbsIntermediate: 60_000, maxDenominator: 1000, maxExponent: 12, allowNegative: true };

describe.each(ALL.map((g) => [String(g[0]!.id), g] as const))('%s', (_, [story, pick]) => {
  const make = (spec: typeof story, d: DifficultyLevel, s: number) => {
    const gen = defineGenerator({ ...spec!, moduleId: 'eq' as never }, env);
    return gen.generate({ rng: createRng(s * 7919), mode: 'scratchpad', difficulty: d, policy: roomy }) as ScratchpadExercise;
  };
  it('Weg, Ansätze und Antworten stimmen', () => {
    const bad = new Set<string>();
    for (const d of story!.difficulties)
      for (let s = 1; s <= SEEDS; s++) {
        const e = make(story, d, s);
        verifyExercise(e, () => roomy, coreTargetFormLookup);
        const g = e.guide!;
        const lines = isOp(e.start.ast, 'And') ? e.start.ast.args : [e.start.ast];
        const verdicts = lines.map((l, i) => judgeSetup(e, l, lines.slice(0, i)).kind);
        if (verdicts.join() !== (lines.length > 1 ? 'part,done' : 'done')) bad.add(`${d} Ansatz nicht angenommen: ${e.start.latex} (${verdicts.join()})`);
        if (judgeSetup(e, e.reference.at(-1)!.term.ast).kind !== 'note') bad.add(`${d} Ergebnis als Ansatz angenommen: ${e.start.latex}`);
        for (const m of g.setup!.mistakes) {
          const v = judgeSetup(e, m.equation.ast);
          if (v.kind !== 'wrong' || v.text !== m.text) bad.add(`${d} falscher Ansatz nicht erkannt: ${e.start.latex} ~ ${m.equation.latex} (${v.kind})`);
        }
        // Die Lösung (oder ein daraus berechneter Wert) steht in der richtigen Antwort
        for (const c of [g.before, g.after!]) {
          if (c.options.filter((o) => o.correct).length !== 1) bad.add(`${d} nicht genau eine Antwort: ${e.instruction}`);
          if (new Set(c.options.map((o) => o.text)).size !== c.options.length) bad.add(`${d} doppelte Antwort: ${c.options.map((o) => o.text).join(' | ')}`);
        }
        const texts = [e.instruction, g.setup!.prompt, ...g.setup!.hints, ...g.setup!.mistakes.map((m) => m.text), ...[g.before, g.after!].flatMap((c) => [c.question!, c.explanation, ...c.options.flatMap((o) => [o.text, o.feedback])])];
        for (const t of texts) if (/undefined|NaN|Infinity|\{,\}|\\[a-z]+|\d\.\d/.test(t.replace(/\\\((?:[^\\]|\\(?!\)))*\\\)/g, ' '))) bad.add(`${d} Text: ${t}`);
      }
    expect([...bad].slice(0, 12)).toEqual([]);
  }, 180_000);
  it('„Welche Gleichung passt?“ hat genau eine richtige', () => {
    const bad = new Set<string>();
    for (const d of pick!.difficulties)
      for (let s = 1; s <= SEEDS; s++) {
        const c = make(pick, d, s).choice!;
        const eq = (t: string) => parseLatex(t.replace(/^\\\(|\\\)$/g, ''));
        const right = c.options.find((o) => o.correct)!;
        if (c.options.length < 3) bad.add(`${d} nur ${c.options.length} Antworten`);
        const domain = { variables: (right.text.includes('y') ? ['x', 'y'] : ['x']).map((name) => ({ name, set: 'R' as const, role: 'unknown' as const })) };
        for (const o of c.options) if (!o.correct && sameEquation(eq(right.text), eq(o.text), domain)) bad.add(`${d} auch richtig: ${o.text}`);
      }
    expect([...bad].slice(0, 12)).toEqual([]);
  }, 180_000);
});
