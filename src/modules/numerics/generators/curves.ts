/** Interpolation, Splines, Ausgleichsgerade und Ausgleichskurven. */
import { shuffle } from '@core/learning/generator/choice';
import { nuBug as B, nuGen, nuSkill } from '../ids';
import { ALL, ask, choose, d, de, dp, m, nz, option, plus, points, poly, type Pt, rd, signed, type Spec, sum, until, VALUES } from './common';

const S = (s: string) => [nuSkill(s)];
/** Klammer (x − a), bei a = 0 nur x. */
const br = (a: number): string => (a === 0 ? 'x' : `(x${signed(-a)})`);
const newton = (c: readonly number[], xs: readonly number[]): string => c.map((k, i) => (k === 0 ? '' : i === 0 ? String(k) : signed(k, xs.slice(0, i).map((x) => br(x)).join('')))).join('').replace(/^\+/, '') || '0';
const newtonAt = (c: readonly number[], xs: readonly number[], x: number): number => c.reduce((s, k, i) => s + k * xs.slice(0, i).reduce((p, a) => p * (x - a), 1), 0);

export const newtonScheme: Spec = {
  id: nuGen('newton-scheme'), title: 'Newton-Schema ausfüllen', skills: S('newton-poly'), difficulties: [1, 2, 3, 4], provokes: [B('divided-gap')], ...VALUES,
  makeCore(rng, l) {
    const n = l === 1 ? 2 : l === 4 ? 4 : 3;
    const x0 = rng.int(-2, 2);
    const xs = l === 2 ? [x0, x0 + 1, x0 + 2] : until(() => { const v = [x0]; while (v.length < n) v.push(v.at(-1)! + rng.int(1, 3)); return l === 3 && v[1]! - v[0]! === 1 && v[2]! - v[1]! === 1 ? null : v; });
    const c = xs.map((_, i) => (i === 0 ? rng.int(-6, 9) : nz(rng, i === 1 ? -5 : -3, i === 1 ? 6 : 3)));
    const ps = xs.map((x): Pt => [x, newtonAt(c, xs, x)]);
    const slopes = ps.slice(1).map((p, i) => (p[1] - ps[i]![1]) / (p[0] - ps[i]![0]));
    const near = n > 2 ? (slopes[1]! - slopes[0]!) / (xs[2]! - xs[1]!) : 0;
    const names = ['x_0', 'x_1', 'x_2'];
    return ask({
      instruction: `Leg ${n === 2 ? 'eine Gerade' : n === 3 ? 'eine Parabel' : 'eine Kurve 3. Grades'} durch ${points(ps)}. Im Newton-Schema heißt sie ${m(`p(x)=c_0${xs.slice(1).map((_, i) => `+c_${i + 1}${names.slice(0, i + 1).map((v) => `(x-${v})`).join('')}`).join('')}`)}. Wie groß sind die Zahlen?`,
      find: c.map((k, i) => ({ name: `c_${i}`, value: k, wrong: i === 0 ? [[slopes[0]!, 'Das ist die erste Steigung. Ganz vorn steht der erste y-Wert.'] as const] : i === 1 ? [[ps[1]![1] - ps[0]![1], 'Das ist nur der Unterschied. Teil noch durch den Abstand der x-Werte.', B('divided-gap')] as const] : i === 2 ? [[near, 'Teil durch den ganzen Abstand vom ersten bis zum dritten Punkt.', B('divided-gap')] as const, [slopes[1]! - slopes[0]!, 'Teil den Unterschied der Steigungen noch durch den Abstand.', B('divided-gap')] as const] : [] })),
      hints: ['Erste Spalte: die y-Werte. Zweite Spalte: Steigungen zwischen Nachbarn.', n === 2 ? `${m(`\\frac{${ps[1]![1]}-${dp(ps[0]![1])}}{${ps[1]![0]}-${dp(ps[0]![0])}}`)}.` : `Steigungen: ${slopes.map((s) => de(s)).join(' und ')}. Ihr Unterschied wird durch ${m(`x_2-x_0=${xs[2]! - xs[0]!}`)} geteilt.`],
      solution: `${m(`p(x)=${newton(c, xs)}`)}. Die Zahlen stehen im Schema immer in der obersten Schräge.`,
    });
  },
};
export const newtonValue: Spec = {
  id: nuGen('newton-value'), title: 'Mit der Newton-Form weiterrechnen', skills: S('newton-poly'), difficulties: [2, 3, 4, 5], provokes: [B('newton-as-power')], ...VALUES,
  makeCore(rng, l) {
    const xs = until(() => { const v = [nz(rng, -2, 2)]; while (v.length < 3) v.push(v.at(-1)! + rng.int(1, 3)); return v; });
    const c = [rng.int(-6, 9), nz(rng, -5, 5), nz(rng, -3, 3)];
    if (l <= 3) {
      const x = l === 2 ? xs[2]! + rng.int(1, 2) : rd(xs[0]! + rng.pick([0.5, 1.5, 2.5]));
      const v = rd(newtonAt(c, xs, x));
      return ask({
        instruction: `Die Kurve durch drei Messpunkte heißt ${m(`p(x)=${newton(c, xs)}`)}. Welchen Wert hat sie bei ${m(`x=${d(x)}`)}?`,
        find: [{ name: `p(${d(x)})`, value: v, wrong: [[rd(c[0]! + c[1]! * x + c[2]! * x * x), 'Vor den Klammern stehen nicht die Zahlen für x und x². Setz x in jede Klammer ein.', B('newton-as-power')]] }],
        hints: ['Setz x in jede Klammer einzeln ein.', `Die Klammern werden ${m(`${d(x - xs[0]!)}`)} und ${m(d(x - xs[1]!))}.`],
        solution: `${m(`${c[0]}${signed(c[1]!)}\\cdot ${dp(x - xs[0]!)}${signed(c[2]!)}\\cdot ${dp(x - xs[0]!)}\\cdot ${dp(x - xs[1]!)}=${d(v)}`)}.`,
      });
    }
    const [B1, C1] = [c[1]! - c[2]! * (xs[0]! + xs[1]!), c[0]! - c[1]! * xs[0]! + c[2]! * xs[0]! * xs[1]!];
    if (l === 4) return ask({
      instruction: `Multiplizier ${m(`p(x)=${newton(c, xs)}`)} aus und schreib es als ${m('ax^2+bx+c')}.`,
      find: [{ name: 'a', value: c[2]! }, { name: 'b', value: B1, wrong: [[c[1]!, 'Aus dem Produkt der beiden Klammern kommt auch noch ein Teil mit x.', B('newton-as-power')]] }, { name: 'c', value: C1, wrong: [[c[0]!, 'Beim Ausmultiplizieren entstehen noch Zahlen ohne x.', B('newton-as-power')]] }],
      hints: ['Multiplizier zuerst die beiden Klammern miteinander.', `${m(`${br(xs[0]!)}${br(xs[1]!)}=${poly([1, -(xs[0]! + xs[1]!), xs[0]! * xs[1]!])}`)}.`],
      solution: `${m(`p(x)=${poly([c[2]!, B1, C1])}`)}.`,
    });
    const x3 = xs[2]! + rng.int(1, 2); const c3 = nz(rng, -2, 2); const y3 = newtonAt([...c, c3], [...xs, x3], x3); const P = newtonAt(c, xs, x3);
    return ask({
      instruction: `${m(`p(x)=${newton(c, xs)}`)} geht durch die Punkte bei ${xs.map((x) => de(x)).join(', ')}. Jetzt kommt eine vierte Messung dazu: (${de(x3)} | ${de(y3)}). Die neue Kurve ist ${m(`p(x)+c_3\\cdot ${xs.map(br).join('')}`)}. Wie groß ist ${m('c_3')}?`,
      find: [{ name: 'c_3', value: c3, wrong: [[y3 - P, 'So viel fehlt an dieser Stelle. Teil noch durch den Wert der drei Klammern.', B('divided-gap')]] }],
      hints: [`Wie weit liegt die alte Kurve bei ${de(x3)} daneben?`, `${m(`p(${x3})=${P}`)}, es fehlen ${de(y3 - P)}. Die drei Klammern ergeben dort ${xs.reduce((s, x) => s * (x3 - x), 1)}.`],
      solution: `${m(`c_3=\\frac{${y3 - P}}{${xs.reduce((s, x) => s * (x3 - x), 1)}}=${c3}`)}. Alles Alte bleibt stehen, das ist der große Vorteil der Newton-Form.`,
    });
  },
};

