/** Schemata zu komplexen Zahlen und Schwingungen: malnehmen, teilen, Zeiger messen, drehen, Wurzeln, pq mit i, Wechselstrom, Dämpfung, Resonanz, Eigenwerte. */
import { N, line, par, show, signed, sup, whole, type Raw, type Scheme } from './scheme-kit';

const list = <K extends string>(v: Raw, ...keys: K[]): Record<K, number> => Object.fromEntries(keys.map((k) => [k, N(v, k)])) as Record<K, number>;
/** a + b·i als Text. */
const cart = (a: number, b: number): string => (b === 0 ? show(a) : `${a === 0 ? (b < 0 ? '−' : '') : `${show(a)} ${b < 0 ? '−' : '+'} `}${Math.abs(b) === 1 ? '' : show(Math.abs(b))}i`);
const rad = (d: number): number => (d * Math.PI) / 180;
const turn = (d: number): number => ((d % 360) + 360) % 360;
const angle = (a: number, b: number): number => turn((Math.atan2(b, a) * 180) / Math.PI);
const YES = ['ja', 'nein'] as const;
const SIDES = ['nach rechts', 'nach links', 'genau senkrecht'] as const;

const times = (v: Raw) => { const { a, b, c, d } = list(v, 'a', 'b', 'c', 'd'); return { a, b, c, d, re: a * c - b * d, im: a * d + b * c }; };
const parts = (v: Raw) => { const { a, b, c, d } = list(v, 'a', 'b', 'c', 'd'); const n = c * c + d * d; return { a, b, c, d, n, re: a * c + b * d, im: b * c - a * d }; };
const pointer = (v: Raw) => { const { a, b } = list(v, 'a', 'b'); return { a, b, r: Math.hypot(a, b), w: angle(a, b) }; };
const power = (v: Raw) => { const { r, w, n } = list(v, 'r', 'w', 'n'); return { r, w, n, len: r ** n, all: w * n, end: turn(w * n) }; };
const cake = (v: Raw) => { const { n, r, w } = list(v, 'n', 'r', 'w'); return { n, r, w, len: r ** (1 / n), first: w / n, step: 360 / n }; };
const pq = (v: Raw) => { const { p, q } = list(v, 'p', 'q'); const h = -p / 2; const D = h * h - q; return { p, q, h, D, w: Math.sqrt(Math.abs(D)) }; };
const wire = (v: Raw) => { const { R, L, C, U } = list(v, 'R', 'L', 'C', 'U'); const X = L - C; const Z = Math.hypot(R, X); return { R, L, C, U, X, Z, I: U / Z }; };
const door = (v: Raw) => { const { m, d, c } = list(v, 'm', 'd', 'c'); const [p, q] = [d / m, c / m]; return { m, d, c, p, q, D: (p * p) / 4 - q }; };
const push = (v: Raw) => { const { q, s, w } = list(v, 'q', 's', 'w'); return { q, s, w, own: Math.sqrt(q), gap: q - w * w }; };
const matrix = (v: Raw) => { const { a, b, c, d } = list(v, 'a', 'b', 'c', 'd'); const [t, det] = [a + d, a * d - b * c]; return { a, b, c, d, t, det, D: (t * t) / 4 - det }; };
const KINDS = ['schwingt und wird schwächer', 'Grenzfall', 'kriecht zurück', 'schwingt ewig'] as const;
const kindOf = (p: number, D: number): (typeof KINDS)[number] => (p === 0 ? KINDS[3] : Math.abs(D) < 1e-9 ? KINDS[1] : D < 0 ? KINDS[0] : KINDS[2]);

