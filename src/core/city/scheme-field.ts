/** Schemata zum Lernfeld Grundrechnen: für jeden Skill, der noch keine Hilfe hatte, eine. Alle sind geschenkt. */
import { N, line, par, show, whole, type Raw, type Scheme, type SchemeStep } from './scheme-kit';

const PLUS = '+';
const MINUS = '−';
const TIMES = '·';
const OVER = ':';
const MORE = 'größer';
const LESS = 'kleiner';
const SAME = 'Die Reste sind gleich';
const OTHER = 'Die Reste sind verschieden';
const r6 = (x: number): number => Number(x.toFixed(6));
/** Stellen hinter dem Komma. */
const places = (x: number): number => (String(r6(Math.abs(x))).split('.')[1] ?? '').length;
const big = (x: number): string => show(x);
const digits = (n: number): number[] => [...String(Math.abs(n))].map(Number);
const crossSum = (n: number): number => digits(n).reduce((a, b) => a + b, 0);

const signs = (v: Raw) => {
  const [a, b] = [N(v, 'a'), N(v, 'b')];
  const o = v.o!;
  const strich = o === PLUS || o === MINUS;
  const c = o === MINUS ? -b : b;
  const y = strich ? a + c : o === TIMES ? a * b : a / b;
  return { a, b, o, strich, c, y: r6(y) };
};

const shift = (v: Raw) => {
  const [a, b] = [N(v, 'a'), N(v, 'b')];
  const times = v.o === TIMES;
  const [p, q] = [places(a), places(b)];
  return { a, b, times, p, q, x: r6(a * 10 ** (times ? p : q)), w: r6(b * 10 ** q), y: r6(times ? a * b : a / b) };
};

const PLACE: readonly (readonly [string, number])[] = [['Zehntausender', -4], ['Tausender', -3], ['Hunderter', -2], ['Zehner', -1], ['Ganze', 0], ['eine Stelle hinter dem Komma', 1], ['zwei Stellen hinter dem Komma', 2], ['drei Stellen hinter dem Komma', 3]];
const round = (v: Raw) => {
  const x = N(v, 'x');
  const k = PLACE.find(([n]) => n === v.k)?.[1] ?? 0;
  const unit = 10 ** -k;
  const base = Math.floor(Math.abs(x) / unit + 1e-9);
  const next = Math.floor((Math.abs(x) / unit - base) * 10 + 1e-6);
  const s = x < 0 ? -1 : 1;
  return { x, unit, next, low: r6(s * base * unit), high: r6(s * (base + 1) * unit), y: r6(s * (base + (next >= 5 ? 1 : 0)) * unit) };
};

const split = (v: Raw) => {
  const [a, b] = [N(v, 'a'), N(v, 'b')];
  const zeros = (n: number): number => /0*$/.exec(String(n))![0].length;
  const [za, zb] = [zeros(a), zeros(b)];
  const [x, y] = [a / 10 ** za, b / 10 ** zb];
  // die kürzere Zahl wird zerlegt
  const [keep, cut] = String(x).length >= String(y).length ? [x, y] : [y, x];
  const unit = 10 ** (String(cut).length - 1);
  const nearUp = Math.ceil(cut / unit) * unit;
  const up = cut > 10 && nearUp - cut <= unit * 0.2 && nearUp !== cut;
  const round = up ? nearUp : Math.floor(cut / unit) * unit;
  return { a, b, n: za + zb, keep, cut, round, rest: Math.abs(cut - round), up };
};

const castOut = (v: Raw) => {
  const [a, b, c] = [N(v, 'a'), N(v, 'b'), N(v, 'c')];
  const times = v.o === TIMES;
  const [x, y, w] = [a % 9, b % 9, c % 9];
  const left = times ? x * y : x + y;
  return { a, b, c, times, x, y, w, left, L: left % 9, ok: left % 9 === w };
};

