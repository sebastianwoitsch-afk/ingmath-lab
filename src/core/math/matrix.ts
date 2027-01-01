/** Kleine Matrizen mit Zahlen: Rechnen, Zeilenstufenform, Determinante, Eigenwerte. */
export type Mat = readonly (readonly number[])[];
export const tidy = (x: number): number => { const r = Math.round(x * 1e9) / 1e9; return r === 0 ? 0 : r; };

export const identity = (n: number): number[][] => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
export const transpose = (a: Mat): number[][] => a[0]!.map((_, j) => a.map((r) => r[j]!));
export const mul = (a: Mat, b: Mat): number[][] => a.map((r) => b[0]!.map((_, j) => tidy(r.reduce((s, x, k) => s + x * b[k]![j]!, 0))));
export const apply = (a: Mat, v: readonly number[]): number[] => a.map((r) => tidy(r.reduce((s, x, k) => s + x * v[k]!, 0)));
/** p·A + q·B */
export const mix = (p: number, a: Mat, q: number, b: Mat): number[][] => a.map((r, i) => r.map((x, j) => tidy(p * x + q * b[i]![j]!)));
export const trace = (a: Mat): number => tidy(a.reduce((s, r, i) => s + r[i]!, 0));
export const columns = transpose;
export const sameMatrix = (a: Mat, b: Mat, tol = 1e-9): boolean => a.length === b.length && a.every((r, i) => r.length === b[i]!.length && r.every((x, j) => Math.abs(x - b[i]![j]!) <= tol));

export function det(a: Mat): number {
  if (a.length === 1) return a[0]![0]!;
  return tidy(a[0]!.reduce((s, x, j) => (x ? s + (j % 2 ? -1 : 1) * x * det(a.slice(1).map((r) => r.filter((_, k) => k !== j))) : s), 0));
}
/** Reduzierte Zeilenstufenform. `cols`: nur in diesen ersten Spalten nach Treppenstufen suchen. */
export function rref(a: Mat, cols = a[0]!.length): { rows: number[][]; pivots: number[] } {
  // unterwegs nicht runden, nur Reste um null herum abschneiden
  const near = (x: number): number => (Math.abs(x) < 1e-10 ? 0 : x);
  const m = a.map((r) => [...r]); const pivots: number[] = []; let row = 0;
  for (let c = 0; c < cols && row < m.length; c++) {
    const p = m.slice(row).reduce((best, r, i) => (Math.abs(r[c]!) > Math.abs(m[best]![c]!) + 1e-12 ? row + i : best), row);
    if (Math.abs(m[p]![c]!) < 1e-9) continue;
    [m[row], m[p]] = [m[p]!, m[row]!];
    const k = m[row]![c]!; m[row] = m[row]!.map((x) => near(x / k));
    m.forEach((r, i) => { if (i !== row && r[c]) { const f = r[c]!; m[i] = r.map((x, j) => near(x - f * m[row]![j]!)); } });
    pivots.push(c); row++;
  }
  return { rows: m.map((r) => r.map(tidy)), pivots };
}
export const rank = (a: Mat): number => rref(a).pivots.length;
export function inverse(a: Mat): number[][] | undefined {
  const n = a.length; const { rows, pivots } = rref(a.map((r, i) => [...r, ...identity(n)[i]!]), n);
  return pivots.length === n ? rows.map((r) => r.slice(n)) : undefined;
}
/** Vorne in jeder Zeile mehr Nullen als in der darüber; leere Zeilen unten. */
export function isEchelon(a: Mat): boolean {
  let last = -1;
  return a.every((r) => { const k = r.findIndex((x) => x !== 0); if (k < 0) { last = Infinity; return true; } const ok = k > last; last = k; return ok; });
}
/** Dazu überall führende Einsen und darüber Nullen. */
export const isReduced = (a: Mat, cols = a[0]!.length): boolean => isEchelon(a) && a.every((r, i) => { const k = r.findIndex((x) => x !== 0); return k < 0 || k >= cols || (r[k] === 1 && a.every((q, j) => j === i || q[k] === 0)); });
/** Eigenwerte einer 2×2-Matrix, der kleinere zuerst; undefined, wenn sie nicht reell sind. */
export function eigen2(a: Mat): readonly [number, number] | undefined {
  const [s, d] = [trace(a), det(a)]; const q = s * s - 4 * d; if (q < -1e-9) return undefined; const w = Math.sqrt(Math.max(0, q));
  return [tidy((s - w) / 2), tidy((s + w) / 2)];
}
