/**
 * Rechenschemata: feste Rechenwege, die Feld für Feld führen. Zahlen kommen aus der Aufgabe,
 * jeder Zwischenschritt wird nachgerechnet. Unten steht immer der schnellere Weg.
 * Hier stehen die ersten 15, die übrigen nach Thema in den Dateien scheme-*.
 */
import { ALGEBRA } from './scheme-algebra';
import { BASICS } from './scheme-basics';
import { DERIVE } from './scheme-derive';
import { SERIES } from './scheme-series';
import { TRICKS } from './scheme-tricks';
import { CHANCE } from './scheme-chance';
import { CURVES } from './scheme-curves';
import { INTEGRATE } from './scheme-integrate';
import { COMPLEX } from './scheme-complex';
import { NUMERICS } from './scheme-numerics';
import { TRANSFORMS } from './scheme-transforms';
import { MATRICES } from './scheme-matrices';
import { VECTORS } from './scheme-vectors';
import { ODES } from './scheme-odes';
import { DATA } from './scheme-data';
import { EQUATIONS } from './scheme-equations';
import { FIELD } from './scheme-field';
import { FORMULA } from './scheme-formula';
import { FUNCTIONS } from './scheme-functions';
import { GRAPHS } from './scheme-graphs';
import { N, gcd, line, parseNumber, polyTex, primes, show, signed, whole, type Raw, type Scheme, type SchemeStep } from './scheme-kit';

const sys = (v: Raw): { rows: number[][]; three: boolean } => {
  const three = ['a3', 'b3', 'c3', 'd3', 'c1', 'c2'].every((k) => (v[k] ?? '').trim() !== '');
  return three
    ? { three, rows: [1, 2, 3].map((i) => ['a', 'b', 'c', 'd'].map((k) => N(v, `${k}${i}`))) }
    : { three, rows: [1, 2].map((i) => ['a', 'b', 'd'].map((k) => N(v, `${k}${i}`))) };
};

const DIGITS = '0123456789ABCDEF';

/** Prozentrechnung: Genau eine der drei Größen fehlt. */
const lacks = (v: Raw): string => ['w', 'g', 'p'].filter((k) => parseNumber(v[k] ?? '') === undefined).join('');

