/** Punkte und Pfeile: Verbindungsvektor, addieren und strecken, Betrag und Einheitsvektor. */
import { length, minus, plus, times } from '@core/math/vector';
import { vgBug as B, vgGen, vgSkill } from '../ids';
import { ALL, ask, askVec, col, d, de, dp, m, nz, P, quad, QUADS, rd, rootTex, type Spec, TRIPLES, until, V, VALUES, vec } from './common';

const S = (s: string) => [vgSkill(s)];
const same = (a: readonly number[], b: readonly number[]) => a.every((x, i) => x === b[i]);

const connect: Spec = {
  id: vgGen('connect'), title: 'Verbindungsvektor', skills: S('points'), difficulties: ALL, provokes: [B('start-minus-end')], ...VALUES,
  makeCore(rng, l) {
    const n = l === 1 ? 2 : 3;
    const [A, B_] = until(() => { const v = [vec(rng, n, -5, 9), vec(rng, n, -5, 9)] as const; return minus(v[1], v[0]).filter((x) => x !== 0).length === n ? v : null; });
    const AB = minus(B_, A);
    const back = 'Das ist der Rückweg von B nach A. Rechne Ende minus Anfang.';
    if (l <= 2) {
      const text = l === 1 ? `Eine Laufkatze fährt von ${P('A', A)} nach ${P('B', B_)}. Welcher Vektor ${m('\\overrightarrow{AB}')} beschreibt den Weg?` : `Ein Kranhaken soll von ${P('A', A)} nach ${P('B', B_)}. Gib den Weg als Vektor ${m('\\overrightarrow{AB}')} an.`;
      return askVec({ instruction: text, vectors: [{ name: '\\overrightarrow{AB}', value: AB, wrong: [[minus(A, B_), back, 'start-minus-end'], [plus(A, B_), 'Hier wird abgezogen: Was kommt zu A dazu, damit B herauskommt?']] }], hints: ['Ende minus Anfang, für jede Koordinate einzeln.', `Erste Koordinate: ${m(`${dp(B_[0]!)}-${dp(A[0]!)}`)}.`], solution: `${m(`${col(B_)}-${col(A)}=${col(AB)}`)}. Probe: A plus Weg ergibt B.` });
    }
    if (l === 3) {
      const fwd = rng.chance(0.5);
      return askVec({ instruction: fwd ? `Der Haken steht in ${P('A', A)} und fährt den Weg ${m(`\\overrightarrow{AB}=${col(AB)}`)}. Wo ist B?` : `Nach dem Weg ${m(`\\overrightarrow{AB}=${col(AB)}`)} steht der Haken in ${P('B', B_)}. Wo war er am Anfang, also in A?`, vectors: [{ name: fwd ? 'B' : 'A', value: fwd ? B_ : A, wrong: [[fwd ? minus(A, AB) : plus(B_, AB), 'In die falsche Richtung gegangen. Der Pfeil zeigt von A nach B.', 'start-minus-end'], ...(fwd ? [[minus(AB, A), 'Zu A kommt der Weg dazu, er wird nicht abgezogen.'] as const] : [])] }], hints: ['A plus Weg gleich B. Was davon ist gesucht?', fwd ? `Erste Koordinate: ${m(`${dp(A[0]!)}+${dp(AB[0]!)}`)}.` : `Erste Koordinate: ${m(`${dp(B_[0]!)}-${dp(AB[0]!)}`)}.`], solution: fwd ? `${m(`${col(A)}+${col(AB)}=${col(B_)}`)}.` : `${m(`${col(B_)}-${col(AB)}=${col(A)}`)}. Rückwärts gehen heißt abziehen.` });
    }
    if (l === 4) {
      // Mitte, Verhältnis
      const k = rng.pick([2, 3, 4]); const [u, a] = [vec(rng, 3, -3, 3), vec(rng, 3, -5, 6)]; const j = rng.int(1, k - 1); const [end, hit] = [plus(a, times(k, u)), plus(a, times(j, u))];
      const part = k === 2 ? 'genau in der Mitte' : j === 1 ? `nach einem ${{ 3: 'Drittel', 4: 'Viertel' }[k]} der Strecke` : k === 4 && j === 2 ? 'genau in der Mitte' : `nach ${j === 2 ? 'zwei' : 'drei'} ${k === 3 ? 'Dritteln' : 'Vierteln'} der Strecke`;
      return askVec({ instruction: `Ein Träger verläuft von ${P('A', a)} nach ${P('B', end)}. ${part[0]!.toUpperCase() + part.slice(1)}, von A aus gesehen, wird ein Haken angeschweißt. Wo liegt dieser Punkt T?`, vectors: [{ name: 'T', value: hit, wrong: [[minus(a, times(j, u)), 'Das liegt auf der anderen Seite von A. Ende minus Anfang, nicht umgekehrt.', 'start-minus-end'], [times(j, u), 'Das ist nur der Weg von A zum Haken. Der Startpunkt A kommt noch dazu.']] }], hints: ['Erst den ganzen Weg von A nach B, dann den passenden Teil davon zu A dazuzählen.', `${m(`\\overrightarrow{AB}=${col(times(k, u))}`)}, davon ${m(`\\frac{${j}}{${k}}`)}.`], solution: `${m(`${col(a)}+\\frac{${j}}{${k}}\\cdot ${col(times(k, u))}=${col(hit)}`)}.` });
    }
    const C = until(() => { const v = vec(rng, 3, -5, 9); const w = minus(v, B_); return w.every((x) => x !== 0) && !same(w, AB) ? v : null; });
    const D = plus(A, minus(C, B_));
    return askVec({ instruction: `Eine Platte hat die Form eines Parallelogramms. Drei Ecken sind vermessen: ${P('A', A)}, ${P('B', B_)} und ${P('C', C)}. Welche Koordinaten hat die vierte Ecke D? Die Ecken heißen der Reihe nach A, B, C, D.`, vectors: [{ name: 'D', value: D, wrong: [[plus(A, minus(B_, C)), 'Der Weg von B nach C ist gefragt, nicht der Rückweg.', 'start-minus-end'], [plus(C, AB), 'So läge D hinter C. Von D nach C geht es genauso wie von A nach B, also von C aus zurück.']] }], hints: ['Im Parallelogramm ist der Weg von A nach D derselbe wie der von B nach C.', `${m(`\\overrightarrow{BC}=${col(minus(C, B_))}`)}.`], solution: `${m(`D=A+\\overrightarrow{BC}=${col(A)}+${col(minus(C, B_))}=${col(D)}`)}.` });
  },
};

