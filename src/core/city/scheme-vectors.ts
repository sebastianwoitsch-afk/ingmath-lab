/** Schemata Vektoren und Geometrie: Dreiecke, Pfeile, Produkte, Geraden, Ebenen, Abstände. */
import { cross, dot, minus, parallel, plus, primitive, times } from '../math/vector';
import { N, line, par, show, type Raw, type Scheme, type SchemeInput, type SchemeStep } from './scheme-kit';

type V3 = [number, number, number];
const DEG = Math.PI / 180;
const fix = (x: number): number => { const r = Math.round(x * 1e9) / 1e9; return r === 0 ? 0 : r; };
const s4 = (x: number): string => show(Math.round(x * 1e4) / 1e4);
const s1 = (x: number): string => show(Math.round(x * 10) / 10);
const T = { tol: 0.011 };
const AX = ['x', 'y', 'z'] as const;
const vec = (v: Raw, k: string): V3 => [N(v, `${k}1`), N(v, `${k}2`), N(v, `${k}3`)];
const fields = (k: string, name: string, ex: readonly [string, string, string]): SchemeInput[] => AX.map((a, i) => ({ key: `${k}${i + 1}`, label: `${name}, ${a}`, example: ex[i]!, empty: '0' }));
const text = (a: readonly number[]): string => `(${a.map((x) => s4(x)).join(' | ')})`;
const len = (a: readonly number[]): number => Math.sqrt(dot(a, a));
const zero = (a: readonly number[]): boolean => a.every((x) => x === 0);
const squares = (a: readonly number[]): string => a.map((x) => `${par(x)}²`).join(' + ');
const rows = (a: readonly number[], b: readonly number[]): string => a.map((x, i) => `${par(x)} · ${par(b[i]!)}`).join(' + ');
/** Drei Schritte für die Differenz Ende minus Anfang. */
const way = (A: V3, B: V3, name: string): SchemeStep[] => minus(B, A).map((w, i) => ({ ask: `${name}, ${AX[i]}: ${show(B[i]!)} − ${par(A[i]!)}`, want: w, ...(i ? {} : { tip: 'Ende minus Anfang.' }) }));
/** Drei Schritte für das Kreuzprodukt. */
const crossing = (a: V3, b: V3, name = 'Kreuzprodukt'): SchemeStep[] => ([[1, 2], [2, 0], [0, 1]] as const).map(([i, j], k) => ({ ask: `${name}, ${AX[k]}: ${par(a[i])} · ${par(b[j])} − ${par(a[j])} · ${par(b[i])}`, want: cross(a, b)[k]!, ...(k === 1 ? { tip: 'In der mittleren Zeile geht es von unten nach oben.' } : {}) }));
const size = (a: readonly number[], name: string): SchemeStep => ({ ask: `${name}: Wurzel aus ${squares(a)}`, want: len(a), ...T, tip: `Unter der Wurzel steht ${s4(dot(a, a))}.` });
const plane = (n: readonly number[], d: number): string => `${n.map((k, i) => (k ? `${k < 0 ? '− ' : '+ '}${Math.abs(k) === 1 ? '' : s4(Math.abs(k))}${AX[i]} ` : '')).join('').replace(/^\+ /, '').replace(/^− /, '−')}= ${s4(d)}`;

const right = (v: Raw) => { const [a, b, c] = ['a', 'b', 'c'].map((k) => (v[k] === '?' || v[k] === '' ? undefined : N(v, k))); const miss = [a, b, c].findIndex((x) => x === undefined); const q = miss === 2 ? a! ** 2 + b! ** 2 : miss === 0 ? c! ** 2 - b! ** 2 : c! ** 2 - a! ** 2; return { a, b, c, miss, q: fix(q), out: Math.sqrt(q), count: [a, b, c].filter((x) => x === undefined).length }; };
const trig = (v: Raw) => { const [s, w, kind] = [N(v, 's'), N(v, 'w') * DEG, v.kind!]; const hyp = kind === 'Hypotenuse' ? s : kind === 'Gegenkathete' ? s / Math.sin(w) : s / Math.cos(w); return { s, deg: N(v, 'w'), kind, hyp, opp: hyp * Math.sin(w), adj: hyp * Math.cos(w) }; };
const cosine = (v: Raw) => { const [a, b, g] = [N(v, 'a'), N(v, 'b'), N(v, 'g')]; const q = a * a + b * b; const k = 2 * a * b * Math.cos(g * DEG); const c = Math.sqrt(q - k); const ca = (b * b + c * c - a * a) / (2 * b * c); return { a, b, g, q, k, c, ca, al: Math.acos(Math.max(-1, Math.min(1, ca))) / DEG }; };
const sine = (v: Raw) => { const [a, al, be] = [N(v, 'a'), N(v, 'al'), N(v, 'be')]; const k = a / Math.sin(al * DEG); const ga = 180 - al - be; return { a, al, be, ga, k, b: k * Math.sin(be * DEG), c: k * Math.sin(ga * DEG) }; };
const two = (v: Raw) => ({ a: vec(v, 'a'), b: vec(v, 'b') });
const lines = (v: Raw) => {
  const [a, u, b, w] = [vec(v, 'a'), vec(v, 'u'), vec(v, 'b'), vec(v, 'v')]; const c = minus(b, a) as V3; const n = cross(u, w);
  // zwei Zeilen, aus denen r und s eindeutig folgen; die dritte ist die Probe
  const skip = n[2] ? 2 : n[1] ? 1 : 0; const [i, j] = [0, 1, 2].filter((x) => x !== skip) as [number, number]; const det = u[i]! * -w[j]! + w[i]! * u[j]!;
  const r = fix((c[i]! * -w[j]! + w[i]! * c[j]!) / det); const s = fix((u[i]! * c[j]! - u[j]! * c[i]!) / det);
  const [left, rhs] = [fix(a[skip]! + r * u[skip]!), fix(b[skip]! + s * w[skip]!)];
  return { a, u, b, w, c, n, same: zero(n), on: parallel(c, u), skip, i, j, det: fix(det), r, s, left, rhs, hit: Math.abs(left - rhs) < 1e-6 };
};
const through = (v: Raw) => { const [A, B, C] = [vec(v, 'a'), vec(v, 'b'), vec(v, 'c')]; const [u, w] = [minus(B, A) as V3, minus(C, A) as V3]; const n = cross(u, w); return { A, B, C, u, w, n, d: dot(n, A) }; };
const drill = (v: Raw) => { const [a, u, n, d] = [vec(v, 'a'), vec(v, 'u'), vec(v, 'n'), N(v, 'd')]; const [na, nu] = [dot(n, a), dot(n, u)]; const t = (d - na) / nu; return { a, u, n, d, na, nu, t, S: plus(a, times(t, u)), sin: Math.abs(nu) / (len(n) * len(u)) }; };
const edge = (v: Raw) => {
  const [n, m, d, e] = [vec(v, 'n'), vec(v, 'm'), N(v, 'd'), N(v, 'e')]; const u = cross(n, m);
  // eine Koordinate auf 0 setzen, für die die beiden anderen eindeutig sind
  const free = u[2] ? 2 : u[1] ? 1 : 0; const [i, j] = [0, 1, 2].filter((x) => x !== free) as [number, number]; const det = n[i]! * m[j]! - n[j]! * m[i]!;
  const P: V3 = [0, 0, 0]; P[i] = fix((d * m[j]! - n[j]! * e) / det); P[j] = fix((n[i]! * e - m[i]! * d) / det);
  return { n, m, d, e, u, free, i, j, P };
};
const far = (v: Raw) => { const [p, n, d] = [vec(v, 'p'), vec(v, 'n'), N(v, 'd')]; const top = fix(dot(n, p) - d); return { p, n, d, top, L: len(n), out: Math.abs(top) / len(n) }; };
const pipe = (v: Raw) => { const { a, b, u, w, c, n } = lines(v); const flat = zero(n); const k = flat ? cross(c, u) : n; const top = flat ? len(k) : Math.abs(dot(c, n)); const base = flat ? len(u) : len(n); return { a, b, u, w, c, flat, k, top, base, out: top / base, gap: top / base - N(v, 'r') }; };

