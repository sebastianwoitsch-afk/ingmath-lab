/** Rechnerwege (fx-87DE X) je Aufgabentyp. */
import type { CalculatorKind } from '@core/plugin/types';

const NONE = ['laplace-lines', 'laplace-match', 'inverse-lines', 'laplace-derivative', 'transfer-stable', 'symmetry-pick', 'symmetry-count', 'pulse-rules'];
const VALUE = ['laplace-ends', 'inverse-cover', 'ode-image', 'ode-laplace', 'transfer-rc', 'transfer-read', 'transfer-chain', 'series-frequency', 'series-mean', 'series-square', 'series-saw', 'spectrum-read', 'spectrum-amplitude', 'spectrum-distortion', 'pulse-spectrum', 'decay-spectrum', 'dft-four', 'dft-bins', 'dft-alias'];
export const TF_CALCULATOR: Readonly<Record<string, CalculatorKind>> = Object.fromEntries([...VALUE.map((k) => [`nu.${k}`, 'value'] as const), ...NONE.map((k) => [`nu.${k}`, 'none'] as const)]);
