import { parseLatex } from '@core/cas/adapter/latex-parser';
import type { Law } from '@core/knowledge/types';
import { asLatex, type DomainSpec, type Latex, type NumberSet } from '@core/math/types';
import { EQ, eqLab, eqLaw } from '../ids';

export const tex = (s: TemplateStringsArray): Latex => asLatex(String.raw(s));
export const L = eqLaw;
export const LAB = { balance: eqLab('balance'), parabola: eqLab('parabola'), line: eqLab('number-line') } as const;

/** dom({ x: 'R', c: 'R+' }, ['c<0']): x ist die Unbekannte, Bedingungen als LaTeX-Relationen. */
export const dom = (vars: Record<string, NumberSet>, conditions: readonly string[] = []): DomainSpec => ({
  variables: Object.entries(vars).map(([name, set]) => ({ name, set, role: name === 'x' ? ('unknown' as const) : ('parameter' as const) })),
  ...(conditions.length ? { conditions: conditions.map((c) => parseLatex(c)) } : {}),
});

export const law = (l: Omit<Law, 'moduleId' | 'tags'> & { tags?: Law['tags'] }): Law => ({ moduleId: EQ, tags: ['formelsammlung'], ...l });

/** Karten ohne prüfbare Variablen (Verfahren). */
export const NONE_X: DomainSpec = { variables: [] };
