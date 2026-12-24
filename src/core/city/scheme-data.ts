/** Schemata für den Markt (Stochastik) und das Botenviertel (Zahlensysteme). */
import { phiFloat } from '../math/normal';
import { N, asFraction, choose, gcd, line, par, show, signed, sup, tex, whole, type Raw, type Scheme, type SchemeStep } from './scheme-kit';

const yes = (v: Raw): boolean => /^j/i.test((v.o ?? '').trim());
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
/** Zahl so, wie sie eingetragen wurde (1/3 bleibt 1/3). */
const typed = (v: Raw, k: string): string => ((v[k] ?? '').includes('/') ? `(${v[k]!.trim()})` : show(N(v, k)));
const exact = (x: number): string => {
  const f = asFraction(x);
  return f && f[1] > 1 ? `\\(${tex(x)}\\), das sind etwa ${show(x)}` : f ? `\\(${tex(x)}\\)` : `etwa ${show(x)}`;
};

const hyper = (v: Raw) => {
  const [N0, K, n, k] = ['N', 'K', 'n', 'k'].map((x) => N(v, x)) as [number, number, number, number];
  return { N0, K, n, k, good: choose(K, k), bad: choose(N0 - K, n - k), all: choose(N0, n) };
};
const sigma = (v: Raw) => {
  const [n, p, k] = [N(v, 'n'), N(v, 'p'), N(v, 'k')];
  const mu = n * p;
  const s = Math.sqrt(mu * (1 - p));
  return { n, p, k, mu, s, lo: mu - k * s, hi: mu + k * s };
};

/** z auf zwei Stellen und der Tafelwert auf vier. */
const table = (z: number): number => {
  const pos = Math.round(phiFloat(Math.abs(z)) * 1e4) / 1e4;
  return z < 0 ? Math.round((1 - pos) * 1e4) / 1e4 : pos;
};
const bell = (v: Raw) => {
  const [mu, s] = [N(v, 'm'), N(v, 's')];
  const at = (k: string) => ((v[k] ?? '').trim() === '' ? undefined : { x: N(v, k), z: Math.round(((N(v, k) - mu) / s) * 100) / 100 });
  return { mu, s, lo: at('a'), hi: at('b') };
};

const bits = (s: string | undefined): string => (s ?? '').trim().replace(/\s/g, '');
const flip = (s: string): string => [...s].map((c) => (c === '1' ? '0' : '1')).join('');
const byte = (n: number): string => n.toString(2).padStart(8, '0');

