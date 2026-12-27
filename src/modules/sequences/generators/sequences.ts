/** Folgen: Glieder ausrechnen, arithmetisch und geometrisch, Grenzwert, Monotonie. */
import { lead, signed } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { TaskCore } from '@core/learning/types';
import { sqBug, sqGen, sqSkill } from '../ids';
import { ALL, ask, frac, gcd, list, m, par, q, type Spec, times, until, VALUES } from './common';

const INDEX = sqBug('index-shift');
const SIGN = sqBug('alternating-sign');
const PREV = sqBug('recursion-index');
const MIX = sqBug('ratio-as-difference');
const CONST = sqBug('limit-constant-term');
const BOUND = sqBug('bounded-means-limit');

export const explicitGen: Spec = {
  id: sqGen('terms-explicit'),
  title: 'Glieder direkt ausrechnen',
  skills: [sqSkill('terms')],
  difficulties: ALL,
  provokes: [SIGN],
  ...VALUES,
  makeCore(rng, d) {
    if (d === 1) {
      const [a, b, n] = [rng.int(2, 9), rng.int(1, 9), rng.int(3, 9)];
      return ask({
        instruction: `Eine Folge ist durch ${m(`a_n=${a}n+${b}`)} gegeben. Der kleine Buchstabe n ist die Platznummer. Wie heißt das Glied auf Platz ${n}?`,
        find: [{ name: `a_{${n}}`, value: a * n + b, wrong: [[a + n + b, 'Zwischen der Zahl und n steht ein Mal.'], [a * (n - 1) + b, 'Setz genau die Platznummer ein, nicht die davor.']] }],
        hints: ['Schreib überall, wo n steht, die Platznummer hin.', `${m(`${a}\\cdot ${n}+${b}`)}.`],
        solution: `${m(`a_{${n}}=${a}\\cdot ${n}+${b}=${a * n + b}`)}.`,
      });
    }
    if (d === 2) {
      const [a, b, n] = [rng.int(1, 4), rng.int(1, 9), rng.int(3, 7)];
      return ask({
        instruction: `Berechne für ${m(`a_n=${lead(a, 'n^2')}-${b}`)} die Glieder auf Platz ${n - 1} und ${n}.`,
        find: [
          { name: `a_{${n - 1}}`, value: a * (n - 1) ** 2 - b, wrong: [[2 * a * (n - 1) - b, 'Hoch 2 heißt Zahl mal sich selbst, nicht mal 2.']] },
          { name: `a_{${n}}`, value: a * n * n - b, wrong: [[2 * a * n - b, 'Hoch 2 heißt Zahl mal sich selbst, nicht mal 2.'], ...(a > 1 ? [[(a * n) ** 2 - b, 'Die Hochzahl gehört nur zu n, nicht zur Zahl davor.'] as const] : [])] },
        ],
        hints: ['Setz die Platznummer für n ein. Erst quadrieren, dann malnehmen, dann abziehen.', `${m(`${times(a)}${n}^2-${b}`)} für Platz ${n}.`],
        solution: `${m(`a_{${n - 1}}=${times(a)}${(n - 1) ** 2}-${b}=${a * (n - 1) ** 2 - b}`)} und ${m(`a_{${n}}=${times(a)}${n * n}-${b}=${a * n * n - b}`)}.`,
      });
    }
    if (d === 3) {
      const [c, n] = [rng.int(2, 12), rng.int(3, 8)];
      const up = rng.chance(0.5);
      const val = (k: number) => (k % 2 ? -1 : 1) * (up ? c + k : c * k);
      const term = up ? `(-1)^n\\cdot\\left(n+${c}\\right)` : `(-1)^n\\cdot ${c}n`;
      return ask({
        instruction: `Bei ${m(`a_n=${term}`)} springt das Vorzeichen. Wie heißen die Glieder auf Platz ${n} und ${n + 1}?`,
        find: [n, n + 1].map((k) => ({ name: `a_{${k}}`, value: val(k), wrong: [[-val(k), `${k} ist ${k % 2 ? 'ungerade, also minus' : 'gerade, also plus'}.`, SIGN] as const] })),
        hints: ['Minus mal minus ist plus. Bei gerader Hochzahl bleibt also ein Plus übrig, bei ungerader ein Minus.', `${m(`(-1)^{${n}}=${n % 2 ? -1 : 1}`)} und ${m(`(-1)^{${n + 1}}=${n % 2 ? 1 : -1}`)}.`],
        solution: `${m(`a_{${n}}=${val(n)}`)} und ${m(`a_{${n + 1}}=${val(n + 1)}`)}. Das Vorzeichen wechselt bei jedem Schritt.`,
      });
    }
    if (d === 4) {
      const [a, b, n] = [rng.int(1, 5), rng.int(1, 6), rng.int(2, 9)];
      const [t, u] = [a * n, n + b];
      return ask({
        instruction: `Berechne ${m(`a_{${n}}`)} für ${m(`a_n=\\frac{${lead(a, 'n')}}{n+${b}}`)}. Gib einen Bruch an.`,
        find: [{ name: `a_{${n}}`, value: q(t, u), wrong: [[q(a, 1 + b), 'n lässt sich hier nicht wegkürzen, unten steht eine Summe.'], [q(u, t), 'Zähler und Nenner sind vertauscht.']] }],
        hints: ['Setz die Platznummer oben und unten ein und kürze dann.', `${m(`\\frac{${times(a)}${n}}{${n}+${b}}`)}.`],
        solution: `${m(`a_{${n}}=\\frac{${t}}{${u}}${gcd(t, u) > 1 ? `=${frac(t, u)}` : ''}`)}.`,
      });
    }
    const [a, b, n] = [rng.int(2, 9), rng.int(1, 20), rng.int(6, 30)];
    const v = a * n + b;
    return ask({
      instruction: `In der Folge ${m(`a_n=${a}n+${b}`)} kommt die Zahl ${v} vor. Auf welchem Platz steht sie?`,
      find: [{ name: 'n', value: n, wrong: [[a * v + b, 'Du hast die Zahl als Platznummer eingesetzt. Gesucht ist aber der Platz.'], [n + 1, 'Knapp daneben, mach die Probe.'], [n - 1, 'Knapp daneben, mach die Probe.']] }],
      check: `${a}\\cdot n+${b}=${v}`,
      hints: ['Setz den ganzen Term gleich dieser Zahl und löse nach n auf.', `${m(`${a}n=${v - b}`)}.`],
      solution: `${m(`${a}n+${b}=${v}`)}, also ${m(`n=${v - b}:${a}=${n}`)}.`,
    });
  },
};

