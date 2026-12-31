/** Schemata Laplace und Fourier: Zuhalten, Differenzialgleichung, RC-Glied, Regelkreis, Rechteck, Symmetrie, Spektrum, Impuls, DFT. */
import { N, line, par, show, whole, type Raw, type Scheme } from './scheme-kit';

const list = <K extends string>(v: Raw, ...keys: K[]): Record<K, number> => Object.fromEntries(keys.map((k) => [k, N(v, k)])) as Record<K, number>;
const fix = (x: number): number => { const r = Math.round(x * 1e9) / 1e9; return r === 0 ? 0 : r; };
const s4 = (x: number): string => show(Math.round(x * 1e4) / 1e4);
const p4 = (x: number): string => par(Math.round(x * 1e4) / 1e4);
const pm = (x: number): string => (x < 0 ? '−' : '+');
const abs4 = (x: number): string => s4(Math.abs(x));
const T4 = { tol: 0.0011 };
/** e hoch (r·t), 1 bei r = 0 */
const e = (r: number): string => (r === 0 ? '1' : `e^(${s4(r)}t)`);

const words = (v: Raw) => { const { c, b, a } = list(v, 'c', 'b', 'a'); return { c, b, a, start: fix(c + b) }; };
const cover = (v: Raw) => { const q = list(v, 'p', 'q', 'a', 'b'); return { ...q, ta: fix(-q.a * q.p + q.q), tb: fix(-q.b * q.p + q.q), A: fix((-q.a * q.p + q.q) / (q.b - q.a)), B: fix((-q.b * q.p + q.q) / (q.a - q.b)) }; };
const ode = (v: Raw) => { const { a, b, y } = list(v, 'a', 'b', 'y'); const A = fix(b / a); return { a, b, y, A, B: fix(y - A) }; };
const rc = (v: Raw) => { const { R, C, f } = list(v, 'R', 'C', 'f'); const T = fix(R * C); const w = 2 * Math.PI * f; const x = (w * T) / 1000; return { R, C, f, T, w, x, G: 1 / Math.sqrt(1 + x * x) }; };
const loop = (v: Raw) => { const { K, T } = list(v, 'K', 'T'); return { K, T, one: fix(1 + K), Kw: K / (1 + K), Tw: T / (1 + K) }; };
const square = (v: Raw) => { const { hi, lo, n } = list(v, 'hi', 'lo', 'n'); const A = fix((hi - lo) / 2); return { hi, lo, n, mean: fix((hi + lo) / 2), A, b: n % 2 ? (4 * A) / (n * Math.PI) : 0 }; };
const halves = (v: Raw) => { const { r, l } = list(v, 'r', 'l'); return { r, l, g: fix((r + l) / 2), u: fix((r - l) / 2) }; };
const one = (v: Raw) => { const { a, b } = list(v, 'a', 'b'); return { a, b, q: fix(a * a + b * b), A: Math.hypot(a, b), phi: (Math.atan2(b, a) * 180) / Math.PI }; };
const pulse = (v: Raw) => { const { A, T, f } = list(v, 'A', 'T', 'f'); const x = Math.PI * f * T; return { A, T, f, F0: fix(A * T), zero: 1 / T, x, F: x === 0 ? A * T : (A * T * Math.sin(x)) / x }; };
const four = (v: Raw) => { const q = list(v, 'x0', 'x1', 'x2', 'x3'); const [re, im] = [fix(q.x0 - q.x2), fix(q.x3 - q.x1)]; return { ...q, X0: fix(q.x0 + q.x1 + q.x2 + q.x3), re, im, X1: Math.hypot(re, im), X2: fix(q.x0 - q.x1 + q.x2 - q.x3) }; };
const bins = (v: Raw) => { const { fs, n, k } = list(v, 'fs', 'n', 'k'); return { fs, n, k, df: fix(fs / n), f: fix((k * fs) / n), top: fs / 2 }; };

