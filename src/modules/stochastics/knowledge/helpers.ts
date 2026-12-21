import { parseLatex } from '@core/cas/adapter/latex-parser';
import { bugPatternId } from '@core/ids';
import type { Law } from '@core/knowledge/types';
import { asLatex, type DomainSpec, type Latex, type NumberSet } from '@core/math/types';
import { ST, stLab, stLaw, stRule } from '../ids';

export const tex = (s: TemplateStringsArray): Latex => asLatex(String.raw(s));
export const L = stLaw;
export const R = stRule;
export const core = (s: string) => bugPatternId('core', s);
export const TREE = stLab('tree');

/** Wahrscheinlichkeitsgesetze haben keine Zahlvariablen – geprüft wird im W-Raum. */
export const NONE: DomainSpec = { variables: [] };

export const dom = (vars: Record<string, NumberSet>, conditions: readonly string[] = []): DomainSpec => ({
  variables: Object.entries(vars).map(([name, set]) => ({ name, set, role: 'parameter' as const })),
  ...(conditions.length ? { conditions: conditions.map((c) => parseLatex(c)) } : {}),
});

export const law = (l: Omit<Law, 'moduleId' | 'tags'> & { tags?: Law['tags'] }): Law => ({ moduleId: ST, tags: ['formelsammlung'], ...l });
