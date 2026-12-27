/** Summen und Reihen: Summenzeichen, geometrische Reihe, Kriterien, Induktion, Potenzreihen. */
import { lead, signed } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import { sqBug, sqGen, sqSkill } from '../ids';
import { ALL, ask, dec, frac, gcd, m, q, type Spec, times, VALUES } from './common';

const COUNT = sqBug('sum-count');
const START = sqBug('geo-start-ignored');
const NULL = sqBug('null-means-sum');
const FLIP = sqBug('ratio-flipped');
const SIGN = sqBug('alternating-sign');
const IND = sqBug('induction-start');
const RAD = sqBug('radius-inverted');
const sum = (from: number | string, to: number | string, term: string, k = 'k'): string => `\\sum_{${k}=${from}}^{${to}}${term}`;
const gauss = (n: number): number => (n * (n + 1)) / 2;

export const sigmaValueGen: Spec = {
  id: sqGen('sigma-value'),
  title: 'Summenzeichen ausrechnen',
  skills: [sqSkill('sigma')],
  difficulties: ALL,
  provokes: [COUNT],
  ...VALUES,
  makeCore(rng, d) {
    if (d === 5) {
      const [lo, c] = [rng.int(2, 9), rng.int(2, 9)];
      const cnt = rng.int(4, 12);
      return ask({
        instruction: `Wie groß muss die obere Grenze n sein? ${m(`${sum(lo, 'n', `${c}`)}=${cnt * c}`)}`,
        find: [{ name: 'n', value: lo + cnt - 1, wrong: [[cnt, 'So viele Summanden sind es. Die Zählung beginnt aber nicht bei 1.'], [lo + cnt, 'Einer zu viel: Die untere Grenze zählt schon mit.', COUNT]] }],
        hints: [`Jeder Summand ist ${c}. Wie viele brauchst du?`, `Es sind ${cnt} Summanden, und der erste gehört zu k = ${lo}.`],
        solution: `${cnt} Summanden ab ${lo}: Der letzte gehört zu ${m(`n=${lo}+${cnt - 1}=${lo + cnt - 1}`)}.`,
      });
    }
    const lo = d <= 1 ? 1 : rng.int(2, 5);
    const hi = lo + (d === 2 ? rng.int(4, 9) : 3);
    const [a, b] = [rng.int(2, 6), rng.int(1, 9)];
    const [term, f]: [string, (k: number) => number] = d === 1 ? [`${a}k`, (k) => a * k] : d === 2 ? [`${b + 1}`, () => b + 1] : d === 3 ? [`\\left(${a}k-${b}\\right)`, (k) => a * k - b] : [`\\left(k^2-${b}\\right)`, (k) => k * k - b];
    const xs = Array.from({ length: hi - lo + 1 }, (_, i) => f(lo + i));
    const total = xs.reduce((s, x) => s + x, 0);
    const cnt = hi - lo + 1;
    return ask({
      instruction: `Berechne ${m(sum(lo, hi, term))}.`,
      find: [{ name: '\\text{Summe}', value: total, wrong: [[total - xs[0]!, 'Der erste Summand fehlt. Beide Grenzen zählen mit.', COUNT], [total - xs.at(-1)!, 'Der letzte Summand fehlt. Beide Grenzen zählen mit.', COUNT], [xs.at(-1)!, 'Das ist nur der letzte Summand.']] }],
      hints: d === 2 ? ['Hier steht kein k. Jeder Summand ist also gleich, du musst nur zählen, wie viele es sind.', `Von ${lo} bis ${hi} sind es ${cnt} Summanden.`] : [`Setz für k der Reihe nach ${lo} bis ${hi} ein und zähl alles zusammen.`, `Die Summanden sind ${xs.map((x) => dec(x).replace('{,}', ',')).join(', ')}.`],
      solution: d === 2 ? `${cnt} Summanden zu je ${b + 1}: ${m(`${cnt}\\cdot ${b + 1}=${total}`)}.` : `${m(`${xs.map((x, i) => (i && x >= 0 ? `+${x}` : `${x}`)).join('')}=${total}`)}.`,
    });
  },
};

export const sigmaFormulaGen: Spec = {
  id: sqGen('sigma-formula'),
  title: 'Große Summen mit Formel',
  skills: [sqSkill('sigma')],
  difficulties: ALL,
  provokes: [COUNT],
  ...VALUES,
  makeCore(rng, d) {
    if (d === 1) {
      const n = rng.int(9, 60);
      return ask({
        instruction: `Zähl alle Zahlen von 1 bis ${n} zusammen, aber nicht einzeln.`,
        find: [{ name: '\\text{Summe}', value: gauss(n), wrong: [[n * (n + 1), 'Noch halbieren: So hast du jede Zahl zweimal gezählt.'], [(n * n) / 2, `Ein Paar ergibt ${n + 1}, nicht ${n}.`], [gauss(n - 1), `Die ${n} selbst fehlt noch.`, COUNT]] }],
        hints: [`Bilde Paare: die erste und die letzte Zahl, die zweite und die vorletzte. Jedes Paar ergibt ${n + 1}.`, `${m(`\\frac{${n}\\cdot ${n + 1}}{2}`)}.`],
        solution: `${m(`\\frac{${n}\\cdot ${n + 1}}{2}=${gauss(n)}`)}.`,
      });
    }
    if (d === 2) {
      const [c, n] = [rng.int(2, 9), 10 * rng.int(1, 5)];
      return ask({
        instruction: `Berechne ${m(sum(1, n, `${c}k`))} geschickt.`,
        find: [{ name: '\\text{Summe}', value: c * gauss(n), wrong: [[gauss(n), `Der Faktor ${c} fehlt noch.`], [c * gauss(n - 1), 'Der letzte Summand fehlt.', COUNT], [2 * c * gauss(n), 'Noch halbieren.']] }],
        hints: [`Zieh den Faktor ${c} vor die Summe.`, `${m(`${c}\\cdot\\frac{${n}\\cdot ${n + 1}}{2}`)}.`],
        solution: `${m(`${c}\\cdot ${gauss(n)}=${c * gauss(n)}`)}.`,
      });
    }
    if (d === 3) {
      const [a, k, n] = [rng.int(2, 20), rng.int(2, 6), rng.int(8, 20)];
      const last = a + (n - 1) * k;
      const s = (n * (a + last)) / 2;
      return ask({
        instruction: `Ein Hörsaal hat ${n} Reihen. Die erste hat ${a} Plätze, jede weitere ${k} mehr. Wie viele Plätze hat die letzte Reihe, und wie viele sind es im ganzen Saal?`,
        find: [
          { name: '\\text{letzte Reihe}', value: last, wrong: [[a + n * k, `Bis Reihe ${n} sind es nur ${n - 1} Schritte.`, sqBug('index-shift')]] },
          { name: '\\text{alle Plätze}', value: s, wrong: [[n * (a + last), 'Noch halbieren.'], [n * last, 'So groß ist nur die letzte Reihe.']] },
        ],
        hints: ['Erste und letzte Reihe zusammen sind so viel wie zweite und vorletzte. Der Mittelwert ist also die halbe Summe aus erster und letzter.', `Die letzte Reihe hat ${m(`${a}+${n - 1}\\cdot ${k}=${last}`)} Plätze. Dann ${m(`${n}\\cdot\\frac{${a}+${last}}{2}`)}.`],
        solution: `${m(`${n}\\cdot\\frac{${a}+${last}}{2}=${s}`)} Plätze.`,
      });
    }
    if (d === 4) {
      const [lo, hi] = [rng.int(11, 30), rng.int(40, 80)];
      const s = gauss(hi) - gauss(lo - 1);
      return ask({
        instruction: `Berechne ${m(sum(lo, hi, 'k'))}.`,
        find: [{ name: '\\text{Summe}', value: s, wrong: [[gauss(hi) - gauss(lo), `Du hast auch die ${lo} abgezogen, sie gehört aber dazu.`, COUNT], [gauss(hi), `Die Zahlen von 1 bis ${lo - 1} gehören nicht dazu.`]] }],
        hints: [`Nimm alles von 1 bis ${hi} und zieh ab, was zu viel ist.`, `${m(`${gauss(hi)}-${gauss(lo - 1)}`)}, denn von 1 bis ${lo - 1} sind es ${gauss(lo - 1)}.`],
        solution: `${m(`\\frac{${hi}\\cdot ${hi + 1}}{2}-\\frac{${lo - 1}\\cdot ${lo}}{2}=${gauss(hi)}-${gauss(lo - 1)}=${s}`)}.`,
      });
    }
    const n = rng.int(12, 60);
    return ask({
      instruction: `Du stapelst Rohre: oben 1, darunter 2, dann 3 und so weiter. Insgesamt sind es ${gauss(n)} Rohre. Wie viele Lagen hat der Stapel?`,
      find: [{ name: 'n', value: n, wrong: [[n + 1, 'Knapp daneben, mach die Probe.'], [n - 1, 'Knapp daneben, mach die Probe.'], [gauss(n) / 2, 'So einfach geht es nicht, die Lagen sind verschieden groß.']] }],
      check: `\\frac{n\\cdot\\left(n+1\\right)}{2}=${gauss(n)}`,
      hints: [`Es gilt ${m(`\\frac{n(n+1)}{2}=${gauss(n)}`)}.`, `Zwei Nachbarzahlen ergeben malgenommen ${2 * gauss(n)}. Schätz mit der Wurzel daraus.`],
      solution: `${m(`${n}\\cdot ${n + 1}=${2 * gauss(n)}`)}, also sind es ${n} Lagen.`,
    });
  },
};

