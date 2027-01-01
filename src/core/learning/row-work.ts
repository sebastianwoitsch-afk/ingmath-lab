/**
 * Gauß-Blatt: Der Lernende ändert eine Zeile, die App rechnet nach, ob das eine erlaubte Umformung ist,
 * und sagt, welche es war. Erlaubt sind: Zeile mal Zahl (nicht 0), Vielfache anderer Zeilen dazu, Zeilen tauschen.
 */
import { isEchelon, isReduced, rref, tidy, type Mat } from '../math/matrix';

export type RowGoal = 'echelon' | 'reduced';
export const ROMAN = ['I', 'II', 'III', 'IV'] as const;
const show = (x: number): string => { for (let d = 1; d <= 60; d++) { const k = x * d; if (Math.abs(k - Math.round(k)) < 1e-7) return (d === 1 ? String(Math.round(k)) : `${Math.round(k)}/${d}`).replace('-', '−'); } return String(Math.round(x * 1e4) / 1e4).replace('.', ',').replace('-', '−'); };

/** Erreicht? `cols`: Spalten links vom Strich. */
export const goalReached = (m: Mat, goal: RowGoal, cols: number): boolean => (goal === 'echelon' ? isEchelon(m.map((r) => r.slice(0, cols))) : isReduced(m.map((r) => r.slice(0, cols)), cols));

/** Löst Σ k_j · Zeile_j = Ziel (kleinste Lösung), undefined wenn es nicht geht. */
function combination(m: Mat, target: readonly number[], first: readonly number[]): number[] | undefined {
  // Zeilen in der gewünschten Reihenfolge, damit möglichst wenige gebraucht werden
  const a = target.map((t, c) => [...first.map((j) => m[j]![c]!), t]);
  const { rows, pivots } = rref(a, first.length);
  if (rows.some((r) => r.slice(0, first.length).every((x) => x === 0) && Math.abs(r[first.length]!) > 1e-7)) return undefined;
  const k = Array.from({ length: m.length }, () => 0);
  pivots.forEach((p, i) => { k[first[p]!] = rows[i]![first.length]!; });
  return k;
}
const name = (k: readonly number[], i: number): string => {
  const parts = [i, ...k.map((_, j) => j).filter((j) => j !== i)].filter((j) => Math.abs(k[j]!) > 1e-9);
  return parts.map((j, n) => { const x = tidy(k[j]!); const a = Math.abs(x); return `${n ? (x < 0 ? ' − ' : ' + ') : x < 0 ? '−' : ''}${a === 1 ? '' : `${show(a)} · `}${ROMAN[j]}`; }).join('');
};

