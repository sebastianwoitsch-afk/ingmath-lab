/** Themenkarten Matrizen. */
import { BASIS_SHEET } from './basis';
import { DEFINITE_SHEET } from './definite';
import { DET_SHEET } from './det';
import { EIGEN_SHEET } from './eigen';
import { GAUSS_SHEET } from './gauss';
import { INVERSE_SHEET } from './inverse';
import { KERNEL_SHEET } from './kernel';
import { TABLE_SHEET } from './table';
import { TRANSFORM_SHEET } from './transform';

export const MX_SHEETS = [TABLE_SHEET, GAUSS_SHEET, INVERSE_SHEET, BASIS_SHEET, TRANSFORM_SHEET, DET_SHEET, KERNEL_SHEET, EIGEN_SHEET, DEFINITE_SHEET];
