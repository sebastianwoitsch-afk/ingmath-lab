/** Rechnerwege (fx-87DE X) je Aufgabentyp. Mit i rechnet er nicht, Beträge, Winkel und Zahlenwerte schon. */
import type { CalculatorKind } from '@core/plugin/types';

const VALUE = ['plane-modulus', 'plane-angle', 'polar-to-cart', 'polar-multiply', 'polar-power', 'roots-circle', 'quadratic-build', 'phasor-impedance', 'phasor-current', 'second-initial', 'vibration-read', 'vibration-mass', 'forced-values', 'forced-meaning', 'system-tanks'];
const NONE = ['arith-lines', 'i-power', 'divide-lines', 'conjugate-values', 'plane-read', 'polar-pick', 'roots-pick', 'quadratic-lines', 'second-roots', 'second-form', 'vibration-case', 'forced-ansatz', 'system-eigen', 'system-kind'];
export const CX_CALCULATOR: Readonly<Record<string, CalculatorKind>> = Object.fromEntries([...VALUE.map((k) => [`cx.${k}`, 'value'] as const), ...NONE.map((k) => [`cx.${k}`, 'none'] as const)]);
