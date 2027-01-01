/** Ebenen: Normalen- und Koordinatenform, Schnitte, Winkel und Abstände. */
import { gridCore } from '@core/learning/generator/grid';
import { angle, cross, dot, length, minus, parallel, plus, primitive, times } from '@core/math/vector';
import type { Rng, TaskCore } from '@core/learning/types';
import { vgBug as B, vgGen, vgSkill } from '../ids';
import { ALL, ask, askVec, choose, col, d, de, DEG, dotTex, dp, isWhole, lineTex, m, nz, ONE, option, P, planeParTex, planeTex, quad, rd, rootTex, shuffle, type Spec, TWO, until, V, VALUES, vec } from './common';

const S = (s: string) => [vgSkill(s)];
const line = { free: { kind: 'line', cols: [0, 1] } } as const;
const plane = { free: { kind: 'plane', cols: [0, 1, 2] } } as const;
const asDir = 'Die Zahlen vor x, y und z bilden den Normalenvektor. Er steht senkrecht auf der Ebene und liegt nicht in ihr.';
const eq = (n: readonly number[], e: number) => `${planeTex(n)}=${d(e)}`;
/** Ebenengleichung ax+by+cz=d als vier Felder; jedes Vielfache zählt. */
const askPlane = (t: { instruction: string; n: readonly number[]; d: number; wrong: readonly (readonly [readonly number[], string, string?])[]; hints: readonly [string, string]; solution: string }): TaskCore =>
  gridCore({ instruction: `${t.instruction} Gesucht sind a, b, c und d in ${m('ax+by+cz=d')}. Jedes Vielfache der Gleichung zählt.`, rowHeads: ['a', 'b', 'c', 'd'], cols: [{ head: '', values: [...t.n, t.d], wrong: t.wrong.map(([w, text, bug]) => (bug ? ([w, text, B(bug)] as const) : ([w, text] as const))) }], hints: t.hints, solution: t.solution, frame: false, more: { free: { kind: 'multiple', cols: [0], text: 'Das ist noch nicht diese Ebene. Setz zur Probe einen bekannten Punkt ein.', zero: 'Vor x, y und z darf nicht überall 0 stehen.' } } });
const normal = (rng: Rng, k = 4): number[] => until(() => { const n = vec(rng, 3, -k, k + 1); return n.every((x, i) => x === primitive(n)[i]) ? n : null; });

const planeCoord: Spec = {
  id: vgGen('plane-coord'), title: 'Koordinatenform aufstellen', skills: S('plane-normal'), difficulties: ALL, provokes: [], ...VALUES,
  makeCore(rng, l) {
    const n = normal(rng); const A = until(() => { const a = vec(rng, 3, -4, 6); return dot(n, a) && !parallel(a, n) ? a : null; }); const e = dot(n, A);
    const swap = [[...A, dot(A, n)], 'Die Zahlen vor x, y und z kommen vom Normalenvektor, nicht vom Punkt.', 'normal-as-direction'] as const;
    if (l === 1) return ask({ instruction: `Eine Fläche hat den Normalenvektor ${m(`\\vec{n}=${col(n)}`)} und geht durch ${P('A', A)}. Ihre Gleichung beginnt mit ${m(`${planeTex(n)}=d`)}. Welche Zahl ist d?`, find: [{ name: 'd', value: e, wrong: [[0, 'Das wäre die parallele Ebene durch den Ursprung.'], [-e, 'Rechts steht das Skalarprodukt selbst, ohne Minus.']] }], hints: ['Der Punkt A muss die Gleichung erfüllen. Setz ihn ein.', m(dotTex(n, A))], solution: `${m(`d=${dotTex(n, A)}=${e}`)}, also ${m(eq(n, e))}.` });
    if (l === 2) return askPlane({ instruction: `Ein Dach ist durch ${m(`\\left(\\vec{x}-${col(A)}\\right)\\cdot ${col(n)}=0`)} beschrieben. Schreib es in Koordinatenform.`, n, d: e, wrong: [swap], hints: ['Vorn steht der Normalenvektor, rechts das Skalarprodukt aus Normalenvektor und Punkt.', m(`d=${dotTex(n, A)}`)], solution: `${m(eq(n, e))}.` });
    const [u, v] = until(() => { const t = [vec(rng, 3, -3, 4), vec(rng, 3, -3, 4)] as const; const N = cross(...t); return length(N) && length(N) < 40 && dot(N, A) ? t : null; });
    const N0 = cross(u, v); const N = primitive(N0); const D = dot(N, A);
    const mid = [N0[0], -N0[1], N0[2]]; const bad = [[...u, dot(u, A)], 'Das ist eine Richtung in der Ebene. Vor x, y und z gehört der Vektor, der senkrecht auf beiden Richtungen steht.', 'normal-as-direction'] as const;
    const midBug = [[...mid, dot(mid, A)], 'In der mittleren Zeile des Kreuzprodukts ist das Vorzeichen falsch.', 'cross-middle-sign'] as const;
    if (l === 3) return askPlane({ instruction: `Eine geneigte Fläche liegt in der Ebene ${m(planeParTex(A, u, v))}.`, n: N, d: D, wrong: [bad, midBug], hints: ['Der Normalenvektor ist das Kreuzprodukt der beiden Richtungen. Danach den Startpunkt einsetzen.', m(`${col(u)}\\times ${col(v)}=${col(N0)}`)], solution: `Normalenvektor ${V(N0)}${N.some((x, i) => x !== N0[i]) ? `, gekürzt ${V(N)}` : ''}, Startpunkt eingesetzt ergibt ${d(D)}. Also ${m(eq(N, D))}.` });
    if (l === 4) return askPlane({ instruction: `Eine Platte geht durch ${P('A', A)}, ${P('B', plus(A, u))} und ${P('C', plus(A, v))}.`, n: N, d: D, wrong: [bad, midBug], hints: ['Zwei Wege von A aus, daraus das Kreuzprodukt, dann A einsetzen.', `${m(`\\overrightarrow{AB}=${col(u)}`)}, ${m(`\\overrightarrow{AC}=${col(v)}`)}, Kreuzprodukt ${V(N0)}.`], solution: `${m(eq(N, D))}. Probe: Alle drei Punkte müssen die Gleichung erfüllen.` });
    const [k, x] = until(() => { const t = [normal(rng, 3), nz(rng, -6, 6)] as const; return t[0].every((y) => y !== 0) ? t : null; }); const M = Math.abs(k[0]! * k[1]! * k[2]!) * Math.sign(x);
    const pts = [0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === j ? M / k[i]! : 0))) as [number[], number[], number[]];
    return askVec({ instruction: `Eine Fräse braucht die Ebene ${m(eq(k, M))} als Startpunkt mit zwei Richtungen. Gib eine Parameterform an. Viele Schreibweisen sind richtig.`, vectors: [{ name: '\\vec{p}', value: pts[0] }, { name: '\\vec{u}', value: minus(pts[1], pts[0]), wrong: [[k, asDir, 'normal-as-direction']] }, { name: '\\vec{v}', value: minus(pts[2], pts[0]) }], more: plane, hints: ['Such drei Punkte in der Ebene. Am leichtesten setzt du jeweils zwei Koordinaten auf 0.', `Zum Beispiel ${P('A', pts[0])} und ${P('B', pts[1])}.`], solution: `Mit ${P('A', pts[0])}, ${P('B', pts[1])}, ${P('C', pts[2])}: ${m(planeParTex(pts[0], minus(pts[1], pts[0]), minus(pts[2], pts[0])))}.` });
  },
};

