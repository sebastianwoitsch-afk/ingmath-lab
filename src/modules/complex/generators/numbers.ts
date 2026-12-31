/** Potenzen von i, Konjugieren, Zahlenebene, Polarform, Wurzeln, Wechselstrom. */
import { dec } from '@core/learning/generator/ask';
import { shuffle } from '@core/learning/generator/choice';
import { cxBug as B, cxGen, cxSkill } from '../ids';
import { ALL, ask, choose, deg, flip, m, nz, signed, type Spec, TRIPLES, until, VALUES, z, zp } from './common';

const S = (s: string) => [cxSkill(s)];
const option = (text: string, correct: boolean, feedback: string, bug?: ReturnType<typeof B>) => ({ text: m(text), correct, feedback, ...(bug ? { bug } : {}) });

export const iPower: Spec = {
  id: cxGen('i-power'), title: 'Hohe Potenzen von i', skills: S('arith'), difficulties: [1, 2, 3], provokes: [B('i-squared')], ...VALUES,
  makeCore(rng, d) {
    const n = d === 1 ? rng.int(2, 8) : d === 2 ? rng.int(9, 60) : -rng.int(1, 30);
    const r = ((n % 4) + 4) % 4;
    const V = ['1', 'i', '-1', '-i'];
    return choose({
      instruction: `Wie viel ist ${m(`i^{${n}}`)}?`,
      options: V.map((v, k) => option(v, k === r, k === r ? `Richtig. ${m(`${n}=4\\cdot ${(n - r) / 4 < 0 ? `(${(n - r) / 4})` : (n - r) / 4}+${r}`)}, der Rest ist ${r}.` : k === (r + 2) % 4 ? 'Das Vorzeichen stimmt nicht. Jedes i² bringt ein Minus, zwei davon heben sich auf.' : 'Zähl in Viererschritten: Nach vier Drehungen um 90° bist du wieder am Anfang.', k === (r + 2) % 4 ? B('i-squared') : undefined)),
      explanation: `Mal i heißt: um 90° drehen. Nach vier Drehungen ist alles wie vorher, also zählt nur der Rest beim Teilen durch 4. Hier ist er ${r}, das ergibt ${m(V[r]!)}.`,
    });
  },
};
export const conjugateValues: Spec = {
  id: cxGen('conjugate-values'), title: 'Konjugierte Zahl', skills: S('divide'), difficulties: [1, 2, 3], provokes: [B('conj-real')], ...VALUES,
  makeCore(rng, d) {
    const [a, b] = [nz(rng, -9, 9), nz(rng, -9, 9)];
    if (d === 1) return ask({
      instruction: `Gib die konjugierte Zahl zu ${m(z(a, b))} an. Wie heißen Realteil und Zahl vor dem i?`,
      find: [{ name: '\\text{Realteil}', value: a, wrong: [[-a, 'Der Realteil bleibt, wie er ist. Nur das Vorzeichen vor dem i dreht sich.', B('conj-real')]] }, { name: '\\text{vor }i', value: -b, wrong: [[b, 'Hier muss sich das Vorzeichen drehen.', B('conj-real')]] }],
      hints: ['Konjugieren heißt: an der waagerechten Achse spiegeln.', 'Rechts und links bleibt gleich, oben und unten wird vertauscht.'],
      solution: `${m(`\\overline{${z(a, b)}}=${z(a, -b)}`)}.`,
    });
    if (d === 2) return ask({
      instruction: `Wie viel ist ${m(`${zp(a, b)}\\cdot ${zp(a, -b)}`)}? Es kommt eine Zahl ohne i heraus.`,
      find: [{ name: '\\text{Produkt}', value: a * a + b * b, wrong: [[a * a - b * b, `Aus ${m('-(bi)^2')} wird ${m('+b^2')}, denn i² ist −1.`, B('i-squared')]] }],
      hints: ['Dritte binomische Formel: Quadrat minus Quadrat.', `${m(`${a < 0 ? `(${a})` : a}^2-(${b}i)^2=${a * a}-(${-b * b})`)}.`],
      solution: `${m(`${a * a}+${b * b}=${a * a + b * b}`)}. Genau dieser Trick macht den Nenner beim Teilen reell.`,
    });
    return ask({
      instruction: `Eine Zahl z hat den Realteil ${a}. Es ist ${m(`z\\cdot\\overline{z}=${a * a + b * b}`)}, und z liegt oberhalb der waagerechten Achse. Welche Zahl steht vor dem i?`,
      find: [{ name: '\\text{vor }i', value: Math.abs(b), wrong: [[-Math.abs(b), 'Oberhalb der Achse ist die Zahl vor dem i positiv.'], [b * b, 'Zieh noch die Wurzel.']] }],
      hints: [`${m('z\\cdot\\overline{z}=a^2+b^2')}.`, `${m(`b^2=${a * a + b * b}-${a * a}=${b * b}`)}.`],
      solution: `${m(`b=\\sqrt{${b * b}}=${Math.abs(b)}`)}.`,
    });
  },
};