export const sigmaReadGen: Spec = {
  id: sqGen('sigma-read'),
  title: 'Summe kurz schreiben',
  skills: [sqSkill('sigma')],
  difficulties: [1, 3],
  provokes: [COUNT],
  ...VALUES,
  makeCore(rng, d) {
    const [a, n] = [rng.int(2, 7), rng.int(5, 12)];
    if (d === 1)
      return choiceCore({
        instruction: `Die Summe ${m(`${a}+${2 * a}+${3 * a}+\\ldots+${n * a}`)} soll kurz mit dem Summenzeichen stehen.`,
        question: 'Welche Schreibweise stimmt?',
        options: shuffle(rng, [
          { text: m(sum(1, n, `${a}k`)), correct: true, feedback: 'Richtig. Unten steht der Anfang, oben das Ende, dahinter, was zusammengezählt wird.' },
          { text: m(sum(1, n * a, 'k')), correct: false, feedback: `Hier würden alle Zahlen von 1 bis ${n * a} zusammengezählt.` },
          { text: m(sum(1, n - 1, `${a}k`)), correct: false, feedback: `Der letzte Summand wäre dann ${(n - 1) * a}.`, bug: COUNT },
          { text: m(sum(a, n, 'k')), correct: false, feedback: `Hier beginnt die Zählung bei ${a}, und jeder Schritt bringt nur 1 dazu.` },
        ]),
        explanation: `Der Summand auf Platz k ist ${a} · k. Der letzte ist ${n * a}, also läuft k bis ${n}.`,
      });
    const lo = rng.int(2, 6);
    return choiceCore({
      instruction: `In ${m(`${sum(lo, lo + n, `k`)}`)} soll die Zählung bei 1 beginnen, ohne dass sich der Wert ändert.`,
      question: 'Welche Summe ist gleich?',
      options: shuffle(rng, [
        { text: m(sum(1, n + 1, `\\left(k+${lo - 1}\\right)`)), correct: true, feedback: `Richtig. Für k = 1 steht ${lo} da, für k = ${n + 1} steht ${lo + n} da.` },
        { text: m(sum(1, n, `\\left(k+${lo - 1}\\right)`)), correct: false, feedback: `Es sind ${n + 1} Summanden, hier wären es nur ${n}.`, bug: COUNT },
        { text: m(sum(1, n + 1, `\\left(k+${lo}\\right)`)), correct: false, feedback: `Für k = 1 stünde hier ${lo + 1} statt ${lo}.` },
        { text: m(sum(1, n + 1, 'k')), correct: false, feedback: 'Jeder Summand ist jetzt zu klein. Was du unten wegnimmst, musst du innen dazugeben.' },
      ]),
      explanation: `Unten und oben ${lo - 1} weniger, dafür innen ${lo - 1} mehr. Anzahl der Summanden: ${lo + n} − ${lo} + 1 = ${n + 1}.`,
    });
  },
};

const RATIOS = [[1, 2], [1, 3], [1, 4], [2, 3], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5]] as const;