const normalRead: Spec = {
  id: vgGen('normal-read'), title: 'Was steckt in der Ebenengleichung?', skills: S('plane-normal'), difficulties: [1, 2], provokes: [B('normal-as-direction')], ...VALUES,
  makeCore(rng, l) {
    const n = normal(rng); const e = nz(rng, -9, 12);
    if (l === 1) {
      const inside = until(() => { const v = vec(rng, 3, -3, 4); const [x, y] = [n.findIndex((k) => k !== 0), 0]; void y; const rest = dot(n, v) - n[x]! * v[x]!; return rest % n[x]! === 0 ? v.map((q, i) => (i === x ? -rest / n[x]! : q)) : null; });
      const out = until(() => { const v = vec(rng, 3, -4, 5); return dot(n, v) && !parallel(n, v) ? v : null; });
      return choose({ instruction: `Ein Bohrer soll senkrecht auf die Fläche ${m(eq(n, e))} treffen. In welche Richtung muss er zeigen?`, options: shuffle(rng, [option(V(n), true, 'Richtig. Die Zahlen vor x, y und z bilden den Vektor, der senkrecht aus der Ebene heraussteht.'), option(V(inside), false, 'Diese Richtung liegt in der Ebene. Der Bohrer würde an der Fläche entlangschrammen.', 'normal-as-direction'), option(V(out), false, 'Diese Richtung trifft die Fläche schräg.')]), explanation: `Ablesen genügt: Aus ${m(eq(n, e))} wird ${m(`\\vec{n}=${col(n)}`)}. Die Zahl rechts sagt nur, wo die Ebene liegt.` });
    }
    const par = rng.chance(0.5); const k = rng.pick([2, 3, -1, -2]);
    const u = par ? until(() => { const v = vec(rng, 3, -4, 5); const x = n.findIndex((q) => q !== 0); const rest = dot(n, v) - n[x]! * v[x]!; const w = v.map((q, i) => (i === x ? -rest / n[x]! : q)); return rest % n[x]! === 0 && length(w) ? w : null; }) : times(k, n);
    return choose({ instruction: `Ein Draht verläuft in Richtung ${V(u)}. Wie liegt er zur Platte ${m(eq(n, e))}?`, options: shuffle(rng, [option('Parallel zur Platte', par, par ? 'Richtig. Er steht senkrecht auf dem Normalenvektor, also läuft er an der Platte entlang.' : 'Er ist parallel zum Normalenvektor. Der zeigt aber senkrecht aus der Platte heraus.', par ? undefined : 'normal-as-direction'), option('Senkrecht zur Platte', !par, par ? 'Das Skalarprodukt mit dem Normalenvektor ist 0. Er steht senkrecht auf der Normalen, nicht auf der Platte.' : 'Richtig. Er zeigt in dieselbe Richtung wie der Normalenvektor.', par ? 'normal-as-direction' : undefined), option('Schräg zur Platte', false, 'Vergleich die Richtung mit dem Normalenvektor: Hier ist sie entweder ein Vielfaches oder steht senkrecht darauf.')]), explanation: `Der Normalenvektor ist ${V(n)}. ${par ? `${m(`${dotTex(n, u)}=0`)}, also verläuft der Draht parallel zur Platte.` : `Die Richtung ist das ${m(String(k))}-Fache davon, also steht der Draht senkrecht auf der Platte.`}` });
  },
};