export const planeRead: Spec = {
  id: cxGen('plane-read'), title: 'Aus der Zahlenebene ablesen', skills: S('plane'), difficulties: [1, 2], provokes: [], ...VALUES,
  makeCore(rng, d) {
    const [a, b] = until(() => { const [x, y] = [nz(rng, -5, 5), nz(rng, -4, 4)]; return x === y || x === -y ? null : [x, y]; });
    const plot = { curves: [], x: [-6, 6] as const, y: [-5, 5] as const, xStep: 1, yStep: 1, points: [{ x: a, y: b, label: 'z' }] };
    const core = d === 1 ? ask({
      instruction: `Nach rechts geht der Realteil, nach oben der Teil mit i. Welche Zahl ist z?`,
      find: [{ name: '\\text{Realteil}', value: a, wrong: [[b, 'Das ist die Höhe. Der Realteil steht unten an der waagerechten Achse.']] }, { name: '\\text{vor }i', value: b, wrong: [[a, 'Das ist der Schritt zur Seite. Vor dem i steht die Höhe.']] }],
      hints: ['Erst zur Seite, dann nach oben oder unten.', `Zur Seite sind es ${a}.`],
      solution: `${m(`z=${z(a, b)}`)}.`,
    }) : (() => { const [c, e] = [-b, a]; return ask({
      instruction: `Der Zeiger z wird mit i malgenommen. Wo steht er danach?`,
      find: [{ name: '\\text{Realteil}', value: c, wrong: [[b, 'Aus i² wird −1, das Vorzeichen dreht sich.', B('i-squared')]] }, { name: '\\text{vor }i', value: e, wrong: [[-a, 'So herum wäre es eine Drehung im Uhrzeigersinn.']] }],
      hints: ['Mal i dreht um 90° gegen den Uhrzeigersinn.', `${m(`i\\cdot ${zp(a, b)}=${signed(a, 'i').replace('+', '')}${signed(b, 'i^2')}`)}.`],
      solution: `${m(`i\\cdot ${zp(a, b)}=${z(c, e)}`)}. Der Zeiger ist gleich lang geblieben und hat sich um 90° gedreht.`,
    }); })();
    return { ...core, plot };
  },
};
export const planeModulus: Spec = {
  id: cxGen('plane-modulus'), title: 'Länge des Zeigers', skills: S('plane'), difficulties: ALL, provokes: [B('modulus-with-i')], ...VALUES,
  makeCore(rng, d) {
    const [x, y, r] = rng.pick(d === 1 ? TRIPLES.slice(0, 6) : TRIPLES);
    const [a, b] = [x * flip(rng), y * flip(rng)];
    /** √(a² − b²): das i wurde mitquadriert. */
    const slip = (p: number, q: number): number => Math.round(Math.sqrt(Math.abs(p * p - q * q)) * 100) / 100;
    const SLIP = `Das i wurde mitquadriert, dadurch wird aus dem Plus ein Minus. Es zählen nur die Längen ${x} und ${y}.`;
    if (d === 5) { const [u, v, s] = rng.pick(TRIPLES.slice(0, 4)); return ask({
      instruction: `Die Zahl z hat den Realteil ${a} und liegt unterhalb der waagerechten Achse. Es ist ${m(`|z\\cdot ${zp(u, v * flip(rng))}|=${r * s}`)}. Welche Zahl steht in z vor dem i?`,
      find: [{ name: '\\text{vor }i', value: -y, wrong: [[y, 'Unterhalb der Achse ist die Zahl vor dem i negativ.'], [-Math.round(Math.sqrt(r * r + x * x) * 100) / 100, 'Beim Betrag zählen beide Quadrate positiv. Zieh hier also ab, statt dazuzuzählen.', B('modulus-with-i')]] }],
      hints: ['Der Betrag eines Produkts ist das Produkt der Beträge.', `${m(`|z|=\\frac{${r * s}}{${s}}=${r}`)}, und ${m(`${r}^2=${x}^2+b^2`)}.`],
      solution: `${m(`b=-\\sqrt{${r * r}-${x * x}}=${-y}`)}.`,
    }); }
    if (d <= 2) return ask({
      instruction: `Wie lang ist der Zeiger zu ${m(z(a, b))}?`,
      find: [{ name: `|z|`, value: r, wrong: [[slip(x, y), SLIP, B('modulus-with-i')], [x + y, 'Quer hinüber ist kürzer als außen herum. Nimm den Pythagoras.'], [r * r, 'Zieh noch die Wurzel.']] }],
      hints: [`${m('|a+bi|=\\sqrt{a^2+b^2}')}. Das i zählt nicht mit.`, `${m(`\\sqrt{${x * x}+${y * y}}`)}.`],
      solution: `${m(`\\sqrt{${x * x + y * y}}=${r}`)}.`,
    });
    if (d === 3) { const [u, v, s] = rng.pick(TRIPLES.slice(0, 4)); return ask({
      instruction: `Wie groß ist der Betrag von ${m(`${zp(a, b)}\\cdot ${zp(u, v)}`)}? Du musst nicht ausmultiplizieren.`,
      find: [{ name: '\\text{Betrag}', value: r * s, wrong: [[Math.round(slip(x, y) * slip(u, v) * 100) / 100, SLIP, B('modulus-with-i')], [r + s, 'Beim Malnehmen werden auch die Beträge malgenommen.']] }],
      hints: ['Der Betrag eines Produkts ist das Produkt der Beträge.', `Die einzelnen Beträge sind ${r} und ${s}.`],
      solution: `${m(`${r}\\cdot ${s}=${r * s}`)}.`,
    }); }
    return ask({
      instruction: `Wie weit liegen ${m(z(a + 2, b - 1))} und ${m(z(2, -1))} in der Zahlenebene auseinander?`,
      find: [{ name: '\\text{Abstand}', value: r, wrong: [[slip(x, y), SLIP, B('modulus-with-i')], [x + y, 'Das ist der Weg um die Ecke. Gesucht ist die Luftlinie.']] }],
      hints: ['Zieh beide Zahlen voneinander ab und nimm davon den Betrag.', `Der Unterschied ist ${m(z(a, b))}.`],
      solution: `${m(`|${z(a, b)}|=${r}`)}.`,
    });
  },
};
/** Winkel mit glatten Werten: Richtung (x, y) in Vielfachen von 45°. */
const DIR = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]] as const;
export const planeAngle: Spec = {
  id: cxGen('plane-angle'), title: 'Winkel des Zeigers', skills: S('plane'), difficulties: [1, 2, 3, 4], provokes: [B('quadrant')], ...VALUES,
  makeCore(rng, d) {
    const k = d === 1 ? rng.pick([0, 1, 2, 4]) : d === 2 ? rng.pick([3, 5, 6, 7]) : rng.int(1, 7);
    const r = rng.int(1, 12);
    if (d <= 2) { const [x, y] = DIR[k]!; const a = 45 * k; const flat = x && y ? (Math.atan(y / x) * 180) / Math.PI : NaN; return ask({
      instruction: `Welchen Winkel hat der Zeiger zu ${m(z(x * r, y * r))}? Gemessen wird von der Achse nach rechts gegen den Uhrzeigersinn, von 0 bis unter 360 Grad.`,
      find: [{ name: '\\varphi\\text{ in Grad}', value: a, wrong: [...(x < 0 && y ? [[Math.round(flat), 'Diesen Winkel zeigt der Rechner. Dein Zeiger zeigt aber nach links, also kommen 180° dazu.', B('quadrant')] as const] : []), [a > 180 ? a - 360 : a + 360, 'Die Richtung stimmt. Gib den Winkel zwischen 0 und 360 Grad an.'], [360 - a, 'So herum wäre es im Uhrzeigersinn.']] }],
      hints: ['Mach eine kleine Skizze: rechts oder links, oben oder unten?', x && y ? 'Beide Teile sind gleich groß, also liegt der Zeiger genau zwischen zwei Achsen.' : 'Der Zeiger liegt genau auf einer Achse.'],
      solution: `${a} Grad.`,
    }); }
    if (d === 3) { const [x, y] = rng.pick([[1, 3], [3, 1]] as const); const s = [flip(rng), flip(rng)] as const; const base = x === 1 ? 60 : 30; const a = s[0] > 0 ? (s[1] > 0 ? base : 360 - base) : s[1] > 0 ? 180 - base : 180 + base; const w = (n: number, f: number) => (n === 1 ? `${f * r}` : `${f < 0 ? '-' : ''}${r === 1 ? '' : r}\\sqrt{3}`); const im = y === 1 ? `${s[1] < 0 ? '-' : '+'}${r === 1 ? '' : r}i` : `${s[1] < 0 ? '-' : '+'}${r === 1 ? '' : r}\\sqrt{3}\\,i`; return ask({
      instruction: `Welchen Winkel zwischen 0 und 360 Grad hat der Zeiger zu ${m(`${w(x, s[0])}${im}`)}?`,
      find: [{ name: '\\varphi\\text{ in Grad}', value: a, wrong: [[base, 'Das ist der Winkel im ersten Viertel. Schau, wohin dein Zeiger zeigt.', B('quadrant')], [s[0] < 0 ? (a + 180) % 360 : 90 - base, 'Prüf mit einer Skizze, in welchem Viertel der Zeiger liegt.', B('quadrant')]] }],
      hints: [`Rechne erst mit positiven Zahlen: ${m(`\\tan\\varphi=${y === 1 ? '\\frac{1}{\\sqrt{3}}' : '\\sqrt{3}'}`)}.`, `Ohne Vorzeichen sind es ${base} Grad. Danach in das richtige Viertel spiegeln.`],
      solution: `${a} Grad.`,
    }); }
    const a = 45 * k;
    return ask({
      instruction: `z hat den Winkel ${m(deg(a))}. Welchen Winkel hat die konjugierte Zahl, und welchen hat ${m('-z')}? Beide zwischen 0 und unter 360 Grad.`,
      find: [{ name: '\\overline{z}', value: 360 - a, wrong: [[(a + 180) % 360, 'Das ist die Gegenzahl. Konjugieren spiegelt an der waagerechten Achse.']] }, { name: '-z', value: (a + 180) % 360, wrong: [[360 - a, 'Das ist die konjugierte Zahl. Ein Minus dreht den Zeiger um 180°.']] }],
      hints: ['Konjugieren spiegelt, das Minus dreht.', 'Spiegeln: 360 minus Winkel. Drehen: 180 dazu.'],
      solution: `${360 - a} Grad und ${(a + 180) % 360} Grad.`,
    });
  },
};

