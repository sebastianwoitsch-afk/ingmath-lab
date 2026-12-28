/** Rechnerwege (fx-87DE X) je Aufgabentyp. Integrieren kann er nicht, aber F(b) − F(a) in einer Zeile ausrechnen. */
import type { CalculatorKind } from '@core/plugin/types';

const VALUE = ['power-point', 'definite-value', 'definite-rules', 'definite-bound', 'area-value', 'between-area', 'linear-value', 'substitution-bounds', 'parts-value', 'partial-numbers', 'mean-value', 'mean-work', 'rotation-volume', 'arc-length', 'improper-value'];
const NONE = ['odd-zero-value', 'odd-zero-spot', 'spot-trick', 'spot-task', 'power-anti', 'elementary-anti', 'elementary-choice', 'area-meaning', 'between-setup', 'linear-anti', 'substitution-anti', 'substitution-choice', 'parts-anti', 'parts-choice', 'partial-anti', 'rotation-setup', 'arc-setup', 'improper-exists'];
export const IT_CALCULATOR: Readonly<Record<string, CalculatorKind>> = Object.fromEntries([...VALUE.map((k) => [`it.${k}`, 'value'] as const), ...NONE.map((k) => [`it.${k}`, 'none'] as const)]);