/** Gerade und Ebene mit ganzem Schnittpunkt. */
const hitting = (rng: Rng, simple: boolean) => until(() => {
  const n = simple ? vec(rng, 3, 0, 3) : normal(rng, 3); const [a, u, t] = [vec(rng, 3, -4, 6), vec(rng, 3, -3, 4), nz(rng, -4, 4)]; const un = dot(n, u);
  if (!un || !length(n) || parallel(n, u)) return null; const X = plus(a, times(t, u)); return X[0] === t || t === 1 ? null : { n, a, u, t, X, e: dot(n, X), un };
});
const hit: Spec = {
  id: vgGen('hit-plane'), title: 'Schnittpunkt von Gerade und Ebene', skills: S('line-plane'), difficulties: [2, 3, 4, 5], provokes: [B('t-as-answer')], ...VALUES,
  makeCore(rng, l) {
    const { n, a, u, t, X, e, un } = hitting(rng, l === 2);
    const wrong = [[[t, t, t], 'Das ist erst t. Setz es in die Gerade ein, dann bekommst du den Punkt.', 't-as-answer'], [times(t, u), 'Der Startpunkt der Geraden fehlt noch.']] as const;
    const g = m(lineTex(a, u));
    const solve = `${m(`${d(dot(n, a))}${un < 0 ? '' : '+'}${d(un)}\\cdot t=${d(e)}`)}, also ${m(`t=${t}`)}.`;
    const hints = ['Setz die drei Zeilen der Geraden für x, y und z in die Ebenengleichung ein. Dann bleibt nur t übrig.', solve] as const;
    if (l <= 3) return askVec({ instruction: l === 2 ? `Ein Bohrer läuft entlang ${g}. Die Fläche liegt in der Ebene ${m(eq(n, e))}. In welchem Punkt trifft er sie?` : `Ein Roboterarm schweißt entlang ${g}. Wo durchstößt er die Platte ${m(eq(n, e))}?`, vectors: [{ name: 'S', value: X, wrong }], hints, solution: `${solve} Eingesetzt in die Gerade: ${P('S', X)}. Probe: S erfüllt auch die Ebenengleichung.` });
    if (l === 4) {
      const [v, w] = until(() => { const i = n.findIndex((q) => q !== 0); const o = [0, 1, 2].filter((q) => q !== i) as [number, number]; const mk = (q: number): number[] => { const r = [0, 0, 0]; r[o[q]!] = n[i]!; r[i] = -n[o[q]!]!; return r; }; return [mk(0), mk(1)] as const; });
      const p = plus(X, plus(times(nz(rng, -2, 2), primitive(v)), times(nz(rng, -2, 2), primitive(w))));
      return askVec({ instruction: `Ein Lichtstrahl verläuft entlang ${g}. Ein Spiegel liegt in der Ebene ${m(planeParTex(p, primitive(v), primitive(w)))}. Wo trifft der Strahl auf?`, vectors: [{ name: 'S', value: X, wrong }], hints: ['Mach aus der Parameterform zuerst eine Koordinatenform. Danach ist es nur noch Einsetzen.', `${m(eq(n, e))}, dann ${solve}`], solution: `Koordinatenform ${m(eq(n, e))}. ${solve} Also ${P('S', X)}.` });
    }
    // Lotfußpunkt und Spiegelpunkt
    const [N, F, k] = [normal(rng, 2), vec(rng, 3, -4, 5), nz(rng, -3, 3)]; const Q = plus(F, times(k, N)); const R = minus(F, times(k, N)); const E = dot(N, F);
    return askVec({ instruction: `Ein Sensor sitzt in ${P('P', Q)}. Vom Sensor aus geht ein Lot auf die Wand ${m(eq(N, E))}. Wo trifft es auf (F), und wo erscheint das Spiegelbild P′ hinter der Wand?`, vectors: [{ name: 'F', value: F, wrong: [[[-k, -k, -k], 'Das ist erst t. Setz es in die Lotgerade ein.', 't-as-answer'], [times(-k, N), 'Der Startpunkt P fehlt noch.']] }, { name: "P'", value: R, wrong: [[F, 'Bis zur Wand ist es nur der halbe Weg. Geh noch einmal genauso weit.']] }], hints: ['Das Lot startet in P und läuft in Richtung des Normalenvektors. Für das Spiegelbild gehst du doppelt so weit.', `${m(lineTex(Q, N))} trifft die Wand bei ${m(`t=${-k}`)}.`], solution: `Lot ${m(lineTex(Q, N))}, Wand bei ${m(`t=${-k}`)}: ${P('F', F)}. Mit ${m(`t=${-2 * k}`)} kommst du zu ${P('P′', R)}.` });
  },
};

