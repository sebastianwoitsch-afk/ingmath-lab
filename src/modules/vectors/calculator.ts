/** Rechnerwege (fx-87DE X) je Aufgabentyp. Vektoren kann der Rechner nicht, darum dort eine Probe von Hand. */
import type { CalculatorKind } from '@core/plugin/types';
import { VG_NEXT } from './next';

const NONE = ['perp', 'line-pos', 'normal-read', 'line-plane-pos', 'plane-pos', 'skew-or-not', 'connect', 'combine', 'cross', 'line-two', 'line-point', 'line-meet', 'plane-three', 'plane-in', 'plane-coord', 'hit-plane', 'plane-cut'];
export const VG_CALCULATOR: Readonly<Record<string, CalculatorKind>> = Object.fromEntries(Object.keys(VG_NEXT).map((k) => [`vg.${k}`, NONE.includes(k) ? 'none' : 'value'] as const));
