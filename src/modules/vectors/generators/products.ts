/** Skalarprodukt, Projektion, Kreuzprodukt, Spatprodukt. */
import { angle, cross, dot, length, minus, parallel, plus, times, triple } from '@core/math/vector';
import { vgBug as B, vgGen, vgSkill } from '../ids';
import { ask, askVec, choose, col, d, de, DEG, dotTex, dp, isWhole, m, ONE, option, P, rd, rootTex, shuffle, type Spec, TRIPLES, TWO, until, V, VALUES, vec } from './common';

const S = (s: string) => [vgSkill(s)];
const list = (v: readonly number[]) => `(${v.map((x) => de(x)).join(' | ')})`;

const dotGen: Spec = {
  id: vgGen('dot'), title: 'Skalarprodukt', skills: S('dot'), difficulties: [1, 2, 3], provokes: [B('dot-as-vector')], ...VALUES,
  makeCore(rng, l) {
    const n = l === 1 ? 2 : 3;
    if (l <= 2) {
      const [a, b] = until(() => { const v = [vec(rng, n), vec(rng, n)] as const; return dot(...v) !== v[0][0]! * v[1][0]! ? v : null; });
      const r = dot(a, b); const parts = a.map((x, i) => x * b[i]!);
      return ask({ instruction: l === 1 ? `Auf eine Kiste wirkt die Kraft ${m(`\\vec{F}=${col(a)}`)} N, während sie sich um ${m(`\\vec{s}=${col(b)}`)} m bewegt. Die Arbeit ist das Skalarprodukt ${m('\\vec{F}\\cdot\\vec{s}')}. Wie groß ist sie in Joule?` : `Rechne das Skalarprodukt von ${m(`\\vec{a}=${col(a)}`)} und ${m(`\\vec{b}=${col(b)}`)} aus.`, find: [{ name: l === 1 ? 'W' : '\\vec{a}\\cdot\\vec{b}', value: r, wrong: [[parts[0]!, 'Das ist erst der Anfang. Zähl alle Teilergebnisse zusammen, heraus kommt eine einzige Zahl.', B('dot-as-vector')], [parts.reduce((s, x) => s + Math.abs(x), 0), 'Achte auf die Vorzeichen: Minus mal plus ergibt minus.'], [a.reduce((s, x) => s + x, 0) * b.reduce((s, x) => s + x, 0), 'Nicht jeder mit jedem. Nur gleiche Zeilen werden malgenommen.']] }], hints: ['Zeile mal Zeile, dann alles addieren.', m(dotTex(a, b))], solution: `${m(`${dotTex(a, b)}=${r}`)}.${r < 0 ? ' Negativ heißt: Die beiden zeigen eher gegeneinander.' : r === 0 ? ' Null heißt: Sie stehen senkrecht aufeinander.' : ''}` });
    }
    const [a, b, s] = until(() => { const [x, y, i] = [vec(rng, 3), vec(rng, 3), rng.int(0, 2)]; if (!x[i] || !y[i] || Math.abs(x[i]!) < 2) return null; const rest = dot(x, y) - x[i]! * y[i]!; return rest !== 0 && rest % x[i]! === 0 ? [x, y, i] as const : null; });
    const rest = dot(a, b) - a[s]! * b[s]!; const k = -rest / a[s]!; const shown = b.map((x, i) => (i === s ? 'k' : x));
    return ask({ instruction: `Zwei Streben ${m(`\\vec{a}=${col(a)}`)} und ${m(`\\vec{b}=${col(shown)}`)} sollen senkrecht aufeinander stehen. Welche Zahl gehört für k hin?`, find: [{ name: 'k', value: k, wrong: [[-k, 'Ein Vorzeichen ist verloren gegangen. Die Summe muss 0 ergeben.'], [0, 'Nicht jeder Eintrag muss 0 sein. Die Summe aller drei Teilergebnisse muss 0 sein.', B('dot-as-vector')]] }], hints: ['Senkrecht heißt: Skalarprodukt gleich 0.', m(`${rest}${a[s]! < 0 ? '' : '+'}${a[s]}\\cdot k=0`)], solution: `${m(`${a[s]}\\cdot k=${-rest}`)}, also ${m(`k=${k}`)}.` });
  },
};