const linePlanePos: Spec = {
  id: vgGen('line-plane-pos'), title: 'Gerade und Ebene: treffen, parallel oder drin?', skills: S('line-plane'), difficulties: [1, 2, 3], provokes: [B('normal-as-direction')], ...VALUES,
  makeCore(rng, l) {
    const hi = [3, 4][l - 1] ?? 6; const n = normal(rng, l === 1 ? 2 : 3); const kind = rng.int(0, 2);
    const u = kind === 0 ? until(() => { const v = vec(rng, 3, -hi, hi); return dot(n, v) ? v : null; }) : until(() => { const v = vec(rng, 3, -hi, hi); const i = n.findIndex((q) => q !== 0); const rest = dot(n, v) - n[i]! * v[i]!; const w = v.map((q, j) => (j === i ? -rest / n[i]! : q)); return rest % n[i]! === 0 && length(w) ? w : null; });
    const a = vec(rng, 3, -hi, hi); const e = dot(n, a) + (kind === 1 ? nz(rng, -5, 5) : kind === 0 ? rng.int(-5, 5) : 0);
    const r = dot(n, u);
    return choose({ instruction: `Eine Strebe verläuft entlang ${m(lineTex(a, u))}, eine Platte liegt in ${m(eq(n, e))}. Wie liegen sie zueinander?`, options: shuffle(rng, [
      option('Die Strebe durchstößt die Platte in einem Punkt', kind === 0, kind === 0 ? 'Richtig.' : 'Richtung mal Normalenvektor ergibt 0. Die Strebe kommt der Platte nie näher.', kind === 0 ? undefined : 'normal-as-direction'),
      option('Sie läuft parallel an der Platte entlang', kind === 1, kind === 1 ? 'Richtig.' : kind === 0 ? `Dafür müsste Richtung mal Normalenvektor 0 ergeben. Es ist ${de(r)}.` : 'Fast: Der Startpunkt erfüllt die Gleichung der Ebene, also liegt sie sogar darin.', kind === 0 ? 'normal-as-direction' : undefined),
      option('Sie liegt ganz in der Platte', kind === 2, kind === 2 ? 'Richtig.' : kind === 0 ? `Dafür müsste Richtung mal Normalenvektor 0 ergeben. Es ist ${de(r)}.` : 'Die Richtung passt, aber der Startpunkt erfüllt die Gleichung der Ebene nicht.'),
    ]), explanation: `${m(`\\vec{n}\\cdot\\vec{u}=${dotTex(n, u)}=${r}`)}. ${kind === 0 ? 'Nicht 0, also gibt es genau einen Schnittpunkt.' : `Das ist 0, also parallel. Der Startpunkt ergibt ${m(`${dotTex(n, a)}=${d(dot(n, a))}`)}, rechts steht ${de(e)}. ${kind === 2 ? 'Das passt, die Strebe liegt in der Platte.' : 'Das passt nicht, die Strebe läuft daneben her.'}`}` });
  },
};

const planeCut: Spec = {
  id: vgGen('plane-cut'), title: 'Schnittgerade zweier Ebenen', skills: S('plane-plane'), difficulties: [2, 3, 4, 5], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const any = 'Jeder Punkt und jedes Vielfache der Richtung zählen.';
    const X = vec(rng, 3, -4, 6);
    const [n, k] = l === 2 ? (() => { const i = rng.int(0, 2); const e = [0, 1, 2].map((j) => (j === i ? 1 : 0)); return [[0, 1, 2].map((j) => (j === i ? 0 : rng.int(1, 3))), e] as const; })() : until(() => { const t = l === 3 ? [normal(rng, 3).map((x, i) => (i === 2 ? 0 : x)), normal(rng, 3)] as const : [normal(rng, 3), normal(rng, 3)] as const; return !length(t[0]) || parallel(...t) || (l > 3 && t.some((v) => v.some((x) => x === 0))) ? null : t; });
    const u = primitive(cross(n, k)); const [e, f] = [dot(n, X), dot(k, X)];
    if (l < 5) return askVec({ instruction: `Zwei Dachflächen liegen in den Ebenen ${m(eq(n, e))} und ${m(eq(k, f))}. Sie treffen sich in einer Kante. Stell ihre Gerade auf. ${any}`, vectors: [{ name: '\\vec{p}', value: X }, { name: '\\vec{u}', value: u, wrong: [[n, asDir, 'normal-as-direction'], [k, asDir, 'normal-as-direction']] }], more: line, hints: ['Setz eine Koordinate gleich t und drück die anderen beiden damit aus. Oder: Die Richtung ist das Kreuzprodukt der beiden Normalenvektoren.', `Richtung: ${m(`${col(n)}\\times ${col(k)}=${col(cross(n, k))}`)}. Für einen Punkt setzt du eine Koordinate auf 0 oder probierst kleine Zahlen.`], solution: `Zum Beispiel ${m(lineTex(X, u))}. Probe: Der Punkt erfüllt beide Gleichungen, und die Richtung steht senkrecht auf beiden Normalenvektoren.` });
    const q = until(() => { const v = normal(rng, 3); return dot(v, u) ? v : null; });
    return askVec({ instruction: `In einer Dachecke treffen sich drei Flächen: ${m(eq(n, e))}, ${m(eq(k, f))} und ${m(eq(q, dot(q, X)))}. Wo liegt die Ecke?`, vectors: [{ name: 'S', value: X, wrong: [[u, 'Das ist die Richtung der Kante zwischen den ersten beiden Flächen, nicht die Ecke.']] }], hints: ['Drei Gleichungen, drei Unbekannte. Mit dem Gauß-Verfahren kommst du sicher durch.', `Die Kante der ersten beiden Flächen hat die Richtung ${V(u)}.`], solution: `${P('S', X)}. Zwei Flächen treffen sich in einer Kante, erst die dritte macht daraus eine Ecke.` });
  },
};

