import type { Law } from '@core/knowledge/types';
import { BASICS } from './basics';
import { CONSEQUENCES } from './consequences';
import { LOG_LAWS } from './logs';
import { TRIPLE_LAWS } from './triples';

/** 26 Wissenskarten: 2 Definitionen, 5 Grundgesetze, 14 Folgerungen, 4 Logarithmus-Karten, 1 Abkürzung. */
export const PR_LAWS: readonly Law[] = [...BASICS, ...CONSEQUENCES, ...LOG_LAWS, ...TRIPLE_LAWS];
