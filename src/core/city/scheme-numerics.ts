/** Schemata Numerik: Fehler, Interpolation, Spline-Naht, Ausgleichsgerade, Logarithmus-Gerade, Differenzen, Trapez und Simpson, Heun, Runge-Kutta. */
import { N, line, par, show, sup, whole, type Raw, type Scheme } from './scheme-kit';

const list = <K extends string>(v: Raw, ...keys: K[]): Record<K, number> => Object.fromEntries(keys.map((k) => [k, N(v, k)])) as Record<K, number>;
/** Rundungsreste der Gleitkommazahlen entfernen, damit glatte Werte glatt bleiben. */
const fix = (x: number): number => { const r = Math.round(x * 1e9) / 1e9; return r === 0 ? 0 : r; };
/** Gespeicherte Dualbrüche brauchen mehr Stellen, sonst wirkt 0,09375 wie 0,0938. */
const long = (x: number): string => x.toLocaleString('de-DE', { maximumFractionDigits: 12, useGrouping: false }).replace('-', '−');
const s4 = (x: number): string => show(Math.round(x * 1e4) / 1e4);

const error = (v: Raw) => { const { x, t } = list(v, 'x', 't'); return { x, t, a: fix(Math.abs(x - t)) }; };
const store = (v: Raw) => { const { x, n } = list(v, 'x', 'n'); const p = 2 ** n; const k = Math.floor(fix(x * p)); return { x, n, p, k, kept: k / p, left: fix(x - k / p) }; };
const budget = (v: Raw) => { const { m, a, n, b } = list(v, 'm', 'a', 'n', 'b'); return { m, a, n, b, one: fix(Math.abs(m) * a), two: fix(Math.abs(n) * b) }; };
const three = (v: Raw) => { const q = list(v, 'x0', 'y0', 'x1', 'y1', 'x2', 'y2', 'x'); const s1 = fix((q.y1 - q.y0) / (q.x1 - q.x0)); const s2 = fix((q.y2 - q.y1) / (q.x2 - q.x1)); const c = fix((s2 - s1) / (q.x2 - q.x0)); return { ...q, s1, s2, c, p: fix(q.y0 + s1 * (q.x - q.x0) + c * (q.x - q.x0) * (q.x - q.x1)) }; };
const joint = (v: Raw) => { const { a, b, c, X } = list(v, 'a', 'b', 'c', 'X'); return { a, b, c, X, h: fix(a * X * X + b * X + c), s: fix(2 * a * X + b) }; };
const means = (v: Raw) => { const q = list(v, 'n', 'sx', 'sy', 'sxy', 'sxx'); const [mx, my, mxy, mxx] = [q.sx / q.n, q.sy / q.n, q.sxy / q.n, q.sxx / q.n]; const [up, down] = [fix(mxy - mx * my), fix(mxx - mx * mx)]; const m = fix(up / down); return { ...q, mx, my, mxy, mxx, up, down, m, b: fix(my - m * mx) }; };
const grow = (v: Raw) => { const { x1, y1, x2, y2 } = list(v, 'x1', 'y1', 'x2', 'y2'); const b = (Math.log(y2) - Math.log(y1)) / (x2 - x1); return { x1, y1, x2, y2, b, a: y1 / Math.exp(b * x1) }; };
const near = (v: Raw) => { const { l, m, r, h } = list(v, 'l', 'm', 'r', 'h'); return { l, m, r, h, d: fix((r - l) / (2 * h)), z: fix(l - 2 * m + r) }; };
const strips = (v: Raw) => { const { a, b, c, d, e, h } = list(v, 'a', 'b', 'c', 'd', 'e', 'h'); const T = fix(a / 2 + b + c + d + e / 2); const S = fix(a + 4 * b + 2 * c + 4 * d + e); return { a, b, c, d, e, h, T, S }; };
const field = (v: Raw) => { const q = list(v, 'a', 'b', 'c', 'x', 'y', 'h'); return { ...q, f: (x: number, y: number) => fix(q.a * x + q.b * y + q.c) }; };
const heun = (v: Raw) => { const q = field(v); const k1 = q.f(q.x, q.y); const p = fix(q.y + q.h * k1); const k2 = q.f(q.x + q.h, p); return { ...q, k1, p, k2, end: fix(q.y + (q.h / 2) * (k1 + k2)) }; };
const rk = (v: Raw) => { const q = field(v); const k1 = q.f(q.x, q.y); const a2 = fix(q.y + (q.h / 2) * k1); const k2 = q.f(q.x + q.h / 2, a2); const a3 = fix(q.y + (q.h / 2) * k2); const k3 = q.f(q.x + q.h / 2, a3); const a4 = fix(q.y + q.h * k3); const k4 = q.f(q.x + q.h, a4); const s = fix(k1 + 2 * k2 + 2 * k3 + k4); return { ...q, k1, k2, k3, k4, a2, a3, a4, s, end: fix(q.y + (q.h / 6) * s) }; };
const FIELD = [{ key: 'a', label: '\\(a\\) (vor x)', example: '0', empty: '0' }, { key: 'b', label: '\\(b\\) (vor y)', example: '-1', empty: '0' }, { key: 'c', label: '\\(c\\) (Zahl allein)', example: '0', empty: '0' }, { key: 'x', label: 'Start \\(x_0\\)', example: '0' }, { key: 'y', label: 'Start \\(y_0\\)', example: '1' }, { key: 'h', label: 'Schrittweite \\(h\\)', example: '0,5' }] as const;
const stepProblem = (v: Raw): string | undefined => (N(v, 'h') <= 0 ? 'Die Schrittweite ist größer als 0.' : undefined);
const T4 = { tol: 0.0011 };