const planePos: Spec = {
  id: vgGen('plane-pos'), title: 'Wie liegen zwei Ebenen zueinander?', skills: S('plane-plane'), difficulties: [1, 2, 3], provokes: [B('planes-point')], ...VALUES,
  makeCore(rng, l) {
    const n = normal(rng, l + 1); const e = nz(rng, -5, 7); const kind = rng.int(0, 2); const k = l === 1 ? rng.pick([2, 3]) : rng.pick([2, 3, 4, -1, -2, -3]);
    const [n2, f] = kind === 0 ? until(() => { const v = l === 3 ? times(k, n).map((x, i) => (i === 2 ? x + nz(rng, -1, 1) : x)) : normal(rng, l + 1); return parallel(v, n) ? null : [v, nz(rng, -9, 9)] as const; }) : [times(k, n), k * e + (kind === 1 ? nz(rng, -4, 4) : 0)] as const;
    return choose({ instruction: `Zwei Platten liegen in den Ebenen ${m(eq(n, e))} und ${m(eq(n2, f))}. Was haben sie gemeinsam?`, options: shuffle(rng, [
      option('Eine gemeinsame Gerade', kind === 0, kind === 0 ? 'Richtig.' : 'Die Normalenvektoren sind Vielfache voneinander. Dann können sie sich nicht in einer Kante treffen.'),
      option('Nichts, sie sind parallel', kind === 1, kind === 1 ? 'Richtig.' : kind === 0 ? 'Dafür müssten die Normalenvektoren Vielfache voneinander sein.' : 'Auch die Zahl rechts passt zum selben Vielfachen. Es ist dieselbe Ebene.'),
      option('Alles, es ist dieselbe Ebene', kind === 2, kind === 2 ? 'Richtig.' : kind === 0 ? 'Dafür müssten die Normalenvektoren Vielfache voneinander sein.' : 'Links passt das Vielfache, rechts nicht.'),
      option('Genau einen Punkt', false, 'Das gibt es bei zwei Ebenen nie. Zwei Wände treffen sich in einer Kante.', 'planes-point'),
    ]), explanation: `Normalenvektoren ${V(n)} und ${V(n2)}. ${kind === 0 ? 'Sie sind keine Vielfachen voneinander, also treffen sich die Ebenen in einer Geraden.' : `Der zweite ist das ${m(String(k))}-Fache des ersten. Rechts müsste dann ${de(k * e)} stehen, da steht ${de(f)}. ${kind === 1 ? 'Also parallel.' : 'Also dieselbe Ebene.'}`}` });
  },
};

const angleLines: Spec = {
  id: vgGen('angle-lines'), title: 'Winkel zwischen zwei Geraden', skills: S('angles'), difficulties: [2, 3], provokes: [B('angle-obtuse')], ...VALUES,
  makeCore(rng, l) {
    const n = l === 2 ? 2 : 3; const [u, v] = until(() => { const t = [vec(rng, n, -4, 5), vec(rng, n, -4, 5)] as const; return dot(...t) < 0 && !parallel(...t) ? t : null; });
    const big = angle(u, v); const w = 180 - big; const s = `\\sqrt{${d(dot(u, u))}}\\cdot\\sqrt{${d(dot(v, v))}}`;
    return ask({ instruction: l === 2 ? `Zwei Wege kreuzen sich. Der eine verläuft in Richtung ${V(u)}, der andere in Richtung ${V(v)}. Wie groß ist der Schnittwinkel in Grad? ${ONE}` : (() => { const a = vec(rng, 3, -4, 5); return `Zwei Rohre schneiden sich in ${P('A', a)}. Sie verlaufen entlang ${m(lineTex(a, u, 'r'))} und ${m(lineTex(a, v, 's'))}. Wie groß ist der Schnittwinkel in Grad? ${ONE}`; })(), find: [{ name: '\\alpha', value: rd(w, 1), tolerance: 0.11, wrong: [[rd(big, 1), 'Der Schnittwinkel ist immer der kleinere der beiden Winkel. Nimm oben den Betrag.', B('angle-obtuse')]] }], hints: ['Skalarprodukt der Richtungen, oben mit Betragsstrichen, geteilt durch beide Längen.', m(`\\cos\\alpha=\\frac{|${d(dot(u, v))}|}{${s}}`)], solution: `${m(`\\cos\\alpha=\\frac{${d(-dot(u, v))}}{${s}}\\approx ${d(Math.cos(w * DEG), 4)}`)}, also rund ${de(w, 1)}°.` });
  },
};