export const VECTORS: readonly Scheme[] = [
  {
    id: 'third-side', title: 'Die dritte Seite', icon: '📐', district: 'vg', price: 0,
    works: 'jedem Dreieck mit rechtem Winkel, von dem du zwei Seiten kennst',
    drawback: 'ohne rechten Winkel stimmt es nicht, dann hilft der Kosinussatz',
    faster: 'Vielfache von 3, 4, 5 und 5, 12, 13 erkennst du mit etwas Übung sofort.',
    skills: ['vg.pythagoras'], form: '\\(c^2=a^2+b^2\\); das gesuchte Feld bleibt leer',
    inputs: [{ key: 'a', label: 'kurze Seite \\(a\\)', example: '60', empty: '?' }, { key: 'b', label: 'kurze Seite \\(b\\)', example: '80', empty: '?' }, { key: 'c', label: 'lange Seite \\(c\\)', example: '', empty: '?' }],
    problem(v) { const { count, q, a, b, c } = right(v); return count !== 1 ? 'Lass genau ein Feld leer, das gesuchte.' : [a, b, c].some((x) => x !== undefined && !(x > 0)) ? 'Seiten sind immer größer als 0.' : q <= 0 ? 'Die lange Seite muss länger sein als die kurze.' : undefined; },
    next(v, done) { const { a, b, c, miss, q, out } = right(v); const [x, y] = miss === 2 ? [a!, b!] : miss === 0 ? [c!, b!] : [c!, a!]; return line([
      { ask: miss === 2 ? 'Gesucht ist die lange Seite. Werden die Quadrate addiert oder abgezogen?' : 'Gesucht ist eine kurze Seite. Werden die Quadrate addiert oder abgezogen?', want: miss === 2 ? 'addiert' : 'abgezogen', options: ['addiert', 'abgezogen'] },
      { ask: `${show(x)}²`, want: fix(x * x) }, { ask: `${show(y)}²`, want: fix(y * y) },
      { ask: `${show(x * x)} ${miss === 2 ? '+' : '−'} ${show(y * y)}`, want: q },
      { ask: `Wurzel aus ${show(q)}`, want: out, ...T },
    ], done.length); },
    result(v) { const { miss, out } = right(v); return `${'abc'[miss]} = ${s4(out)}`; },
    useOf(v) { const r = right(v); const [a, b] = [r.a ?? r.out, r.b ?? r.out]; return `Damit ist das Dreieck vollständig: Fläche ${s4((a * b) / 2)}, Winkel gegenüber von a ${s1(Math.atan2(a, b) / DEG)}°.`; },
  },
  {
    id: 'angle-and-side', title: 'Ein Winkel, eine Seite', icon: '🪜', district: 'vg', price: 900,
    works: 'rechtwinkligen Dreiecken, wenn du einen spitzen Winkel und eine Seite kennst',
    drawback: 'kennst du zwei Seiten und suchst den Winkel, brauchst du arcsin, arccos oder arctan',
    faster: 'Skizze machen und fragen: Berührt die gesuchte Seite den Winkel? Ja heißt Kosinus, nein heißt Sinus.',
    skills: ['vg.right-trig'], form: 'Winkel in Grad; Gegenkathete liegt dem Winkel gegenüber',
    inputs: [{ key: 'w', label: 'Winkel in Grad', example: '30' }, { key: 's', label: 'bekannte Seite', example: '2' }, { key: 'kind', label: 'Das ist die', example: 'Gegenkathete', options: ['Hypotenuse', 'Gegenkathete', 'Ankathete'] }],
    problem: (v) => (!(N(v, 'w') > 0 && N(v, 'w') < 90) ? 'Der Winkel muss zwischen 0° und 90° liegen.' : !(N(v, 's') > 0) ? 'Die Seite muss größer als 0 sein.' : undefined),
    next(v, done) { const { s, deg, kind, hyp, opp, adj } = trig(v); const h: SchemeStep = { ask: kind === 'Gegenkathete' ? `Hypotenuse: ${show(s)} : sin ${show(deg)}°` : `Hypotenuse: ${show(s)} : cos ${show(deg)}°`, want: hyp, ...T, tip: 'Der Rechner muss auf Grad stehen.' }; return line([
      { ask: 'Welcher Winkel bleibt für die andere Ecke? 90 − Winkel', want: fix(90 - deg) },
      ...(kind === 'Hypotenuse' ? [] : [h]),
      ...(kind === 'Gegenkathete' ? [] : [{ ask: `Gegenkathete: ${s4(hyp)} · sin ${show(deg)}°`, want: opp, ...T }]),
      ...(kind === 'Ankathete' ? [] : [{ ask: `Ankathete: ${s4(hyp)} · cos ${show(deg)}°`, want: adj, ...T }]),
    ], done.length); },
    result(v) { const { hyp, opp, adj } = trig(v); return `Hypotenuse ${s4(hyp)}, Gegenkathete ${s4(opp)}, Ankathete ${s4(adj)}`; },
    useOf(v) { const { hyp, opp, adj, deg } = trig(v); return `Probe mit Pythagoras: ${s4(opp)}² + ${s4(adj)}² ergibt ${s4(hyp)}². Als Straßenschild wären ${show(deg)}° übrigens ${s1((opp / adj) * 100)} % Steigung.`; },
  },
  {
    id: 'pair-and-partner', title: 'Paar und Partner', icon: '⚖️', district: 'vg', price: 1000,
    works: 'jedem Dreieck, von dem du eine Seite, den Winkel gegenüber und einen zweiten Winkel kennst',
    drawback: 'ohne vollständiges Paar aus Seite und Winkel gegenüber hilft nur der Kosinussatz',
    faster: 'Im Kopf prüfen: Dem größten Winkel muss die längste Seite gegenüberliegen.',
    skills: ['vg.sine-cosine'], form: '\\(\\frac{a}{\\sin\\alpha}=\\frac{b}{\\sin\\beta}\\)',
    inputs: [{ key: 'a', label: 'Seite \\(a\\)', example: '10' }, { key: 'al', label: 'Winkel gegenüber, \\(\\alpha\\)', example: '40' }, { key: 'be', label: 'zweiter Winkel \\(\\beta\\)', example: '75' }],
    problem(v) { const { a, al, be, ga } = sine(v); return !(a > 0) ? 'Die Seite muss größer als 0 sein.' : !(al > 0 && be > 0) ? 'Winkel müssen größer als 0° sein.' : ga <= 0 ? 'Beide Winkel zusammen sind schon 180° oder mehr.' : undefined; },
    next(v, done) { const { a, al, be, ga, k, b, c } = sine(v); return line([
      { ask: `Dritter Winkel: 180 − ${show(al)} − ${show(be)}`, want: fix(ga) },
      { ask: `Das bekannte Paar: ${show(a)} : sin ${show(al)}°`, want: k, ...T, tip: 'Diese Zahl ist für alle drei Seiten gleich.' },
      { ask: `b = ${s4(k)} · sin ${show(be)}°`, want: b, ...T },
      { ask: `c = ${s4(k)} · sin ${show(ga)}°`, want: c, ...T },
    ], done.length); },
    result(v) { const { ga, b, c } = sine(v); return `b = ${s4(b)}, c = ${s4(c)}, γ = ${show(fix(ga))}°`; },
    useOf(v) { const { a, b, ga, k } = sine(v); return `Die Fläche ist ${s4((a * b * Math.sin(ga * DEG)) / 2)}. Und ${s4(k)} ist der Durchmesser des Kreises durch alle drei Ecken.`; },
  },
  {
    id: 'two-sides-between', title: 'Zwei Seiten und dazwischen', icon: '✂️', district: 'vg', price: 1100,
    works: 'zwei Seiten und dem Winkel, den sie einschließen',
    drawback: 'liegt der Winkel nicht dazwischen, nimm den Sinussatz',
    faster: 'Bei 60° ist die Korrektur einfach a · b, bei 90° ist sie 0.',
    skills: ['vg.sine-cosine'], form: '\\(c^2=a^2+b^2-2ab\\cos\\gamma\\)',
    inputs: [{ key: 'a', label: 'Seite \\(a\\)', example: '5' }, { key: 'b', label: 'Seite \\(b\\)', example: '8' }, { key: 'g', label: 'Winkel dazwischen, \\(\\gamma\\)', example: '60' }],
    problem: (v) => (!(N(v, 'a') > 0 && N(v, 'b') > 0) ? 'Seiten müssen größer als 0 sein.' : !(N(v, 'g') > 0 && N(v, 'g') < 180) ? 'Der Winkel muss zwischen 0° und 180° liegen.' : undefined),
    next(v, done) { const { a, b, g, q, k, c, ca, al } = cosine(v); return line([
      { ask: `${show(a)}² + ${show(b)}²`, want: fix(q) },
      { ask: `Korrektur: 2 · ${show(a)} · ${show(b)} · cos ${show(g)}°`, want: fix(k), ...T, tip: g > 90 ? 'Über 90° ist der Kosinus negativ.' : 'Unter 90° ist der Kosinus positiv.' },
      { ask: `Wurzel aus ${s4(q)} − ${par(Math.round(k * 1e4) / 1e4)}`, want: c, ...T },
      { ask: `Winkel gegenüber a: (${show(b)}² + ${s4(c)}² − ${show(a)}²) : (2 · ${show(b)} · ${s4(c)})`, want: ca, tol: 0.006 },
      { ask: `arccos davon, in Grad`, want: al, tol: 0.6 },
    ], done.length); },
    result(v) { const { c, al, g } = cosine(v); return `c = ${s4(c)}, α = ${s1(al)}°, β = ${s1(180 - g - al)}°`; },
    useOf(v) { const { a, b, g } = cosine(v); return `Das Dreieck ist damit komplett. Seine Fläche ist ${s4((a * b * Math.sin(g * DEG)) / 2)}, das ist die Hälfte von a · b · sin γ.`; },
  },
  {
    id: 'from-a-to-b', title: 'Von A nach B', icon: '🧭', district: 'vg', price: 900,
    works: 'zwei Punkten in der Ebene oder im Raum',
    drawback: 'rechnet nur die Luftlinie, keinen Umweg',
    faster: 'Bei glatten Zahlen kennst du die Länge oft schon: (2 | 3 | 6) ist 7, (1 | 2 | 2) ist 3.',
    skills: ['vg.points', 'vg.length', 'vg.combine'], form: 'zwei Punkte; in der Ebene bleibt z leer',
    inputs: [...fields('a', 'A', ['1', '2', '3']), ...fields('b', 'B', ['3', '5', '9'])],
    problem: (v) => { const { a, b } = two(v); return zero(minus(b, a)) ? 'A und B sind derselbe Punkt.' : undefined; },
    next(v, done) { const { a, b } = two(v); const w = minus(b, a); return line([...way(a, b, 'Weg'), { ask: `Quadrate addieren: ${squares(w)}`, want: dot(w, w) }, { ask: `Wurzel aus ${show(dot(w, w))}`, want: len(w), ...T }], done.length); },
    result(v) { const { a, b } = two(v); const w = minus(b, a); return `Weg ${text(w)}, Länge ${s4(len(w))}`; },
    useOf(v) { const { a, b } = two(v); const w = minus(b, a); return `Die reine Richtung ist ${text(times(1 / len(w), w))}. Mal 100 wäre das eine Seilkraft von 100 N von A nach B. Die Mitte liegt bei ${text(times(0.5, plus(a, b)))}.`; },
  },
  {
    id: 'pull-apart', title: 'Kraft auseinandernehmen', icon: '🪢', district: 'vg', price: 1000,
    works: 'jeder Kraft, deren Winkel zur Waagerechten du kennst',
    drawback: 'ist der Winkel zur Senkrechten gegeben, musst du ihn erst von 90° abziehen',
    faster: 'Anliegend Kosinus, gegenüber Sinus. Bei 45° sind beide gleich groß.',
    skills: ['vg.project', 'vg.right-trig'], form: 'Kraft und Winkel zur Waagerechten',
    inputs: [{ key: 'F', label: 'Kraft \\(F\\)', example: '100' }, { key: 'w', label: 'Winkel in Grad', example: '30' }],
    problem: (v) => (!(N(v, 'F') > 0) ? 'Die Kraft muss größer als 0 sein.' : !(N(v, 'w') >= 0 && N(v, 'w') <= 90) ? 'Nimm einen Winkel zwischen 0° und 90°.' : undefined),
    next(v, done) { const [F, w] = [N(v, 'F'), N(v, 'w')]; const [x, y] = [fix(F * Math.cos(w * DEG)), fix(F * Math.sin(w * DEG))]; return line([
      { ask: 'Der waagerechte Teil liegt am Winkel an. Was nimmst du?', want: 'Kosinus', options: ['Kosinus', 'Sinus', 'Tangens'] },
      { ask: `waagerecht: ${show(F)} · cos ${show(w)}°`, want: x, ...T },
      { ask: `senkrecht: ${show(F)} · sin ${show(w)}°`, want: y, ...T },
      { ask: `Probe: Wurzel aus ${s4(x)}² + ${s4(y)}²`, want: F, tol: 0.02 },
    ], done.length); },
    result: (v) => `waagerecht ${s4(N(v, 'F') * Math.cos(N(v, 'w') * DEG))}, senkrecht ${s4(N(v, 'F') * Math.sin(N(v, 'w') * DEG))}`,
    useOf: () => 'Zerleg so jede Kraft am Knoten. Danach zählst du alle waagerechten und alle senkrechten Teile zusammen. Beide Summen müssen 0 sein, sonst bewegt sich etwas.',
  },
  {
    id: 'row-by-row', title: 'Zeile mal Zeile', icon: '✖️', district: 'vg', price: 900,
    works: 'zwei Vektoren mit zwei oder drei Einträgen',
    drawback: 'sagt nichts über Flächen, dafür ist das Kreuzprodukt da',
    faster: 'Willst du nur wissen, ob es ein rechter Winkel ist, hör nach dem Skalarprodukt auf.',
    skills: ['vg.dot', 'vg.angles'], form: 'Einträge von a und b; in der Ebene bleibt z leer',
    inputs: [...fields('a', 'a', ['2', '1', '-2']), ...fields('b', 'b', ['3', '0', '3'])],
    problem: (v) => { const { a, b } = two(v); return zero(a) || zero(b) ? 'Ein Nullvektor hat keine Richtung.' : undefined; },
    next(v, done) { const { a, b } = two(v); const c = dot(a, b) / (len(a) * len(b)); return line([
      { ask: `${rows(a, b)}`, want: dot(a, b), tip: 'Gleiche Zeilen malnehmen, dann addieren.' },
      { ask: 'Was für ein Winkel ist das?', want: dot(a, b) > 0 ? 'spitz' : dot(a, b) < 0 ? 'stumpf' : '90°', options: ['spitz', '90°', 'stumpf'] },
      size(a, 'Länge von a'), size(b, 'Länge von b'),
      { ask: `Kosinus: ${show(dot(a, b))} : (${s4(len(a))} · ${s4(len(b))})`, want: fix(c), tol: 0.006 },
      { ask: 'arccos davon, in Grad', want: fix(Math.acos(Math.max(-1, Math.min(1, c))) / DEG), tol: 0.6 },
    ], done.length); },
    result(v) { const { a, b } = two(v); const c = dot(a, b) / (len(a) * len(b)); return `Skalarprodukt ${show(dot(a, b))}, Winkel ${s1(Math.acos(Math.max(-1, Math.min(1, c))) / DEG)}°`; },
    useOf(v) { const { a, b } = two(v); return `War a eine Kraft und b ein Weg, sind das ${show(dot(a, b))} Joule Arbeit. Als Schnittwinkel zweier Geraden zählt immer der kleinere, hier ${s1(Math.acos(Math.min(1, Math.abs(dot(a, b)) / (len(a) * len(b)))) / DEG)}°.`; },
  },
  {
    id: 'shadow', title: 'Den Schatten messen', icon: '🌗', district: 'vg', price: 1100,
    works: 'einem Vektor a und einer Richtung b',
    drawback: 'braucht beide Vektoren; kennst du nur den Winkel, nimm Kosinus',
    faster: 'Hat b die Länge 1, fällt das Teilen weg.',
    skills: ['vg.project'], form: 'a wird auf die Richtung b projiziert',
    inputs: [...fields('a', 'a', ['4', '3', '']), ...fields('b', 'b', ['1', '1', ''])],
    problem: (v) => (zero(two(v).b) ? 'b ist der Nullvektor und hat keine Richtung.' : undefined),
    next(v, done) { const { a, b } = two(v); const k = dot(a, b) / dot(b, b); const p = times(k, b); return line([
      { ask: `a mal b: ${rows(a, b)}`, want: dot(a, b) },
      { ask: `b mal b: ${squares(b)}`, want: dot(b, b) },
      { ask: `Wie oft passt b hinein? ${show(dot(a, b))} : ${show(dot(b, b))}`, want: fix(k) },
      ...p.map((x, i) => ({ ask: `Anteil, ${AX[i]}: ${s4(k)} · ${par(b[i]!)}`, want: x, ...T })),
    ], done.length); },
    result(v) { const { a, b } = two(v); const p = times(dot(a, b) / dot(b, b), b); return `Anteil ${text(p)}, Rest ${text(minus(a, p))}`; },
    useOf(v) { const { a, b } = two(v); const p = times(dot(a, b) / dot(b, b), b); return `In Richtung b wirken ${s4(len(p))}, senkrecht dazu ${s4(len(minus(a, p)))}. Probe: Rest mal b muss 0 ergeben.`; },
  },
  {
    id: 'three-crosses', title: 'Dreimal über Kreuz', icon: '❌', district: 'vg', price: 1200,
    works: 'zwei Vektoren im Raum',
    drawback: 'in der Ebene gibt es kein Kreuzprodukt, da setzt du z auf 0',
    faster: 'Beide Vektoren zweimal untereinander, erste und letzte Zeile streichen, dreimal über Kreuz.',
    skills: ['vg.cross'], form: '\\(\\vec{a}\\times\\vec{b}\\)',
    inputs: [...fields('a', 'a', ['1', '0', '2']), ...fields('b', 'b', ['0', '3', '1'])],
    problem: (v) => { const { a, b } = two(v); return zero(a) || zero(b) ? 'Mit dem Nullvektor kommt immer der Nullvektor heraus.' : undefined; },
    next(v, done) { const { a, b } = two(v); const n = cross(a, b); return line([...crossing(a, b), { ask: `Probe mit a: ${rows(n, a)}`, want: 0, tip: 'Kommt etwas anderes als 0 heraus, ist ein Vorzeichen falsch.' }, size(n, 'Fläche des Parallelogramms')], done.length); },
    result(v) { const { a, b } = two(v); const n = cross(a, b); return `a × b = ${text(n)}, Parallelogramm ${s4(len(n))}, Dreieck ${s4(len(n) / 2)}`; },
    useOf(v) { const { a, b } = two(v); const n = cross(a, b); return zero(n) ? 'Heraus kommt der Nullvektor. Die beiden sind also parallel und spannen keine Fläche auf.' : 'Diesen Vektor brauchst du als Normalenvektor für eine Ebene, als Bohrrichtung oder als Drehmoment, wenn a ein Hebel und b eine Kraft ist.'; },
  },
  {
    id: 'three-edges', title: 'Drei Kanten, ein Volumen', icon: '📦', district: 'vg', price: 1300,
    works: 'drei Kanten, die in derselben Ecke beginnen',
    drawback: 'hast du Punkte statt Kanten, rechne erst die Wege aus',
    faster: 'Steht eine Kante entlang einer Achse, fang mit ihr an: Dann werden viele Produkte 0.',
    skills: ['vg.triple'], form: '\\((\\vec{a}\\times\\vec{b})\\cdot\\vec{c}\\)',
    inputs: [...fields('a', 'a', ['1', '0', '2']), ...fields('b', 'b', ['0', '3', '1']), ...fields('c', 'c', ['1', '2', '5'])],
    next(v, done) { const { a, b } = two(v); const c = vec(v, 'c'); const n = cross(a, b); const t = dot(n, c); return line([...crossing(a, b, 'a × b'), { ask: `mal c: ${rows(n, c)}`, want: t }, { ask: `Volumen ohne Vorzeichen: Betrag von ${show(t)}`, want: Math.abs(t) }, { ask: `Dreieckspyramide: ${show(Math.abs(t))} : 6`, want: Math.abs(t) / 6, ...T }], done.length); },
    result(v) { const { a, b } = two(v); const t = Math.abs(dot(cross(a, b), vec(v, 'c'))); return `Spat ${s4(t)}, Dreieckspyramide ${s4(t / 6)}`; },
    useOf(v) { const { a, b } = two(v); const n = cross(a, b); const t = Math.abs(dot(n, vec(v, 'c'))); return t === 0 ? 'Volumen 0: Alle drei Kanten liegen flach in einer Ebene.' : `Teilst du durch die Grundfläche ${s4(len(n))}, bekommst du die Höhe ${s4(t / len(n))}.`; },
  },
  {
    id: 'timetable', title: 'Fahrplan einer Geraden', icon: '🚂', district: 'vg', price: 1000,
    works: 'zwei Punkten A und B und einem dritten Punkt, den du prüfen willst',
    drawback: 'sagt bei einem Punkt daneben nicht, wie weit daneben',
    faster: 'Nimm für t die Zeile mit den leichtesten Zahlen und prüf nur noch die anderen.',
    skills: ['vg.line-param'], form: 'Gerade durch A und B, liegt P darauf?',
    inputs: [...fields('a', 'A', ['1', '0', '2']), ...fields('b', 'B', ['3', '4', '2']), ...fields('p', 'P', ['4', '6', '2'])],
    problem: (v) => { const { a, b } = two(v); return zero(minus(b, a)) ? 'A und B sind derselbe Punkt, das gibt keine Gerade.' : undefined; },
    next(v, done) { const { a, b } = two(v); const p = vec(v, 'p'); const u = minus(b, a) as V3; const k = u.findIndex((x) => x !== 0); const t = (p[k]! - a[k]!) / u[k]!; const X = plus(a, times(t, u)); const rest = [0, 1, 2].filter((i) => i !== k); return line([...way(a, b, 'Richtung'),
      { ask: `t aus der Zeile ${AX[k]}: (${show(p[k]!)} − ${par(a[k]!)}) : ${par(u[k]!)}`, want: fix(t) },
      ...rest.map((i) => ({ ask: `Zeile ${AX[i]} mit diesem t: ${show(a[i]!)} + ${par(Math.round(t * 1e4) / 1e4)} · ${par(u[i]!)}`, want: X[i]!, ...T })),
      { ask: `P ist ${text(p)}. Liegt er auf der Geraden?`, want: X.every((x, i) => Math.abs(x - p[i]!) < 1e-6) ? 'ja' : 'nein', options: ['ja', 'nein'] }], done.length); },
    result(v) { const { a, b } = two(v); const p = vec(v, 'p'); const u = minus(b, a); return `x = ${text(a)} + t · ${text(u)}; P liegt ${parallel(minus(p, a), u) ? '' : 'nicht '}darauf`; },
    useOf(v) { const { a, b } = two(v); const p = vec(v, 'p'); const u = minus(b, a); const t = dot(minus(p, a), u) / dot(u, u); return parallel(minus(p, a), u) ? (t >= 0 && t <= 1 ? `t = ${s4(t)} liegt zwischen 0 und 1, also liegt P zwischen A und B.` : `t = ${s4(t)}: P liegt auf der Geraden, aber außerhalb der Strecke von A nach B.`) : `Am nächsten kommt die Gerade dem Punkt P bei t = ${s4(t)}.`; },
  },
  {
    id: 'two-questions', title: 'Zwei Geraden, zwei Fragen', icon: '🔀', district: 'vg', price: 1500,
    works: 'zwei Geraden in Parameterform, auch in der Ebene',
    drawback: 'der Abstand windschiefer Geraden ist ein eigenes Schema',
    faster: 'Sieh dir zuerst die Richtungen an. Sind sie Vielfache, brauchst du kein Gleichungssystem.',
    skills: ['vg.line-line'], form: 'a + r · u und b + s · v',
    inputs: [...fields('a', 'a', ['0', '7', '16']), ...fields('u', 'u', ['1', '-2', '-3']), ...fields('b', 'b', ['6', '-1', '7']), ...fields('v', 'v', ['2', '0', '3'])],
    problem: (v) => { const { u, w } = lines(v); return zero(u) || zero(w) ? 'Eine Richtung ist der Nullvektor.' : undefined; },
    next(v, done) { const q = lines(v); const { a, u, b, w, c } = q; const first: SchemeStep = { ask: `Richtungen ${text(u)} und ${text(w)}: Vielfache voneinander?`, want: q.same ? 'ja' : 'nein', options: ['ja', 'nein'] };
      if (q.same) return line([first, { ask: `Weg von a nach b: ${text(c)}. Ist das auch ein Vielfaches der Richtung?`, want: q.on ? 'ja' : 'nein', options: ['ja', 'nein'], tip: 'Dann liegt der zweite Startpunkt auf der ersten Geraden.' }], done.length);
      const { i, j, skip, r, s, det } = q; const row = (k: number) => `${show(u[k]!)}r ${w[k]! > 0 ? '−' : '+'} ${show(Math.abs(w[k]!))}s = ${show(c[k]!)}`;
      return line([first,
        { ask: `Zwei Zeilen: ${row(i)} und ${row(j)}. Löse nach r auf: (${show(c[i]!)} · ${par(-w[j]! || 0)} + ${par(w[i]!)} · ${par(c[j]!)}) : ${par(det)}`, want: r, ...T, tip: `Die Zahl unten ist ${show(u[i]!)} · ${par(-w[j]! || 0)} + ${par(w[i]!)} · ${par(u[j]!)}.` },
        { ask: `Genauso s: (${show(u[i]!)} · ${par(c[j]!)} − ${par(u[j]!)} · ${par(c[i]!)}) : ${par(det)}`, want: s, ...T },
        { ask: `Probe in der Zeile ${AX[skip]}, links: ${show(a[skip]!)} + ${par(Math.round(r * 1e4) / 1e4)} · ${par(u[skip]!)}`, want: q.left, ...T },
        { ask: `Probe, rechts: ${show(b[skip]!)} + ${par(Math.round(s * 1e4) / 1e4)} · ${par(w[skip]!)}`, want: q.rhs, ...T },
        { ask: 'Passt die Probe?', want: q.hit ? 'ja, Schnittpunkt' : 'nein, windschief', options: ['ja, Schnittpunkt', 'nein, windschief'] }], done.length); },
    result(v) { const q = lines(v); return q.same ? (q.on ? 'Beide Gleichungen beschreiben dieselbe Gerade.' : 'Die Geraden sind parallel.') : q.hit ? `Schnittpunkt ${text(plus(q.a, times(q.r, q.u)))} bei r = ${s4(q.r)}, s = ${s4(q.s)}` : 'Die Geraden sind windschief.'; },
    useOf(v) { const q = lines(v); return q.same ? (q.on ? 'Jeder Punkt der einen liegt auch auf der anderen.' : 'Ihr Abstand ist überall gleich. Du bekommst ihn mit dem Schema „Rohr an Rohr“.') : q.hit ? (Math.abs(q.r - q.s) < 1e-9 ? 'r und s sind gleich: Wären das zwei Fahrzeuge mit gleicher Startzeit, würden sie zusammenstoßen.' : 'r und s sind verschieden: Wären das zwei Fahrzeuge, kämen sie nacheinander an der Kreuzung vorbei.') : 'Es gibt keinen Treffpunkt. Spannend ist jetzt, wie nah sie sich kommen.'; },
  },
  {
    id: 'find-the-nail', title: 'Den Nagel finden', icon: '📌', district: 'vg', price: 1500,
    works: 'drei Punkten, die nicht auf einer Geraden liegen',
    drawback: 'hast du schon zwei Richtungen, setz B = A + erste Richtung und C = A + zweite Richtung',
    faster: 'Liegen die Punkte auf den Achsen bei p, q und r, heißt die Ebene einfach x/p + y/q + z/r = 1.',
    skills: ['vg.plane-param', 'vg.plane-normal'], form: 'Ebene durch A, B und C',
    inputs: [...fields('a', 'A', ['1', '0', '0']), ...fields('b', 'B', ['3', '1', '0']), ...fields('c', 'C', ['0', '2', '4'])],
    problem: (v) => (zero(through(v).n) ? 'Die drei Punkte liegen auf einer Geraden. Durch sie gehen unendlich viele Ebenen.' : undefined),
    next(v, done) { const { A, B, C, u, w, n, d } = through(v); return line([...way(A, B, 'Von A nach B'), ...way(A, C, 'Von A nach C'), ...crossing(u, w, 'Normalenvektor'), { ask: `A einsetzen: ${rows(n, A)}`, want: d }], done.length); },
    result(v) { const { A, u, w, n, d } = through(v); return `${plane(n, d)}; als Parameterform ${text(A)} + r · ${text(u)} + s · ${text(w)}`; },
    useOf(v) { const { n, d } = through(v); const k = primitive(n); const f = n.every((x) => Number.isInteger(x)) ? n.find((x) => x !== 0)! / k.find((x) => x !== 0)! : 1; return `${f !== 1 && Number.isInteger(d / f) ? `Gekürzt: ${plane(k, d / f)}. ` : ''}Setz B und C zur Probe ein. Mit der Gleichung findest du jetzt schnell Schnittpunkte und Abstände.`; },
  },
  {
    id: 'drill-hit', title: 'Wo trifft der Bohrer?', icon: '🛠️', district: 'vg', price: 1400,
    works: 'einer Geraden a + t · u und einer Ebene n₁x + n₂y + n₃z = d',
    drawback: 'steht die Ebene in Parameterform da, brauchst du erst den Normalenvektor',
    faster: 'Ist nur eine Zahl vor x, y, z nicht 0, genügt eine einzige Zeile der Geraden.',
    skills: ['vg.line-plane', 'vg.angles'], form: 'Gerade a + t · u, Ebene mit den Zahlen n₁, n₂, n₃ und d',
    inputs: [...fields('a', 'a', ['1', '1', '5']), ...fields('u', 'u', ['1', '0', '-1']), { key: 'n1', label: 'Zahl vor x', example: '2', empty: '0' }, { key: 'n2', label: 'Zahl vor y', example: '1', empty: '0' }, { key: 'n3', label: 'Zahl vor z', example: '-1', empty: '0' }, { key: 'd', label: 'rechte Seite d', example: '4', empty: '0' }],
    problem(v) { const { u, n, d, na, nu } = drill(v); return zero(u) || zero(n) ? 'Richtung oder Normalenvektor ist der Nullvektor.' : nu === 0 ? (Math.abs(na - d) < 1e-9 ? 'Die Gerade liegt ganz in der Ebene.' : 'Die Gerade läuft parallel zur Ebene und trifft sie nie.') : undefined; },
    next(v, done) { const { a, u, n, d, na, nu, t, S, sin } = drill(v); return line([
      { ask: `Startpunkt einsetzen: ${rows(n, a)}`, want: na }, { ask: `Was steht vor t? ${rows(n, u)}`, want: nu },
      { ask: `t = (${show(d)} − ${par(na)}) : ${par(nu)}`, want: fix(t), ...T },
      ...S.map((x, i) => ({ ask: `Treffpunkt, ${AX[i]}: ${show(a[i]!)} + ${par(Math.round(t * 1e4) / 1e4)} · ${par(u[i]!)}`, want: fix(x), ...T })),
      { ask: `Sinus des Winkels: ${show(Math.abs(nu))} : (${s4(len(n))} · ${s4(len(u))})`, want: fix(sin), tol: 0.006 },
      { ask: 'arcsin davon, in Grad zur Fläche', want: fix(Math.asin(Math.min(1, sin)) / DEG), tol: 0.9 }], done.length); },
    result(v) { const { S, t, sin } = drill(v); return `Treffpunkt ${text(S)} bei t = ${s4(t)}, Winkel zur Fläche ${s1(Math.asin(Math.min(1, sin)) / DEG)}°`; },
    useOf(v) { const { t, u, sin } = drill(v); const w = Math.asin(Math.min(1, sin)) / DEG; return `${t >= 0 ? `Der Weg bis dorthin ist ${s4(t * len(u))} lang.` : 't ist negativ: Der Bohrer müsste rückwärts laufen.'} ${w > 89.95 ? 'Er trifft genau senkrecht auf.' : w < 45 ? 'So flach rutscht er leicht ab, bohr erst vor.' : 'Der Winkel ist steil genug zum Bohren.'}`; },
  },
  {
    id: 'roof-edge', title: 'Die Kante zweier Flächen', icon: '🏠', district: 'vg', price: 1500,
    works: 'zwei Ebenen in Koordinatenform',
    drawback: 'sind die Ebenen parallel, gibt es keine Kante',
    faster: 'Fehlt in einer Gleichung ein Buchstabe, setz eine ihrer Variablen gleich t und drück den Rest damit aus.',
    skills: ['vg.plane-plane'], form: 'n₁x + n₂y + n₃z = d und m₁x + m₂y + m₃z = e',
    inputs: [...(['n', 'm'] as const).flatMap((k, j): SchemeInput[] => [...AX.map((a, i) => ({ key: `${k}${i + 1}`, label: `${j + 1}. Ebene, vor ${a}`, example: [['1', '1', '0'], ['0', '0', '1']][j]![i]!, empty: '0' })), { key: 'de'[j]!, label: `${j + 1}. Ebene, rechts`, example: ['3', '1'][j]!, empty: '0' }])],
    problem(v) { const { n, m, d, e, u } = edge(v); if (zero(n) || zero(m)) return 'In einer Gleichung stehen nur Nullen.'; if (!zero(u)) return undefined; const k = n.findIndex((x) => x !== 0); return Math.abs(d * m[k]! - e * n[k]!) < 1e-9 ? 'Beide Gleichungen beschreiben dieselbe Ebene.' : 'Die Ebenen sind parallel und treffen sich nie.'; },
    next(v, done) { const { n, m, d, e, free, i, j, P } = edge(v); const row = (k: V3, r: number) => `${show(k[i]!)}${AX[i]} ${k[j]! < 0 ? '−' : '+'} ${show(Math.abs(k[j]!))}${AX[j]} = ${show(r)}`; return line([...crossing(n, m, 'Richtung'),
      { ask: `Setz ${AX[free]} = 0. Es bleibt ${row(n, d)} und ${row(m, e)}. Wie groß ist ${AX[i]}?`, want: P[i]!, ...T },
      { ask: `Und ${AX[j]}?`, want: P[j]!, ...T },
      { ask: `Probe in der ersten Ebene: ${n.map((x, k) => `${par(x)} · ${par(Math.round(P[k]! * 1e4) / 1e4)}`).join(' + ')}`, want: d, tol: 0.02 }].map((x): SchemeStep => x), done.length); },
    result(v) { const { u, P } = edge(v); return `Kante: ${text(P)} + t · ${text(u)}`; },
    useOf: () => 'Auf dieser Geraden liegt der Dachfirst oder die Schweißnaht. Schneidest du sie mit einer dritten Fläche, bekommst du die Ecke.',
  },
  {
    id: 'plumb-line', title: 'Einsetzen und teilen', icon: '📏', district: 'vg', price: 1200,
    works: 'einem Punkt und einer Ebene in Koordinatenform',
    drawback: 'für den Abstand zu einer Geraden brauchst du das Kreuzprodukt',
    faster: 'Bei zwei parallelen Ebenen reicht der Unterschied der rechten Seiten, geteilt durch die Länge von n.',
    skills: ['vg.distance'], form: '\\(d=\\frac{|n_1p_1+n_2p_2+n_3p_3-d|}{|\\vec{n}|}\\)',
    inputs: [...fields('p', 'P', ['1', '2', '3']), { key: 'n1', label: 'Zahl vor x', example: '2', empty: '0' }, { key: 'n2', label: 'Zahl vor y', example: '2', empty: '0' }, { key: 'n3', label: 'Zahl vor z', example: '1', empty: '0' }, { key: 'd', label: 'rechte Seite d', example: '0', empty: '0' }],
    problem: (v) => (zero(far(v).n) ? 'Vor x, y und z darf nicht überall 0 stehen.' : undefined),
    next(v, done) { const { p, n, d, top, L, out } = far(v); return line([{ ask: `P einsetzen: ${rows(n, p)} − ${par(d)}`, want: top }, size(n, 'Länge des Normalenvektors'), { ask: `Abstand: ${show(Math.abs(top))} : ${s4(L)}`, want: out, ...T, tip: 'Ein Abstand ist nie negativ.' }], done.length); },
    result: (v) => `Abstand ${s4(far(v).out)}`,
    useOf(v) { const { p, n, top } = far(v); if (top === 0) return 'Der Punkt liegt genau in der Ebene.'; const F = minus(p, times(top / dot(n, n), n)); return `Der nächste Punkt in der Ebene ist ${text(F)}. Gehst du noch einmal so weit, bist du beim Spiegelbild ${text(minus(times(2, F), p))}.`; },
  },
  {
    id: 'pipe-to-pipe', title: 'Rohr an Rohr', icon: '🧵', district: 'vg', price: 1600,
    works: 'zwei Geraden im Raum, windschief oder parallel',
    drawback: 'rechnet mit unendlich langen Rohren, an den Enden kann es anders aussehen',
    faster: 'Liegen beide waagerecht, ist der Abstand einfach der Höhenunterschied.',
    skills: ['vg.skew', 'vg.distance'], form: 'a + r · u und b + s · v, dazu beide Radien zusammen',
    inputs: [...fields('a', 'a', ['0', '0', '0']), ...fields('u', 'u', ['1', '0', '0']), ...fields('b', 'b', ['2', '3', '5']), ...fields('v', 'v', ['0', '1', '0']), { key: 'r', label: 'beide Radien zusammen', example: '0,5', empty: '0' }],
    problem: (v) => { const { u, w } = pipe(v); return zero(u) || zero(w) ? 'Eine Richtung ist der Nullvektor.' : N(v, 'r') < 0 ? 'Radien sind nicht negativ.' : undefined; },
    next(v, done) { const { a, b, u, w, c, flat, k, top, base, out, gap } = pipe(v); const r = N(v, 'r'); return line([...way(a, b, 'Weg von a nach b'),
      { ask: `Richtungen ${text(u)} und ${text(w)}: Vielfache voneinander?`, want: flat ? 'ja, parallel' : 'nein', options: ['ja, parallel', 'nein'] },
      ...(flat ? crossing(c as V3, u, 'Weg × Richtung') : crossing(u, w, 'Kreuzprodukt der Richtungen')),
      flat ? size(k, 'Seine Länge') : { ask: `Weg mal Kreuzprodukt, ohne Vorzeichen: ${rows(c, k)}`, want: top },
      size(flat ? u : k, flat ? 'Länge der Richtung' : 'Länge des Kreuzprodukts'),
      { ask: `Abstand: ${s4(top)} : ${s4(base)}`, want: fix(out), ...T },
      { ask: `Platz dazwischen: ${s4(out)} − ${show(r)}`, want: fix(gap), ...T }], done.length); },
    result: (v) => `Abstand der Mittellinien ${s4(pipe(v).out)}, Platz ${s4(pipe(v).gap)}`,
    useOf(v) { const { gap, out } = pipe(v); return gap > 1e-9 ? 'Die Rohre passen aneinander vorbei. Vergleich den Platz noch mit dem vorgeschriebenen Mindestabstand.' : out < 1e-9 ? 'Die Mittellinien treffen sich. Hier gehört ein Verbindungsstück hin oder eine andere Strecke.' : 'Es wird zu eng: Die Rohre berühren oder durchdringen sich. Eines muss verlegt werden.'; },
  },
];
