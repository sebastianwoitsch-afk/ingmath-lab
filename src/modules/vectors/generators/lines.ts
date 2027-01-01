/** Geraden und Ebenen in Parameterform, Lage zweier Geraden. */
import { cross, dot, length, minus, parallel, plus, times } from '@core/math/vector';
import { vgBug as B, vgGen, vgSkill } from '../ids';
import { ask, askVec, choose, col, dp, lineTex, m, nz, option, P, planeParTex, shuffle, type Spec, until, V, VALUES, vec } from './common';

const S = (s: string) => [vgSkill(s)];
const ANY = 'Viele Schreibweisen sind richtig: jeder Punkt der Geraden und jedes Vielfache der Richtung.';
const line = { free: { kind: 'line', cols: [0, 1] } } as const;
const plane = { free: { kind: 'plane', cols: [0, 1, 2] } } as const;
const asDir = 'Das ist ein Punkt, keine Richtung. Die Richtung ist der Weg von einem Punkt zum anderen.';

const lineTwo: Spec = {
  id: vgGen('line-two'), title: 'Gerade aufstellen', skills: S('line-param'), difficulties: [1, 2, 3, 5], provokes: [B('points-as-direction')], ...VALUES,
  makeCore(rng, l) {
    const n = l === 1 ? 2 : 3;
    const [A, C] = until(() => { const v = [vec(rng, n, -5, 7), vec(rng, n, -5, 7)] as const; return parallel(v[0], v[1]) || parallel(minus(v[1], v[0]), v[1]) ? null : v; });
    const u = minus(C, A);
    if (l <= 2) return askVec({ instruction: l === 1 ? `Ein Rohr läuft auf dem Plan gerade durch ${P('A', A)} und ${P('B', C)}. Stell die Gerade auf: ein Punkt und eine Richtung. ${ANY}` : `Ein Roboterarm bohrt gerade von ${P('A', A)} nach ${P('B', C)}. Stell die Bohrgerade ${m('\\vec{x}=\\vec{p}+t\\cdot\\vec{u}')} auf. ${ANY}`, vectors: [{ name: '\\vec{p}', value: A }, { name: '\\vec{u}', value: u, wrong: [[C, asDir, 'points-as-direction']] }], more: line, hints: ['Nimm A als Punkt. Die Richtung ist der Weg von A nach B.', m(`\\overrightarrow{AB}=${col(u)}`)], solution: `Zum Beispiel ${m(lineTex(A, u))}. Bei ${m('t=0')} bist du in A, bei ${m('t=1')} in B.` });
    const D = until(() => { const v = vec(rng, 3, -5, 7); return parallel(minus(v, A), u) || parallel(v, u) ? null : v; });
    if (l === 3) return askVec({ instruction: `Eine Leitung soll durch ${P('P', D)} gehen und parallel zur Kante von ${P('A', A)} nach ${P('B', C)} verlaufen. Stell ihre Gerade auf. ${ANY}`, vectors: [{ name: '\\vec{p}', value: D }, { name: '\\vec{u}', value: u, wrong: [[C, asDir, 'points-as-direction'], [minus(A, D), 'Das ist der Weg von P nach A. Die Leitung soll aber der Kante AB folgen.']] }], more: line, hints: ['Der Punkt ist P. Parallel heißt: gleiche Richtung wie die Kante.', m(`\\overrightarrow{AB}=${col(u)}`)], solution: `Zum Beispiel ${m(lineTex(D, u))}.` });
    const [a, mid, c] = until(() => { const [x, h, z] = [vec(rng, 3, -4, 6), vec(rng, 3, -3, 3), vec(rng, 3, -5, 7)]; const M = plus(x, h); return parallel(minus(z, M), h) || parallel(M, minus(M, z)) ? null : [x, M, z]; }) as [number[], number[], number[]];
    const b = minus(times(2, mid), a); const s = minus(mid, c);
    return askVec({ instruction: `Ein Dreieck hat die Ecken ${P('A', a)}, ${P('B', b)} und ${P('C', c)}. Eine Strebe führt von C zur Mitte der Seite AB. Stell ihre Gerade auf. ${ANY}`, vectors: [{ name: '\\vec{p}', value: c }, { name: '\\vec{u}', value: s, wrong: [[mid, asDir, 'points-as-direction'], [minus(b, a), 'Das ist die Richtung der Seite AB, nicht die der Strebe.']] }], more: line, hints: ['Zuerst die Mitte von A und B: Koordinaten addieren und halbieren.', `Die Mitte ist ${P('M', mid)}.`], solution: `${P('M', mid)}, zum Beispiel ${m(lineTex(c, s))}. In so einem Dreieck heißt das Seitenhalbierende. Auf ihr liegt der Schwerpunkt.` });
  },
};