export const NUMERICS: readonly Scheme[] = [
  {
    id: 'how-far-off', title: 'Wie weit daneben?', icon: '📏', district: 'nu', price: 0,
    works: 'jedem Messwert, zu dem du den wahren Wert oder Sollwert kennst',
    drawback: 'ohne Sollwert musst du schätzen, zum Beispiel mit einem genaueren Gerät',
    faster: 'Prozent geht direkt: Abweichung mal 100, dann durch den Sollwert.',
    skills: ['nu.error'], form: 'Messwert und Sollwert',
    inputs: [{ key: 'x', label: 'gemessen', example: '49,8' }, { key: 't', label: 'Sollwert', example: '50' }],
    problem: (v) => (N(v, 't') === 0 ? 'Zu einem Sollwert 0 gibt es keinen relativen Fehler.' : undefined),
    next(v, done) { const { x, t, a } = error(v); return line([
      { ask: `Abweichung ohne Vorzeichen: ${show(x)} − ${par(t)}`, want: a, tip: 'Für die Größe des Fehlers zählt nicht, ob zu viel oder zu wenig.' },
      { ask: `Durch den Sollwert teilen: ${show(a)} : ${show(Math.abs(t))}`, want: a / Math.abs(t), tol: 0.0005 },
      { ask: 'Das Gleiche in Prozent: mal 100', want: fix((a / Math.abs(t)) * 100) },
    ], done.length); },
    result: (v) => `Absolut ${show(error(v).a)}, relativ ${s4((error(v).a / Math.abs(error(v).t)) * 100)} %`,
    useOf(v) { const { a, t } = error(v); return `Rechnest du mit dem Wert weiter, nimm bei Malnehmen und Teilen die ${s4((a / Math.abs(t)) * 100)} % mit, bei Plus und Minus die ${show(a)}. Quadrierst du ihn, werden daraus rund ${s4((200 * a) / Math.abs(t))} %.`; },
  },
  {
    id: 'bit-box', title: 'Was der Speicher behält', icon: '💾', district: 'nu', price: 900,
    works: 'jeder Zahl zwischen 0 und 1, die mit n Dualstellen gespeichert wird',
    drawback: 'echte Computer runden, statt abzuschneiden, der Fehler ist dort höchstens halb so groß',
    faster: 'Ist der gekürzte Nenner eine Zweierpotenz, geht es mit genug Stellen genau auf.',
    skills: ['nu.digits'], form: 'Zahl zwischen 0 und 1 und Anzahl der Dualstellen',
    inputs: [{ key: 'x', label: 'Zahl', example: '0,1' }, { key: 'n', label: 'Dualstellen', example: '6' }],
    problem(v) { const { x, n } = store(v); return x <= 0 || x >= 1 ? 'Nimm eine Zahl zwischen 0 und 1.' : whole(n) && n >= 1 && n <= 12 ? undefined : 'Nimm 1 bis 12 Dualstellen.'; },
    next(v, done) { const { x, n, p, k, kept, left } = store(v); return line([
      { ask: `So viele Stufen gibt es zwischen 0 und 1: 2${sup(n)}`, want: p },
      { ask: `Wie viele Stufen passen hinein? ${show(x)} · ${show(p)}, nur der ganze Teil`, want: k },
      { ask: `Gespeicherte Zahl: ${show(k)} : ${show(p)}`, want: kept, tol: 0.00006 },
      { ask: `Was fehlt? ${show(x)} − ${long(kept)}`, want: left, tol: 0.00006 },
    ], done.length); },
    result: (v) => `Gespeichert ${long(store(v).kept)}, es fehlen ${long(store(v).left)}`,
    useOf(v) { const { left, n } = store(v); return left === 0 ? 'Diese Zahl passt genau, sie besteht nur aus Halben, Vierteln, Achteln und so weiter.' : `Rechnet ein Programm damit 1000-mal weiter, fehlen schon ${long(fix(left * 1000))}. Mit ${show(n + 10)} Stellen wäre der Fehler rund tausendmal kleiner.`; },
  },
  {
    id: 'error-budget', title: 'Prozente der Fehler sammeln', icon: '🧮', district: 'nu', price: 1000,
    works: 'Formeln aus Malnehmen, Teilen und Hochzahlen, zum Beispiel aᵐ · bⁿ',
    drawback: 'bei Plus und Minus zählst du stattdessen die absoluten Fehler zusammen',
    faster: 'Schau zuerst auf den größten Posten. Kleine kannst du oft weglassen.',
    skills: ['nu.error'], form: '\\(a^m\\cdot b^n\\), geteilt zählt wie mal',
    inputs: [{ key: 'm', label: 'Hochzahl der ersten Größe', example: '2' }, { key: 'a', label: 'ihr Fehler in %', example: '1' }, { key: 'n', label: 'Hochzahl der zweiten Größe', example: '1', empty: '1' }, { key: 'b', label: 'ihr Fehler in %', example: '2', empty: '0' }],
    problem(v) { const { a, b } = budget(v); return a < 0 || b < 0 ? 'Fehler gibst du ohne Vorzeichen an.' : undefined; },
    next(v, done) { const { m, a, n, b, one, two } = budget(v); return line([
      { ask: `Erste Größe: ${show(Math.abs(m))} · ${show(a)}`, want: one, tip: 'Hochzahl mal Fehler. Auch unten im Bruch zählt es plus.' },
      { ask: `Zweite Größe: ${show(Math.abs(n))} · ${show(b)}`, want: two },
      { ask: 'Zusammenzählen', want: fix(one + two) },
    ], done.length); },
    result: (v) => `Das Ergebnis ist auf rund ${show(fix(budget(v).one + budget(v).two))} % genau`,
    useOf(v) { const { one, two } = budget(v); return one === two ? 'Beide Größen sind gleich schuld. Verbesserst du nur eine Messung, bleibt mindestens die Hälfte.' : `Den größeren Teil macht die ${one > two ? 'erste' : 'zweite'} Größe aus. Dort lohnt sich ein besseres Messgerät.`; },
  },
  {
    id: 'newton-triangle', title: 'Newtons Dreieck', icon: '🔺', district: 'nu', price: 1200,
    works: 'einer Parabel durch drei Messpunkte und einem Zwischenwert',
    drawback: 'weit außerhalb der Punkte ist der Wert nicht mehr brauchbar',
    faster: 'Bei gleichen Abständen teilst du den Unterschied der Steigungen immer durch den doppelten Abstand.',
    skills: ['nu.newton-poly'], form: 'drei Punkte und die Stelle dazwischen',
    inputs: [{ key: 'x0', label: '\\(x_0\\)', example: '0' }, { key: 'y0', label: '\\(y_0\\)', example: '1' }, { key: 'x1', label: '\\(x_1\\)', example: '1' }, { key: 'y1', label: '\\(y_1\\)', example: '3' }, { key: 'x2', label: '\\(x_2\\)', example: '2' }, { key: 'y2', label: '\\(y_2\\)', example: '7' }, { key: 'x', label: 'gesucht bei x', example: '1,5' }],
    problem(v) { const { x0, x1, x2 } = list(v, 'x0', 'x1', 'x2'); return x0 === x1 || x1 === x2 || x0 === x2 ? 'Die drei x-Werte müssen verschieden sein.' : undefined; },
    next(v, done) { const q = three(v); return line([
      { ask: `Erste Steigung: (${show(q.y1)} − ${par(q.y0)}) : (${show(q.x1)} − ${par(q.x0)})`, want: q.s1 },
      { ask: `Zweite Steigung: (${show(q.y2)} − ${par(q.y1)}) : (${show(q.x2)} − ${par(q.x1)})`, want: q.s2 },
      { ask: `Unterschied durch den ganzen Abstand: (${s4(q.s2)} − ${par(Math.round(q.s1 * 1e4) / 1e4)}) : (${show(q.x2)} − ${par(q.x0)})`, want: q.c },
      { ask: `Abstand der gesuchten Stelle zu x₀: ${show(q.x)} − ${par(q.x0)}`, want: fix(q.x - q.x0) },
      { ask: `Abstand zu x₁: ${show(q.x)} − ${par(q.x1)}`, want: fix(q.x - q.x1) },
      { ask: `Zusammensetzen: ${show(q.y0)} + ${par(Math.round(q.s1 * 1e4) / 1e4)} · ${par(fix(q.x - q.x0))} + ${par(Math.round(q.c * 1e4) / 1e4)} · ${par(fix(q.x - q.x0))} · ${par(fix(q.x - q.x1))}`, want: q.p },
    ], done.length); },
    result: (v) => `Bei x = ${show(three(v).x)} liegt die Kurve bei ${s4(three(v).p)}`,
    useOf(v) { const q = three(v); const inside = q.x >= Math.min(q.x0, q.x1, q.x2) && q.x <= Math.max(q.x0, q.x1, q.x2); return inside ? 'Die Stelle liegt zwischen deinen Messungen, dem Wert kannst du trauen. Kommt ein vierter Punkt dazu, bleiben alle Zahlen stehen.' : 'Vorsicht, die Stelle liegt außerhalb deiner Messungen. Je weiter weg, desto unsicherer.'; },
  },
  {
    id: 'smooth-joint', title: 'Die glatte Naht', icon: '🧵', district: 'nu', price: 1100,
    works: 'dem nächsten Bogen hinter einer Parabel a · x² + b · x + c',
    drawback: 'der neue Bogen trifft damit noch nicht von selbst den nächsten Punkt, dafür kommt eine vierte Zahl dazu',
    faster: 'Reicht dir „ohne Knick“, genügen Höhe und Steigung.',
    skills: ['nu.spline'], form: '\\(s_1(x)=ax^2+bx+c\\) bis zur Nahtstelle',
    inputs: [{ key: 'a', label: '\\(a\\)', example: '1' }, { key: 'b', label: '\\(b\\)', example: '0', empty: '0' }, { key: 'c', label: '\\(c\\)', example: '0', empty: '0' }, { key: 'X', label: 'Nahtstelle x', example: '1' }],
    next(v, done) { const { a, b, c, X, h, s } = joint(v); return line([
      { ask: `Höhe an der Naht: ${par(a)} · ${par(X)}² + ${par(b)} · ${par(X)} + ${par(c)}`, want: h },
      { ask: `Steigung an der Naht: 2 · ${par(a)} · ${par(X)} + ${par(b)}`, want: s, tip: 'Die Ableitung ist 2ax + b.' },
      { ask: `Krümmung: 2 · ${par(a)}`, want: fix(2 * a) },
      { ask: 'Halbe Krümmung, sie steht vor dem Quadrat', want: a },
    ], done.length); },
    result: (v) => { const { a, X, h, s } = joint(v); return `Der nächste Bogen beginnt mit ${show(h)} + ${par(s)} · (x − ${par(X)}) + ${par(a)} · (x − ${par(X)})²`; },
    useOf(v) { const { X, h, s } = joint(v); return `Soll es ab hier gerade weitergehen, nimm nur die ersten beiden Teile. Eine Einheit weiter, bei x = ${show(X + 1)}, bist du dann auf ${show(fix(h + s))}.`; },
  },
  {
    id: 'four-means', title: 'Vier Mittelwerte, eine Gerade', icon: '🎯', district: 'nu', price: 1400,
    works: 'der Ausgleichsgeraden zu beliebig vielen Messpunkten',
    drawback: 'ein grober Messfehler zieht die ganze Gerade schief',
    faster: 'Der fx-87DE X macht es im Menü Statistik allein, wenn du die Punkte eintippst.',
    skills: ['nu.line-fit', 'nu.curve-fit'], form: 'Anzahl und die vier Summen \\(\\sum x\\), \\(\\sum y\\), \\(\\sum xy\\), \\(\\sum x^2\\)',
    inputs: [{ key: 'n', label: 'Anzahl der Punkte', example: '4' }, { key: 'sx', label: '\\(\\sum x\\)', example: '10' }, { key: 'sy', label: '\\(\\sum y\\)', example: '14' }, { key: 'sxy', label: '\\(\\sum xy\\)', example: '39' }, { key: 'sxx', label: '\\(\\sum x^2\\)', example: '30' }],
    problem(v) { const { n, down } = means(v); return !whole(n) || n < 2 ? 'Du brauchst mindestens zwei Punkte.' : down <= 0 ? 'So kann die Summe der x² nicht sein. Quadrier jeden x-Wert einzeln und zähl dann zusammen.' : undefined; },
    next(v, done) { const q = means(v); const f = (x: number) => show(Math.round(x * 1e4) / 1e4); return line([
      { ask: `Mittelwert x: ${show(q.sx)} : ${show(q.n)}`, want: q.mx },
      { ask: `Mittelwert y: ${show(q.sy)} : ${show(q.n)}`, want: q.my },
      { ask: `Zähler: ${show(q.sxy)} : ${show(q.n)} − ${par(Math.round(q.mx * 1e4) / 1e4)} · ${par(Math.round(q.my * 1e4) / 1e4)}`, want: q.up },
      { ask: `Nenner: ${show(q.sxx)} : ${show(q.n)} − ${par(Math.round(q.mx * 1e4) / 1e4)}²`, want: q.down, tip: 'Erst mitteln, dann das Quadrat des Mittelwerts abziehen.' },
      { ask: `Steigung: ${f(q.up)} : ${f(q.down)}`, want: q.m },
      { ask: `Achsenabschnitt: ${f(q.my)} − ${par(Math.round(q.m * 1e4) / 1e4)} · ${par(Math.round(q.mx * 1e4) / 1e4)}`, want: q.b },
    ], done.length); },
    result: (v) => `y = ${s4(means(v).m)} · x ${means(v).b < 0 ? '−' : '+'} ${s4(Math.abs(means(v).b))}`,
    useOf(v) { const { m, b, mx } = means(v); return `Vorhersage beim mittleren x von ${s4(mx)}: ${s4(m * mx + b)}. Eine Einheit weiter sind es ${s4(Math.abs(m))} ${m >= 0 ? 'mehr' : 'weniger'}. Hast du mit ln y gerechnet, ist die Steigung b und e hoch Achsenabschnitt ist a.`; },
  },
  {
    id: 'iron-the-curve', title: 'Die Kurve bügeln', icon: '👕', district: 'nu', price: 1200,
    works: 'y = a · e^(bx) durch zwei Messpunkte',
    drawback: 'bei mehr als zwei Punkten nimmst du ln y und dann „Vier Mittelwerte, eine Gerade“',
    faster: 'Ist der erste Punkt bei x = 0, ist a einfach sein y-Wert.',
    skills: ['nu.curve-fit'], form: 'zwei Punkte mit positiven y-Werten',
    inputs: [{ key: 'x1', label: '\\(x_1\\)', example: '0' }, { key: 'y1', label: '\\(y_1\\)', example: '5' }, { key: 'x2', label: '\\(x_2\\)', example: '3' }, { key: 'y2', label: '\\(y_2\\)', example: '40' }],
    problem(v) { const { x1, x2, y1, y2 } = list(v, 'x1', 'x2', 'y1', 'y2'); return y1 <= 0 || y2 <= 0 ? 'Logarithmen gibt es nur von positiven Zahlen.' : x1 === x2 ? 'Die beiden x-Werte müssen verschieden sein.' : y1 === y2 ? 'Gleiche y-Werte: Da wächst nichts, b ist 0.' : undefined; },
    next(v, done) { const { x1, y1, x2, y2, b, a } = grow(v); return line([
      { ask: `ln ${show(y1)}`, want: Math.log(y1), ...T4 },
      { ask: `ln ${show(y2)}`, want: Math.log(y2), ...T4 },
      { ask: `Steigung b: (${s4(Math.log(y2))} − ${par(Math.round(Math.log(y1) * 1e4) / 1e4)}) : (${show(x2)} − ${par(x1)})`, want: b, ...T4 },
      { ask: `ln a: ${s4(Math.log(y1))} − ${par(Math.round(b * 1e4) / 1e4)} · ${par(x1)}`, want: Math.log(a), ...T4 },
      { ask: `Zurückrechnen: a = e hoch ${s4(Math.log(a))}`, want: fix(a), tol: Math.max(0.006, a * 0.003) },
    ], done.length); },
    result: (v) => `y = ${s4(grow(v).a)} · e^(${s4(grow(v).b)}x)`,
    useOf(v) { const { b } = grow(v); return `${b > 0 ? 'Verdoppelt' : 'Halbiert'} hat sich y immer nach ln 2 : ${s4(Math.abs(b))}, das sind rund ${s4(Math.log(2) / Math.abs(b))} auf der x-Achse.`; },
  },
  {
    id: 'ask-the-neighbours', title: 'Die Nachbarn fragen', icon: '👥', district: 'nu', price: 1000,
    works: 'Steigung und Biegung aus drei Messwerten im gleichen Abstand',
    drawback: 'am Rand der Tabelle fehlt ein Nachbar, dort nimmst du nur eine Seite',
    faster: 'Für die Steigung brauchst du den mittleren Wert gar nicht.',
    skills: ['nu.num-diff'], form: 'drei Werte und ihr Abstand h',
    inputs: [{ key: 'l', label: 'Wert links', example: '3,61' }, { key: 'm', label: 'Wert in der Mitte', example: '4' }, { key: 'r', label: 'Wert rechts', example: '4,41' }, { key: 'h', label: 'Abstand \\(h\\)', example: '0,1' }],
    problem: stepProblem,
    next(v, done) { const { l, m, r, h, d, z } = near(v); return line([
      { ask: `Rechts minus links: ${show(r)} − ${par(l)}`, want: fix(r - l) },
      { ask: `Ganzer Abstand: 2 · ${show(h)}`, want: fix(2 * h) },
      { ask: `Steigung: ${show(fix(r - l))} : ${show(fix(2 * h))}`, want: d },
      { ask: `Für die Biegung: ${show(l)} − 2 · ${par(m)} + ${par(r)}`, want: z },
      { ask: `Zweite Ableitung: ${show(z)} : ${show(h)}²`, want: fix(z / h ** 2) },
    ], done.length); },
    result: (v) => `Steigung ${s4(near(v).d)}, zweite Ableitung ${s4(near(v).z / near(v).h ** 2)}`,
    useOf(v) { const { d, z } = near(v); return `Sind es Wege über der Zeit, ist das Tempo ${s4(d)}, und es wird ${z === 0 ? 'weder schneller noch langsamer' : z * (d || 1) > 0 ? 'schneller' : 'langsamer'}.`; },
  },
  {
    id: 'roofs-over-strips', title: 'Dächer über Streifen', icon: '🏘️', district: 'nu', price: 1300,
    works: 'fünf Messwerten im gleichen Abstand, mit Trapez und Simpson zugleich',
    drawback: 'bei mehr Werten teilst du auf: immer fünf auf einmal, die Nahtwerte zählen bei beiden',
    faster: 'Liegen beide Ergebnisse dicht beieinander, reicht die Trapezregel.',
    skills: ['nu.quadrature'], form: 'fünf Werte und der Abstand h',
    inputs: [{ key: 'a', label: '\\(f_0\\)', example: '0' }, { key: 'b', label: '\\(f_1\\)', example: '1' }, { key: 'c', label: '\\(f_2\\)', example: '4' }, { key: 'd', label: '\\(f_3\\)', example: '9' }, { key: 'e', label: '\\(f_4\\)', example: '16' }, { key: 'h', label: 'Abstand \\(h\\)', example: '1' }],
    problem: stepProblem,
    next(v, done) { const { a, b, c, d, e, h, T, S } = strips(v); return line([
      { ask: `Trapez, Ränder halb: ${show(a / 2)} + ${par(b)} + ${par(c)} + ${par(d)} + ${par(e / 2)}`, want: T },
      { ask: `Mal Breite: ${show(T)} · ${show(h)}`, want: fix(T * h) },
      { ask: `Simpson, Gewichte 1, 4, 2, 4, 1: ${show(a)} + 4 · ${par(b)} + 2 · ${par(c)} + 4 · ${par(d)} + ${par(e)}`, want: S },
      { ask: `Mal Breite, durch 3: ${show(S)} · ${show(h)} : 3`, want: fix((S * h) / 3) },
    ], done.length); },
    result: (v) => `Trapez ${s4(strips(v).T * strips(v).h)}, Simpson ${s4((strips(v).S * strips(v).h) / 3)}`,
    useOf(v) { const { T, S, h } = strips(v); return `Der Mittelwert über die ganze Breite ist rund ${s4(S / 12)}, das ist Simpson geteilt durch ${show(fix(4 * h))}. Die beiden Regeln unterscheiden sich um ${s4(Math.abs(T * h - (S * h) / 3))}: So ungefähr kannst du dich auf das Ergebnis verlassen.`; },
  },
  {
    id: 'try-then-go', title: 'Erst probieren, dann gehen', icon: '🚶', district: 'nu', price: 1300,
    works: 'einem Heun-Schritt für y′ = a · x + b · y + c',
    drawback: 'für hohe Genauigkeit brauchst du viele Schritte oder Runge-Kutta',
    faster: 'Reicht es grob, hör nach dem Probeschritt auf: Das ist Euler.',
    skills: ['nu.euler-heun'], form: '\\(y\'=a\\cdot x+b\\cdot y+c\\)', inputs: FIELD, problem: stepProblem,
    next(v, done) { const q = heun(v); return line([
      { ask: `Steigung am Anfang: ${par(q.a)} · ${par(q.x)} + ${par(q.b)} · ${par(q.y)} + ${par(q.c)}`, want: q.k1, ...T4 },
      { ask: `Probeschritt: ${show(q.y)} + ${show(q.h)} · ${par(q.k1)}`, want: q.p, ...T4, tip: 'Hier wäre Euler schon fertig.' },
      { ask: `Steigung dort, bei x = ${show(fix(q.x + q.h))}: ${par(q.a)} · ${par(fix(q.x + q.h))} + ${par(q.b)} · ${par(q.p)} + ${par(q.c)}`, want: q.k2, ...T4 },
      { ask: `Mitte aus beiden: (${show(q.k1)} + ${par(q.k2)}) : 2`, want: fix((q.k1 + q.k2) / 2), ...T4 },
      { ask: `Richtig gehen: ${show(q.y)} + ${show(q.h)} · ${par(fix((q.k1 + q.k2) / 2))}`, want: q.end, ...T4 },
    ], done.length); },
    result: (v) => `Bei x = ${show(fix(heun(v).x + heun(v).h))} ist y ungefähr ${s4(heun(v).end)}`,
    useOf(v) { const { p, end, h } = heun(v); return `Euler allein hätte ${s4(p)} gesagt. Der Unterschied von ${s4(Math.abs(p - end))} zeigt, ob dein Schritt klein genug war. Ist er dir zu groß, nimm h = ${show(h / 2)}. Weiter geht es mit dem neuen Punkt als Start.`; },
  },
  {
    id: 'four-scouts', title: 'Vier Kundschafter', icon: '🧭', district: 'nu', price: 1700,
    works: 'einem Runge-Kutta-Schritt für y′ = a · x + b · y + c',
    drawback: 'viel Schreibarbeit, von Hand lohnt sich meist nur ein Schritt',
    faster: 'Kommt x nicht vor, brauchst du die x-Spalte nicht.',
    skills: ['nu.runge-kutta'], form: '\\(y\'=a\\cdot x+b\\cdot y+c\\)', inputs: FIELD, problem: stepProblem,
    next(v, done) { const q = rk(v); const f = (x: number, y: number) => `${par(q.a)} · ${par(fix(x))} + ${par(q.b)} · ${par(y)} + ${par(q.c)}`; return line([
      { ask: `k₁ am Anfang: ${f(q.x, q.y)}`, want: q.k1, ...T4 },
      { ask: `Halber Schritt mit k₁: ${show(q.y)} + ${show(q.h / 2)} · ${par(q.k1)}`, want: q.a2, ...T4 },
      { ask: `k₂ in der Mitte: ${f(q.x + q.h / 2, q.a2)}`, want: q.k2, ...T4 },
      { ask: `Noch ein halber Schritt, mit k₂: ${show(q.y)} + ${show(q.h / 2)} · ${par(q.k2)}`, want: q.a3, ...T4 },
      { ask: `k₃ in der Mitte: ${f(q.x + q.h / 2, q.a3)}`, want: q.k3, ...T4 },
      { ask: `Ganzer Schritt mit k₃: ${show(q.y)} + ${show(q.h)} · ${par(q.k3)}`, want: q.a4, ...T4 },
      { ask: `k₄ am Ende: ${f(q.x + q.h, q.a4)}`, want: q.k4, ...T4 },
      { ask: 'Mischen: k₁ + 2 · k₂ + 2 · k₃ + k₄', want: q.s, tol: 0.006 },
      { ask: `Gehen: ${show(q.y)} + ${show(q.h)} : 6 · ${par(q.s)}`, want: q.end, ...T4 },
    ], done.length); },
    result: (v) => `Bei x = ${show(fix(rk(v).x + rk(v).h))} ist y ungefähr ${s4(rk(v).end)}`,
    useOf(v) { const { k1, k4, end } = rk(v); return `Dieser Wert ist der Start für den nächsten Schritt. ${Math.abs(k1 - k4) > Math.abs(end) ? 'Die Steigung hat sich unterwegs stark geändert, ein kleinerer Schritt wäre sicherer.' : 'Die vier Steigungen liegen nah genug beieinander, dein Schritt war klein genug.'}`; },
  },
];