export const geoInfiniteGen: Spec = {
  id: sqGen('geo-infinite'),
  title: 'Unendlich viele Summanden',
  skills: [sqSkill('geometric')],
  difficulties: ALL,
  provokes: [START],
  ...VALUES,
  makeCore(rng, d) {
    const [u, v] = d <= 1 ? rng.pick([[1, 2], [1, 3], [1, 4], [1, 5]] as const) : rng.pick(RATIOS);
    const a = d <= 1 ? 1 : (v - u) * rng.int(1, 6);
    if (d === 1) {
      const k = rng.int(1, 9);
      return ask({
        instruction: `Die Summanden werden immer kleiner, jeder ist ${m(frac(1, v))} vom vorigen. Welchen Wert hat ${m(`${k}+${frac(k, v)}+${frac(k, v * v)}+\\ldots`)}?`,
        find: [{ name: '\\text{Wert}', value: q(k * v, v - 1), wrong: [...(k > 1 ? [[q(v, v - 1), `So viel wäre es, wenn die Reihe mit 1 anfinge. Sie beginnt mit ${k}.`, START] as const] : []), [q(k * (v + 1), v), 'Das sind erst die ersten zwei Summanden.'], [q(k * (v - 1), v), 'Der Bruch steht auf dem Kopf: Geteilt wird durch 1 minus Faktor.']] }],
        hints: ['Der Wert ist das erste Glied, geteilt durch 1 minus den Faktor.', `${m(`\\frac{${k}}{1-${frac(1, v)}}=\\frac{${k}}{${frac(v - 1, v)}}`)}.`],
        solution: `${m(`\\frac{${k}}{${frac(v - 1, v)}}=${frac(k * v, v - 1)}`)}.`,
      });
    }
    const value = (a * v) / (v - u);
    if (d === 2 || d === 3) {
      const neg = d === 3;
      const val = neg ? q(a * v, v + u) : q(value, 1);
      const r = `${neg ? '-' : ''}${frac(u, v)}`;
      const s2 = frac(a * u, v);
      const s3 = frac(a * u * u, v * v);
      return ask({
        instruction: `Jeder Summand entsteht aus dem vorigen durch Malnehmen mit ${m(r)}. Welchen Wert hat ${m(`${a}${neg ? '-' : '+'}${s2}+${s3}${neg ? '-' : '+'}\\ldots`)}?`,
        find: [{ name: '\\text{Wert}', value: val, wrong: [[neg ? q(v, v + u) : q(v, v - u), `So viel wäre es bei einem Anfang mit 1. Die Reihe beginnt mit ${a}.`, START], ...(neg ? [[q(value, 1), 'Der Faktor ist negativ. Aus 1 minus Faktor wird hier ein Plus.', SIGN] as const] : [])] }],
        hints: ['Erstes Glied durch (1 minus Faktor).', `${m(`\\frac{${a}}{1${neg ? '+' : '-'}${frac(u, v)}}=\\frac{${a}}{${frac(neg ? v + u : v - u, v)}}`)}.`],
        solution: `${m(`${a}:${frac(neg ? v + u : v - u, v)}=${neg ? frac(a * v, v + u) : value}`)}.`,
      });
    }
    if (d === 4) {
      const p = rng.int(1, 98);
      const g = gcd(p, 99);
      const s = String(p).padStart(2, '0');
      if (p % 11 === 0) return geoInfiniteGen.makeCore(rng, d, 'scratchpad');
      return ask({
        instruction: `${m(`0{,}\\overline{${s}}=0{,}${s}${s}${s}\\ldots`)} ist eine geometrische Reihe: ${m(`\\frac{${p}}{100}+\\frac{${p}}{10000}+\\ldots`)} Schreib die Zahl als gekürzten Bruch.`,
        find: [{ name: `0{,}\\overline{${s}}`, value: q(p, 99), wrong: [[q(p, 100), 'Das ist nur der erste Summand.'], [q(p, 90), 'Zwei Ziffern wiederholen sich, unten steht deshalb 99.']] }],
        hints: ['Der Faktor von einem Summanden zum nächsten ist ein Hundertstel.', `${m(`\\frac{${p}}{100}:\\left(1-\\frac{1}{100}\\right)=\\frac{${p}}{100}\\cdot\\frac{100}{99}`)}.`],
        solution: `${m(`\\frac{${p}}{99}${g > 1 ? `=${frac(p, 99)}` : ''}`)}.`,
      });
    }
    return ask({
      instruction: `Eine geometrische Reihe beginnt mit ${a} und hat den Wert ${value}. Mit welchem Faktor q entsteht jeder Summand aus dem vorigen?`,
      find: [{ name: 'q', value: q(u, v), wrong: [[q(v - u, v), 'Das ist 1 minus Faktor. Noch von 1 abziehen.'], [q(v, u), 'Der Faktor muss kleiner als 1 sein, sonst gäbe es keinen festen Wert.']] }],
      check: `\\frac{${a}}{1-q}=${value}`,
      hints: [`Es gilt ${m(`\\frac{${a}}{1-q}=${value}`)}.`, `${m(`1-q=\\frac{${a}}{${value}}=${frac(a, value)}`)}.`],
      solution: `${m(`q=1-${frac(a, value)}=${frac(u, v)}`)}.`,
    });
  },
};

export const geoFiniteGen: Spec = {
  id: sqGen('geo-finite'),
  title: 'Die ersten n Summanden',
  skills: [sqSkill('geometric')],
  difficulties: [1, 3, 5],
  provokes: [sqBug('index-shift')],
  ...VALUES,
  makeCore(rng, d) {
    if (d === 5) {
      const [a, n] = [rng.int(1, 9), rng.int(5, 9)];
      const s = a * (2 ** n - 1);
      return ask({
        instruction: `Am ersten Tag sparst du ${a} Cent, danach jeden Tag doppelt so viel wie am Tag davor. Nach wie vielen Tagen hast du genau ${s} Cent?`,
        find: [{ name: 'n', value: n, wrong: [[n - 1, 'Dann fehlt noch ein Tag. Der letzte bringt mehr als alle davor zusammen.', sqBug('index-shift')], [n + 1, 'Einer zu viel.']] }],
        hints: [`Die Summe ist ${m(`${a}\\cdot\\left(2^n-1\\right)`)}.`, `${m(`2^n-1=${s}:${a}=${2 ** n - 1}`)}.`],
        solution: `${m(`2^n=${2 ** n}`)}, also ${m(`n=${n}`)} Tage.`,
      });
    }
    const [a, r, n] = [rng.int(1, 5), d === 1 ? 2 : rng.pick([3, 4, 5]), d === 1 ? rng.int(5, 8) : rng.int(4, 5)];
    const s = (a * (r ** n - 1)) / (r - 1);
    return ask({
      instruction: `Zähl die ersten ${n} Glieder zusammen: ${m(`${a}+${a * r}+${a * r * r}+\\ldots`)}`,
      find: [{ name: `s_{${n}}`, value: s, wrong: [[(a * (r ** (n - 1) - 1)) / (r - 1), `Das sind nur ${n - 1} Glieder.`, sqBug('index-shift')], [a * r ** (n - 1), 'Das ist nur das letzte Glied, nicht die Summe.'], ...(r > 2 ? [[a * (r ** n - 1), `Teile noch durch ${r - 1}, das ist Faktor minus 1.`] as const] : [])] }],
      hints: [`Der Faktor ist ${r}. Die Summe ist erstes Glied mal (Faktor hoch Anzahl minus 1), geteilt durch (Faktor minus 1).`, r === 2 ? `Beim Verdoppeln kommt das heraus: ${m(`${times(a)}\\left(2^{${n}}-1\\right)`)}.` : `${m(`${times(a)}\\frac{${r}^{${n}}-1}{${r}-1}=${times(a)}\\frac{${r ** n - 1}}{${r - 1}}`)}.`],
      solution: `${m(`${a === 1 ? `\\frac{${r ** n - 1}}{${r - 1}}` : `${a}\\cdot ${(r ** n - 1) / (r - 1)}`}=${s}`)}.`,
    });
  },
};