export const splineJoint: Spec = {
  id: nuGen('spline-joint'), title: 'Zwei Bögen glatt verbinden', skills: S('spline'), difficulties: [1, 2, 3, 4], provokes: [B('local-x')], ...VALUES,
  makeCore(rng, l) {
    const X = rng.int(1, 3);
    const c = l === 4 ? [nz(rng, -2, 2), nz(rng, -3, 3), nz(rng, -4, 4), rng.int(0, 5)] : [0, nz(rng, -3, 3), nz(rng, -5, 5), rng.int(0, 6)];
    const at = (x: number) => c[0]! * x ** 3 + c[1]! * x * x + c[2]! * x + c[3]!;
    const [a, b, k] = [at(X), 3 * c[0]! * X * X + 2 * c[1]! * X + c[2]!, 3 * c[0]! * X + c[1]!];
    const left = poly(l === 4 ? c : c.slice(1));
    if (l === 1 || l === 2) return ask({
      instruction: `Der erste Bogen ist ${m(`s_1(x)=${left}`)} und endet bei ${m(`x=${X}`)}. Der zweite heißt ${m(`s_2(x)=a+b\\cdot(x-${X})${l === 2 ? `+3(x-${X})^2` : ''}`)}. Welche Zahlen a und b machen den Übergang glatt?`,
      find: [{ name: 'a', value: a, wrong: [[c[3]!, 'Das ist die Höhe am Anfang. Setz die Nahtstelle ein.']] }, { name: 'b', value: b, wrong: [[c[2]!, 'Das ist die Steigung bei 0. Gesucht ist sie an der Nahtstelle.'], [0, 'Dann ginge es waagerecht weiter, und es gäbe einen Knick.', B('kink')]] }],
      hints: ['a ist die Höhe an der Nahtstelle, b die Steigung dort.', `${m(`s_1'(x)=${poly([2 * c[1]!, c[2]!])}`)}, setz ${X} ein.`],
      solution: `${m(`a=s_1(${X})=${a}`)} und ${m(`b=s_1'(${X})=${b}`)}. Gleiche Höhe heißt kein Sprung, gleiche Steigung heißt kein Knick.`,
    });
    if (l === 3) { const x = X + rng.int(1, 3); const g = nz(rng, -3, 3); const v = a + b * (x - X) + g * (x - X) ** 2; return ask({
      instruction: `Eine Schiene besteht aus zwei Bögen. Der zweite gilt ab ${m(`x=${X}`)} und heißt ${m(`s_2(x)=${a}${b ? signed(b, `(x-${X})`) : ''}${signed(g, `(x-${X})^2`)}`)}. Wie hoch liegt die Schiene bei ${m(`x=${x}`)}, und wie steil ist sie dort?`,
      find: [{ name: '\\text{Höhe}', value: v, wrong: [[a + b * x + g * x * x, `In der Klammer steht der Abstand von der Nahtstelle, hier ${x - X}.`, B('local-x')]] }, { name: '\\text{Steigung}', value: b + 2 * g * (x - X), wrong: [[b + 2 * g * x, `Auch in der Ableitung bleibt die Klammer stehen. Setz ${x - X} ein.`, B('local-x')]] }],
      hints: [`Der Abstand von der Nahtstelle ist ${m(`${x}-${X}=${x - X}`)}.`, `Steigung: ${m(`${b}${signed(2 * g)}\\cdot(x-${X})`)}.`],
      solution: `Höhe ${de(v)}, Steigung ${de(b + 2 * g * (x - X))}.`,
    }); }
    return ask({
      instruction: `Ein Spline beginnt mit ${m(`s_1(x)=${left}`)} bis ${m(`x=${X}`)}. Danach kommt ${m(`s_2(x)=a+b(x-${X})+c(x-${X})^2-(x-${X})^3`)}. Höhe, Steigung und Krümmung sollen zusammenpassen. Wie heißen a, b und c?`,
      find: [{ name: 'a', value: a }, { name: 'b', value: b, wrong: [[c[2]!, 'Das ist die Steigung bei 0, nicht an der Nahtstelle.']] }, { name: 'c', value: k, wrong: [[2 * k, `${m("s_2''")} ist an der Naht ${m('2c')}. Teil noch durch 2.`]] }],
      hints: ['An der Nahtstelle sind alle Klammern 0. Übrig bleiben a, b und 2c.', `${m(`s_1''(${X})=${2 * k}`)}, und das muss ${m('2c')} sein.`],
      solution: `${m(`a=${a}`)}, ${m(`b=${b}`)}, ${m(`c=${k}`)}.`,
    });
  },
};
export const splineCheck: Spec = {
  id: nuGen('spline-check'), title: 'Sprung, Knick oder glatt?', skills: S('spline'), difficulties: [1, 2, 3], provokes: [B('kink')], ...VALUES,
  makeCore(rng, l) {
    const X = l === 1 ? 1 : rng.int(1, 3);
    const c = [l === 3 ? nz(rng, -2, 2) : 0, nz(rng, -3, 3), rng.int(-5, 5), rng.int(-4, 6)];
    const [a, b, k] = [c[0]! * X ** 3 + c[1]! * X * X + c[2]! * X + c[3]!, 3 * c[0]! * X * X + 2 * c[1]! * X + c[2]!, 3 * c[0]! * X + c[1]!];
    const kind = rng.pick(['jump', 'kink', 'bend', 'smooth'] as const);
    const e = nz(rng, -3, 3);
    const [A, Bb, K] = [kind === 'jump' ? a + e : a, kind === 'kink' ? b + e : b, kind === 'bend' ? k + e : k];
    const T = { jump: 'Es gibt einen Sprung.', kink: 'Es gibt einen Knick.', bend: 'Es ist glatt, aber die Krümmung ändert sich ruckartig.', smooth: 'Höhe, Steigung und Krümmung passen.' };
    const why = `Bei ${m(`x=${X}`)}: Höhe links ${de(a)}, rechts ${de(A)}. Steigung links ${de(b)}, rechts ${de(Bb)}. Krümmung links ${de(2 * k)}, rechts ${de(2 * K)}.`;
    return choose({
      instruction: `Links von ${m(`x=${X}`)} gilt ${m(`s_1(x)=${poly(c)}`)}, rechts ${m(`s_2(x)=${(`${A || ''}${Bb ? signed(Bb, `(x-${X})`) : ''}${K ? signed(K, `(x-${X})^2`) : ''}`.replace(/^\+/, '')) || '0'}`)}.`,
      question: 'Wie sieht die Nahtstelle aus?',
      options: (Object.keys(T) as (keyof typeof T)[]).map((x) => option(T[x], x === kind, x === kind ? `Richtig. ${why}` : `Vergleich der Reihe nach Höhe, Steigung und Krümmung. ${why}`, x === 'smooth' && kind === 'kink' ? 'kink' : undefined)),
      explanation: `${why} Prüf immer in dieser Reihenfolge: erst Höhe, dann Steigung, dann Krümmung.`,
    });
  },
};
export const splineNatural: Spec = {
  id: nuGen('spline-natural'), title: 'Natürlicher Spline durch drei Punkte', skills: S('spline'), difficulties: [4, 5], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const h = l === 4 ? 1 : 2;
    const y = until(() => { const v = [rng.int(0, 9), rng.int(0, 9), rng.int(0, 9)]; const D = v[0]! - 2 * v[1]! + v[2]!; return D === 0 || (l === 4 && D % 2) || (l === 5 && D % 4) ? null : v; });
    const D = y[0]! - 2 * y[1]! + y[2]!;
    const M = rd((3 * D) / (2 * h * h)); const mid = rd((y[0]! + y[1]!) / 2 - (h * h * M) / 16);
    const ps = y.map((v, i): Pt => [i * h, v]);
    return ask({
      instruction: `Eine biegsame Latte geht durch ${points(ps)} und ist an den Enden frei. In der Mitte ist ihre Krümmung ${m(`M=\\frac{3(y_0-2y_1+y_2)}{2h^2}`)}. ${l === 4 ? `Ihre Steigung dort ist ${m('\\frac{y_2-y_0}{2h}')}. Wie groß sind M und die Steigung?` : `Auf halbem Weg zwischen den ersten beiden Punkten liegt sie bei ${m('\\frac{y_0+y_1}{2}-\\frac{h^2M}{16}')}. Wie groß sind M und diese Höhe?`}`,
      find: [{ name: 'M', value: M, wrong: [[D, `Es fehlt noch der Faktor ${m(`\\frac{3}{2h^2}`)}.`], [rd(M * h), `h steht im Quadrat.`]] }, l === 4 ? { name: '\\text{Steigung}', value: rd((y[2]! - y[0]!) / (2 * h)), wrong: [[rd((y[2]! - y[0]!) / h), 'Vom ersten bis zum dritten Punkt sind es zwei Schritte.', B('single-h')]] } : { name: '\\text{Höhe}', value: mid, wrong: [[rd((y[0]! + y[1]!) / 2), 'Das wäre die gerade Verbindung. Die Latte biegt sich.']] }],
      hints: [`${m(`y_0-2y_1+y_2=${plus([y[0]!, -2 * y[1]!, y[2]!])}=${D}`)}.`, `Der Abstand ist ${m(`h=${h}`)}.`],
      solution: `${m(`M=\\frac{3\\cdot ${dp(D)}}{${2 * h * h}}=${d(M)}`)}, ${l === 4 ? `Steigung ${de((y[2]! - y[0]!) / (2 * h))}` : `Höhe ${de(mid)}`}. ${M > 0 ? 'Positiv heißt: Die Latte hängt durch.' : 'Negativ heißt: Die Latte wölbt sich nach oben.'}`,
    });
  },
};

