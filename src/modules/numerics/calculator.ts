/** Rechnerwege (fx-87DE X) je Aufgabentyp. */
import type { CalculatorKind } from '@core/plugin/types';

const NONE = ['binary-finite', 'spline-check', 'log-pick', 'diff-step'];
const VALUE = ['binary-store', 'round-early', 'cancellation', 'error-size', 'error-sum', 'error-product', 'newton-scheme', 'newton-value', 'spline-joint', 'spline-natural', 'fit-line', 'fit-residual', 'log-line', 'fit-origin', 'diff-central', 'diff-second', 'diff-error', 'trapezoid', 'simpson', 'quad-halve', 'euler-steps', 'heun-step', 'step-order', 'rk-mix', 'rk-step'];
export const NU_CALCULATOR: Readonly<Record<string, CalculatorKind>> = Object.fromEntries([...VALUE.map((k) => [`nu.${k}`, 'value'] as const), ...NONE.map((k) => [`nu.${k}`, 'none'] as const)]);