export const geoStoryGen: Spec = {
  id: sqGen('geo-story'),
  title: 'Ball, Pendel, Medikament',
  skills: [sqSkill('geometric')],
  difficulties: [2, 4, 5],
  provokes: [START],
  ...VALUES,
  makeCore(rng, d) {
    const [u, v] = rng.pick([[1, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 5]] as const);
    if (d === 2) {
      const a = (v - u) * rng.int(2, 12);
      const s = (a * v) / (v - u);
      return ask({
        instruction: `Ein Pendel schwingt aus. Der erste Schwung ist ${a} cm lang, jeder weitere hat ${m(frac(u, v))} der Länge davor. Welchen Weg legt es insgesamt höchstens zurück (in cm)?`,
        find: [{ name: '\\text{Weg}', value: s, wrong: [[q(v, v - u), `Du hast mit einem ersten Schwung von 1 cm gerechnet.`, START], [q(a * (v + u), v), 'Das sind erst zwei Schwünge.']] }],
        hints: ['Unendlich viele Schwünge, trotzdem ein fester Weg: erstes Glied durch (1 minus Faktor).', `${m(`\\frac{${a}}{1-${frac(u, v)}}=\\frac{${a}}{${frac(v - u, v)}}`)}.`],
        solution: `${m(`${a}\\cdot\\frac{${v}}{${v - u}}=${s}`)} cm. Diesem Wert kommt es beliebig nahe.`,
      });
    }
    if (d === 4) {
      const h = v * rng.int(1, 6) * (v - u);
      const rest = (2 * h * u) / (v - u);
      return ask({
        instruction: `Ein Ball fällt aus ${h} dm Höhe und springt jedes Mal auf ${m(frac(u, v))} der vorigen Höhe zurück. Wie weit ist er nach oben und unten unterwegs, bis er liegen bleibt (in dm)?`,
        find: [{ name: '\\text{Weg}', value: h + rest, wrong: [[(h * v) / (v - u), 'Nach jedem Aufprall geht es hinauf und wieder hinunter. Diese Strecken zählen doppelt.'], [(2 * h * v) / (v - u), 'Der erste Fall geht nur abwärts, er zählt einfach.', START]] }],
        hints: [`Der erste Fall zählt einmal. Jeder Sprung danach zählt doppelt, hinauf und hinunter.`, `Der erste Sprung ist ${(h * u) / v} dm hoch: ${m(`${h}+2\\cdot\\frac{${(h * u) / v}}{1-${frac(u, v)}}`)}.`],
        solution: `${m(`${h}+2\\cdot ${rest / 2}=${h + rest}`)} dm.`,
      });
    }
    const [w, dose] = [rng.pick([2, 4, 5, 10]), 10 * rng.int(2, 12)];
    const stay = q(1, w);
    return ask({
      instruction: `Du nimmst jeden Tag ${dose} mg eines Mittels. Bis zum nächsten Tag ist nur noch ${m(frac(1, w))} davon im Körper. Welchem Höchstwert (in mg) nähert sich die Menge gleich nach der Einnahme?`,
      find: [{ name: '\\text{Menge}', value: q(dose * w, w - 1), wrong: [[q(dose * (w + 1), w), 'Das ist erst der zweite Tag.'], [q(w, w - 1), 'Die Dosis fehlt noch als erstes Glied.', START]] }],
      hints: [`Im Körper sind die heutige Dosis, ${m(frac(stay.num, stay.den))} der gestrigen, noch weniger von vorgestern und so weiter.`, `${m(`\\frac{${dose}}{1-${frac(1, w)}}`)}.`],
      solution: `${m(`${dose}\\cdot\\frac{${w}}{${w - 1}}=${frac(dose * w, w - 1)}`)} mg.`,
    });
  },
};

export const nullTestGen: Spec = {
  id: sqGen('null-test'),
  title: 'Hat die Summe einen festen Wert?',
  skills: [sqSkill('ratio-test')],
  difficulties: [1, 3, 4],
  provokes: [NULL],
  ...VALUES,
  makeCore(rng, d) {
    const [a, b] = [rng.int(2, 9), rng.int(2, 9)];
    type Case = readonly [term: string, right: number, why: string];
    const T = ['Nein, denn die Summanden gehen nicht gegen 0.', 'Ja, sie hat einen festen Wert.', 'Nein, obwohl die Summanden gegen 0 gehen.'];
    const cases: readonly Case[] =
      d === 1
        ? [
            [`\\frac{n}{n+${b}}`, 0, 'Die Summanden gehen gegen 1. Zählst du immer wieder fast 1 dazu, wächst die Summe ohne Ende.'],
            [`\\left(\\frac{1}{${b}}\\right)^n`, 1, `Eine geometrische Reihe mit dem Faktor 1/${b}. Der liegt unter 1.`],
            [`\\frac{${a}n+1}{n}`, 0, `Die Summanden gehen gegen ${a}, nicht gegen 0.`],
            [`${a}\\cdot\\left(\\frac{1}{${b}}\\right)^n`, 1, `Eine geometrische Reihe mit dem Faktor 1/${b}, das ${a}-Fache ändert daran nichts.`],
          ]
        : d === 3
          ? [
              [`\\frac{${a}}{n}`, 2, `Das ist das ${a}-Fache von 1 + 1/2 + 1/3 + …, der harmonischen Reihe. Sie wächst langsam, aber über jede Zahl hinaus.`],
              [`\\frac{${a}}{n^2}`, 1, 'Bei n² im Nenner werden die Summanden schnell genug klein.'],
              [`\\frac{1}{n+${b}}`, 2, `Das ist die harmonische Reihe ohne ihre ersten ${b} Glieder. Endlich viele wegzulassen ändert nichts.`],
              [`\\frac{1}{n^${b === 2 ? 3 : b}}`, 1, 'Die Hochzahl von n im Nenner ist größer als 1, das reicht.'],
            ]
          : [
              [`\\frac{${a}}{\\sqrt{n}}`, 2, 'Eins durch Wurzel n ist sogar größer als 1/n. Wenn schon deren Summe wächst, dann diese erst recht.'],
              [`\\frac{n^2}{${a}n^2+${b}}`, 0, `Die Summanden gehen gegen 1/${a}. Das ist nicht 0.`],
              [`\\frac{${a}}{n^2+${b}}`, 1, `Jeder Summand ist kleiner als ${a}/n², und deren Summe hat schon einen festen Wert.`],
              [`\\frac{n}{n^2+${b}}`, 2, 'Für große n ist das fast 1/n, und diese Summe wächst ohne Ende.'],
            ];
    const [term, right, why] = rng.pick(cases);
    return choiceCore({
      instruction: `Zähl unendlich viele Summanden zusammen: ${m(sum(1, '\\infty', term, 'n'))}.`,
      question: 'Hat diese Summe einen festen Wert?',
      options: T.map((text, i) => ({ text, correct: i === right, feedback: `${i === right ? 'Richtig. ' : ''}${why}`, ...(right === 2 && i === 1 ? { bug: NULL } : {}) })),
      explanation: `${why} Die Reihenfolge ist immer gleich: Gehen die Summanden gegen 0? Wenn nein, bist du fertig. Wenn ja, musst du weiterprüfen.`,
    });
  },
};