export const DATA: readonly Scheme[] = [
  {
    id: 'seats',
    title: 'Plätze füllen',
    icon: '💺',
    district: 'st',
    price: 400,
    works: 'jeder Auswahl ohne Wiederholung, mit und ohne Reihenfolge',
    drawback: 'große Zahlen, die am Ende wieder kleiner werden',
    faster: 'Kürze, bevor du malnimmst. Und 8 aus 10 ist dasselbe wie 2 aus 10: Du wählst aus, wer übrig bleibt.',
    skills: ['st.permutation', 'st.combination'],
    form: 'Aus \\(n\\) werden \\(k\\) ausgewählt, keines doppelt',
    inputs: [
      { key: 'n', label: '\\(n\\) (wie viele gibt es)', example: '7' },
      { key: 'k', label: '\\(k\\) (wie viele werden gewählt)', example: '3' },
      { key: 'o', label: 'Reihenfolge wichtig? ja oder nein', example: 'nein', text: true },
    ],
    problem(v) {
      const [n, k] = [N(v, 'n'), N(v, 'k')];
      return !whole(n, k) || k < 1 || k > n ? 'Es braucht ganze Zahlen, und k darf höchstens so groß sein wie n.' : k > 10 || n > 60 ? 'Das werden zu große Zahlen. Es geht bis k = 10 und n = 60.' : !/^(j|ja|n|nein)$/i.test((v.o ?? '').trim()) ? 'Trag bei der Reihenfolge ja oder nein ein.' : undefined;
    },
    next(v, done) {
      const [n, k] = [N(v, 'n'), N(v, 'k')];
      const steps: SchemeStep[] = [{ ask: 'Platz 1: So viele Möglichkeiten gibt es', want: n }];
      let all = n;
      for (const i of range(k - 1)) {
        steps.push({ ask: `Platz ${i + 2} hat noch ${n - i - 1} Möglichkeiten. Bisher mal ${n - i - 1}: ${all} · ${n - i - 1}`, want: all * (n - i - 1), ...(i === 0 ? { tip: 'Einer ist schon vergeben, also eine Möglichkeit weniger.' } : {}) });
        all *= n - i - 1;
      }
      if (!yes(v) && k > 1) {
        const f = range(k).reduce((a, i) => a * (i + 1), 1);
        steps.push({ ask: `Dieselben ${k} lassen sich verschieden anordnen: ${range(k).map((i) => k - i).join(' · ')}`, want: f, tip: 'Die Reihenfolge ist egal, also zählt jede Auswahl bisher mehrfach.' }, { ask: `Durch die Anordnungen teilen: ${all} : ${f}`, want: all / f });
      }
      return line(steps, done.length);
    },
    result(v) {
      const [n, k] = [N(v, 'n'), N(v, 'k')];
      const all = range(k).reduce((a, i) => a * (n - i), 1);
      return yes(v) ? `Mit Reihenfolge gibt es ${show(all)} Möglichkeiten.` : `Ohne Reihenfolge gibt es \\(\\binom{${n}}{${k}}=${choose(n, k)}\\) Möglichkeiten.`;
    },
  },
  {
    id: 'crate',
    title: 'Gute zu Guten',
    icon: '📦',
    district: 'st',
    price: 1400,
    works: 'dem Ziehen ohne Zurücklegen aus zwei Sorten',
    drawback: 'drei Binomialkoeffizienten von Hand',
    faster: 'Bei ein oder zwei Zügen ist der Baum schneller.',
    skills: ['st.laplace-combin', 'st.hypergeometric'],
    form: '\\(P(X=k)=\\frac{\\binom{K}{k}\\cdot\\binom{N-K}{n-k}}{\\binom{N}{n}}\\)',
    inputs: [
      { key: 'N', label: '\\(N\\) (Teile insgesamt)', example: '8' },
      { key: 'K', label: '\\(K\\) (davon gesuchte Sorte)', example: '2' },
      { key: 'n', label: '\\(n\\) (so viele gezogen)', example: '3' },
      { key: 'k', label: '\\(k\\) (so viele gesuchte dabei)', example: '1' },
    ],
    problem(v) {
      const h = hyper(v);
      if (!whole(h.N0, h.K, h.n, h.k) || h.K < 0 || h.n < 1 || h.k < 0 || h.K > h.N0 || h.n > h.N0) return 'Es braucht ganze Zahlen. K und n dürfen höchstens so groß sein wie N.';
      if (h.N0 > 30) return 'Das werden zu große Zahlen. Es geht bis N = 30.';
      return h.good * h.bad === 0 ? 'So viele gesuchte Teile können gar nicht dabei sein. Die Wahrscheinlichkeit ist 0.' : undefined;
    },
    next(v, done) {
      const { N0, K, n, k, good, bad, all } = hyper(v);
      const g = gcd(good * bad, all);
      return line(
        [
          { ask: `Gesuchte Sorte: ${k} aus ${K} auswählen`, want: good, tip: 'Das ist „K über k“, die Reihenfolge ist egal.' },
          { ask: `Übrige Sorte: ${n - k} aus ${N0 - K} auswählen`, want: bad, tip: 'Es werden insgesamt n gezogen, der Rest kommt aus der anderen Sorte.' },
          { ask: `Günstige Fälle: ${good} · ${bad}`, want: good * bad },
          { ask: `Alle Fälle: ${n} aus ${N0} auswählen`, want: all },
          { ask: `Größte Zahl, die in ${good * bad} und ${all} steckt`, want: g },
          { ask: `Gekürzt, Zähler: ${good * bad} : ${g}`, want: (good * bad) / g },
          { ask: `Gekürzt, Nenner: ${all} : ${g}`, want: all / g },
        ],
        done.length,
      );
    },
    result: (v) => `P(X = ${N(v, 'k')}) = ${exact((hyper(v).good * hyper(v).bad) / hyper(v).all)}`,
  },
  {
    id: 'hits',
    title: 'Drei Faktoren (Bernoulli)',
    icon: '🎳',
    district: 'st',
    price: 2200,
    works: '\u201egenau k Treffer\u201c bei n gleichen, unabhängigen Versuchen',
    drawback: 'bei \u201ehöchstens\u201c oder \u201emindestens\u201c brauchst du jeden Wert einzeln',
    faster: 'Bei \u201emindestens einer\u201c rechnest du 1 minus keiner. Das ist nur ein einziger Wert.',
    skills: ['st.bernoulli', 'st.cumulative'],
    form: '\\(P(X=k)=\\binom{n}{k}\\cdot p^k\\cdot(1-p)^{n-k}\\)',
    inputs: [
      { key: 'n', label: '\\(n\\) (Versuche)', example: '3' },
      { key: 'k', label: '\\(k\\) (Treffer)', example: '2' },
      { key: 'p', label: '\\(p\\) (Treffer je Versuch)', example: '0,4' },
    ],
    problem(v) {
      const [n, k, p] = [N(v, 'n'), N(v, 'k'), N(v, 'p')];
      return !whole(n, k) || n < 1 || k < 0 || k > n ? 'n und k sind ganze Zahlen, und k darf höchstens so groß sein wie n.' : n > 10 ? 'Von Hand geht es bis n = 10. Darüber nimmst du die Binomialtafel.' : p <= 0 || p >= 1 ? 'p liegt zwischen 0 und 1. 30 % trägst du als 0,3 ein.' : undefined;
    },
    next(v, done) {
      const [n, k, p] = [N(v, 'n'), N(v, 'k'), N(v, 'p')];
      const q = 1 - p;
      const [c, hit, miss] = [choose(n, k), p ** k, q ** (n - k)];
      return line(
        [
          { ask: `Niete: 1 − ${typed(v, 'p')}`, want: q },
          { ask: `Wie viele Reihenfolgen gibt es für ${k} Treffer bei ${n} Versuchen? (${n} über ${k})`, want: c },
          { ask: `Treffer: ${typed(v, 'p')}${sup(k)}`, want: hit, tip: k === 0 ? 'Hoch 0 ist immer 1.' : 'Für jeden Treffer einmal p malnehmen. Ein Bruch wie 4/25 ist erlaubt.' },
          { ask: `Nieten: ${(v.p ?? '').includes('/') ? `(1 − ${v.p!.trim()})` : show(q)}${sup(n - k)}`, want: miss },
          { ask: `Alles mal: ${c} · ${show(hit)} · ${show(miss)}`, want: c * hit * miss },
        ],
        done.length,
      );
    },
    result(v) {
      const [n, k, p] = [N(v, 'n'), N(v, 'k'), N(v, 'p')];
      return `P(X = ${k}) = ${exact(choose(n, k) * p ** k * (1 - p) ** (n - k))}`;
    },
  },
  {
    id: 'sigma',
    title: 'Sigma-Zaun',
    icon: '🚧',
    district: 'st',
    price: 3200,
    works: 'σ-Bereichen und Tests mit der Binomialverteilung, wenn σ über 3 liegt',
    drawback: 'nur eine Näherung, und das Runden will überlegt sein',
    faster: 'Gerundete Faktoren im Kopf: 2σ sind rund 95 %, 3σ fast alles.',
    skills: ['st.sigma-rules', 'st.test-sigma'],
    form: '\\(\\mu\\pm k\\cdot\\sigma\\) mit \\(\\mu=n\\,p\\)',
    inputs: [
      { key: 'n', label: '\\(n\\) (Versuche)', example: '100' },
      { key: 'p', label: '\\(p\\)', example: '0,2' },
      { key: 'k', label: '\\(k\\) (Faktor vor σ)', example: '1,96' },
    ],
    problem: (v) => (!whole(N(v, 'n')) || N(v, 'n') < 1 ? 'n ist eine positive ganze Zahl.' : N(v, 'p') <= 0 || N(v, 'p') >= 1 ? 'p liegt zwischen 0 und 1. 20 % trägst du als 0,2 ein.' : N(v, 'k') <= 0 ? 'Der Faktor vor σ ist positiv, zum Beispiel 1, 2 oder 1,96.' : undefined),
    next(v, done) {
      const { n, p, k, mu, s, lo, hi } = sigma(v);
      return line(
        [
          { ask: `μ = ${show(n)} · ${show(p)}`, want: mu },
          { ask: `Unter der Wurzel: ${show(mu)} · ${show(1 - p)}`, want: mu * (1 - p), tip: 'n mal p mal (1 − p).' },
          { ask: `σ = √${show(mu * (1 - p))}`, want: s },
          { ask: `Breite nach jeder Seite: ${show(k)} · ${show(s)}`, want: k * s },
          { ask: `Untere Grenze: ${show(mu)} − ${show(k * s)}`, want: lo },
          { ask: `Obere Grenze: ${show(mu)} + ${show(k * s)}`, want: hi },
        ],
        done.length,
      );
    },
    result(v) {
      const { s, lo, hi } = sigma(v);
      const [a, b] = [Math.floor(lo + 1e-9), Math.ceil(hi - 1e-9)];
      return `Der Bereich geht von ${show(lo)} bis ${show(hi)}. Als Annahmebereich im Test rundest du nach außen: ${show(a)} bis ${show(b)}.${s > 3 ? '' : ' Achtung, σ ist nicht größer als 3. Die Regel ist hier ungenau.'}`;
    },
  },
  {
    id: 'bell',
    title: 'Auf die Standardglocke',
    icon: '🔔',
    district: 'st',
    price: 4000,
    works: 'jeder Wahrscheinlichkeit einer Normalverteilung',
    drawback: 'du brauchst die Φ-Tafel daneben',
    faster: 'Liegt die Grenze genau 1, 2 oder 3 σ neben μ, helfen die Faustwerte 68 %, 95 % und 99,7 % ohne Tafel.',
    skills: ['st.normal', 'st.normal-phi', 'st.normal-approx'],
    form: '\\(P(a\\le X\\le b)\\) mit \\(z=\\frac{x-\\mu}{\\sigma}\\), eine Grenze darf leer bleiben',
    inputs: [
      { key: 'm', label: '\\(\\mu\\)', example: '500' },
      { key: 's', label: '\\(\\sigma\\)', example: '6' },
      { key: 'a', label: '\\(a\\) (mindestens)', example: '494', empty: '' },
      { key: 'b', label: '\\(b\\) (höchstens)', example: '509', empty: '' },
    ],
    problem(v) {
      const { s, lo, hi } = bell(v);
      return !(s > 0) ? 'σ muss positiv sein.' : !lo && !hi ? 'Trag mindestens eine Grenze ein.' : lo && hi && lo.x >= hi.x ? 'a muss kleiner als b sein.' : undefined;
    },
    next(v, done) {
      const { mu, s, lo, hi } = bell(v);
      const steps: SchemeStep[] = [];
      const read = (g: { x: number; z: number }, name: string) => {
        steps.push({ ask: `${name}: z = (${show(g.x)} ${signed(-mu)}) : ${show(s)} (auf 2 Nachkommastellen)`, want: g.z, tip: 'Abstand von μ, gemessen in σ. Links von μ ist z negativ.' });
        const abs = Math.abs(g.z);
        steps.push({ ask: `Lies in der Tafel ab: Φ(${show(abs)})`, want: table(abs), tol: 0.00011, table: 'phi', tip: 'Alle 4 Nachkommastellen eintragen.' });
        if (g.z < 0) steps.push({ ask: `z ist negativ, also spiegeln: 1 − ${show(table(abs))}`, want: table(g.z), tol: 0.00011 });
      };
      if (hi) read(hi, lo ? 'Rechte Grenze' : 'Grenze');
      if (lo) read(lo, hi ? 'Linke Grenze' : 'Grenze');
      if (lo && hi) steps.push({ ask: `Dazwischen: ${show(table(hi.z))} − ${show(table(lo.z))}`, want: Math.round((table(hi.z) - table(lo.z)) * 1e4) / 1e4, tol: 0.00011, tip: 'Große Fläche minus kleine Fläche.' });
      else if (lo) steps.push({ ask: `„Mindestens“ ist die Fläche rechts davon: 1 − ${show(table(lo.z))}`, want: Math.round((1 - table(lo.z)) * 1e4) / 1e4, tol: 0.00011 });
      return line(steps, done.length);
    },
    result(v) {
      const { lo, hi } = bell(v);
      const p = lo && hi ? table(hi.z) - table(lo.z) : lo ? 1 - table(lo.z) : table(hi!.z);
      return `Die Wahrscheinlichkeit ist ${show(p)}, also ${show(Math.round(p * 1e4) / 100)} %.`;
    },
  },
  {
    id: 'carry',
    title: 'Übertrag für Übertrag',
    icon: '🔟',
    district: 'ns',
    price: 500,
    works: 'jeder Addition im Dualsystem',
    drawback: 'bei vielen Stellen viele kleine Schritte',
    faster: 'Bei kurzen Zahlen: beide im Kopf ins Dezimalsystem, addieren und zurück. Taugt auch gut als Probe.',
    skills: ['ns.binary-add'],
    form: 'Zwei Dualzahlen untereinander, von rechts nach links',
    inputs: [
      { key: 'a', label: 'erste Dualzahl', example: '1011', text: true },
      { key: 'b', label: 'zweite Dualzahl', example: '110', text: true },
    ],
    problem: (v) => ([v.a, v.b].some((x) => !/^[01]{1,10}$/.test(bits(x))) ? 'Dualzahlen bestehen nur aus 0 und 1, hier mit höchstens 10 Stellen.' : undefined),
    next(v, done) {
      const [a, b] = [bits(v.a), bits(v.b)];
      const n = Math.max(a.length, b.length);
      const steps: SchemeStep[] = [];
      let carry = 0;
      for (const i of range(n)) {
        const [x, y] = [Number(a.at(-1 - i) ?? 0), Number(b.at(-1 - i) ?? 0)];
        const sum = x + y + carry;
        steps.push({ ask: `${i === 0 ? 'Ganz rechts' : `${i + 1}. Spalte von rechts`}: ${x} + ${y}${carry ? ' + Übertrag 1' : ''}, dual geschrieben`, want: sum.toString(2), ...(i === 0 ? { tip: 'Zwei ist dual 10, drei ist 11. Die rechte Ziffer hinschreiben, die linke wandert in die nächste Spalte.' } : {}) });
        carry = sum >> 1;
      }
      steps.push({ ask: 'Lies die ganze Summe ab, ein letzter Übertrag kommt nach vorn', want: (parseInt(a, 2) + parseInt(b, 2)).toString(2) });
      return line(steps, done.length);
    },
    result(v) {
      const [x, y] = [parseInt(bits(v.a), 2), parseInt(bits(v.b), 2)];
      return `\\(${(x + y).toString(2)}_{2}\\), Probe im Dezimalsystem: ${x} + ${y} = ${x + y}`;
    },
  },
  {
    id: 'invert',
    title: 'Kippen und eins dazu',
    icon: '🔁',
    district: 'ns',
    price: 1000,
    works: 'dem Zweierkomplement mit 8 Bit, in beide Richtungen',
    drawback: 'drei Schritte, wo einer reicht',
    faster: 'Schreib von rechts alles bis einschließlich der ersten 1 ab und kippe nur den Rest links davon.',
    skills: ['ns.twos-complement'],
    form: 'Eine Zahl von −128 bis 127 oder ein Muster aus 8 Bits',
    inputs: [{ key: 'z', label: 'Zahl oder 8-Bit-Muster', example: '-17', text: true }],
    problem(v) {
      const z = bits(v.z).replace(/[−–]/g, '-');
      if (/^[01]{8}$/.test(z)) return undefined;
      return /^-?\d{1,3}$/.test(z) && Number(z) >= -128 && Number(z) <= 127 ? undefined : 'Trag eine ganze Zahl von −128 bis 127 ein oder ein Muster aus genau 8 Nullen und Einsen.';
    },
    next(v, done) {
      const z = bits(v.z).replace(/[−–]/g, '-');
      const steps: SchemeStep[] = [];
      if (/^[01]{8}$/.test(z)) {
        const n = parseInt(z, 2);
        steps.push({ ask: 'Die vorderste Stelle verrät das Vorzeichen. + oder −?', want: z[0] === '1' ? '-' : '+', tip: 'Vorn eine 1 heißt negativ.' });
        if (n > 127) steps.push({ ask: `Alle Bits kippen: ${z} wird zu`, want: flip(z), tip: 'Aus 0 wird 1, aus 1 wird 0.' }, { ask: 'Eins dazuzählen', want: byte(256 - n) }, { ask: `${byte(256 - n)} im Dezimalsystem`, want: 256 - n }, { ask: 'Mit Vorzeichen', want: n - 256 });
        else steps.push({ ask: `${z} im Dezimalsystem`, want: n });
      } else {
        const n = Number(z);
        const abs = byte(Math.abs(n));
        steps.push({ ask: `${Math.abs(n)} dual, mit Nullen auf 8 Stellen aufgefüllt`, want: abs });
        if (n < 0) steps.push({ ask: `Alle Bits kippen: ${abs} wird zu`, want: flip(abs), tip: 'Aus 0 wird 1, aus 1 wird 0.' }, { ask: 'Eins dazuzählen', want: byte(256 + n), tip: 'Endet das Muster auf Einsen, läuft der Übertrag weiter nach links.' });
      }
      return line(steps, done.length);
    },
    result(v) {
      const z = bits(v.z).replace(/[−–]/g, '-');
      if (/^[01]{8}$/.test(z)) return `Das Muster steht für ${par(parseInt(z, 2) - (z[0] === '1' ? 256 : 0)).replace(/[()]/g, '')}.`;
      const n = Number(z);
      return `\\(${byte(n < 0 ? 256 + n : n)}_{2}\\)`;
    },
  },
];