const plausible = (v: Raw) => {
  const [a, b, c] = [N(v, 'a'), N(v, 'b'), N(v, 'c')];
  const times = v.o === TIMES;
  const lead = (x: number): number => {
    const e = 10 ** Math.floor(Math.log10(x));
    return r6(Math.round(x / e) * e);
  };
  const y = times ? a * b : a / b;
  const rough = times ? lead(a) * lead(b) : lead(a) / lead(b);
  const ratio = c / rough;
  return { a, b, c, times, y, ra: lead(a), rb: lead(b), rough: r6(rough), ratio, grows: times === b > 1, ok: ratio > 0.4 && ratio < 2.5 };
};

const UNIT_LIST = ['m', 'm²', 'm³', 's', 's²', 'kg', 'm/s', 'm/s²', 'm³/s', 'kg/m³', 'N', 'Pa', 'J', 'W', 'ohne Einheit'] as const;
/** Hochzahlen von kg, m, s. */
const UNIT_DIM: Readonly<Record<string, readonly [number, number, number]>> = {
  m: [0, 1, 0], 'm²': [0, 2, 0], 'm³': [0, 3, 0], s: [0, 0, 1], 's²': [0, 0, 2], kg: [1, 0, 0], 'm/s': [0, 1, -1], 'm/s²': [0, 1, -2], 'm³/s': [0, 3, -1], 'kg/m³': [1, -3, 0],
  N: [1, 1, -2], Pa: [1, -1, -2], J: [1, 2, -2], W: [1, 2, -3], 'ohne Einheit': [0, 0, 0],
};
const unitCheck = (v: Raw) => {
  const D = (k: string) => UNIT_DIM[v[k] ?? ''] ?? UNIT_DIM['ohne Einheit']!;
  const [A, B, C, W] = [D('a'), D('b'), D('c'), D('w')];
  const sum = [0, 1, 2].map((i) => A[i]! + B[i]! - C[i]!) as [number, number, number];
  return { A, B, C, W, sum, ok: sum.every((x, i) => x === W[i]) };
};