const combine: Spec = {
  id: vgGen('combine'), title: 'Vektoren addieren und strecken', skills: S('combine'), difficulties: [1, 2, 3, 4], provokes: [B('scalar-one-entry')], ...VALUES,
  makeCore(rng, l) {
    const n = l === 1 ? 2 : 3;
    const one = (k: number, a: readonly number[]) => a.map((x, i) => (i ? x : k * x));
    const [a, b] = until(() => { const v = [vec(rng, n), vec(rng, n)] as const; return v.every((u) => u.slice(1).some((x) => x !== 0)) && !same(v[0], v[1]) ? v : null; });
    const only = 'Hier wurde nur der erste Eintrag malgenommen. Die Zahl davor streckt jeden Eintrag.';
    if (l === 1) {
      const k = rng.pick([2, 3, 4, -2]);
      return askVec({ instruction: `An einem Haken zieht die Kraft ${m(`\\vec{a}=${col(a)}`)}. Sie wird ${k < 0 ? 'umgedreht und verdoppelt' : { 2: 'verdoppelt', 3: 'verdreifacht', 4: 'vervierfacht' }[k]}. Rechne ${m(`${k}\\cdot\\vec{a}`)} aus.`, vectors: [{ name: `${k}\\vec{a}`, value: times(k, a), wrong: [[one(k, a), only, 'scalar-one-entry'], [a.map((x) => x + k), 'Hier wird malgenommen, nicht dazugezählt.']] }], hints: ['Jeder Eintrag wird mit der Zahl malgenommen.', `Oben: ${m(`${k}\\cdot ${dp(a[0]!)}`)}.`], solution: `${m(`${k}\\cdot ${col(a)}=${col(times(k, a))}`)}. Die Richtung bleibt${k < 0 ? ' auf derselben Linie, zeigt aber andersherum' : ''}, der Pfeil wird ${Math.abs(k)}-mal so lang.` });
    }
    if (l <= 3) {
      const [p, q] = l === 2 ? [1, rng.pick([2, 3, -1, -2])] : until(() => { const v = [nz(rng, -4, 4), nz(rng, -4, 4)] as const; return Math.abs(v[0]) > 1 && Math.abs(v[1]) > 1 ? v : null; });
      const sum = plus(times(p, a), times(q, b)); const q1 = Math.abs(q) === 1;
      const f = `${p === 1 ? '' : `${p}\\cdot`}\\vec{a}${q < 0 ? '-' : '+'}${q1 ? '' : `${Math.abs(q)}\\cdot`}\\vec{b}`;
      const bad = q1 && p === 1 ? plus(a, one(-1, b)) : plus(p === 1 ? a : one(p, a), q === 1 ? b : one(q, b));
      return askVec({ instruction: `Es ist ${m(`\\vec{a}=${col(a)}`)} und ${m(`\\vec{b}=${col(b)}`)}. Rechne ${m(f)} aus.`, vectors: [{ name: f.replaceAll('\\cdot', ''), value: sum, wrong: [[bad, q1 && p === 1 ? 'Das Minus gilt für jeden Eintrag von b, nicht nur für den ersten.' : only, 'scalar-one-entry'], [minus(times(p, a), times(q, b)), 'Achte auf das Vorzeichen zwischen den beiden Vektoren.']] }], hints: ['Erst jeden Vektor strecken, dann Eintrag für Eintrag zusammenzählen.', `Oben: ${m(`${dp(p)}\\cdot ${dp(a[0]!)}+${dp(q)}\\cdot ${dp(b[0]!)}`)}.`], solution: `${m(`${col(times(p, a))}+${col(times(q, b))}=${col(sum)}`)}.` });
    }
    {
      const [k, x] = [rng.pick([2, 3, 4]), vec(rng, 3, -4, 5)]; const r = plus(times(k, x), a);
      return askVec({ instruction: `Ein Haken hängt ruhig. Gesucht ist die Seilkraft ${m('\\vec{x}')} mit ${m(`${k}\\cdot\\vec{x}+${col(a)}=${col(r)}`)}.`, vectors: [{ name: '\\vec{x}', value: x, wrong: [[minus(r, a).map((v, i) => (i ? v : v / k)), 'Auch beim Teilen ist jeder Eintrag dran.', 'scalar-one-entry'], [minus(r, a), `Geteilt durch ${k} fehlt noch.`]] }], hints: ['Wie bei einer Gleichung mit Zahlen: erst den Vektor ohne x hinüber, dann teilen.', m(`${k}\\cdot\\vec{x}=${col(minus(r, a))}`)], solution: `${m(`\\vec{x}=\\frac{1}{${k}}\\cdot ${col(minus(r, a))}=${col(x)}`)}.` });
    }
  },
};