export const recursiveGen: Spec = {
  id: sqGen('terms-recursive'),
  title: 'Glied für Glied',
  skills: [sqSkill('terms')],
  difficulties: ALL,
  provokes: [PREV],
  ...VALUES,
  makeCore(rng, d) {
    if (d === 5) {
      const [k, c, a] = [rng.int(2, 4), rng.int(1, 9), rng.int(2, 7)];
      const minus = rng.chance(0.5);
      const next = (x: number) => k * x + (minus ? -c : c);
      const [y, z] = [next(a), next(next(a))];
      return ask({
        instruction: `Es gilt ${m(`a_{n+1}=${k}a_n${minus ? '-' : '+'}${c}`)}, und das dritte Glied ist ${m(`a_3=${z}`)}. Rechne rückwärts: Wie heißen ${m('a_2')} und ${m('a_1')}?`,
        find: [
          { name: 'a_2', value: y, wrong: [[next(z), 'Das wäre das vierte Glied. Gesucht ist das davor.']] },
          { name: 'a_1', value: a, wrong: [[y, 'Das ist erst das zweite Glied. Noch einen Schritt zurück.']] },
        ],
        hints: ['Rückwärts drehst du die Rechnung um: erst die Zahl am Ende rückgängig machen, dann teilen.', `${m(`${k}a_2=${z}${minus ? '+' : '-'}${c}`)}.`],
        solution: `${m(`a_2=(${z}${minus ? '+' : '-'}${c}):${k}=${y}`)} und ${m(`a_1=(${y}${minus ? '+' : '-'}${c}):${k}=${a}`)}.`,
      });
    }
    if (d === 4) {
      const [a, b] = [rng.int(1, 6), rng.int(3, 9)];
      const xs = [a, b];
      for (let i = 0; i < 3; i++) xs.push(xs.at(-1)! + xs.at(-2)!);
      return ask({
        instruction: `Jedes Glied ist die Summe der beiden davor: ${m('a_{n+2}=a_{n+1}+a_n')}. Es beginnt mit ${m(`a_1=${a}`)} und ${m(`a_2=${b}`)}. Wie heißen ${m('a_3')} und ${m('a_5')}?`,
        find: [
          { name: 'a_3', value: xs[2]!, wrong: [[2 * b, 'Nimm die beiden Glieder davor, nicht zweimal dasselbe.']] },
          { name: 'a_5', value: xs[4]!, wrong: [[xs[3]!, 'Das ist erst das vierte Glied.'], [xs[2]! + 2, 'Setz die Werte der Glieder ein, nicht ihre Platznummern.', PREV]] },
        ],
        hints: ['Schreib die Glieder nebeneinander und zähl immer die letzten beiden zusammen.', `${m(`a_3=${b}+${a}=${xs[2]}`)}, danach ${m(`a_4=${xs[2]}+${b}=${xs[3]}`)}.`],
        solution: `Die Folge beginnt mit ${list(xs)}`,
      });
    }
    const k = d === 1 ? 1 : rng.int(2, 3);
    const c = d === 1 ? rng.int(3, 12) * rng.pick([-1, 1]) : d === 2 ? 0 : rng.int(1, 5) * rng.pick([-1, 1]);
    const a = d === 1 ? rng.int(5, 30) : rng.int(2, 6);
    const N = d === 1 ? 4 : d === 2 ? 4 : 4;
    const xs = [a];
    while (xs.length < N) xs.push(k * xs.at(-1)! + c);
    const rule = `a_{n+1}=${k === 1 ? 'a_n' : `${k}a_n`}${signed(c)}`;
    const one = `${k === 1 ? '' : `${k}\\cdot `}${par(xs[1]!)}${signed(c)}`;
    return ask({
      instruction: `Es geht los mit ${m(`a_1=${a}`)}. Danach gilt immer ${m(rule)}: Das nächste Glied entsteht aus dem vorigen. Wie heißen ${m('a_2')} und ${m(`a_${N}`)}?`,
      find: [
        { name: 'a_2', value: xs[1]!, wrong: [[a, 'Das ist noch der Anfang.']] },
        { name: `a_${N}`, value: xs[N - 1]!, wrong: [[k * (N - 1) + c, 'Du hast die Platznummer eingesetzt. Du brauchst den Wert des Glieds davor.', PREV], [xs[N - 2]!, `Das ist erst Platz ${N - 1}. Noch ein Schritt.`], [k * xs[N - 1]! + c, 'Ein Schritt zu viel.']] },
      ],
      hints: ['Rechne Schritt für Schritt. Das Ergebnis setzt du gleich wieder ein.', `${m(`a_2=${xs[1]}`)}, dann ${m(`a_3=${one}=${xs[2]}`)}.`],
      solution: `Der Reihe nach: ${list(xs, false)}.`,
    });
  },
};

