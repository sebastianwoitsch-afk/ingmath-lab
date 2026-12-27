/** Rechnerwege (fx-87DE X) je Aufgabentyp. Differenzialgleichungen löst er nicht, Zahlenwerte rechnet er nach. */
import type { CalculatorKind } from '@core/plugin/types';

const VALUE = ['classify-order', 'check-number', 'initial-constant', 'homogeneous-value', 'variation-steps', 'ansatz-values', 'apply-cool'];
const NONE = ['separate-lines', 'initial-lines', 'homogeneous-lines', 'variation-lines', 'ansatz-lines', 'classify-kind', 'check-choice', 'separate-choice', 'ansatz-choice', 'apply-setup'];
export const DG_CALCULATOR: Readonly<Record<string, CalculatorKind>> = Object.fromEntries([...VALUE.map((k) => [`dg.${k}`, 'value'] as const), ...NONE.map((k) => [`dg.${k}`, 'none'] as const)]);