const perp: Spec = {
  id: vgGen('perp'), title: 'Spitz, rechtwinklig oder stumpf?', skills: S('dot'), difficulties: [1, 2, 3], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const n = l === 1 ? 2 : 3; const want = rng.int(0, 2);
    const [a, b] = until(() => { const v = [vec(rng, n, -5, 6), vec(rng, n, -5, 6)] as const; const s = Math.sign(dot(...v)); return s === [1, 0, -1][want] && !parallel(...v) ? v : null; });
    const r = dot(a, b); const A = vec(rng, 3, -3, 5);
    const ask3 = l === 3 ? `Ein Blech hat die Ecken ${P('A', A)}, ${P('B', plus(A, a))} und ${P('C', plus(A, b))}. Was für ein Winkel ist in der Ecke A?` : `Zwei Streben zeigen in die Richtungen ${V(a)} und ${V(b)}. Was für ein Winkel liegt dazwischen?`;
    return choose({ instruction: ask3, options: shuffle(rng, [
      option('Spitz, kleiner als 90°', want === 0, want === 0 ? `Richtig. Das Skalarprodukt ${r} ist positiv.` : `Dafür müsste das Skalarprodukt positiv sein. Es ist ${de(r)}.`),
      option('Genau 90°', want === 1, want === 1 ? 'Richtig. Das Skalarprodukt ist 0.' : `Dafür müsste das Skalarprodukt 0 sein. Es ist ${de(r)}.`),
      option('Stumpf, größer als 90°', want === 2, want === 2 ? `Richtig. Das Skalarprodukt ${de(r)} ist negativ.` : `Dafür müsste das Skalarprodukt negativ sein. Es ist ${de(r)}.`),
    ]), explanation: `${l === 3 ? `Die Wege von A aus sind ${list(a)} und ${list(b)}. ` : ''}${m(`${dotTex(a, b)}=${r}`)}. Positiv heißt spitz, 0 heißt rechter Winkel, negativ heißt stumpf.` });
  },
};

const vecAngle: Spec = {
  id: vgGen('vec-angle'), title: 'Winkel zwischen Vektoren', skills: S('dot'), difficulties: [3, 4, 5], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const n = l === 3 ? 2 : 3; const [a, b] = until(() => { const v = [vec(rng, n, -5, 6), vec(rng, n, -5, 6)] as const; return parallel(...v) || dot(...v) === 0 ? null : v; });
    const w = angle(a, b); const c = dot(a, b) / (length(a) * length(b)); const A = vec(rng, 3, -3, 5);
    const q = (v: readonly number[]) => d(dot(v, v));
    return ask({
      instruction: (l === 5 ? `Eine dreieckige Platte hat die Ecken ${P('A', A)}, ${P('B', plus(A, a))} und ${P('C', plus(A, b))}. Wie groß ist der Winkel bei A in Grad?` : `Zwei Seile ziehen in die Richtungen ${m(`\\vec{a}=${col(a)}`)} und ${m(`\\vec{b}=${col(b)}`)}. Welchen Winkel bilden sie, in Grad?`) + ` ${ONE}`,
      find: [{ name: l === 5 ? '\\alpha' : '\\varphi', value: rd(w, 1), tolerance: 0.11, wrong: [[rd(180 - w, 1), 'Ein Vorzeichen beim Skalarprodukt ist verloren gegangen, oder ein Pfeil zeigt falsch herum.'], [rd(c, 2), 'Das ist erst der Kosinus. Mit arccos wird daraus der Winkel.']] }],
      hints: [l === 5 ? 'Beide Pfeile müssen in A beginnen: von A nach B und von A nach C.' : 'Skalarprodukt geteilt durch beide Längen ergibt den Kosinus des Winkels.', `${l === 5 ? `${m(`\\overrightarrow{AB}=${col(a)}`)}, ${m(`\\overrightarrow{AC}=${col(b)}`)}. ` : ''}Skalarprodukt ${de(dot(a, b))}, Längen ${m(`\\sqrt{${q(a)}}`)} und ${m(`\\sqrt{${q(b)}}`)}.`],
      solution: `${m(`\\cos\\varphi=\\frac{${d(dot(a, b))}}{\\sqrt{${q(a)}}\\cdot\\sqrt{${q(b)}}}\\approx ${d(c, 4)}`)}, der Winkel ist rund ${de(w, 1)}°.`,
    });
  },
};