const anglePlane: Spec = {
  id: vgGen('angle-plane'), title: 'Winkel mit Ebenen', skills: S('angles'), difficulties: [3, 4, 5], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const [n, u] = until(() => { const t = [normal(rng, 3), vec(rng, 3, -4, 5)] as const; const c = Math.abs(dot(...t)) / (length(t[0]) * length(t[1])); return c > 0.1 && c < 0.97 && Math.abs(c - Math.SQRT1_2) > 0.02 ? t : null; });
    const c = Math.abs(dot(n, u)) / (length(n) * length(u)); const s = `\\sqrt{${d(dot(n, n))}}\\cdot\\sqrt{${d(dot(u, u))}}`; const [asin, acos] = [Math.asin(c) / DEG, Math.acos(c) / DEG]; const top = `|${d(dot(n, u))}|`;
    if (l === 4) { const [e, f] = [rng.int(-6, 9), rng.int(-6, 9)]; const k = primitive(u); return ask({ instruction: `Zwei Dachflächen liegen in ${m(eq(n, e))} und ${m(eq(k, f))}. Unter welchem Winkel schneiden sie sich, in Grad? ${ONE}`, find: [{ name: '\\alpha', value: rd(acos, 1), tolerance: 0.11, wrong: [[rd(asin, 1), 'Der Sinus gehört zu Gerade und Ebene. Bei zwei Ebenen nimmst du den Kosinus.'], [rd(180 - acos, 1), 'Der Schnittwinkel ist der kleinere. Nimm oben den Betrag.', B('angle-obtuse')]] }], hints: ['Der Winkel zwischen zwei Ebenen ist der Winkel zwischen ihren Normalenvektoren.', m(`\\cos\\alpha=\\frac{|${d(dot(n, k))}|}{\\sqrt{${d(dot(n, n))}}\\cdot\\sqrt{${d(dot(k, k))}}}`)], solution: `Normalenvektoren ${V(n)} und ${V(k)}. ${m(`\\cos\\alpha\\approx ${d(c, 4)}`)}, also rund ${de(acos, 1)}°.` }); }
    const find = [{ name: '\\alpha', value: rd(asin, 1), tolerance: 0.11, wrong: [[rd(acos, 1), 'Das ist der Winkel zum Normalenvektor. Zur Fläche fehlt der Rest auf 90°, darum steht hier der Sinus.', B('angle-complement')]] as const }];
    if (l === 3) return ask({ instruction: `Ein Bohrer in Richtung ${m(`\\vec{u}=${col(u)}`)} trifft auf die Fläche ${m(eq(n, rng.int(-6, 9)))}. Unter welchem Winkel zur Fläche bohrt er, in Grad? ${ONE}`, find, hints: ['Das Skalarprodukt misst den Winkel zum Normalenvektor. Für den Winkel zur Fläche nimmst du den Sinus.', m(`\\sin\\alpha=\\frac{${top}}{${s}}`)], solution: `${m(`\\sin\\alpha\\approx ${d(c, 4)}`)}, also rund ${de(asin, 1)}°.` });
    const [A, p, q] = until(() => { const t = [vec(rng, 3, -3, 4), vec(rng, 3, -3, 4), vec(rng, 3, -3, 4)] as const; const N = cross(t[1], t[2]); const k = Math.abs(dot(N, u)) / ((length(N) || 1) * length(u)); return length(N) && k > 0.1 && k < 0.97 && Math.abs(k - Math.SQRT1_2) > 0.02 ? t : null; });
    const N = cross(p, q); const k = Math.abs(dot(N, u)) / (length(N) * length(u)); const [x, y] = [Math.asin(k) / DEG, Math.acos(k) / DEG];
    return ask({ instruction: `Ein Solarmodul hat die Ecken ${P('A', A)}, ${P('B', plus(A, p))} und ${P('C', plus(A, q))}. Die Sonnenstrahlen kommen in Richtung ${V(u)}. Unter welchem Winkel zur Modulfläche treffen sie auf, in Grad? ${ONE}`, find: [{ name: '\\alpha', value: rd(x, 1), tolerance: 0.11, wrong: [[rd(y, 1), 'Das ist der Winkel zum Normalenvektor. Zur Fläche fehlt der Rest auf 90°.', B('angle-complement')]] }], hints: ['Zuerst brauchst du den Normalenvektor: Kreuzprodukt aus zwei Kanten.', `${m(`\\vec{n}=${col(N)}`)}, dann der Sinus.`], solution: `${m(`\\vec{n}=${col(N)}`)}, ${m(`\\sin\\alpha\\approx ${d(k, 4)}`)}, also rund ${de(x, 1)}°. Am meisten Strom gibt es bei 90°.` });
  },
};

const notNormed = 'Das ist noch nicht der Abstand. Teil durch die Länge des Normalenvektors, sonst misst du mit einem gedehnten Maßband.';
const distPlane: Spec = {
  id: vgGen('dist-plane'), title: 'Abstand von einer Ebene', skills: S('distance'), difficulties: [1, 2, 3, 4], provokes: [B('distance-not-normed')], ...VALUES,
  makeCore(rng, l) {
    const { v: n, len } = quad(rng, l === 1 ? 7 : 11); const [Q, k] = [vec(rng, 3, -4, 6), rng.int(1, 6)];
    if (l <= 2) {
      const raw = l === 1 ? len * k : until(() => { const x = rng.int(1, 60); return x % len ? x : null; }); const sign = rng.pick([1, -1]); const e = dot(n, Q) - sign * raw;
      return ask({ instruction: l === 1 ? `Eine Lampe hängt in ${P('P', Q)} vor der schrägen Wand ${m(eq(n, e))}. Wie weit ist sie von der Wand entfernt, in Metern?` : `Eine Bohrerspitze steht in ${P('P', Q)}. Wie weit ist es auf dem kürzesten Weg bis zur Fläche ${m(eq(n, e))}? ${TWO}`, find: [{ name: 'd', value: l === 1 ? k : rd(raw / len, 2), ...(l === 1 ? {} : { tolerance: 0.011 }), wrong: [[raw, notNormed, B('distance-not-normed')], [rd((-sign * raw) / len, 2), 'Ein Abstand ist nie negativ. Nimm den Betrag.'], [rd(raw / len ** 2, 2), 'Nur einmal durch die Länge teilen, nicht durch ihr Quadrat.']] }], hints: ['Bring alles auf eine Seite, setz den Punkt ein, nimm den Betrag und teil durch die Länge des Normalenvektors.', m(`\\frac{|${dotTex(n, Q)}-${dp(e)}|}{${len}}`)], solution: `Oben kommt ${raw} heraus, der Normalenvektor ist ${len} lang: ${m(`\\frac{${raw}}{${len}}${l === 1 ? '=' : '\\approx '}${d(raw / len, 2)}`)}.` });
    }
    if (l === 3) {
      const [e, sign] = [rng.int(-20, 20), rng.pick([1, -1])]; const f = e + sign * len * k;
      return ask({ instruction: `Zwei parallele Glasscheiben liegen in ${m(eq(n, e))} und ${m(eq(n, f))}. Wie groß ist der Abstand zwischen ihnen?`, find: [{ name: 'd', value: k, wrong: [[len * k, notNormed, B('distance-not-normed')], [-k, 'Ein Abstand ist nie negativ.']] }], hints: ['Links steht dasselbe. Der Unterschied rechts, geteilt durch die Länge des Normalenvektors, ist der Abstand.', `Unterschied ${len * k}, Länge ${len}.`], solution: `${m(`\\frac{|${d(e)}-${dp(f)}|}{${len}}=${k}`)}.` });
    }
    const e = rng.int(-20, 20); const [lo, hi] = [e - len * k, e + len * k];
    return ask({ instruction: `Eine Putzschicht soll überall genau ${k} cm Abstand von der Wand ${m(eq(n, e))} haben, alle Maße in cm. Ihre Ebene heißt ${m(`${planeTex(n)}=d`)}. Welche beiden Werte kommen für d infrage? Den kleineren zuerst.`, find: [{ name: 'd_1', value: lo, wrong: [[e - k, notNormed.replace('Teil durch', 'Denk an'), B('distance-not-normed')], [hi, 'Das ist der größere Wert.']] }, { name: 'd_2', value: hi, wrong: [[e + k, 'Die Zahl rechts ändert sich um Abstand mal Länge des Normalenvektors.', B('distance-not-normed')]] }], hints: ['Der Unterschied rechts ist Abstand mal Länge des Normalenvektors. Auf jeder Seite der Wand liegt eine solche Ebene.', `${m(`${k}\\cdot ${len}=${k * len}`)}.`], solution: `${m(`${d(e)}-${k * len}=${d(lo)}`)} und ${m(`${d(e)}+${k * len}=${d(hi)}`)}.` });
  },
};