/** Halbe Winkel als π-Bruch. */
const PI: Readonly<Record<number, string>> = { 0: '0', 30: '\\frac{\\pi}{6}', 45: '\\frac{\\pi}{4}', 60: '\\frac{\\pi}{3}', 90: '\\frac{\\pi}{2}', 120: '\\frac{2\\pi}{3}', 135: '\\frac{3\\pi}{4}', 150: '\\frac{5\\pi}{6}', 180: '\\pi', 210: '\\frac{7\\pi}{6}', 225: '\\frac{5\\pi}{4}', 240: '\\frac{4\\pi}{3}', 270: '\\frac{3\\pi}{2}', 300: '\\frac{5\\pi}{3}', 315: '\\frac{7\\pi}{4}', 330: '\\frac{11\\pi}{6}' };
const euler = (r: number | string, a: number): string => `${r}\\cdot e^{i\\cdot ${PI[a]!}}`;
const cosd = (a: number): number => Math.cos((a * Math.PI) / 180);
const sind = (a: number): number => Math.sin((a * Math.PI) / 180);
export const polarToCart: Spec = {
  id: cxGen('polar-to-cart'), title: 'Von der Eulerform zu a + bi', skills: S('polar'), difficulties: ALL, provokes: [B('sin-cos-swap')], ...VALUES,
  makeCore(rng, d) {
    if (d <= 2) { const r = rng.int(2, 12); const a = d === 1 ? rng.pick([0, 90, 180]) : rng.pick([90, 180, 270]); const w = d === 1 ? euler(r, a) : `${euler(r, a)}+${rng.int(1, 9)}`; const add = d === 1 ? 0 : Number(w.split('+').at(-1)); const [c, s] = [Math.round(r * cosd(a)), Math.round(r * sind(a))]; return ask({
      instruction: `Schreib ${m(w)} als ${m('a+bi')}.`,
      find: [{ name: 'a', value: c + add, wrong: [[s + add, 'Nach rechts zeigt der Kosinus.', B('sin-cos-swap')]] }, { name: 'b', value: s, wrong: [[c, 'Vor dem i steht der Sinus.', B('sin-cos-swap')], [-s, 'Achte auf die Richtung: gegen den Uhrzeigersinn.']] }],
      hints: ['Die Zahl vorn ist die Länge, in der Hochzahl steht der Winkel.', `${m(`${PI[a]}`)} sind ${a} Grad.`],
      solution: `Der Zeiger ist ${r} lang und steht bei ${a} Grad, das ist ${m(z(c, s))}.${add ? ` Mit der ${add} dazu wird es ${m(z(c + add, s))}.` : ''}`,
    }); }
    if (d === 3 || d === 5) { const h = rng.int(1, 9); const a = d === 3 ? rng.pick([60, 120]) : rng.pick([240, 300, 120]); const re = Math.round(2 * h * cosd(a)); const n = Math.round((2 * h * sind(a)) / Math.sqrt(3)); return ask({
      instruction: `Schreib ${m(euler(2 * h, a))} als ${m('a+n\\sqrt{3}\\cdot i')}.`,
      find: [{ name: 'a', value: re, wrong: [[-re, 'Schau, ob der Zeiger nach rechts oder nach links zeigt.'], [n, 'Der Kosinus gehört zum Teil ohne i.', B('sin-cos-swap')]] }, { name: 'n', value: n, wrong: [[-n, 'Schau, ob der Zeiger nach oben oder nach unten zeigt.'], [2 * n, `${m(`\\sin ${deg(a)}`)} ist nur halb so groß wie ${m('\\sqrt{3}')}.`]] }],
      hints: [`${m(PI[a]!)} sind ${a} Grad.`, `${m(`${2 * h}\\cdot\\cos ${deg(a)}`)} und ${m(`${2 * h}\\cdot\\sin ${deg(a)}`)}.`],
      solution: `${m(`\\cos ${deg(a)}=${cosd(a) < 0 ? '-' : ''}\\frac{1}{2}`)} und ${m(`\\sin ${deg(a)}=${sind(a) < 0 ? '-' : ''}\\frac{\\sqrt{3}}{2}`)}, mal ${2 * h}.`,
    }); }
    const h = rng.int(1, 9); const a = rng.pick([45, 135, 225, 315]); const [c, s] = [h * Math.sign(cosd(a)), h * Math.sign(sind(a))];
    return ask({
      instruction: `Schreib ${m(euler(`${h === 1 ? '' : h}\\sqrt{2}`, a))} als ${m('a+bi')}.`,
      find: [{ name: 'a', value: c, wrong: [[-c, 'Schau, ob der Zeiger nach rechts oder nach links zeigt.']] }, { name: 'b', value: s, wrong: [[-s, 'Schau, ob der Zeiger nach oben oder nach unten zeigt.']] }],
      hints: [`${m(PI[a]!)} sind ${a} Grad.`, `Sinus und Kosinus haben hier die Größe ${m('\\frac{\\sqrt{2}}{2}')}, und ${m('\\sqrt{2}\\cdot\\frac{\\sqrt{2}}{2}=1')}.`],
      solution: `${m(z(c, s))}.`,
    });
  },
};
export const polarPick: Spec = {
  id: cxGen('polar-pick'), title: 'Welche Eulerform gehört dazu?', skills: S('polar'), difficulties: [1, 2, 3], provokes: [B('quadrant')], ...VALUES,
  makeCore(rng, d) {
    const h = rng.int(1, 9);
    const a = d === 1 ? rng.pick([45, 90, 180]) : d === 2 ? rng.pick([135, 225, 315]) : rng.pick([60, 120, 240, 300]);
    const slant = a % 90 !== 0;
    const len = !slant ? String(h) : d === 3 ? String(2 * h) : `${h === 1 ? '' : h}\\sqrt{2}`;
    const plain = !slant ? String(h * h + 1) : d === 3 ? String(4 * h) : String(2 * h);
    const cart = !slant || d !== 3 ? z(Math.round(h * Math.sign(Math.round(cosd(a) * 9))), Math.round(h * Math.sign(Math.round(sind(a) * 9)))) : `${cosd(a) < 0 ? '-' : ''}${h}${sind(a) < 0 ? '-' : '+'}${h === 1 ? '' : h}\\sqrt{3}\\,i`;
    const opp = (a + 180) % 360;
    const mirror = slant ? 360 - a : (a + 90) % 360;
    return choose({
      instruction: `Welche Schreibweise gehört zu ${m(cart)}?`,
      options: shuffle(rng, [
        option(euler(len, a), true, `Richtig: Länge ${m(len)}, Winkel ${a} Grad.`),
        option(euler(len, opp), false, 'Die Länge stimmt, aber der Zeiger zeigt genau in die Gegenrichtung.', B('quadrant')),
        option(euler(len, mirror), false, 'Die Länge stimmt, die Richtung nicht. Skizzier den Zeiger.'),
        option(euler(plain, a), false, 'Die Richtung stimmt, die Länge nicht. Nimm den Pythagoras.'),
      ]),
      explanation: `Länge ${m(len)}, Winkel ${a} Grad, das ist ${m(PI[a]!)}.`,
    });
  },
};
export const polarMultiply: Spec = {
  id: cxGen('polar-multiply'), title: 'Zeiger malnehmen und teilen', skills: S('polar-power'), difficulties: [1, 2, 3], provokes: [B('angle-times')], ...VALUES,
  makeCore(rng, d) {
    const [r, s] = [rng.int(2, 9), rng.int(2, 9)];
    const [a, b] = d === 1 ? [10 * rng.int(1, 9), 10 * rng.int(1, 8)] : [10 * rng.int(12, 34), 10 * rng.int(3, 34)];
    const by = d === 3;
    const sum = by ? a - b : a + b;
    const w = ((sum % 360) + 360) % 360;
    const top = by ? r * s : r;
    const f = (x: number, y: number) => `${x}\\cdot e^{i\\cdot ${deg(y)}}`;
    return ask({
      instruction: `Rechne ${m(by ? `\\frac{${f(top, a)}}{${f(s, b)}}` : `${f(r, a)}\\cdot ${f(s, b)}`)} aus. Wie lang ist der neue Zeiger, und welchen Winkel zwischen 0 und unter 360 Grad hat er?`,
      find: [{ name: '\\text{Länge}', value: by ? r : r * s, wrong: [[by ? top - s : r + s, by ? 'Die Längen werden geteilt.' : 'Die Längen werden malgenommen.']] }, { name: '\\text{Winkel}', value: w, wrong: [[a * b, 'Die Winkel werden addiert, nicht malgenommen.', B('angle-times')], [sum, 'Richtig gerechnet. Bring den Winkel noch in den Bereich von 0 bis 360 Grad.'], [by ? (a + b) % 360 : Math.abs(a - b), by ? 'Beim Teilen werden die Winkel abgezogen.' : 'Beim Malnehmen werden die Winkel addiert.']] }],
      hints: [by ? 'Längen teilen, Winkel abziehen.' : 'Längen malnehmen, Winkel addieren.', `${m(`${a}${by ? '-' : '+'}${b}=${sum}`)}${w !== sum ? ', dann 360 abziehen oder dazuzählen' : ''}.`],
      solution: `${m(f(by ? r : r * s, w))}.`,
    });
  },
};
export const polarPower: Spec = {
  id: cxGen('polar-power'), title: 'Hohe Potenzen über die Polarform', skills: S('polar-power'), difficulties: [2, 3, 4, 5], provokes: [], ...VALUES,
  makeCore(rng, d) {
    if (d <= 3) {
      const k = rng.pick([1, 3, 5, 7]);
      const n = d === 2 ? 2 * rng.int(2, 4) : 2 * rng.int(3, 7);
      const [x, y] = DIR[k]!;
      const w = (45 * k * n) % 360;
      const [a, b] = [Math.round(2 ** (n / 2) * cosd(w)), Math.round(2 ** (n / 2) * sind(w))];
      return ask({
        instruction: `Rechne ${m(`${zp(x, y)}^{${n}}`)} über die Polarform aus. Das Ergebnis ist ${m('a+bi')}.`,
        find: [{ name: 'a', value: a, wrong: [[1, 'Die Hochzahl gilt für den ganzen Zeiger, nicht für jeden Teil einzeln.', B('square-split')], [b, 'Der Teil ohne i kommt vom Kosinus.']] }, { name: 'b', value: b, wrong: [[a, 'Der Teil mit i kommt vom Sinus.'], [-b, 'Dreh noch einmal nach: gegen den Uhrzeigersinn.']] }],
        hints: [`Länge ${m('\\sqrt{2}')}, Winkel ${45 * k} Grad.`, `Neue Länge ${m(`\\left(\\sqrt{2}\\right)^{${n}}=${2 ** (n / 2)}`)}, neuer Winkel ${m(`${n}\\cdot ${deg(45 * k)}`)}, das sind ${w} Grad.`],
        solution: `${m(`${2 ** (n / 2)}\\cdot e^{i\\cdot ${deg(w)}}=${z(a, b)}`)}.`,
      });
    }
    const [r, a, n] = [d === 4 ? 2 : rng.int(2, 3), 5 * rng.int(4, 40), rng.int(3, d === 4 ? 7 : 5)];
    const w = (a * n) % 360;
    return ask({
      instruction: `${m(`z=${r}\\cdot e^{i\\cdot ${deg(a)}}`)}. Welche Länge und welchen Winkel zwischen 0 und unter 360 Grad hat ${m(`z^${n}`)}?`,
      find: [{ name: '\\text{Länge}', value: r ** n, wrong: [[r * n, 'Die Länge wird hoch genommen, nicht malgenommen.']] }, { name: '\\text{Winkel}', value: w, wrong: [[a, `Der Winkel wird ${n}-mal hintereinander gedreht.`], [a * n, 'Richtig gerechnet. Zieh noch volle Drehungen von 360 Grad ab.']] }],
      hints: ['Länge hoch n, Winkel mal n.', `${m(`${n}\\cdot ${deg(a)}=${deg(a * n)}`)}.`],
      solution: `${m(`${r ** n}\\cdot e^{i\\cdot ${deg(w)}}`)}.`,
    });
  },
};