const components: Spec = {
  id: vgGen('components'), title: 'Kraft in Komponenten zerlegen', skills: S('project'), difficulties: [1, 2, 3], provokes: [B('force-sin-cos')], ...VALUES,
  makeCore(rng, l) {
    const swap = 'Sinus und Kosinus sind vertauscht. Die Komponente, an der der Winkel anliegt, bekommt den Kosinus.';
    if (l === 1) {
      const [F, w] = [rng.int(2, 30) * 10, rng.pick([15, 20, 25, 30, 35, 40, 50, 55, 60, 65, 70])]; const [x, y] = [F * Math.cos(w * DEG), F * Math.sin(w * DEG)];
      return ask({ instruction: `Ein Seil zieht mit ${F} N schräg nach oben, ${w}° gegen den Boden. Wie groß ist der waagerechte Anteil, wie groß der senkrechte, in Newton? ${TWO}`, find: [{ name: 'F_x', value: rd(x, 2), tolerance: 0.021, wrong: [[rd(y, 2), swap, B('force-sin-cos')]] }, { name: 'F_y', value: rd(y, 2), tolerance: 0.021, wrong: [[rd(x, 2), swap, B('force-sin-cos')]] }], hints: ['Die Kraft ist die Hypotenuse. Der waagerechte Anteil liegt am Winkel an.', `${m(`F_x=${F}\\cdot\\cos ${w}°`)}, ${m(`F_y=${F}\\cdot\\sin ${w}°`)}.`], solution: `${m(`F_x\\approx ${d(x, 2)}`)} N und ${m(`F_y\\approx ${d(y, 2)}`)} N. Probe: ${m('\\sqrt{F_x^2+F_y^2}')} ergibt wieder ${F}.` });
    }
    if (l === 2) {
      const [G, w] = [rng.int(5, 80) * 10, rng.pick([5, 8, 10, 12, 15, 20, 25, 30, 35])]; const [h, n] = [G * Math.sin(w * DEG), G * Math.cos(w * DEG)];
      return ask({ instruction: `Eine Kiste mit ${G} N Gewicht steht auf einer ${w}° geneigten Rampe. Mit welcher Kraft zieht es sie die Rampe hinunter, und wie stark drückt sie senkrecht auf die Rampe? Beides in Newton. ${TWO}`, find: [{ name: 'F_H', value: rd(h, 2), tolerance: 0.021, wrong: [[rd(n, 2), 'Bei einer flachen Rampe zieht es kaum hinunter. Hier gehört der Sinus hin.', B('force-sin-cos')]] }, { name: 'F_N', value: rd(n, 2), tolerance: 0.021, wrong: [[rd(h, 2), 'Bei einer flachen Rampe drückt fast das ganze Gewicht auf sie. Hier gehört der Kosinus hin.', B('force-sin-cos')]] }], hints: ['Denk dir die Rampe fast flach: Dann rutscht kaum etwas, und fast das ganze Gewicht drückt auf die Rampe.', `${m(`F_H=${G}\\cdot\\sin ${w}°`)}, ${m(`F_N=${G}\\cdot\\cos ${w}°`)}.`], solution: `Hangabtrieb ${m(`F_H\\approx ${d(h, 2)}`)} N, Druck auf die Rampe ${m(`F_N\\approx ${d(n, 2)}`)} N. Hier ist der Winkel an der Seite, die senkrecht auf die Rampe zeigt, darum sind Sinus und Kosinus gegenüber dem Seil getauscht.` });
    }
    const t = rng.pick(TRIPLES); const k = rng.pick([1, 10, 100]); const [x, y] = (rng.chance(0.5) ? [t[0], t[1]] : [t[1], t[0]]).map((v) => v * k) as [number, number]; const w = Math.atan2(y, x) / DEG;
    return ask({ instruction: `An einem Haken ziehen ${x} N nach rechts und ${y} N nach oben. Wie groß ist die Kraft insgesamt in Newton, und unter welchem Winkel zur Waagerechten zieht sie, in Grad? Runde den Winkel auf eine Stelle.`, find: [{ name: 'F', value: t[2] * k, wrong: [[x + y, 'Beide ziehen in verschiedene Richtungen. Hier hilft Pythagoras.']] }, { name: '\\alpha', value: rd(w, 1), tolerance: 0.11, wrong: [[rd(90 - w, 1), 'Das ist der Winkel zur Senkrechten.', B('force-sin-cos')]] }], hints: ['Die beiden Kräfte bilden ein rechtwinkliges Dreieck, die Gesamtkraft ist die lange Seite.', `${m(`F=\\sqrt{${x}^2+${y}^2}`)}, ${m(`\\tan\\alpha=\\frac{${y}}{${x}}`)}.`], solution: `${m(`F=${t[2] * k}`)} N, α rund ${de(w, 1)}°.` });
  },
};