/** Wie viel von jeder Richtung? Seilkräfte, die zusammen eine Last halten. */
const mix: Spec = {
  id: vgGen('mix'), title: 'Wie viel von jeder Richtung?', skills: S('combine'), difficulties: [4, 5], provokes: [], ...VALUES,
  makeCore(rng, l) {
    if (l === 5) {
      const [p, q, k] = until(() => { const t = [rng.shuffle(rng.pick(TRIPLES).slice(0, 2)), rng.shuffle(rng.pick(TRIPLES).slice(0, 2)), rng.int(1, 4)] as unknown as [number[], number[], number]; const load = t[2] * (t[1][0]! * t[0][1]! + t[0][0]! * t[1][1]!); return load <= 900 && t[0][0]! / t[0][1]! !== t[1][0]! / t[1][1]! ? t : null; });
      const [l1, l2] = [Math.hypot(p[0]!, p[1]!), Math.hypot(q[0]!, q[1]!)]; const [r, s] = [k * q[0]!, k * p[0]!]; const load = r * p[1]! + s * q[1]!;
      return ask({ instruction: `Eine Last von ${load} N hängt ruhig an zwei Seilen. Das linke Seil verläuft vom Haken aus in Richtung ${V([-p[0]!, p[1]!])}, das rechte in Richtung ${V(q)}. Wie stark zieht jedes Seil, in Newton?`, find: [{ name: 'F_1', value: r * l1, wrong: [[r, `Das ist erst die Zahl vor der Richtung. Die Richtung selbst ist schon ${l1} lang.`], [load / 2, 'Beide Seile tragen nur dann gleich viel, wenn sie gleich schräg hängen.']] }, { name: 'F_2', value: s * l2, wrong: [[s, `Das ist erst die Zahl vor der Richtung. Die Richtung selbst ist schon ${l2} lang.`], [load / 2, 'Beide Seile tragen nur dann gleich viel, wenn sie gleich schräg hängen.']] }], hints: ['Zusammen müssen beide Seile genau nach oben ziehen, so stark wie die Last nach unten. Zur Seite bleibt nichts übrig.', `Zur Seite: ${m(`-${p[0]}r+${q[0]}s=0`)}, nach oben: ${m(`${p[1]}r+${q[1]}s=${load}`)}.`], solution: `${m(`r=${r}`)} und ${m(`s=${s}`)}. Mal Länge der Richtungen: ${m(`F_1=${r}\\cdot ${l1}=${r * l1}`)} N, ${m(`F_2=${s}\\cdot ${l2}=${s * l2}`)} N. Zusammen ist das mehr als die Last, weil beide auch gegeneinander zur Seite ziehen.` });
    }
    const [u, v, r, s] = until(() => { const t = [vec(rng, 2, -3, 4), vec(rng, 2, -3, 4)] as const; const det = t[0][0]! * t[1][1]! - t[0][1]! * t[1][0]!; const k = [nz(rng, -4, 5), nz(rng, -4, 5)] as const; return Math.abs(det) > 1 && k[0] !== k[1] ? [t[0], t[1], ...k] as const : null; });
    const c = plus(times(r, u), times(s, v));
    return ask({ instruction: `Zwei Seile ziehen in die Richtungen ${m(`\\vec{u}=${col(u)}`)} und ${m(`\\vec{v}=${col(v)}`)}. Zusammen sollen sie ${m(`\\vec{c}=${col(c)}`)} ergeben. Wie oft brauchst du jedes, also ${m('\\vec{c}=r\\cdot\\vec{u}+s\\cdot\\vec{v}')}?`, find: [{ name: 'r', value: r, wrong: [[s, 'r und s sind vertauscht.']] }, { name: 's', value: s }], hints: ['Jede Zeile ist eine Gleichung. Zwei Zeilen, zwei Unbekannte.', `Oben: ${m(`${dp(u[0]!)}\\cdot r+${dp(v[0]!)}\\cdot s=${d(c[0]!)}`)}, unten: ${m(`${dp(u[1]!)}\\cdot r+${dp(v[1]!)}\\cdot s=${d(c[1]!)}`)}.`], solution: `${m(`r=${r}`)} und ${m(`s=${s}`)}. Probe: ${m(`${dp(r)}\\cdot ${col(u)}+${dp(s)}\\cdot ${col(v)}=${col(c)}`)}.` });
  },
};

