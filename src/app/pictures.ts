/** Hängt die Bilder an die Themenkarten eines Bereichs (beim Registrieren). */
import { withPictures, type PictureMap } from '@core/knowledge/picture/place';
import type { ModulePlugin } from '@core/plugin/types';
import { APPLIED_PICTURES } from '@modules/applied/sheets/pictures';
import { GR_PICTURES } from '@modules/basics-arithmetic/sheets/pictures';
import { EQUATION_PICTURES } from '@modules/equations/sheets/pictures';
import { FRACTION_PICTURES } from '@modules/fractions-terms/sheets/pictures';
import { FUNCTION_PICTURES } from '@modules/functions/sheets/pictures';
import { NS_PICTURES } from '@modules/number-systems/sheets/pictures';
import { POWER_PICTURES } from '@modules/powers-roots/sheets/pictures';
import { NU_PICTURES } from '@modules/numerics/sheets/pictures';
import { TF_PICTURES } from '@modules/transforms/sheets/pictures';
import { MX_PICTURES } from '@modules/matrices/sheets/pictures';
import { VG_PICTURES } from '@modules/vectors/sheets/pictures';
import { CX_PICTURES } from '@modules/complex/sheets/pictures';
import { DF_PICTURES } from '@modules/derivatives/sheets/pictures';
import { IT_PICTURES } from '@modules/integrals/sheets/pictures';
import { DG_PICTURES } from '@modules/odes/sheets/pictures';
import { SQ_PICTURES } from '@modules/sequences/sheets/pictures';
import { STOCHASTICS_PICTURES } from '@modules/stochastics/sheets/pictures';

export const PICTURES: PictureMap = { ...GR_PICTURES, ...POWER_PICTURES, ...FRACTION_PICTURES, ...EQUATION_PICTURES, ...APPLIED_PICTURES, ...STOCHASTICS_PICTURES, ...NS_PICTURES, ...FUNCTION_PICTURES, ...SQ_PICTURES, ...DF_PICTURES, ...IT_PICTURES, ...DG_PICTURES, ...CX_PICTURES, ...NU_PICTURES, ...TF_PICTURES, ...VG_PICTURES, ...MX_PICTURES };

export const illustrated = (plugin: ModulePlugin): ModulePlugin => ({ ...plugin, sheets: withPictures(plugin.sheets ?? [], PICTURES) });
