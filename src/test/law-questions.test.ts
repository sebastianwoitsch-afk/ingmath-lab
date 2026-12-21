import { describe, expect, it } from 'vitest';
import { createRng } from '../core/learning/generator/rng';
import { parseLatex } from '../core/cas/adapter/latex-parser';
import { PR_LAWS } from '../modules/powers-roots/knowledge';
import { PR_BUG_PATTERNS } from '../modules/powers-roots/bugs';
import { EQ_LAWS } from '../modules/equations/knowledge';
import { availableKinds, buildQuestion, checkCompletion, chooseKind, lawRating } from '../core/knowledge/questions';

const pitfallsOf = (ids: readonly string[]) => PR_BUG_PATTERNS.filter((p) => ids.includes(p.id));

describe('Gesetzeskarten als Fragen', () => {
  it('für jede Karte gibt es Fragetypen, und jeder baut eine Frage', () => {
    for (const law of [...PR_LAWS, ...EQ_LAWS]) {
      const others = (law.moduleId === 'pr' ? PR_LAWS : EQ_LAWS).filter((o) => o.id !== law.id);
      const kinds = availableKinds(law, pitfallsOf(law.pitfalls), others);
      expect(kinds.length, law.code).toBeGreaterThanOrEqual(1);
      for (const k of kinds) expect(buildQuestion(k, law, { rng: createRng(1), pitfalls: pitfallsOf(law.pitfalls), others }), `${law.code} ${k}`).toBeDefined();
    }
  });

  it('Formel vervollständigen akzeptiert jede gleichwertige Schreibweise', () => {
    const p1 = PR_LAWS.find((l) => l.code === 'P1')!;
    const q = buildQuestion('complete', p1, { rng: createRng(2), pitfalls: [], others: PR_LAWS })!;
    if (q.kind !== 'complete') throw new Error('falscher Typ');
    expect(checkCompletion(q, parseLatex('a^{n+m}'))).toBe(true);
    expect(checkCompletion(q, parseLatex('a^{m\\cdot n}'))).toBe(false);
    const u6 = EQ_LAWS.find((l) => l.code === 'U6')!;
    const q2 = buildQuestion('complete', u6, { rng: createRng(2), pitfalls: [], others: EQ_LAWS })!;
    if (q2.kind !== 'complete') throw new Error('falscher Typ');
    expect(checkCompletion(q2, parseLatex('x>a-r\\land x<a+r'))).toBe(true);
  });

  it('neue Karten: Wiedererkennen; ältere: Verstehen; nie derselbe Typ zweimal', () => {
    const rng = createRng(3);
    for (let i = 0; i < 20; i++) expect(['complete', 'true-false']).toContain(chooseKind(['complete', 'condition', 'true-false', 'order'], 0, undefined, rng));
    for (let i = 0; i < 20; i++) expect(chooseKind(['complete', 'order'], 5, 'order', rng)).toBe('complete');
  });

  it('Rating aus Richtigkeit, Versuchen und Zeit', () => {
    expect(lawRating(true, 1, 4000)).toBe(4);
    expect(lawRating(true, 1, 15000)).toBe(3);
    expect(lawRating(true, 2, 4000)).toBe(2);
    expect(lawRating(false, 1, 4000)).toBe(1);
  });
});