const linePoint: Spec = {
  id: vgGen('line-point'), title: 'Punkte auf einer Geraden', skills: S('line-param'), difficulties: [2, 3, 4], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const [a, u, t] = [vec(rng, 3, -5, 6), until(() => { const v = vec(rng, 3, -4, 4); return v.every((x) => x !== 0) ? v : null; }), until(() => { const x = nz(rng, -4, 5); return x === 1 ? null : x; })];
    const Q = plus(a, times(t, u));
    if (l === 2) return askVec({ instruction: `Ein Bohrer folgt der Geraden ${m(lineTex(a, u))}. Wo steht er bei ${m(`t=${t}`)}?`, vectors: [{ name: 'P', value: Q, wrong: [[times(t, plus(a, u)), 'Nur die Richtung wird mit t malgenommen, der Startpunkt nicht.'], [minus(a, times(t, u)), 'Die Strecke kommt zum Startpunkt dazu.']] }], hints: ['Richtung mal t, dann den Startpunkt dazu.', m(`${dp(t)}\\cdot ${col(u)}=${col(times(t, u))}`)], solution: `${m(`${col(a)}+${col(times(t, u))}=${col(Q)}`)}.` });
    if (l === 3) return ask({ instruction: `Der Punkt ${P('P', Q)} liegt auf der Geraden ${m(lineTex(a, u))}. Bei welchem t?`, find: [{ name: 't', value: t, wrong: [[-t, 'Ziel minus Start, nicht umgekehrt.']] }], hints: ['Nimm eine Zeile und lös nach t auf. Die anderen Zeilen müssen dasselbe t ergeben.', `Oben: ${m(`${Q[0]}=${a[0]}+t\\cdot ${dp(u[0]!)}`)}.`], solution: `${m(`t=\\frac{${Q[0]}-${dp(a[0]!)}}{${u[0]}}=${t}`)}. Alle drei Zeilen ergeben dasselbe t, darum liegt P wirklich auf der Geraden.` });
    const s = rng.int(0, 2); const [i, j] = [0, 1, 2].filter((x) => x !== s) as [number, number]; const N = ['x', 'y', 'z'];
    return ask({ instruction: `Auf der Geraden ${m(lineTex(a, u))} liegt ein Punkt mit ${m(`${N[s]}=${Q[s]}`)}. Wie heißen seine anderen beiden Koordinaten?`, find: [i, j].map((k) => ({ name: N[k]!, value: Q[k]!, wrong: [[t * u[k]!, 'Der Startpunkt fehlt noch.']] as const })), hints: [`Die Zeile mit ${N[s]} liefert dir t.`, m(`${a[s]}+t\\cdot ${dp(u[s]!)}=${Q[s]}`)], solution: `${m(`t=${t}`)}, eingesetzt ergibt das ${P('P', Q)}.` });
  },
};

