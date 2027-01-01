/** Gleichungssysteme als Matrix, Rang, Inverse, Unabhängigkeit, Basis. */
import { apply, det, inverse, isEchelon, mix, mul, rank, rref, sameMatrix, trace, transpose } from '@core/math/matrix';
import type { Rng } from '@core/learning/types';
import { mxBug as B, mxGen, mxSkill } from '../ids';
import { ALL, ask, askMat, augmented, choose, col, d, de, dp, equations, lhs, M, m, mat, MM, nz, option, q, shuffle, type Spec, tuple, unimodular, until, V, VALUES, vec } from './common';

const S = (s: string) => [mxSkill(s)];
const column = (v: readonly number[]) => v.map((x) => [x]);
/** [A | b] mit Lösung x */
const withRhs = (A: readonly (readonly number[])[], x: readonly number[]) => A.map((r, i) => [...r, apply(A, x)[i]!]);
/** Quadratische Matrix mit genau einer Lösung und kleinen Zahlen, noch nicht in Stufenform. */
const regular = (rng: Rng, n: number, lo = -3, hi = 4) => until(() => { const a = mat(rng, n, n, lo, hi); const k = Math.abs(det(a)); return k > 0 && k <= 12 && !isEchelon(a) && a.every((r) => r.filter((x) => x).length > 1) ? a : null; });
/** Zeile als Mischung der anderen: Rang n−1 */
const flat = (rng: Rng, n: number): number[][] => until(() => { const a = mat(rng, n, n, -3, 4); const [p, s] = [nz(rng, -2, 2), n === 2 ? 0 : nz(rng, -2, 2)]; a[n - 1] = a[0]!.map((x, j) => (n === 2 ? (p === 1 ? 2 : p) * x : p * x + s * a[1]![j]!)); return rank(a) === n - 1 && a.every((r) => r.some((x) => x)) && a.flat().every((x) => Math.abs(x) <= 9) ? a : null; });
const NAMES = ['x', 'y', 'z'];

const toMatrix: Spec = {
  id: mxGen('to-matrix'), title: 'System als Matrix schreiben', skills: S('system'), difficulties: [1, 2], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const n = l + 1; const A = until(() => { const a = mat(rng, n, n + 1, -6, 9); return a.every((r) => r.slice(0, n).filter((x) => x).length >= 2) && a.flat().includes(0) === (l === 2) ? a : null; });
    // eine Gleichung unsortiert aufschreiben
    const k = rng.int(0, n - 1); const r = A[k]!; const ord = [...Array(n).keys()].reverse(); const mess = `${lhs(ord.map((i) => r[i]!), ord.map((i) => NAMES[i]!))}=${d(r[n]!)}`;
    return askMat({ instruction: `Schreib das Gleichungssystem ${A.map((x, i) => m(i === k ? mess : `${lhs(x.slice(0, n))}=${d(x[n]!)}`)).join(', ')} als Matrix mit Strich. Die Spalten stehen für ${NAMES.slice(0, n).join(', ')}, hinter dem Strich kommt die rechte Seite.`, value: A, wrong: [[A.map((x, i) => (i === k ? [...x.slice(0, n).reverse(), x[n]!] : x)), 'In dieser Gleichung stehen die Unbekannten in anderer Reihenfolge. Sortier sie zuerst.']], bar: n, hints: ['Jede Gleichung wird eine Zeile. Fehlt eine Unbekannte, kommt dort eine 0 hin.', `Die ${k + 1}. Gleichung sortiert: ${m(`${lhs(r.slice(0, n))}=${d(r[n]!)}`)}.`], solution: `Zeile für Zeile die Vorzahlen: ${A.map((x) => tuple(x)).join(', ')}.` });
  },
};
const rowStep: Spec = {
  id: mxGen('row-step'), title: 'Eine Zeile umformen', skills: S('system'), difficulties: [1, 2, 3], provokes: [B('rhs-forgotten')], ...VALUES,
  makeCore(rng, l) {
    const n = l === 1 ? 2 : 3; const [A, a, b] = until(() => { const t = mat(rng, 2, n + 1, -4, 6); const [x, y] = [t[0]![0]!, t[1]![0]!]; if (!x || !y || !t[0]![n]) return null; if (l < 3 && (y % x || Math.abs(x) > 3)) return null; if (l === 3 && (y % x === 0 || x < 2)) return null; const g = l < 3 ? [1, y / x] : [x, y]; return [t, g[0]!, g[1]!] as const; });
    const row = A[1]!.map((x, j) => a * x - b * A[0]![j]!); if (row[n] === A[1]![n]) return this.makeCore(rng, l, 'scratchpad'); const name = `${a === 1 ? '' : `${a}\\cdot `}\\text{II}${b < 0 ? '+' : '-'}${Math.abs(b) === 1 ? '' : `${Math.abs(b)}\\cdot `}\\text{I}`;
    const skip = [...row.slice(0, n), A[1]![n]!];
    return askMat({ instruction: `In ${MM(A)} steht hinten jeweils die rechte Seite der Gleichung. Unten links soll eine 0 entstehen, mit ${m(name)}. Wie heißt die neue zweite Zeile?`, value: [row], wrong: [[[skip], 'Die rechte Seite gehört zur Gleichung. Rechne dort genauso.', 'rhs-forgotten'], [[A[1]!.map((x, j) => a * x + b * A[0]![j]!)], 'Hier wurde addiert statt abgezogen.']], bar: n, hints: ['Jede Zahl der neuen Zeile rechnest du auf dieselbe Art aus, auch die letzte.', `Zweite Zahl: ${m(`${a === 1 ? '' : `${a}\\cdot `}${dp(A[1]![1]!)}${b < 0 ? '+' : '-'}${Math.abs(b) === 1 ? '' : `${Math.abs(b)}\\cdot `}${dp(A[0]![1]!)}`)}.`], solution: `${tuple(row)}. Die erste Zeile bleibt stehen.` });
  },
};
const gauss: Spec = {
  id: mxGen('gauss'), title: 'Mit Gauß lösen', skills: S('system'), difficulties: [2, 3, 4, 5], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const n = l === 2 ? 2 : 3; const x = vec(rng, n, l === 5 ? -5 : -3, 5);
    const A = until(() => { const a = l === 3 ? until(() => { const t = regular(rng, 3); return t[2]![0] === 0 || t[1]![0] === 0 ? t : null; }) : regular(rng, n, l === 5 ? -4 : -3, l === 5 ? 6 : 4); return l < 5 && a[0]![0] === 0 ? null : a; });
    const W = withRhs(A, x);
    return ask({ instruction: l === 4 ? `Drei Maschinen liefern zusammen drei Messwerte. Für ihre Leistungen x, y und z gilt ${equations(W)}. Wie groß sind sie?` : `Lös das Gleichungssystem ${equations(W)}.`, find: x.map((v, i) => ({ name: NAMES[i]!, value: v, wrong: x.filter((w) => w !== v).slice(0, 1).map((w) => [w, 'Diese Zahl gehört zu einer anderen Unbekannten.'] as const) })), work: augmented(W), hints: ['Bring die Matrix auf dem Gauß-Blatt in Zeilenstufenform: unter der Diagonale lauter Nullen. Dann von unten nach oben auflösen.', `${n === 2 ? 'Die' : 'Zum Vergleich: Die'} letzte Unbekannte ist ${m(`${NAMES[n - 1]}=${d(x[n - 1]!)}`)}.`], solution: `${x.map((v, i) => m(`${NAMES[i]}=${d(v)}`)).join(', ')}. Probe in der ersten Gleichung: ${m(`${A[0]!.map((k, i) => `${dp(k)}\\cdot ${dp(x[i]!)}`).join('+')}=${d(W[0]![n]!)}`)}.` });
  },
};