const project: Spec = {
  id: vgGen('project'), title: 'Projektion auf eine Richtung', skills: S('project'), difficulties: [3, 4, 5], provokes: [B('proj-square')], ...VALUES,
  makeCore(rng, l) {
    const n = l === 5 ? 3 : 2;
    const [a, b, k] = until(() => { const v = [vec(rng, n, -8, 9), vec(rng, n, -4, 4)] as const; const bb = dot(v[1], v[1]); const q = dot(...v) / bb; return bb > 1 && (n > 2 || v[1].every((x) => x !== 0)) && q !== 0 && (isWhole(q) || (isWhole(2 * q) && v[1].every((x) => isWhole(x * q)))) && !parallel(...v) ? [v[0], v[1], q] as const : null; });
    const r = times(k, b); const rest = minus(a, r); const bb = dot(b, b);
    const once = b.map((x) => rd((dot(a, b) / Math.sqrt(bb)) * x, 4));
    const bad = 'Du musst durch die Länge im Quadrat teilen, also durch b mal b.';
    const vectors = [{ name: '\\vec{a}_b', value: r, wrong: [[once, bad, 'proj-square'], [times(dot(a, b), b), 'Hier fehlt das Teilen ganz.']] as const }, ...(l >= 4 ? [{ name: '\\vec{a}_\\perp', value: rest, wrong: [[minus(r, a), 'Andersherum: die ganze Kraft minus den Anteil in Richtung b.']] as const }] : [])];
    return askVec({ instruction: l === 3 ? `Eine Kraft ${m(`\\vec{a}=${col(a)}`)} wirkt auf einen Schlitten, der nur in Richtung ${m(`\\vec{b}=${col(b)}`)} gleiten kann. Welcher Teil der Kraft zeigt in diese Richtung?` : `Zerleg die Kraft ${m(`\\vec{a}=${col(a)}`)} in einen Teil entlang der Strebe ${m(`\\vec{b}=${col(b)}`)} und einen Teil senkrecht dazu.`, vectors, hints: ['Skalarprodukt von a und b, geteilt durch b mal b, und das mal den Vektor b.', m(`\\frac{\\vec{a}\\cdot\\vec{b}}{\\vec{b}\\cdot\\vec{b}}=\\frac{${d(dot(a, b))}}{${bb}}=${d(k)}`)], solution: `${m(`\\vec{a}_b=${dp(k)}\\cdot ${col(b)}=${col(r)}`)}.${l >= 4 ? ` Der Rest ist ${m(`${col(a)}-${col(r)}=${col(rest)}`)}. Probe: Rest mal b ergibt 0.` : ''}` });
  },
};