export const ratioGen: Spec = {
  id: sqGen('ratio'),
  title: 'Quotienten bilden',
  skills: [sqSkill('ratio-test')],
  difficulties: [2, 3, 5],
  provokes: [FLIP],
  ...VALUES,
  makeCore(rng, d) {
    const b = rng.int(2, 9);
    if (d === 5) {
      const top = rng.chance(0.5);
      const power = (x: string, e: number): string => (e === 1 ? x : `${x}^{${e}}`);
      const k = rng.int(1, 3);
      const L = top ? b : q(1, b);
      return ask({
        instruction: `Prüfe ${m(sum(1, '\\infty', top ? `\\frac{${b}^n}{${power('n', k)}}` : `\\frac{${power('n', k)}}{${b}^n}`, 'n'))}. Welchem Wert nähert sich ${m('\\frac{a_{n+1}}{a_n}')}, und hat die Reihe einen festen Wert? Trag 1 für ja und 0 für nein ein.`,
        find: [
          { name: '\\text{Quotient}', value: L, wrong: [[top ? q(1, b) : b, 'Der Bruch steht auf dem Kopf: Oben gehört das nächste Glied hin.', FLIP], [1, `Der Teil mit n geht gegen 1, die ${b} bleibt aber übrig.`]] },
          { name: '\\text{fester Wert}', value: top ? 0 : 1, wrong: [[top ? 1 : 0, 'Unter 1 heißt ja, über 1 heißt nein.', FLIP]] },
        ],
        hints: [`Die Potenzen von n gehen im Quotienten gegen 1. Von ${b} hoch n bleibt ein Faktor übrig.`, `${m(`\\frac{a_{n+1}}{a_n}=${top ? `${b}\\cdot${power('\\left(\\frac{n}{n+1}\\right)', k)}` : `\\frac{1}{${b}}\\cdot${power('\\left(\\frac{n+1}{n}\\right)', k)}`}`)}.`],
        solution: `Der Quotient geht gegen ${m(top ? `${b}` : `\\frac{1}{${b}}`)}. Das ist ${top ? 'größer als 1, also gibt es keinen festen Wert' : 'kleiner als 1, also hat die Reihe einen festen Wert'}.`,
      });
    }
    if (d === 2) {
      const [u, v] = rng.pick(RATIOS);
      const a = rng.int(2, 9);
      return ask({
        instruction: `Bilde für ${m(`a_n=${a}\\cdot\\left(${frac(u, v)}\\right)^n`)} den Quotienten ${m('\\frac{a_{n+1}}{a_n}')}, also nächstes Glied durch jetziges.`,
        find: [{ name: '\\text{Quotient}', value: q(u, v), wrong: [[q(v, u), 'Der Bruch steht auf dem Kopf: Oben gehört das nächste Glied hin.', FLIP], [q(a * u, v), `Die ${a} steht oben und unten, sie kürzt sich weg.`]] }],
        hints: ['Vom jetzigen zum nächsten Glied kommt genau ein Faktor dazu.', `Die ${a} und alle gemeinsamen Faktoren kürzen sich.`],
        solution: `Übrig bleibt genau ein Faktor: ${m(frac(u, v))}. Er liegt unter 1, also hat die Summe einen festen Wert.`,
      });
    }
    const n = rng.int(2, 6);
    return ask({
      instruction: `Für ${m(`a_n=\\frac{n}{${b}^n}`)} soll der Quotient ${m('\\frac{a_{n+1}}{a_n}')} an einer Stelle ausgerechnet werden. Wie groß ist er für n = ${n}, und welchem Wert nähert er sich für große n?`,
      find: [
        { name: `n=${n}`, value: q(n + 1, n * b), wrong: [[q(n * b, n + 1), 'Der Bruch steht auf dem Kopf.', FLIP], [q(n + 1, n), `Der Faktor aus dem Nenner fehlt: Dort kommt eine ${b} dazu.`]] },
        { name: 'n\\to\\infty', value: q(1, b), wrong: [[1, `Nur der Teil mit n geht gegen 1.`], [b, 'Der Bruch steht auf dem Kopf.', FLIP]] },
      ],
      hints: [`${m(`\\frac{n+1}{${b}^{n+1}}\\cdot\\frac{${b}^n}{n}`)}. Kürze die Potenzen von ${b}.`, `Übrig bleibt ${m(`\\frac{n+1}{n}\\cdot\\frac{1}{${b}}`)}.`],
      solution: `Für n = ${n}: ${m(`\\frac{${n + 1}}{${n}}\\cdot\\frac{1}{${b}}=${frac(n + 1, n * b)}`)}. Für große n geht der erste Bruch gegen 1, übrig bleibt ${m(`\\frac{1}{${b}}`)}.`,
    });
  },
};

export const leibnizGen: Spec = {
  id: sqGen('leibniz-error'),
  title: 'Wie genau ist die Teilsumme?',
  skills: [sqSkill('leibniz')],
  difficulties: ALL,
  provokes: [SIGN],
  ...VALUES,
  makeCore(rng, d) {
    if (d <= 2) {
      const [a, n] = d === 1 ? [1, rng.int(2, 3)] : [rng.int(1, 12), rng.int(3, 4)];
      const c = d === 1 ? rng.int(1, 12) : a;
      const terms = Array.from({ length: n }, (_, i) => [i % 2 ? -c : c, i + 1] as const);
      const value = terms.reduce((s, [t, b]) => s + (t * 12) / b, 0);
      const all = terms.reduce((s, [t, b]) => s + (Math.abs(t) * 12) / b, 0);
      return ask({
        instruction: `Rechne die ersten ${n} Summanden von ${m(`${c}-\\frac{${c}}{2}+\\frac{${c}}{3}-\\frac{${c}}{4}+\\ldots`)} zusammen. Gib einen Bruch an.`,
        find: [{ name: `s_${n}`, value: q(value, 12), wrong: [[q(all, 12), 'Das Vorzeichen wechselt: Jeder zweite Summand wird abgezogen.', SIGN]] }],
        hints: ['Achte auf die Vorzeichen: plus, minus, plus, minus.', `Der Hauptnenner ist ${n === 2 ? 2 : n === 3 ? 6 : 12}.`],
        solution: `${m(`${terms.map(([t, b], i) => `${t < 0 ? '-' : i ? '+' : ''}${b === 1 ? Math.abs(t) : `\\frac{${Math.abs(t)}}{${b}}`}`).join('')}=${frac(value, 12)}`)}.`,
      });
    }
    if (d === 3) {
      const [n, c] = [rng.int(3, 20), rng.int(1, 6)];
      return ask({
        instruction: `Bei ${m(`${c}-\\frac{${c}}{2}+\\frac{${c}}{3}-\\frac{${c}}{4}+\\ldots`)} hörst du nach ${n} Summanden auf. Der Fehler ist höchstens so groß wie der erste weggelassene Summand. Wie groß ist er also höchstens?`,
        find: [{ name: '\\text{Fehler}', value: q(c, n + 1), wrong: [[q(c, n), 'Das ist der letzte Summand, den du noch mitgenommen hast.', SIGN]] }],
        hints: ['Welcher Summand käme als nächster?', `Der Summand Nummer ${n + 1} ist ${m(`\\frac{${c}}{${n + 1}}`)}.`],
        solution: `Höchstens ${m(frac(c, n + 1))}.`,
      });
    }
    if (d === 4) {
      const k = 10 * rng.int(2, 100);
      return ask({
        instruction: `Wie viele Summanden von ${m('1-\\frac{1}{2}+\\frac{1}{3}-\\frac{1}{4}+\\ldots')} brauchst du mindestens, damit der Fehler sicher höchstens ${m(`\\frac{1}{${k}}`)} ist?`,
        find: [{ name: 'n', value: k - 1, wrong: [[k, `Mit ${k} klappt es auch, einer weniger reicht aber schon.`], [k + 1, 'Es geht mit weniger.']] }],
        hints: ['Der Fehler ist höchstens so groß wie der erste weggelassene Summand.', `Der erste weggelassene muss ${m(`\\frac{1}{${k}}`)} sein.`],
        solution: `Lässt du ab Summand ${k} alles weg, bleiben ${m(`n=${k - 1}`)} Summanden.`,
      });
    }
    const k = rng.int(4, 40);
    return ask({
      instruction: `Bei ${m('1-\\frac{1}{4}+\\frac{1}{9}-\\frac{1}{16}+\\ldots')} stehen im Nenner die Quadratzahlen. Wie viele Summanden brauchst du mindestens, damit der Fehler sicher höchstens ${m(`\\frac{1}{${k * k}}`)} ist?`,
      find: [{ name: 'n', value: k - 1, wrong: [[k * k - 1, `Im Nenner steht das Quadrat der Platznummer. Welche Zahl ergibt im Quadrat ${k * k}?`], [k, 'Einer weniger reicht schon.']] }],
      hints: ['Der erste weggelassene Summand begrenzt den Fehler.', `${m(`${k * k}=${k}^2`)}, das ist Summand Nummer ${k}.`],
      solution: `Weglassen darfst du ab Summand ${k}, also reichen ${m(`n=${k - 1}`)}.`,
    });
  },
};