const HOW = ['genau eine Lösung', 'keine Lösung', 'unendlich viele Lösungen'] as const;
const solutions: Spec = {
  id: mxGen('solutions'), title: 'Wie viele Lösungen?', skills: S('rank'), difficulties: [1, 2, 3], provokes: [B('zero-row')], ...VALUES,
  makeCore(rng, l) {
    const kind = rng.int(0, 2); const n = l === 1 ? 2 : 3; const [p, r, s] = [nz(rng, -3, 4), nz(rng, -3, 4), nz(rng, -4, 5)]; const e = nz(rng, -6, 6); const free = () => rng.int(-4, 5);
    const last = kind === 0 ? [...Array(n - 1).fill(0), s, free()] as number[] : [...Array(n).fill(0), kind === 1 ? e : 0] as number[];
    const top = n === 2 ? [[p, free(), free()]] : [[p, free(), free(), free()], [0, r, free(), free()]];
    const W = [...top, last]; const end = kind === 0 ? m(`${d(s)}${NAMES[n - 1]}=${d(last[n]!)}`) : m(`0=${d(last[n]!)}`);
    const shown = l === 3 ? (() => { const w = W.map((x) => [...x]); const f = nz(rng, -2, 2); w[2] = w[2]!.map((x, j) => x + f * w[1]![j]!); return w; })() : W;
    return choose({ instruction: `${l === 3 ? 'Ein Gleichungssystem steht fast in Zeilenstufenform da. Ein Schritt fehlt noch' : 'Nach dem Umformen bleibt dieses Gleichungssystem'}: ${MM(shown)}. Die letzte Spalte ist die rechte Seite. Wie viele Lösungen gibt es?`, options: shuffle(rng, HOW.map((t, i) => option(t[0]!.toUpperCase() + t.slice(1), i === kind, i === kind ? 'Richtig.' : kind === 2 && i === 1 ? '0 = 0 stimmt immer. Es ist nur eine Gleichung weniger.' : kind === 1 && i === 2 ? `Die letzte Zeile sagt ${end}. Das stimmt nie.` : `Schau auf die letzte Zeile: ${end}.`, (kind === 2 && i === 1) || (kind === 1 && i === 2) || (kind === 0 && i === 1) ? 'zero-row' : undefined))), explanation: `${l === 3 ? 'Nach dem letzten Schritt' : 'Die letzte Zeile'} heißt ${l === 3 ? 'die letzte Zeile ' : ''}${end}. ${['Daraus bekommst du die letzte Unbekannte, und von unten nach oben alle anderen.', 'Das ist ein Widerspruch, also gibt es keine Lösung.', `Das stimmt immer. Es bleiben ${n - 1} ${n === 2 ? 'Gleichung' : 'Gleichungen'} für ${n} Unbekannte, eine ist frei wählbar.`][kind]}` });
  },
};
const rankGen: Spec = {
  id: mxGen('rank'), title: 'Rang bestimmen', skills: S('rank'), difficulties: [2, 3, 4], provokes: [B('rank-rows')], ...VALUES,
  makeCore(rng, l) {
    const A = l === 2 ? until(() => { const a = rng.chance(0.75) ? flat(rng, 2) : mat(rng, 2, 2); return a.every((r) => r.some((x) => x)) ? a : null; }) : until(() => { const r = rng.chance(0.25) ? 3 : rng.chance(0.7) ? 2 : 1; const a = r === 3 ? mat(rng, 3, l === 4 ? 4 : 3, -3, 4) : mul(mat(rng, 3, r, -2, 3), mat(rng, r, l === 4 ? 4 : 3, -2, 3)); return rank(a) === r && a.every((x) => x.some((y) => y)) && a.flat().every((x) => Math.abs(x) <= 9) ? a : null; });
    const r = rank(A); const n = A.length;
    return ask({ instruction: `Welchen Rang hat die Matrix ${m(`A=${M(A)}`)}?`, find: [{ name: '\\operatorname{rg}(A)', value: r, wrong: [[r === n ? n - 1 : n, r === n ? 'Form zu Ende um. Hier wird keine Zeile ganz zu null.' : 'So viele Zeilen stehen da. Gezählt werden nur die, die nach dem Umformen übrig bleiben.', B('rank-rows')]] }], work: { matrix: A, goal: 'echelon' }, hints: ['Zeilenstufenform herstellen und die Zeilen zählen, in denen noch etwas steht.', r === n ? 'Keine Zeile fällt weg.' : `${n - r === 1 ? 'Eine Zeile wird' : 'Zwei Zeilen werden'} ganz zu null.`], solution: `${r === 1 ? 'Es bleibt eine Zeile' : `Es bleiben ${r} Zeilen`} übrig, der Rang ist ${r}.${r < n ? ' Was verschwunden ist, war nur eine Mischung der anderen.' : ''}` });
  },
};
const param: Spec = {
  id: mxGen('solvable'), title: 'Für welches a lösbar?', skills: S('rank'), difficulties: [3, 4, 5], provokes: [B('zero-row')], ...VALUES,
  makeCore(rng, l) {
    if (l === 5) {
      // dritte Zeile = Mischung, Koeffizient a und rechte Seite b
      const [A, p, s] = until(() => { const t = [mat(rng, 2, 4, -3, 4), nz(rng, -2, 2), nz(rng, -2, 2)] as const; const a = t[0].map((r) => r.slice(0, 2)); return det(a) && t[0].every((r) => r[2] && r[3]) ? t : null; });
      const how = `${p === 1 ? '' : p === -1 ? '-' : `${p}\\cdot`}\\text{I}${s < 0 ? '-' : '+'}${Math.abs(s) === 1 ? '' : `${Math.abs(s)}\\cdot`}\\text{II}`;
      const mixRow = A[0]!.map((x, j) => p * x + s * A[1]![j]!); const [a, b] = [mixRow[2]!, mixRow[3]!]; const eq = [...A.map((r) => m(`${lhs(r.slice(0, 3))}=${d(r[3]!)}`)), m(`${lhs(mixRow.slice(0, 2)) === '0' ? '' : lhs(mixRow.slice(0, 2)) + '+'}a\\cdot z=b`)].join(', ');
      return ask({ instruction: `Das System ${eq} soll unendlich viele Lösungen haben. Welche Zahlen müssen a und b sein?`, find: [{ name: 'a', value: a, wrong: [[a + 1, 'Mit dieser Zahl gibt es genau eine Lösung. Links muss eine Nullzeile entstehen.']] }, { name: 'b', value: b, wrong: [[b === 0 ? 1 : 0, 'Nicht b selbst muss 0 sein, sondern die rechte Seite nach dem Umformen. Sonst bleibt ein Widerspruch.', B('zero-row')]] }], hints: ['Form um, bis in der dritten Gleichung x und y verschwunden sind. Dann muss 0 = 0 dastehen.', `Die dritte Gleichung ist links ${m(how)}.`], solution: `Die dritte Zeile muss genau die Mischung ${m(how)} sein: ${m(`a=${d(a)}`)}, ${m(`b=${d(b)}`)}. Bei gleichem a und anderem b gäbe es keine Lösung.` });
    }
    const [p, r, f, e, g] = until(() => { const t = [nz(rng, -4, 5), nz(rng, -4, 5), nz(rng, -4, 4), nz(rng, -6, 7), rng.int(-8, 9)] as const; return Math.abs(t[2]) > 1 && t[4] !== t[2] * t[3] ? t : null; }); const a = f * r;
    if (l === 3) return ask({ instruction: `Für welches a hat ${m(`${lhs([p, r])}=${e}`)}, ${m(`${lhs([f * p])}+a\\cdot y=${g}`)} keine Lösung?`, find: [{ name: 'a', value: a, wrong: [[0, 'a gleich 0 ist hier nichts Besonderes. Links müssen beide Seiten zusammen verschwinden.', B('zero-row')], [-a, 'Ein Vorzeichen stimmt nicht.']] }], hints: ['Keine Lösung heißt: Links fällt alles weg, rechts bleibt etwas übrig.', `Rechne ${m(`\\text{II}${f < 0 ? '+' : '-'}${Math.abs(f)}\\cdot\\text{I}`)}. Was steht dann vor y?`], solution: `Übrig bleibt ${m(`(a${-f * r < 0 ? '' : '+'}${d(-f * r)})\\cdot y=${d(g - f * e)}`)}. Bei ${m(`a=${d(a)}`)} steht links 0, rechts nicht. Das ist ein Widerspruch.` });
    // a auf der Diagonale: det = a² − k²
    const k = rng.int(2, 7); const c = rng.pick([1, -1]); const [u, w] = rng.chance(0.5) ? [k, k] : [1, k * k];
    return ask({ instruction: `Das System ${m(`a\\cdot x+${u === 1 ? '' : u}y=${rng.int(1, 9)}`)}, ${m(`${w}x+a\\cdot y=${rng.int(1, 9)}`)} hat für fast jedes a genau eine Lösung. Für welche zwei Zahlen a stimmt das nicht? Die kleinere zuerst.`, find: [{ name: 'a_1', value: -k, wrong: [[0, 'Setz ein: Mit a gleich 0 ist das System gut lösbar.', B('zero-row')], [k * c * c, 'Das ist die größere der beiden.']] }, { name: 'a_2', value: k, wrong: [[k * k, 'Das ist a². Zieh noch die Wurzel.']] }], hints: ['Genau eine Lösung gibt es, solange die Determinante nicht 0 ist.', m(`a\\cdot a-${u}\\cdot ${w}=0`)], solution: `${m(`a^2=${k * k}`)}, also ${m(`a=-${k}`)} oder ${m(`a=${k}`)}. Dort sind die beiden Geraden parallel oder gleich.` });
  },
};

