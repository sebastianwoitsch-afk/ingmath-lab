/** Schemata Matrizen: Produkte, Treppe, Inverse, Abbildungen, Determinante, Eigenwerte, Zerlegungen. */
import { det, eigen2, mul, tidy, transpose, type Mat } from '../math/matrix';
import { cross, dot, minus, primitive, times } from '../math/vector';
import { N, gcd, line, par, show, type Raw, type Scheme, type SchemeInput, type SchemeStep } from './scheme-kit';

const s4 = (x: number): string => show(Math.round(x * 1e4) / 1e4);
const T = { tol: 0.011 };
const DEG = Math.PI / 180;
const ROW = ['I', 'II', 'III'] as const;
const X = ['x', 'y', 'z'] as const;
const V = (v: Raw, k: string, n: number): number[] => Array.from({ length: n }, (_, i) => N(v, `${k}${i + 1}`));
const M = (v: Raw, k: string, rows: number, cols: number): number[][] => Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => N(v, `${k}${i + 1}${j + 1}`)));
const cells = (k: string, name: string, ex: readonly (readonly (number | string)[])[], empty?: string): SchemeInput[] => ex.flatMap((r, i) => r.map((x, j) => ({ key: `${k}${i + 1}${j + 1}`, label: `${name}Zeile ${i + 1}, ${j + 1}. Zahl`, example: String(x).replace('.', ','), ...(empty !== undefined ? { empty } : {}) })));
const list = (k: string, name: string, ex: readonly (number | string)[], empty?: string): SchemeInput[] => ex.map((x, i) => ({ key: `${k}${i + 1}`, label: `${name}, ${['oben', ex.length === 2 ? 'unten' : 'Mitte', 'unten'][i]}`, example: String(x).replace('.', ','), ...(empty !== undefined ? { empty } : {}) }));
const text = (a: readonly number[]): string => `(${a.map(s4).join(' | ')})`;
const rowsText = (a: Mat): string => a.map(text).join(', ');
const prod = (a: readonly number[], b: readonly number[]): string => a.map((x, i) => `${par(x)} · ${par(b[i]!)}`).join(' + ');
const kross = (a: number, b: number, c: number, d: number): string => `${par(a)} · ${par(d)} − ${par(b)} · ${par(c)}`;
const squares = (a: readonly number[]): string => a.map((x) => `${par(x)}²`).join(' + ');
const len = (a: readonly number[]): number => Math.sqrt(dot(a, a));
const null0 = (a: readonly number[]): boolean => a.every((x) => x === 0);
const D2 = (m: Mat): number => det(m);
const d2 = (a: number, b: number, c: number, d: number): number => tidy(a * d - b * c);

/** Zeilenstufenform ohne Brüche: Zeile mal Zahl minus Pivotzeile mal Zahl. Jede neue Zahl ist ein Schritt. */
function stairs(start: Mat, cols: number): { readonly rows: number[][]; readonly steps: SchemeStep[]; readonly pivots: number[] } {
  const m = start.map((r) => [...r]); const steps: SchemeStep[] = []; const pivots: number[] = []; let r = 0;
  for (let c = 0; c < cols && r < m.length; c++) {
    const p = m.findIndex((q, i) => i >= r && q[c] !== 0);
    if (p < 0) continue;
    if (p !== r) {
      steps.push({ ask: `In Zeile ${ROW[r]} steht an der ${c + 1}. Stelle eine 0. Was hilft?`, want: `tauschen mit Zeile ${ROW[p]}`, options: [`tauschen mit Zeile ${ROW[p]}`, 'mal 0 nehmen'] });
      [m[r], m[p]] = [m[p]!, m[r]!];
    }
    const top = m[r]!;
    for (let i = r + 1; i < m.length; i++) {
      const low = m[i]!; if (low[c] === 0) continue;
      const g = Number.isInteger(top[c]) && Number.isInteger(low[c]) ? gcd(top[c]!, low[c]!) * (top[c]! < 0 ? -1 : 1) : 1;
      const [f, h] = [top[c]! / g, low[c]! / g];
      const head = `${f === 1 ? '' : `${show(f)} · `}${ROW[i]} ${h < 0 ? '+' : '−'} ${Math.abs(h) === 1 ? '' : `${show(Math.abs(h))} · `}${ROW[r]}`;
      m[i] = low.map((x, j) => (j <= c ? 0 : tidy(f * x - h * top[j]!)));
      for (let j = c + 1; j < low.length; j++) steps.push({ ask: `${head}, ${j + 1}. Zahl: ${f === 1 ? show(low[j]!) : `${show(f)} · ${par(low[j]!)}`} ${h < 0 ? '+' : '−'} ${show(Math.abs(h))} · ${par(top[j]!)}`, want: m[i]![j]!, ...(j === c + 1 ? { tip: `An der ${c + 1}. Stelle steht danach 0.` } : {}) });
    }
    pivots.push(c); r++;
  }
  return { rows: m, steps, pivots };
}

