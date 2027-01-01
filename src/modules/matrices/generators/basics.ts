/** Matrizen lesen, addieren, transponieren, malnehmen, mit Vektoren und miteinander. */
import { apply, mix, mul, sameMatrix, transpose } from '@core/math/matrix';
import { mxBug as B, mxGen, mxSkill } from '../ids';
import { ALL, ask, askMat, choose, col, d, de, dp, inner, M, m, mat, option, shuffle, type Spec, until, V, VALUES, vec } from './common';

const S = (s: string) => [mxSkill(s)];
const column = (v: readonly number[]) => v.map((x) => [x]);

const entry: Spec = {
  id: mxGen('entry'), title: 'Einträge finden', skills: S('read'), difficulties: [1, 2], provokes: [B('row-col')], ...VALUES,
  makeCore(rng, l) {
    const [r, c] = l === 1 ? [3, 3] : until(() => { const v = [rng.int(2, 3), rng.int(3, 4)]; return v[0] === v[1] ? null : v; }) as [number, number];
    const [A, i, j] = until(() => { const a = mat(rng, r, c, l === 1 ? 0 : -9, 9); const [x, y] = [rng.int(0, Math.min(r, c) - 1), rng.int(0, Math.min(r, c) - 1)]; return x === y || a[x]![y] === a[y]![x] ? null : [a, x, y] as const; });
    const e = { name: `a_{${i + 1}${j + 1}}`, value: A[i]![j]!, wrong: [[A[j]![i]!, 'Zeile und Spalte sind vertauscht. Zuerst kommt die Zeile.', B('row-col')]] as const };
    const size = [{ name: '\\text{Zeilen}', value: r, wrong: [[c, 'Das sind die Spalten. Zeilen laufen von links nach rechts.', B('row-col')]] as const }, { name: '\\text{Spalten}', value: c, wrong: [[r, 'Das sind die Zeilen. Spalten laufen von oben nach unten.', B('row-col')]] as const }];
    return ask({ instruction: `${l === 1 ? 'Eine Tabelle mit Messwerten steht als Matrix da:' : 'Gegeben ist die Matrix'} ${m(`A=${M(A)}`)}. ${l === 1 ? `Welche Zahl ist ${m(e.name)}?` : `Wie viele Zeilen und Spalten hat sie, und welche Zahl ist ${m(e.name)}?`}`, find: l === 1 ? [e] : [...size, e], hints: ['Erst die Zeile, dann die Spalte. Wie im Kino: Reihe, Platz.', `Geh in die ${i + 1}. Zeile und dort zur ${j + 1}. Zahl.`], solution: `${i + 1}. Zeile, ${j + 1}. Spalte: ${m(`${e.name}=${d(A[i]![j]!)}`)}.` });
  },
};
const add: Spec = {
  id: mxGen('add'), title: 'Matrizen addieren und strecken', skills: S('read'), difficulties: [1, 2, 3], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const c = l === 3 ? 3 : 2; const [A, C] = [mat(rng, 2, c, l === 1 ? 0 : -5, 7), mat(rng, 2, c, l === 1 ? 0 : -5, 7)];
    const [p, k] = l === 1 ? [1, 1] : l === 2 ? [1, rng.pick([-1, 2, 3, -2])] : [rng.pick([2, 3, -1]), rng.pick([-2, -3, 2, 4])];
    const f = `${p === 1 ? '' : p === -1 ? '-' : `${p}\\cdot `}A${k < 0 ? '-' : '+'}${Math.abs(k) === 1 ? '' : `${Math.abs(k)}\\cdot `}B`;
    return askMat({ instruction: `${l === 1 ? 'Zwei Lager melden ihren Bestand, je Zeile ein Teil, je Spalte ein Regal. Rechne den Gesamtbestand' : 'Rechne'} ${m(f)} aus mit ${m(`A=${M(A)}`)} und ${m(`B=${M(C)}`)}.`, value: mix(p, A, k, C), wrong: [[mix(p, A, -k, C), 'Achte auf das Vorzeichen zwischen den Matrizen.'], ...(Math.abs(k) > 1 ? [[mix(p, A, Math.sign(k), C), 'Die Zahl vor B streckt jeden Eintrag von B.'] as const] : [])], hints: ['Gleicher Platz zu gleichem Platz. Zahlen davor strecken jeden Eintrag.', `Oben links: ${m(`${Math.abs(p) === 1 ? '' : `${p}\\cdot `}${p === -1 ? '-' : ''}${p === 1 ? d(A[0]![0]!) : dp(A[0]![0]!)}${k < 0 ? '-' : '+'}${Math.abs(k) === 1 ? '' : `${Math.abs(k)}\\cdot `}${dp(C[0]![0]!)}`)}.`], solution: `${m(`${f}=${M(mix(p, A, k, C))}`)}. Das geht nur, wenn beide Matrizen gleich groß sind.` });
  },
};
const transp: Spec = {
  id: mxGen('transpose'), title: 'Transponieren', skills: S('read'), difficulties: [2, 3, 4, 5], provokes: [], ...VALUES,
  makeCore(rng, l) {
    if (l <= 3) {
      const A = until(() => { const a = l === 2 ? mat(rng, 2, 3) : mat(rng, 3, 3); return l === 3 && sameMatrix(a, transpose(a)) ? null : a; });
      return askMat({ instruction: `Schreib die transponierte Matrix ${m('A^T')} zu ${m(`A=${M(A)}`)} auf.`, value: transpose(A), ...(l === 3 ? { wrong: [[A, 'So steht es schon da. Aus Zeilen werden Spalten.']] as const } : {}), hints: ['Aus der ersten Zeile wird die erste Spalte, aus der zweiten Zeile die zweite Spalte.', `Erste Spalte von oben nach unten: ${A[0]!.map((x) => de(x)).join(', ')}.`], solution: `${m(`A^T=${M(transpose(A))}`)}. Die Diagonale bleibt stehen, alles andere spiegelt sich an ihr.` });
    }
    if (l === 4) {
      const A = until(() => { const a = mat(rng, 3, 3, -5, 7); return new Set([a[0]![1], a[0]![2], a[1]![2]]).size === 3 ? a : null; }); const Y = A.map((r, i) => r.map((x, j) => (i > j ? A[j]![i]! : x))); const N = ['a', 'b', 'c'];
      const shown = Y.map((r, i) => r.map((x, j) => (i === 1 && j === 0 ? 'a' : i === 2 && j === 0 ? 'b' : i === 2 && j === 1 ? 'c' : x)));
      const vals = [Y[1]![0]!, Y[2]![0]!, Y[2]![1]!];
      return ask({ instruction: `Eine Steifigkeitsmatrix ist immer symmetrisch, also gleich ihrer Transponierten. Ergänze ${m(M(shown))}.`, find: N.map((n, i) => ({ name: n, value: vals[i]!, wrong: [[-vals[i]!, 'Symmetrisch heißt gleich, nicht umgedrehtes Vorzeichen.']] as const })), hints: ['Gespiegelt wird an der Diagonale von links oben nach rechts unten.', `${m('a')} steht in Zeile 2, Spalte 1. Sein Gegenüber steht in Zeile 1, Spalte 2.`], solution: `${m(`a=${d(vals[0]!)}`)}, ${m(`b=${d(vals[1]!)}`)}, ${m(`c=${d(vals[2]!)}`)}.` });
    }
    const [X, A, k] = [mat(rng, 2, 2, -4, 5), until(() => { const a = mat(rng, 2, 2, -5, 6); return a[0]![1] !== a[1]![0] ? a : null; }), rng.pick([2, 3, 4])]; const R = transpose(mix(k, X, 1, A));
    return askMat({ instruction: `Gesucht ist die Matrix X mit ${m(`${k}\\cdot X+${M(A)}=${M(R)}^T`)}.`, value: X, wrong: [[mix(1 / k, R, -1 / k, A), 'Rechts steht ein hochgestelltes T. Tausch dort zuerst Zeilen und Spalten.'], [mix(k, X, 0, A), `Teil noch jeden Eintrag durch ${k}.`]], hints: ['Zuerst rechts transponieren, dann wie bei einer Gleichung mit Zahlen: abziehen, teilen.', m(`${k}\\cdot X=${M(transpose(R))}-${M(A)}`)], solution: `${m(`${k}\\cdot X=${M(mix(k, X, 0, A))}`)}, also ${m(`X=${M(X)}`)}.` });
  },
};
const firstCol = 'Hier wurden die Spalten der Matrix genommen. Jede Zeile trifft auf den Vektor.';
const matVec: Spec = {
  id: mxGen('mat-vec'), title: 'Matrix mal Vektor', skills: S('mat-vec'), difficulties: [1, 2, 3, 4], provokes: [B('column-first')], ...VALUES,
  makeCore(rng, l) {
    const n = l === 1 ? 2 : 3;
    const [A, v] = until(() => { const t = [mat(rng, n, n, l === 1 ? 0 : -4, 5), vec(rng, n, l === 1 ? 1 : -3, 5)] as const; return sameMatrix([apply(...t)], [apply(transpose(t[0]), t[1])]) ? null : t; });
    const b = apply(A, v);
    if (l === 4) {
      const [i, j] = until(() => { const t = [rng.int(0, 2), rng.int(0, 2)] as const; return v[t[1]] ? t : null; }); const shown = A.map((r, x) => r.map((y, z) => (x === i && z === j ? 'k' : y))); const rest = b[i]! - A[i]![j]! * v[j]!;
      const other = v[i] ? (b[i]! - rest) / v[i]! : A[i]![j]! + 1;
      return ask({ instruction: `Ein Eintrag ist verwischt: ${m(`${M(shown)}\\cdot ${col(v)}=${col(b)}`)}. Welche Zahl gehört für k hin?`, find: [{ name: 'k', value: A[i]![j]!, wrong: [[other === A[i]![j]! ? other + 1 : other, `k steht in der ${j + 1}. Spalte, gehört also zur ${j + 1}. Zahl des Vektors.`, B('column-first')]] }], hints: [`Nur die ${i + 1}. Zeile enthält k. Die anderen brauchst du nicht.`, m(`${inner(A[i]!.map((x, z) => (z === j ? 0 : x)), v)}+k\\cdot ${v[j]! < 0 ? `(${v[j]})` : v[j]}=${d(b[i]!)}`)], solution: `${m(`${d(v[j]!)}\\cdot k=${d(b[i]! - rest)}`)}, also ${m(`k=${d(A[i]![j]!)}`)}.` });
    }
    return askMat({ instruction: `${l === 3 ? `Eine Maschine rechnet jeden Punkt mit der Matrix ${m(`A=${M(A)}`)} um. Wohin kommt ${V(v)}?` : `Rechne ${m(`${M(A)}\\cdot ${col(v)}`)} aus.`}`, head: 'A\\cdot\\vec{v}', value: column(b), wrong: [[column(apply(transpose(A), v)), firstCol, 'column-first']], hints: ['Zeile mal Vektor: jede Zahl der Zeile mit der passenden Zahl des Vektors malnehmen, alles addieren.', `Oben: ${m(inner(A[0]!, v))}.`], solution: `${A.map((r, i) => m(`${inner(r, v)}=${d(b[i]!)}`)).join(', ')}.` });
  },
};
const PARTS = [['Schrauben', 'Muttern', 'Bleche'], ['Räder', 'Achsen', 'Bolzen'], ['Widerstände', 'Dioden', 'Kondensatoren']] as const;
const parts: Spec = {
  id: mxGen('parts'), title: 'Stückliste', skills: S('mat-vec'), difficulties: [3, 4, 5], provokes: [B('column-first')], ...VALUES,
  makeCore(rng, l) {
    const names = rng.pick(PARTS); const A = until(() => { const a = mat(rng, l === 3 ? 2 : 3, 2, 1, 9); return a; }); const C = until(() => { const a = mat(rng, 2, 2, 1, 4); return a[0]![1] === a[1]![0] ? null : a; });
    const list = A.map((r, i) => `${names[i]}: ${r[0]} je Baugruppe P und ${r[1]} je Baugruppe Q`).join('; ');
    if (l < 5) { const x = [rng.int(2, 12), rng.int(2, 12)]; const b = apply(A, x); const bad = until(() => (x[0] === x[1] ? ((x[1] = x[0]! + 1), null) : 1)) && apply(A, [x[1]!, x[0]!]); const sum = apply(A, x); void b; return askMat({ instruction: `Stückliste. ${list}. Gebaut werden ${x[0]} Baugruppen P und ${x[1]} Baugruppen Q. Wie viele Teile von jeder Sorte brauchst du? Die Reihenfolge ist ${names.slice(0, A.length).join(', ')}.`, head: '\\text{Bedarf}', value: column(sum), wrong: [[column(bad as number[]), 'P und Q sind vertauscht. Die erste Spalte gehört zu P.', 'column-first']], hints: ['Schreib die Stückliste als Matrix: je Zeile ein Teil, je Spalte eine Baugruppe. Dann mal den Vektor der Stückzahlen.', m(`${M(A)}\\cdot ${col(x)}`)], solution: `${m(`${M(A)}\\cdot ${col(x)}=${col(sum)}`)}.` }); }
    const y = until(() => { const t = [rng.int(2, 9), rng.int(2, 9)]; return t[0] === t[1] ? null : t; }); const mid = apply(C, y); const b = apply(A, mid); const bad = apply(A, apply(transpose(C), y));
    return askMat({ instruction: `Zweistufige Stückliste. ${list}. Ein Gerät vom Typ 1 besteht aus ${C[0]![0]} P und ${C[1]![0]} Q, eines vom Typ 2 aus ${C[0]![1]} P und ${C[1]![1]} Q. Bestellt sind ${y[0]} Geräte vom Typ 1 und ${y[1]} vom Typ 2. Wie viele Teile brauchst du insgesamt? Die Reihenfolge ist ${names.join(', ')}.`, head: '\\text{Bedarf}', value: column(b), wrong: [[column(bad), 'Bei der zweiten Matrix sind Zeilen und Spalten vertauscht. Je Spalte ein Gerät, je Zeile eine Baugruppe.', 'column-first'], [column(mid.concat(0)), 'Das sind erst die Baugruppen. Rechne sie noch in Teile um.']], hints: ['Zuerst die Baugruppen für die Bestellung, dann die Teile für die Baugruppen.', `${m(`${M(C)}\\cdot ${col(y)}=${col(mid)}`)}, das sind die Baugruppen P und Q.`], solution: `${m(`${M(A)}\\cdot ${col(mid)}=${col(b)}`)}. Mit dem Produkt beider Matrizen ginge es in einem Schritt: ${m(M(mul(A, C)))}.` });
  },
};
const matMul: Spec = {
  id: mxGen('mat-mul'), title: 'Matrix mal Matrix', skills: S('mat-mul'), difficulties: ALL, provokes: [B('commutes')], ...VALUES,
  makeCore(rng, l) {
    const n = l >= 4 ? 3 : 2; const lo = l === 1 ? 0 : -3; const hi = l >= 4 ? 3 : 5;
    const [A, C] = until(() => { const t = l === 3 ? [mat(rng, 2, 3, lo, hi), mat(rng, 3, 2, lo, hi)] as const : [mat(rng, n, n, lo, hi), mat(rng, n, n, lo, hi)] as const; const p = mul(...t); return l === 3 ? (p.every((x) => x[0] === x[1]) ? null : t) : sameMatrix(p, mul(t[1], t[0])) ? null : t; });
    const R = mul(A, C);
    if (l === 5) {
      const [i, j] = [rng.int(0, 2), rng.int(0, 2)]; const back = mul(C, A); const pick = until(() => { const t = [rng.int(0, 2), rng.int(0, 2)] as const; return R[t[0]]![t[1]] !== back[t[0]]![t[1]] ? t : null; }); void i; void j;
      const [x, y] = pick;
      return ask({ instruction: `Es ist ${m(`A=${M(A)}`)} und ${m(`B=${M(C)}`)}. Gefragt ist nur der Eintrag in Zeile ${x + 1}, Spalte ${y + 1}, einmal von ${m('A\\cdot B')} und einmal von ${m('B\\cdot A')}.`, find: [{ name: '(A\\cdot B)', value: R[x]![y]!, wrong: [[back[x]![y]!, 'Das gehört zu B mal A. Die Zeile kommt immer aus der linken Matrix.', B('commutes')]] }, { name: '(B\\cdot A)', value: back[x]![y]!, wrong: [[R[x]![y]!, 'Das gehört zu A mal B. Hier steht B links.', B('commutes')]] }], hints: ['Zeile aus der linken, Spalte aus der rechten Matrix. Mehr brauchst du für einen Eintrag nicht.', `Für A mal B: ${m(inner(A[x]!, C.map((r) => r[y]!)))}.`], solution: `${m(`${inner(A[x]!, C.map((r) => r[y]!))}=${d(R[x]![y]!)}`)} und ${m(`${inner(C[x]!, A.map((r) => r[y]!))}=${d(back[x]![y]!)}`)}. Die Reihenfolge macht einen Unterschied.` });
    }
    const wrong = l === 3 ? [[mul(A, C).map((r) => [...r].reverse()), 'Die Spalten sind vertauscht. Die erste Spalte rechts ergibt die erste Spalte im Ergebnis.', 'commutes']] as const : [[mul(C, A), 'Das ist B mal A. Die Zeilen müssen aus der linken Matrix kommen.', 'commutes'], [A.map((r, i) => r.map((x, j) => x * C[i]![j]!)), 'Eintrag mal Eintrag gibt es hier nicht. Jede Zeile links trifft auf jede Spalte rechts.', 'entrywise']] as const;
    return askMat({ instruction: `Rechne ${m(`${M(A)}\\cdot ${M(C)}`)} aus.`, value: R, wrong, hints: ['Zeile links mal Spalte rechts. Die 1. Zeile mal die 2. Spalte kommt in Zeile 1, Spalte 2.', `Oben links: ${m(inner(A[0]!, C.map((r) => r[0]!)))}.`], solution: `${m(`${M(A)}\\cdot ${M(C)}=${M(R)}`)}.` });
  },
};
const size: Spec = {
  id: mxGen('mul-size'), title: 'Passen die Matrizen zusammen?', skills: S('mat-mul'), difficulties: [1, 2, 3], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const [a, b, e] = until(() => { const t = [rng.int(1, l + 3), rng.int(1, l + 3), rng.int(1, l + 3)] as const; return t[0] === t[2] || t[0] === t[1] || t[1] === t[2] ? null : t; }); const ok = rng.chance(0.6); const c = ok ? b : until(() => { const x = rng.int(1, l + 3); return x === b ? null : x; });
    const name = (x: number, y: number) => m(`${x}\\times ${y}`);
    const last = c === a ? 'Hier passen die inneren Zahlen nur in der anderen Reihenfolge.' : 'Die inneren Zahlen müssen gleich sein.';
    return choose({ instruction: `A hat ${a} ${a === 1 ? 'Zeile' : 'Zeilen'} und ${b} ${b === 1 ? 'Spalte' : 'Spalten'}, B hat ${c} ${c === 1 ? 'Zeile' : 'Zeilen'} und ${e} ${e === 1 ? 'Spalte' : 'Spalten'}. Wie groß ist ${m('A\\cdot B')}?`, options: shuffle(rng, [option(name(a, e), ok, ok ? 'Richtig. Die inneren Zahlen passen, die äußeren bleiben übrig.' : `So groß wäre es, wenn es ginge. ${last}`), option('Das geht nicht', !ok, ok ? `Doch. A hat so viele Spalten wie B Zeilen, nämlich ${b}.` : `Richtig. Eine Zeile von A hat ${b} Zahlen, eine Spalte von B hat ${c}.`), option(name(e, a), false, 'Erst die Zeilen von A, dann die Spalten von B.'), option(name(b, c), false, 'Das sind die inneren Zahlen. Die verschwinden beim Malnehmen.')]), explanation: `${m(`(${a}\\times ${b})\\cdot(${c}\\times ${e})`)}: Innen steht ${b} und ${c}. ${ok ? `Gleich, also geht es, und übrig bleibt ${a} mal ${e}.` : 'Verschieden, also geht es nicht.'}` });
  },
};
export const BASIC_GENERATORS: readonly Spec[] = [entry, add, transp, matVec, parts, matMul, size];