export const whichRuleGen: Spec = {
  id: sqGen('terms-rule'),
  title: 'Welche Vorschrift passt?',
  skills: [sqSkill('terms')],
  difficulties: [2, 4],
  provokes: [SIGN],
  ...VALUES,
  makeCore(rng, d) {
    const [a, b] = [rng.int(2, 6), rng.int(1, 8)];
    if (d === 2) {
      const xs = [1, 2, 3, 4].map((n) => a * n + b);
      return choiceCore({
        instruction: `Die Folge beginnt mit ${list(xs)}`,
        question: 'Welche Vorschrift passt, wenn n bei 1 anfängt?',
        options: shuffle(rng, [
          { text: m(`a_n=${a}n+${b}`), correct: true, feedback: `Richtig. Für n = 1 kommt ${a + b} heraus, und jeder Schritt bringt ${a} dazu.` },
          { text: m(`a_n=${a}n+${a + b}`), correct: false, feedback: `Für n = 1 kommt hier ${2 * a + b} heraus. Das ist schon das zweite Glied.` },
          { text: m(`a_n=${a + b}n`), correct: false, feedback: `Das erste Glied stimmt, das zweite wäre aber ${2 * (a + b)} statt ${xs[1]}.` },
          { text: m(`a_n=n+${a + b - 1}`), correct: false, feedback: 'Hier käme bei jedem Schritt nur 1 dazu.' },
        ]),
        explanation: `Der Abstand ${a} steht vor dem n. Die Zahl dahinter findest du mit dem ersten Glied: ${xs[0]} − ${a} = ${b}.`,
      });
    }
    const start = rng.chance(0.5);
    const xs = [1, 2, 3, 4].map((n) => (n % 2 === (start ? 1 : 0) ? 1 : -1) * a * n);
    const [good, bad] = start ? ['n+1', 'n'] : ['n', 'n+1'];
    return choiceCore({
      instruction: `Die Folge beginnt mit ${list(xs)}`,
      question: 'Welche Vorschrift passt, wenn n bei 1 anfängt?',
      options: shuffle(rng, [
        { text: m(`a_n=(-1)^{${good}}\\cdot ${a}n`), correct: true, feedback: 'Richtig. Setz n = 1 ein, dann stimmt schon das erste Vorzeichen.' },
        { text: m(`a_n=(-1)^{${bad}}\\cdot ${a}n`), correct: false, feedback: `Setz n = 1 ein: Dann beginnt die Folge mit ${start ? '−' : ''}${a}. Alle Vorzeichen sind vertauscht.`, bug: SIGN },
        { text: m(`a_n=-${a}n`), correct: false, feedback: 'Dann wären alle Glieder negativ, das Vorzeichen soll aber wechseln.' },
        { text: m(`a_n=(-${a})^n`), correct: false, feedback: `Hier wird immer wieder mit ${a} malgenommen, das zweite Glied wäre ${a * a}.` },
      ].filter((o) => a !== 2 || !o.text.includes('(-2)^n'))),
      explanation: 'Der Faktor mit der −1 macht nur das Vorzeichen. Welche Hochzahl passt, prüfst du mit dem ersten Glied.',
    });
  },
};