const system = (v: Raw) => {
  const all = M(v, 'a', 3, 4); const small = all[2]!.every((x) => x === 0) && all.every((r) => r[2] === 0);
  const m = small ? all.slice(0, 2).map((r) => [r[0]!, r[1]!, r[3]!]) : all; const n = small ? 2 : 3;
  const s = stairs(m, n); const broken = s.rows.some((r) => null0(r.slice(0, n)) && r[n] !== 0); const rg = s.pivots.length;
  const kind = broken ? 'keine' : rg === n ? 'genau eine' : 'unendlich viele';
  const x: number[] = []; const back: SchemeStep[] = [];
  if (kind === 'genau eine') for (let i = n - 1; i >= 0; i--) {
    const r = s.rows[i]!; const rest = tidy(r[n]! - r.slice(i + 1, n).reduce((q, k, j) => q + k * x[i + 1 + j]!, 0)); x[i] = tidy(rest / r[i]!);
    const minusText = r.slice(i + 1, n).map((k, j) => (k ? ` − ${par(k)} · ${par(Math.round(x[i + 1 + j]! * 1e4) / 1e4)}` : '')).join('');
    back.push({ ask: `${X[i]} aus Zeile ${ROW[i]}: ${minusText ? `(${show(r[n]!)}${minusText})` : show(r[n]!)} : ${par(r[i]!)}`, want: x[i]!, ...(i === n - 1 ? { tip: 'Von unten nach oben auflösen.' } : {}) });
  }
  return { n, rows: s.rows, steps: [...s.steps, { ask: `Unten steht jetzt ${text(s.rows[n - 1]!)}, rechts die letzte Zahl. Wie viele Lösungen gibt es?`, want: kind, options: ['genau eine', 'keine', 'unendlich viele'] }, ...back], kind, rg, x, m };
};
const three = (v: Raw) => { const m = M(v, 'a', 3, 3); const s = stairs(m, 3); return { m, s, rg: s.pivots.length }; };
const two = (v: Raw) => { const m = M(v, 'a', 2, 2); const [[a, b], [c, d]] = m as [[number, number], [number, number]]; return { m, a, b, c, d, D: d2(a, b, c, d), sp: tidy(a + d) }; };
const inv3 = (v: Raw) => { const m = M(v, 'a', 3, 3); const [p, q, r] = m as [number[], number[], number[]]; const cof = [cross(q, r), cross(r, p), cross(p, q)]; const D = dot(p, cof[0]!); return { m, p, q, r, cof, D, inv: transpose(cof).map((x) => x.map((y) => y / D)) }; };
const mixing = (v: Raw) => { const [a, b, t] = [V(v, 'a', 2), V(v, 'b', 2), V(v, 't', 2)] as [number[], number[], number[]]; const D = d2(a[0]!, b[0]!, a[1]!, b[1]!); const r1 = d2(t[0]!, b[0]!, t[1]!, b[1]!); const s1 = d2(a[0]!, t[0]!, a[1]!, t[1]!); return { a, b, t, D, r1, s1, r: r1 / D, s: s1 / D }; };
const turn = (v: Raw) => { const [p, c, w] = [V(v, 'p', 2), V(v, 'c', 2), N(v, 'w')]; const u = minus(p, c); const [co, si] = [Math.cos(w * DEG), Math.sin(w * DEG)]; const t = [co * u[0]! - si * u[1]!, si * u[0]! + co * u[1]!]; return { p, c, w, u, co, si, t, out: [t[0]! + c[0]!, t[1]! + c[1]!] }; };
/** Zeile mit den meisten Nullen. */
const expandBy = (v: Raw) => { const m = M(v, 'a', 3, 3); const zeros = m.map((r) => r.filter((x) => x === 0).length); const row = zeros.indexOf(Math.max(...zeros)); const o = [0, 1, 2].filter((i) => i !== row) as [number, number]; const parts = [0, 1, 2].filter((j) => m[row]![j] !== 0).map((j) => { const k = [0, 1, 2].filter((x) => x !== j); const at = (r: number, c: number): number => m[o[r as 0 | 1]]![k[c]!]!; const q = [at(0, 0), at(0, 1), at(1, 0), at(1, 1)] as const; return { j, k: m[row]![j]!, plus: (row + j) % 2 === 0, q, sub: d2(q[0], q[1], q[2], q[3]) }; }); return { m, row, max: Math.max(...zeros), zeros, parts, D: D2(m) }; };
const nul = (v: Raw) => { const [a, b] = [V(v, 'a', 3), V(v, 'b', 3)]; const n = cross(a, b); return { a, b, n, p: null0(n) ? n : primitive(n) }; };
const gs = (v: Raw) => { const [a, b] = [V(v, 'a', 3), V(v, 'b', 3)]; const [ba, aa] = [dot(b, a), dot(a, a)]; const k = ba / aa; const w = b.map((x, i) => tidy(x - k * a[i]!)); return { a, b, ba, aa, k, w }; };
const eig = (v: Raw) => { const t = two(v); const disc = tidy(t.sp * t.sp - 4 * t.D); return { ...t, disc, l: eigen2(t.m) }; };
/** Eigenvektor zum Eigenwert l, mit kleinen ganzen Zahlen, wenn möglich. */
function direction(m: Mat, l: number): readonly [number, number] {
  const [[a, b], [c, d]] = m as [[number, number], [number, number]]; const r = a - l || b ? [a - l, b] : [c, d - l];
  const w = [-r[1]!, r[0]!].map(tidy); const g = w.every(Number.isInteger) ? gcd(w[0]!, w[1]!) || 1 : 1; const s = (w[0] || w[1])! < 0 ? -g : g;
  return [tidy(w[0]! / s), tidy(w[1]! / s)];
}
const vectorOf = (v: Raw) => { const t = two(v); const l = N(v, 'l'); const B = [[tidy(t.a - l), t.b], [t.c, tidy(t.d - l)]]; return { ...t, l, B, Db: D2(B), w: direction(t.m, l) }; };
const powered = (v: Raw) => {
  const e = eig(v); const x = V(v, 'v', 2) as [number, number]; const k = N(v, 'k'); if (!e.l || e.disc <= 0) return undefined;
  const [hi, lo] = [Math.max(...e.l), Math.min(...e.l)].map(tidy) as [number, number]; const [p, q] = [direction(e.m, hi), direction(e.m, lo)]; const D = d2(p[0], q[0], p[1], q[1]);
  const [r, s] = [d2(x[0], q[0], x[1], q[1]) / D, d2(p[0], x[0], p[1], x[1]) / D]; const [A, B] = [hi ** k, lo ** k];
  return { ...e, x, k, hi, lo, p, q, r, s, A, B, out: [r * A * p[0] + s * B * q[0], r * A * p[1] + s * B * q[1]] as const };
};
const sym = (v: Raw) => { const [a, b, c, d, e, f] = ['a', 'b', 'c', 'd', 'e', 'f'].map((k) => N(v, k)) as [number, number, number, number, number, number]; const small = [c, e, f].every((x) => x === 0); const m = small ? [[a, b], [b, d]] : [[a, b, c], [b, d, e], [c, e, f]]; const H = m.map((_, i) => tidy(D2(m.slice(0, i + 1).map((r) => r.slice(0, i + 1))))); const kind = H.every((h) => h > 0) ? 'positiv definit' : H.every((h, i) => (i % 2 ? h > 0 : h < 0)) ? 'negativ definit' : H[H.length - 1] === 0 || H.includes(0) ? 'so nicht zu entscheiden' : 'indefinit'; return { a, b, c, d, e, f, m, small, H, kind }; };
const SYM: SchemeInput[] = [{ key: 'a', label: 'Zeile 1, 1. Zahl', example: '4' }, { key: 'b', label: 'Zeile 1, 2. Zahl', example: '2', empty: '0' }, { key: 'd', label: 'Zeile 2, 2. Zahl', example: '5' }, { key: 'c', label: 'Zeile 1, 3. Zahl', example: '2', empty: '0' }, { key: 'e', label: 'Zeile 2, 3. Zahl', example: '3', empty: '0' }, { key: 'f', label: 'Zeile 3, 3. Zahl', example: '6', empty: '0' }];
const triangle = (v: Raw) => { const q = sym(v); const l11 = Math.sqrt(q.a); const l21 = q.b / l11; const r22 = tidy(q.d - l21 * l21); const l22 = Math.sqrt(r22); const l31 = q.c / l11; const l32 = (q.e - l31 * l21) / l22; const r33 = tidy(q.f - l31 * l31 - l32 * l32); return { ...q, l11, l21, r22, l22, l31, l32, r33, l33: Math.sqrt(r33) }; };
const stretch = (v: Raw) => { const t = two(v); const G = mul(transpose(t.m), t.m); const [p, q, r] = [G[0]![0]!, G[0]![1]!, G[1]![1]!]; const sp = tidy(p + r); const D = tidy(p * r - q * q); const root = Math.sqrt(Math.max(0, tidy(sp * sp - 4 * D))); const [l1, l2] = [(sp + root) / 2, Math.max(0, tidy((sp - root) / 2))]; return { ...t, p, q, r, gsp: sp, gD: D, root, l1, l2, s1: Math.sqrt(l1), s2: Math.sqrt(l2) }; };