const len: Spec = {
  id: vgGen('length'), title: 'Betrag und Abstand', skills: S('length'), difficulties: [1, 2, 3, 4], provokes: [B('length-added')], ...VALUES,
  makeCore(rng, l) {
    const added = 'Die Einträge stehen im rechten Winkel zueinander. Erst quadrieren, dann addieren, dann die Wurzel ziehen.';
    const sumAbs = (v: readonly number[]) => v.reduce((s, x) => s + Math.abs(x), 0);
    if (l <= 2) {
      const [v, n] = l === 1 ? until(() => { const t = rng.pick(TRIPLES); const w = (rng.chance(0.5) ? [t[0], t[1]] : [t[1], t[0]]).map((x) => (rng.chance(0.4) ? -x : x)); return [w, t[2] as number] as const; }) : (() => { const t = quad(rng); return [t.v, t.len] as const; })();
      const sq = v.reduce((s, x) => s + x * x, 0);
      return ask({ instruction: l === 1 ? `Wie lang ist der Vektor ${V(v)}?` : `Ein Seil zieht mit der Kraft ${m(`\\vec{F}=${col(v)}`)} in kN. Wie groß ist die Kraft insgesamt, also der Betrag ${m('|\\vec{F}|')}?`, find: [{ name: l === 1 ? '|\\vec{a}|' : '|\\vec{F}|', value: n, wrong: [[sumAbs(v), added, B('length-added')], [v.reduce((s, x) => s + x, 0), added, B('length-added')], [sq, 'Das ist das Quadrat der Länge. Zieh noch die Wurzel.']] }], hints: ['Pythagoras: Quadrate aller Einträge addieren und die Wurzel ziehen. Ein Minus verschwindet beim Quadrieren.', m(`${rootTex(v)}=\\sqrt{${sq}}`)], solution: `${m(`${rootTex(v)}=\\sqrt{${sq}}=${n}`)}.` });
    }
    const q = quad(rng, 13); const A = vec(rng, 3, -4, 6); const C = plus(A, q.v);
    if (l === 3) return ask({ instruction: `Zwei Anker sitzen in ${P('A', A)} und ${P('B', C)}, alle Maße in Metern. Wie lang muss ein straffes Seil zwischen ihnen mindestens sein?`, find: [{ name: '|\\overrightarrow{AB}|', value: q.len, wrong: [[sumAbs(q.v), added, B('length-added')], [rd(length(plus(A, C)), 2), 'Erst den Weg ausrechnen: Ende minus Anfang.']] }], hints: ['Erst der Weg von A nach B, dann seine Länge.', m(`\\overrightarrow{AB}=${col(q.v)}`)], solution: `${m(`\\overrightarrow{AB}=${col(q.v)}`)}, Länge ${m(`${rootTex(q.v)}=${q.len}`)} m.` });
    const [t, s] = [rng.pick(QUADS), rng.int(0, 2)]; const w = [t[0], t[1], t[2]] as number[]; const known = w.map((x) => (rng.chance(0.4) ? -x : x)); const rest = known.filter((_, i) => i !== s).reduce((u, x) => u + x * x, 0);
    return ask({ instruction: `Der Vektor ${V(known.map((x, i) => (i === s ? 'k' : x)))} soll genau ${t[3]} lang sein. Welche positive Zahl gehört für k hin?`, find: [{ name: 'k', value: w[s]!, wrong: [[t[3] - known.filter((_, i) => i !== s).reduce((u, x) => u + Math.abs(x), 0), added, B('length-added')], [w[s]! ** 2, 'Das ist k². Zieh noch die Wurzel.']] }], hints: ['Quadrier beide Seiten, dann verschwindet die Wurzel.', m(`k^2+${rest}=${t[3] ** 2}`)], solution: `${m(`k^2=${t[3] ** 2}-${rest}=${w[s]! ** 2}`)}, also ${m(`k=${w[s]}`)}. Auch ${m(`-${w[s]}`)} gäbe dieselbe Länge.` });
  },
};

