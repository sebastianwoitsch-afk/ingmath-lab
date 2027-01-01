/** Rechnerwege (fx-87DE X) je Aufgabentyp. Matrizen kann der Rechner nicht, darum dort eine Probe von Hand. */
import type { CalculatorKind } from '@core/plugin/types';
import { MX_NEXT } from './next';

const VALUE = ['det', 'rotate', 'singular', 'det-rules', 'det-expand'];
export const MX_CALCULATOR: Readonly<Record<string, CalculatorKind>> = Object.fromEntries(Object.keys(MX_NEXT).map((k) => [`mx.${k}`, VALUE.includes(k) ? 'value' : 'none'] as const));