export const compareGen: Spec = {
  id: sqGen('compare-series'),
  title: 'Welches Kriterium hilft?',
  skills: [sqSkill('leibniz')],
  difficulties: [2, 4],
  provokes: [NULL],
  ...VALUES,
  makeCore(rng, d) {
    const [a, b] = [rng.int(2, 9), rng.int(2, 9)];
    type Case = readonly [term: string, right: string, why: string, others: readonly (readonly [string, string, boolean?])[]];
    const yesLeib = 'Fester Wert: Das Vorzeichen wechselt, und die Beträge fallen gegen 0.';
    const yesCmp = 'Fester Wert: Jeder Summand ist kleiner als der einer Reihe, die schon einen hat.';
    const noHarm = 'Kein fester Wert: Sie ist mindestens so groß wie ein Vielfaches der harmonischen Reihe.';
    const noNull = 'Kein fester Wert: Die Summanden gehen gar nicht gegen 0.';
    const cases: readonly Case[] =
      d === 2
        ? [
            [`(-1)^n\\cdot\\frac{${a}}{n}`, yesLeib, `Ohne das wechselnde Vorzeichen wäre es das ${a}-Fache der harmonischen Reihe, und die wächst ohne Ende. Der Wechsel rettet sie.`, [[noHarm, 'Dann müssten alle Summanden dasselbe Vorzeichen haben.'], [noNull, `${a}/n geht gegen 0.`]]],
            [`\\frac{1}{n^2+${b}}`, yesCmp, `Jeder Summand ist kleiner als 1/n², und deren Summe hat einen festen Wert.`, [[yesLeib, 'Hier wechselt kein Vorzeichen.'], [noNull, 'Die Summanden gehen gegen 0.']]],
            [`(-1)^n\\cdot\\frac{n}{n+${b}}`, noNull, 'Die Beträge gehen gegen 1. Die Teilsummen springen für immer hin und her.', [[yesLeib, 'Das Vorzeichen wechselt, aber die Beträge fallen nicht gegen 0.', true], [yesCmp, 'Die Summanden werden gar nicht klein.', true]]],
          ]
        : [
            [`\\frac{1}{${a}^n+n}`, yesCmp, `Jeder Summand ist kleiner als 1/${a} hoch n, das ist eine geometrische Reihe.`, [[noHarm, `Im Nenner steht ${a} hoch n, das wächst viel schneller als n.`], [noNull, 'Die Summanden gehen gegen 0.']]],
            [`\\frac{n+${b}}{n^2}`, noHarm, `Jeder Summand ist größer als n/n², also größer als 1/n.`, [[yesCmp, 'Der Vergleich mit 1/n² klappt nicht, denn oben steht noch ein n.', true], [noNull, 'Die Summanden gehen gegen 0, nur zu langsam.']]],
            [`\\frac{(-1)^n}{\\sqrt{n+${a}}}`, yesLeib, 'Die Beträge fallen langsam, aber sie fallen gegen 0. Mit wechselndem Vorzeichen reicht das.', [[noNull, 'Eins durch eine wachsende Wurzel geht gegen 0.'], [noHarm, 'Dann müssten alle Summanden dasselbe Vorzeichen haben.']]],
          ];
    const [term, right, why, others] = rng.pick(cases);
    return choiceCore({
      instruction: `Beurteile ${m(sum(1, '\\infty', term, 'n'))}.`,
      question: 'Was stimmt, und warum?',
      options: shuffle(rng, [{ text: right, correct: true, feedback: `Richtig. ${why}` }, ...others.map(([text, feedback, bug]) => ({ text, correct: false, feedback, ...(bug ? { bug: NULL } : {}) }))]),
      explanation: why,
    });
  },
};

export const inductionStepGen: Spec = {
  id: sqGen('induction-step'),
  title: 'Der Schritt von n nach n + 1',
  skills: [sqSkill('induction')],
  difficulties: ALL,
  provokes: [COUNT],
  ...VALUES,
  makeCore(rng, d) {
    const [a, b] = [rng.int(2, 6), rng.int(1, 5)];
    if (d <= 2) {
      const n = d === 1 ? rng.int(3, 9) : rng.int(10, 20);
      const [name, term, s]: [string, (k: number) => number, (k: number) => number] = rng.chance(0.5) ? [`${a}k`, (k) => a * k, (k) => a * gauss(k)] : ['\\left(2k-1\\right)', (k) => 2 * k - 1, (k) => k * k];
      return ask({
        instruction: `Du weißt schon ${m(`${sum(1, n, name)}=${s(n)}`)}. Welcher Summand kommt dazu, wenn du bis ${n + 1} zählst, und wie groß ist die Summe dann?`,
        find: [
          { name: '\\text{neuer Summand}', value: term(n + 1), wrong: [[term(n), `Dieser Summand ist schon dabei. Neu ist der für k = ${n + 1}.`, COUNT]] },
          { name: '\\text{neue Summe}', value: s(n + 1), wrong: [[s(n), 'Zähl den neuen Summanden noch dazu.'], [s(n) + term(n), 'Du hast den alten letzten Summanden noch einmal gezählt.', COUNT]] },
        ],
        hints: [`Setz k = ${n + 1} in den Summanden ein.`, `Neu ist ${term(n + 1)}, dann ${m(`${s(n)}+${term(n + 1)}`)}.`],
        solution: `${m(`${s(n)}+${term(n + 1)}=${s(n + 1)}`)}. Genau das ist der Induktionsschritt, nur mit Zahlen.`,
      });
    }
    if (d === 3) {
      return choiceCore({
        instruction: `Die Formel für ${m(sum(1, 'n', `\\left(${a}k+${b}\\right)`))} soll mit Induktion bewiesen werden.`,
        question: 'Welcher Summand kommt beim Schritt von n auf n + 1 dazu?',
        options: shuffle(rng, [
          { text: m(`${a}\\left(n+1\\right)+${b}`), correct: true, feedback: 'Richtig. In den Summanden wird k = n + 1 eingesetzt.' },
          { text: m(`${a}n+${b}`), correct: false, feedback: 'Dieser Summand gehört zu k = n und ist schon dabei.', bug: COUNT },
          { text: m(`${a}n+${b}+1`), correct: false, feedback: `Die 1 gehört zum k, und das wird noch mit ${a} malgenommen.` },
          { text: m(`${a}+${b}`), correct: false, feedback: 'Das ist der erste Summand, nicht der neue.' },
        ]),
        explanation: `Für k = n + 1 steht da ${a} · (n + 1) + ${b}. Er wird zur Annahme dazugezählt.`,
      });
    }
    if (d === 4) {
      const [P, Q] = [3 * a + b, 2 * a + b];
      return ask({
        instruction: `Die Annahme sagt: ${m(`${sum(1, 'n', `\\left(${2 * a}k+${b}\\right)`)}=${a}n^2+${a + b}n`)}. Zähl den neuen Summanden ${m(`${2 * a}(n+1)+${b}`)} dazu und fass zusammen. Es kommt ${m(`${a}n^2+p\\cdot n+q`)} heraus. Wie heißen p und q?`,
        find: [
          { name: 'p', value: P, wrong: [[a + b, `Im neuen Summanden steckt auch ein n, und zwar ${2 * a}-mal.`], [a + b + 1, `Aus ${2 * a}(n + 1) kommen ${2 * a} n, nicht eines.`]] },
          { name: 'q', value: Q, wrong: [[b, `Beim Auflösen der Klammer bleibt auch ${2 * a} · 1 stehen.`], [b + 1, `Die 1 in der Klammer wird mit ${2 * a} malgenommen.`]] },
        ],
        hints: ['Lös zuerst die Klammer im neuen Summanden auf.', `Neu dazu kommt ${m(`${2 * a}n+${Q}`)}.`],
        solution: `${m(`${a}n^2+${a + b}n+${2 * a}n+${Q}=${a}n^2+${P}n+${Q}`)}. Dasselbe kommt heraus, wenn du in die Formel n + 1 statt n einsetzt: Der Schritt ist geschafft.`,
      });
    }
    const [c, e] = [rng.int(1, 6), rng.int(0, 9)];
    const S = (n: number) => c * n * n + e * n;
    return ask({
      instruction: `Jemand behauptet: ${m(`${sum(1, 'n', '\\left(p\\cdot k+q\\right)')}=${lead(c, 'n^2')}${signed(e, 'n')}`)} für jedes n. Finde p und q mit n = 1 und n = 2.`,
      find: [
        { name: 'p', value: 2 * c, wrong: [[c, 'Vergleiche den zweiten Summanden mit dem ersten, das ist der Unterschied p.']] },
        { name: 'q', value: e - c, wrong: [[e, `Der erste Summand ist p + q und muss ${S(1)} sein.`], [S(1), 'Das ist der ganze erste Summand, also p + q.']] },
      ],
      hints: [`Für n = 1 ist die Summe ${S(1)}, für n = 2 ist sie ${S(2)}. Der zweite Summand ist der Unterschied.`, `Der erste Summand ist ${S(1)}, der zweite ${S(2) - S(1)}. Der Unterschied dazwischen ist p.`],
      solution: `${m(`p=${S(2) - S(1)}${signed(-S(1))}=${2 * c}`)} und ${m(`q=${S(1)}-${2 * c}=${e - c}`)}.`,
    });
  },
};