export const COMPLEX: readonly Scheme[] = [
  {
    id: 'four-little-products', title: 'Vier kleine Produkte', icon: '🔲', district: 'cx', price: 0,
    works: 'jedem Produkt zweier Zahlen mit i',
    drawback: 'bei hohen Hochzahlen ist die Polarform viel kürzer',
    faster: 'Steht zweimal dieselbe Zahl mit gedrehtem Vorzeichen da, ist es einfach a² + b².',
    skills: ['cx.arith'], form: '\\((a+bi)(c+di)\\)',
    inputs: [{ key: 'a', label: '\\(a\\)', example: '2' }, { key: 'b', label: '\\(b\\) (vor i)', example: '3' }, { key: 'c', label: '\\(c\\)', example: '1' }, { key: 'd', label: '\\(d\\) (vor i)', example: '-1' }],
    next(v, done) { const { a, b, c, d, re, im } = times(v); return line([
      { ask: `Ohne i mal ohne i: ${par(a)} · ${par(c)}`, want: a * c },
      { ask: `Mit i mal mit i: ${par(b)} · ${par(d)} · i². Welche Zahl wird daraus?`, want: -b * d, tip: 'i² ist −1, das Vorzeichen dreht sich.' },
      { ask: `Beides zusammen ist der Realteil: ${show(a * c)} ${signed(-b * d)}`, want: re },
      { ask: `Über Kreuz: ${par(a)} · ${par(d)} + ${par(b)} · ${par(c)}. Das steht vor dem i.`, want: im },
    ], done.length); },
    result: (v) => `Das Ergebnis ist ${cart(times(v).re, times(v).im)}`,
    useOf(v) { const { a, b, c, d, re, im } = times(v); return `Probe mit den Längen: ${show(a * a + b * b)} · ${show(c * c + d * d)} muss dasselbe sein wie ${par(re)}² + ${par(im)}², also ${show(re * re + im * im)}. Das geht auch auf dem fx-87DE X, der mit i nicht rechnet.`; },
  },
  {
    id: 'mirror-divide', title: 'Mit dem Spiegelbild teilen', icon: '🪞', district: 'cx', price: 900,
    works: 'jeder Division durch eine Zahl mit i',
    drawback: 'sind Länge und Winkel schon bekannt, geht es dort schneller: teilen und abziehen',
    faster: 'Steht im Nenner nur ein Vielfaches von i, genügt es, oben und unten mit i zu erweitern.',
    skills: ['cx.divide', 'cx.phasor'], form: '\\(\\frac{a+bi}{c+di}\\)',
    inputs: [{ key: 'a', label: '\\(a\\) (oben)', example: '4' }, { key: 'b', label: '\\(b\\) (oben, vor i)', example: '2' }, { key: 'c', label: '\\(c\\) (unten)', example: '1' }, { key: 'd', label: '\\(d\\) (unten, vor i)', example: '1' }],
    problem: (v) => (parts(v).n === 0 ? 'Durch 0 kannst du nicht teilen.' : undefined),
    next(v, done) { const { a, b, c, d, n, re, im } = parts(v); return line([
      { ask: `Spiegelbild des Nenners ${cart(c, d)}: Welche Zahl steht dort vor dem i?`, want: -d, tip: 'Nur das Vorzeichen vor dem i dreht sich.' },
      { ask: `Neuer Nenner: ${par(c)}² + ${par(d)}²`, want: n },
      { ask: `Oben ohne i: ${par(a)} · ${par(c)} + ${par(b)} · ${par(d)}`, want: re, tip: 'Aus b · i mal −d · i wird + b · d.' },
      { ask: `Oben vor dem i: ${par(b)} · ${par(c)} − ${par(a)} · ${par(d)}`, want: im },
      { ask: `Realteil: ${show(re)} : ${show(n)}`, want: re / n },
      { ask: `Zahl vor dem i: ${show(im)} : ${show(n)}`, want: im / n },
    ], done.length); },
    result: (v) => { const { re, im, n } = parts(v); return `Das Ergebnis ist ${cart(re / n, im / n)}`; },
    useOf(v) { const { a, b, c, d } = parts(v); return `Probe: Dein Ergebnis mal ${cart(c, d)} muss wieder ${cart(a, b)} ergeben. In der Wechselstromtechnik ist das der Strom, wenn oben die Spannung und unten der Widerstand steht.`; },
  },
  {
    id: 'measure-the-pointer', title: 'Den Zeiger ausmessen', icon: '📏', district: 'cx', price: 900,
    works: 'Länge und Winkel jeder Zahl a + b · i',
    drawback: 'krumme Winkel brauchen den Taschenrechner mit tan⁻¹',
    faster: 'Liegt der Zeiger auf einer Achse oder sind beide Teile gleich groß, siehst du den Winkel sofort.',
    skills: ['cx.plane', 'cx.polar', 'cx.polar-power'], form: '\\(a+bi\\)',
    inputs: [{ key: 'a', label: '\\(a\\) (nach rechts)', example: '-3' }, { key: 'b', label: '\\(b\\) (nach oben)', example: '3' }],
    problem: (v) => (pointer(v).r === 0 ? 'Die 0 hat keine Richtung, also auch keinen Winkel.' : undefined),
    next(v, done) { const { a, b, r, w } = pointer(v); const raw = a === 0 ? 0 : (Math.atan(b / a) * 180) / Math.PI; return line([
      { ask: `Beide Teile quadrieren und zusammenzählen: ${par(a)}² + ${par(b)}²`, want: a * a + b * b },
      { ask: `Länge: √${show(a * a + b * b)}`, want: r },
      { ask: 'Wohin zeigt der Zeiger?', want: a > 0 ? SIDES[0] : a < 0 ? SIDES[1] : SIDES[2], options: SIDES, tip: 'Das sagt das Vorzeichen von a.' },
      ...(a === 0 ? [{ ask: 'Winkel in Grad, von 0 bis unter 360', want: w }] : [
        { ask: `Was zeigt der Rechner bei tan⁻¹(${show(b)} : ${par(a)}) in Grad?`, want: raw, tol: 0.06 },
        { ask: a < 0 ? 'Der Zeiger zeigt nach links: 180 dazu' : raw < 0 ? 'Unter 0 Grad? Dann 360 dazu' : 'Der Zeiger zeigt nach rechts oben: Der Winkel bleibt', want: w, tol: 0.06 },
      ]),
    ], done.length); },
    result: (v) => { const { r, w } = pointer(v); return `Länge ${show(Math.round(r * 1e3) / 1e3)}, Winkel ${show(Math.round(w * 10) / 10)}°`; },
    useOf(v) { const { r, w } = pointer(v); return `Damit kannst du drehen und hochnehmen: Quadriert ist der Zeiger ${show(Math.round(r * r * 1e3) / 1e3)} lang und steht bei ${show(Math.round(turn(2 * w) * 10) / 10)}°.`; },
  },
  {
    id: 'right-and-up', title: 'Nach rechts und nach oben', icon: '↗️', district: 'cx', price: 800,
    works: 'dem Weg von Länge und Winkel zurück zu a + b · i',
    drawback: 'der Rechner muss auf Grad stehen, wenn du Grad eintippst',
    faster: 'Bei 0°, 90°, 180° und 270° liegt der Zeiger auf einer Achse, da brauchst du nichts zu rechnen.',
    skills: ['cx.polar', 'cx.roots', 'cx.phasor'], form: '\\(r\\cdot e^{i\\varphi}\\) mit \\(\\varphi\\) in Grad',
    inputs: [{ key: 'r', label: 'Länge \\(r\\)', example: '2' }, { key: 'w', label: 'Winkel in Grad', example: '60' }],
    problem: (v) => (N(v, 'r') <= 0 ? 'Eine Länge ist größer als 0.' : undefined),
    next(v, done) { const { r, w } = list(v, 'r', 'w'); return line([
      { ask: `Nach rechts geht der Kosinus: cos ${show(w)}°`, want: Math.cos(rad(w)), tol: 0.006 },
      { ask: `Realteil: ${show(r)} · cos ${show(w)}°`, want: Math.round(r * Math.cos(rad(w)) * 1e9) / 1e9 },
      { ask: `Nach oben geht der Sinus: sin ${show(w)}°`, want: Math.sin(rad(w)), tol: 0.006 },
      { ask: `Zahl vor dem i: ${show(r)} · sin ${show(w)}°`, want: Math.round(r * Math.sin(rad(w)) * 1e9) / 1e9 },
    ].map((s) => ({ ...s, want: Math.abs(s.want) < 1e-9 ? 0 : Math.abs(s.want - Math.round(s.want)) < 1e-9 ? Math.round(s.want) : s.want })), done.length); },
    result(v) { const { r, w } = list(v, 'r', 'w'); return `Das ist ${cart(Math.round(r * Math.cos(rad(w)) * 1e4) / 1e4, Math.round(r * Math.sin(rad(w)) * 1e4) / 1e4)}`; },
    useOf(v) { const { w } = list(v, 'w'); return `Jetzt kannst du mit anderen Zahlen zusammenzählen oder abziehen. Kontrolle: Bei ${show(turn(w))}° muss der Zeiger ${turn(w) < 180 ? 'nach oben' : 'nach unten'} zeigen, wenn er nicht waagerecht liegt.`; },
  },
  {
    id: 'turn-and-stretch', title: 'Drehen und strecken', icon: '🌀', district: 'cx', price: 1100,
    works: 'hohen Potenzen in Polarform',
    drawback: 'du brauchst zuerst Länge und Winkel, dafür gibt es „Den Zeiger ausmessen“',
    faster: 'Bei 1 + i merk dir: hoch 2 ist 2i, hoch 4 ist −4, hoch 8 ist 16.',
    skills: ['cx.polar-power'], form: '\\((r\\cdot e^{i\\varphi})^n\\) mit \\(\\varphi\\) in Grad',
    inputs: [{ key: 'r', label: 'Länge \\(r\\)', example: '2' }, { key: 'w', label: 'Winkel in Grad', example: '100' }, { key: 'n', label: 'Hochzahl \\(n\\)', example: '5' }],
    problem(v) { const { r, n } = power(v); return r <= 0 ? 'Eine Länge ist größer als 0.' : whole(n) && n >= 2 && n <= 20 ? undefined : 'Die Hochzahl ist hier eine ganze Zahl von 2 bis 20.'; },
    next(v, done) { const { r, w, n, len, all, end } = power(v); return line([
      { ask: `Länge hoch ${show(n)}: ${show(r)}${sup(n)}`, want: len },
      { ask: `Winkel mal ${show(n)}: ${show(n)} · ${par(w)}`, want: all, tip: 'Mehrmals hintereinander drehen heißt mehrmals zusammenzählen.' },
      { ask: 'Volle Drehungen weglassen: Welcher Winkel von 0 bis unter 360 Grad bleibt?', want: end, tip: 'So oft 360 abziehen, bis es passt.' },
    ], done.length); },
    result: (v) => `Länge ${show(power(v).len)}, Winkel ${show(power(v).end)}°`,
    useOf(v) { const { len, end } = power(v); return `Als a + b · i: rund ${cart(Math.round(len * Math.cos(rad(end)) * 100) / 100, Math.round(len * Math.sin(rad(end)) * 100) / 100)}. Genau rechnest du das mit „Nach rechts und nach oben“ aus.`; },
  },
  {
    id: 'cut-the-cake', title: 'Die Torte schneiden', icon: '🍰', district: 'cx', price: 1200,
    works: 'allen Lösungen von zⁿ = r · e^(iφ)',
    drawback: 'steht rechts a + b · i, musst du es zuerst in Länge und Winkel umrechnen',
    faster: 'Eine Lösung reicht. Die anderen bekommst du durch Weiterdrehen um 360° : n.',
    skills: ['cx.roots'], form: '\\(z^n=r\\cdot e^{i\\varphi}\\) mit \\(\\varphi\\) in Grad',
    inputs: [{ key: 'n', label: 'Hochzahl \\(n\\)', example: '3' }, { key: 'r', label: 'Länge \\(r\\) rechts', example: '8' }, { key: 'w', label: 'Winkel rechts in Grad', example: '0' }],
    problem(v) { const { n, r, w } = cake(v); return !whole(n) || n < 2 || n > 12 ? 'Die Hochzahl ist hier eine ganze Zahl von 2 bis 12.' : r <= 0 ? 'Eine Länge ist größer als 0.' : w < 0 || w >= 360 ? 'Gib den Winkel zwischen 0 und 360 Grad an. Bei einer Minuszahl rechts sind es 180.' : undefined; },
    next(v, done) { const { n, r, w, len, first, step } = cake(v); const root = Math.abs(len - Math.round(len)) < 1e-9 ? Math.round(len) : len; return line([
      { ask: 'Wie viele Lösungen gibt es?', want: n, tip: 'So viele, wie die Hochzahl angibt.' },
      { ask: `Länge aller Lösungen: ${n === 2 ? '' : `${show(n)}. `}Wurzel aus ${show(r)}`, want: root },
      { ask: `Erster Winkel: ${show(w)} : ${show(n)}`, want: first },
      { ask: `Abstand zum nächsten: 360 : ${show(n)}`, want: step },
      { ask: `Zweiter Winkel: ${show(first)} + ${show(step)}`, want: first + step },
    ], done.length); },
    result: (v) => { const { n, len, first, step } = cake(v); return `Länge ${show(len)}, Winkel ${Array.from({ length: n }, (_, k) => `${show(Math.round((first + k * step) * 100) / 100)}°`).join(', ')}`; },
    useOf: (v) => `Zeichne alle ${show(cake(v).n)} Zeiger auf einen Kreis: Sie müssen ihn in gleiche Stücke teilen. Zusammengezählt ergeben sie immer 0. So verteilt man auch Schraubenlöcher auf einem Flansch.`,
  },
  {
    id: 'pq-with-i', title: 'pq-Formel ohne Sackgasse', icon: '🗝️', district: 'cx', price: 1000,
    works: 'jeder Gleichung z² + p · z + q = 0, auch bei Minus unter der Wurzel, und bei λ² + p · λ + q = 0',
    drawback: 'vor z² darf keine Zahl stehen, sonst erst teilen',
    faster: 'Probe mit Vieta: Zweimal der Realteil ist −p, und a² + b² ist q.',
    skills: ['cx.quadratic', 'cx.second-order'], form: '\\(z^2+p\\cdot z+q=0\\)',
    inputs: [{ key: 'p', label: '\\(p\\)', example: '4' }, { key: 'q', label: '\\(q\\)', example: '13' }],
    next(v, done) { const { p, h, q, D, w } = pq(v); return line([
      { ask: `Vor der Wurzel: −${par(p)} : 2`, want: h === 0 ? 0 : h },
      { ask: `Unter der Wurzel: ${par(h === 0 ? 0 : h)}² − ${par(q)}`, want: D },
      { ask: 'Kommt ein i dazu?', want: D < 0 ? 'ja' : 'nein', options: YES, tip: 'Nur, wenn unter der Wurzel ein Minus steht.' },
      { ask: `Wurzel aus ${show(Math.abs(D))}`, want: w },
    ], done.length); },
    result(v) { const { h, D, w } = pq(v); return D < 0 ? `Lösungen: ${cart(h, w)} und ${cart(h, -w)}` : D === 0 ? `Nur eine Lösung: ${show(h)}` : `Lösungen: ${show(h + w)} und ${show(h - w)}`; },
    useOf(v) { const { h, D, w } = pq(v); return D < 0 ? `Gehört die Gleichung zu y″ + p · y′ + q · y = 0, dann schwingt es mit Tempo ${show(w)}${h < 0 ? ` und klingt mit e^(${show(h)}x) ab` : h > 0 ? ` und wächst mit e^(${show(h)}x)` : ', ohne schwächer zu werden'}.` : D === 0 ? `Bei y″ + p · y′ + q · y = 0 ist das der Grenzfall: (C₁ + C₂x) · e^(${show(h)}x).` : 'Zwei gewöhnliche Lösungen: Bei einer Differenzialgleichung gehört zu jeder eine e-Funktion, und es schwingt nichts.'; },
  },
  {
    id: 'wire-and-coil', title: 'Widerstand, Spule, Kondensator', icon: '🔌', district: 'cx', price: 1100,
    works: 'der Reihenschaltung an Wechselspannung',
    drawback: 'liegen Bauteile nebeneinander, zählst du die Kehrwerte zusammen',
    faster: 'Kennst du das Dreieck 3, 4, 5? Dann siehst du auch 6, 8, 10 und 30, 40, 50 sofort.',
    skills: ['cx.phasor'], form: 'Widerstand, Spule, Kondensator in Ohm und die Spannung',
    inputs: [{ key: 'R', label: 'Widerstand in Ω', example: '3', letters: true }, { key: 'L', label: 'Spule in Ω', example: '10', letters: true, empty: '0' }, { key: 'C', label: 'Kondensator in Ω', example: '6', letters: true, empty: '0' }, { key: 'U', label: 'Spannung in V', example: '230', letters: true }],
    problem(v) { const { R, L, C, Z } = wire(v); return R < 0 || L < 0 || C < 0 ? 'Trag alle Widerstände ohne Vorzeichen ein, das Minus für den Kondensator kommt im ersten Schritt.' : Z === 0 ? 'Ohne jeden Widerstand wäre es ein Kurzschluss.' : undefined; },
    next(v, done) { const { R, L, C, U, X, Z } = wire(v); return line([
      { ask: `Spule nach oben, Kondensator nach unten: ${show(L)} − ${show(C)}`, want: X },
      { ask: `Quadrate zusammenzählen: ${show(R)}² + ${par(X)}²`, want: R * R + X * X },
      { ask: `Scheinwiderstand: √${show(R * R + X * X)}`, want: Z },
      { ask: `Strom: ${show(U)} : ${show(Z)}`, want: U / Z },
    ], done.length); },
    result: (v) => `Scheinwiderstand ${show(Math.round(wire(v).Z * 1e3) / 1e3)} Ω, Strom ${show(Math.round(wire(v).I * 1e3) / 1e3)} A`,
    useOf(v) { const { R, X, Z } = wire(v); return `cos φ ist ${show(R)} : ${show(Math.round(Z * 1e3) / 1e3)}, rund ${show(Math.round((R / Z) * 100) / 100)}: So viel vom Strom arbeitet wirklich. ${X > 0 ? 'Der Strom kommt später als die Spannung, die Spule überwiegt.' : X < 0 ? 'Der Strom kommt früher als die Spannung, der Kondensator überwiegt.' : 'Spule und Kondensator heben sich genau auf, das ist Resonanz.'}`; },
  },
  {
    id: 'swing-or-creep', title: 'Schwingt es oder kriecht es?', icon: '🚪', district: 'cx', price: 1200,
    works: 'jeder Gleichung m · y″ + d · y′ + c · y = 0',
    drawback: 'sagt noch nichts über den Start, dafür brauchst du zwei Startwerte',
    faster: 'Vergleich d² mit 4 · m · c. Kleiner heißt schwingen, größer heißt kriechen.',
    skills: ['cx.vibration', 'cx.second-order'], form: '\\(m\\cdot y\'\'+d\\cdot y\'+c\\cdot y=0\\)',
    inputs: [{ key: 'm', label: '\\(m\\) (vor y″)', example: '2' }, { key: 'd', label: '\\(d\\) (vor y′)', example: '4' }, { key: 'c', label: '\\(c\\) (vor y)', example: '52' }],
    problem(v) { const { m, d, c } = door(v); return m <= 0 || c <= 0 ? 'Masse und Feder sind größer als 0.' : d < 0 ? 'Eine Dämpfung ist nicht negativ, sonst würde es sich aufschaukeln.' : undefined; },
    next(v, done) { const { m, d, c, p, q, D } = door(v); return line([
      { ask: `Durch die Masse teilen: ${show(d)} : ${show(m)}`, want: p },
      { ask: `Auch die Feder: ${show(c)} : ${show(m)}`, want: q },
      { ask: `Dämpfung δ ist die Hälfte von ${show(p)}`, want: p / 2 },
      { ask: `Unter der Wurzel: ${show(p / 2)}² − ${show(q)}`, want: D },
      { ask: 'Was passiert?', want: kindOf(p, D), options: KINDS, tip: 'Minus heißt schwingen, 0 heißt Grenzfall, plus heißt kriechen.' },
      ...(D < 0 ? [{ ask: `Tempo ω: √${show(-D)}`, want: Math.sqrt(-D) }] : []),
    ], done.length); },
    result(v) { const { p, D } = door(v); return D < -1e-9 ? `Es ${kindOf(p, D)}: δ = ${show(p / 2)}, ω = ${show(Math.sqrt(-D))}` : Math.abs(D) < 1e-9 ? 'Grenzfall: am schnellsten zurück, ohne zu schwingen' : 'Es kriecht zurück, ohne zu schwingen'; },
    useOf(v) { const { m, c, d, D } = door(v); const best = 2 * Math.sqrt(m * c); return `${D < -1e-9 ? `Eine Schwingung dauert 2π : ω, rund ${show(Math.round(((2 * Math.PI) / Math.sqrt(-D)) * 100) / 100)}. ` : ''}Am schnellsten zur Ruhe käme es mit d = ${show(Math.round(best * 100) / 100)}${Math.abs(best - d) < 1e-9 ? ', und genau das hast du.' : `, jetzt sind es ${show(d)}.`}`; },
  },
  {
    id: 'push-in-time', title: 'Im Takt anschubsen', icon: '🎠', district: 'cx', price: 1400,
    works: 'dem Antrieb y″ + q · y = s · cos(ωx), genauso mit Sinus',
    drawback: 'steht auch y′ in der Gleichung, brauchst du Kosinus und Sinus zusammen',
    faster: 'Zahl rechts geteilt durch (q minus Antrieb im Quadrat).',
    skills: ['cx.forced'], form: '\\(y\'\'+q\\cdot y=s\\cdot\\cos(\\omega x)\\)',
    inputs: [{ key: 'q', label: '\\(q\\) (vor y)', example: '4' }, { key: 's', label: '\\(s\\) (rechts)', example: '3' }, { key: 'w', label: '\\(\\omega\\) (Tempo des Antriebs)', example: '1' }],
    problem(v) { const { q, s, w } = push(v); return q <= 0 || w <= 0 ? 'q und ω sind größer als 0, sonst schwingt nichts.' : s === 0 ? 'Ohne Antrieb bleibt nur die freie Schwingung.' : undefined; },
    next(v, done) { const { q, s, w, own, gap } = push(v); const hit = Math.abs(gap) < 1e-9; return line([
      { ask: `Eigentempo: √${show(q)}`, want: own },
      { ask: `Trifft der Antrieb mit ${show(w)} genau das Eigentempo?`, want: hit ? 'ja' : 'nein', options: YES },
      ...(hit ? [
        { ask: `Resonanz, Ansatz A · x · sin(${show(w)}x): Übrig bleibt 2 · ω · A. Wie viel ist 2 · ${show(w)}?`, want: 2 * w },
        { ask: `A = ${show(s)} : ${show(2 * w)}`, want: s / (2 * w) },
      ] : [
        { ask: `Zweimal ableiten bringt −ω². Wie viel ist ${show(w)}²?`, want: w * w },
        { ask: `Vor dem A steht ${show(q)} − ${show(w * w)}`, want: gap },
        { ask: `A = ${show(s)} : ${par(gap)}`, want: s / gap },
      ]),
    ], done.length); },
    result(v) { const { s, w, gap } = push(v); return Math.abs(gap) < 1e-9 ? `y_p = ${show(s / (2 * w))} · x · sin(${show(w)}x), der Ausschlag wächst` : `y_p = ${show(s / gap)} · cos(${show(w)}x)`; },
    useOf(v) { const { q, s, own, gap } = push(v); return Math.abs(gap) < 1e-9 ? 'Das ist der gefährliche Fall. Ändere Masse oder Feder, damit das Eigentempo woanders liegt, oder bau einen Dämpfer ein. Bei Sinus rechts steht im Ansatz der Kosinus, und A bekommt ein Minus.' : `Dazu kommt die freie Schwingung C₁cos(${show(own)}x) + C₂sin(${show(own)}x). Würdest du ganz langsam drücken, wäre der Ausschlag ${show(s / q)}. ${Math.abs(s / gap) > Math.abs(s / q) ? 'Der Antrieb verstärkt ihn also.' : 'Der Antrieb ist so schnell, dass weniger ankommt.'}`; },
  },
  {
    id: 'sum-and-product-lambda', title: 'Eigenwerte aus Summe und Produkt', icon: '🛢️', district: 'cx', price: 1300,
    works: 'jedem System aus zwei Gleichungen mit festen Zahlen',
    drawback: 'bei drei Größen brauchst du die ganze Determinante',
    faster: 'Such zwei Zahlen mit dieser Summe und diesem Produkt, dann sparst du dir die Wurzel.',
    skills: ['cx.system'], form: '\\(x\'=a\\cdot x+b\\cdot y\\) und \\(y\'=c\\cdot x+d\\cdot y\\)',
    inputs: [{ key: 'a', label: '\\(a\\)', example: '-3' }, { key: 'b', label: '\\(b\\)', example: '1' }, { key: 'c', label: '\\(c\\)', example: '1' }, { key: 'd', label: '\\(d\\)', example: '-3' }],
    next(v, done) { const { a, b, c, d, t, det, D } = matrix(v); const w = Math.sqrt(Math.abs(D)); return line([
      { ask: `Summe der Eigenwerte ist die Diagonale: ${par(a)} + ${par(d)}`, want: t },
      { ask: `Produkt ist die Determinante: ${par(a)} · ${par(d)} − ${par(b)} · ${par(c)}`, want: det },
      { ask: `Unter der Wurzel: ${par(t / 2)}² − ${par(det)}`, want: D },
      ...(D < 0 ? [{ ask: `Es schwingt. Zahl vor dem i: √${show(-D)}`, want: w }] : [{ ask: `Größerer Eigenwert: ${show(t / 2)} + √${show(D)}`, want: t / 2 + w }, { ask: `Kleinerer Eigenwert: ${show(t / 2)} − √${show(D)}`, want: t / 2 - w }]),
    ], done.length); },
    result(v) { const { t, D } = matrix(v); const w = Math.sqrt(Math.abs(D)); return D < 0 ? `Eigenwerte ${cart(t / 2, w)} und ${cart(t / 2, -w)}` : `Eigenwerte ${show(t / 2 + w)} und ${show(t / 2 - w)}`; },
    useOf(v) { const { t, D } = matrix(v); const top = D < 0 ? t / 2 : t / 2 + Math.sqrt(D); return `${top < -1e-9 ? 'Alle Realteile sind negativ: Es klingt ab, das System ist stabil.' : top > 1e-9 ? 'Ein Realteil ist positiv: Auf Dauer wächst es immer weiter.' : 'Der größte Realteil ist 0: Etwas bleibt für immer erhalten.'} ${D < 0 ? 'Dabei schwingt es.' : 'Am längsten dauert der Teil mit dem größeren Eigenwert.'}`; },
  },
];
