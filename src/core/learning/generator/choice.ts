/** Auswahlaufgaben (Hypothesen, Fehlerarten, Graph deuten): genau eine richtige Option. */
import type { ChoiceOption, Rng, TaskCore } from '../types';
import { sym } from '../../math/ast';

/** Optionen mischen (reproduzierbar pro Seed). */
export const shuffle = <T>(rng: Rng, xs: readonly T[]): T[] => rng.shuffle(xs);

export function choiceCore(c: { instruction: string; question?: string; options: readonly ChoiceOption[]; explanation: string; next?: string }): TaskCore {
  // gleich lautende Optionen (z. B. σ² = 2σ bei σ = 2) nur einmal; die richtige bleibt
  const seen = new Set<string>(c.options.filter((o) => o.correct).map((o) => o.text));
  const options = c.options.filter((o) => o.correct || (!seen.has(o.text) && seen.add(o.text)));
  return {
    start: sym('W'),
    instruction: c.instruction,
    targetForms: [],
    ...(c.next ? { next: c.next } : {}),
    domain: { variables: [] },
    choice: { ...(c.question ? { question: c.question } : {}), options, explanation: c.explanation },
  };
}