export const TRANSFORMS: readonly Scheme[] = [
  {
    id: 'word-by-word', title: 'Wort für Wort übersetzen', icon: '📖', district: 'nu', price: 900,
    works: 'c + b · e^(at), also allem, was sich auf einen Endwert einpendelt',
    drawback: 'Sinus, Kosinus und Produkte stehen in anderen Zeilen der Tafel',
    faster: 'Dreh nur das Vorzeichen aus der Hochzahl um und schreib es hinter das s.',
    skills: ['nu.laplace-table'], form: '\\(f(t)=c+b\\cdot e^{at}\\)',
    inputs: [{ key: 'c', label: 'Zahl \\(c\\)', example: '3', empty: '0' }, { key: 'b', label: 'Zahl vor e, \\(b\\)', example: '2' }, { key: 'a', label: 'Hochzahl \\(a\\)', example: '-1' }],
    problem: (v) => (N(v, 'a') === 0 || N(v, 'b') === 0 ? 'Ohne e-Funktion ist es nur eine Zahl: Zahl durch s.' : undefined),
    next(v, done) { const { c, b, a, start } = words(v); return line([
      { ask: 'Zahl durch s: Was steht beim ersten Bruch oben?', want: c },
      { ask: `Zweiter Bruch, oben: die Zahl vor e hoch ${s4(a)}t`, want: b },
      { ask: `Zweiter Bruch, unten: s plus welche Zahl? 0 − ${par(a)}`, want: fix(-a), tip: 'Aus Minus in der Hochzahl wird Plus im Nenner.' },
      { ask: `Probe am Anfang, t = 0: ${show(c)} + ${par(b)}`, want: start },
    ], done.length); },
    result: (v) => { const { c, b, a } = words(v); return `F(s) = ${show(c)}/s ${pm(b)} ${show(Math.abs(b))}/(s ${pm(-a)} ${show(Math.abs(a))})`; },
    useOf(v) { const { c, a, start } = words(v); return a < 0 ? `Die Funktion startet bei ${show(start)} und endet bei ${show(c)}. Beides erkennst du auch am Bild, wenn du es mit s malnimmst.` : `Die Hochzahl ist positiv: Diese Funktion startet bei ${show(start)} und wächst immer weiter. In einer Maschine wäre das ein Alarmzeichen.`; },
  },
  {
    id: 'cover-up', title: 'Finger drauf', icon: '👆', district: 'nu', price: 1200,
    works: 'Brüchen (p · s + q) durch (s + a)(s + b) mit verschiedenen a und b',
    drawback: 'steht ein Faktor im Quadrat, brauchst du für den zweiten Bruch einen Vergleich der Vorzahlen',
    faster: 'A + B muss die Zahl vor s ergeben. Damit sparst du dir das zweite Zuhalten.',
    skills: ['nu.laplace-back'], form: '\\(\\frac{ps+q}{(s+a)(s+b)}\\), bei s allein ist a = 0',
    inputs: [{ key: 'p', label: 'oben vor s, \\(p\\)', example: '0', empty: '0' }, { key: 'q', label: 'oben ohne s, \\(q\\)', example: '5' }, { key: 'a', label: '\\(a\\)', example: '0', empty: '0' }, { key: 'b', label: '\\(b\\)', example: '5' }],
    problem(v) { const { a, b, ta, tb } = cover(v); return a === b ? 'Beide Faktoren sind gleich. Hier hilft das Zuhalten nur für einen der beiden Brüche.' : ta === 0 || tb === 0 ? 'Oben steckt derselbe Faktor wie unten. Kürz zuerst.' : undefined; },
    next(v, done) { const { p, q, a, b, ta, tb, A, B } = cover(v); return line([
      { ask: `Ersten Faktor zuhalten, s = ${show(-a || 0)} einsetzen. Oben: ${par(p)} · ${par(-a || 0)} + ${par(q)}`, want: ta },
      { ask: `Unten bleibt: ${show(-a || 0)} + ${par(b)}`, want: fix(b - a) },
      { ask: `A = ${show(ta)} : ${par(fix(b - a))}`, want: A, ...T4 },
      { ask: `Zweiten Faktor zuhalten, s = ${show(-b || 0)} einsetzen. Oben: ${par(p)} · ${par(-b || 0)} + ${par(q)}`, want: tb },
      { ask: `B = ${show(tb)} : ${par(fix(a - b))}`, want: B, ...T4 },
    ], done.length); },
    result(v) { const { A, B, a, b } = cover(v); const t = (k: number, r: number) => (r === 0 ? s4(k) : `${s4(k)} · ${e(-r)}`); return `f(t) = ${t(A, a)} ${pm(B)} ${t(Math.abs(B), b)}`; },
    useOf(v) { const { A, B, a, b } = cover(v); const slow = Math.min(...[a, b].filter((x) => x > 0)); return `Am Anfang ist f gleich ${s4(A + B)}. ${Number.isFinite(slow) && a >= 0 && b >= 0 ? `Nach rund ${s4(3 / slow)} Zeiteinheiten ist das Vorübergehende fast weg${a === 0 ? `, und es bleibt ${s4(A)}` : b === 0 ? `, und es bleibt ${s4(B)}` : ''}.` : 'Ein Faktor hat ein Minus, dieser Teil wächst mit der Zeit.'}`; },
  },
  {
    id: 'there-and-back', title: 'Hin, rechnen, zurück', icon: '🔁', district: 'nu', price: 1400,
    works: 'y′ + a · y = b mit einem Anfangswert',
    drawback: 'steht rechts etwas mit t, kommt ein weiterer Bruch dazu',
    faster: 'Endwert ist b durch a. Der Rest ist Anfang minus Ende und klingt mit e^(−at) ab.',
    skills: ['nu.laplace-ode'], form: "\\(y'+a\\cdot y=b\\)",
    inputs: [{ key: 'a', label: 'vor y, \\(a\\)', example: '2' }, { key: 'b', label: 'rechts, \\(b\\)', example: '4', empty: '0' }, { key: 'y', label: 'Anfangswert \\(y(0)\\)', example: '0', empty: '0' }],
    problem: (v) => (N(v, 'a') === 0 ? 'Ohne y ist es eine gerade Linie: Anfangswert plus b mal t.' : undefined),
    next(v, done) { const { a, b, y, A, B } = ode(v); return line([
      { ask: `Übersetzt: sY − ${par(y)} + ${par(a)}Y = ${show(b)}/s. Nach rechts gebracht steht der Anfangswert mit welcher Zahl?`, want: y, tip: 'Auf der anderen Seite bekommt er ein Plus.' },
      { ask: `Zuhalten bei s = 0, das ist der Endwert: ${show(b)} : ${par(a)}`, want: A, ...T4 },
      { ask: `Der Rest klingt ab. Anfang minus Ende: ${show(y)} − ${p4(A)}`, want: B, ...T4 },
      { ask: 'Hochzahl der e-Funktion, die Zahl vor t', want: fix(-a) },
    ], done.length); },
    result(v) { const { a, A, B } = ode(v); return `y = ${s4(A)} ${pm(B)} ${abs4(B)} · ${e(-a)}`; },
    useOf(v) { const { a, A } = ode(v); return a > 0 ? `Nach ${s4(1 / a)} Zeiteinheiten sind 63 % des Weges geschafft, nach ${s4(5 / a)} ist praktisch alles vorbei, und y steht auf ${s4(A)}.` : `a ist negativ: Die Lösung läuft von ${s4(A)} weg, statt darauf zu. So etwas braucht einen Regler.`; },
  },
  {
    id: 'rc-gate', title: 'Was der Filter durchlässt', icon: '🚪', district: 'nu', price: 1300,
    works: 'einem RC-Glied und einer Frequenz',
    drawback: 'hängt am Ausgang eine schwere Last, stimmt T nicht mehr',
    faster: 'Weit über der Grenzfrequenz ist der Anteil einfach 1 durch ωT.',
    skills: ['nu.transfer'], form: 'R in kΩ, C in µF, Frequenz in Hz',
    inputs: [{ key: 'R', label: 'R in kΩ', example: '10' }, { key: 'C', label: 'C in µF', example: '1' }, { key: 'f', label: 'Frequenz in Hz', example: '50' }],
    problem(v) { const { R, C, f } = list(v, 'R', 'C', 'f'); return R > 0 && C > 0 && f > 0 ? undefined : 'Alle drei Werte sind größer als 0.'; },
    next(v, done) { const { R, C, f, T, w, x, G } = rc(v); return line([
      { ask: `Zeitkonstante in ms: ${show(R)} · ${show(C)}`, want: T, tip: 'Kilo mal Mikro ist Milli.' },
      { ask: `ω = 2 · π · ${show(f)}`, want: fix(w), tol: Math.max(0.06, w * 0.002) },
      { ask: `ω · T, die Millisekunden durch 1000: ${s4(w)} · ${show(T)} : 1000`, want: fix(x), tol: Math.max(0.006, x * 0.003) },
      { ask: `Anteil am Ausgang: 1 durch die Wurzel aus 1 + ${s4(x)}²`, want: fix(G), tol: 0.0021 },
    ], done.length); },
    result: (v) => `Es kommen noch ${s4(Math.round(rc(v).G * 1000) / 10)} % an`,
    useOf(v) { const { T, G } = rc(v); return `Die Grenzfrequenz liegt bei ${s4(Math.round((10000 / (2 * Math.PI * T))) / 10)} Hz. ${G > 0.7 ? 'Deine Frequenz liegt darunter und kommt gut durch. Zum Wegfiltern nimm einen größeren Kondensator.' : 'Deine Frequenz liegt darüber und wird gedämpft. Reicht das nicht, setz ein zweites RC-Glied dahinter.'}`; },
  },
  {
    id: 'close-the-loop', title: 'Den Kreis schließen', icon: '⭕', district: 'nu', price: 1300,
    works: 'einem Regler mit reiner Verstärkung und einer Strecke K durch (1 + Ts)',
    drawback: 'hat die Strecke mehrere Zeitkonstanten, kann der Kreis zu schwingen anfangen',
    faster: 'Alles wird durch 1 + K geteilt: die Zeit und die Abweichung.',
    skills: ['nu.transfer'], form: '\\(G=\\frac{K}{1+Ts}\\)',
    inputs: [{ key: 'K', label: 'Verstärkung \\(K\\)', example: '9' }, { key: 'T', label: 'Zeitkonstante \\(T\\)', example: '100' }],
    problem: (v) => (N(v, 'K') <= 0 || N(v, 'T') <= 0 ? 'Beide Werte sind größer als 0.' : undefined),
    next(v, done) { const { K, T, one: o, Kw, Tw } = loop(v); return line([
      { ask: `Unten steht 1 + G. Also 1 + ${show(K)}`, want: o },
      { ask: `Neue Verstärkung: ${show(K)} : ${show(o)}`, want: Kw, ...T4 },
      { ask: `Neue Zeitkonstante: ${show(T)} : ${show(o)}`, want: Tw, tol: Math.max(0.0011, Tw * 0.002) },
      { ask: `So viel Prozent fehlen zum Sollwert: 100 : ${show(o)}`, want: 100 / o, tol: 0.011 },
    ], done.length); },
    result: (v) => `Verstärkung ${s4(loop(v).Kw)}, Zeitkonstante ${s4(loop(v).Tw)}`,
    useOf(v) { const { K, one: o } = loop(v); return `Der Kreis ist ${s4(o)}-mal so schnell wie die Strecke allein. Willst du die Abweichung halbieren, brauchst du K = ${s4(2 * K + 1)}.`; },
  },
  {
    id: 'square-recipe', title: 'Das Rezept fürs Rechteck', icon: '🧱', district: 'nu', price: 1200,
    works: 'einem Rechteck, das gleich lang oben und unten ist',
    drawback: 'ist es länger oben als unten, kommen Kosinuswellen und gerade Oberwellen dazu',
    faster: 'Ist n gerade, bist du sofort fertig: 0.',
    skills: ['nu.fourier-series'], form: 'obere und untere Höhe, Nummer der Welle',
    inputs: [{ key: 'hi', label: 'obere Höhe', example: '1' }, { key: 'lo', label: 'untere Höhe', example: '-1', empty: '0' }, { key: 'n', label: 'Welle Nummer \\(n\\)', example: '3' }],
    problem(v) { const { hi, lo, n } = square(v); return hi <= lo ? 'Oben muss größer sein als unten.' : whole(n) && n >= 1 && n <= 50 ? undefined : 'n ist eine ganze Zahl von 1 bis 50.'; },
    next(v, done) { const { hi, lo, n, mean, A, b } = square(v); return line([
      { ask: `Mittelwert: (${show(hi)} + ${par(lo)}) : 2`, want: mean },
      { ask: `Halbe Höhe A: (${show(hi)} − ${par(lo)}) : 2`, want: A },
      { ask: `${show(n)} ist ${n % 2 ? 'ungerade, also' : 'gerade, also'} ${n % 2 ? `4 · ${show(A)}` : 'heben sich Berg und Tal auf. Wie viel bleibt?'}`, want: n % 2 ? fix(4 * A) : 0 },
      ...(n % 2 ? [{ ask: `Geteilt durch ${show(n)} · π`, want: b, tol: Math.max(0.0011, b * 0.002) }] : []),
    ], done.length); },
    result: (v) => `Mittelwert ${show(square(v).mean)}, Welle ${show(square(v).n)} hat die Höhe ${s4(square(v).b)}`,
    useOf(v) { const { A, n, b } = square(v); return b === 0 ? `Nimm stattdessen die Welle ${show(n + 1)}. Bei jedem gleichmäßigen Rechteck kannst du die geraden Nummern überspringen.` : `Das sind ${s4(Math.round((b / A) * 1000) / 10)} % der halben Höhe. Zeichne die Wellen übereinander oder probier sie im Lab „Einen Ton aus Sinuswellen bauen“ aus.`; },
  },
  {
    id: 'mirror-halves', title: 'Der Spiegeltest', icon: '🪞', district: 'nu', price: 1000,
    works: 'jeder Funktion, von der du zwei Werte links und rechts von 0 kennst',
    drawback: 'ein einziges Paar beweist die Symmetrie noch nicht, es widerlegt sie höchstens',
    faster: 'Gleich heißt gerade, nur anderes Vorzeichen heißt ungerade. Dafür musst du nicht rechnen.',
    skills: ['nu.symmetry'], form: 'Werte bei \\(+t\\) und bei \\(-t\\)',
    inputs: [{ key: 'r', label: '\\(f(t)\\), rechts', example: '7' }, { key: 'l', label: '\\(f(-t)\\), links', example: '1' }],
    next(v, done) { const { r, l, g, u } = halves(v); return line([
      { ask: `Gerader Teil: (${show(r)} + ${par(l)}) : 2`, want: g },
      { ask: `Ungerader Teil: (${show(r)} − ${par(l)}) : 2`, want: u },
      { ask: `Probe rechts, beide zusammen: ${show(g)} + ${par(u)}`, want: r },
    ], done.length); },
    result(v) { const { g, u } = halves(v); return u === 0 ? 'Sieht gerade aus: nur Kosinuswellen' : g === 0 ? 'Sieht ungerade aus: nur Sinuswellen' : `Gemischt: ${show(g)} gerade, ${show(u)} ungerade`; },
    useOf(v) { const { g, u } = halves(v); return u === 0 ? 'Prüf noch ein zweites Paar. Stimmt es auch dort, kannst du alle bₙ gleich 0 setzen.' : g === 0 ? 'Prüf noch ein zweites Paar. Stimmt es auch dort, fallen alle aₙ und der Mittelwert weg.' : 'Der gerade Teil bekommt die Kosinuswellen, der ungerade die Sinuswellen. Ist der gerade Teil überall gleich groß, ist er einfach der Mittelwert.'; },
  },
  {
    id: 'two-make-one', title: 'Aus zwei Wellen eine', icon: '🌊', district: 'nu', price: 1100,
    works: 'a · cos + b · sin mit derselben Frequenz',
    drawback: 'bei verschiedenen Frequenzen entsteht keine einfache Welle',
    faster: 'Kennst du 3-4-5 oder 5-12-13, siehst du die Höhe sofort.',
    skills: ['nu.spectrum', 'nu.fourier-series'], form: '\\(a\\cos(\\omega t)+b\\sin(\\omega t)\\)',
    inputs: [{ key: 'a', label: 'vor cos, \\(a\\)', example: '3', empty: '0' }, { key: 'b', label: 'vor sin, \\(b\\)', example: '4', empty: '0' }],
    problem: (v) => (N(v, 'a') === 0 && N(v, 'b') === 0 ? 'Ohne Wellen gibt es nichts zusammenzufassen.' : undefined),
    next(v, done) { const { a, b, q, A, phi } = one(v); return line([
      { ask: `Quadrate zusammenzählen: ${par(a)}² + ${par(b)}²`, want: q },
      { ask: `Höhe: Wurzel aus ${show(q)}`, want: A, tol: 0.0051 },
      { ask: a === 0 ? `Ohne Kosinus liegt der Winkel bei ${b > 0 ? 'plus' : 'minus'} wie viel Grad? (mit Vorzeichen)` : `Winkel: tan⁻¹ von ${show(b)} : ${par(a)}, in Grad${a < 0 ? `, danach ${b < 0 ? 'minus' : 'plus'} 180` : ''}`, want: phi, tol: 0.6 },
    ], done.length); },
    result: (v) => `${s4(one(v).A)} · cos(ωt ${pm(-one(v).phi)} ${abs4(Math.round(one(v).phi * 10) / 10)}°)`,
    useOf(v) { const { A, phi } = one(v); return `Trag ${s4(A)} als Linie ins Spektrum ein. Der Höhepunkt kommt ${s4(Math.round((Math.abs(phi) / 360) * 1000) / 10)} % einer Periode ${phi >= 0 ? 'nach' : 'vor'} t = 0. In der Leistung zählt das Quadrat: halb so hoch ist nur ein Viertel.`; },
  },
  {
    id: 'pulse-width', title: 'Kurz und breit', icon: '💥', district: 'nu', price: 1200,
    works: 'dem Spektrum eines Rechteckimpulses',
    drawback: 'runde Impulse haben kleinere Nebenberge, die Breite stimmt aber ungefähr auch dort',
    faster: 'Oft reichen zwei Zahlen: Fläche in der Mitte, Nullstelle bei 1 durch T.',
    skills: ['nu.fourier-transform'], form: 'Höhe, Dauer in ms, Frequenz in kHz',
    inputs: [{ key: 'A', label: 'Höhe \\(A\\)', example: '3' }, { key: 'T', label: 'Dauer \\(T\\) in ms', example: '2' }, { key: 'f', label: 'Frequenz \\(f\\) in kHz', example: '0,25' }],
    problem(v) { const { A, T, f } = pulse(v); return T <= 0 || A <= 0 ? 'Höhe und Dauer sind größer als 0.' : f <= 0 ? 'Nimm eine Frequenz über 0. Bei 0 ist es einfach die Fläche.' : undefined; },
    next(v, done) { const { A, T, f, F0, zero, x, F } = pulse(v); return line([
      { ask: `In der Mitte steht die Fläche: ${show(A)} · ${show(T)}`, want: F0 },
      { ask: `Erste Nullstelle in kHz: 1 : ${show(T)}`, want: zero, ...T4 },
      { ask: `π · f · T = π · ${show(f)} · ${show(T)}`, want: x, tol: Math.max(0.0051, x * 0.002) },
      { ask: `${show(F0)} · sin(${s4(x)}) : ${s4(x)}, der Rechner steht auf Bogenmaß`, want: F, tol: Math.max(0.011, F0 * 0.003) },
    ], done.length); },
    result: (v) => `Bei ${show(pulse(v).f)} kHz ist das Spektrum ${s4(pulse(v).F)}`,
    useOf(v) { const { zero, T, F, F0 } = pulse(v); return `Das sind ${s4(Math.round((F / F0) * 1000) / 10)} % vom Wert in der Mitte. Ein Kanal, der den Impuls durchlassen soll, braucht rund ${s4(zero)} kHz. Halbierst du die Dauer auf ${s4(T / 2)} ms, werden es ${s4(2 * zero)} kHz.`; },
  },
  {
    id: 'four-samples', title: 'Vier Messwerte, drei Töne', icon: '🎲', district: 'nu', price: 1400,
    works: 'der DFT von genau vier Messwerten',
    drawback: 'bei acht oder mehr Werten kommen krumme Faktoren dazu',
    faster: 'Es sind nur Plus und Minus: X₀ alles plus, X₂ immer im Wechsel.',
    skills: ['nu.dft', 'nu.spectrum'], form: 'vier Messwerte im gleichen Abstand',
    inputs: [{ key: 'x0', label: '\\(x_0\\)', example: '1', empty: '0' }, { key: 'x1', label: '\\(x_1\\)', example: '0', empty: '0' }, { key: 'x2', label: '\\(x_2\\)', example: '-1', empty: '0' }, { key: 'x3', label: '\\(x_3\\)', example: '0', empty: '0' }],
    next(v, done) { const q = four(v); return line([
      { ask: `X₀, alles zusammen: ${show(q.x0)} + ${par(q.x1)} + ${par(q.x2)} + ${par(q.x3)}`, want: q.X0 },
      { ask: `X₁, Teil ohne i: ${show(q.x0)} − ${par(q.x2)}`, want: q.re },
      { ask: `X₁, Teil mit i: ${show(q.x3)} − ${par(q.x1)}`, want: q.im, tip: 'Der vierte Wert bekommt +i, der zweite −i.' },
      { ask: `Betrag: Wurzel aus ${par(q.re)}² + ${par(q.im)}²`, want: q.X1, tol: 0.0051 },
      { ask: `X₂, im Wechsel: ${show(q.x0)} − ${par(q.x1)} + ${par(q.x2)} − ${par(q.x3)}`, want: q.X2 },
    ], done.length); },
    result: (v) => `Mittelwert ${s4(four(v).X0 / 4)}, Grundwelle mit der Höhe ${s4(four(v).X1 / 2)}`,
    useOf(v) { const { X0, X1, X2 } = four(v); return `Zu X₂ gehört der schnelle Wechsel mit der Höhe ${s4(Math.abs(X2) / 4)}. ${X1 / 2 >= Math.abs(X2) / 4 ? 'Die Grundwelle ist die stärkere.' : 'Der schnelle Wechsel überwiegt, vielleicht hast du zu selten gemessen.'} Probe: Mittelwert mal 4 ist wieder ${show(X0)}.`; },
  },
  {
    id: 'bin-to-hertz', title: 'Vom Platz zur Frequenz', icon: '📍', district: 'nu', price: 1000,
    works: 'jedem Spektrum aus einer Messreihe',
    drawback: 'ein Ton zwischen zwei Plätzen verteilt sich auf beide',
    faster: 'k geteilt durch die Messdauer in Sekunden ist gleich die Frequenz.',
    skills: ['nu.dft'], form: 'Messungen je Sekunde, Anzahl der Werte, Platz k',
    inputs: [{ key: 'fs', label: 'Messungen je Sekunde', example: '1000' }, { key: 'n', label: 'Anzahl der Werte \\(N\\)', example: '200' }, { key: 'k', label: 'Platz \\(k\\)', example: '12' }],
    problem(v) { const { fs, n, k } = bins(v); return fs <= 0 || !whole(n) || n < 2 ? 'Du brauchst eine Messrate und mindestens zwei Werte.' : whole(k) && k >= 1 && k < n ? undefined : `k ist eine ganze Zahl von 1 bis ${show(n - 1)}.`; },
    next(v, done) { const { fs, n, k, df, f, top } = bins(v); const up = f > top; return line([
      { ask: `Abstand der Linien: ${show(fs)} : ${show(n)}`, want: df, ...T4 },
      { ask: `Höchste erkennbare Frequenz: ${show(fs)} : 2`, want: top },
      { ask: `Platz mal Abstand: ${show(k)} · ${s4(df)}`, want: f, tol: Math.max(0.0051, f * 0.001) },
      ...(up ? [{ ask: `Das liegt über der Grenze, also ist es ein Spiegelbild. ${show(fs)} − ${s4(f)}`, want: fix(fs - f), tol: Math.max(0.0051, f * 0.001) }] : []),
    ], done.length); },
    result(v) { const { fs, f, top } = bins(v); return f > top ? `Spiegelbild von ${s4(fs - f)} Hz` : `Die Linie gehört zu ${s4(f)} Hz`; },
    useOf(v) { const { fs, n, df } = bins(v); return `Du hast ${s4(n / fs)} Sekunden lang gemessen. Für halb so große Abstände, also ${s4(df / 2)} Hz, musst du doppelt so lange messen. Schneller messen hilft dabei nicht.`; },
  },
];
