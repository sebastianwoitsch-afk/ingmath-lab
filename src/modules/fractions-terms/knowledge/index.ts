import type { Law } from '@core/knowledge/types';
import { FRACTION_LAWS } from './fractions';
import { TERM_LAWS } from './terms';
import { PARTIAL_LAWS } from './partial';
import { DIVISIBILITY_LAWS } from './divisibility';
import { SHORTCUT_LAWS } from './shortcuts';

/** Wissenskarten: Bruchgesetze B1–B7, Termgesetze T1–T4, BI1–BI3, KU1/KU2, Vieta, Nullprodukt, Partialbrüche, Teilbarkeit TB1–TB7, Abkürzungen A1 und A9. */
export const FR_LAWS: readonly Law[] = [...FRACTION_LAWS, ...TERM_LAWS, ...PARTIAL_LAWS, ...DIVISIBILITY_LAWS, ...SHORTCUT_LAWS];