type Kind = 'same' | 'parallel' | 'cut' | 'skew';
const linePos: Spec = {
  id: vgGen('line-pos'), title: 'Wie liegen zwei Geraden zueinander?', skills: S('line-line'), difficulties: [1, 2, 3, 4], provokes: [B('parallel-same')], ...VALUES,
  makeCore(rng, l) {
    const kind: Kind = l === 1 ? rng.pick(['same', 'parallel'] as const) : l === 2 ? rng.pick(['same', 'parallel', 'cut'] as const) : rng.pick(['parallel', 'cut', 'skew'] as const);
    const hi = [4, 6, 5][l - 1] ?? 9;
    const [a, u] = [vec(rng, 3, -hi, hi), vec(rng, 3, -3, 4)];
    const [b, v] = until(() => {
      const k = nz(rng, -3, 3); const w = vec(rng, 3, -3, 4); const s = plus(a, times(nz(rng, -2, 3), u));
      if (kind === 'same') return Math.abs(k) > 1 || rng.chance(0.3) ? [s, times(k === 1 ? 2 : k, u)] as const : null;
      if (kind === 'parallel') return parallel(w, u) ? null : [plus(a, w), times(k === 1 ? 2 : k, u)] as const;
      if (parallel(w, u)) return null;
      if (kind === 'cut') return [minus(s, times(nz(rng, -2, 2), w)), w] as const;
      const c = vec(rng, 3, -hi, hi); return dot(minus(c, a), cross(u, w)) === 0 ? null : [c, w] as const;
    });
    const par = kind === 'same' || kind === 'parallel'; const t = { same: 'Es ist dieselbe Gerade', parallel: 'Sie sind parallel und treffen sich nie', cut: 'Sie schneiden sich in einem Punkt', skew: 'Sie sind windschief' };
    const say = (k: Kind): string => (k === kind ? 'Richtig.' : par && (k === 'cut' || k === 'skew') ? 'Die Richtungen sind Vielfache voneinander. Dann bleibt nur parallel oder dieselbe Gerade.' : !par && (k === 'same' || k === 'parallel') ? 'Dafür müssten die Richtungen Vielfache voneinander sein.' : k === 'same' ? 'Gleiche Richtung reicht nicht. Mach die Punktprobe: Der Startpunkt von h liegt nicht auf g.' : k === 'parallel' ? 'Mach die Punktprobe: Der Startpunkt von h liegt auf g.' : k === 'cut' ? 'Aus zwei Zeilen bekommst du r und s, aber die dritte Zeile passt nicht dazu.' : 'Rechne nach: Alle drei Zeilen passen zu denselben Werten für r und s.');
    const offer = (['same', 'parallel', 'cut', 'skew'] as const).map((k) => option(t[k], k === kind, say(k), (kind === 'parallel' && k === 'same') || (kind === 'same' && k === 'parallel') || (!par && k === 'same') ? 'parallel-same' : undefined));
    return choose({ instruction: `Zwei Rohre verlaufen entlang der Geraden ${m(lineTex(a, u, 'r', 'g:\\vec{x}'))} und ${m(lineTex(b, v, 's', 'h:\\vec{x}'))}. Wie liegen sie zueinander?`, options: shuffle(rng, offer), explanation: par ? `Die Richtungen sind Vielfache voneinander. Der Startpunkt von h liegt ${kind === 'same' ? 'auch auf g, also ist es dieselbe Gerade' : 'nicht auf g, also sind sie parallel'}.` : `Die Richtungen sind keine Vielfachen. Gleichsetzen ergibt drei Gleichungen für r und s. ${kind === 'cut' ? 'Alle drei passen zusammen, also gibt es einen Schnittpunkt.' : 'Die dritte passt nicht zu den beiden anderen, also gibt es keinen gemeinsamen Punkt.'}` });
  },
};