const BASIC: readonly Scheme[] = [
  {
    id: 'one-percent',
    title: 'Über ein Prozent',
    icon: '🏷️',
    district: 'gr',
    price: 0,
    works: 'jeder Prozentaufgabe mit einer unbekannten Größe',
    drawback: 'ein Schritt mehr als mit dem Faktor',
    faster: 'Schneller geht es mit dem Faktor: 15 % Rabatt heißt mal 0,85, rückwärts durch 0,85.',
    skills: ['gr.percent', 'gr.fraction-percent'],
    form: 'Prozentwert, Grundwert, Prozentsatz: zwei davon eintragen, das Gesuchte bleibt leer',
    inputs: [
      { key: 'w', label: 'Prozentwert (der Teil)', example: '204', empty: '?', text: true },
      { key: 'g', label: 'Grundwert (das Ganze)', example: '', empty: '?', text: true },
      { key: 'p', label: 'Prozentsatz (ohne %)', example: '85', empty: '?', text: true },
    ],
    problem(v) {
      const open = lacks(v);
      if (open.length !== 1) return 'Trag genau zwei Zahlen ein und lass das Gesuchte leer.';
      if (open === 'g' && N(v, 'p') === 0) return 'Mit 0 Prozent lässt sich das Ganze nicht bestimmen.';
      if (open === 'p' && N(v, 'g') === 0) return 'Das Ganze darf nicht 0 sein.';
      return undefined;
    },
    next(v, done) {
      const [w, g, p] = [N(v, 'w'), N(v, 'g'), N(v, 'p')];
      const open = lacks(v);
      if (open === 'g')
        return line([{ ask: `Ein Prozent: ${show(w)} : ${show(p)}`, want: w / p, tip: 'Der Teil sind so viele Prozent, also durch diese Zahl teilen.' }, { ask: `Hundert Prozent: ${show(w / p)} · 100`, want: (w / p) * 100 }], done.length);
      const one = { ask: `Ein Prozent vom Ganzen: ${show(g)} : 100`, want: g / 100, tip: 'Komma zwei Stellen nach links.' };
      return line([one, open === 'w' ? { ask: `${show(p)} Prozent: ${show(g / 100)} · ${show(p)}`, want: (g / 100) * p } : { ask: `Wie viele Prozent stecken im Teil? ${show(w)} : ${show(g / 100)}`, want: w / (g / 100) }], done.length);
    },
    result(v) {
      const [w, g, p] = [N(v, 'w'), N(v, 'g'), N(v, 'p')];
      const open = lacks(v);
      return open === 'g' ? `Grundwert: ${show((w / p) * 100)}` : open === 'w' ? `Prozentwert: ${show((g * p) / 100)}` : `Prozentsatz: ${show((w / g) * 100)} %`;
    },
  },
  {
    id: 'denominators',
    title: 'Alle Nenner malnehmen',
    icon: '🧱',
    district: 'fr',
    price: 0,
    works: 'jedem Bruch plus oder minus Bruch',
    drawback: 'große Zahlen, am Ende kürzen',
    faster: 'Schneller geht es mit dem kleinsten gemeinsamen Nenner: Bei 1/6 + 1/4 reicht 12 statt 24.',
    skills: ['fr.fraction-add'],
    form: '\\(\\frac{a}{b}\\pm\\frac{c}{d}\\)',
    inputs: [
      { key: 'a', label: '\\(a\\) (oben links)', example: '1' },
      { key: 'b', label: '\\(b\\) (unten links)', example: '6' },
      { key: 'op', label: 'Rechenzeichen (+ oder −)', example: '+', text: true },
      { key: 'c', label: '\\(c\\) (oben rechts)', example: '3' },
      { key: 'd', label: '\\(d\\) (unten rechts)', example: '4' },
    ],
    problem: (v) => (!whole(N(v, 'a'), N(v, 'b'), N(v, 'c'), N(v, 'd')) ? 'Zähler und Nenner müssen ganze Zahlen sein.' : N(v, 'b') === 0 || N(v, 'd') === 0 ? 'Ein Nenner darf nicht 0 sein.' : !/^[+\-−–]$/.test((v.op ?? '').trim()) ? 'Trag + oder − ein.' : undefined),
    next(v, done) {
      const [a, b, c, d] = [N(v, 'a'), N(v, 'b'), N(v, 'c'), N(v, 'd')];
      const plus = v.op!.trim() === '+';
      const top = plus ? a * d + c * b : a * d - c * b;
      const g = gcd(top, b * d);
      return line(
        [
          { ask: `Gemeinsamer Nenner: ${show(b)} · ${show(d)}`, want: b * d },
          { ask: `Erster Zähler: ${show(a)} · ${show(d)}`, want: a * d, tip: 'Oben mit dem Nenner der anderen Seite.' },
          { ask: `Zweiter Zähler: ${show(c)} · ${show(b)}`, want: c * b },
          { ask: `Zähler zusammen: ${show(a * d)} ${plus ? '+' : '−'} ${show(c * b)}`, want: top },
          { ask: `Größte Zahl, die in ${show(top)} und ${show(b * d)} steckt`, want: g, tip: 'Das ist der ggT. Steckt nichts drin, ist es die 1.' },
          { ask: `Gekürzt, Zähler: ${show(top)} : ${show(g)}`, want: top / g },
          { ask: `Gekürzt, Nenner: ${show(b * d)} : ${show(g)}`, want: (b * d) / g },
        ],
        done.length,
      );
    },
    result(v) {
      const [a, b, c, d] = [N(v, 'a'), N(v, 'b'), N(v, 'c'), N(v, 'd')];
      const top = v.op!.trim() === '+' ? a * d + c * b : a * d - c * b;
      const g = gcd(top, b * d) * Math.sign(b * d);
      return (b * d) / g === 1 ? `\\(${top / g}\\)` : `\\(\\frac{${top / g}}{${(b * d) / g}}\\)`;
    },
  },
  {
    id: 'unpack',
    title: 'Rückwärts auspacken',
    icon: '🎁',
    district: 'eq',
    price: 0,
    works: 'Gleichungen, in denen x nur einmal vorkommt',
    drawback: 'steht x mehrmals da, erst zusammenfassen',
    faster: 'Mit Übung machst du zwei Schritte in einer Zeile: erst die Zahl ohne x hinüber, dann teilen.',
    skills: ['eq.linear'],
    form: '\\(\\frac{a\\cdot x+b}{n}=c\\)',
    inputs: [
      { key: 'a', label: '\\(a\\) (Zahl vor x)', example: '3' },
      { key: 'b', label: '\\(b\\) (dazugezählt, mit Vorzeichen)', example: '-4', empty: '0' },
      { key: 'n', label: '\\(n\\) (geteilt durch, sonst leer)', example: '', empty: '1' },
      { key: 'c', label: '\\(c\\) (rechte Seite)', example: '11' },
    ],
    problem: (v) => (N(v, 'a') === 0 ? 'Vor dem x darf keine 0 stehen.' : N(v, 'n') === 0 ? 'Durch 0 kann man nicht teilen.' : undefined),
    next(v, done) {
      const [a, b, n, c] = [N(v, 'a'), N(v, 'b'), N(v, 'n'), N(v, 'c')];
      const steps: SchemeStep[] = [];
      if (n !== 1) steps.push({ ask: `Zuletzt wurde durch ${show(n)} geteilt. Also mal: ${show(c)} · ${show(n)}`, want: c * n });
      if (b !== 0) steps.push({ ask: `Davor kam ${signed(b)}. Also andersherum: ${show(c * n)} ${signed(-b)}`, want: c * n - b });
      if (a !== 1) steps.push({ ask: `Ganz innen wurde x mal ${show(a)} genommen. Also teilen: ${show(c * n - b)} : ${show(a)}`, want: (c * n - b) / a });
      const x = (c * n - b) / a;
      steps.push({ ask: `Probe: ${n !== 1 ? '(' : ''}${show(a)} · ${x < 0 ? `(${show(x)})` : show(x)} ${signed(b)}${n !== 1 ? `) : ${show(n)}` : ''}`, want: c });
      return line(steps, done.length);
    },
    result: (v) => `\\(x=${show((N(v, 'c') * N(v, 'n') - N(v, 'b')) / N(v, 'a')).replace(',', '{,}').replace('−', '-')}\\)`,
  },
  {
    id: 'bisection',
    title: 'Einkreisen (Bisektion)',
    icon: '🎯',
    district: 'fn',
    price: 0,
    works: 'stetigen Funktionen, die an den Rändern verschiedene Vorzeichen haben',
    drawback: 'liefert nur eine Näherung',
    faster: 'Newton ist viel schneller, braucht aber die Ableitung und einen guten Startwert.',
    skills: ['eq.bisection', 'fn.polynomials'],
    form: 'Zwei Stellen \\(a<b\\) und ihre Funktionswerte',
    inputs: [
      { key: 'a', label: '\\(a\\)', example: '1' },
      { key: 'fa', label: '\\(f(a)\\)', example: '-1' },
      { key: 'b', label: '\\(b\\)', example: '2' },
      { key: 'fb', label: '\\(f(b)\\)', example: '2' },
    ],
    problem: (v) => (N(v, 'a') >= N(v, 'b') ? 'a muss kleiner als b sein.' : N(v, 'fa') * N(v, 'fb') >= 0 ? 'f(a) und f(b) brauchen verschiedene Vorzeichen, sonst liegt vielleicht gar keine Nullstelle dazwischen.' : undefined),
    next(v, done) {
      let [a, b] = [N(v, 'a'), N(v, 'b')];
      const up = N(v, 'fa') < 0;
      for (let i = 0; i < 9; i++) {
        const M = (a + b) / 2;
        const k = i % 3;
        const fm = done[i - k + 1] !== undefined ? parseNumber(done[i - k + 1]!)! : 0;
        if (i === done.length) {
          if (k === 0) return { ask: `Mitte von ${show(a)} und ${show(b)}`, want: M };
          if (k === 1) return { ask: `Setz ${show(M)} in f ein. Was kommt heraus?`, tip: 'Diesen Wert rechnest du selbst, das Schema kennt deine Funktion nicht. Auf das Vorzeichen kommt es an.' };
          return fm === 0 ? undefined : { ask: `f(${show(M)}) ist ${fm < 0 ? 'negativ' : 'positiv'}. Welche Grenze wird durch ${show(M)} ersetzt: a oder b?`, want: fm < 0 === up ? 'a' : 'b', tip: 'Behalte die Hälfte, an deren Rändern f verschiedene Vorzeichen hat.' };
        }
        if (k === 1 && fm === 0) return undefined;
        if (k === 2) {
          if (fm < 0 === up) a = M;
          else b = M;
        }
      }
      return undefined;
    },
    result(v, done) {
      let [a, b] = [N(v, 'a'), N(v, 'b')];
      const up = N(v, 'fa') < 0;
      for (let i = 1; i < done.length; i += 3) {
        const M = (a + b) / 2;
        const fm = parseNumber(done[i]!)!;
        if (fm === 0) return `Genau getroffen: \\(x=${show(M).replace(',', '{,}').replace('−', '-')}\\)`;
        if (fm < 0 === up) a = M;
        else b = M;
      }
      return `Die Nullstelle liegt zwischen ${show(a)} und ${show(b)}, also bei etwa ${show((a + b) / 2)}.`;
    },
  },
  {
    id: 'ln',
    title: 'Alles in ln umrechnen',
    icon: '🌲',
    district: 'pr',
    price: 0,
    works: 'jedem Logarithmus',
    drawback: 'glatte Werte sieht man oft direkt',
    faster: 'Frag zuerst: Basis hoch wie viel ergibt die Zahl? Bei log₂ 8 siehst du die 3 sofort.',
    skills: ['pr.log-definition', 'pr.log-laws', 'eq.exp-equations'],
    form: '\\(\\log_b(a)=\\frac{\\ln a}{\\ln b}\\)',
    inputs: [
      { key: 'b', label: '\\(b\\) (Basis)', example: '4' },
      { key: 'a', label: '\\(a\\) (Zahl im Logarithmus)', example: '8' },
    ],
    problem(v) {
      const [a, b] = [N(v, 'a'), N(v, 'b')];
      if (!(a > 0) || !(b > 0) || b === 1) return 'Beide Zahlen müssen positiv sein, und die Basis darf nicht 1 sein.';
      return commonRoot(a, b) ? undefined : `${show(a)} und ${show(b)} sind keine Potenzen derselben Zahl. Dann bleibt das Ergebnis als Term stehen: ln ${show(a)} : ln ${show(b)}.`;
    },
    next(v, done) {
      const { p, m, n } = commonRoot(N(v, 'a'), N(v, 'b'))!;
      return line(
        [
          { ask: `Beide Zahlen sind Potenzen derselben Zahl. Welche ist es?`, want: p, tip: 'Zerlege die Basis in gleiche Faktoren.' },
          { ask: `${show(N(v, 'b'))} = ${p} hoch …`, want: m },
          { ask: `${show(N(v, 'a'))} = ${p} hoch …`, want: n, tip: 'Bei einem Bruch wie 1/8 ist die Hochzahl negativ.' },
          { ask: `ln ${show(N(v, 'a'))} : ln ${show(N(v, 'b'))} = (${show(n)} · ln ${p}) : (${show(m)} · ln ${p}). Der ln ${p} kürzt sich weg, übrig bleibt …`, want: n / m },
        ],
        done.length,
      );
    },
    result(v) {
      const { m, n } = commonRoot(N(v, 'a'), N(v, 'b'))!;
      return n % m === 0 ? `\\(${n / m}\\)` : `\\(\\frac{${n}}{${m}}\\)`;
    },
  },
  {
    id: 'tree',
    title: 'Ganzer Baum',
    icon: '🌳',
    district: 'st',
    price: 0,
    works: 'Zufallsversuchen mit zwei Stufen',
    drawback: 'bei vielen Stufen wird der Baum zu groß',
    faster: 'Bei „mindestens einmal“ ist das Gegenteil schneller: 1 minus „keinmal“.',
    skills: ['st.tree', 'st.no-replacement', 'st.at-least-once', 'st.conditional'],
    form: 'Erst A oder nicht A, dann B oder nicht B',
    inputs: [
      { key: 'a', label: '\\(P(A)\\)', example: '0,6' },
      { key: 'b', label: '\\(P(B)\\) nach A', example: '0,5' },
      { key: 'c', label: '\\(P(B)\\) nach nicht A', example: '0,2' },
    ],
    problem: (v) => (['a', 'b', 'c'].some((k) => N(v, k) < 0 || N(v, k) > 1) ? 'Wahrscheinlichkeiten liegen zwischen 0 und 1. 30 % trägst du als 0,3 ein.' : undefined),
    next(v, done) {
      const [a, b, c] = [N(v, 'a'), N(v, 'b'), N(v, 'c')];
      return line(
        [
          { ask: `P(nicht A) = 1 − ${show(a)}`, want: 1 - a },
          { ask: `Pfad A, dann B: ${show(a)} · ${show(b)}`, want: a * b, tip: 'Entlang eines Pfades wird malgenommen.' },
          { ask: `Pfad A, dann nicht B: ${show(a)} · ${show(1 - b)}`, want: a * (1 - b) },
          { ask: `Pfad nicht A, dann B: ${show(1 - a)} · ${show(c)}`, want: (1 - a) * c },
          { ask: `Pfad nicht A, dann nicht B: ${show(1 - a)} · ${show(1 - c)}`, want: (1 - a) * (1 - c) },
          { ask: `B insgesamt: ${show(a * b)} + ${show((1 - a) * c)}`, want: a * b + (1 - a) * c, tip: 'Verschiedene Pfade werden zusammengezählt.' },
          { ask: 'Kontrolle: alle vier Pfade zusammen', want: 1 },
        ],
        done.length,
      );
    },
    result(v) {
      const [a, b, c] = [N(v, 'a'), N(v, 'b'), N(v, 'c')];
      return `P(A und B) = ${show(a * b)}, P(B) = ${show(a * b + (1 - a) * c)}, mindestens eines von beiden: ${show(1 - (1 - a) * (1 - c))}`;
    },
  },
  {
    id: 'decimal',
    title: 'Über das Dezimalsystem',
    icon: '🔢',
    district: 'ns',
    price: 0,
    works: 'jeder Umrechnung zwischen Zahlensystemen',
    drawback: 'mehr Rechnerei als nötig',
    faster: 'Zwischen 2, 8 und 16 bildest du einfach Gruppen von rechts: 3 Bits je Oktalziffer, 4 je Hex-Ziffer.',
    skills: ['ns.bin-to-dec', 'ns.dec-to-bin', 'ns.hex', 'ns.octal', 'ns.groups', 'ns.place-value'],
    form: 'Zahl, ihre Basis und die Zielbasis',
    inputs: [
      { key: 'z', label: 'Zahl', example: '1101', text: true },
      { key: 'from', label: 'Basis der Zahl', example: '2' },
      { key: 'to', label: 'Zielbasis', example: '16' },
    ],
    problem(v) {
      const [f, t] = [N(v, 'from'), N(v, 'to')];
      if (!whole(f, t) || f < 2 || t < 2 || f > 16 || t > 16) return 'Die Basen müssen zwischen 2 und 16 liegen.';
      const ds = [...v.z!.trim().toUpperCase()];
      if (!ds.length || ds.length > 12 || ds.some((d) => DIGITS.indexOf(d) < 0 || DIGITS.indexOf(d) >= f)) return `Diese Ziffern gibt es zur Basis ${f} nicht (oder die Zahl ist zu lang).`;
      return undefined;
    },
    next(v, done) {
      const [f, t] = [N(v, 'from'), N(v, 'to')];
      const steps: SchemeStep[] = [];
      let n = 0;
      const ds = [...v.z!.trim().toUpperCase()].map((d) => DIGITS.indexOf(d));
      if (f === 10) n = Number(v.z!.trim());
      else
        ds.forEach((d, i) => {
          if (i > 0) steps.push({ ask: `Weiter von links: ${n} · ${f} + ${d}`, want: n * f + d, ...(i === 1 ? { tip: 'Immer das Bisherige mal Basis, dann die nächste Ziffer dazu.' } : {}) });
          n = n * f + d;
        });
      if (t !== 10) {
        let k = n;
        do {
          const r = k % t;
          steps.push({ ask: `${k} : ${t} = ${Math.floor(k / t)}, Rest …`, want: DIGITS[r]!, ...(r > 9 ? { tip: 'Reste ab 10 schreibst du als Buchstaben: A ist 10, F ist 15.' } : {}) });
          k = Math.floor(k / t);
        } while (k > 0);
        steps.push({ ask: 'Lies die Reste von unten nach oben', want: n.toString(t).toUpperCase() });
      }
      return line(steps, done.length);
    },
    result: (v) => `\\(${parseInt(v.z!.trim(), N(v, 'from')).toString(N(v, 'to')).toUpperCase()}_{${N(v, 'to')}}\\)`,
  },
  {
    id: 'primes',
    title: 'Primfaktoren',
    icon: '🧩',
    district: 'fr',
    price: 100,
    works: 'dem Kürzen von Brüchen mit ganzen Zahlen',
    drawback: 'dauert bei großen Zahlen',
    faster: 'Siehst du einen gemeinsamen Teiler, kürze gleich damit, auch in mehreren Schritten.',
    skills: ['fr.fraction-reduce', 'fr.fraction-multiply'],
    form: '\\(\\frac{a}{b}\\) kürzen',
    inputs: [
      { key: 'a', label: '\\(a\\) (Zähler)', example: '84' },
      { key: 'b', label: '\\(b\\) (Nenner)', example: '126' },
    ],
    problem: (v) => (!whole(N(v, 'a'), N(v, 'b')) || N(v, 'a') < 2 || N(v, 'b') < 2 || N(v, 'a') > 9999 || N(v, 'b') > 9999 ? 'Es braucht zwei ganze Zahlen von 2 bis 9999.' : undefined),
    next(v, done) {
      const steps: SchemeStep[] = [];
      const [a, b] = [N(v, 'a'), N(v, 'b')];
      for (const x of [a, b]) {
        let k = x;
        for (const p of primes(x)) {
          steps.push({ ask: k === x ? `Kleinster Primteiler von ${x}` : `Bleibt ${k}. Kleinster Primteiler davon`, want: p, tip: 'Der Reihe nach probieren: 2, 3, 5, 7, 11, …' });
          k /= p;
        }
      }
      const g = gcd(a, b);
      steps.push({ ask: `${a} = ${primes(a).join(' · ')} und ${b} = ${primes(b).join(' · ')}. Nimm die gemeinsamen Faktoren mal`, want: g, tip: 'Gibt es keine gemeinsamen, ist es die 1.' }, { ask: `Zähler: ${a} : ${g}`, want: a / g }, { ask: `Nenner: ${b} : ${g}`, want: b / g });
      return line(steps, done.length);
    },
    result(v) {
      const g = gcd(N(v, 'a'), N(v, 'b'));
      return N(v, 'b') / g === 1 ? `\\(${N(v, 'a') / g}\\)` : `\\(\\frac{${N(v, 'a') / g}}{${N(v, 'b') / g}}\\)`;
    },
  },
  {
    id: 'insert',
    title: 'Einsetzprobe',
    icon: '🔎',
    district: 'fr',
    price: 100,
    works: 'jeder Umformung eines Terms',
    drawback: 'deckt Fehler auf, beweist aber nichts',
    faster: 'Bei Binomen reicht oft ein Blick: Stimmen das Quadrat vorn, das Quadrat hinten und das Mittelglied?',
    skills: ['fr.distribute', 'fr.binomial', 'fr.factor-common', 'fr.factor-binomial', 'fr.factor-vieta', 'fr.rational-reduce', 'fr.rational-add', 'pr.mixed-simplification'],
    form: 'Eine Zahl für x, eingesetzt in die Zeile vorher und in deine Zeile',
    inputs: [{ key: 'x', label: 'Zahl für x (nicht 0 oder 1)', example: '2' }],
    problem: (v) => (N(v, 'x') === 0 || N(v, 'x') === 1 ? 'Bei 0 und 1 fallen viele Fehler nicht auf. Nimm lieber 2, 3 oder −2.' : undefined),
    next: (v, done) =>
      line(
        [
          { ask: `Setz x = ${show(N(v, 'x'))} in die Zeile vorher ein. Ergebnis?`, tip: 'Negative Zahlen beim Einsetzen immer in Klammern.' },
          { ask: `Setz x = ${show(N(v, 'x'))} in deine Zeile ein. Ergebnis?` },
        ],
        done.length,
      ),
    result: (_v, done) => (Math.abs(parseNumber(done[0]!)! - parseNumber(done[1]!)!) < 1e-9 ? 'Beide Werte sind gleich. Die Umformung stimmt sehr wahrscheinlich.' : 'Die Werte sind verschieden. In der Umformung steckt ein Fehler (oder beim Einsetzen).'),
  },
  {
    id: 'boxes',
    title: 'Kästchentafel',
    icon: '🔲',
    district: 'fr',
    price: 200,
    works: 'jeder Klammer mal Klammer',
    drawback: 'langsamer als die binomischen Formeln',
    faster: 'Sind beide Klammern gleich, nimm die binomische Formel: Quadrat, doppeltes Produkt, Quadrat.',
    skills: ['fr.distribute', 'fr.binomial'],
    form: '\\((a\\cdot x+b)(c\\cdot x+d)\\)',
    inputs: [
      { key: 'a', label: '\\(a\\) (vor dem ersten x)', example: '1', empty: '1' },
      { key: 'b', label: '\\(b\\) (mit Vorzeichen)', example: '3' },
      { key: 'c', label: '\\(c\\) (vor dem zweiten x)', example: '2', empty: '1' },
      { key: 'd', label: '\\(d\\) (mit Vorzeichen)', example: '-5' },
    ],
    next(v, done) {
      const [a, b, c, d] = [N(v, 'a'), N(v, 'b'), N(v, 'c'), N(v, 'd')];
      const p = (x: number) => (x < 0 ? `(${show(x)})` : show(x));
      return line(
        [
          { ask: `Kästchen x mal x: ${show(a)} · ${p(c)}`, want: a * c },
          { ask: `Kästchen x mal Zahl: ${show(a)} · ${p(d)}`, want: a * d },
          { ask: `Kästchen Zahl mal x: ${show(b)} · ${p(c)}`, want: b * c },
          { ask: `Kästchen Zahl mal Zahl: ${show(b)} · ${p(d)}`, want: b * d, tip: 'Minus mal Minus gibt Plus.' },
          { ask: `Die beiden x-Kästchen zusammen: ${show(a * d)} ${signed(b * c)}`, want: a * d + b * c },
        ],
        done.length,
      );
    },
    result(v) {
      const [a, b, c, d] = [N(v, 'a'), N(v, 'b'), N(v, 'c'), N(v, 'd')];
      return `\\(${polyTex([a * c, a * d + b * c, b * d])}\\)`;
    },
  },
  {
    id: 'abc',
    title: 'abc-Formel',
    icon: '🌉',
    district: 'eq',
    price: 300,
    works: 'jeder quadratischen Gleichung',
    drawback: 'Vieta wäre oft schneller',
    faster: 'Steht vor x² eine 1, such zwei Zahlen: mal genommen ergeben sie die letzte Zahl, zusammengezählt minus die mittlere.',
    skills: ['eq.pq', 'eq.complete-square', 'eq.pure-quadratic', 'eq.substitution', 'fn.quadratic'],
    form: '\\(a\\cdot x^2+b\\cdot x+c=0\\)',
    inputs: [
      { key: 'a', label: '\\(a\\)', example: '2', empty: '1' },
      { key: 'b', label: '\\(b\\)', example: '-3', empty: '0' },
      { key: 'c', label: '\\(c\\)', example: '-5', empty: '0' },
    ],
    problem: (v) => (N(v, 'a') === 0 ? 'Ohne x² ist es keine quadratische Gleichung.' : undefined),
    next(v, done) {
      const [a, b, c] = [N(v, 'a'), N(v, 'b'), N(v, 'c')];
      const D = b * b - 4 * a * c;
      const w = Math.sqrt(D);
      const steps: SchemeStep[] = [
        { ask: `b² = ${b < 0 ? `(${show(b)})` : show(b)}²`, want: b * b, tip: 'Ein Quadrat ist nie negativ.' },
        { ask: `4 · a · c = 4 · ${a < 0 ? `(${show(a)})` : show(a)} · ${c < 0 ? `(${show(c)})` : show(c)}`, want: 4 * a * c },
        { ask: `Unter der Wurzel: ${show(b * b)} ${signed(-4 * a * c)}`, want: D },
      ];
      if (D >= 0)
        steps.push(
          { ask: `√${show(D)}${Number.isInteger(w) ? '' : ' (auf 2 Nachkommastellen)'}`, want: w },
          { ask: `Nenner: 2 · a`, want: 2 * a },
          { ask: `Erste Lösung: (${show(-b)} + ${show(w)}) : ${a < 0 ? `(${show(2 * a)})` : show(2 * a)}`, want: (-b + w) / (2 * a) },
          ...(D > 0 ? [{ ask: `Zweite Lösung: (${show(-b)} − ${show(w)}) : ${a < 0 ? `(${show(2 * a)})` : show(2 * a)}`, want: (-b - w) / (2 * a) }] : []),
        );
      return line(steps, done.length);
    },
    result(v) {
      const [a, b, c] = [N(v, 'a'), N(v, 'b'), N(v, 'c')];
      const D = b * b - 4 * a * c;
      if (D < 0) return 'Unter der Wurzel steht eine negative Zahl: keine reelle Lösung.';
      const w = Math.sqrt(D);
      const xs = [...new Set([(-b - w) / (2 * a), (-b + w) / (2 * a)].map(show))];
      return Number.isInteger(w) ? `x = ${xs.join(' oder x = ')}` : `x ≈ ${xs.join(' oder x ≈ ')}. Genau: (${show(-b)} ± √${show(D)}) : ${show(2 * a)}`;
    },
  },
  {
    id: 'cases',
    title: 'Fälle trennen',
    icon: '🔀',
    district: 'eq',
    price: 600,
    works: 'jeder Gleichung mit einem Betrag',
    drawback: 'oft reicht der Zahlenstrahl',
    faster: '|x − 3| = 5 heißt: Abstand 5 von der 3. Am Zahlenstrahl liest du −2 und 8 direkt ab.',
    skills: ['eq.absolute', 'eq.abs-multiple', 'eq.ineq-absolute'],
    form: '\\(\\left|a\\cdot x+b\\right|=c\\)',
    inputs: [
      { key: 'a', label: '\\(a\\)', example: '2', empty: '1' },
      { key: 'b', label: '\\(b\\) (mit Vorzeichen)', example: '-6', empty: '0' },
      { key: 'c', label: '\\(c\\)', example: '4' },
    ],
    problem: (v) => (N(v, 'a') === 0 ? 'Im Betrag muss ein x stehen.' : N(v, 'c') < 0 ? 'Ein Betrag ist nie negativ. Die Gleichung hat keine Lösung.' : undefined),
    next(v, done) {
      const [a, b, c] = [N(v, 'a'), N(v, 'b'), N(v, 'c')];
      const inner = `${show(a)}x ${signed(b)}`;
      const steps: SchemeStep[] = [
        { ask: `Fall 1: ${inner} = ${show(c)}. Bring ${show(b)} hinüber: ${show(a)}x = …`, want: c - b },
        { ask: `x = ${show(c - b)} : ${show(a)}`, want: (c - b) / a },
      ];
      if (c !== 0)
        steps.push(
          { ask: `Fall 2: ${inner} = … (das Gegenteil von ${show(c)})`, want: -c, tip: 'Im Betrag darf auch die negative Zahl stehen.' },
          { ask: `${show(a)}x = ${show(-c)} ${signed(-b)}`, want: -c - b },
          { ask: `x = ${show(-c - b)} : ${show(a)}`, want: (-c - b) / a },
        );
      return line(steps, done.length);
    },
    result(v) {
      const [a, b, c] = [N(v, 'a'), N(v, 'b'), N(v, 'c')];
      return `x = ${[...new Set([(c - b) / a, (-c - b) / a].sort((p, q) => p - q).map(show))].join(' oder x = ')}`;
    },
  },
  {
    id: 'people',
    title: '10 000 Menschen',
    icon: '👥',
    district: 'st',
    price: 800,
    works: 'bedingter Wahrscheinlichkeit und Bayes',
    drawback: 'die Zahlen müssen aufgehen',
    faster: 'Wer die Formel von Bayes sicher kann, setzt direkt ein. Die Köpfe sind aber eine gute Kontrolle.',
    skills: ['st.bayes', 'st.conditional', 'st.fourfold'],
    form: 'Anteil mit Merkmal, Trefferquote des Tests, falsche Alarme (alles in %)',
    inputs: [
      { key: 'p', label: 'Merkmal kommt vor bei … %', example: '1' },
      { key: 's', label: 'davon testet positiv … %', example: '90' },
      { key: 'f', label: 'ohne Merkmal testet trotzdem positiv … %', example: '5' },
    ],
    problem: (v) => (['p', 's', 'f'].some((k) => !(N(v, k) >= 0 && N(v, k) <= 100)) ? 'Prozentwerte liegen zwischen 0 und 100.' : N(v, 'p') * N(v, 's') + (100 - N(v, 'p')) * N(v, 'f') === 0 ? 'So testet niemand positiv.' : undefined),
    next(v, done) {
      const [p, s, f] = [N(v, 'p'), N(v, 's'), N(v, 'f')];
      const ill = 100 * p;
      const ok = 10000 - ill;
      const tp = (ill * s) / 100;
      const fp = (ok * f) / 100;
      return line(
        [
          { ask: `Von 10 000 Menschen haben das Merkmal (${show(p)} %)`, want: ill },
          { ask: `Ohne Merkmal bleiben 10 000 − ${show(ill)}`, want: ok },
          { ask: `Mit Merkmal und positiv: ${show(s)} % von ${show(ill)}`, want: tp },
          { ask: `Ohne Merkmal und trotzdem positiv: ${show(f)} % von ${show(ok)}`, want: fp },
          { ask: 'Positiv insgesamt', want: tp + fp },
          { ask: `Anteil mit Merkmal unter den Positiven: ${show(tp)} : ${show(tp + fp)} (als Dezimalzahl)`, want: tp / (tp + fp) },
        ],
        done.length,
      );
    },
    result(v) {
      const [p, s, f] = [N(v, 'p'), N(v, 's'), N(v, 'f')];
      const tp = p * s;
      const all = tp + (100 - p) * f;
      return `Wer positiv testet, hat das Merkmal mit ${show(Math.round((tp / all) * 10000) / 100)} %. Von 10 000 testen ${show(all)} positiv.`;
    },
  },
  {
    id: 'signs',
    title: 'Vorzeichentabelle',
    icon: '➕',
    district: 'eq',
    price: 900,
    works: 'Ungleichungen mit zwei Faktoren, als Produkt oder Bruch',
    drawback: 'du brauchst zuerst die Nullstellen',
    faster: 'Bei x² mit positiver Zahl davor: Die Parabel ist nach oben offen, also außen plus und zwischen den Nullstellen minus.',
    skills: ['eq.ineq-quadratic', 'eq.ineq-rational', 'fn.polynomials', 'fn.rational'],
    form: '\\(a\\cdot(x-r)(x-s)\\) verglichen mit 0',
    inputs: [
      { key: 'a', label: '\\(a\\) (Zahl davor)', example: '1', empty: '1' },
      { key: 'r', label: 'eine Nullstelle', example: '4' },
      { key: 's', label: 'die andere Nullstelle', example: '-1' },
    ],
    problem: (v) => (N(v, 'a') === 0 ? 'Die Zahl davor darf nicht 0 sein.' : N(v, 'r') === N(v, 's') ? 'Bei einer doppelten Nullstelle wechselt das Vorzeichen nicht. Dann reicht eine Probe daneben.' : undefined),
    next(v, done) {
      const [lo, hi] = [N(v, 'r'), N(v, 's')].sort((x, y) => x - y) as [number, number];
      const plus = N(v, 'a') > 0;
      return line(
        [
          { ask: 'Die kleinere Nullstelle', want: lo },
          { ask: 'Die größere Nullstelle', want: hi },
          { ask: `Links von ${show(lo)} sind beide Klammern negativ. Vorzeichen des Ganzen mit a = ${show(N(v, 'a'))}?`, want: plus ? '+' : '-', tip: 'Minus mal Minus gibt Plus. Dann noch a beachten.' },
          { ask: `Zwischen ${show(lo)} und ${show(hi)} ist genau eine Klammer negativ. Vorzeichen?`, want: plus ? '-' : '+' },
          { ask: `Rechts von ${show(hi)} sind beide positiv. Vorzeichen?`, want: plus ? '+' : '-' },
        ],
        done.length,
      );
    },
    result(v) {
      const [lo, hi] = [N(v, 'r'), N(v, 's')].sort((x, y) => x - y).map(show) as [string, string];
      const outside = `x < ${lo} oder x > ${hi}`;
      const inside = `${lo} < x < ${hi}`;
      return N(v, 'a') > 0 ? `Größer als 0: ${outside}. Kleiner als 0: ${inside}.` : `Größer als 0: ${inside}. Kleiner als 0: ${outside}.`;
    },
  },
  {
    id: 'gauss',
    title: 'Gauß-Treppe',
    icon: '🪜',
    district: 'eq',
    price: 1200,
    works: 'jedem linearen Gleichungssystem mit genau einer Lösung',
    drawback: 'viel Schreibarbeit',
    faster: 'Steht irgendwo schon y = … oder x = …, ist Einsetzen schneller.',
    skills: ['eq.system', 'eq.gauss'],
    form: '\\(a\\,x+b\\,y+c\\,z=d\\), bei zwei Unbekannten bleiben z und Zeile III leer',
    inputs: [1, 2, 3].flatMap((i) =>
      (['a', 'b', 'c', 'd'] as const).map((k) => ({
        key: `${k}${i}`,
        label: `${'I'.repeat(i)}: ${{ a: 'x', b: 'y', c: 'z', d: 'rechts' }[k]}`,
        example: ({ a1: '1', b1: '2', d1: '8', a2: '3', b2: '-1', d2: '3' } as Record<string, string>)[`${k}${i}`] ?? '',
        ...(i === 3 || k === 'c' ? { empty: '' } : {}),
      })),
    ),
    problem(v) {
      const { rows, three } = sys(v);
      if (rows.flat().some((x) => Number.isNaN(x))) return 'Für zwei Unbekannte füllst du x, y und rechts in I und II aus, für drei alle zwölf Felder.';
      if (rows[0]![0] === 0) return 'Vorn in Zeile I steht eine 0. Tausche zwei Zeilen, dann geht es.';
      const e = eliminate(rows);
      if (three && e.second[0]![0] === 0 && e.second[1]![0] !== 0) return 'Nach dem ersten Schritt steht in Zeile II eine 0. Tausche Zeile II und III.';
      return e.last[0] === 0 || Number.isNaN(e.last[0]) ? 'Dieses System hat keine oder unendlich viele Lösungen. Die Treppe endet mit 0 = …' : undefined;
    },
    next(v, done) {
      const { rows, three } = sys(v);
      const names = three ? ['y', 'z', 'rechts'] : ['y', 'rechts'];
      const steps: SchemeStep[] = [];
      const e = eliminate(rows);
      const combo = (f: number, x: number, g: number, y: number) => `${show(f)} · ${x < 0 ? `(${show(x)})` : show(x)} − ${g < 0 ? `(${show(g)})` : show(g)} · ${y < 0 ? `(${show(y)})` : show(y)}`;
      rows.slice(1).forEach((r, i) => {
        r.slice(1).forEach((x, j) => {
          steps.push({ ask: `Neue Zeile ${'II' + (i ? 'I' : '')} = ${show(rows[0]![0]!)} · ${'II' + (i ? 'I' : '')} − ${show(r[0]!)} · I, bei ${names[j]}: ${combo(rows[0]![0]!, x, r[0]!, rows[0]![j + 1]!)}`, want: e.second[i]![j]!, ...(i === 0 && j === 0 ? { tip: 'So fällt x weg. Die rechte Seite rechnest du genauso mit.' } : {}) });
        });
      });
      if (three) {
        const [p, q] = e.second as [number[], number[]];
        [1, 2].forEach((j) => steps.push({ ask: `Noch einmal, damit y wegfällt, bei ${names[j]}: ${combo(p[0]!, q[j]!, q[0]!, p[j]!)}`, want: e.last[j - 1]! }));
        const z = e.last[1]! / e.last[0]!;
        const y = (p[2]! - p[1]! * z) / p[0]!;
        steps.push({ ask: `${show(e.last[0]!)}z = ${show(e.last[1]!)}, also z = …`, want: z }, { ask: `In Zeile II: ${show(p[0]!)}y ${signed(p[1]! * z)} = ${show(p[2]!)}, also y = …`, want: y }, { ask: `In Zeile I einsetzen: x = …`, want: (rows[0]![3]! - rows[0]![1]! * y - rows[0]![2]! * z) / rows[0]![0]! });
      } else {
        const y = e.last[1]! / e.last[0]!;
        steps.push({ ask: `${show(e.last[0]!)}y = ${show(e.last[1]!)}, also y = …`, want: y }, { ask: `In Zeile I: ${show(rows[0]![0]!)}x ${signed(rows[0]![1]! * y)} = ${show(rows[0]![2]!)}, also x = …`, want: (rows[0]![2]! - rows[0]![1]! * y) / rows[0]![0]! });
      }
      return line(steps, done.length);
    },
    result: (_v, done) => {
      const n = done.length;
      return n > 6 ? `x = ${done[n - 1]}, y = ${done[n - 2]}, z = ${done[n - 3]}` : `x = ${done[n - 1]}, y = ${done[n - 2]}`;
    },
  },
];

