import type { Assignment, DomainSpec } from '../../math/types';
import type { IntervalSet } from '../solve/intervals';
import type { CasAdapter, EquivalenceEvidence } from '../types';

/** 'implied': neue Aussage hat zusätzliche Lösungen (Folgerung), 'lost-solutions': neue Aussage hat weniger. */
export type EquivalenceRelation = 'equivalent' | 'equivalent-restricted' | 'implied' | 'lost-solutions' | 'not-equivalent' | 'undecided';

export interface EquivalenceOutcome {
  readonly relation: EquivalenceRelation;
  readonly evidence: EquivalenceEvidence;
  /** Stelle, an der beide Seiten definiert, aber verschieden sind. */
  readonly witness?: Assignment;
  /** Stellen, an denen nur eine Seite definiert ist. */
  readonly lostPoints: readonly Assignment[];
  readonly note?: string;
  /** Bei Aussagen: beide Lösungsmengen (für die Zahlenstrahl-Anzeige). */
  readonly sets?: { readonly unknown: string; readonly before: IntervalSet; readonly after: IntervalSet };
}

export interface EquivalenceOptions {
  readonly domain: DomainSpec;
  /** Für symbolischen Beweis (optional – ohne Adapter rein numerisch). */
  readonly adapter?: CasAdapter;
  readonly samples?: number;
  readonly seed?: number;
}