const inv2: Spec = {
  id: mxGen('inverse2'), title: 'Inverse einer 2×2-Matrix', skills: S('inverse2'), difficulties: ALL, provokes: [B('inverse-no-det')], ...VALUES,
  makeCore(rng, l) {
    const swapOnly = (a: readonly (readonly number[])[]) => [[a[1]![1]!, -a[0]![1]!], [-a[1]![0]!, a[0]![0]!]];
    const big = (lo: number, hi: number) => until(() => { const a = mat(rng, 2, 2, lo, hi); const k = det(a); return Math.abs(k) > 1 && Math.abs(k) < 12 && a.flat().filter((x) => x === 0).length < 2 ? a : null; });
    if (l === 1) { const A = big(-4, 6); const k = det(A); return ask({ instruction: `Bevor du ${m(`A=${M(A)}`)} umkehrst: Wie groß sind Spur und Determinante? Und durch welche Zahl musst du am Ende teilen?`, find: [{ name: '\\operatorname{sp}(A)', value: trace(A), wrong: [[A[0]![1]! + A[1]![0]!, 'Die Spur läuft von links oben nach rechts unten.']] }, { name: '\\det A', value: k, wrong: [[A[0]![0]! * A[1]![1]! + A[0]![1]! * A[1]![0]!, 'Die zweite Diagonale wird abgezogen.', B('det-plus')]] }, { name: '\\text{teilen durch}', value: k, wrong: [[1, 'Nur bei Determinante 1 kannst du dir das Teilen sparen.', B('inverse-no-det')], [trace(A), 'Geteilt wird durch die Determinante, nicht durch die Spur.']] }], hints: ['Spur: Diagonale addieren. Determinante: Diagonale malnehmen, Gegendiagonale abziehen.', m(`${dp(A[0]![0]!)}\\cdot ${dp(A[1]![1]!)}-${dp(A[0]![1]!)}\\cdot ${dp(A[1]![0]!)}`)], solution: `Spur ${de(trace(A))}, Determinante ${de(k)}. Durch die Determinante wird geteilt. Wäre sie 0, gäbe es keine Inverse.` }); }
    if (l <= 3) {
      const A = l === 2 ? until(() => { const a = unimodular(rng, 2); return det(a) === -1 || rng.chance(0.4) ? (det(a) === 1 ? a.map((r, i) => (i ? r.map((x) => -x) : r)) : a) : null; }) : big(-5, 6); const I = inverse(A)!; const k = det(A);
      return askMat({ instruction: `Bestimme die Inverse von ${m(`A=${M(A)}`)}.${l === 3 ? ' Schreib Brüche.' : ''}`, value: I, wrong: [[swapOnly(A), `Gut getauscht. Jetzt noch jeden Eintrag durch die Determinante ${de(k)} teilen.`, 'inverse-no-det'], [A.map((r) => r.map((x) => (x ? 1 / x : 0))), 'Der Kehrwert jedes Eintrags ist nicht die Inverse. Mach die Probe A mal Inverse.', 'inverse-entries']], hints: ['Diagonale tauschen, bei den anderen beiden das Vorzeichen drehen, alles durch die Determinante.', m(`\\frac{1}{${k}}\\cdot ${M(swapOnly(A))}`)], solution: `${m(`A^{-1}=${M(I)}`)}. Probe: A mal Inverse ergibt ${MM([[1, 0], [0, 1]])}.` });
    }
    if (l === 4) { const [A, k] = until(() => { const t = mat(rng, 2, 2, -6, 8); const [a, b, c] = [t[0]![0]!, t[0]![1]!, t[1]![0]!]; return a && b && c && (b * c) % a === 0 && Math.abs((b * c) / a) < 20 ? [t, (b * c) / a] as const : null; }); return ask({ instruction: `Für welches k hat ${MM([A[0]!, [A[1]![0]!, 'k']])} keine Inverse?`, find: [{ name: 'k', value: k, wrong: [[-k || 1, 'Ein Vorzeichen stimmt nicht.'], [0, 'Auch mit einer 0 in der Ecke kann es eine Inverse geben. Entscheidend ist die Determinante.', B('inverse-no-det')], ...(k === 0 ? [[1, 'Entscheidend ist, dass du durch die Determinante teilen musst. Wann geht das nicht?', B('inverse-no-det')] as const] : [])] }], hints: ['Durch die Determinante wird geteilt. Sie darf nicht 0 sein.', m(`${dp(A[0]![0]!)}\\cdot k-${dp(A[0]![1]!)}\\cdot ${dp(A[1]![0]!)}=0`)], solution: `${m(`k=\\frac{${d(A[0]![1]! * A[1]![0]!)}}{${d(A[0]![0]!)}}=${d(k)}`)}. Dann ist die zweite Zeile ein Vielfaches der ersten.` }); }
    const A = big(-4, 5); const x = vec(rng, 2, -4, 5); const b = apply(A, x); const k = det(A);
    return askMat({ instruction: `Eine Messbrücke macht aus dem Eingang ${m('\\vec{x}')} die Anzeige ${m(`\\vec{b}=${M(A)}\\cdot\\vec{x}`)}. Angezeigt wird ${V(b)}. Wie war der Eingang? Rechne mit der Inversen.`, head: '\\vec{x}', value: column(x), wrong: [[column(x.map((v) => v * k)), `Teil noch durch die Determinante ${de(k)}.`, 'inverse-no-det'], [column(apply(A, b)), 'Hier wurde noch einmal mit A malgenommen statt mit der Inversen.']], hints: [`Es ist ${m('\\vec{x}=A^{-1}\\cdot\\vec{b}')}.`, m(`A^{-1}=\\frac{1}{${k}}\\cdot ${M(swapOnly(A))}`)], solution: `${m(`\\vec{x}=\\frac{1}{${k}}\\cdot ${M(swapOnly(A))}\\cdot ${col(b)}=${col(x)}`)}. Lohnt sich, wenn du viele Anzeigen zurückrechnen musst.` });
  },
};
const jordan: Spec = {
  id: mxGen('gauss-jordan'), title: 'Inverse mit Gauß-Jordan', skills: S('inverse3'), difficulties: [3, 4, 5], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const A = until(() => { const a = l === 3 ? [[1, rng.int(-3, 3), rng.int(-3, 3)], [0, 1, rng.int(-3, 3)], [0, 0, 1]] : unimodular(rng, 3, l === 4 ? 4 : 7); return isEchelon(a) === (l === 3) && a.flat().filter((x) => x).length >= 5 && !sameMatrix(a, inverse(a)!) && inverse(a)!.flat().every((x) => Math.abs(x) <= 12) ? a : null; });
    const I = inverse(A)!; const W = A.map((r, i) => [...r, ...[0, 1, 2].map((j) => (i === j ? 1 : 0))]);
    return askMat({ instruction: `Bestimme die Inverse von ${m(`A=${M(A)}`)}. Auf dem Gauß-Blatt steht links A und rechts die Einheitsmatrix. Form um, bis links die Einheitsmatrix steht.`, value: I, wrong: [[transpose(I), 'Zeilen und Spalten sind vertauscht.']], work: augmented(W, 'reduced', 3), hints: ['Erst Nullen unter der Diagonale, dann Einsen auf ihr, dann Nullen darüber. Rechts alles mitrechnen.', `Erste Zeile der Inversen: ${tuple(I[0]!)}.`], solution: `${m(`A^{-1}=${M(I)}`)}. Was A zur Einheitsmatrix macht, macht aus der Einheitsmatrix die Inverse.` });
  },
};
const invUse: Spec = {
  id: mxGen('inverse-check'), title: 'Inverse prüfen und benutzen', skills: S('inverse3'), difficulties: [2, 3, 4], provokes: [B('inverse-order')], ...VALUES,
  makeCore(rng, l) {
    const [A, C] = until(() => { const t = [unimodular(rng, 2), unimodular(rng, 2)] as const; return sameMatrix(mul(...t), mul(t[1], t[0])) ? null : t; }); const [a, c] = [inverse(A)!, inverse(C)!];
    if (l === 2) return choose({ instruction: 'Eine Maschine rechnet erst mit A, dann mit B, zusammen also mit ' + m('B\\cdot A') + `. Hier ist ${m(`A^{-1}=${M(a)}`)} und ${m(`B^{-1}=${M(c)}`)}. Womit machst du beides rückgängig?`, options: shuffle(rng, [option(m(`A^{-1}\\cdot B^{-1}=${M(mul(a, c))}`), true, 'Richtig. Das Letzte zuerst rückgängig machen: erst B, dann A.'), option(m(`B^{-1}\\cdot A^{-1}=${M(mul(c, a))}`), false, 'So würdest du zuerst A rückgängig machen. Zuletzt war aber B dran.', 'inverse-order'), option(m(`A^{-1}+B^{-1}=${M(mix(1, a, 1, c))}`), false, 'Hintereinander ausführen heißt malnehmen, nicht addieren.')]), explanation: `${m('(B\\cdot A)^{-1}=A^{-1}\\cdot B^{-1}')}. Wie bei Socken und Schuhen: Das Letzte kommt zuerst wieder weg.` });
    const R = mul(a, c); const pre = l === 3 ? '' : 'Rechne beide Inversen selbst aus. ';
    return askMat({ instruction: l === 3 ? `Es ist ${m(`A^{-1}=${M(a)}`)} und ${m(`B^{-1}=${M(c)}`)}. Wie heißt ${m('(B\\cdot A)^{-1}')}?` : `Ein Roboter dreht erst mit ${m(`A=${M(A)}`)}, dann mit ${m(`B=${M(C)}`)}. Mit welcher Matrix kommt er in einem Schritt zurück? ${pre}`.trim(), value: R, wrong: [[mul(c, a), 'Die Reihenfolge ist falsch herum. Das Letzte muss zuerst rückgängig gemacht werden.', 'inverse-order'], ...(l === 4 ? [[mul(C, A), 'Das ist der Hinweg. Gesucht ist die Inverse davon.'] as const] : [])], hints: ['Rückwärts heißt auch: umgekehrte Reihenfolge.', m(`A^{-1}\\cdot B^{-1}=${M(a)}\\cdot ${M(c)}`)], solution: `${m(`${M(a)}\\cdot ${M(c)}=${M(R)}`)}.` });
  },
};

