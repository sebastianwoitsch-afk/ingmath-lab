import type { Law } from '@core/knowledge/types';
import { asLatex, type DomainSpec, type Latex, type NumberSet } from '@core/math/types';
import { FR, frLab, frLaw } from '../ids';

export const tex = (s: TemplateStringsArray): Latex => asLatex(String.raw(s));
export const L = frLaw;
export const LAB = { grid: frLab('fraction-grid'), area: frLab('area-model') } as const;

export const dom = (vars: Record<string, NumberSet>): DomainSpec => ({
  variables: Object.entries(vars).map(([name, set]) => ({ name, set, role: 'parameter' as const })),
});

export const law = (l: Omit<Law, 'moduleId' | 'tags'> & { tags?: Law['tags'] }): Law => ({ moduleId: FR, tags: ['formelsammlung'], ...l });