export const inductionLogicGen: Spec = {
  id: sqGen('induction-logic'),
  title: 'Dominosteine: Was fehlt im Beweis?',
  skills: [sqSkill('induction')],
  difficulties: [1, 3],
  provokes: [IND],
  ...VALUES,
  makeCore(rng, d) {
    const [a, s] = [rng.int(2, 12), rng.int(1, 5)];
    if (d === 1) {
      const missing = rng.int(0, 1);
      return choiceCore({
        instruction: missing === 0 ? `Eine Aussage soll für alle n ab ${s} gelten. Gezeigt ist: Stimmt sie für irgendein n, dann auch für n + 1.` : `Eine Aussage soll für alle n ab ${s} gelten. Gezeigt ist: Sie stimmt für n = ${s}.`,
        question: 'Was fehlt noch?',
        options: [
          { text: `Der Anfang: Sie muss für n = ${s} nachgerechnet werden.`, correct: missing === 0, feedback: missing === 0 ? 'Richtig. Ohne den ersten Stein fällt keiner.' : 'Der Anfang ist schon da.' },
          { text: 'Der Schritt: Aus „stimmt für n“ muss „stimmt für n + 1“ folgen.', correct: missing === 1, feedback: missing === 1 ? 'Richtig. Jeder Stein muss den nächsten umwerfen.' : 'Der Schritt ist schon gezeigt.' },
          { text: 'Nichts, der Beweis ist fertig.', correct: false, feedback: 'Anfang und Schritt gehören zusammen. Einer allein beweist nichts.', bug: IND },
        ],
        explanation: 'Denk an eine Reihe Dominosteine: Der erste muss fallen, und jeder muss den nächsten umwerfen. Dann fallen alle.',
      });
    }
    return choiceCore({
      instruction: `Jemand „beweist“, dass ${m(`${sum(1, 'n', `${2 * a}k`)}=${a}n(n+1)+${s}`)} gilt. Der Schritt von n auf n + 1 geht wirklich auf. Prüf die Formel mit n = 1.`,
      question: 'Was ist hier los?',
      options: shuffle(rng, [
        { text: `Die Formel ist falsch: Für n = 1 steht links ${2 * a}, rechts ${2 * a + s}.`, correct: true, feedback: 'Richtig. Der Schritt allein beweist nichts, der Anfang muss auch stimmen.' },
        { text: 'Die Formel stimmt, denn der Schritt geht auf.', correct: false, feedback: `Setz n = 1 ein: ${2 * a} ist nicht ${2 * a + s}. Es fehlt der Anfang.`, bug: IND },
        { text: 'Der Schritt muss falsch sein, sonst käme das nicht heraus.', correct: false, feedback: `Der Schritt stimmt wirklich: Auf beiden Seiten kommt ${2 * a}(n + 1) dazu. Nur der Anfang passt nicht.` },
      ]),
      explanation: `Die ${s} am Ende stört beim Schritt nicht, weil sie auf beiden Seiten gleich bleibt. Erst der Anfang deckt sie auf.`,
    });
  },
};