const distLine: Spec = {
  id: vgGen('dist-line'), title: 'Abstand von einer Geraden', skills: S('distance'), difficulties: [3, 4, 5], provokes: [B('distance-not-normed')], ...VALUES,
  makeCore(rng, l) {
    const [a, u, t, w] = until(() => { const x = [vec(rng, 3, -4, 5), vec(rng, 3, -2, 3), l === 5 ? nz(rng, -3, 3) : rng.int(-2, 3), vec(rng, 3, -6, 6)] as const; return !isWhole(length(x[1])) && length(x[1]) > 1 && length(x[1]) < 6 && dot(x[1], x[3]) === 0 && (l !== 3 || isWhole(length(x[3]))) ? x : null; });
    const F = plus(a, times(t, u)); const Q = plus(F, w); const AP = minus(Q, a); const c = cross(AP, u); const r = length(w); const raw = rd(length(c), 2);
    const g = m(lineTex(a, u)); const wrong = [[raw, 'Das ist die Fläche des Parallelogramms. Teil durch die Länge der Richtung, dann bleibt die Höhe übrig.', B('distance-not-normed')], ...(t ? [[rd(length(AP), 2), 'Das ist der Weg zum Startpunkt der Geraden, nicht der kürzeste.'] as const] : [])] as const;
    const hints = ['Kreuzprodukt aus dem Weg vom Startpunkt zu P und der Richtung. Seine Länge, geteilt durch die Länge der Richtung, ist der Abstand.', `${m(`${col(AP)}\\times ${col(u)}=${col(c)}`)}, Länge der Richtung ${m(rootTex(u))}.`] as const;
    if (l < 5) return ask({ instruction: l === 3 ? `Eine Hochspannungsleitung verläuft entlang ${g}, in Metern. Wie weit ist der Punkt ${P('P', Q)} von ihr entfernt?` : `Ein Rohr verläuft entlang ${g}, in Metern. Wie nah kommt ihm die Ecke ${P('P', Q)} eines Schranks? ${TWO}`, find: [{ name: 'd', value: rd(r, 2), tolerance: 0.011, wrong }], hints, solution: `${m(`\\frac{\\sqrt{${d(dot(c, c))}}}{\\sqrt{${d(dot(u, u))}}}${isWhole(r) ? '=' : '\\approx '}${d(r, 2)}`)} m.` });
    return gridCore({ instruction: `Von ${P('P', Q)} soll ein möglichst kurzer Anschluss zur Leitung ${g} gelegt werden. In welchem Punkt F trifft er die Leitung?`, rowHeads: ['x', 'y', 'z'], cols: [{ head: 'F', values: F, wrong: [[a, 'Das ist der Startpunkt der Geraden. Dort steht der Anschluss nicht senkrecht auf der Leitung.'], [times(t, u), 'Der Startpunkt fehlt noch.'], [plus(a, times(dot(AP, u), u)), 'Teil durch die Länge der Richtung im Quadrat.', B('distance-not-normed')]] }], hints: ['Der kürzeste Weg steht senkrecht auf der Leitung. Projizier den Weg vom Startpunkt zu P auf die Richtung.', m(`t=\\frac{${col(AP)}\\cdot ${col(u)}}{${dot(u, u)}}=${t}`)], solution: `${m(`t=${t}`)}, also ${P('F', F)}. Der Anschluss ist ${m(`\\sqrt{${d(dot(w, w))}}`)} lang, rund ${de(r, 2)}.` });
  },
};