const stats = (ps: readonly Pt[]) => { const n = ps.length; const [sx, sy, sxy, sxx] = [sum(ps.map((p) => p[0])), sum(ps.map((p) => p[1])), sum(ps.map((p) => p[0] * p[1])), sum(ps.map((p) => p[0] ** 2))]; const M = (n * sxy - sx * sy) / (n * sxx - sx * sx); return { n, sx, sy, sxy, sxx, M, B: (sy - M * sx) / n }; };
/** Messpunkte, deren Ausgleichsgerade glatte Zahlen hat und nicht durch die Endpunkte geht. */
const cloud = (rng: Parameters<Spec['makeCore']>[0], n: number, even: boolean): Pt[] => until(() => {
  const xs = even ? Array.from({ length: n }, (_, i) => i + 1) : (() => { const v = [rng.int(0, 1)]; while (v.length < n) v.push(v.at(-1)! + rng.int(1, 3)); return v; })();
  const [k, b] = [nz(rng, -3, 4), rng.int(0, 12)];
  const ps = xs.map((x): Pt => [x, k * x + b + rng.int(-3, 3)]);
  const s = stats(ps); const ends = (ps.at(-1)![1] - ps[0]![1]) / (ps.at(-1)![0] - ps[0]![0]);
  return ps.some((p) => p[1] < 0) || Math.abs(s.M * 20 - Math.round(s.M * 20)) > 1e-9 || Math.abs(s.B * 100 - Math.round(s.B * 100)) > 1e-9 || Math.abs(s.M - ends) < 0.04 || Math.abs(s.M) < 0.2 ? null : ps;
});
export const fitLine: Spec = {
  id: nuGen('fit-line'), title: 'Ausgleichsgerade ausrechnen', skills: S('line-fit'), difficulties: ALL, provokes: [B('through-ends'), B('mean-product')], ...VALUES,
  makeCore(rng, l) {
    const n = l === 2 ? 3 : l === 5 ? 5 : 4;
    const ps = cloud(rng, n, l !== 4 && l !== 2);
    const s = stats(ps); const [mx, my, mxy, mxx] = [s.sx / n, s.sy / n, s.sxy / n, s.sxx / n];
    const ends = rd((ps.at(-1)![1] - ps[0]![1]) / (ps.at(-1)![0] - ps[0]![0]));
    const [X, Y] = [Math.max(...ps.map((p) => p[0])) + 1, Math.max(...ps.map((p) => p[1])) + 2];
    const plot = { curves: [], x: [-0.5, X] as const, y: [-1, Y] as const, points: ps.map(([x, y]) => ({ x, y })) };
    if (l === 1) return { ...ask({
      instruction: `Du hast gemessen: ${points(ps)}. Die beste Gerade geht immer durch den Schwerpunkt der Punkte. Wo liegt er?`,
      find: [{ name: '\\bar{x}', value: rd(mx), wrong: [[s.sx, `Das ist die Summe. Teil noch durch ${n}.`]] }, { name: '\\bar{y}', value: rd(my), wrong: [[s.sy, `Das ist die Summe. Teil noch durch ${n}.`], [rd((ps[0]![1] + ps.at(-1)![1]) / 2), 'Das ist nur die Mitte von erstem und letztem Punkt.', B('through-ends')]] }],
      hints: ['Alle x zusammenzählen und durch die Anzahl teilen, genauso bei y.', `${m(`\\frac{${plus(ps.map((p) => p[1]))}}{${n}}`)}.`],
      solution: `(${de(mx)} | ${de(my)}). Um diesen Punkt dreht sich die Gerade, bis die Abstände am kleinsten sind.`,
    }), plot };
    const find = [
      { name: 'm', value: rd(s.M), tolerance: 0.006, wrong: [[ends, 'Diese Gerade kennt nur den ersten und den letzten Punkt. Nimm alle.', B('through-ends')], [rd(mxy - mx * my, 4), 'Das ist erst der Zähler. Teil noch durch das Mittel der x² minus Mittel von x im Quadrat.'], [rd(mxy / mxx, 4), 'Es fehlt das Abziehen der Mittelwerte, oben und unten.', B('mean-product')]] as const },
      { name: 'b', value: rd(s.B), tolerance: 0.011, wrong: [[rd(my), 'Das ist der Mittelwert. Zieh noch Steigung mal Mittelwert von x ab.'], [rd(ps[0]![1] - ends * ps[0]![0]), 'Diese Gerade kennt nur den ersten und den letzten Punkt.', B('through-ends')]] as const },
    ];
    const way = `${m(`m=\\frac{${d(mxy, 3)}-${dp(mx, 3)}\\cdot ${dp(my, 3)}}{${d(mxx, 3)}-${dp(mx, 3)}^2}`)}`;
    if (l === 5) return ask({
      instruction: `Aus ${n} Messungen kennst du nur noch die Summen: ${m(`\\sum x=${d(s.sx)}`)}, ${m(`\\sum y=${d(s.sy)}`)}, ${m(`\\sum xy=${d(s.sxy)}`)} und ${m(`\\sum x^2=${d(s.sxx)}`)}. Wie heißt die Ausgleichsgerade ${m('y=mx+b')}?`,
      find: find.map((f) => ({ ...f, wrong: f.wrong.filter((w) => w[2] !== B('through-ends')) })),
      hints: [`Teil jede Summe durch ${n}, dann hast du die vier Mittelwerte.`, `${way}.`],
      solution: `${m(`y=${d(s.M)}x${s.B < 0 ? '' : '+'}${d(s.B)}`)}.`,
    });
    return { ...ask({
      instruction: `Du hast gemessen: ${points(ps)}. Wie heißt die Ausgleichsgerade ${m('y=mx+b')}?`,
      find,
      hints: [`Vier Mittelwerte: x, y, x mal y und x². Hier sind es ${de(mx, 3)}, ${de(my, 3)}, ${de(mxy, 3)} und ${de(mxx, 3)}.`, `${way}, danach ${m('b=\\bar{y}-m\\cdot\\bar{x}')}.`],
      solution: `${m(`y=${d(s.M)}x${s.B < 0 ? '' : '+'}${d(s.B)}`)}. Sie geht durch den Schwerpunkt (${de(mx, 3)} | ${de(my, 3)}).`,
    }), ...(l <= 3 ? { plot } : {}) };
  },
};
export const fitResidual: Spec = {
  id: nuGen('fit-residual'), title: 'Welche Gerade passt besser?', skills: S('line-fit'), difficulties: [1, 2, 3], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const n = l + 2;
    const [k, b] = [rng.int(1, 3), rng.int(0, 6)];
    const off = until(() => { const v = Array.from({ length: n }, () => rng.int(-2, 2)); return v.every((x) => !x) ? null : v; });
    const ps = off.map((o, i): Pt => [i + 1, Math.max(0, k * (i + 1) + b + o)]);
    const [k2, b2] = until(() => { const [u, v] = [k + rng.int(-1, 1), b + rng.int(-2, 2)]; return u < 1 || v < 0 || (u === k && v === b) ? null : [u, v]; });
    const res = (u: number, v: number) => ps.map(([x, y]) => y - u * x - v);
    const [Q1, Q2] = [sum(res(k, b).map((r) => r * r)), sum(res(k2, b2).map((r) => r * r))];
    if (l > 1 && Q1 === Q2) return fitResidual.makeCore(rng, l, 'scratchpad');
    const g = (u: number, v: number) => m(`y=${u === 1 ? '' : u}x${signed(v)}`);
    if (l === 1) return ask({
      instruction: `Zu den Messpunkten ${points(ps)} wird ${g(k, b)} gezeichnet. Wie weit liegen die Punkte darüber (plus) oder darunter (minus)?`,
      find: res(k, b).map((r, i) => ({ name: `\\text{Abstand bei }x=${ps[i]![0]}`, value: r, wrong: [[-r, 'Messwert minus Gerade. Liegt der Punkt höher, ist es plus.'] as const] })),
      hints: ['Setz jedes x in die Gerade ein und vergleich mit dem Messwert.', `Bei ${m('x=1')} sagt die Gerade ${k + b}, gemessen wurden ${ps[0]![1]}.`],
      solution: `${res(k, b).map((r) => de(r)).join(', ')}. Quadriert und zusammengezählt ergibt das ${Q1}.`,
    });
    return ask({
      instruction: `Gemessen sind ${points(ps)}. Zur Wahl stehen A: ${g(k, b)} und B: ${g(k2, b2)}. Wie groß ist jeweils die Summe der quadrierten Abstände? Die kleinere gewinnt.`,
      find: [{ name: 'Q_A', value: Q1, wrong: [[Math.abs(sum(res(k, b))), 'Quadrier jeden Abstand einzeln, sonst heben sich plus und minus auf.']] }, { name: 'Q_B', value: Q2, wrong: [[Math.abs(sum(res(k2, b2))), 'Quadrier jeden Abstand einzeln, sonst heben sich plus und minus auf.']] }],
      hints: ['Messwert minus Gerade, für jeden Punkt. Dann quadrieren.', `Abstände bei A: ${res(k, b).map((r) => de(r)).join(', ')}.`],
      solution: `A: ${Q1}, B: ${Q2}. Gerade ${Q1 < Q2 ? 'A' : 'B'} passt besser.`,
    });
  },
};