export const arithGen: Spec = {
  id: sqGen('arith'),
  title: 'Immer gleich viel dazu',
  skills: [sqSkill('arith-geo')],
  difficulties: ALL,
  provokes: [INDEX],
  ...VALUES,
  makeCore(rng, d) {
    const [a, k] = [rng.int(2, 30), rng.int(2, 9) * (d >= 3 && rng.chance(0.5) ? -1 : 1)];
    if (d <= 2) {
      const n = d === 1 ? rng.int(5, 10) : 10 * rng.int(2, 6);
      const v = a + (n - 1) * k;
      const story = d === 1 && rng.chance(0.4);
      return ask({
        instruction: story ? `Im Hörsaal hat die erste Reihe ${a} Plätze, jede weitere ${k} mehr als die davor. Wie viele Plätze hat Reihe ${n}?` : `Wie heißt das Glied auf Platz ${n}? ${list([a, a + k, a + 2 * k])}`,
        find: [{ name: `a_{${n}}`, value: v, wrong: [[a + n * k, `Bis Platz ${n} sind es nur ${n - 1} Schritte.`, INDEX], [n * k, 'Der Anfangswert fehlt noch.']] }],
        hints: ['Zähl die Schritte vom ersten bis zum gesuchten Platz. Es ist einer weniger als die Platznummer.', `${m(`${a}+${n - 1}\\cdot ${k}`)}.`],
        solution: `${n - 1} Schritte zu je ${k}: ${m(`${a}+${n - 1}\\cdot ${k}=${v}`)}.`,
      });
    }
    if (d === 3) {
      const [i, j] = [rng.int(2, 5), rng.int(7, 12)];
      const [u, w] = [a + (i - 1) * k, a + (j - 1) * k];
      return ask({
        instruction: `Eine arithmetische Folge ändert sich bei jedem Schritt um denselben Wert d. Es gilt ${m(`a_{${i}}=${u}`)} und ${m(`a_{${j}}=${w}`)}. Wie groß sind d und das erste Glied?`,
        find: [
          { name: 'd', value: k, wrong: [[w - u, `Das ist die Änderung über alle ${j - i} Schritte zusammen.`], [-k, 'Achte auf die Richtung: Wird die Folge größer oder kleiner?']] },
          { name: 'a_1', value: a, wrong: [[u - i * k, `Von Platz 1 bis Platz ${i} sind es nur ${i - 1} Schritte.`, INDEX]] },
        ],
        hints: ['Teile den Unterschied der beiden Glieder durch die Anzahl der Schritte dazwischen.', `${m(`d=(${w}${signed(-u)}):${j - i}`)}. Dann gehst du von Platz ${i} zurück zu Platz 1.`],
        solution: `${m(`d=${w - u}:${j - i}=${k}`)}. Zurück zum Anfang: ${m(`a_1=${u}-${i - 1}\\cdot ${par(k)}=${a}`)}.`,
      });
    }
    if (d === 4) {
      const n = rng.int(12, 40);
      const [s, dd] = [rng.int(2, 20), rng.int(2, 9)];
      const v = s + (n - 1) * dd;
      return ask({
        instruction: `Auf welchem Platz steht die Zahl ${v}? ${list([s, s + dd, s + 2 * dd])}`,
        find: [{ name: 'n', value: n, wrong: [[n - 1, 'So viele Schritte sind es. Der Anfang zählt als Platz 1 mit.', INDEX], [n + 1, 'Einer zu viel, mach die Probe.']] }],
        hints: ['Wie viele Schritte liegen zwischen dem ersten Glied und dieser Zahl?', `${m(`(${v}-${s}):${dd}=${n - 1}`)} Schritte.`],
        solution: `${n - 1} Schritte nach dem ersten Platz, also ${m(`n=${n}`)}.`,
      });
    }
    const [x, y] = [rng.int(2, 25), rng.int(2, 9)];
    const gaps = rng.int(3, 5);
    const end = x + gaps * y;
    return ask({
      instruction: `Zwischen ${x} und ${end} sollen ${gaps - 1} Zahlen so eingefügt werden, dass alle Abstände gleich sind. Wie groß ist der Abstand d, und wie heißt die erste eingefügte Zahl z?`,
      find: [
        { name: 'd', value: y, wrong: [[q(end - x, gaps - 1), `Bei ${gaps - 1} eingefügten Zahlen gibt es ${gaps} Abstände.`, INDEX]] },
        { name: 'z', value: x + y, wrong: [[end - y, 'Das ist die letzte eingefügte Zahl.']] },
      ],
      hints: ['Denk an einen Zaun: Zwischen den Pfosten gibt es einen Zwischenraum mehr als Pfosten in der Mitte.', `${m(`d=(${end}-${x}):${gaps}`)}.`],
      solution: `${m(`d=${end - x}:${gaps}=${y}`)}, also ${m(`z=${x}+${y}=${x + y}`)}.`,
    });
  },
};

