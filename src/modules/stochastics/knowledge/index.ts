import type { Law } from '@core/knowledge/types';
import { BASIC_LAWS } from './basics';
import { COMBINATORICS_LAWS } from './combinatorics';
import { CONDITIONAL_LAWS } from './conditional';
import { DISTRIBUTION_LAWS } from './distributions';
import { NORMAL_LAWS } from './normal';
import { SHORTCUT_LAWS } from './shortcuts';

/** Wissenskarten der Stochastik: W1–W8, K1–K6, BW1–BW5, Z1–Z14, TE1–TE3, Abkürzung A3. */
export const ST_LAWS: readonly Law[] = [...BASIC_LAWS, ...COMBINATORICS_LAWS, ...CONDITIONAL_LAWS, ...DISTRIBUTION_LAWS, ...NORMAL_LAWS, ...SHORTCUT_LAWS];