/** Beide Zahlen als Potenz derselben Primzahl-Basis: b = pᵐ, a = pⁿ. */
function commonRoot(a: number, b: number): { p: number; m: number; n: number } | undefined {
  const exp = (x: number, p: number): number | undefined => {
    const k = Math.round(Math.log(x) / Math.log(p));
    return Math.abs(p ** k - x) < 1e-9 * Math.max(1, x) ? k : undefined;
  };
  for (let p = 2; p <= 100; p++) {
    const m = exp(b, p);
    const n = exp(a, p);
    if (m && n !== undefined) return { p, m, n };
  }
  return undefined;
}

/** Erster Schritt der Treppe (x fällt weg) und letzte Zeile mit einer Unbekannten. */
function eliminate(rows: readonly (readonly number[])[]): { second: number[][]; last: number[] } {
  const [first, ...others] = rows as [number[], ...number[][]];
  const second = others.map((r) => r.slice(1).map((x, j) => first[0]! * x - r[0]! * first[j + 1]!));
  if (second.length === 1) return { second, last: second[0]! };
  const [p, q] = second as [number[], number[]];
  return { second, last: [1, 2].map((j) => p[0]! * q[j]! - q[0]! * p[j]!) };
}

/** Alle Schemata. */
export const SCHEMES: readonly Scheme[] = [...BASIC, ...BASICS, ...ALGEBRA, ...TRICKS, ...FORMULA, ...EQUATIONS, ...FUNCTIONS, ...GRAPHS, ...SERIES, ...DERIVE, ...CURVES, ...INTEGRATE, ...ODES, ...COMPLEX, ...NUMERICS, ...TRANSFORMS, ...VECTORS, ...MATRICES, ...DATA, ...CHANCE, ...FIELD];

export const schemeById = (id: string): Scheme | undefined => SCHEMES.find((s) => s.id === id);
export const schemesFor = (skillId: string): readonly Scheme[] => SCHEMES.filter((s) => s.skills.includes(skillId));