export const geoGen: Spec = {
  id: sqGen('geo'),
  title: 'Immer derselbe Faktor',
  skills: [sqSkill('arith-geo')],
  difficulties: ALL,
  provokes: [MIX, INDEX],
  ...VALUES,
  makeCore(rng, d) {
    if (d <= 2) {
      const [a, r, n] = [rng.int(1, 6), d === 1 ? 2 : rng.pick([3, 4, 5, 10]), d === 1 ? rng.int(5, 7) : 4 + (rng.chance(0.4) ? 1 : 0)];
      const v = a * r ** (n - 1);
      return ask({
        instruction: d === 1 && rng.chance(0.4) ? `Eine Nachricht erreicht am ersten Tag ${a === 1 ? 'eine Person' : `${a} Personen`}, danach jeden Tag doppelt so viele neue wie am Tag davor. Wie viele neue sind es am Tag ${n}?` : `Wie heißt das Glied auf Platz ${n}? ${list([a, a * r, a * r * r])}`,
        find: [{ name: `a_{${n}}`, value: v, wrong: [[a * r ** n, `Bis Platz ${n} wird nur ${n - 1}-mal malgenommen.`, INDEX], [a * r * r + (n - 3) * (a * r * r - a * r), 'Der Abstand bleibt hier nicht gleich, sondern der Faktor.', MIX], [a * r * (n - 1), 'Mehrmals malnehmen ist eine Hochzahl, kein einfaches Mal.']] }],
        hints: ['Teile ein Glied durch das davor. Das ist der Faktor.', `Der Faktor ist ${r}: ${m(`${times(a)}${r}^{${n - 1}}`)}.`],
        solution: `${n - 1}-mal mit ${r} malnehmen: ${m(`${times(a)}${r ** (n - 1)}=${v}`)}.`,
      });
    }
    if (d === 3) {
      const [a, n] = [rng.pick([16, 32, 48, 64, 80, 96, 160]), rng.int(4, 6)];
      return ask({
        instruction: `Jedes Glied ist halb so groß wie das davor. Wie heißt das Glied auf Platz ${n}? ${list([a, a / 2, a / 4])}`,
        find: [{ name: `a_{${n}}`, value: q(a, 2 ** (n - 1)), wrong: [[q(a, 2 ** n), `Bis Platz ${n} wird nur ${n - 1}-mal halbiert.`, INDEX], [a / 4 - (n - 3) * (a / 4), 'Der Abstand bleibt hier nicht gleich, sondern der Faktor.', MIX]] }],
        hints: [`Halbieren heißt mal ${m('\\frac{1}{2}')}. Zähl, wie oft du halbierst.`, `${m(`${a}\\cdot\\left(\\frac{1}{2}\\right)^{${n - 1}}`)}.`],
        solution: `${m(`${a}:${2 ** (n - 1)}=${frac(a, 2 ** (n - 1))}`)}.`,
      });
    }
    if (d === 4) {
      const [a, r] = [rng.int(1, 6), rng.pick([2, 3, 4, 5])];
      const i = rng.int(2, 3);
      const [u, w] = [a * r ** (i - 1), a * r ** (i + 1)];
      return ask({
        instruction: `Eine geometrische Folge hat immer denselben positiven Faktor q. Es gilt ${m(`a_${i}=${u}`)} und ${m(`a_${i + 2}=${w}`)}. Wie groß sind q und das erste Glied?`,
        find: [
          { name: 'q', value: r, wrong: [[r * r, 'Das ist der Faktor für zwei Schritte. Zieh noch die Wurzel.'], [(w - u) / 2, 'Hier wird malgenommen, nicht dazugezählt.', MIX]] },
          { name: 'a_1', value: a, wrong: [[q(u, r ** i), `Von Platz 1 bis Platz ${i} ist es ${i === 2 ? 'nur ein Schritt' : 'nur zweimal malnehmen'}.`, INDEX], [u, `Das ist Platz ${i}.`]] },
        ],
        hints: ['Zwischen den beiden Gliedern liegen zwei Schritte, also zweimal der Faktor.', `${m(`q^2=${w}:${u}=${r * r}`)}.`],
        solution: `${m(`q=\\sqrt{${r * r}}=${r}`)}, und zurück zum Anfang: ${m(`a_1=${u}:${i === 2 ? r : `${r}^2`}=${a}`)}.`,
      });
    }
    const [a, r, n] = [rng.int(1, 5), rng.pick([2, 3]), rng.int(5, 8)];
    const v = a * r ** (n - 1);
    return ask({
      instruction: `Auf welchem Platz steht die Zahl ${v}? ${list([a, a * r, a * r * r])}`,
      find: [{ name: 'n', value: n, wrong: [[n - 1, 'So oft wird malgenommen. Der Anfang zählt als Platz 1 mit.', INDEX], [n + 1, 'Einer zu viel, mach die Probe.']] }],
      hints: [`Teile durch ${a} und frag: ${r} hoch wie viel ergibt das?`, `${m(`${v}:${a}=${v / a}=${r}^{${n - 1}}`)}.`],
      solution: `${n - 1}-mal malnehmen nach dem ersten Platz, also ${m(`n=${n}`)}.`,
    });
  },
};

export const kindGen: Spec = {
  id: sqGen('kind'),
  title: 'Dazuzählen oder malnehmen?',
  skills: [sqSkill('arith-geo')],
  difficulties: [1, 3],
  provokes: [MIX],
  ...VALUES,
  makeCore(rng, d) {
    const kind = rng.int(0, 2);
    const [a, k] = [rng.int(2, 9), rng.int(2, 4)];
    const xs = kind === 0 ? [0, 1, 2, 3].map((i) => (d === 1 ? a : a * 10) + i * k * (d === 1 ? 1 : -1)) : kind === 1 ? [0, 1, 2, 3].map((i) => (d === 1 ? a * k ** i : a * k ** (3 - i))) : [1, 2, 3, 4].map((i) => (i + (d === 1 ? 0 : k)) ** 2 + a);
    const why = [`Der Abstand ist immer ${xs[1]! - xs[0]!}.`, `Der Faktor ist immer ${d === 1 ? k : `1/${k}`}.`, `Die Abstände sind ${xs[1]! - xs[0]!}, ${xs[2]! - xs[1]!} und ${xs[3]! - xs[2]!}, sie bleiben nicht gleich. Auch ein fester Faktor passt nicht.`][kind]!;
    const texts = ['Arithmetisch: Es kommt immer derselbe Wert dazu (oder weg).', 'Geometrisch: Es wird immer mit demselben Faktor malgenommen.', 'Weder noch.'];
    return choiceCore({
      instruction: `Schau dir die Folge an: ${list(xs)}`,
      question: 'Von welcher Art ist sie?',
      options: texts.map((text, i) => ({ text, correct: i === kind, feedback: `${i === kind ? 'Richtig. ' : ''}${why}`, ...(i !== kind && i < 2 && kind < 2 ? { bug: MIX } : {}) })),
      explanation: `${why} Prüf immer zuerst die Abstände, dann die Faktoren.`,
    });
  },
};

