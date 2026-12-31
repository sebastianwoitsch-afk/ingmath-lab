/** Fourier-Reihe und Symmetrie: Grundfrequenz, Mittelwert, Rechteck, Sägezahn, gerade und ungerade. */
import { shuffle } from '@core/learning/generator/choice';
import { lead, signed } from '../../derivatives/generators/common';
import { nuBug as B, nuGen, nuSkill } from '../../numerics/ids';
import { ask, choose, de, m, option, rd, type Spec, until, VALUES } from '../../numerics/generators/common';

const S = [nuSkill('fourier-series')];
const Y = [nuSkill('symmetry')];
const PI = Math.PI;
const TWO = 'Runde auf zwei Stellen nach dem Komma.';
const SHARP = { tolerance: 0.0101 };

export const seriesFrequency: Spec = {
  id: nuGen('series-frequency'), title: 'Grundfrequenz und Oberwellen', skills: S, difficulties: [1, 2], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const T = rng.pick([1, 2, 4, 5, 8, 10, 20, 25, 40, 50, 100]); const n = rng.int(2, 9); const f = 1000 / T;
    const what = rng.pick(['Eine Maschine zittert', 'Ein Ton wiederholt sich', 'Ein Strom wiederholt sich', 'Eine Pumpe stößt']);
    if (l === 1) return ask({
      instruction: `${what} genau alle ${T} ms. Wie groß ist die Grundfrequenz, und welche Frequenz hat die ${n}. Welle, also ${m(`n=${n}`)}? (Angaben in Hertz)`,
      find: [{ name: 'f_1', value: f, wrong: [[T, 'Das ist die Dauer. Frequenz ist 1 durch Dauer.'], [rd(1 / T), 'Rechne erst in Sekunden um: 1000 ms sind 1 s.']] }, { name: `f_{${n}}`, value: n * f, wrong: [[f / n, 'Oberwellen sind schneller, nicht langsamer.'], [f + n, 'Malnehmen, nicht dazuzählen.']] }],
      hints: ['Wie oft passt die Dauer in eine Sekunde?', `${m(`\\frac{1000}{${T}}=${f}`)}, dann mal ${n}.`], solution: `${de(f)} Hz und ${de(n * f)} Hz. In einer Fourier-Reihe kommen nur solche Vielfachen vor.`,
    });
    return ask({
      instruction: `In einer Fourier-Reihe steht als erste Schwingung ${m(`\\sin(${2 * f}\\pi t)`)}, die Zeit läuft in Sekunden. Wie groß ist die Grundfrequenz in Hertz, und wie lange dauert eine Periode in Millisekunden?`,
      find: [{ name: 'f_1', value: f, wrong: [[2 * f, 'Vor t steht 2π mal f. Teil noch durch 2.']] }, { name: 'T', value: T, wrong: [[rd(1000 / (2 * f)), 'Das ist nur eine halbe Periode.'], [rd(1 / f), 'Das sind Sekunden.']] }],
      hints: [`${m(`2\\pi f=${2 * f}\\pi`)}.`, `Dann ${m(`\\frac{1000}{${f}}`)} für die Millisekunden.`], solution: `${de(f)} Hz, also ${T} ms.`,
    });
  },
};
export const seriesMean: Spec = {
  id: nuGen('series-mean'), title: 'Mittelwert und a₀', skills: S, difficulties: [1, 2, 3], provokes: [B('mean-doubled')], ...VALUES,
  makeCore(rng, l) {
    const T = l === 1 ? 2 * rng.int(1, 10) : rng.pick([4, 5, 8, 10, 20]); const on = l === 1 ? T / 2 : until(() => { const x = rng.int(1, T - 1); return x * 2 === T ? null : x; });
    const [H, L] = [rng.int(2, 24), l === 3 ? nz(rng) : 0];
    const mean = rd((H * on + L * (T - on)) / T);
    return ask({
      instruction: `${rng.pick(['Eine Heizung', 'Ein Motor', 'Eine LED'])} wird getaktet: ${on} ms lang ${H} V, danach ${T - on} ms lang ${de(L)} V, dann wieder von vorn. Wie groß ist der Mittelwert der Spannung, und wie groß ist ${m('a_0')} in der Fourier-Reihe?`,
      find: [{ name: '\\text{Mittelwert}', value: mean, wrong: [[rd((H + L) / 2), 'Die beiden Stufen dauern nicht gleich lang.'], [rd(2 * mean), 'Das ist a₀. In der Reihe steht davon die Hälfte.', B('mean-doubled')], [H * on + L * (T - on), `Das ist die Fläche. Teil noch durch die ${T} ms.`]] }, { name: 'a_0', value: rd(2 * mean), wrong: [[mean, 'In der Reihe steht a₀ halbe. Also ist a₀ doppelt so groß wie der Mittelwert.', B('mean-doubled')]] }],
      hints: ['Fläche einer Periode geteilt durch ihre Dauer.', `${m(`\\frac{${H}\\cdot ${on}${L ? `${signed(L * (T - on)).startsWith('-') ? '-' : '+'}${Math.abs(L)}\\cdot ${T - on}` : ''}}{${T}}`)}, für a₀ mal 2.`], solution: `Mittelwert ${de(mean)} V, a₀ = ${de(2 * mean)} V. Genau so dimmt man LEDs: nur über die Einschaltdauer.`,
    });
  },
};
const nz = (rng: { int(a: number, b: number): number }): number => rng.int(-12, 12) || nz(rng);
export const seriesSquare: Spec = {
  id: nuGen('series-square'), title: 'Rechteck in Sinuswellen zerlegen', skills: S, difficulties: [2, 3, 4, 5], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const A = rng.int(1, 24); const b = (n: number) => (4 * A) / (n * PI);
    const EV = [rd(b(2), 2), 'Bei geradem n heben sich die Stücke genau auf.', B('even-harmonics')] as const;
    if (l === 2) return ask({
      instruction: `Ein Rechteck springt zwischen ${m(`+${A}`)} und ${m(`-${A}`)} hin und her, beides gleich lang. Für ungerade n ist ${m('b_n=\\frac{4A}{n\\pi}')}. Wie groß sind ${m('b_1')} und ${m('b_2')}? ${TWO}`,
      find: [{ name: 'b_1', value: rd(b(1), 2), ...SHARP, wrong: [[A, 'Die Grundwelle ist etwas höher als das Rechteck selbst.'], [rd(b(1) / 2, 2), 'Vor A steht eine 4, nicht eine 2.']] }, { name: 'b_2', value: 0, wrong: [EV] }],
      hints: ['Gibt es bei diesem Rechteck gerade Oberwellen?', `${m(`\\frac{4\\cdot ${A}}{\\pi}`)}.`], solution: `${m('b_1')} ist rund ${de(b(1), 2)} und ${m('b_2=0')}. Die Grundwelle ragt um 27 % über das Rechteck hinaus.`,
    });
    if (l === 3) { const n = rng.pick([3, 5, 7, 9]); const g = rng.pick([2, 4, 6, 8]); return ask({
      instruction: `Ein gleichmäßiges Rechteck zwischen ${m(`\\pm ${A}`)} hat nur ungerade Oberwellen mit ${m('b_n=\\frac{4A}{n\\pi}')}. Wie groß sind ${m(`b_${n}`)} und ${m(`b_${g}`)}? ${TWO}`,
      find: [{ name: `b_${n}`, value: rd(b(n), 2), ...SHARP, wrong: [[rd(b(1), 2), `Das ist die Grundwelle. Teil noch durch ${n}.`], [rd(b(n) / n, 2), 'Nur einmal durch n teilen. Im Quadrat steht n beim Dreieck.']] }, { name: `b_${g}`, value: 0, wrong: [[rd(b(g), 2), 'Bei geradem n heben sich die Stücke genau auf.', B('even-harmonics')]] }],
      hints: [`${g} ist gerade.`, `${m(`\\frac{4\\cdot ${A}}{${n}\\cdot\\pi}`)}.`], solution: `Rund ${de(b(n), 2)} und 0. Je höher die Oberwelle, desto schwächer.`,
    }); }
    if (l === 4) { const n = rng.pick([1, 3, 5]); const v = (2 * A) / (n * PI); return ask({
      instruction: `Ein Taktsignal springt zwischen 0 und ${A} V, beides gleich lang. Das ist ein Rechteck zwischen ${m(`\\pm ${de(A / 2).replace(',', '{,}')}`)}, um den Mittelwert angehoben. Wie groß sind der Mittelwert und ${m(`b_${n}`)}? ${TWO}`,
      find: [{ name: '\\text{Mittelwert}', value: A / 2, wrong: [[A, 'Die Hälfte der Zeit ist das Signal 0.', B('mean-doubled')], [0, 'Das Signal geht nie unter 0.']] }, { name: `b_${n}`, value: rd(v, 2), ...SHARP, wrong: [[rd(2 * v, 2), `In die Formel gehört die halbe Höhe, also ${de(A / 2)}.`], ...(n > 1 ? [[rd(v * n, 2), `Teil noch durch ${n}.`] as const] : [])] }],
      hints: ['Anheben ändert nur den Mittelwert, nicht die Wellen.', `${m(`\\frac{4\\cdot ${de(A / 2).replace(',', '{,}')}}{${n === 1 ? '' : `${n}\\cdot `}\\pi}`)}.`], solution: `Mittelwert ${de(A / 2)} V, ${m(`b_${n}`)} rund ${de(v, 2)} V.`,
    }); }
    const k = rng.pick([2, 3]); const parts = [b(1), -b(3), b(5)].slice(0, k); const sum = parts.reduce((x, y) => x + y, 0);
    return ask({
      instruction: `Ein Rechteck zwischen ${m(`\\pm ${A}`)} wird nur mit den ersten ${k === 2 ? 'zwei' : 'drei'} Wellen nachgebaut (${k === 2 ? 'n = 1 und 3' : 'n = 1, 3 und 5'}). Welche Höhe hat die Summe genau in der Mitte der oberen Stufe? Dort ist ${m('\\sin(\\omega t)=1')}, ${m('\\sin(3\\omega t)=-1')}${k === 3 ? ` und ${m('\\sin(5\\omega t)=1')}` : ''}. ${TWO}`,
      find: [{ name: '\\text{Summe}', value: rd(sum, 2), ...SHARP, wrong: [[rd(parts.reduce((x, y) => x + Math.abs(y), 0), 2), 'Die dritte Oberwelle zeigt dort gerade nach unten.'], [A, 'Das wäre es mit unendlich vielen Wellen.'], [rd(b(1), 2), 'Das ist nur die Grundwelle.']] }],
      hints: [`${m(`b_1=\\frac{4\\cdot ${A}}{\\pi}`)}, die nächste ist ein Drittel davon.`, `${m(`\\frac{4\\cdot ${A}}{\\pi}\\cdot\\left(1-\\frac{1}{3}${k === 3 ? '+\\frac{1}{5}' : ''}\\right)`)}.`], solution: `Rund ${de(sum, 2)} statt ${A}. Mit jeder weiteren Welle pendelt sich der Wert näher bei ${A} ein.`,
    });
  },
};
export const seriesSaw: Spec = {
  id: nuGen('series-saw'), title: 'Sägezahn und schmale Pulse', skills: S, difficulties: [4, 5], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const A = rng.int(1, 20);
    if (l === 4) { const n = rng.int(1, 5); const v = ((2 * A) / (n * PI)) * (n % 2 ? 1 : -1); return ask({
      instruction: `Ein Sägezahn steigt in jeder Periode gerade von ${m(`-${A}`)} auf ${m(`+${A}`)} und fällt dann senkrecht ab. Es ist ${m('b_n=\\frac{2A}{n\\pi}\\cdot(-1)^{n+1}')}. Wie groß sind ${m(`b_${n}`)} und ${m(`b_${n + 1}`)}? ${TWO}`,
      find: [{ name: `b_${n}`, value: rd(v, 2), ...SHARP, wrong: [[rd(-v, 2), 'Die Vorzeichen wechseln, und das erste ist positiv.']] }, { name: `b_${n + 1}`, value: rd((-v * n) / (n + 1), 2), ...SHARP, wrong: [[rd((v * n) / (n + 1), 2), 'Die Vorzeichen wechseln sich ab.'], [0, 'Beim Sägezahn kommen alle Oberwellen vor. Nur beim Rechteck fehlen die geraden.']] }],
      hints: [`${m(`(-1)^{${n + 1}}`)} ist ${n % 2 ? '1' : '−1'}.`, `${m(`\\frac{2\\cdot ${A}}{${n === 1 ? '' : `${n}\\cdot `}\\pi}`)} und ${m(`\\frac{2\\cdot ${A}}{${n + 1}\\cdot\\pi}`)}.`], solution: `Rund ${de(v, 2)} und ${de((-v * n) / (n + 1), 2)}. Eine gestrichene Geigensaite schwingt fast genau so.`,
    }); }
    const [n, q] = [rng.int(1, 3), rng.pick([4, 6])]; const v = ((2 * A) / (n * PI)) * Math.sin((n * PI) / q);
    return ask({
      instruction: `Ein Puls der Höhe ${A} dauert ein ${q === 4 ? 'Viertel' : 'Sechstel'} der Periode und liegt symmetrisch um ${m('t=0')}. Dann ist ${m(`a_n=\\frac{2A}{n\\pi}\\cdot\\sin\\left(\\frac{n\\pi}{${q}}\\right)`)}. Wie groß sind der Mittelwert und ${m(`a_${n}`)}? ${TWO}`,
      find: [{ name: '\\text{Mittelwert}', value: rd(A / q, 2), ...SHARP, wrong: [[rd((2 * A) / q, 2), 'Das ist a₀. Der Mittelwert ist die Hälfte.', B('mean-doubled')], [A, 'Den größten Teil der Zeit ist das Signal 0.']] }, { name: `a_${n}`, value: rd(v, 2), ...SHARP, wrong: [[rd((2 * A) / (n * PI), 2), 'Der Sinus fehlt noch.']] }],
      hints: [`Der Mittelwert ist Höhe mal Anteil: ${m(`\\frac{${A}}{${q}}`)}.`, `In Grad steht im Sinus ${(n * 180) / q}°.`], solution: `Mittelwert ${de(A / q, 2)}, ${m(`a_${n}`)} rund ${de(v, 2)}.`,
    });
  },
};
const EVEN = (r: Parameters<Spec['makeCore']>[0]) => { const [c, k] = [r.int(2, 9), r.int(2, 6)]; return r.pick([lead(c, 'x^2'), lead(c, 'x^4'), `${c}\\cdot\\left|x\\right|`, `${lead(c, `\\cos(${k}x)`)}`]); };
const ODD = (r: Parameters<Spec['makeCore']>[0]) => { const [c, k] = [r.int(2, 9), r.int(2, 6)]; return r.pick([lead(c, 'x'), lead(c, 'x^3'), `${lead(c, `\\sin(${k}x)`)}`]); };
export const symmetryPick: Spec = {
  id: nuGen('symmetry-pick'), title: 'Welche Koeffizienten fallen weg?', skills: Y, difficulties: [1, 2, 3, 4], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const even = rng.chance(0.5);
    const c = rng.int(1, 9);
    const f = l === 1 ? (even ? EVEN(rng) : ODD(rng))
      : l === 2 ? (even ? `${lead(c, 'x^2')}${signed(rng.int(2, 6), `\\cos(${rng.int(1, 5)}x)`)}` : `${lead(c, 'x')}${signed(rng.int(2, 6), `\\sin(${rng.int(1, 5)}x)`)}`)
      : l === 3 ? (even ? rng.pick([`${lead(c, 'x')}\\cdot\\sin(${rng.int(2, 6)}x)`, `${lead(c, 'x^2')}\\cdot\\cos(${rng.int(2, 6)}x)`]) : rng.pick([`${lead(c, 'x')}\\cdot\\cos(${rng.int(2, 6)}x)`, `${lead(c, 'x^2')}\\cdot\\sin(${rng.int(2, 6)}x)`]))
      : `${c}${signed(rng.int(2, 9), rng.pick(['x', 'x^3', `\\sin(${rng.int(2, 5)}x)`]))}`;
    const kind = l === 4 ? 2 : even ? 0 : 1;
    const texts = ['Die \\(b_n\\) fallen weg, es bleiben nur Kosinuswellen und der Mittelwert.', 'Alle \\(a_n\\) fallen weg, es bleiben nur Sinuswellen.', 'Es bleiben nur \\(a_0\\) und die \\(b_n\\).', 'Es fällt nichts weg.'];
    const why = ['Setzt du −x ein, kommt dasselbe heraus. Die Funktion ist gerade, wie der Kosinus.', 'Setzt du −x ein, dreht sich nur das Vorzeichen. Die Funktion ist ungerade, wie der Sinus.', `Ohne die ${c} wäre die Funktion ungerade. Die ${c} verschiebt alles nach oben, das übernimmt a₀.`][kind]!;
    return choose({
      instruction: `${m(`f(x)=${f}`)} wird von ${m('-\\pi')} bis ${m('\\pi')} genommen und dann immer wiederholt. Was weißt du über die Fourier-Reihe, ohne zu rechnen?`,
      options: shuffle(rng, texts.map((t, i) => option(t, i === kind, i === kind ? why : i === 3 ? 'Setz −x ein und schau, was mit dem Vorzeichen passiert.' : kind === 2 ? 'Die Funktion ist weder gerade noch ungerade. Zieh erst die feste Zahl ab.' : i === 2 ? 'Der Mittelwert spielt hier eine andere Rolle. Setz −x ein.' : 'Kosinus ist gerade, Sinus ist ungerade.', i !== kind && kind < 2 && i < 2 ? 'even-odd-swapped' : undefined))),
      explanation: why,
    });
  },
};
export const symmetryCount: Spec = {
  id: nuGen('symmetry-count'), title: 'Rechenarbeit sparen mit Symmetrie', skills: Y, difficulties: [2, 3, 5], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const N = rng.int(3, 12);
    if (l === 2) { const even = rng.chance(0.5); return ask({
      instruction: `Du willst die Fourier-Reihe einer ${even ? 'geraden' : 'ungeraden'} Funktion bis ${m(`n=${N}`)} ausrechnen. Ohne Symmetrie wären das ${m('a_0')}, ${m(`a_1`)} bis ${m(`a_{${N}}`)} und ${m('b_1')} bis ${m(`b_{${N}}`)}, also ${2 * N + 1} Integrale. Wie viele davon sind von selbst 0, und wie viele musst du noch rechnen?`,
      find: [{ name: '\\text{von selbst 0}', value: even ? N : N + 1, wrong: [[even ? N + 1 : N, even ? 'Weg fallen die Sinuswellen. a₀ bleibt.' : 'Auch a₀ fällt weg, denn der Mittelwert ist 0.', B('even-odd-swapped')]] }, { name: '\\text{noch zu rechnen}', value: even ? N + 1 : N, wrong: [[even ? N : N + 1, even ? 'Vergiss a₀ nicht.' : 'a₀ gehört zu den Kosinuswellen und fällt mit weg.', B('even-odd-swapped')]] }],
      hints: [even ? 'Gerade heißt: nur Kosinus und Mittelwert bleiben.' : 'Ungerade heißt: nur Sinus bleibt.', `Es bleiben ${m(even ? `a_0,\\ldots,a_{${N}}` : `b_1,\\ldots,b_{${N}}`)}.`], solution: `${even ? N : N + 1} sind 0, ${even ? N + 1 : N} bleiben. Das ist rund die halbe Arbeit gespart.`,
    }); }
    if (l === 3) { const [k, h] = [rng.int(1, 12), rng.int(2, 6)]; return ask({
      instruction: `f ist ungerade mit der Periode ${m('T=2\\pi')}. Du hast schon ${m(`\\int_0^{\\pi}f(x)\\cdot\\sin(${h}x)\\,dx=${k}\\pi`)} ausgerechnet. Wie groß sind ${m(`b_{${h}}`)} und ${m(`a_{${h}}`)}? Es ist ${m('b_n=\\frac{1}{\\pi}\\int_{-\\pi}^{\\pi}f(x)\\cdot\\sin(nx)\\,dx')}.`,
      find: [{ name: `b_{${h}}`, value: 2 * k, wrong: [[k, 'Die linke Hälfte bringt noch einmal dasselbe: minus mal minus ist plus.'], [0, 'Bei ungeraden Funktionen bleiben gerade die Sinuswellen.', B('even-odd-swapped')]] }, { name: `a_{${h}}`, value: 0, wrong: [[2 * k, 'Bei ungeraden Funktionen fallen die Kosinuswellen weg.', B('even-odd-swapped')]] }],
      hints: ['Ungerade mal ungerade ist gerade: Beide Hälften sind gleich groß.', `${m(`\\frac{1}{\\pi}\\cdot 2\\cdot ${k}\\pi`)}.`], solution: `${m(`b_{${h}}=${2 * k}`)}, ${m(`a_{${h}}=0`)}. Eine halbe Periode reicht, dann verdoppeln.`,
    }); }
    const even = rng.chance(0.5); const M = 2 * rng.int(3, 12);
    return ask({
      instruction: `Eine Schwingung ist ${even ? 'gerade' : 'ungerade'}, und ihre zweite Halbperiode ist genau das Negative der ersten. Dann fehlen auch alle geraden Oberwellen. Wie viele Koeffizienten bis ${m(`n=${M}`)} sind noch zu rechnen, und wie groß ist der Mittelwert?`,
      find: [{ name: '\\text{noch zu rechnen}', value: M / 2, wrong: [[M, `Von 1 bis ${M} zählen nur die ungeraden.`, B('even-harmonics')], [M / 2 + 1, 'a₀ fällt auch weg.']] }, { name: '\\text{Mittelwert}', value: 0, wrong: [[1, 'Oben und unten heben sich genau auf.']] }],
      hints: [`Es bleiben ${m(even ? 'a_1,a_3,a_5,\\ldots' : 'b_1,b_3,b_5,\\ldots')}`, `Wie viele ungerade Zahlen gibt es bis ${M}?`], solution: `${M / 2} von ${2 * M + 1}. Rechteck und Dreieck haben genau diese doppelte Symmetrie.`,
    });
  },
};
export const FOURIER_GENERATORS: readonly Spec[] = [seriesFrequency, seriesMean, seriesSquare, seriesSaw, symmetryPick, symmetryCount];
