import type { Law } from '@core/knowledge/types';
import { EQUATION_LAWS } from './equations';
import { INEQUALITY_LAWS } from './inequalities';
import { QUADRATIC_LAWS } from './quadratic';
import { ADVANCED_LAWS } from './advanced';
import { SHORTCUT_LAWS } from './shortcuts';

/** 30 Wissenskarten: E1–E5, L1–L2, S1–S2, Q1–Q6, BT1–BT3, U1–U6, X1, G1–G4, Abkürzung A2. */
export const EQ_LAWS: readonly Law[] = [...EQUATION_LAWS, ...QUADRATIC_LAWS, ...INEQUALITY_LAWS, ...ADVANCED_LAWS, ...SHORTCUT_LAWS];