export const limitGen: Spec = {
  id: sqGen('limit-fraction'),
  title: 'Wohin läuft der Bruch?',
  skills: [sqSkill('limit')],
  difficulties: ALL,
  provokes: [CONST],
  ...VALUES,
  makeCore(rng, d): TaskCore {
    const [a, b, c, e] = until(() => {
      const xs = [rng.int(1, 9), rng.int(1, 9), rng.int(1, 5), rng.int(1, 9)] as const;
      return xs[0] * xs[3] !== xs[1] * xs[2] ? xs : null;
    });
    if (d === 1)
      return ask({
        instruction: `Setz für n in Gedanken 1000 ein, dann eine Million. Welchem Wert nähert sich ${m(`a_n=${a}+\\frac{${b}}{n}`)}?`,
        find: [{ name: '\\text{Grenzwert}', value: a, wrong: [[a + b, 'Das wäre der Wert bei n = 1. n soll riesig werden.', CONST], [0, `Nur der Bruch geht gegen 0. Die ${a} bleibt stehen.`]] }],
        hints: ['Was passiert mit dem Bruch, wenn unten eine riesige Zahl steht?', `${m(`\\frac{${b}}{n}`)} geht gegen 0.`],
        solution: `Der Bruch geht gegen 0, übrig bleibt ${m(`${a}`)}.`,
      });
    const same = (p: string, z: string, u: string) =>
      ask({
        instruction: `Bestimme den Grenzwert von ${m(`a_n=\\frac{${z}}{${u}}`)} für ${m('n\\to\\infty')}.`,
        find: [{ name: '\\text{Grenzwert}', value: q(a, c), wrong: [[q(b, e), 'Das sind die Zahlen ohne n. Bei riesigem n spielen gerade sie keine Rolle mehr.', CONST], [q(a + b, c + e), 'Das ist der Wert bei n = 1.'], [q(c, a), 'Zähler und Nenner sind vertauscht.']] }],
        hints: [`Teile oben und unten jeden Teil durch die höchste Potenz, hier ${m(p)}.`, `${m(`\\frac{${a}+\\ldots}{${c}+\\ldots}`)}. Alles, was noch ein n im Nenner hat, geht gegen 0.`],
        solution: `Nur die Vorzahlen der höchsten Potenz bleiben übrig: ${m(`\\frac{${a}}{${c}}${gcd(a, c) > 1 || c === 1 ? `=${frac(a, c)}` : ''}`)}.`,
      });
    if (d === 2) return same('n', `${lead(a, 'n')}+${b}`, `${lead(c, 'n')}+${e}`);
    if (d === 3) return same('n^2', `${lead(a, 'n^2')}+${b}`, `${lead(c, 'n^2')}${rng.chance(0.5) ? `+${rng.int(1, 9)}n` : ''}+${e}`);
    if (d === 4)
      return ask({
        instruction: `Bestimme den Grenzwert von ${m(`a_n=\\frac{${lead(a, 'n')}+${b}}{${lead(c, 'n^2')}+${e}}`)} für ${m('n\\to\\infty')}.`,
        find: [{ name: '\\text{Grenzwert}', value: 0, wrong: [[q(a, c), 'Oben steht nur n, unten n². Der Nenner wächst viel schneller.'], [q(b, e), 'Die Zahlen ohne n spielen bei riesigem n keine Rolle mehr.', CONST]] }],
        hints: ['Vergleiche die höchsten Potenzen oben und unten. Welche Seite wächst schneller?', `Teile alles durch ${m('n^2')}. Dann geht jeder Teil im Zähler gegen 0.`],
        solution: `Unten steht die höhere Potenz, also gewinnt der Nenner: Der Grenzwert ist ${m('0')}.`,
      });
    const L = rng.int(2, 6);
    return ask({
      instruction: `Für welche Zahl a hat ${m(`\\frac{a\\cdot n^2+${b}}{${c}n^2+${e}n}`).replace(`${c}n`, c === 1 ? 'n' : `${c}n`)} den Grenzwert ${L}?`,
      find: [{ name: 'a', value: L * c, wrong: [[L * e, 'Unten zählt die Vorzahl von n², nicht die von n.', CONST], [L, `Unten steht noch die ${c} vor n².`]] }],
      hints: ['Der Grenzwert ist der Bruch aus den Vorzahlen der höchsten Potenz.', `${m(`\\frac{a}{${c}}=${L}`)}.`],
      solution: `${m(`\\frac{a}{${c}}=${L}`)}, also ${m(`a=${L * c}`)}.`,
    });
  },
};