export const MATRICES: readonly Scheme[] = [
  {
    id: 'row-on-vector', title: 'Zeile auf Vektor', icon: '📋', district: 'mx', price: 0,
    works: 'jeder Matrix mit bis zu drei Zeilen und drei Spalten',
    drawback: 'nur für einen Vektor; für zwei Matrizen gibt es „Zeile mal Spalte“',
    faster: 'Steht im Vektor eine 0, kannst du die ganze Spalte überspringen.',
    skills: ['mx.read', 'mx.mat-vec'], form: '\\(A\\cdot\\vec{x}\\); leere Felder zählen als 0',
    inputs: [...cells('a', '', [[4, 5, 0], [16, 20, 0], [0, 0, 0]], '0'), ...list('x', 'Vektor', [3, 2, 0], '0')],
    problem: (v) => (M(v, 'a', 3, 3).every(null0) ? 'Die Matrix ist noch leer.' : undefined),
    next(v, done) { const [m, x] = [M(v, 'a', 3, 3), V(v, 'x', 3)]; const used = m.filter((r) => !null0(r)); return line(used.map((r, i) => ({ ask: `Zeile ${m.indexOf(r) + 1} mal Vektor: ${prod(r, x)}`, want: dot(r, x), ...(i ? {} : { tip: 'Erste mal erste, zweite mal zweite, dann alles addieren.' }) })), done.length); },
    result(v) { const [m, x] = [M(v, 'a', 3, 3), V(v, 'x', 3)]; return `Ergebnis ${text(m.filter((r) => !null0(r)).map((r) => dot(r, x)))}`; },
    useOf: () => 'Ist die Matrix eine Stückliste und der Vektor ein Auftrag, hast du jetzt den Einkaufszettel. Ist sie eine Abbildung, weißt du, wohin der Punkt wandert.',
  },
  {
    id: 'row-times-column', title: 'Zeile mal Spalte', icon: '✳️', district: 'mx', price: 900,
    works: 'zwei 2×2-Matrizen',
    drawback: 'die Reihenfolge zählt: B · A ergibt fast immer etwas anderes',
    faster: 'Schreib B rechts oberhalb von A hin. Dann steht jedes Ergebnis genau da, wo sich Zeile und Spalte kreuzen.',
    skills: ['mx.mat-mul'], form: '\\(A\\cdot B\\)',
    inputs: [...cells('a', 'A, ', [[1, 2], [3, 4]]), ...cells('b', 'B, ', [[5, 0], [1, 2]])],
    next(v, done) { const [A, B] = [M(v, 'a', 2, 2), M(v, 'b', 2, 2)]; const C = transpose(B); return line(A.flatMap((r, i) => C.map((c, j) => ({ ask: `Zeile ${i + 1} von A mal Spalte ${j + 1} von B: ${prod(r, c)}`, want: dot(r, c), ...(i + j ? {} : { tip: 'Die Spalte liest du von oben nach unten.' }) }))), done.length); },
    result(v) { return `A · B hat die Zeilen ${rowsText(mul(M(v, 'a', 2, 2), M(v, 'b', 2, 2)))}`; },
    useOf(v) { const [A, B] = [M(v, 'a', 2, 2), M(v, 'b', 2, 2)]; return `Sind A und B Bewegungen, macht diese eine Matrix beide auf einmal, zuerst B. Probe: Ihre Determinante muss ${show(D2(A))} · ${par(D2(B))} = ${show(tidy(D2(A) * D2(B)))} sein.`; },
  },
  {
    id: 'staircase', title: 'Die Treppe aus Nullen', icon: '🪜', district: 'mx', price: 1200,
    works: 'zwei oder drei Gleichungen mit genauso vielen Unbekannten',
    drawback: 'die Zahlen können groß werden; dafür gibt es unterwegs keine Brüche',
    faster: 'Such dir eine Zeile, die mit 1 anfängt, und schreib sie nach oben. Dann musst du nur eine Zeile malnehmen.',
    skills: ['mx.system', 'mx.rank'], form: '\\((A\\,|\\,\\vec{b})\\); bei zwei Unbekannten bleiben Zeile 3 und alle 3. Zahlen leer',
    inputs: cells('a', '', [[1, 2, 1, 8], [2, 1, -1, 1], [1, -1, 2, 5]], '0'),
    problem(v) { const m = M(v, 'a', 3, 4); return m.every((r) => null0(r.slice(0, 3))) ? 'Links vom Strich steht noch nichts.' : undefined; },
    next: (v, done) => line(system(v).steps, done.length),
    result(v) { const { kind, x, n, rg } = system(v); return kind === 'genau eine' ? x.map((k, i) => `${X[i]} = ${s4(k)}`).join(', ') : kind === 'keine' ? 'Keine Lösung: Eine Zeile verlangt 0 = etwas anderes.' : `Unendlich viele Lösungen: Rang ${rg}, also ${n - rg === 1 ? 'eine Unbekannte frei' : `${n - rg} Unbekannte frei`}.`; },
    useOf(v) { const { kind, x, m, n } = system(v); return kind === 'genau eine' ? `Setz zur Probe in die erste Gleichung ein: ${prod(m[0]!.slice(0, n), x.map((k) => Math.round(k * 1e4) / 1e4))} muss ${show(m[0]![n]!)} ergeben.` : kind === 'keine' ? 'In der Praxis heißt das: Die Messungen oder Bedingungen widersprechen sich. Prüf, ob sich eine davon ändern lässt.' : 'In der Praxis heißt das: Dir fehlt eine Angabe. Such eine weitere, die nicht schon in den anderen steckt.'; },
  },
  {
    id: 'rows-that-count', title: 'Welche Zeilen zählen?', icon: '🧮', district: 'mx', price: 1100,
    works: 'drei Vektoren im Raum oder einer 3×3-Matrix',
    drawback: 'sagt nur, wie viele unabhängig sind, nicht welche Mischung dahintersteckt',
    faster: 'Bei drei Vektoren reicht oft die Determinante: Ist sie nicht 0, sind alle drei unabhängig.',
    skills: ['mx.rank', 'mx.basis', 'mx.independent'], form: 'jeder Vektor als eine Zeile',
    inputs: cells('a', '', [[1, 2, 0], [2, 4, 1], [3, 6, 1]], '0'),
    problem: (v) => (M(v, 'a', 3, 3).every(null0) ? 'Lauter Nullen: Der Rang ist 0.' : undefined),
    next(v, done) { const { s, rg } = three(v); return line([...s.steps, { ask: `Zeilen jetzt: ${rowsText(s.rows)}. Wie viele sind nicht ganz 0?`, want: rg }, { ask: 'Was spannen die drei Vektoren auf?', want: ['eine Gerade', 'eine Ebene', 'den ganzen Raum'][rg - 1]!, options: ['eine Gerade', 'eine Ebene', 'den ganzen Raum'] }], done.length); },
    result(v) { const { rg } = three(v); return `Rang ${rg}, Dimension ${rg}: ${rg === 3 ? 'linear unabhängig, also eine Basis des Raums' : 'linear abhängig'}`; },
    useOf(v) { const { rg, s } = three(v); return `${rg === 3 ? 'Jeder Punkt lässt sich auf genau eine Art daraus mischen.' : `Eine Basis sind die Zeilen, die übrig sind: ${rowsText(s.rows.filter((r) => !null0(r)))}.`} Der Kern der Matrix hat die Dimension ${3 - rg}.`; },
  },
  {
    id: 'swap-flip-divide', title: 'Tauschen, drehen, teilen', icon: '↩️', district: 'mx', price: 1000,
    works: 'jeder 2×2-Matrix, deren Determinante nicht 0 ist',
    drawback: 'nur für 2×2',
    faster: 'Ist die Determinante 1, fällt das Teilen weg. Dann schreibst du die Inverse direkt hin.',
    skills: ['mx.inverse2'], form: '\\(A^{-1}=\\frac{1}{ad-bc}\\cdot\\begin{pmatrix}d&-b\\\\-c&a\\end{pmatrix}\\)',
    inputs: cells('a', '', [[4, 3], [2, 2]]),
    problem: (v) => (two(v).D === 0 ? 'Die Determinante ist 0. Diese Matrix hat keine Inverse.' : undefined),
    next(v, done) { const { a, b, c, d, D } = two(v); return line([{ ask: `Determinante: ${kross(a, b, c, d)}`, want: D }, { ask: `Oben links: ${show(d)} : ${par(D)}`, want: d / D, tip: 'Hier steht jetzt die Zahl von unten rechts.' }, { ask: `Oben rechts: ${show(-b)} : ${par(D)}`, want: tidy(-b / D), tip: 'Diese Zahl bleibt am Platz, nur das Vorzeichen dreht sich.' }, { ask: `Unten links: ${show(-c)} : ${par(D)}`, want: tidy(-c / D) }, { ask: `Unten rechts: ${show(a)} : ${par(D)}`, want: a / D }], done.length); },
    result(v) { const { a, b, c, d, D } = two(v); return `Die Inverse hat die Zeilen ${rowsText([[d / D, -b / D], [-c / D, a / D]])}`; },
    useOf(v) { const { a, b, c, d, D } = two(v); return `Damit löst du A · x = b für jede rechte Seite. Für (1 | 1) wäre x = ${s4((d - b) / D)} und y = ${s4((a - c) / D)}.`; },
  },
  {
    id: 'nine-crosses', title: 'Neunmal über Kreuz', icon: '🧵', district: 'mx', price: 1500,
    works: 'jeder 3×3-Matrix mit Determinante ungleich 0, ganz ohne Zeilenumformungen',
    drawback: 'neun kleine Rechnungen; mit vielen Nullen ist Gauß-Jordan schneller',
    faster: 'Jede Spalte der Inversen ist ein Kreuzprodukt zweier Zeilen, geteilt durch die Determinante.',
    skills: ['mx.inverse3'], form: 'Inverse über Kreuzprodukte der Zeilen',
    inputs: cells('a', '', [[1, 2, 0], [0, 1, 1], [1, 0, 1]], '0'),
    problem: (v) => (inv3(v).D === 0 ? 'Die Determinante ist 0. Diese Matrix hat keine Inverse.' : undefined),
    next(v, done) {
      const { p, q, r, cof, D } = inv3(v); const pair = [[q, r, 'II × III'], [r, p, 'III × I'], [p, q, 'I × II']] as const;
      return line([...pair.flatMap(([a, b, name], s) => ([[1, 2], [2, 0], [0, 1]] as const).map(([i, j], k) => ({ ask: `Spalte ${s + 1} ist ${name}, ${k + 1}. Zahl: ${par(a[i]!)} · ${par(b[j]!)} − ${par(a[j]!)} · ${par(b[i]!)}`, want: cof[s]![k]!, ...(s + k ? {} : { tip: 'Kreuzprodukt: Die Zeile, um die es geht, deckst du zu.' }) }))), { ask: `Determinante: Zeile I mal Spalte 1, also ${prod(p, cof[0]!)}`, want: D, tip: 'Durch diese Zahl wird am Ende alles geteilt.' }], done.length);
    },
    result(v) { const { inv } = inv3(v); return `Die Inverse hat die Zeilen ${rowsText(inv)}`; },
    useOf(v) { const { p, cof, D } = inv3(v); return `Probe: Zeile I mal Spalte 2 muss 0 ergeben: ${prod(p, cof[1]!)} = ${show(dot(p, cof[1]!))}. ${Math.abs(D) === 1 ? 'Weil die Determinante 1 oder −1 ist, bleiben ganze Zahlen ganz.' : `Vor dem Teilen durch ${show(D)} sind alle Zahlen noch glatt, rechne so lange wie möglich damit.`}`; },
  },
  {
    id: 'mixing-desk', title: 'Das Mischpult', icon: '🎛️', district: 'mx', price: 1000,
    works: 'zwei Richtungen in der Ebene und einem Ziel',
    drawback: 'zeigen beide Richtungen auf dieselbe Linie, geht es nicht',
    faster: 'Steht irgendwo eine 0, lies die eine Menge direkt daraus ab.',
    skills: ['mx.independent', 'mx.basis'], form: '\\(r\\cdot\\vec{a}+s\\cdot\\vec{b}=\\vec{t}\\)',
    inputs: [...list('a', 'Vektor a', [1, 1]), ...list('b', 'Vektor b', [2, -1]), ...list('t', 'Ziel', [5, -1])],
    problem: (v) => (mixing(v).D === 0 ? 'a und b sind abhängig. Damit erreichst du nur eine Gerade.' : undefined),
    next(v, done) { const { a, b, t, D, r1, s1, r, s } = mixing(v); return line([{ ask: `Determinante aus a und b: ${kross(a[0]!, b[0]!, a[1]!, b[1]!)}`, want: D, tip: 'Nicht 0, also sind a und b unabhängig.' }, { ask: `Ziel statt a: ${kross(t[0]!, b[0]!, t[1]!, b[1]!)}`, want: r1 }, { ask: `Ziel statt b: ${kross(a[0]!, t[0]!, a[1]!, t[1]!)}`, want: s1 }, { ask: `r = ${show(r1)} : ${par(D)}`, want: r }, { ask: `s = ${show(s1)} : ${par(D)}`, want: s }], done.length); },
    result(v) { const { r, s } = mixing(v); return `Mischung: ${s4(r)}-mal a und ${s4(s)}-mal b`; },
    useOf(v) { const { r, s, a, b, t } = mixing(v); return `(${s4(r)} | ${s4(s)}) sind die Koordinaten des Ziels in der Basis aus a und b. Probe oben: ${s4(r)} · ${par(a[0]!)} + ${par(Math.round(s * 1e4) / 1e4)} · ${par(b[0]!)} ergibt ${show(t[0]!)}.`; },
  },
  {
    id: 'turn-about', title: 'Drehen um einen Punkt', icon: '🔄', district: 'mx', price: 1100,
    works: 'jedem Punkt, jedem Drehpunkt und jedem Winkel',
    drawback: 'nur in der Ebene',
    faster: 'Bei 90°: Zahlen tauschen, vor die neue erste kommt ein Minus.',
    skills: ['mx.transform'], form: 'hinschieben, drehen, zurückschieben; positiver Winkel gegen den Uhrzeigersinn',
    inputs: [...list('p', 'Punkt', [4, 3]), ...list('c', 'Drehpunkt', [1, 1], '0'), { key: 'w', label: 'Winkel in Grad', example: '90' }],
    problem: (v) => (null0(turn(v).u) ? 'Punkt und Drehpunkt sind gleich. Da bewegt sich nichts.' : undefined),
    next(v, done) { const { p, c, w, u, t, out } = turn(v); return line([{ ask: `Hinschieben, x: ${show(p[0]!)} − ${par(c[0]!)}`, want: u[0]! }, { ask: `Hinschieben, y: ${show(p[1]!)} − ${par(c[1]!)}`, want: u[1]! }, { ask: `Gedreht, x: ${par(u[0]!)} · cos ${show(w)}° − ${par(u[1]!)} · sin ${show(w)}°`, want: tidy(t[0]!), ...T, tip: 'Das Minus gehört in die obere Zeile.' }, { ask: `Gedreht, y: ${par(u[0]!)} · sin ${show(w)}° + ${par(u[1]!)} · cos ${show(w)}°`, want: tidy(t[1]!), ...T }, { ask: `Zurückschieben, x: ${s4(t[0]!)} + ${par(c[0]!)}`, want: tidy(out[0]!), ...T }, { ask: `Zurückschieben, y: ${s4(t[1]!)} + ${par(c[1]!)}`, want: tidy(out[1]!), ...T }], done.length); },
    result(v) { return `Der Punkt landet bei ${text(turn(v).out)}`; },
    useOf(v) { const { u, w } = turn(v); return `Der Abstand zum Drehpunkt bleibt ${s4(len(u))}, das ist deine Probe. Zurück geht es mit ${show(tidy(-w))}°.`; },
  },
  {
    id: 'sarrus', title: 'Drei Plus, drei Minus', icon: '🔳', district: 'mx', price: 1000,
    works: 'jeder 3×3-Matrix; für 2×2 bleiben die 3. Zahlen und Zeile 3 leer',
    drawback: 'gilt nicht für 4×4',
    faster: 'Steht in einer Zeile oder Spalte nur eine Zahl ungleich 0, ist Entwickeln schneller.',
    skills: ['mx.det'], form: 'Regel von Sarrus',
    inputs: cells('a', '', [[1, 2, 0], [3, 1, 4], [2, 0, 1]], '0'),
    problem: (v) => (M(v, 'a', 3, 3).every(null0) ? 'Die Matrix ist noch leer.' : undefined),
    next(v, done) {
      const m = M(v, 'a', 3, 3); const small = m[2]!.every((x) => x === 0) && m.every((r) => r[2] === 0);
      if (small) { const [[a, b], [c, d]] = m as [[number, number], [number, number]]; return line([{ ask: `Diagonale: ${par(a)} · ${par(d)}`, want: tidy(a * d) }, { ask: `Gegendiagonale: ${par(b)} · ${par(c)}`, want: tidy(b * c) }, { ask: `${show(tidy(a * d))} − ${par(tidy(b * c))}`, want: d2(a, b, c, d) }], done.length); }
      const run = (s: 1 | -1) => [0, 1, 2].map((k) => [0, 1, 2].map((i) => m[i]![(k + s * i + 6) % 3]!)); const mulAll = (x: number[]) => tidy(x[0]! * x[1]! * x[2]!); const [up, down] = [run(1), run(-1)]; const sum = (x: number[][]) => tidy(x.reduce((q, y) => q + mulAll(y), 0));
      const each = (x: number[][], name: string, tip: string): SchemeStep[] => x.map((y, i) => ({ ask: `${name}, ${i + 1}. Diagonale: ${y.map(par).join(' · ')}`, want: mulAll(y), ...(i ? {} : { tip }) }));
      return line([...each(up, 'Plus', 'Von links oben nach rechts unten.'), ...each(down, 'Minus', 'Von rechts oben nach links unten.'), { ask: `Plus zusammen minus Minus zusammen: ${show(sum(up))} − ${par(sum(down))}`, want: tidy(sum(up) - sum(down)) }], done.length);
    },
    result(v) { const m = M(v, 'a', 3, 3); const small = m[2]!.every((x) => x === 0) && m.every((r) => r[2] === 0); return `Determinante ${show(small ? d2(m[0]![0]!, m[0]![1]!, m[1]![0]!, m[1]![1]!) : D2(m))}`; },
    useOf(v) { const m = M(v, 'a', 3, 3); const small = m[2]!.every((x) => x === 0) && m.every((r) => r[2] === 0); const D = small ? d2(m[0]![0]!, m[0]![1]!, m[1]![0]!, m[1]![1]!) : D2(m); return D === 0 ? 'Null heißt: Die Zeilen sind abhängig, es gibt keine Inverse, und alles wird plattgedrückt.' : `${small ? 'Flächen' : 'Volumen'} werden ${show(Math.abs(D))}-mal so groß${D < 0 ? ' und gespiegelt' : ''}. Nicht 0 heißt auch: Es gibt eine Inverse, und jedes System mit dieser Matrix hat genau eine Lösung.`; },
  },
  {
    id: 'most-zeros', title: 'Nach den Nullen entwickeln', icon: '♟️', district: 'mx', price: 1100,
    works: 'jeder 3×3-Matrix, besonders mit Nullen',
    drawback: 'ohne Nullen sind es genauso viele Rechnungen wie bei Sarrus',
    faster: 'Erzeug dir vorher Nullen: Ein Vielfaches einer Zeile zu einer anderen zählen ändert die Determinante nicht.',
    skills: ['mx.det-rules', 'mx.det'], form: 'Vorzeichen wie ein Schachbrett, links oben Plus',
    inputs: cells('a', '', [[2, 1, 3], [0, 4, 0], [5, 1, 1]], '0'),
    problem: (v) => (expandBy(v).max === 3 ? 'Eine Zeile ist ganz 0. Dann ist auch die Determinante 0.' : undefined),
    next(v, done) {
      const { row, parts, max, zeros, D } = expandBy(v); const names = ['Zeile 1', 'Zeile 2', 'Zeile 3'];
      const pick: SchemeStep[] = max > 0 && zeros.filter((z) => z === max).length === 1 ? [{ ask: 'In welcher Zeile stehen die meisten Nullen?', want: names[row]!, options: names }] : [];
      return line([...pick, ...parts.flatMap(({ j, k, plus, q, sub }): SchemeStep[] => [{ ask: `Zahl ${show(k)} in Zeile ${row + 1}, Spalte ${j + 1}: Welches Vorzeichen gibt das Schachbrett?`, want: plus ? 'Plus' : 'Minus', options: ['Plus', 'Minus'], tip: 'Zeile plus Spalte gerade: Plus.' }, { ask: `Ihre Zeile und Spalte streichen, Rest über Kreuz: ${kross(...q)}`, want: sub }]), { ask: `Zusammen: ${parts.map(({ k, plus, sub }, i) => `${plus ? (i ? '+ ' : '') : '− '}${par(k)} · ${par(sub)}`).join(' ')}`, want: D }], done.length);
    },
    result: (v) => `Determinante ${show(expandBy(v).D)}`,
    useOf(v) { const { D } = expandBy(v); return `Tauschst du zwei Zeilen, wird daraus ${show(-D)}. Verdoppelst du die ganze Matrix, sind es ${show(8 * D)}, denn jede der drei Zeilen bringt den Faktor 2.`; },
  },
  {
    id: 'what-vanishes', title: 'Was verschwindet?', icon: '🕳️', district: 'mx', price: 1100,
    works: 'zwei unabhängigen Zeilen mit je drei Zahlen; eine dritte Zeile darf fehlen, wenn sie nur eine Mischung ist',
    drawback: 'sind beide Zeilen Vielfache, ist der Kern eine Ebene',
    faster: 'Das Kreuzprodukt zweier Zeilen steht auf beiden senkrecht. Darum wird es zu null.',
    skills: ['mx.kernel'], form: 'zwei Zeilen der Matrix',
    inputs: [...['1', '2', '3'].map((k, i) => ({ key: `a${k}`, label: `Zeile 1, ${k}. Zahl`, example: ['1', '2', '1'][i]!, empty: '0' })), ...['1', '2', '3'].map((k, i) => ({ key: `b${k}`, label: `Zeile 2, ${k}. Zahl`, example: ['2', '1', '5'][i]!, empty: '0' }))],
    problem: (v) => (null0(nul(v).n) ? 'Eine Zeile ist ein Vielfaches der anderen. Setz zwei Unbekannte frei und lös nach der dritten auf.' : undefined),
    next(v, done) { const { a, b, n, p } = nul(v); return line([...([[1, 2], [2, 0], [0, 1]] as const).map(([i, j], k) => ({ ask: `${X[k]}: ${par(a[i]!)} · ${par(b[j]!)} − ${par(a[j]!)} · ${par(b[i]!)}`, want: n[k]!, ...(k === 1 ? { tip: 'In der mittleren Zeile geht es von unten nach oben.' } : {}) })), { ask: `Probe mit Zeile 1 und ${text(p)}: ${prod(a, p)}`, want: dot(a, p) }, { ask: `Probe mit Zeile 2: ${prod(b, p)}`, want: dot(b, p) }], done.length); },
    result(v) { const { p } = nul(v); return `Im Kern liegt ${text(p)} und jedes Vielfache davon`; },
    useOf(v) { const { p } = nul(v); return `Hast du eine Lösung eines Systems mit diesen Zeilen, darfst du ${text(p)} beliebig oft dazuzählen. Es bleibt eine Lösung. Das Bild hat hier die Dimension 2.`; },
  },
  {
    id: 'shadow-away', title: 'Schatten weg', icon: '🔦', district: 'mx', price: 1200,
    works: 'zwei Vektoren in der Ebene oder im Raum',
    drawback: 'bei drei Vektoren musst du vom dritten zwei Schatten abziehen',
    faster: 'Ist das Skalarprodukt schon 0, steht alles senkrecht, und es fehlt nur noch die Länge.',
    skills: ['mx.gram-schmidt'], form: '\\(\\vec{w}=\\vec{b}-\\frac{\\vec{b}\\cdot\\vec{a}}{\\vec{a}\\cdot\\vec{a}}\\cdot\\vec{a}\\); in der Ebene bleibt die dritte Zahl leer',
    inputs: [...list('a', 'Vektor a', [3, 4, 0], '0'), ...list('b', 'Vektor b', [10, 5, 0], '0')],
    problem(v) { const { a, b } = gs(v); return null0(a) || null0(b) ? 'Keiner der Vektoren darf der Nullvektor sein.' : null0(gs(v).w) ? 'b ist ein Vielfaches von a. Dann bleibt nichts übrig.' : undefined; },
    next(v, done) { const { a, b, ba, aa, k, w } = gs(v); return line([{ ask: `b mal a: ${prod(b, a)}`, want: ba }, { ask: `a mal a: ${prod(a, a)}`, want: aa }, { ask: `So oft passt a hinein: ${show(ba)} : ${show(aa)}`, want: k }, ...w.map((x, i) => ({ ask: `w, ${i + 1}. Zahl: ${show(b[i]!)} − ${par(Math.round(k * 1e4) / 1e4)} · ${par(a[i]!)}`, want: x })), { ask: `Länge von a: Wurzel aus ${squares(a)}`, want: len(a), ...T }, { ask: `Länge von w: Wurzel aus ${s4(dot(w, w))}`, want: len(w), ...T }], done.length); },
    result(v) { const { a, w } = gs(v); return `w = ${text(w)}; auf Länge 1: ${text(times(1 / len(a), a))} und ${text(times(1 / len(w), w))}`; },
    useOf(v) { const { a, w } = gs(v); return `Probe: w mal a ergibt ${show(Math.round(dot(w, a) * 1e6) / 1e6)}. Die beiden neuen Vektoren sind ein eigenes kleines Koordinatensystem. Koordinaten darin sind einfach Skalarprodukte.`; },
  },
  {
    id: 'trace-and-det', title: 'Spur und Determinante', icon: '🎯', district: 'mx', price: 1200,
    works: 'jeder 2×2-Matrix',
    drawback: 'steht unter der Wurzel etwas Negatives, gibt es keine reellen Eigenwerte',
    faster: 'Such zwei Zahlen: Summe ist die Spur, Produkt ist die Determinante. Steht neben der Diagonale eine 0, lies einfach ab.',
    skills: ['mx.eigenvalues', 'mx.inverse2'], form: '\\(\\lambda^2-\\operatorname{sp}(A)\\cdot\\lambda+\\det A=0\\)',
    inputs: cells('a', '', [[4, 1], [2, 3]]),
    next(v, done) { const { a, b, c, d, D, sp, disc } = eig(v); const w = Math.sqrt(disc); return line([{ ask: `Spur: ${show(a)} + ${par(d)}`, want: sp }, { ask: `Determinante: ${kross(a, b, c, d)}`, want: D }, { ask: `Unter der Wurzel: ${par(sp)}² − 4 · ${par(D)}`, want: disc }, ...(disc < 0 ? [] : [{ ask: `Wurzel aus ${show(disc)}`, want: w, ...T }, { ask: `Größerer Eigenwert: (${show(sp)} + ${s4(w)}) : 2`, want: (sp + w) / 2 }, { ask: `Kleinerer Eigenwert: (${show(sp)} − ${s4(w)}) : 2`, want: (sp - w) / 2 }])], done.length); },
    result(v) { const { sp, disc } = eig(v); const w = Math.sqrt(Math.max(0, disc)); return disc < 0 ? 'Keine reellen Eigenwerte: In der Matrix steckt eine Drehung.' : disc === 0 ? `Nur ein Eigenwert: ${s4(sp / 2)}` : `Eigenwerte ${s4((sp + w) / 2)} und ${s4((sp - w) / 2)}`; },
    useOf(v) { const { sp, disc } = eig(v); const w = Math.sqrt(Math.max(0, disc)); const big = Math.max(Math.abs(sp + w), Math.abs(sp - w)) / 2; return disc < 0 ? 'Bei Schwingungen bedeutet das: Der Zustand läuft im Kreis herum, statt nur zu wachsen oder zu schrumpfen.' : `Wendest du die Matrix immer wieder an, ${big > 1 + 1e-9 ? 'wächst alles, weil ein Eigenwert vom Betrag größer als 1 ist' : big < 1 - 1e-9 ? 'klingt alles ab, weil beide vom Betrag kleiner als 1 sind' : 'bleibt das Ergebnis begrenzt oder wächst nur langsam, weil der größte Betrag genau 1 ist'}. Mit jedem Eigenwert suchst du als Nächstes die Richtung dazu.`; },
  },
  {
    id: 'fixed-direction', title: 'Die Richtung dazu', icon: '🧭', district: 'mx', price: 1200,
    works: 'einer 2×2-Matrix, von der du einen Eigenwert kennst',
    drawback: 'der Eigenwert muss stimmen, sonst kommt nur der Nullvektor heraus',
    faster: 'Eine Zeile reicht: ihre Zahlen tauschen und ein Vorzeichen drehen.',
    skills: ['mx.eigenvectors', 'mx.diagonalize'], form: '\\((A-\\lambda E)\\cdot\\vec{v}=\\vec{0}\\)',
    inputs: [...cells('a', '', [[4, 1], [2, 3]]), { key: 'l', label: 'Eigenwert \\(\\lambda\\)', example: '5' }],
    problem(v) { const { Db, B, l } = vectorOf(v); return B.every(null0) ? `A ist das ${show(l)}-Fache der Einheitsmatrix. Jede Richtung bleibt stehen.` : Db !== 0 ? `${show(l)} ist kein Eigenwert dieser Matrix. Hol ihn dir mit „Spur und Determinante“.` : undefined; },
    next(v, done) { const { a, d, l, w, m, B } = vectorOf(v); const back = m.map((r) => dot(r, w)); const use = null0(B[0]!) ? 1 : 0; return line([{ ask: `Oben links abziehen: ${show(a)} − ${par(l)}`, want: B[0]![0]! }, { ask: `Unten rechts abziehen: ${show(d)} − ${par(l)}`, want: B[1]![1]!, tip: 'Die beiden anderen Zahlen bleiben, wie sie sind.' }, { ask: `Zeile ${use + 1} ist jetzt ${text(B[use]!)}. Getauscht und ein Vorzeichen gedreht, gekürzt: ${text(w)}. Probe mit dieser Zeile: ${prod(B[use]!, w)}`, want: dot(B[use]!, w) }, { ask: `A mal v, oben: ${prod(m[0]!, w)}`, want: back[0]! }, { ask: `A mal v, unten: ${prod(m[1]!, w)}`, want: back[1]! }], done.length); },
    result(v) { const { w, l } = vectorOf(v); return `Eigenvektor ${text(w)} zum Eigenwert ${show(l)}`; },
    useOf(v) { const { w, l, sp } = vectorOf(v); return `A mal v ist das ${show(l)}-Fache von v, also ${text(times(l, w))}. Der zweite Eigenwert ist Spur minus ${par(l)}, also ${show(tidy(sp - l))}. Hast du beide Vektoren, stell sie als Spalten nebeneinander: Das ist P.`; },
  },
  {
    id: 'many-times', title: 'Viele Male hintereinander', icon: '🔁', district: 'mx', price: 1500,
    works: 'einer 2×2-Matrix mit zwei verschiedenen reellen Eigenwerten',
    drawback: 'für zwei, drei Schritte ist direktes Malnehmen schneller',
    faster: 'Für grobe Schätzungen reicht der Teil mit dem größten Eigenwert. Der andere wird schnell unwichtig.',
    skills: ['mx.diagonalize', 'mx.eigenvectors'], form: '\\(A^k\\cdot\\vec{v}\\) über die Eigenvektoren',
    inputs: [...cells('a', '', [[4, 1], [2, 3]]), ...list('v', 'Vektor', [3, 0]), { key: 'k', label: 'so viele Male, \\(k\\)', example: '3' }],
    problem(v) { const t = powered(v); return !t ? 'Es gibt keine zwei verschiedenen reellen Eigenwerte. Nimm die Matrix Schritt für Schritt mal.' : null0(t.x) ? 'Der Nullvektor bleibt immer der Nullvektor.' : !(Number.isInteger(t.k) && t.k >= 1 && t.k <= 12) ? 'Nimm für k eine ganze Zahl von 1 bis 12.' : undefined; },
    next(v, done) {
      const t = powered(v); if (!t) return undefined; const { hi, lo, p, q, r, s, A, B, k, out, x } = t;
      return line([{ ask: `Größerer Eigenwert; Spur ${show(t.sp)}, Determinante ${show(t.D)}`, want: hi, ...T }, { ask: 'Kleinerer Eigenwert', want: lo, ...T, tip: 'Spur minus der größere.' }, { ask: `Die Eigenvektoren sind ${text(p)} und ${text(q)}. Wie oft steckt der erste in ${text(x)}?`, want: r, ...T, tip: 'Mischung ausrechnen, zum Beispiel mit dem Mischpult.' }, { ask: 'Und wie oft der zweite?', want: s, ...T }, { ask: `${par(Math.round(hi * 1e4) / 1e4)} hoch ${k}`, want: tidy(A), ...T }, { ask: `${par(Math.round(lo * 1e4) / 1e4)} hoch ${k}`, want: tidy(B), ...T }, ...[0, 1].map((i) => ({ ask: `Ergebnis ${i ? 'unten' : 'oben'}: ${s4(r)} · ${par(Math.round(A * 1e4) / 1e4)} · ${par(Math.round(p[i]! * 1e4) / 1e4)} + ${par(Math.round(s * 1e4) / 1e4)} · ${par(Math.round(B * 1e4) / 1e4)} · ${par(Math.round(q[i]! * 1e4) / 1e4)}`, want: tidy(out[i]!), tol: Math.max(0.011, Math.abs(out[i]!) * 0.001) }))], done.length);
    },
    result(v) { const t = powered(v); return t ? `Nach ${t.k} ${t.k === 1 ? 'Schritt' : 'Schritten'}: ${text(t.out)}` : 'Geht hier nicht.'; },
    useOf(v) { const t = powered(v); if (!t) return undefined; const first = Math.abs(t.hi) >= Math.abs(t.lo); const [dir, part] = first ? [t.p, t.r] : [t.q, t.s]; return Math.abs(Math.abs(t.hi) - Math.abs(t.lo)) < 1e-9 || Math.abs(part) < 1e-9 ? 'So rechnest du auch sehr viele Schritte aus, ohne die Matrix jedes Mal malzunehmen.' : `Nach vielen Schritten zeigt alles in Richtung ${text(dir)}. Diese Verteilung stellt sich auf Dauer ein, egal wie klein ihr Anteil am Anfang war.`; },
  },
  {
    id: 'growing-corner', title: 'Die wachsende Ecke', icon: '🥣', district: 'mx', price: 1200,
    works: 'symmetrischen Matrizen, 2×2 oder 3×3',
    drawback: 'ist ein Hauptminor genau 0, brauchst du die Eigenwerte',
    faster: 'Steht auf der Diagonale etwas Negatives oder eine 0, ist sie schon nicht mehr positiv definit.',
    skills: ['mx.definite'], form: 'symmetrisch, darum reichen sechs Zahlen; bei 2×2 bleiben die 3. Zahlen leer',
    inputs: SYM,
    next(v, done) {
      const { a, b, d, c, e, f, H, small, kind } = sym(v);
      return line([{ ask: 'Hauptminor 1×1: Welche Zahl steht links oben?', want: a }, { ask: `Hauptminor 2×2: ${kross(a, b, b, d)}`, want: H[1]! }, ...(small ? [] : [{ ask: `Hauptminor 3×3, entwickelt: ${par(a)} · ${par(d2(d, e, e, f))} − ${par(b)} · ${par(d2(b, e, c, f))} + ${par(c)} · ${par(d2(b, d, c, e))}`, want: H[2]! }]), { ask: `Vorzeichen: ${H.map((h) => (h > 0 ? 'plus' : h < 0 ? 'minus' : 'null')).join(', ')}. Was ist die Matrix?`, want: kind, options: ['positiv definit', 'negativ definit', 'indefinit', 'so nicht zu entscheiden'] }], done.length);
    },
    result(v) { const { H, kind } = sym(v); return `Hauptminoren ${H.map(show).join(', ')}: ${kind}`; },
    useOf(v) { const { kind } = sym(v); return ({ 'positiv definit': 'Eine Schale: Hier liegt ein stabiles Gleichgewicht oder ein Minimum. Und die Cholesky-Zerlegung klappt.', 'negativ definit': 'Eine Kuppe: Hier liegt ein Maximum oder ein labiles Gleichgewicht.', indefinit: 'Ein Sattel: In eine Richtung geht es hinauf, in eine andere hinunter.' } as Record<string, string>)[kind] ?? 'Rechne die Eigenwerte aus. Ist einer 0 und der Rest positiv, ist die Form eine Rinne.'; },
  },
  {
    id: 'triangle-root', title: 'Die Dreieckswurzel', icon: '🔺', district: 'mx', price: 1400,
    works: 'symmetrischen, positiv definiten Matrizen, 2×2 oder 3×3',
    drawback: 'steht unterwegs unter der Wurzel nichts Positives, geht es nicht',
    faster: 'Quadrate auf der Diagonale oben links, etwa 4, 9, 16, 25, machen alles glatt.',
    skills: ['mx.cholesky'], form: '\\(A=L\\cdot L^T\\); bei 2×2 bleiben die 3. Zahlen leer',
    inputs: SYM,
    problem: (v) => (sym(v).kind !== 'positiv definit' ? 'Diese Matrix ist nicht positiv definit. Unter einer Wurzel stünde nichts Positives.' : undefined),
    next(v, done) {
      const t = triangle(v); const q = (x: number): string => par(Math.round(x * 1e4) / 1e4);
      return line([{ ask: `l₁₁ = Wurzel aus ${show(t.a)}`, want: t.l11, ...T }, { ask: `l₂₁ = ${show(t.b)} : ${s4(t.l11)}`, want: t.l21, ...T }, ...(t.small ? [] : [{ ask: `l₃₁ = ${show(t.c)} : ${s4(t.l11)}`, want: t.l31, ...T }]), { ask: `l₂₂ = Wurzel aus ${show(t.d)} − ${q(t.l21)}²`, want: t.l22, ...T, tip: 'Erst abziehen, dann Wurzel ziehen.' }, ...(t.small ? [] : [{ ask: `l₃₂ = (${show(t.e)} − ${q(t.l31)} · ${q(t.l21)}) : ${s4(t.l22)}`, want: tidy(t.l32), ...T }, { ask: `l₃₃ = Wurzel aus ${show(t.f)} − ${q(t.l31)}² − ${q(t.l32)}²`, want: t.l33, ...T }])], done.length);
    },
    result(v) { const t = triangle(v); return `L hat die Zeilen ${rowsText(t.small ? [[t.l11, 0], [t.l21, t.l22]] : [[t.l11, 0, 0], [t.l21, t.l22, 0], [t.l31, t.l32, t.l33]])}`; },
    useOf(v) { const t = triangle(v); const D = (t.small ? t.l11 * t.l22 : t.l11 * t.l22 * t.l33) ** 2; return `Ein System mit A löst du jetzt in zwei leichten Schritten: erst mit L von oben nach unten, dann mit der Transponierten von unten nach oben. Nebenbei kennst du die Determinante: die Diagonale von L malnehmen und quadrieren, das ergibt ${s4(D)}.`; },
  },
  {
    id: 'longest-stretch', title: 'Wie stark wird gestreckt?', icon: '🥚', district: 'mx', price: 1500,
    works: 'jeder 2×2-Matrix',
    drawback: 'nicht mit den Eigenwerten verwechseln, gleich sind sie nur in Sonderfällen',
    faster: 'Malgenommen ergeben beide den Betrag der Determinante. Den zweiten bekommst du also durch Teilen.',
    skills: ['mx.svd', 'mx.mat-mul'], form: '\\(\\sigma=\\sqrt{\\lambda(A^T\\cdot A)}\\)',
    inputs: cells('a', '', [[3, 0], [4, 5]]),
    problem: (v) => (two(v).m.every(null0) ? 'Die Matrix ist noch leer.' : undefined),
    next(v, done) { const t = stretch(v); return line([{ ask: `Transponierte mal A, oben links: ${prod([t.a, t.c], [t.a, t.c])}`, want: t.p, tip: 'Erste Spalte mal sich selbst.' }, { ask: `Daneben: ${prod([t.a, t.c], [t.b, t.d])}`, want: t.q, tip: 'Erste Spalte mal zweite Spalte.' }, { ask: `Unten rechts: ${prod([t.b, t.d], [t.b, t.d])}`, want: t.r }, { ask: `Spur: ${show(t.p)} + ${show(t.r)}`, want: t.gsp }, { ask: `Determinante: ${show(t.p)} · ${show(t.r)} − ${par(t.q)}²`, want: t.gD }, { ask: `Größerer Eigenwert: (${show(t.gsp)} + Wurzel aus ${show(t.gsp)}² − 4 · ${show(t.gD)}) : 2`, want: tidy(t.l1), ...T }, { ask: `Kleinerer Eigenwert: ${show(t.gsp)} − ${s4(t.l1)}`, want: t.l2, ...T }, { ask: `Größter Singulärwert: Wurzel aus ${s4(t.l1)}`, want: t.s1, ...T }, { ask: `Kleinster: Wurzel aus ${s4(t.l2)}`, want: t.s2, ...T }], done.length); },
    result(v) { const { s1, s2 } = stretch(v); return `Singulärwerte ${s4(s1)} und ${s4(s2)}`; },
    useOf(v) { const { s1, s2 } = stretch(v); return s2 < 1e-6 ? 'Der kleinste ist 0: Eine Richtung wird plattgedrückt, es gibt keine Inverse.' : `Ein Kreis mit Radius 1 wird zur Ellipse mit diesen Halbachsen. Die Konditionszahl ist ${s4(s1 / s2)}: So stark kann ein Messfehler beim Zurückrechnen höchstens wachsen, verglichen mit der Messung selbst.`; },
  },
];