export type RowCheck = { readonly ok: true; readonly op: string } | { readonly ok: false; readonly text: string; readonly col?: number };
/** Neue Zeile `i` gegen die alte Matrix prüfen. */
export function checkRow(m: Mat, i: number, row: readonly number[]): RowCheck {
  if (row.every((x, c) => Math.abs(x - m[i]![c]!) < 1e-9)) return { ok: false, text: 'Diese Zeile hat sich nicht geändert.' };
  const order = [i, ...m.map((_, j) => j).filter((j) => j !== i)];
  // zuerst mit möglichst wenigen Zeilen probieren: nur sie selbst, dann mit einer anderen, dann mit allen
  const tries = [[i], ...order.slice(1).map((j) => [i, j]), order];
  let lost = false;
  for (const t of tries) { const k = combination(m, row, t); if (k && Math.abs(k[i]!) > 1e-9) return { ok: true, op: name(k, i) }; if (!k) continue;
    // Ist die Zeile selbst eine Mischung der anderen, geht es auch mit ihr: einmal sie, der Rest aus den anderen
    const rest = t.length > 1 ? combination(m, row.map((x, c) => x - m[i]![c]!), t.slice(1)) : undefined;
    if (rest) return { ok: true, op: name(rest.map((x, j) => (j === i ? 1 : x)), i) };
    lost = true;
  }
  if (lost) return { ok: false, text: row.every((x) => x === 0) ? `Zeile ${ROMAN[i]} wird nicht von allein zu lauter Nullen. Eine Gleichung ginge dabei verloren.` : `Zeile ${ROMAN[i]} selbst kommt darin nicht mehr vor. Dann geht eine Gleichung verloren.` };
  const near = almost(m, i, row);
  return near ? { ok: false, col: near.col, text: `Das sieht nach ${near.op} aus, aber in der ${near.col + 1}. Spalte stimmt es noch nicht. Die Umformung gilt für die ganze Zeile, auch rechts vom Strich.` } : { ok: false, text: `Das ist keine erlaubte Umformung. Rechne zum Beispiel ${ROMAN[i]} minus ein Vielfaches einer anderen Zeile, und zwar in jeder Spalte.` };
}
/** Stimmt alles bis auf eine Spalte mit einer einfachen Umformung überein? */
function almost(m: Mat, i: number, row: readonly number[]): { readonly op: string; readonly col: number } | undefined {
  for (const c of [1, 2, -1, 3, -2, 4, 5, 6, 0.5]) for (const j of m.map((_, x) => x).filter((x) => x !== i)) for (let n = -24; n <= 24; n++) {
    const k = n / 2; const off = row.flatMap((x, q) => (Math.abs(c * m[i]![q]! + k * m[j]![q]! - x) > 1e-7 ? [q] : []));
    if (off.length === 1 && row.length > 2 && (k || c !== 1)) return { op: name(m.map((_, x) => (x === i ? c : x === j ? k : 0)), i), col: off[0]! };
  }
  return undefined;
}
export const swapRows = (m: Mat, i: number, j: number): number[][] => m.map((r, k) => [...(k === i ? m[j]! : k === j ? m[i]! : r)]);

/** Nächster sinnvoller Schritt als Tipp. */
export function nextRowStep(m: Mat, goal: RowGoal, cols: number): string | undefined {
  let row = 0;
  for (let c = 0; c < cols && row < m.length; c++) {
    const p = m.findIndex((r, i) => i >= row && r[c] !== 0); if (p < 0) continue;
    if (m[row]![c] === 0) return `Tausch Zeile ${ROMAN[row]} und ${ROMAN[p]}, dann steht oben keine Null mehr.`;
    for (let i = row + 1; i < m.length; i++) if (m[i]![c] !== 0) { const [x, y] = [m[i]![c]!, m[row]![c]!]; const g = gcd(x, y); const [a, b] = [Math.abs(y) / g, x / g * Math.sign(y)]; return `In Zeile ${ROMAN[i]} soll die ${c + 1}. Spalte 0 werden. Rechne ${a === 1 ? '' : `${show(a)} · `}${ROMAN[i]} ${b < 0 ? '+' : '−'} ${Math.abs(b) === 1 ? '' : `${show(Math.abs(b))} · `}${ROMAN[row]}.`; }
    row++;
  }
  if (goal === 'echelon') return undefined;
  const lead = m.map((r) => r.slice(0, cols).findIndex((x) => x !== 0));
  for (let i = m.length - 1; i >= 0; i--) { const c = lead[i]!; if (c < 0) continue; if (m[i]![c] !== 1) return `Teil Zeile ${ROMAN[i]} durch ${show(m[i]![c]!)}, dann steht vorn eine 1.`; for (let j = i - 1; j >= 0; j--) if (m[j]![c] !== 0) { const f = m[j]![c]!; return `Über der 1 soll eine 0 stehen. Rechne ${ROMAN[j]} ${f < 0 ? '+' : '−'} ${Math.abs(f) === 1 ? '' : `${show(Math.abs(f))} · `}${ROMAN[i]}.`; } }
  return undefined;
}
const gcd = (a: number, b: number): number => { let [x, y] = [Math.abs(a), Math.abs(b)]; if (!Number.isInteger(x) || !Number.isInteger(y)) return Math.abs(b); while (y) [x, y] = [y, x % y]; return x || 1; };