export const radiusGen: Spec = {
  id: sqGen('radius'),
  title: 'Konvergenzradius bestimmen',
  skills: [sqSkill('power-series')],
  difficulties: ALL,
  provokes: [RAD],
  ...VALUES,
  makeCore(rng, d) {
    const [b, c] = [rng.int(2, 12), rng.int(1, 9)];
    const up = rng.chance(0.5);
    const R = up ? q(1, b) : q(b, 1);
    const flip = [up ? q(b, 1) : q(1, b), 'Umgekehrt: Der Radius ist der Kehrwert vom Faktor zwischen den Vorzahlen.', RAD] as const;
    if (d <= 2) {
      const extra = d === 2 ? rng.pick(['n', 'n^2', '\\left(n+1\\right)']) : '';
      const coef = up ? `${extra ? `${extra}\\cdot ` : ''}${b}^n` : `\\frac{${extra || '1'}}{${b}^n}`;
      return ask({
        instruction: `Für welche x hat ${m(sum(d === 2 ? 1 : 0, '\\infty', `${coef}\\cdot x^n`, 'n'))} einen festen Wert? Gesucht ist der Radius R: Für ${m('|x|<R')} klappt es, für ${m('|x|>R')} nicht.`,
        find: [{ name: 'R', value: R, wrong: [flip, [1, `So wäre es ohne die ${b}.`]] }],
        hints: [d === 2 ? 'Der Teil mit n ändert am Radius nichts, sein Quotient geht gegen 1.' : `Schreib den Summanden als eine einzige Potenz: ${m(up ? `\\left(${b}x\\right)^n` : `\\left(\\frac{x}{${b}}\\right)^n`)}.`, `Der Faktor ${m(up ? `${b}\\cdot|x|` : `\\frac{|x|}{${b}}`)} muss kleiner als 1 sein.`],
        solution: `${m(up ? `${b}\\cdot|x|<1` : `\\frac{|x|}{${b}}<1`)} heißt ${m(`|x|<${up ? `\\frac{1}{${b}}` : b}`)}, also ${m(`R=${up ? `\\frac{1}{${b}}` : b}`)}.`,
      });
    }
    if (d === 3) {
      const minus = rng.chance(0.5);
      return ask({
        instruction: `Bei ${m(sum(0, '\\infty', `\\frac{\\left(x${minus ? '-' : '+'}${c}\\right)^n}{${b}^n}`, 'n'))} liegt die Mitte nicht bei 0. Wo ist sie, und wie groß ist der Radius?`,
        find: [
          { name: '\\text{Mitte}', value: minus ? c : -c, wrong: [[minus ? -c : c, 'Die Mitte ist dort, wo die Klammer 0 wird.']] },
          { name: 'R', value: b, wrong: [[q(1, b), 'Umgekehrt: Teilen durch große Zahlen erlaubt auch große Abstände.', RAD]] },
        ],
        hints: ['Für welches x wird die Klammer 0?', `${m(`|x${minus ? '-' : '+'}${c}|<${b}`)}.`],
        solution: `Die Klammer wird bei ${m(`x=${minus ? c : -c}`)} null. Von dort darf x weniger als ${m(`${b}`)} entfernt sein.`,
      });
    }
    if (d === 4)
      return ask({
        instruction: `Die Vorzahlen einer Potenzreihe erfüllen ${m(`\\left|\\frac{a_{n+1}}{a_n}\\right|\\to ${up ? b : `\\frac{1}{${b}}`}`)}. Zwischen welchen beiden Werten von x hat ${m('\\sum a_n x^n')} sicher einen festen Wert?`,
        find: [
          { name: '\\text{linker Rand}', value: q(-R.num, R.den), wrong: [[q(-flip[0].num, flip[0].den), flip[1], RAD]] },
          { name: '\\text{rechter Rand}', value: R, wrong: [flip] },
        ],
        hints: ['Der Radius ist der Kehrwert dieses Grenzwerts.', `${m(`R=${up ? `\\frac{1}{${b}}` : b}`)}, nach beiden Seiten von 0.`],
        solution: `${m(`R=${up ? `\\frac{1}{${b}}` : b}`)}, also von ${m(`-${up ? `\\frac{1}{${b}}` : b}`)} bis ${m(`${up ? `\\frac{1}{${b}}` : b}`)}. Die Ränder selbst prüfst du extra.`,
      });
    const [lo, w] = [rng.int(-9, 5), rng.int(1, 8)];
    return ask({
      instruction: `Eine Potenzreihe hat genau für ${m(`${lo}<x<${lo + 2 * w}`)} einen festen Wert (vielleicht auch am Rand). Wo ist ihre Mitte, und wie groß ist ihr Radius?`,
      find: [
        { name: '\\text{Mitte}', value: lo + w, wrong: [[2 * lo + 2 * w, 'Noch halbieren.'], [w, 'Das ist der Radius.']] },
        { name: 'R', value: w, wrong: [[2 * w, 'Das ist die ganze Breite. Der Radius geht nur von der Mitte zum Rand.']] },
      ],
      hints: ['Die Mitte liegt genau zwischen den beiden Rändern.', `${m(`\\frac{${lo}${signed(lo + 2 * w)}}{2}`)}.`],
      solution: `Mitte ${m(`${lo + w}`)}, und von dort bis zum Rand sind es ${m(`${w}`)}.`,
    });
  },
};

export const edgeGen: Spec = {
  id: sqGen('radius-edge'),
  title: 'Innen, außen oder am Rand?',
  skills: [sqSkill('power-series')],
  difficulties: [2, 4],
  provokes: [RAD],
  ...VALUES,
  makeCore(rng, d) {
    const b = rng.int(2, 9);
    if (d === 2) {
      const up = rng.chance(0.5);
      const inside = rng.chance(0.5);
      const x = up ? (inside ? `\\frac{1}{${b + rng.int(1, 5)}}` : `\\frac{1}{${Math.max(1, b - 1)}}`) : `${inside ? b - 1 : b + rng.int(1, 5)}`;
      const shown = x === '\\frac{1}{1}' ? '1' : x;
      const why = `Der Radius ist ${up ? `1/${b}` : b}. ${m(`x=${shown}`)} liegt ${inside ? 'näher an 0, also innen' : 'weiter weg von 0, also außen'}.`;
      return choiceCore({
        instruction: `Setz ${m(`x=${shown}`)} in ${m(sum(0, '\\infty', up ? `${b}^n x^n` : `\\frac{x^n}{${b}^n}`, 'n'))} ein.`,
        question: 'Hat die Reihe dann einen festen Wert?',
        options: [
          { text: `Ja, denn der Radius ist ${up ? `1/${b}` : b}.`, correct: inside, feedback: `${inside ? 'Richtig. ' : ''}${why}` },
          { text: `Nein, denn der Radius ist ${up ? `1/${b}` : b}.`, correct: !inside, feedback: `${inside ? '' : 'Richtig. '}${why}` },
          { text: `${inside === up ? 'Nein' : 'Ja'}, denn der Radius ist ${up ? b : `1/${b}`}.`, correct: false, feedback: `Der Radius ist der Kehrwert davon. ${why}`, bug: RAD },
        ],
        explanation: why,
      });
    }
    const left = rng.chance(0.5);
    const x = left ? -b : b;
    const why = left ? 'Dort steht 1/n mit wechselndem Vorzeichen. Die Beträge fallen gegen 0, das reicht nach Leibniz.' : 'Dort steht genau 1 + 1/2 + 1/3 + …, die harmonische Reihe. Sie wächst ohne Ende.';
    return choiceCore({
      instruction: `${m(sum(1, '\\infty', `\\frac{x^n}{${b}^n\\cdot n}`, 'n'))} hat den Radius ${b}. Am Rand sagt der Radius nichts, dort musst du einsetzen. Was gilt für ${m(`x=${x}`)}?`,
      question: 'Was kommt beim Einsetzen heraus?',
      options: shuffle(rng, [
        { text: 'Die harmonische Reihe, also kein fester Wert.', correct: !left, feedback: `${left ? '' : 'Richtig. '}${why}` },
        { text: 'Eine Reihe mit wechselndem Vorzeichen, also ein fester Wert.', correct: left, feedback: `${left ? 'Richtig. ' : ''}${why}` },
        { text: 'Am Rand gibt es nie einen festen Wert.', correct: false, feedback: `Das kommt auf den Rand an. ${why}` },
      ]),
      explanation: why,
    });
  },
};

export const SERIES_GENERATORS: readonly Spec[] = [sigmaValueGen, sigmaFormulaGen, sigmaReadGen, geoInfiniteGen, geoFiniteGen, geoStoryGen, nullTestGen, ratioGen, leibnizGen, compareGen, inductionStepGen, inductionLogicGen, radiusGen, edgeGen];