const crossRows = (a: readonly number[], b: readonly number[]): string => [[1, 2], [2, 0], [0, 1]].map(([i, j]) => `${dp(a[i!]!)}\\cdot ${dp(b[j!]!)}-${dp(a[j!]!)}\\cdot ${dp(b[i!]!)}`).join('\\\\');
const crossGen: Spec = {
  id: vgGen('cross'), title: 'Kreuzprodukt', skills: S('cross'), difficulties: [1, 2, 3], provokes: [B('cross-middle-sign')], ...VALUES,
  makeCore(rng, l) {
    const few = (v: readonly number[]) => v.filter((x) => x === 0).length === 1;
    const [a, b] = until(() => { const v = l === 1 ? [vec(rng, 3, 0, 4), vec(rng, 3, 0, 4)] as const : [vec(rng, 3, -4, 5), vec(rng, 3, -4, 5)] as const; return cross(v[0], v[1])[1] !== 0 && (l !== 1 || (few(v[0]) && few(v[1]))) ? v : null; });
    const n = cross(a, b); const A = vec(rng, 3, -3, 5);
    const wrong = [[[n[0], -n[1], n[2]], 'In der mittleren Zeile ist das Vorzeichen falsch. Dort geht es von unten nach oben: drittes mal erstes minus erstes mal drittes.', 'cross-middle-sign'], [times(-1, n), 'Die Reihenfolge ist vertauscht. Der Vektor zeigt genau in die Gegenrichtung.', 'cross-commutes'], [a.map((x, i) => x * b[i]!), 'Gleiche Zeilen malnehmen gehört zum Skalarprodukt. Hier zählen gerade die anderen beiden Zeilen.']] as const;
    const hints = ['Deck die Zeile zu, die du ausrechnest, und nimm die beiden anderen über Kreuz mal. In der mittleren Zeile dreht sich die Reihenfolge um.', `${l === 3 ? `${m(`\\overrightarrow{AB}=${col(a)}`)}, ${m(`\\overrightarrow{AC}=${col(b)}`)}. ` : ''}Oben: ${m(`${dp(a[1]!)}\\cdot ${dp(b[2]!)}-${dp(a[2]!)}\\cdot ${dp(b[1]!)}`)}.`] as const;
    const solution = `${m(`\\begin{pmatrix}${crossRows(a, b)}\\end{pmatrix}=${col(n)}`)}. Probe: Mal a und mal b muss jeweils 0 ergeben.`;
    if (l === 3) return askVec({ instruction: `Eine Platte geht durch ${P('A', A)}, ${P('B', plus(A, a))} und ${P('C', plus(A, b))}. Ein Bohrer soll senkrecht auf ihr stehen. Gib eine Richtung für ihn an.`, vectors: [{ name: '\\vec{n}', value: n, wrong: [wrong[0]] }], hints, solution: `${solution} Jedes Vielfache davon ist auch richtig, nur nicht der Nullvektor.`, more: { free: { kind: 'multiple', cols: [0] } } });
    return askVec({ instruction: l === 1 ? `Rechne das Kreuzprodukt ${m(`${col(a)}\\times ${col(b)}`)} aus.` : `An einem Schraubenschlüssel mit dem Hebel ${m(`\\vec{r}=${col(a)}`)} zieht die Kraft ${m(`\\vec{F}=${col(b)}`)}. Das Drehmoment ist ${m('\\vec{M}=\\vec{r}\\times\\vec{F}')}. Rechne es aus.`, vectors: [{ name: l === 1 ? '\\vec{a}\\times\\vec{b}' : '\\vec{M}', value: n, wrong }], hints, solution });
  },
};

const crossArea: Spec = {
  id: vgGen('cross-area'), title: 'Flächen mit dem Kreuzprodukt', skills: S('cross'), difficulties: [3, 4, 5], provokes: [B('triangle-half')], ...VALUES,
  makeCore(rng, l) {
    const [a, b] = until(() => { const v = [vec(rng, 3, -4, 5), vec(rng, 3, -4, 5)] as const; const k = length(cross(v[0], v[1])); return k > 2 && (l !== 3 || isWhole(k)) ? v : null; });
    const n = cross(a, b); const F = length(n); const A = vec(rng, 3, -3, 5);
    const half = 'Ein Dreieck ist nur die Hälfte des Parallelogramms.';
    const hints = ['Die Länge des Kreuzprodukts ist die Fläche des Parallelogramms.', `${m(`\\overrightarrow{AB}\\times\\overrightarrow{AC}=${col(n)}`)}, Länge ${m(`\\sqrt{${d(dot(n, n))}}`)}.`] as const;
    if (l === 3) return ask({ instruction: `Ein Segeltuch hat die Form eines Dreiecks. Zwei seiner Kanten sind ${m(`\\vec{a}=${col(a)}`)} und ${m(`\\vec{b}=${col(b)}`)}, in Metern. Wie viele Quadratmeter Tuch sind das?`, find: [{ name: 'A', value: F / 2, wrong: [[F, half, B('triangle-half')]] }], hints: [hints[0], m(`|\\vec{a}\\times\\vec{b}|=\\left|${col(n)}\\right|=${d(F)}`)], solution: `${m(`\\frac{1}{2}\\cdot ${d(F)}=${d(F / 2)}`)} m².` });
    const base = length(a);
    return ask({ instruction: `Ein Blech hat die Ecken ${P('A', A)}, ${P('B', plus(A, a))} und ${P('C', plus(A, b))}, in Metern. Wie groß ist seine Fläche in m²?${l === 5 ? ' Und wie weit ist die Ecke C von der Kante AB entfernt, in Metern?' : ''} ${TWO}`, find: [{ name: 'A', value: rd(F / 2, 2), tolerance: 0.011, wrong: [[rd(F, 2), half, B('triangle-half')]] }, ...(l === 5 ? [{ name: 'h', value: rd(F / base, 2), tolerance: 0.011, wrong: [[rd(F / 2 / base, 2), 'Fläche ist Grundseite mal Höhe durch 2. Nach der Höhe umgestellt steht die doppelte Fläche oben.', B('triangle-half')]] as const }] : [])], hints, solution: `${m(`A=\\frac{1}{2}\\sqrt{${d(dot(n, n))}}\\approx ${d(F / 2, 2)}`)}.${l === 5 ? ` Die Kante AB ist ${m(rootTex(a))} lang, rund ${de(base, 2)}. ${m(`h=\\frac{2A}{|\\overrightarrow{AB}|}\\approx ${d(F / base, 2)}`)}.` : ''}` });
  },
};