const combo: Spec = {
  id: mxGen('combination'), title: 'Ist das eine Mischung?', skills: S('independent'), difficulties: [1, 2, 3], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const n = l === 3 ? 3 : 2; const [u, v] = until(() => { const t = [vec(rng, n, -3, 4), vec(rng, n, -3, 4)] as const; return rank([...t]) === 2 && t[0].every((x, i) => x || t[1][i]) ? t : null; }); const [r, s] = until(() => { const t = [nz(rng, -3, l === 1 ? 4 : 5), nz(rng, -4, 4)] as const; return t[0] === t[1] || (l === 1 && t[0] < 0) ? null : t; }); const c = u.map((x, i) => r * x + s * v[i]!);
    const W = c.map((x, i) => [u[i]!, v[i]!, x]);
    return ask({ instruction: `${l === 1 ? 'Ein Greifer kennt nur zwei Bewegungen.' : ''} Wie oft brauchst du ${m(`\\vec{u}=${col(u)}`)} und wie oft ${m(`\\vec{v}=${col(v)}`)}, damit ${V(c)} herauskommt?`.trim(), find: [{ name: 'r', value: r, wrong: [[s, 'r gehört zu u, s zu v.']] }, { name: 's', value: s, wrong: [[r, 'r gehört zu u, s zu v.']] }], work: augmented(W), hints: ['Jede Zeile ist eine Gleichung für r und s. Die Vektoren werden die Spalten der Matrix.', m(`r\\cdot ${col(u)}+s\\cdot ${col(v)}=${col(c)}`)], solution: `${m(`${d(r)}\\cdot ${col(u)}${s < 0 ? '' : '+'}${d(s)}\\cdot ${col(v)}=${col(c)}`)}.` });
  },
};
const dependent: Spec = {
  id: mxGen('independent'), title: 'Linear unabhängig?', skills: S('independent'), difficulties: [2, 3, 4], provokes: [B('pairwise')], ...VALUES,
  makeCore(rng, l) {
    const dep = rng.chance(0.55); const hi = l === 2 ? 3 : l === 3 ? 4 : 6; const pairOk = (t: readonly (readonly number[])[]) => [[0, 1], [0, 2], [1, 2]].every(([i, j]) => rank([t[i!]!, t[j!]!]) === 2);
    const vs = until(() => { const [a, b] = [vec(rng, 3, -hi, hi), vec(rng, 3, -hi, hi)]; const [p, s] = [nz(rng, -2, 2), nz(rng, -2, 2)]; const c = dep ? a.map((x, i) => p * x + s * b[i]!) : vec(rng, 3, -hi, hi); const t = [a, b, c]; return pairOk(t) && rank(t) === (dep ? 2 : 3) && c.every((x) => Math.abs(x) < 15) ? t : null; });
    const k = det(vs); const rel = dep ? rref(transpose(vs)).rows : null;
    return choose({ instruction: `Drei Streben zeigen in die Richtungen ${vs.map((v) => V(v)).join(', ')}. Sind sie linear unabhängig?`, options: shuffle(rng, [
      option('Ja, jede bringt eine neue Richtung', !dep, dep ? 'Keine zwei sind parallel, das stimmt. Trotzdem ist die dritte eine Mischung der ersten beiden. Rechne die Determinante aus.' : `Richtig. Die Determinante ist ${de(k)}, also nicht 0.`, dep ? 'pairwise' : undefined),
      option('Nein, eine ist eine Mischung der anderen', dep, dep ? 'Richtig. Die Determinante ist 0.' : `Die Determinante ist ${de(k)}. Nur bei 0 wäre das so.`),
      option('Ja, weil keine zwei Vielfache voneinander sind', false, dep ? 'Das reicht bei drei Vektoren nicht. Sie können trotzdem alle in einer Ebene liegen.' : 'Unabhängig stimmt, aber die Begründung trägt nicht: Drei Vektoren können paarweise verschieden sein und trotzdem in einer Ebene liegen.', 'pairwise'),
    ]), explanation: dep ? `Determinante 0. Die dritte ist ${m(`${q(rel![0]![2]!)}`)}-mal die erste und ${m(`${q(rel![1]![2]!)}`)}-mal die zweite zusammen.` : `Determinante ${de(k)}, also unabhängig. Sie spannen den ganzen Raum auf.` });
  },
};
const depK: Spec = {
  id: mxGen('dependent-k'), title: 'Wann wird es abhängig?', skills: S('independent'), difficulties: [3, 4, 5], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const n = l === 3 ? 2 : 3; const [vs, i] = until(() => { const t = l === 3 ? (() => { const a = vec(rng, 2, -5, 6); const f = rng.pick([2, 3, -1, -2, -3]); return [a, a.map((x) => f * x)]; })() : flat(rng, 3); const j = rng.int(0, n - 1); const minor = det(t.filter((_, x) => x !== n - 1).map((r) => r.filter((_, x) => x !== j))); return minor && t.every((r) => r.filter((x) => x).length >= (n === 2 ? 2 : 1)) ? [t, j] as const : null; }); const k = vs[n - 1]![i]!;
    if (l === 5) { const plus = nz(rng, -3, 3); return ask({ instruction: `Die Vektoren ${vs.map((v, x) => V(x === n - 1 ? v.map((y, z) => (z === i ? `k${-plus < 0 ? '' : '+'}${-plus}` : y)) : v)).join(', ')} sollen linear abhängig sein. Welche Zahl ist k?`, find: [{ name: 'k', value: k + plus, wrong: [[k, 'So groß muss der ganze Eintrag sein. Lös noch nach k auf.']] }], hints: ['Abhängig heißt: Determinante gleich 0.', `Der Eintrag mit k muss ${de(k)} sein.`], solution: `${m(`k${-plus < 0 ? '' : '+'}${-plus}=${d(k)}`)}, also ${m(`k=${d(k + plus)}`)}.` }); }
    return ask({ instruction: `Für welches k liegen ${vs.map((v, x) => V(x === n - 1 ? v.map((y, z) => (z === i ? 'k' : y)) : v)).join(', ').replace(/, ([^,]*)$/, ' und $1')} ${n === 2 ? 'auf einer Geraden' : 'in einer Ebene'}, sind also linear abhängig?`, find: [{ name: 'k', value: k, wrong: [[-k || 1, 'Ein Vorzeichen stimmt nicht.']] }], hints: [n === 2 ? 'Der zweite muss ein Vielfaches des ersten sein.' : 'Schreib die drei Vektoren in eine Matrix. Ihre Determinante muss 0 sein.', n === 2 ? `Das Vielfache ist ${de(vs[1]![1 - i]! / vs[0]![1 - i]!)}.` : 'Nur ein Teil der Determinante enthält k. Das ergibt eine Gleichung mit einer Unbekannten.'], solution: `${m(`k=${d(k)}`)}. Für jedes andere k ${n === 2 ? 'zeigen sie in verschiedene Richtungen' : 'spannen sie den ganzen Raum auf'}.` });
  },
};
const SPAN = ['nur der Nullpunkt', 'eine Gerade', 'eine Ebene', 'der ganze Raum'];
const span: Spec = {
  id: mxGen('span'), title: 'Was spannen die Vektoren auf?', skills: S('basis'), difficulties: [1, 2, 3], provokes: [B('dimension-count')], ...VALUES,
  makeCore(rng, l) {
    const n = l === 1 ? 2 : l === 2 ? 3 : 4; const r = rng.int(1, Math.min(3, n)); const vs = until(() => { const t = mul(mat(rng, n, r, -2, 3), mat(rng, r, 3, -2, 3)); return rank(t) === r && t.every((v) => v.some((x) => x)) && t.flat().every((x) => Math.abs(x) < 10) && new Set(t.map(String)).size === n ? t : null; });
    const tell = (k: number) => (k === r ? 'Richtig.' : k > r ? 'So viele wirklich neue Richtungen sind nicht dabei. Einige sind Mischungen der anderen.' : 'Es sind mehr unabhängige Richtungen dabei.');
    const lure = r < Math.min(3, n) ? Math.min(3, n) : r - 1 || 1;
    return choose({ instruction: `Ein Roboterarm kann sich in die Richtungen ${vs.map((v) => tuple(v)).join(', ')} bewegen, beliebig weit und kombiniert. Welche Punkte erreicht er vom Nullpunkt aus?`, options: shuffle(rng, [1, 2, 3].map((k) => option(SPAN[k]![0]!.toUpperCase() + SPAN[k]!.slice(1), k === r, tell(k), k !== r && (k === lure || (lure === r && k === 2)) ? 'dimension-count' : undefined))), explanation: `Der Rang ist ${r}. Von ${n} Richtungen ${r === 1 ? 'zählt nur eine' : `zählen ${r}`}, also ist es ${SPAN[r]}. Die Dimension ist ${r}.` });
  },
};
const dim: Spec = {
  id: mxGen('dimension'), title: 'Dimension der linearen Hülle', skills: S('basis'), difficulties: [2, 3, 4], provokes: [B('dimension-count')], ...VALUES,
  makeCore(rng, l) {
    const c = l === 4 ? 4 : 3; const r = l === 2 ? rng.int(1, 2) : rng.int(1, 3); const n = 3; const vs = until(() => { const [lo, hi] = l === 3 ? [-4, 3] : [-2, 3]; const t = mul(mat(rng, n, r, lo, hi), mat(rng, r, c, -2, 3)); return rank(t) === r && t.every((v) => v.some((x) => x)) && t.flat().every((x) => Math.abs(x) < 13) ? t : null; });
    return ask({ instruction: `Welche Dimension hat die lineare Hülle von ${vs.map((v) => V(v)).join(', ')}? Und wie viele der drei Vektoren könntest du weglassen, ohne dass sie kleiner wird?`, find: [{ name: '\\dim', value: r, wrong: [[r === 3 ? 2 : 3, r === 3 ? 'Hier bringt jeder Vektor etwas Neues.' : 'Drei Vektoren heißt nicht Dimension 3. Zähl nur die, die nach dem Umformen übrig bleiben.', B('dimension-count')]] }, { name: '\\text{überflüssig}', value: n - r, wrong: [[r, 'Das sind die, die du behalten musst.']] }], work: { matrix: vs, goal: 'echelon' }, hints: ['Schreib die Vektoren als Zeilen und bring sie in Zeilenstufenform. Der Rang ist die Dimension.', `Es ${r === 1 ? 'bleibt eine Zeile' : `bleiben ${r} Zeilen`} übrig.`], solution: `Rang ${r}, also Dimension ${r}. ${n - r === 0 ? 'Die drei bilden eine Basis ihrer Hülle, keiner ist überflüssig.' : `${n - r === 1 ? 'Ein Vektor ist' : 'Zwei Vektoren sind'} überflüssig.`}` });
  },
};
const coords: Spec = {
  id: mxGen('coordinates'), title: 'Koordinaten in einer neuen Basis', skills: S('basis'), difficulties: [3, 4, 5], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const n = l === 5 ? 3 : 2; const P = until(() => { const a = l === 5 ? unimodular(rng, 3) : mat(rng, 2, 2, -3, 4); return det(a) && a.flat().filter((x) => !x).length < n ? a : null; }); const y = until(() => { const v = vec(rng, n, -4, 5); return v.every((x) => x) ? v : null; }); const x = apply(P, y); const bs = transpose(P);
    if (l === 4) return askMat({ instruction: `Ein schräges Raster hat die Grundrichtungen ${m(`\\vec{b}_1=${col(bs[0]!)}`)} und ${m(`\\vec{b}_2=${col(bs[1]!)}`)}. Ein Punkt hat dort die Koordinaten ${tuple(y)}. Wo liegt er im gewöhnlichen Koordinatensystem?`, head: '\\vec{x}', value: column(x), wrong: [[column(apply(transpose(P), y)), 'Die Grundrichtungen sind die Spalten der Matrix, nicht die Zeilen.', 'column-first']], hints: ['Erste Koordinate mal erste Richtung plus zweite Koordinate mal zweite Richtung.', m(`${dp(y[0]!)}\\cdot ${col(bs[0]!)}+${dp(y[1]!)}\\cdot ${col(bs[1]!)}`)], solution: `${m(`${M(P)}\\cdot ${col(y)}=${col(x)}`)}.` });
    return ask({ instruction: `Eine Platte hat ein schräges Lochraster mit den Grundrichtungen ${bs.map((b, i) => m(`\\vec{b}_${i + 1}=${col(b)}`)).join(', ')}. Welche Koordinaten hat ${V(x)} in diesem Raster?`, find: y.map((v, i) => ({ name: `y_${i + 1}`, value: v })), work: augmented(x.map((v, i) => [...P[i]!, v])), hints: ['Wie oft gehst du in jede Grundrichtung? Die Richtungen sind die Spalten der Matrix.', m(`${M(P)}\\cdot\\vec{y}=${col(x)}`)], solution: `${tuple(y)}. Probe: ${m(`${y.map((v, i) => `${dp(v)}\\cdot ${col(bs[i]!)}`).join('+')}=${col(x)}`)}.` });
  },
};
export const SYSTEM_GENERATORS: readonly Spec[] = [toMatrix, rowStep, gauss, solutions, rankGen, param, inv2, jordan, invUse, combo, dependent, depK, span, dim, coords];
