/** Vektoren mit ganzen oder rationalen Einträgen: die Grundrechenarten für Aufgaben, Labs und Schemata. */
export type Vec = readonly number[];
const tidy = (x: number): number => { const r = Math.round(x * 1e9) / 1e9; return r === 0 ? 0 : r; };

export const plus = (a: Vec, b: Vec): number[] => a.map((x, i) => tidy(x + b[i]!));
export const minus = (a: Vec, b: Vec): number[] => a.map((x, i) => tidy(x - b[i]!));
export const times = (k: number, a: Vec): number[] => a.map((x) => tidy(k * x));
export const dot = (a: Vec, b: Vec): number => tidy(a.reduce((s, x, i) => s + x * b[i]!, 0));
export const length = (a: Vec): number => Math.hypot(...a);
export const cross = (a: Vec, b: Vec): [number, number, number] => [tidy(a[1]! * b[2]! - a[2]! * b[1]!), tidy(a[2]! * b[0]! - a[0]! * b[2]!), tidy(a[0]! * b[1]! - a[1]! * b[0]!)];
export const triple = (a: Vec, b: Vec, c: Vec): number => dot(cross(a, b), c);
export const isZero = (a: Vec): boolean => a.every((x) => x === 0);
/** Vielfache voneinander (der Nullvektor zählt mit). */
export const parallel = (a: Vec, b: Vec): boolean => a.every((x, i) => b.every((y, j) => Math.abs(x * b[j]! - a[j]! * b[i]! + 0 * y) < 1e-9));
/** Winkel in Grad. */
export const angle = (a: Vec, b: Vec): number => (Math.acos(Math.max(-1, Math.min(1, dot(a, b) / (length(a) * length(b))))) * 180) / Math.PI;
/** Durch den größten gemeinsamen Teiler kürzen; der erste Eintrag, der nicht 0 ist, wird positiv. */
export const primitive = (a: Vec): number[] => {
  const gcd = (p: number, q: number): number => (q ? gcd(q, p % q) : Math.abs(p));
  const g = a.reduce((s, x) => gcd(s, x), 0) || 1;
  const sign = Math.sign(a.find((x) => x !== 0) ?? 1);
  return a.map((x) => tidy((sign * x) / g));
};