const skewDist: Spec = {
  id: vgGen('skew-dist'), title: 'Abstand windschiefer Geraden', skills: S('skew'), difficulties: [2, 3, 4, 5], provokes: [B('distance-not-normed')], ...VALUES,
  makeCore(rng, l) {
    const [u, v, k] = until(() => { const t = l === 2 ? [[rng.int(1, 4), rng.int(-3, 3), 0], [rng.int(-3, 3), rng.int(1, 4), 0]] as const : [vec(rng, 3, -3, 4), vec(rng, 3, -3, 4)] as const; const N = cross(t[0], t[1]); const L = length(N); return L > 1.5 && L < (l === 3 ? 40 : 14) && (l !== 3 || isWhole(L)) ? [t[0], t[1], rng.int(1, 5)] as const : null; });
    const N0 = cross(u, v); const N = primitive(N0); const L = length(N); const whole = isWhole(L);
    const a = vec(rng, 3, -4, 5); const w = plus(times(whole ? k : rng.int(1, 2), N), plus(times(rng.int(-2, 2), u), times(rng.int(-2, 2), v))); const b = plus(a, w); const raw = Math.abs(dot(w, N)); const r = raw / L;
    const [g, h] = [m(lineTex(a, u, 'r')), m(lineTex(b, v, 's'))]; const hints = ['Ein Vektor, der auf beiden Richtungen senkrecht steht, ist das Kreuzprodukt. Den Weg zwischen den Startpunkten projizierst du darauf.', `${m(`\\vec{n}=${col(N0)}`)}${N.some((x, i) => x !== N0[i]) ? `, gekürzt ${V(N)}` : ''}, Weg ${V(w)}.`] as const;
    const wrong = [...(Math.abs(raw - r) > 0.02 ? [[raw, notNormed, B('distance-not-normed')] as const] : [[raw * 2, notNormed, B('distance-not-normed')] as const]), [rd(length(w), 2), 'Das ist der Abstand der Startpunkte. Kürzer geht es fast immer.']] as const;
    const sol = `${m(`\\frac{|${dotTex(w, N)}|}{${whole ? d(L) : `\\sqrt{${d(dot(N, N))}}`}}${isWhole(r) ? '=' : '\\approx '}${d(r, 2)}`)}`;
    if (l < 5) return ask({ instruction: `${l === 2 ? 'Eine Brücke und eine Straße darunter verlaufen' : 'Zwei Rohre verlaufen'} entlang ${g} und ${h}, in Metern. Wie groß ist der kleinste Abstand ihrer Mittellinien?${isWhole(r) ? '' : ` ${TWO}`}`, find: [{ name: 'd', value: rd(r, 2), ...(isWhole(r) ? {} : { tolerance: 0.011 }), wrong }], hints, solution: `${sol} m.` });
    const [p, q] = until(() => { const t = [rng.int(1, 8) / 10, rng.int(1, 8) / 10] as const; return Math.abs(t[0] + t[1] - r) > 0.02 && rd(t[0] + t[1], 2) !== rd(r, 2) ? t : null; }); const gap = rd(r, 2) - p - q;
    return ask({ instruction: `Zwei Rohre verlaufen entlang ${g} und ${h}, in Metern. Das erste hat ${m(d(p))} m Radius, das zweite ${m(d(q))} m. Wie groß ist der Abstand der Mittellinien, und wie viel Platz bleibt zwischen den Rohren? Ein negativer Wert heißt: Sie stoßen zusammen. ${TWO}`, find: [{ name: 'd', value: rd(r, 2), tolerance: 0.011, wrong }, { name: '\\text{Platz}', value: rd(gap, 2), tolerance: 0.012, wrong: [[rd(r, 2), 'Die Rohre sind dick. Zieh beide Radien ab.'], [rd(r - 2 * p - 2 * q, 2), 'Gegeben sind Radien, nicht Durchmesser. Jeder zählt nur einmal.']] }], hints, solution: `${sol} m, minus ${de(p)} m und ${de(q)} m bleiben ${de(gap, 2)} m. ${gap > 0 ? 'Die Rohre kommen aneinander vorbei.' : 'So stoßen sie zusammen, eines muss verlegt werden.'}` });
  },
};

const skewOrNot: Spec = {
  id: vgGen('skew-or-not'), title: 'Kein Schnittpunkt: parallel oder windschief?', skills: S('skew'), difficulties: [1, 2], provokes: [B('skew-parallel')], ...VALUES,
  makeCore(rng, l) {
    const par = rng.chance(0.4); const hi = l === 1 ? 3 : 5; const u = until(() => { const v = vec(rng, 3, -hi, hi); return length(v) > 1 ? v : null; });
    const v = par ? times(rng.pick(l === 1 ? [2, 3] : [-3, -2, -1, 2, 3]), u) : until(() => { const w = l === 1 ? vec(rng, 3, -hi, hi) : u.map((x, i) => (i === rng.int(0, 2) ? x + nz(rng, -2, 2) : x)).map((x) => 2 * x); return parallel(w, u) ? null : w; });
    return choose({ instruction: `Zwei Leitungen im Raum haben keinen gemeinsamen Punkt. Sie verlaufen in die Richtungen ${V(u)} und ${V(v)}. Was folgt daraus?`, options: shuffle(rng, [option('Sie sind parallel', par, par ? 'Richtig. Die zweite Richtung ist ein Vielfaches der ersten.' : 'Im Raum reicht „kein Schnittpunkt“ dafür nicht. Die Richtungen sind keine Vielfachen voneinander.', par ? undefined : 'skew-parallel'), option('Sie sind windschief', !par, par ? 'Dafür müssten die Richtungen verschieden sein. Hier ist die zweite ein Vielfaches der ersten.' : 'Richtig. Wie eine Brücke über einer Straße.', par ? 'skew-parallel' : undefined), option('Das geht nicht, irgendwo müssen sie sich treffen', false, 'Im Raum können zwei Geraden übereinander vorbeilaufen.')]), explanation: par ? `${V(v)} ist ein Vielfaches von ${V(u)}. Gleiche Richtung und kein gemeinsamer Punkt heißt parallel.` : 'Die Richtungen sind keine Vielfachen voneinander. Kein gemeinsamer Punkt und verschiedene Richtungen heißt windschief.' });
  },
};

export const PLANE_GENERATORS: readonly Spec[] = [planeCoord, normalRead, hit, linePlanePos, planeCut, planePos, angleLines, anglePlane, distPlane, distLine, skewDist, skewOrNot];