export const FIELD: readonly Scheme[] = [
  {
    id: 'sign-turn',
    title: 'Vorzeichen-Dreher',
    icon: '🧲',
    district: 'gr',
    price: 0,
    works: 'zwei Zahlen mit Plus, Minus, Mal oder Geteilt, auch wenn eine davon negativ ist',
    drawback: 'immer nur zwei Zahlen auf einmal',
    faster: 'Zwei Zeichen hintereinander: gleiche geben Plus, verschiedene geben Minus. Das gilt auch bei Mal und Geteilt.',
    skills: ['gr.signed'],
    form: 'Eine Zahl, ein Rechenzeichen, noch eine Zahl',
    inputs: [
      { key: 'a', label: 'erste Zahl', example: '-478' },
      { key: 'o', label: 'Rechenzeichen', example: MINUS, options: [PLUS, MINUS, TIMES, OVER] },
      { key: 'b', label: 'zweite Zahl', example: '-256' },
    ],
    problem: (v) => (v.o === OVER && N(v, 'b') === 0 ? 'Durch 0 kann man nicht teilen.' : N(v, 'a') === 0 || N(v, 'b') === 0 ? 'Mit einer 0 gibt es hier nichts zu drehen.' : undefined),
    next(v, done) {
      const { a, b, o, strich, c, y } = signs(v);
      const [A, B] = [Math.abs(a), Math.abs(b)];
      if (!strich)
        return line(
          [
            { ask: `Die erste Zahl ist ${a < 0 ? 'negativ' : 'positiv'}, die zweite ${b < 0 ? 'negativ' : 'positiv'}. Was gibt das zusammen?`, want: a < 0 === b < 0 ? 'Plus' : 'Minus', options: ['Plus', 'Minus'], tip: 'Gleiche Zeichen geben Plus, verschiedene Minus.' },
            { ask: `Jetzt ohne Vorzeichen: ${big(A)} ${o} ${big(B)}`, want: r6(o === TIMES ? A * B : A / B), tip: 'Nullen kannst du erst weglassen und am Ende wieder anhängen.' },
            { ask: 'Vorzeichen davor: Ergebnis', want: y },
          ],
          done.length,
        );
      const same = a < 0 === c < 0;
      const steps: SchemeStep[] = [];
      if (b < 0 || o === MINUS) steps.push({ ask: `Da steht ${o} ${par(b)}. Was machst du mit ${show(Math.abs(b))}?`, want: c > 0 ? 'dazuzählen' : 'abziehen', options: ['dazuzählen', 'abziehen'], tip: 'Gleiche Zeichen hintereinander geben Plus, verschiedene Minus.' });
      steps.push(
        same
          ? { ask: `Beide gehen in dieselbe Richtung. Zähl die Beträge zusammen: ${big(A)} + ${big(B)}`, want: r6(A + B), tip: 'Von rechts nach links. Über 9 wandert eine 1 zur nächsten Stelle.' }
          : { ask: `Sie gehen in verschiedene Richtungen. Zieh den kleineren Betrag vom größeren ab: ${big(Math.max(A, B))} − ${big(Math.min(A, B))}`, want: r6(Math.abs(A - B)) },
        { ask: `Welche Richtung gewinnt? Schreib das Ergebnis mit Vorzeichen`, want: y, tip: same ? (a < 0 ? 'Beide sind negativ, also auch das Ergebnis.' : 'Beide sind positiv.') : `Der größere Betrag ist ${big(Math.max(A, B))}. Sein Vorzeichen bleibt.` },
      );
      return line(steps, done.length);
    },
    result: (v) => `${show(signs(v).a)} ${v.o} ${par(signs(v).b)} = ${show(signs(v).y)}`,
    useOf(v) {
      const { a, b, o, y } = signs(v);
      const back = { [PLUS]: MINUS, [MINUS]: PLUS, [TIMES]: OVER, [OVER]: TIMES }[o]!;
      return `Zur Probe rückwärts: ${show(y)} ${back} ${par(b)} muss wieder ${show(a)} ergeben. Genau diesen Schritt machst du beim Umstellen einer Gleichung.`;
    },
  },
  {
    id: 'decimal-shift',
    title: 'Kommaschieber',
    icon: '🎚️',
    district: 'gr',
    price: 0,
    works: 'Malnehmen und Teilen mit Kommazahlen',
    drawback: 'das Rechnen mit den ganzen Zahlen machst du selbst',
    faster: 'Oft reicht ein Überschlag: Die Ziffern kennst du, und der Überschlag sagt, wo das Komma sitzt.',
    skills: ['gr.decimals'],
    form: 'Zwei positive Zahlen, mit oder ohne Komma',
    inputs: [
      { key: 'a', label: 'erste Zahl', example: '3600' },
      { key: 'o', label: 'Rechenzeichen', example: OVER, options: [TIMES, OVER] },
      { key: 'b', label: 'zweite Zahl', example: '0,04' },
    ],
    problem(v) {
      const [a, b] = [N(v, 'a'), N(v, 'b')];
      if (!(a > 0) || !(b > 0)) return 'Beide Zahlen müssen größer als 0 sein. Das Vorzeichen setzt du am Ende davor.';
      if (places(a) > 5 || places(b) > 5) return 'Höchstens fünf Stellen hinter dem Komma.';
      return places(a) + places(b) ? undefined : 'Hier steht kein Komma, du kannst direkt rechnen.';
    },
    next(v, done) {
      const { a, b, times, p, q, x, w, y } = shift(v);
      return line(
        times
          ? [
              { ask: `Stellen hinter dem Komma zusammen: ${show(a)} hat ${p}, ${show(b)} hat ${q}`, want: p + q },
              { ask: `Ohne Komma malnehmen: ${show(x)} · ${show(w)}`, want: r6(x * w) },
              { ask: `Jetzt ${p + q} ${p + q === 1 ? 'Stelle' : 'Stellen'} hinter dem Komma abzählen`, want: y, tip: 'Reichen die Ziffern nicht, schreibst du vorne Nullen dazu.' },
            ]
          : [
              { ask: `Um wie viele Stellen musst du das Komma schieben, bis ${show(b)} eine ganze Zahl ist?`, want: q },
              { ask: `Schieb das Komma bei ${show(a)} genauso weit`, want: x, tip: 'Fehlende Stellen werden zu Nullen.' },
              { ask: `Jetzt teilen: ${show(x)} : ${show(w)}`, want: y },
            ],
        done.length,
      );
    },
    result: (v) => `${show(shift(v).a)} ${v.o} ${show(shift(v).b)} = ${show(shift(v).y)}`,
    useOf(v) {
      const { a, b, times, y } = shift(v);
      return `Prüf die Größe: ${times ? 'Mal' : 'Geteilt durch'} ${show(b)} macht ${y > a ? MORE : y < a ? LESS : 'nichts aus'}${y === a ? '' : `, und ${show(y)} ist ${y > a ? MORE : LESS} als ${show(a)}`}. Passt das, sitzt das Komma richtig.`;
    },
  },
  {
    id: 'round-digit',
    title: 'Rundungslupe',
    icon: '🔍',
    district: 'gr',
    price: 0,
    works: 'jeder Zahl, die du auf eine bestimmte Stelle rundest',
    drawback: 'rundet genau einmal, und das gehört ans Ende der Rechnung',
    faster: 'Du brauchst nur eine einzige Ziffer: die rechts neben der Stelle. Alles dahinter ist egal.',
    skills: ['gr.rounding'],
    form: 'Eine Zahl und die Stelle, auf die du rundest',
    inputs: [
      { key: 'x', label: 'Zahl', example: '348762' },
      { key: 'k', label: 'runden auf', example: 'Tausender', options: PLACE.map(([n]) => n) },
    ],
    problem: (v) => (Math.abs(N(v, 'x')) >= 1e9 ? 'Die Zahl ist zu groß für die Lupe.' : places(N(v, 'x')) > 6 ? 'Höchstens sechs Stellen hinter dem Komma.' : undefined),
    next(v, done) {
      const { x, next, low, high, y } = round(v);
      return line(
        [
          { ask: `Welche Ziffer steht in ${show(x)} direkt rechts neben der Stelle (${v.k})?`, want: next, tip: 'Steht dort nichts mehr, ist es eine 0.' },
          { ask: `Ist die ${next} mindestens 5?`, want: next >= 5 ? 'ja, aufrunden' : 'nein, abrunden', options: ['ja, aufrunden', 'nein, abrunden'], tip: 'Ab 5 geht es nach oben.' },
          { ask: `Zur Wahl stehen ${show(low)} und ${show(high)}. Gerundet ist es …`, want: y },
        ],
        done.length,
      );
    },
    result: (v) => `${show(round(v).x)} ≈ ${show(round(v).y)}`,
    useOf(v) {
      const { y, unit } = round(v);
      return `Der wahre Wert liegt höchstens ${show(unit / 2)} daneben, also zwischen ${show(y - unit / 2)} und ${show(y + unit / 2)}. Rechnest du weiter, nimm trotzdem die ungerundete Zahl.`;
    },
  },
  {
    id: 'times-split',
    title: 'Mal-Zerleger',
    icon: '🧩',
    district: 'gr',
    price: 0,
    works: 'jeder Malaufgabe mit ganzen Zahlen, auch mit vielen Nullen',
    drawback: 'bei zwei langen Zahlen wird der letzte Schritt groß',
    faster: 'Liegt eine Zahl knapp unter einer runden, nimm die runde und zieh den Rest ab: 29 mal 47 ist 30 mal 47 minus 47.',
    skills: ['gr.quick-times', 'gr.powers-of-ten'],
    form: 'Zwei positive ganze Zahlen',
    inputs: [
      { key: 'a', label: 'erste Zahl', example: '1200' },
      { key: 'b', label: 'zweite Zahl', example: '340' },
    ],
    problem(v) {
      const [a, b] = [N(v, 'a'), N(v, 'b')];
      if (!whole(a, b) || a < 2 || b < 2) return 'Es braucht zwei ganze Zahlen ab 2. Kommas schiebst du mit dem Kommaschieber weg.';
      return a * b >= 1e12 ? 'Das Ergebnis wird zu groß.' : undefined;
    },
    next(v, done) {
      const { a, b, n, keep, cut, round, rest, up } = split(v);
      const steps: SchemeStep[] = [{ ask: `Wie viele Nullen stehen am Ende von ${show(a)} und ${show(b)} zusammen? Die lässt du erst einmal weg.`, want: n }];
      if (rest === 0) steps.push({ ask: `${show(keep)} · ${show(cut)}`, want: keep * cut });
      else
        steps.push(
          { ask: `Zerleg ${show(cut)} in ${show(round)} ${up ? 'minus' : 'plus'} ${show(rest)}. Erst der runde Teil: ${show(keep)} · ${show(round)}`, want: keep * round },
          { ask: `Dann der Rest: ${show(keep)} · ${show(rest)}`, want: keep * rest },
          { ask: `Zusammen: ${show(keep * round)} ${up ? '−' : '+'} ${show(keep * rest)}`, want: keep * cut, tip: 'Achte auf den Übertrag: Über 9 wandert eine 1 nach links.' },
        );
      if (n) steps.push({ ask: `Jetzt die ${n} ${n === 1 ? 'Null' : 'Nullen'} wieder anhängen`, want: a * b });
      return line(steps, done.length);
    },
    result: (v) => `${show(N(v, 'a'))} · ${show(N(v, 'b'))} = ${show(N(v, 'a') * N(v, 'b'))}`,
    useOf(v) {
      const [a, b] = [N(v, 'a'), N(v, 'b')];
      return `Prüf es mit der Neunerprobe: Die Reste sind ${a % 9} und ${b % 9}, malgenommen Rest ${((a % 9) * (b % 9)) % 9}. Das Ergebnis muss denselben Rest haben, und ${show(a * b)} hat Rest ${(a * b) % 9}.`;
    },
  },
  {
    id: 'nine-check',
    title: 'Neunerwaage',
    icon: '🎱',
    district: 'gr',
    price: 0,
    works: 'jeder Mal- oder Plusaufgabe mit ganzen Zahlen, bei der das Ergebnis schon dasteht',
    drawback: 'Zahlendreher und Fehler um genau 9 rutschen durch',
    faster: 'Streich beim Zusammenzählen sofort jede 9 und jedes Paar, das 9 ergibt: 1 und 8, 2 und 7, 3 und 6, 4 und 5.',
    skills: ['gr.nines'],
    form: 'Zwei ganze Zahlen und das Ergebnis, das du prüfen willst',
    inputs: [
      { key: 'a', label: 'erste Zahl', example: '347' },
      { key: 'o', label: 'Rechenzeichen', example: TIMES, options: [TIMES, PLUS] },
      { key: 'b', label: 'zweite Zahl', example: '286' },
      { key: 'c', label: 'Ergebnis zum Prüfen', example: '99242' },
    ],
    problem: (v) => (!['a', 'b', 'c'].every((k) => whole(N(v, k)) && N(v, k) > 0 && N(v, k) < 1e13) ? 'Es braucht drei positive ganze Zahlen. Ein Komma lässt du weg.' : undefined),
    next(v, done) {
      const { a, b, c, times, x, y, w, left, L, ok } = castOut(v);
      const rest = (n: number): string => `Quersumme von ${show(n)} ist ${crossSum(n)}. Bis auf eine Ziffer weiter, eine 9 zählt als 0: Neunerrest`;
      return line(
        [
          { ask: rest(a), want: x },
          { ask: rest(b), want: y },
          { ask: `Reste ${times ? 'malnehmen' : 'zusammenzählen'}: ${x} ${times ? '·' : '+'} ${y}`, want: left },
          ...(left > 8 ? [{ ask: `Davon wieder der Neunerrest: ${left}`, want: L }] : []),
          { ask: rest(c), want: w },
          { ask: `Links Rest ${L}, Ergebnis Rest ${w}. Was heißt das?`, want: ok ? SAME : OTHER, options: [SAME, OTHER] },
        ],
        done.length,
      );
    },
    result: (v) => (castOut(v).ok ? 'Gleiche Reste: Das Ergebnis besteht die Probe.' : 'Verschiedene Reste: Das Ergebnis ist sicher falsch.'),
    useOf(v) {
      const { a, b, c, times, ok } = castOut(v);
      const y = times ? a * b : a + b;
      if (!ok) return `Such den Fehler zuerst bei Nullen und Überträgen. Richtig wäre ${show(y)}.`;
      return y === c ? 'Die Rechnung stimmt. Ein schneller Überschlag dazu schließt auch noch vergessene Nullen aus.' : `Vorsicht: Hier rutscht ein Fehler durch, richtig wäre ${show(y)}. Mach darum immer auch einen Überschlag.`;
    },
  },
  {
    id: 'plausible-gate',
    title: 'Glaubwürdigkeits-Schranke',
    icon: '🚧',
    district: 'gr',
    price: 0,
    works: 'jeder Mal- oder Geteiltaufgabe, deren Ergebnis dir komisch vorkommt',
    drawback: 'findet grobe Fehler, aber keine falsche letzte Ziffer',
    faster: 'Frag nur: größer oder kleiner? Damit fällt schon jedes zweite falsche Ergebnis auf.',
    skills: ['gr.plausible', 'gr.divisors'],
    form: 'Zwei positive Zahlen und das Ergebnis, das du prüfen willst',
    inputs: [
      { key: 'a', label: 'erste Zahl', example: '4500' },
      { key: 'o', label: 'Rechenzeichen', example: TIMES, options: [TIMES, OVER] },
      { key: 'b', label: 'zweite Zahl', example: '0,8' },
      { key: 'c', label: 'Ergebnis zum Prüfen', example: '5625' },
    ],
    problem: (v) => (!['a', 'b', 'c'].every((k) => N(v, k) > 0) ? 'Alle drei Zahlen müssen größer als 0 sein.' : N(v, 'b') === 1 ? 'Mit 1 ändert sich nichts.' : undefined),
    next(v, done) {
      const { a, b, c, times, ra, rb, rough, grows, ok } = plausible(v);
      const o = times ? '·' : ':';
      return line(
        [
          { ask: `${show(a)} ${o} ${show(b)}: Muss das Ergebnis größer oder kleiner als ${show(a)} sein?`, want: grows ? MORE : LESS, options: [MORE, LESS], tip: times ? 'Mal eine Zahl unter 1 macht kleiner.' : 'Geteilt durch eine Zahl unter 1 macht größer.' },
          { ask: `Dein Ergebnis ${show(c)} ist im Vergleich zu ${show(a)} …`, want: c > a ? MORE : c < a ? LESS : 'gleich', options: [MORE, LESS, 'gleich'] },
          { ask: `Überschlag mit runden Zahlen: ${show(ra)} ${o} ${show(rb)}`, want: rough },
          { ask: `${show(c)} gegen den Überschlag ${show(rough)}: Liegt beides in derselben Größenordnung?`, want: ok ? 'ja' : 'nein', options: ['ja', 'nein'], tip: 'Bis zum Doppelten oder bis zur Hälfte ist normal, denn du hast stark gerundet.' },
        ],
        done.length,
      );
    },
    result(v) {
      const { c, a, grows, ok } = plausible(v);
      return ok && c > a === grows ? 'Kann stimmen: Richtung und Größenordnung passen.' : 'Kann nicht stimmen. Rechne noch einmal.';
    },
    useOf(v) {
      const { c, a, grows, ok, times, y, ratio } = plausible(v);
      if (ok && c > a === grows) return 'Ob die letzten Ziffern stimmen, sagt dir bei ganzen Zahlen die Neunerprobe.';
      if (Math.abs(ratio) > 6 || ratio < 0.16) return 'Fast immer fehlt eine Null oder es ist eine zu viel. Such zuerst das Komma.';
      return `Vermutlich wurde ${times ? 'geteilt statt malgenommen' : 'malgenommen statt geteilt'}. Richtig ist rund ${show(Number(y.toPrecision(3)))}.`;
    },
  },
  {
    id: 'unit-cancel',
    title: 'Einheiten-Kürzer',
    icon: '✂️',
    district: 'gr',
    price: 0,
    works: 'jeder Formel der Bauart „Größe mal Größe durch Größe“',
    drawback: 'reine Zahlen wie ein Halb oder 2 sieht die Probe nicht',
    faster: 'Schreib die Einheiten als Bruch untereinander und streich oben und unten, was gleich ist.',
    skills: ['gr.unit-check'],
    form: 'Formel \\(\\frac{a\\cdot b}{c}\\). Was nicht vorkommt, steht auf „ohne Einheit“. Ein Quadrat wie v² trägst du als zweimal m/s ein.',
    inputs: [
      { key: 'a', label: '\\(a\\) hat die Einheit', example: 'N', options: UNIT_LIST },
      { key: 'b', label: '\\(b\\) hat die Einheit', example: 'm', options: UNIT_LIST },
      { key: 'c', label: '\\(c\\) hat die Einheit', example: 's', options: UNIT_LIST },
      { key: 'w', label: 'herauskommen soll', example: 'W', options: UNIT_LIST },
    ],
    problem: (v) => (!['a', 'b', 'c', 'w'].every((k) => UNIT_DIM[v[k] ?? '']) ? 'Wähl alle vier Einheiten aus der Liste.' : ['a', 'b', 'c'].every((k) => v[k] === 'ohne Einheit') ? 'Ohne Einheiten gibt es nichts zu kürzen.' : undefined),
    next(v, done) {
      const { A, B, C, W, sum, ok } = unitCheck(v);
      const t = (x: number) => show(x);
      const ask = (i: number, name: string): SchemeStep => ({ ask: `${name} zählen (oben plus, unter dem Bruchstrich minus): ${t(A[i]!)} ${B[i]! < 0 ? '−' : '+'} ${t(Math.abs(B[i]!))} ${-C[i]! < 0 ? '−' : '+'} ${t(Math.abs(C[i]!))}`, want: sum[i]!, tip: 'N ist kg·m/s², Pa ist kg/(m·s²), J ist kg·m²/s², W ist kg·m²/s³.' });
      return line(
        [
          ask(0, 'Kilogramm'),
          ask(1, 'Meter'),
          ask(2, 'Sekunden'),
          { ask: `${v.w} braucht ${t(W[0])}-mal kg, ${t(W[1])}-mal m und ${t(W[2])}-mal s. Passt es?`, want: ok ? 'passt' : 'passt nicht', options: ['passt', 'passt nicht'] },
        ],
        done.length,
      );
    },
    result: (v) => (unitCheck(v).ok ? `Die Einheit stimmt: Es kommt ${v.w} heraus.` : `Die Einheit stimmt nicht: ${v.w} kommt so nicht heraus.`),
    useOf(v) {
      if (unitCheck(v).ok) return 'Jetzt darfst du die Zahlen einsetzen. Falsch sein kann nur noch ein reiner Zahlenfaktor.';
      const [k, m, s] = [0, 1, 2].map((i) => unitCheck(v).W[i]! - unitCheck(v).sum[i]!) as [number, number, number];
      const miss = [k && `${show(k)}-mal kg`, m && `${show(m)}-mal m`, s && `${show(s)}-mal s`].filter(Boolean).join(', ');
      return `Es fehlt noch ${miss}. Such eine Größe mit dieser Einheit, oder prüf, ob etwas unter den Bruchstrich gehört.`;
    },
  },
];