export const logLine: Spec = {
  id: nuGen('log-line'), title: 'Von der Geraden zurück zur Kurve', skills: S('curve-fit'), difficulties: [1, 2, 3, 4], provokes: [B('log-forgotten')], ...VALUES,
  makeCore(rng, l) {
    const power = l === 2 || l === 4;
    const [la, b] = [rng.int(4, 32) / 10, (power ? rng.int(2, 30) : rng.int(1, 12)) / 10 * (rng.chance(0.4) ? -1 : 1)];
    const a = Math.exp(la);
    const model = power ? 'y=a\\cdot x^b' : 'y=a\\cdot e^{bx}';
    const axis = power ? '\\ln x' : 'x';
    if (l <= 2) return ask({
      instruction: `Messwerte passen zu ${m(model)}. Du trägst ${m('\\ln y')} gegen ${m(axis)} auf und bekommst die Gerade ${m(`\\ln y=${d(b)}\\cdot ${axis}+${d(la)}`)}. Wie groß sind a und b? Runde auf zwei Stellen.`,
      find: [{ name: 'a', value: rd(a, 2), tolerance: Math.max(0.011, a * 0.002), wrong: [[la, 'Das ist ln a. Rechne noch e hoch diese Zahl.', B('log-forgotten')], [rd(10 ** la, 2), 'Der natürliche Logarithmus gehört zu e, nicht zu 10.']] }, { name: 'b', value: b, wrong: [[rd(Math.exp(b), 2), 'Nur der Achsenabschnitt wird zurückgerechnet. Die Steigung ist schon b.']] }],
      hints: [`${m(power ? '\\ln y=\\ln a+b\\cdot\\ln x' : '\\ln y=\\ln a+b\\cdot x')}.`, `Achsenabschnitt ist ${m('\\ln a')}, also ${m(`a=e^{${d(la)}}`)}.`],
      solution: `${m(`a=e^{${d(la)}}\\approx ${d(a, 2)}`)} und ${m(`b=${d(b)}`)}.`,
    });
    // zwei Messpunkte: x glatt, ln-Unterschied durch Abstand
    const [x1, x2] = power ? [1, rng.pick([2, 3, 5, 10])] : [0, rng.int(2, 10)];
    const A = rng.int(2, 40) / (rng.chance(0.5) ? 1 : 2);
    const f = (x: number) => (power ? A * x ** b : A * Math.exp(b * x));
    const y2 = Number(f(x2).toPrecision(3));
    if (y2 < 0.05 || y2 > 5000) return logLine.makeCore(rng, l, 'scratchpad');
    const exact = Math.log(y2 / A) / (power ? Math.log(x2) : x2);
    return ask({
      instruction: `Eine Kurve ${m(model)} geht durch (${x1} | ${de(A)}) und (${x2} | ${de(y2)}). Wie groß sind a und b? Runde b auf zwei Stellen.`,
      find: [{ name: 'a', value: A, wrong: [[rd(Math.log(A), 2), 'Das ist ln a. Gesucht ist a selbst.', B('log-forgotten')]] }, { name: 'b', value: rd(exact, 2), tolerance: 0.011, wrong: [[rd((y2 - A) / (x2 - x1), 2), 'Das wäre die Steigung einer Geraden durch die Punkte. Nimm zuerst den Logarithmus der y-Werte.']] }],
      hints: [`Der erste Punkt verrät a sofort, denn ${m(power ? '1^b=1' : 'e^0=1')}.`, `${m(`b=\\frac{\\ln ${d(y2)}-\\ln ${d(A)}}{${power ? `\\ln ${x2}` : x2}}`)}.`],
      solution: `${m(`a=${d(A)}`)}, ${m(`b\\approx ${d(exact, 2)}`)}. ${b < 0 ? 'Negativ heißt: Es wird weniger.' : 'Positiv heißt: Es wird mehr.'}`,
    });
  },
};
const MODELS = [
  { y: 'y=a\\cdot e^{bx}', axes: '\\ln y\\text{ gegen }x', why: 'Der Logarithmus holt x aus der Hochzahl herunter.', kind: 'Eine Größe ändert sich je Schritt immer um denselben Prozentsatz' },
  { y: 'y=a\\cdot x^b', axes: '\\ln y\\text{ gegen }\\ln x', why: 'Aus der Hochzahl b wird ein Faktor vor ln x.', kind: 'Doppeltes x macht y immer um denselben Faktor größer' },
  { y: 'y=a+\\frac{b}{x}', axes: 'y\\text{ gegen }\\frac{1}{x}', why: 'Mit u = 1 : x steht da a + b · u, eine Gerade.', kind: 'Eine Größe besteht aus einem festen Teil und einem Teil, der sich auf x Stück verteilt' },
  { y: 'y=a+b\\cdot x^2', axes: 'y\\text{ gegen }x^2', why: 'Mit u = x² steht da a + b · u, eine Gerade.', kind: 'Zu einem festen Anteil kommt einer, der mit dem Quadrat von x wächst' },
] as const;
export const logPick: Spec = {
  id: nuGen('log-pick'), title: 'Womit wird die Kurve gerade?', skills: S('curve-fit'), difficulties: [1, 2], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const k = rng.int(0, 3); const M = MODELS[k]!;
    const [a, b] = [rng.int(2, 12), rng.int(2, 9)];
    const shown = l === 1 ? M.y.replace('a', String(a)).replace('b', String(b)) : M.y;
    return choose({
      instruction: l === 1 ? `Messwerte liegen ungefähr auf ${m(shown)}.` : `${M.kind}. Du nimmst ${m(M.y)} an und hast ${a + b} Messwerte.`,
      question: 'Was musst du auftragen, damit eine Gerade entsteht?',
      options: shuffle(rng, MODELS.map((x, i) => option(m(x.axes), i === k, i === k ? `Richtig. ${x.why}` : `Das passt zu ${m(x.y)}.`))),
      explanation: `${M.why} Danach nimmst du die gewöhnliche Ausgleichsgerade.`,
    });
  },
};
export const fitOrigin: Spec = {
  id: nuGen('fit-origin'), title: 'Beste Kurve durch den Nullpunkt', skills: S('curve-fit'), difficulties: [2, 3, 5], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const e = l === 2 ? 1 : 2;
    const xs = l === 5 ? [1, 2, 3] : l === 3 ? [1, 2] : [1, 2, 3];
    const [ys, k] = until(() => { const a0 = rng.int(2, 9); const v = xs.map((x) => a0 * x ** e + rng.int(-3, 3)); const num = sum(xs.map((x, i) => x ** e * v[i]!)); return v.some((y) => y <= 0) || v.every((y, i) => y === a0 * xs[i]! ** e) ? null : [v, num / sum(xs.map((x) => x ** (2 * e)))] as const; });
    const up = sum(xs.map((x, i) => x ** e * ys[i]!)); const down = sum(xs.map((x) => x ** (2 * e)));
    const mean = sum(xs.map((x, i) => ys[i]! / x ** e)) / xs.length;
    const what = e === 1 ? 'Eine Feder wird gedehnt: Weg x, Kraft y. Ohne Weg keine Kraft' : 'Ein Bremsweg y wächst mit dem Quadrat des Tempos x. Ohne Tempo kein Bremsweg';
    return ask({
      instruction: `${what}, also ${m(`y=k\\cdot x${e === 1 ? '' : '^2'}`)}. Gemessen: ${points(xs.map((x, i): Pt => [x, ys[i]!]))}. Die beste Zahl ist ${m(e === 1 ? 'k=\\frac{\\sum xy}{\\sum x^2}' : 'k=\\frac{\\sum x^2y}{\\sum x^4}')}. Wie groß sind Zähler, Nenner und k? Runde k auf zwei Stellen.`,
      find: [{ name: '\\text{Zähler}', value: up }, { name: '\\text{Nenner}', value: down }, { name: 'k', value: rd(k, 2), tolerance: 0.006, wrong: [[rd(mean, 2), 'Das ist der Mittelwert der einzelnen Quotienten. Große x sollen aber mehr zählen.']] }],
      hints: [`Zähler: ${m(xs.map((x, i) => `${x ** e}\\cdot ${ys[i]}`).join('+'))}.`, `Nenner: ${m(xs.map((x) => `${x ** e}^2`).join('+'))}.`],
      solution: `${m(`k=\\frac{${up}}{${down}}\\approx ${d(k, 2)}`)}.`,
    });
  },
};
export const CURVE_GENERATORS: readonly Spec[] = [newtonScheme, newtonValue, splineJoint, splineCheck, splineNatural, fitLine, fitResidual, logLine, logPick, fitOrigin];
