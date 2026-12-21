import { labId, lawId } from '@core/ids';
import type { Law } from '@core/knowledge/types';
import { asLatex, type DomainSpec, type Latex, type NumberSet } from '@core/math/types';
import { PR } from '../ids';

/** LaTeX ohne doppelte Backslashes: tex`\frac{a}{b}` */
export const tex = (s: TemplateStringsArray): Latex => asLatex(String.raw(s));

export const L = (slug: string) => lawId(PR, slug);
export const LAB = { chain: labId(PR, 'factor-chain'), square: labId(PR, 'root-square'), stairs: labId(PR, 'power-stairs') } as const;

/** dom({ a: 'R+', m: 'R' }) */
export const dom = (vars: Record<string, NumberSet>): DomainSpec => ({
  variables: Object.entries(vars).map(([name, set]) => ({ name, set, role: 'parameter' as const })),
});

/** Gemeinsame Felder setzen, damit die Kartendateien kurz bleiben. */
export const law = (l: Omit<Law, 'moduleId' | 'tags'> & { tags?: Law['tags'] }): Law => ({ moduleId: PR, tags: ['formelsammlung'], ...l });