const unit: Spec = {
  id: vgGen('unit'), title: 'Einheitsvektor und gewünschte Länge', skills: S('length'), difficulties: [2, 3, 4, 5], provokes: [B('ones-unit')], ...VALUES,
  makeCore(rng, l) {
    const { v, len: n } = l === 2 ? until(() => { const t = quad(rng, 9); return t; }) : quad(rng, l === 3 ? 9 : 15);
    const ones = v.map((x) => Math.sign(x));
    const bad = 'Ein Einheitsvektor hat die Länge 1, nicht lauter Einsen. Teil durch die Länge.';
    if (l === 2) return askVec({ instruction: `Welcher Vektor zeigt in dieselbe Richtung wie ${m(`\\vec{a}=${col(v)}`)} und hat genau die Länge 1? Schreib Brüche.`, vectors: [{ name: '\\vec{e}', value: v.map((x) => x / n), wrong: [[ones, bad, 'ones-unit'], [v.map((x) => x * n), 'Geteilt wird durch die Länge, nicht malgenommen.']] }], hints: ['Rechne zuerst die Länge aus. Danach jeden Eintrag durch sie teilen.', m(`|\\vec{a}|=${n}`)], solution: `${m(`\\vec{e}=\\frac{1}{${n}}\\cdot ${col(v)}`)}.` });
    const k = l === 3 ? rng.int(2, 5) : until(() => { const x = rng.int(2, 9); return x === n ? null : x; });
    if (l === 3) return askVec({ instruction: `Ein Seil verläuft in Richtung ${V(v)}. Es zieht mit ${k * n} kN. Wie heißt der Kraftvektor ${m('\\vec{F}')}?`, vectors: [{ name: '\\vec{F}', value: times(k, v), wrong: [[times(k * n, ones), bad, 'ones-unit'], [times(k * n, v), `Die Richtung selbst ist schon ${n} lang. Teil erst durch diese Länge.`]] }], hints: ['Mach die Richtung zuerst 1 lang, dann mal die Kraft.', `Länge der Richtung: ${n}. Also ${m(`\\frac{${k * n}}{${n}}=${k}`)}.`], solution: `${m(`\\vec{F}=\\frac{${k * n}}{${n}}\\cdot ${col(v)}=${col(times(k, v))}`)} kN.` });
    if (l === 4) return askVec({ instruction: `Ein Abspannseil soll einer Kraft entgegenwirken, die in Richtung ${V(v)} zeigt. Gesucht ist der Vektor in Gegenrichtung mit der Länge ${k * n}.`, vectors: [{ name: '\\vec{b}', value: times(-k, v), wrong: [[times(-k * n, ones), bad, 'ones-unit'], [times(k, v), 'Die Länge stimmt, aber er zeigt in dieselbe Richtung statt entgegen.']] }], hints: ['Gegenrichtung heißt: alle Vorzeichen umdrehen. Dann auf die Länge bringen.', `Länge ${n}, also ${m(`-\\frac{${k * n}}{${n}}=-${k}`)}.`], solution: `${m(`\\vec{b}=-${k}\\cdot ${col(v)}=${col(times(-k, v))}`)}.` });
    const A = vec(rng, 3, -4, 6); const C = plus(A, v); const F = k * n;
    return askVec({ instruction: `Ein Seil ist von ${P('A', A)} nach ${P('B', C)} gespannt und zieht in A mit ${F} kN in Richtung B. Wie heißt der Kraftvektor ${m('\\vec{F}')} in kN?`, vectors: [{ name: '\\vec{F}', value: times(k, v), wrong: [[times(F, ones), bad, 'ones-unit'], [times(-k, v), 'Die Kraft zeigt von B weg. Ende minus Anfang, also B minus A.', 'start-minus-end']] }], hints: ['Weg von A nach B, auf Länge 1 bringen, mal die Kraft.', `${m(`\\overrightarrow{AB}=${col(v)}`)} ist ${n} lang.`], solution: `${m(`\\vec{F}=${F}\\cdot\\frac{1}{${n}}\\cdot ${col(v)}=${col(times(k, v))}`)} kN. So rechnest du in der Statik jede Seilkraft in Komponenten um. Zur Kontrolle: Der Betrag ist ${de(F)}.` });
  },
};

export const ARROW_GENERATORS: readonly Spec[] = [connect, combine, mix, len, unit];