export const rootsCircle: Spec = {
  id: cxGen('roots-circle'), title: 'Alle Lösungen von zⁿ = a', skills: S('roots'), difficulties: [1, 2, 3, 4], provokes: [B('one-root')], ...VALUES,
  makeCore(rng, d) {
    if (d === 1) { const n = rng.int(3, 12); const a = nz(rng, -40, 90); return ask({
      instruction: `Wie viele Lösungen hat ${m(`z^{${n}}=${a}`)} in den komplexen Zahlen, und wie groß ist der Winkel zwischen zwei Nachbarn?`,
      find: [{ name: '\\text{Anzahl}', value: n, wrong: [[1, 'Eine Wurzel zeigt dir der Rechner. Es gibt aber so viele, wie die Hochzahl angibt.', B('one-root')], [2, 'Plus und minus reicht nur bei Hochzahl 2.', B('one-root')]] }, { name: '\\text{Abstand in Grad}', value: { num: 360, den: n }, tolerance: 0.06, wrong: [[{ num: 180, den: n }, 'Einmal ganz herum sind 360 Grad.']] }],
      hints: ['Die Lösungen teilen den Kreis in gleich große Stücke.', `${m(`360:${n}`)}.`],
      solution: `${n} Lösungen, alle ${m(`\\frac{360^{\\circ}}{${n}}`)} eine.`,
    }); }
    const n = rng.int(3, d === 2 ? 4 : 6);
    const r = n <= 4 ? rng.int(2, 4) : 2;
    const step = 360 / n;
    const a = d === 2 ? 0 : d === 3 ? 180 : n * rng.int(4, Math.floor(step / 2));
    const first = a / n;
    const right = d === 2 ? String(r ** n) : d === 3 ? String(-(r ** n)) : `${r ** n}\\cdot e^{i\\cdot ${deg(a)}}`;
    return ask({
      instruction: `Gesucht sind alle Lösungen von ${m(`z^${n}=${right}`)}. Wie lang sind die Zeiger, und welche Winkel haben die ersten beiden (kleinster Winkel ab 0 Grad zuerst)?`,
      find: [
        { name: '\\text{Länge}', value: r, wrong: [[r ** n, `Zieh noch die ${n}. Wurzel.`], [Math.round((r ** n / n) * 100) / 100, `Gesucht ist die ${n}. Wurzel, nicht geteilt durch ${n}.`]] },
        { name: '\\varphi_1', value: first, wrong: [[a, `Der Winkel wird durch ${n} geteilt.`]] },
        { name: '\\varphi_2', value: first + step, wrong: [[first + 180, 'Nur bei Hochzahl 2 liegen sich zwei Lösungen gegenüber.', B('one-root')], [2 * first, `Von einer Lösung zur nächsten sind es immer ${m(`360^{\\circ}:${n}`)}.`]] },
      ],
      hints: [`Rechts steht die Länge ${r ** n} mit dem Winkel ${a} Grad.`, `Wurzel aus der Länge, Winkel durch ${n}. Dann immer ${step} Grad weiter.`],
      solution: `Länge ${r}, Winkel ${Array.from({ length: n }, (_, k) => first + k * step).join(', ')} Grad.`,
    });
  },
};
export const rootsPick: Spec = {
  id: cxGen('roots-pick'), title: 'Welche Zahl ist eine Lösung?', skills: S('roots'), difficulties: [2, 3, 5], provokes: [], ...VALUES,
  makeCore(rng, d) {
    const [a, b] = until(() => { const [x, y] = [rng.int(1, d === 2 ? 4 : 7), nz(rng, -6, 6)]; return x === Math.abs(y) ? null : [x, y]; });
    const cube = d === 5;
    const [p, s] = cube ? [a ** 3 - 3 * a * b * b, 3 * a * a * b - b ** 3] : [a * a - b * b, 2 * a * b];
    const wrong = shuffle(rng, [[a, -b], [b, a], [-a, b], [Math.abs(b), a * Math.sign(b)]].filter(([x, y]) => !(x === a && y === b) && !(!cube && x === -a && y === -b)));
    const sq = (x: number, y: number) => (cube ? z(x ** 3 - 3 * x * y * y, 3 * x * x * y - y ** 3) : z(x * x - y * y, 2 * x * y));
    const seen = new Set([z(a, b)]);
    const opts = wrong.flatMap(([x, y]) => (seen.has(z(x!, y!)) || sq(x!, y!) === z(p, s) ? [] : (seen.add(z(x!, y!)), [option(z(x!, y!), false, `Probe: ${m(`${zp(x!, y!)}^${cube ? 3 : 2}=${sq(x!, y!)}`)}.`)]))).slice(0, 3);
    return choose({
      instruction: `Welche Zahl löst ${m(`z^${cube ? 3 : 2}=${z(p, s)}`)}?`,
      options: shuffle(rng, [option(z(a, b), true, `Richtig: ${m(`${zp(a, b)}^${cube ? 3 : 2}=${z(p, s)}`)}.`), ...opts]),
      explanation: cube ? 'Nimm jede Zahl hoch 3 und vergleiche. Die beiden anderen Lösungen sind um 120° und 240° gedreht.' : `Probe durch Quadrieren. Die zweite Lösung ist ${m(z(-a, -b))}, genau gegenüber.`,
    });
  },
};
export const quadraticBuild: Spec = {
  id: cxGen('quadratic-build'), title: 'Von der Lösung zurück zur Gleichung', skills: S('quadratic'), difficulties: [2, 3, 4], provokes: [], ...VALUES,
  makeCore(rng, d) {
    const [a, b] = [nz(rng, -7, 7), rng.int(1, 9)];
    if (d === 4) { const p = 2 * rng.int(1, 9); const q = (p * p) / 4; return ask({
      instruction: `Ab welcher Zahl q hat ${m(`z^2+${p}z+q=0`)} keine reellen Lösungen mehr? Gib die Grenze an.`,
      find: [{ name: '\\text{Grenze}', value: q, wrong: [[p * p, 'In der pq-Formel steht die Hälfte von p im Quadrat.'], [p / 2, 'Nimm die Hälfte von p noch zum Quadrat.']] }],
      hints: ['Entscheidend ist, was unter der Wurzel der pq-Formel steht.', `${m(`\\left(\\frac{${p}}{2}\\right)^2-q=0`)}.`],
      solution: `Bei ${m(`q=${q}`)} ist die Wurzel gerade 0. Ist q größer, steht unter der Wurzel ein Minus, und es wird komplex.`,
    }); }
    return ask({
      instruction: `Eine Lösung von ${m('z^2+pz+q=0')} ist ${m(z(a, d === 2 ? b : -b))}. p und q sind reelle Zahlen. Wie heißen sie?`,
      find: [{ name: 'p', value: -2 * a, wrong: [[2 * a, 'Die Summe der Lösungen ist minus p.'], [-a, 'Es gibt zwei Lösungen, zähl beide Realteile zusammen.']] }, { name: 'q', value: a * a + b * b, wrong: [[a * a - b * b, 'Aus i² wird −1, dadurch wird aus dem Minus ein Plus.', B('i-squared')]] }],
      hints: ['Die zweite Lösung ist immer die konjugierte Zahl.', `Satz des Vieta: Summe ${2 * a}, Produkt ${m(`${a * a}+${b * b}`)}.`],
      solution: `${m(`z^2${signed(-2 * a, 'z')}+${a * a + b * b}=0`)}.`,
    });
  },
};