const tripleGen: Spec = {
  id: vgGen('triple'), title: 'Spatprodukt und Rauminhalt', skills: S('triple'), difficulties: [1, 2, 3, 4], provokes: [], ...VALUES,
  makeCore(rng, l) {
    if (l === 1) {
      const n = vec(rng, 3, -5, 6); const c = vec(rng, 3, -5, 6); const r = dot(n, c);
      return ask({ instruction: `Von einem schiefen Kasten kennst du schon ${m(`\\vec{a}\\times\\vec{b}=${col(n)}`)}. Die dritte Kante ist ${m(`\\vec{c}=${col(c)}`)}. Wie groß ist das Spatprodukt ${m('(\\vec{a}\\times\\vec{b})\\cdot\\vec{c}')}, und welches Volumen hat der Kasten?`, find: [{ name: '(\\vec{a}\\times\\vec{b})\\cdot\\vec{c}', value: r, wrong: [[-r, 'Achte auf die Vorzeichen.']] }, { name: 'V', value: Math.abs(r), wrong: [[r, 'Ein Volumen ist nie negativ. Nimm den Betrag.']] }], hints: ['Es fehlt nur noch ein Skalarprodukt. Das Volumen ist sein Betrag.', m(dotTex(n, c))], solution: `${m(`${dotTex(n, c)}=${r}`)}, also ${m(`V=${Math.abs(r)}`)}.` });
    }
    const [a, b, c] = until(() => { const v = l === 2 ? [[rng.int(1, 6), 0, 0], [rng.int(-3, 4), rng.int(1, 6), 0], [rng.int(-3, 4), rng.int(-3, 4), rng.int(1, 6)]] as const : [vec(rng, 3, -3, 4), vec(rng, 3, -3, 4), vec(rng, 3, -3, 4)] as const; const t = triple(v[0], v[1], v[2]); return t !== 0 && Math.abs(t) < 200 ? v : null; });
    const n = cross(a, b); const t = dot(n, c);
    if (l <= 3) return ask({ instruction: `Ein schiefer Kasten wird von den Kanten ${m(`\\vec{a}=${col(a)}`)}, ${m(`\\vec{b}=${col(b)}`)} und ${m(`\\vec{c}=${col(c)}`)} aufgespannt, in dm. Welches Volumen hat er in Litern?`, find: [{ name: 'V', value: Math.abs(t), wrong: [[t, 'Ein Volumen ist nie negativ. Nimm den Betrag.'], [rd(length(a) * length(b) * length(c), 2), 'Länge mal Breite mal Höhe stimmt nur, wenn alle Kanten senkrecht aufeinander stehen.']] }], hints: ['Erst das Kreuzprodukt von a und b, dann das Skalarprodukt mit c.', m(`\\vec{a}\\times\\vec{b}=${col(n)}`)], solution: `${m(`${col(n)}\\cdot ${col(c)}=${t}`)}, also ${Math.abs(t)} Liter.` });
    // Höhe, Volumen gegeben oder eben
    const [u, v, w, s] = until(() => { const q = [vec(rng, 3, -3, 4), vec(rng, 3, -3, 4)] as const; const N = cross(...q); const i = rng.int(0, 2); const e = vec(rng, 3, -4, 4); if (!N[i]) return null; const rest = dot(N, e) - N[i]! * e[i]!; return rest !== 0 && rest % N[i]! === 0 ? [q[0], q[1], e.map((x, j) => (j === i ? -rest / N[i]! : x)), i] as const : null; });
    const N = cross(u, v);
    return ask({ instruction: `Die Streben ${V(u)}, ${V(v)} und ${V(w.map((x, i) => (i === s ? 'k' : x)))} beginnen im selben Punkt und sollen flach in einer Ebene liegen. Welche Zahl gehört für k hin?`, find: [{ name: 'k', value: w[s]!, wrong: [[-w[s]!, 'Ein Vorzeichen ist verloren gegangen.']] }], hints: ['Flach heißt: Der aufgespannte Kasten hat das Volumen 0.', `${m(`${col(u)}\\times ${col(v)}=${col(N)}`)}. Mal dem dritten Vektor muss 0 herauskommen.`], solution: `${m(`${col(N)}\\cdot ${col(w.map((x, i) => (i === s ? 'k' : x)))}=0`)} ergibt ${m(`k=${d(w[s]!)}`)}.` });
  },
};