const lineMeet: Spec = {
  id: vgGen('line-meet'), title: 'Schnittpunkt zweier Geraden', skills: S('line-line'), difficulties: [2, 3, 4, 5], provokes: [B('same-parameter')], ...VALUES,
  makeCore(rng, l) {
    const n = l === 2 ? 2 : 3;
    const [u, v, r, s] = until(() => { const t = [vec(rng, n, -3, 4), vec(rng, n, -3, 4), nz(rng, -3, 4), nz(rng, -3, 4)] as const; return parallel(t[0], t[1]) || t[2] === t[3] || (l === 5 && (t[2] < 1 || t[3] < 1)) || t[0].some((x) => x === 0) ? null : t; });
    const X = vec(rng, n, -4, 7); const [a, b] = [minus(X, times(r, u)), minus(X, times(s, v))];
    const wrongS = [[r, 'Jede Gerade hat ihren eigenen Parameter. Hier wurde derselbe für beide genommen.', B('same-parameter')]] as const;
    const wrongT = [[s, 'Jede Gerade hat ihren eigenen Parameter. Hier wurde derselbe für beide genommen.', B('same-parameter')]] as const;
    if (l === 4) {
      const i = rng.int(0, 2); const others = [0, 1, 2].filter((x) => x !== i); const det = u[others[0]!]! * v[others[1]!]! - u[others[1]!]! * v[others[0]!]!;
      if (!det) return this.makeCore(rng, l, 'scratchpad');
      return ask({ instruction: `Zwei Bohrungen laufen entlang ${m(lineTex(a, u, 'r'))} und ${m(lineTex(b.map((x, j) => (j === i ? 'k' : x)) as never, v, 's'))}. Sie sollen sich treffen. Wie groß muss k sein, und bei welchem r liegt der Treffpunkt?`, find: [{ name: 'k', value: b[i]!, wrong: [[a[i]!, 'Gleicher Startwert heißt nicht, dass sie sich treffen.']] }, { name: 'r', value: r, wrong: wrongT }], hints: ['Zwei Zeilen enthalten kein k. Daraus bekommst du r und s.', `${m(`r=${r}`)} und ${m(`s=${s}`)}. Setz das in die Zeile mit k ein.`], solution: `${m(`r=${r}`)}, ${m(`s=${s}`)}, dann ${m(`k=${b[i]}`)}. Sie treffen sich in ${P('S', X)}.` });
    }
    if (l === 5) return ask({ instruction: `Zwei Drohnen starten gleichzeitig. Nach r Sekunden ist die erste bei ${m(lineTex(a, u, 'r'))}, nach s Sekunden die zweite bei ${m(lineTex(b, v, 's'))}. Ihre Flugbahnen kreuzen sich. Nach wie vielen Sekunden ist jede an der Kreuzung, und wie viele Sekunden liegen dazwischen?`, find: [{ name: 'r', value: r, wrong: wrongT }, { name: 's', value: s, wrong: wrongS }, { name: '\\text{Abstand}', value: Math.abs(r - s), wrong: [[0, 'Dafür müssten beide Zeiten gleich sein. Die Bahnen kreuzen sich, die Drohnen nicht.', B('same-parameter')]] }], hints: ['Setz die beiden Bahnen gleich. Jede Drohne hat ihre eigene Zeit.', `Oben: ${m(`${a[0]}+r\\cdot ${dp(u[0]!)}=${b[0]}+s\\cdot ${dp(v[0]!)}`)}.`], solution: `${m(`r=${r}`)}, ${m(`s=${s}`)}. Die Bahnen kreuzen sich in ${P('S', X)}, aber die Drohnen sind ${Math.abs(r - s) === 1 ? 'eine Sekunde' : `${Math.abs(r - s)} Sekunden`} auseinander. Es gibt keinen Zusammenstoß.` });
    return askVec({ instruction: `Zwei Leitungen verlaufen entlang ${m(lineTex(a, u, 'r', 'g:\\vec{x}'))} und ${m(lineTex(b, v, 's', 'h:\\vec{x}'))}. In welchem Punkt S treffen sie sich?`, vectors: [{ name: 'S', value: X, wrong: [[plus(b, times(r, v)), 'Hier wurde r in die zweite Gerade eingesetzt. Jede Gerade hat ihren eigenen Parameter.', 'same-parameter'], [plus(a, times(s, u)), 'Hier wurde s in die erste Gerade eingesetzt. Dort gehört r hin.', 'same-parameter']] }], hints: ['Setz beide Geraden gleich. Das gibt je Zeile eine Gleichung für r und s.', `${m(`r=${r}`)} und ${m(`s=${s}`)}. Setz eines davon in seine Gerade ein.`], solution: `${m(`r=${r}`)}, ${m(`s=${s}`)}. ${m(`${col(a)}+${dp(r)}\\cdot ${col(u)}=${col(X)}`)}. Die zweite Gerade liefert denselben Punkt, das ist die Probe.` });
  },
};