export const phasorLength: Spec = {
  id: cxGen('phasor-impedance'), title: 'Scheinwiderstand mit Zeigern', skills: S('phasor'), difficulties: [1, 2, 3], provokes: [B('impedance-sum')], ...VALUES,
  makeCore(rng, d) {
    const [R, X, Zt] = rng.pick(TRIPLES);
    if (d === 1) return ask({
      instruction: `Eine Spule hat den Widerstand ${R} Ω und den Blindwiderstand ${X} Ω. Als Zeiger ist das ${m(`Z=${R}+${X}i`)}. Wie groß ist der Scheinwiderstand ${m('|Z|')} in Ω?`,
      find: [{ name: '|Z|', value: Zt, wrong: [[R + X, 'Die beiden Zeiger stehen senkrecht aufeinander. Nimm den Pythagoras.', B('impedance-sum')]] }],
      hints: ['Der Scheinwiderstand ist die Länge des Zeigers.', `${m(`\\sqrt{${R}^2+${X}^2}`)}.`],
      solution: `${m(`\\sqrt{${R * R + X * X}}=${Zt}`)} Ω.`,
    });
    if (d === 2) return ask({
      instruction: `An einer Spule misst du einen Scheinwiderstand von ${Zt} Ω. Der Drahtwiderstand allein ist ${R} Ω. Wie groß ist der Blindwiderstand in Ω?`,
      find: [{ name: 'X', value: X, wrong: [[Zt - R, 'Abziehen klappt nicht, die Zeiger stehen senkrecht. Nimm den Pythagoras rückwärts.', B('impedance-sum')]] }],
      hints: [`${m('|Z|^2=R^2+X^2')}.`, `${m(`X=\\sqrt{${Zt * Zt}-${R * R}}`)}.`],
      solution: `${m(`\\sqrt{${X * X}}=${X}`)} Ω.`,
    });
    const C = rng.int(2, 30);
    const s = flip(rng);
    const L = C + s * X;
    if (L <= 1) return phasorLength.makeCore(rng, 3, undefined as never);
    return ask({
      instruction: `In Reihe liegen ein Widerstand ${R} Ω, eine Spule mit ${m(`+${L}i`)} Ω und ein Kondensator mit ${m(`-${C}i`)} Ω. Welche Zahl steht insgesamt vor dem i, und wie groß ist der Scheinwiderstand?`,
      find: [{ name: 'X', value: s * X, wrong: [[L + C, 'Spule und Kondensator wirken gegeneinander, ihre Zeiger zeigen in entgegengesetzte Richtungen.'], [-s * X, 'Die Spule zählt nach oben, der Kondensator nach unten.']] }, { name: '|Z|', value: Zt, wrong: [[R + X, 'Nimm den Pythagoras, die Zeiger stehen senkrecht aufeinander.', B('impedance-sum')], [R + L + C, 'Rechne mit Zeigern: erst oben gegen unten, dann den Pythagoras.', B('impedance-sum')]] }],
      hints: ['Erst die Teile mit i zusammenzählen, dann die Länge ausrechnen.', `${m(`Z=${R}${signed(s * X, 'i')}`)}.`],
      solution: `${m(`Z=${R}${signed(s * X, 'i')}`)}, also ${m(`|Z|=${Zt}`)} Ω.`,
    });
  },
};
export const phasorCurrent: Spec = {
  id: cxGen('phasor-current'), title: 'Strom und Verschiebung', skills: S('phasor'), difficulties: [2, 3, 4, 5], provokes: [B('impedance-sum')], ...VALUES,
  makeCore(rng, d) {
    const [R, X, Zt] = rng.pick(TRIPLES);
    const I = rng.int(2, 12);
    if (d === 5) {
      const [R0, X0, Z0, X1, Z1] = rng.pick([[12, 16, 20, 9, 15], [12, 16, 20, 5, 13], [12, 9, 15, 5, 13], [8, 15, 17, 6, 10], [15, 20, 25, 8, 17], [24, 32, 40, 18, 30], [24, 32, 40, 10, 26], [24, 32, 40, 7, 25], [24, 18, 30, 10, 26], [24, 18, 30, 7, 25]] as const);
      const U = Z1 * rng.int(2, 9);
      return ask({
        instruction: `Eine Maschine hat ${m(`Z=${R0}+${X0}i`)} (in Ω). Ein Kondensator in Reihe soll den Scheinwiderstand von ${Z0} auf ${Z1} Ω senken. Welchen kleinsten Blindwiderstand (in Ω, ohne Vorzeichen) braucht er, und wie viel Ampere fließen dann bei ${U} V?`,
        find: [{ name: 'X_C', value: X0 - X1, wrong: [[Z0 - Z1, 'Scheinwiderstände darfst du nicht einfach abziehen. Rechne mit den Teilen, die nach oben und unten zeigen.', B('impedance-sum')], [X1, 'So viel soll übrig bleiben. Der Kondensator nimmt den Rest weg.']] }, { name: 'I', value: U / Z1, wrong: [[Math.round((U * 1000) / (R0 + X1)) / 1000, 'Nicht zusammenzählen, die Zeiger stehen senkrecht.', B('impedance-sum')], [Math.round((U * 1000) / Z0) / 1000, 'So viel war es vorher.']] }],
        hints: [`Der Widerstand ${R0} Ω bleibt. Welcher Teil mit i gehört zu ${Z1} Ω?`, `${m(`\\sqrt{${Z1}^2-${R0}^2}=${X1}`)}, der Kondensator nimmt also ${m(`${X0}-${X1}`)} weg.`],
        solution: `${m(`${X0}-${X1}=${X0 - X1}`)} Ω, danach fließen ${m(`${U}:${Z1}=${U / Z1}`)} A.`,
      });
    }
    if (d === 2) return ask({
      instruction: `Ein Motor hat ${R} Ω Widerstand und ${X} Ω Blindwiderstand. Er hängt an ${I * Zt} V Wechselspannung. Wie viel Strom fließt, in Ampere?`,
      find: [{ name: 'I', value: I, wrong: [[Math.round((I * Zt * 1000) / (R + X)) / 1000, 'Die Widerstände stehen als Zeiger senkrecht aufeinander, nicht einfach addieren.', B('impedance-sum')], [Math.round((I * Zt * 1000) / R) / 1000, 'So viel wäre es bei Gleichspannung. Der Blindwiderstand bremst mit.']] }],
      hints: ['Erst den Scheinwiderstand, dann Spannung durch Widerstand.', `${m(`|Z|=${Zt}`)} Ω.`],
      solution: `${m(`${I * Zt}:${Zt}=${I}`)} A.`,
    });
    if (d === 3) { const [UR, UL] = [I * R, I * X]; return ask({
      instruction: `Durch ${m(`Z=${R}+${X}i`)} (in Ω) fließen ${I} A. Wie viel Volt misst du am Widerstand, an der Spule und an beiden zusammen?`,
      find: [{ name: 'U_R', value: UR }, { name: 'U_L', value: UL }, { name: 'U', value: I * Zt, wrong: [[UR + UL, 'Beide Spannungen sind nicht gleichzeitig am höchsten. Die Zeiger stehen senkrecht.', B('impedance-sum')]] }],
      hints: ['Spannung ist Widerstand mal Strom, für jedes Teil einzeln.', `Zusammen: ${m(`\\sqrt{${UR}^2+${UL}^2}`)}.`],
      solution: `${UR} V und ${UL} V, zusammen aber nur ${I * Zt} V.`,
    }); }
    const cos = Math.round((R / Zt) * 1000) / 1000;
    const phi = (Math.atan(X / R) * 180) / Math.PI;
    return ask({
      instruction: `Bei ${m(`Z=${R}+${X}i`)} hinkt der Strom der Spannung hinterher. Wie groß ist ${m('\\cos\\varphi')} (als Bruch oder Dezimalzahl), und wie groß ist der Winkel in Grad (auf eine Stelle)?`,
      find: [{ name: '\\cos\\varphi', value: { num: R, den: Zt }, tolerance: 0.006, wrong: [[{ num: X, den: Zt }, 'Das ist der Sinus. Der Kosinus gehört zum Teil ohne i.', B('sin-cos-swap')]] }, { name: '\\varphi', value: Math.round(phi * 10) / 10, tolerance: 0.11, wrong: [[Math.round((90 - phi) * 10) / 10, 'Vertauscht: Der Tangens ist Blindwiderstand durch Widerstand.', B('sin-cos-swap')]] }],
      hints: ['Kosinus ist die Seite nach rechts durch die Länge des Zeigers.', `${m(`\\cos\\varphi=\\frac{${R}}{${Zt}}`)}, ${m(`\\tan\\varphi=\\frac{${X}}{${R}}`)}.`],
      solution: `${m(`\\cos\\varphi\\approx ${dec(cos)}`)}, der Winkel ist etwa ${dec(Math.round(phi * 10) / 10).replace('{,}', ',')} Grad.`,
      decimal: true,
    });
  },
};
export const NUMBER_GENERATORS: readonly Spec[] = [iPower, conjugateValues, planeRead, planeModulus, planeAngle, polarToCart, polarPick, polarMultiply, polarPower, rootsCircle, rootsPick, quadraticBuild, phasorLength, phasorCurrent];