export const limitKindGen: Spec = {
  id: sqGen('limit-kind'),
  title: 'Fester Wert, unendlich oder keiner?',
  skills: [sqSkill('limit')],
  difficulties: [1, 2, 4],
  provokes: [BOUND],
  ...VALUES,
  makeCore(rng, d) {
    const [a, b] = [rng.int(2, 9), rng.int(2, 9)];
    const T = ['Sie nähert sich 0.', 'Sie wächst über jede Zahl hinaus.', 'Sie springt hin und her und hat keinen Grenzwert.', `Sie nähert sich ${a}.`];
    type Case = readonly [term: string, right: number, why: string];
    const easy: readonly Case[] = [
      [`\\frac{${a}}{n}`, 0, `${a} wird auf immer mehr Teile verteilt.`],
      [`${a}n-${b}`, 1, `Bei jedem Schritt kommen ${a} dazu, das hört nie auf.`],
      [`${a}+\\frac{${b}}{n}`, 3, `Der Bruch verschwindet, die ${a} bleibt.`],
    ];
    const mid: readonly Case[] = [
      [`(-1)^n\\cdot ${a}`, 2, `Die Folge heißt −${a}, ${a}, −${a}, ${a} und so weiter. Sie bleibt zwar in Grenzen, kommt aber nirgends an.`],
      [`\\left(\\frac{1}{${b}}\\right)^n`, 0, `Es bleibt jedes Mal nur 1/${b} übrig.`],
      [`${a}+\\left(\\frac{1}{${b}}\\right)^n`, 3, `Die Potenz geht gegen 0, übrig bleibt ${a}.`],
      [`\\frac{(-1)^n}{${a}n}`, 0, 'Das Vorzeichen wechselt, aber die Ausschläge werden immer kleiner. Beides zusammen läuft auf 0 zu.'],
    ];
    const hard: readonly Case[] = [
      [`\\frac{n^2}{${b}^n}`, 0, `${b} hoch n wächst viel schneller als n². Die Hochzahl gewinnt immer.`],
      [`\\frac{${b}^n}{n^{${a}}}`, 1, `${b} hoch n überholt irgendwann jede feste Potenz von n.`],
      [`${a}+(-1)^n\\cdot ${b}`, 2, `Die Folge springt immer zwischen ${a - b} und ${a + b}.`],
      [`\\frac{${a}n+(-1)^n}{n}`, 3, `Der Teil mit der −1 wird durch n geteilt und verschwindet. Übrig bleibt ${a}.`],
    ];
    const [term, right, why] = rng.pick(d === 1 ? easy : d === 2 ? mid : hard);
    return choiceCore({
      instruction: `Was macht die Folge ${m(`a_n=${term}`)}, wenn n immer größer wird?`,
      question: 'Was stimmt?',
      options: T.map((text, i) => ({ text, correct: i === right, feedback: `${i === right ? 'Richtig. ' : ''}${why}`, ...(right === 2 && i !== 1 && i !== 2 ? { bug: BOUND } : {}) })),
      explanation: why,
    });
  },
};

export const monotoneGen: Spec = {
  id: sqGen('monotone-check'),
  title: 'Steigt sie, fällt sie, bleibt sie in Grenzen?',
  skills: [sqSkill('monotone')],
  difficulties: [1, 3, 5],
  provokes: [BOUND],
  ...VALUES,
  makeCore(rng, d) {
    const [a, b] = [rng.int(2, 9), rng.int(1, 9)];
    if (d === 5) {
      const jump = rng.chance(0.5);
      const [text, why] = jump
        ? [`(-1)^n\\cdot ${a}`, `Beschränkt ist sie, denn sie liegt immer zwischen −${a} und ${a}. Sie steigt und fällt aber abwechselnd und kommt nie an.`]
        : [`${a}-\\frac{${b}}{n}`, `Sie steigt und bleibt unter ${a}. Steigen und dabei beschränkt sein heißt: Sie muss einem Wert immer näher kommen.`];
      return choiceCore({
        instruction: `Untersuche ${m(`a_n=${text}`)}. Hat diese Folge sicher einen Grenzwert?`,
        question: 'Welche Begründung stimmt?',
        options: shuffle(rng, [
          { text: 'Ja, denn sie steigt immer und ist nach oben beschränkt.', correct: !jump, feedback: `${jump ? '' : 'Richtig. '}${why}` },
          { text: 'Ja, denn sie ist beschränkt. Das allein genügt.', correct: false, feedback: `Beschränkt allein genügt nie. ${why}`, bug: BOUND },
          { text: 'Nein, sie springt immer hin und her.', correct: jump, feedback: `${jump ? 'Richtig. ' : ''}${why}` },
          { text: 'Nein, sie wächst über jede Zahl hinaus.', correct: false, feedback: why },
        ]),
        explanation: `${why} Merksatz: monoton und beschränkt, dann gibt es einen Grenzwert.`,
      });
    }
    type Case = readonly [term: string, right: number, why: string];
    const cases: readonly Case[] =
      d === 1
        ? [
            [`${a}n+${b}`, 0, `Jedes Glied ist um ${a} größer als das davor.`],
            [`${10 * a}-${b}n`, 1, `Bei jedem Schritt gehen ${b} weg.`],
            [`\\frac{${a}}{n}`, 1, 'Der Nenner wird größer, also der Bruch kleiner.'],
            [`(-1)^n\\cdot ${a}`, 2, 'Das Vorzeichen wechselt bei jedem Schritt.'],
          ]
        : [
            [`\\frac{n}{n+${b}}`, 0, `Schreib den Bruch als ${m(`1-\\frac{${b}}{n+${b}}`)}. Es wird immer weniger abgezogen.`],
            [`${a}+\\frac{${b}}{n}`, 1, 'Es kommt immer weniger dazu.'],
            [`n^2-${2 * a + 1}n`, 2, `Am Anfang wird sie kleiner, ab Platz ${a + 1} wieder größer.`],
            [`\\left(\\frac{${b}}{${b + 1}}\\right)^n`, 1, 'Es wird immer wieder mit einer Zahl unter 1 malgenommen.'],
          ];
    const [term, right, why] = rng.pick(cases);
    return choiceCore({
      instruction: `Vergleiche bei ${m(`a_n=${term}`)} jedes Glied mit dem nächsten.`,
      question: 'Was stimmt?',
      options: ['Sie steigt bei jedem Schritt.', 'Sie fällt bei jedem Schritt.', 'Weder noch: Sie geht mal hoch, mal runter.'].map((text, i) => ({ text, correct: i === right, feedback: `${i === right ? 'Richtig. ' : ''}${why}` })),
      explanation: `${why} Ist ${m('a_{n+1}-a_n')} immer positiv, steigt die Folge, ist es immer negativ, fällt sie.`,
    });
  },
};