const planeThree: Spec = {
  id: vgGen('plane-three'), title: 'Ebene aufstellen', skills: S('plane-param'), difficulties: [1, 2, 3], provokes: [B('points-as-direction')], ...VALUES,
  makeCore(rng, l) {
    const any = 'Viele Schreibweisen sind richtig.';
    const [A, u, v] = until(() => { const t = l === 1 ? [[0, 0, rng.int(1, 9)], [rng.int(1, 8), 0, rng.int(0, 9)], [0, rng.int(1, 8), rng.int(0, 9)]].map((x, i, all) => (i ? minus(x, all[0]!) : x)) : [vec(rng, 3, -4, 6), vec(rng, 3, -4, 5), vec(rng, 3, -4, 5)]; const N = cross(t[1]!, t[2]!); return length(N) && dot(N, plus(t[0]!, t[1]!)) && dot(N, plus(t[0]!, t[2]!)) ? t : null; }) as [number[], number[], number[]];
    const [C, D] = [plus(A, u), plus(A, v)];
    if (l === 3) return askVec({ instruction: `Eine Schräge enthält die Kante ${m(lineTex(A, u))} und geht durch ${P('P', D)}. Stell die Ebene auf. ${any}`, vectors: [{ name: '\\vec{p}', value: A }, { name: '\\vec{u}', value: u }, { name: '\\vec{v}', value: v, wrong: [[D, asDir, 'points-as-direction']] }], more: plane, hints: ['Startpunkt und erste Richtung stehen schon in der Geraden. Die zweite Richtung führt vom Startpunkt zu P.', m(`${col(D)}-${col(A)}=${col(v)}`)], solution: `Zum Beispiel ${m(planeParTex(A, u, v))}.` });
    return askVec({ instruction: `${l === 1 ? 'Ein dreieckiges Sonnensegel ist befestigt in' : 'Eine geneigte Platte geht durch'} ${P('A', A)}, ${P('B', C)} und ${P('C', D)}. Stell die Ebene auf, mit einem Punkt und zwei Richtungen. ${any}`, vectors: [{ name: '\\vec{p}', value: A }, { name: '\\vec{u}', value: u, wrong: [[C, asDir, 'points-as-direction']] }, { name: '\\vec{v}', value: v, wrong: [[D, asDir, 'points-as-direction']] }], more: plane, hints: ['Nimm A als Startpunkt. Die Richtungen sind die Wege von A nach B und von A nach C.', `${m(`\\overrightarrow{AB}=${col(u)}`)}.`], solution: `Zum Beispiel ${m(planeParTex(A, u, v))}.` });
  },
};