const tetra: Spec = {
  id: vgGen('tetra'), title: 'Volumen einer Dreieckspyramide', skills: S('triple'), difficulties: [3, 4, 5], provokes: [B('tetra-third')], ...VALUES,
  makeCore(rng, l) {
    const [a, b, c] = until(() => { const v = [vec(rng, 3, -4, 5), vec(rng, 3, -4, 5), vec(rng, 3, -4, 5)] as const; const t = Math.abs(triple(...v)); return t > 0 && t < 250 && t % 6 === 0 ? v : null; });
    const t = Math.abs(triple(a, b, c)); const A = vec(rng, 3, -3, 4); const V6 = t / 6; const N = cross(a, b);
    const wrong = [[t / 3, 'Ein Drittel gehört zur Pyramide mit Parallelogramm als Boden. Der Boden ist hier ein Dreieck, also noch einmal die Hälfte.', B('tetra-third')], [t, 'Das ist der ganze Kasten. Eine Dreieckspyramide ist nur ein Sechstel davon.']] as const;
    const hints = ['Spatprodukt der drei Kanten, davon ein Sechstel.', `${m(`\\vec{a}\\times\\vec{b}=${col(N)}`)}, mal ${m('\\vec{c}')} ergibt ${d(dot(N, c))}.`] as const;
    if (l === 3) return ask({ instruction: `Eine Dreieckspyramide hat von einer Ecke aus die Kanten ${m(`\\vec{a}=${col(a)}`)}, ${m(`\\vec{b}=${col(b)}`)} und ${m(`\\vec{c}=${col(c)}`)}. Welches Volumen hat sie?`, find: [{ name: 'V', value: V6, wrong }], hints, solution: `${m(`V=\\frac{1}{6}\\cdot ${t}=${d(V6)}`)}.` });
    const pts = `${P('A', A)}, ${P('B', plus(A, a))}, ${P('C', plus(A, b))} und ${P('D', plus(A, c))}`;
    const ground = length(N) / 2;
    return ask({ instruction: `Ein Gerüstknoten hat die Ecken ${pts}, in Metern. Welches Volumen schließt er ein, in m³?${l === 5 ? ' Und wie hoch steht D über der Fläche ABC, in Metern? Runde die Höhe auf zwei Stellen.' : ''}`, find: [{ name: 'V', value: V6, wrong }, ...(l === 5 ? [{ name: 'h', value: rd(t / length(N), 2), tolerance: 0.011, wrong: [[rd(V6 / ground, 2), 'Bei der Pyramide gilt Volumen gleich ein Drittel Grundfläche mal Höhe. Die 3 gehört nach oben.']] as const }] : [])], hints: ['Alle drei Kanten von A aus: nach B, nach C, nach D. Dann das Spatprodukt, davon ein Sechstel.', `Kanten: ${V(a)}, ${V(b)}, ${V(c)}.`], solution: `${m(`V=\\frac{1}{6}\\cdot ${t}=${d(V6)}`)}.${l === 5 ? ` Die Grundfläche ist ${m(`\\frac{1}{2}\\sqrt{${d(dot(N, N))}}\\approx ${d(ground, 2)}`)}, also ${m(`h=\\frac{3V}{A}\\approx ${d(t / length(N), 2)}`)}.` : ''}` });
  },
};
export const PRODUCT_GENERATORS: readonly Spec[] = [dotGen, perp, vecAngle, components, project, crossGen, crossArea, tripleGen, tetra];
