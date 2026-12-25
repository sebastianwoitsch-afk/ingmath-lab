import type { ModuleId } from '@core/ids';
import { EQ } from '../equations/ids';
import { FR } from '../fractions-terms/ids';
import { PR } from '../powers-roots/ids';
import { ST } from '../stochastics/ids';

const IDS = { fr: FR, eq: EQ, pr: PR, st: ST } as const;
/** Bereich zu seinem Kürzel. */
export const moduleIdOf = (k: keyof typeof IDS): ModuleId => IDS[k];