const planeIn: Spec = {
  id: vgGen('plane-in'), title: 'Punkte in einer Ebene', skills: S('plane-param'), difficulties: [2, 3, 4, 5], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const [a, u, v, r, s] = until(() => { const t = [vec(rng, 3, -4, 5), vec(rng, 3, -3, 4), vec(rng, 3, -3, 4), nz(rng, -3, 4), nz(rng, -3, 4)] as const; return parallel(t[1], t[2]) || t[3] === t[4] || t[1].some((x) => x === 0) ? null : t; });
    const X = plus(a, plus(times(r, u), times(s, v))); const E = m(planeParTex(a, u, v));
    if (l === 2) return askVec({ instruction: `Eine schräge Platte liegt in der Ebene ${E}. Welcher Punkt gehört zu ${m(`r=${r}`)} und ${m(`s=${s}`)}?`, vectors: [{ name: 'P', value: X, wrong: [[plus(a, plus(times(s, u), times(r, v))), 'r und s sind vertauscht.'], [plus(times(r, u), times(s, v)), 'Der Startpunkt fehlt noch.']] }], hints: ['Beide Richtungen strecken und alles zum Startpunkt zählen.', `${m(`${dp(r)}\\cdot ${col(u)}=${col(times(r, u))}`)}, ${m(`${dp(s)}\\cdot ${col(v)}=${col(times(s, v))}`)}.`], solution: `${m(`${col(a)}+${col(times(r, u))}+${col(times(s, v))}=${col(X)}`)}.` });
    if (l === 3) return ask({ instruction: `Der Punkt ${P('P', X)} liegt in der Ebene ${E}. Welche Werte haben r und s?`, find: [{ name: 'r', value: r, wrong: [[s, 'r und s sind vertauscht.']] }, { name: 's', value: s, wrong: [[r, 'r und s sind vertauscht.']] }], hints: ['Zieh den Startpunkt ab. Aus zwei Zeilen bekommst du r und s, die dritte ist die Probe.', m(`r\\cdot ${col(u)}+s\\cdot ${col(v)}=${col(minus(X, a))}`)], solution: `${m(`r=${r}`)} und ${m(`s=${s}`)}. Alle drei Zeilen stimmen damit.` });
    const i = rng.int(0, 2); const o = [0, 1, 2].filter((x) => x !== i) as [number, number]; const N = ['x', 'y', 'z'];
    if (!(u[o[0]]! * v[o[1]]! - u[o[1]]! * v[o[0]]!)) return this.makeCore(rng, l, 'scratchpad');
    if (l === 4) return ask({ instruction: `Auf der schrägen Platte ${E} soll ein Loch bei ${m(`${N[o[0]]}=${X[o[0]]}`)} und ${m(`${N[o[1]]}=${X[o[1]]}`)} gebohrt werden. Welchen Wert hat ${N[i]} dort?`, find: [{ name: N[i]!, value: X[i]!, wrong: [[X[i]! - a[i]!, 'Der Startpunkt fehlt noch.']] }], hints: [`Die Zeilen für ${N[o[0]]} und ${N[o[1]]} liefern r und s.`, `${m(`r=${r}`)} und ${m(`s=${s}`)}.`], solution: `${m(`r=${r}`)}, ${m(`s=${s}`)}, eingesetzt ${m(`${N[i]}=${a[i]}+${dp(r)}\\cdot ${dp(u[i]!)}+${dp(s)}\\cdot ${dp(v[i]!)}=${X[i]}`)}.` });
    const k = X[i]! + nz(rng, -3, 3); const on = rng.chance(0.5); const shown = X.map((x, j) => (j === i && !on ? k : x));
    const [A, C, D] = [a, plus(a, u), plus(a, v)];
    return choose({ instruction: `Ein Tisch hat vier Füße. Ihre Enden sind ${P('A', A)}, ${P('B', C)}, ${P('C', D)} und ${P('D', shown)}. Wackelt er, oder liegen alle vier in einer Ebene?`, options: shuffle(rng, [option('Er steht fest, alle vier liegen in einer Ebene', on, on ? 'Richtig.' : 'Aus zwei Zeilen bekommst du r und s. Die dritte Zeile passt dann nicht.'), option('Er wackelt, D liegt nicht in der Ebene von A, B und C', !on, on ? 'Rechne nach: Mit denselben r und s stimmen alle drei Zeilen.' : 'Richtig.'), option('Das kann man mit vier Punkten nicht entscheiden', false, 'Doch. Drei Punkte legen die Ebene fest, mit dem vierten machst du die Punktprobe.')]), explanation: `Ebene durch A, B, C mit den Richtungen ${V(u)} und ${V(v)}. Zwei Zeilen ergeben ${m(`r=${r}`)} und ${m(`s=${s}`)}, damit wäre ${m(`${N[i]}=${X[i]}`)}. ${on ? 'Genau das hat D, also liegt er in der Ebene.' : `D hat aber ${m(`${N[i]}=${k}`)}.`}` });
  },
};

export const LINE_GENERATORS: readonly Spec[] = [lineTwo, linePoint, linePos, lineMeet, planeThree, planeIn];