export const boundsGen: Spec = {
  id: sqGen('bounds'),
  title: 'Schranken und „ab wann“',
  skills: [sqSkill('monotone')],
  difficulties: [2, 4, 5],
  provokes: [],
  ...VALUES,
  makeCore(rng, d) {
    const [a, b] = [rng.int(2, 12), rng.int(1, 9)];
    if (d === 2)
      return ask({
        instruction: `Die Folge ${m(`a_n=${a}-\\frac{${b}}{n}`)} steigt. Wie groß ist ihr erstes Glied, und wie heißt die kleinste Zahl S, über die sie nie hinauskommt?`,
        find: [
          { name: 'a_1', value: a - b, wrong: [[a, 'Setz n = 1 ein, der Bruch ist dann nicht 0.']] },
          { name: 'S', value: a, wrong: [[a - b, 'Das ist der kleinste Wert, nicht die Schranke oben.'], [a + b, 'So groß wird sie nie. Es wird ja immer etwas abgezogen.']] },
        ],
        hints: ['Es wird immer ein Bruch abgezogen, der kleiner und kleiner wird.', `Der Bruch geht gegen 0. Die Folge kommt also ${a} beliebig nahe.`],
        solution: `${m(`a_1=${a}-${b}=${a - b}`)}. Nach oben kommt sie ${m(`S=${a}`)} beliebig nahe, erreicht es aber nie.`,
      });
    const k = rng.pick([10, 20, 50, 100]);
    if (d === 4)
      return ask({
        instruction: `${m(`a_n=${a}+\\frac{${b}}{n}`)} nähert sich ${a}. Ab welchem Platz n ist der Abstand zu ${a} kleiner als ${m(`\\frac{1}{${k}}`)}?`,
        find: [{ name: 'n', value: b * k + 1, wrong: [[b * k, `Bei n = ${b * k} ist der Abstand genau 1/${k}, noch nicht kleiner.`], [k + 1, `Oben im Bruch steht ${b}, nicht 1.`]] }],
        hints: [`Der Abstand ist ${m(`\\frac{${b}}{n}`)}.`, `${m(`\\frac{${b}}{n}<\\frac{1}{${k}}`)} heißt ${m(`n>${b * k}`)}.`],
        solution: `Aus ${m(`n>${b * k}`)} folgt: Ab ${m(`n=${b * k + 1}`)} ist sie so nah dran und bleibt es auch.`,
      });
    const r = rng.int(2, 9);
    return ask({
      instruction: `Die Folge ${m(`a_n=\\frac{${r}n+${b}}{n}`)} fällt. Zwischen welchen Werten liegen alle ihre Glieder? U ist die größte Zahl, unter die sie nie kommt, O ihr größter Wert.`,
      find: [
        { name: 'U', value: r, wrong: [[0, `Teile oben beide Teile durch n: Die ${r} bleibt stehen.`], [r + b, 'Das ist der größte Wert.']] },
        { name: 'O', value: r + b, wrong: [[r, 'Das ist die untere Schranke.'], [b, 'Setz n = 1 in den ganzen Bruch ein.']] },
      ],
      hints: ['Teile oben beide Teile durch n, dann siehst du, was bleibt und was verschwindet.', `${m(`a_n=${r}+\\frac{${b}}{n}`)}. Weil sie fällt, ist das erste Glied das größte.`],
      solution: `${m(`a_n=${r}+\\frac{${b}}{n}`)}: Es geht los bei ${m(`O=${r + b}`)} und nähert sich ${m(`U=${r}`)}.`,
    });
  },
};

export const SEQUENCE_GENERATORS: readonly Spec[] = [explicitGen, recursiveGen, whichRuleGen, arithGen, geoGen, kindGen, limitGen, limitKindGen, monotoneGen, boundsGen];

