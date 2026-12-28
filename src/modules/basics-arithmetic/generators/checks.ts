/** Kontrollieren ohne nachzurechnen: Einheitenprobe, „Kann das stimmen?“ und Neunerprobe. */
import { dec } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { DifficultyLevel, Rng, TaskCore } from '@core/learning/types';
import { grBug, grGen, grSkill } from '../ids';
import { ALL, ask, m, round, type Spec, until, VALUES } from './common';

const r = String.raw;
const UNIT = grBug('unit-mismatch');

/* ── Einheitenprobe ── */
/** Hochzahlen von Meter, Kilogramm, Sekunde. */
export type Dim = readonly [number, number, number];
interface Quantity { readonly name: string; readonly unit: string; readonly dim: Dim }
export const QUANTITIES: Readonly<Record<string, Quantity>> = {
  s: { name: 'Weg', unit: r`\text{m}`, dim: [1, 0, 0] },
  h: { name: 'Höhe', unit: r`\text{m}`, dim: [1, 0, 0] },
  r: { name: 'Radius', unit: r`\text{m}`, dim: [1, 0, 0] },
  l: { name: 'Länge', unit: r`\text{m}`, dim: [1, 0, 0] },
  t: { name: 'Zeit', unit: r`\text{s}`, dim: [0, 0, 1] },
  m: { name: 'Masse', unit: r`\text{kg}`, dim: [0, 1, 0] },
  v: { name: 'Geschwindigkeit', unit: r`\frac{\text{m}}{\text{s}}`, dim: [1, 0, -1] },
  a: { name: 'Beschleunigung', unit: r`\frac{\text{m}}{\text{s}^2}`, dim: [1, 0, -2] },
  g: { name: 'Fallbeschleunigung', unit: r`\frac{\text{m}}{\text{s}^2}`, dim: [1, 0, -2] },
  A: { name: 'Fläche', unit: r`\text{m}^2`, dim: [2, 0, 0] },
  V: { name: 'Volumen', unit: r`\text{m}^3`, dim: [3, 0, 0] },
  Q: { name: 'Volumenstrom', unit: r`\frac{\text{m}^3}{\text{s}}`, dim: [3, 0, -1] },
  '\\rho': { name: 'Dichte', unit: r`\frac{\text{kg}}{\text{m}^3}`, dim: [-3, 1, 0] },
  F: { name: 'Kraft', unit: r`\frac{\text{kg}\cdot\text{m}}{\text{s}^2}`, dim: [1, 1, -2] },
  p: { name: 'Druck', unit: r`\frac{\text{kg}}{\text{m}\cdot\text{s}^2}`, dim: [-1, 1, -2] },
  E: { name: 'Energie', unit: r`\frac{\text{kg}\cdot\text{m}^2}{\text{s}^2}`, dim: [2, 1, -2] },
  P: { name: 'Leistung', unit: r`\frac{\text{kg}\cdot\text{m}^2}{\text{s}^3}`, dim: [2, 1, -3] },
};
type Powers = Readonly<Record<string, number>>;
export const dimOf = (e: Powers): Dim => Object.entries(e).reduce<Dim>((d, [q, n]) => QUANTITIES[q]!.dim.map((x, i) => round(d[i]! + n * x)) as unknown as Dim, [0, 0, 0]);
const same = (a: Dim, b: Dim): boolean => a.every((x, i) => Math.abs(x - b[i]!) < 1e-9);
/** Einheit als Formel, zum Beispiel kg·m/s². */
export const unitTex = (d: Dim): string => {
  const parts = (sign: 1 | -1) => ([['kg', d[1]], ['m', d[0]], ['s', d[2]]] as const).flatMap(([u, n]) => (n * sign > 0 ? [`\\text{${u}}${n * sign === 1 ? '' : `^{${dec(n * sign)}}`}`] : [])).join('\\cdot ');
  const [up, down] = [parts(1), parts(-1)];
  return down ? `\\frac{${up || '1'}}{${down}}` : up || '1';
};
const units = (qs: readonly string[]): string => qs.map((q) => `${m(q)} (${QUANTITIES[q]!.name}) in ${m(QUANTITIES[q]!.unit)}`).join(', ').replace(/, ([^,]*)$/, ' und $1');
interface Formula { readonly tex: string; readonly e: Powers }
interface UnitCase { readonly level: DifficultyLevel; readonly target: string; readonly story: string; readonly right: Formula; readonly wrong: readonly Formula[]; readonly note?: string }
const f = (tex: string, e: Powers): Formula => ({ tex, e });
/** Zwei Größen: malnehmen oder in eine der beiden Richtungen teilen. */
const pair = (level: DifficultyLevel, target: string, story: string, x: string, y: string, how: '*' | '/'): UnitCase => {
  const [times, over, under] = [f(`${x}\\cdot ${y}`, { [x]: 1, [y]: 1 }), f(`\\frac{${x}}{${y}}`, { [x]: 1, [y]: -1 }), f(`\\frac{${y}}{${x}}`, { [y]: 1, [x]: -1 })];
  return { level, target, story, right: how === '*' ? times : over, wrong: how === '*' ? [over, under] : [times, under] };
};
export const UNIT_CASES: readonly UnitCase[] = [
  pair(1, 'v', 'Du willst eine Geschwindigkeit ausrechnen.', 's', 't', '/'),
  pair(1, 't', 'Du willst wissen, wie lange eine Fahrt dauert.', 's', 'v', '/'),
  pair(1, 's', 'Du willst wissen, wie weit du kommst.', 'v', 't', '*'),
  pair(1, 'm', 'Du willst wissen, wie schwer ein Bauteil wird.', '\\rho', 'V', '*'),
  pair(1, 'V', 'Du willst wissen, wie viel Platz ein Material braucht.', 'm', '\\rho', '/'),
  pair(1, 'a', 'Du willst wissen, wie stark etwas beschleunigt.', 'v', 't', '/'),
  pair(2, 'a', 'Eine Kraft beschleunigt einen Wagen.', 'F', 'm', '/'),
  pair(2, 'p', 'Eine Kraft drückt auf eine Fläche.', 'F', 'A', '/'),
  pair(2, 'F', 'Ein Kolben steht unter Druck.', 'p', 'A', '*'),
  pair(2, 'E', 'Eine Kraft schiebt eine Kiste über eine Strecke. Gesucht ist die Energie dafür.', 'F', 's', '*'),
  pair(2, 'P', 'Ein Motor gibt Energie ab. Gesucht ist seine Leistung.', 'E', 't', '/'),
  pair(2, 'Q', 'Wasser fließt durch ein Rohr. Gesucht ist, wie viel je Sekunde durchkommt.', 'A', 'v', '*'),
  { level: 3, target: 'F', story: 'Ein Auto fährt durch eine Kurve. Gesucht ist die Fliehkraft.', right: f(r`\frac{m\cdot v^2}{r}`, { m: 1, v: 2, r: -1 }), wrong: [f(r`\frac{m\cdot v}{r}`, { m: 1, v: 1, r: -1 }), f(r`m\cdot v^2\cdot r`, { m: 1, v: 2, r: 1 }), f(r`\frac{m\cdot r}{v^2}`, { m: 1, r: 1, v: -2 })] },
  { level: 3, target: 'E', story: 'Du hebst eine Kiste ins Regal. Gesucht ist die Energie dafür.', right: f(r`m\cdot g\cdot h`, { m: 1, g: 1, h: 1 }), wrong: [f(r`\frac{m\cdot g}{h}`, { m: 1, g: 1, h: -1 }), f(r`m\cdot g`, { m: 1, g: 1 }), f(r`m\cdot g\cdot h^2`, { m: 1, g: 1, h: 2 })] },
  { level: 3, target: 'p', story: 'Ein Taucher ist in der Tiefe h. Gesucht ist der Wasserdruck.', right: f(r`\rho\cdot g\cdot h`, { '\\rho': 1, g: 1, h: 1 }), wrong: [f(r`\frac{\rho\cdot g}{h}`, { '\\rho': 1, g: 1, h: -1 }), f(r`\rho\cdot h`, { '\\rho': 1, h: 1 }), f(r`\rho\cdot g\cdot h^2`, { '\\rho': 1, g: 1, h: 2 })] },
  { level: 3, target: 'P', story: 'Ein Kran hebt eine Last in einer bestimmten Zeit. Gesucht ist die Leistung.', right: f(r`\frac{m\cdot g\cdot h}{t}`, { m: 1, g: 1, h: 1, t: -1 }), wrong: [f(r`m\cdot g\cdot h\cdot t`, { m: 1, g: 1, h: 1, t: 1 }), f(r`\frac{m\cdot g}{t}`, { m: 1, g: 1, t: -1 }), f(r`\frac{m\cdot h}{t}`, { m: 1, h: 1, t: -1 })] },
  { level: 4, target: 's', story: 'Ein Auto bremst bis zum Stillstand. Gesucht ist der Bremsweg.', right: f(r`\frac{v^2}{2\cdot a}`, { v: 2, a: -1 }), wrong: [f(r`\frac{v}{2\cdot a}`, { v: 1, a: -1 }), f(r`\frac{2\cdot a}{v^2}`, { a: 1, v: -2 }), f(r`2\cdot v\cdot a`, { v: 1, a: 1 })], note: 'Ob vor der Formel eine 2 oder ein Halb gehört, sagt die Probe nicht. Reine Zahlen haben keine Einheit.' },
  { level: 4, target: 'v', story: 'Ein Stein fällt aus der Höhe h. Gesucht ist, wie schnell er unten ist.', right: f(r`\sqrt{2\cdot g\cdot h}`, { g: 0.5, h: 0.5 }), wrong: [f(r`2\cdot g\cdot h`, { g: 1, h: 1 }), f(r`\sqrt{\frac{2\cdot h}{g}}`, { h: 0.5, g: -0.5 }), f(r`\sqrt{\frac{2\cdot g}{h}}`, { g: 0.5, h: -0.5 })], note: 'Bei einer Wurzel halbierst du die Hochzahlen der Einheit.' },
  { level: 4, target: 't', story: 'Ein Stein fällt aus der Höhe h. Gesucht ist, wie lange er fällt.', right: f(r`\sqrt{\frac{2\cdot h}{g}}`, { h: 0.5, g: -0.5 }), wrong: [f(r`\frac{2\cdot h}{g}`, { h: 1, g: -1 }), f(r`\sqrt{2\cdot g\cdot h}`, { g: 0.5, h: 0.5 }), f(r`\sqrt{\frac{g}{2\cdot h}}`, { g: 0.5, h: -0.5 })], note: 'Bei einer Wurzel halbierst du die Hochzahlen der Einheit.' },
  { level: 4, target: 'E', story: 'Ein Wagen rollt. Gesucht ist seine Bewegungsenergie.', right: f(r`\frac{1}{2}\cdot m\cdot v^2`, { m: 1, v: 2 }), wrong: [f(r`\frac{1}{2}\cdot m\cdot v`, { m: 1, v: 1 }), f(r`\frac{1}{2}\cdot m^2\cdot v`, { m: 2, v: 1 }), f(r`\frac{m}{2\cdot v^2}`, { m: 1, v: -2 })], note: 'Den Faktor ein Halb musst du dir merken. Reine Zahlen haben keine Einheit.' },
];
/** Fälle der Stufe; gibt es sie nicht, die der nächstgelegenen. */
const atLevel = <T extends { readonly level: DifficultyLevel }>(xs: readonly T[], d: DifficultyLevel): readonly T[] => {
  const best = Math.min(...xs.map((x) => Math.abs(x.level - d)));
  return xs.filter((x) => Math.abs(x.level - d) === best);
};
const FEELS = 'Setz statt der Buchstaben nur ihre Einheiten ein und kürze. Übrig bleiben muss die Einheit der gesuchten Größe.';
const NEXT_UNIT = 'Diese Probe machst du ab jetzt nach jedem Umstellen, noch bevor du Zahlen einsetzt. Passt die Einheit nicht, ist die Formel sicher falsch. Passt sie, kann nur noch eine reine Zahl fehlen, etwa ein Faktor 2.';

export const unitFormulaGen: Spec = {
  id: grGen('unit-formula'),
  title: 'Welche Formel passt zu den Einheiten?',
  skills: [grSkill('unit-check')],
  next: NEXT_UNIT,
  difficulties: [1, 2, 3, 4],
  provokes: [UNIT],
  ...VALUES,
  makeCore(rng, d) {
    const c = rng.pick(atLevel(UNIT_CASES, d));
    const goal = QUANTITIES[c.target]!;
    const used = [...new Set([c.right, ...c.wrong].flatMap((x) => Object.keys(x.e)))];
    return choiceCore({
      instruction: `${c.story} Gegeben sind ${units(used)}.`,
      question: `Bei welcher Formel kommt die Einheit ${m(goal.unit)} heraus?`,
      options: shuffle(rng, [c.right, ...c.wrong].map((x) => {
        const u = dimOf(x.e);
        const ok = same(u, goal.dim);
        return { text: m(`${c.target}=${x.tex}`), correct: ok, feedback: ok ? `Richtig, es bleibt ${m(unitTex(u))}.${c.note ? ` ${c.note}` : ''}` : `Hier bleibt ${m(unitTex(u))} übrig, gebraucht wird ${m(goal.unit)}.`, ...(ok ? {} : { bug: UNIT }) };
      })),
      explanation: FEELS,
    });
  },
};

const RESULT_CASES: Readonly<Record<1 | 2 | 3, readonly Formula[]>> = {
  1: [f(r`v\cdot t`, { v: 1, t: 1 }), f(r`v\cdot A`, { v: 1, A: 1 }), f(r`a\cdot t`, { a: 1, t: 1 }), f(r`v\cdot v`, { v: 2 }), f(r`a\cdot s`, { a: 1, s: 1 })],
  2: [f(r`\frac{v^2}{s}`, { v: 2, s: -1 }), f(r`\frac{V}{t}`, { V: 1, t: -1 }), f(r`\frac{v}{t}`, { v: 1, t: -1 }), f(r`\frac{V}{A\cdot t}`, { V: 1, A: -1, t: -1 }), f(r`\frac{a}{v}`, { a: 1, v: -1 })],
  3: [f(r`\frac{m\cdot v^2}{r}`, { m: 1, v: 2, r: -1 }), f(r`\rho\cdot A\cdot v`, { '\\rho': 1, A: 1, v: 1 }), f(r`\rho\cdot v^2\cdot A`, { '\\rho': 1, v: 2, A: 1 }), f(r`\frac{F\cdot s}{t}`, { F: 1, s: 1, t: -1 }), f(r`\frac{p\cdot A}{m}`, { p: 1, A: 1, m: -1 })],
};
interface FitCase { readonly target: string; readonly x: readonly [string, number]; readonly y: readonly [string, number]; readonly fixed?: string; readonly story: string }
export const FIT_CASES: Readonly<Record<4 | 5, readonly FitCase[]>> = {
  4: [
    { target: 'F', fixed: 'm', x: ['v', 2], y: ['r', -1], story: 'Die Fliehkraft in einer Kurve hängt von Masse, Geschwindigkeit und Radius ab.' },
    { target: 's', x: ['v', 2], y: ['a', -1], story: 'Der Bremsweg hängt nur von der Geschwindigkeit und der Beschleunigung ab.' },
    { target: 'P', fixed: '\\rho', x: ['v', 3], y: ['A', 1], story: 'Die Leistung im Wind hängt von Dichte, Geschwindigkeit und Rotorfläche ab.' },
    { target: 'F', fixed: '\\rho', x: ['v', 2], y: ['A', 1], story: 'Der Luftwiderstand hängt von Dichte, Geschwindigkeit und Stirnfläche ab.' },
  ],
  5: [
    { target: 't', x: ['l', 0.5], y: ['g', -0.5], story: 'Wie lange ein Pendel für eine Schwingung braucht, hängt nur von seiner Länge und der Fallbeschleunigung ab.' },
    { target: 'v', x: ['g', 0.5], y: ['h', 0.5], story: 'Wie schnell Wasser unten aus einem Tank schießt, hängt nur von der Fallbeschleunigung und der Füllhöhe ab.' },
    { target: 'v', x: ['p', 0.5], y: ['\\rho', -0.5], story: 'Wie schnell Luft aus einer Düse strömt, hängt nur vom Druck und von der Dichte ab.' },
    { target: 'v', x: ['a', 0.5], y: ['s', 0.5], story: 'Wie schnell ein Auto nach einer Strecke ist, hängt nur von der Beschleunigung und der Strecke ab.' },
  ],
};
export const unitResultGen: Spec = {
  id: grGen('unit-result'),
  title: 'Nur mit Einheiten rechnen',
  skills: [grSkill('unit-check')],
  next: NEXT_UNIT,
  difficulties: ALL,
  provokes: [UNIT],
  ...VALUES,
  makeCore(rng, d) {
    if (d >= 4) {
      const c = rng.pick(FIT_CASES[d as 4 | 5]);
      const [[x, u], [y, w]] = [c.x, c.y];
      const [qx, qy, qt] = [QUANTITIES[x]!, QUANTITIES[y]!, QUANTITIES[c.target]!];
      return ask({
        instruction: `${c.story} Die Formel hat die Form ${m(`${c.target}=k${c.fixed ? `\\cdot ${c.fixed}` : ''}\\cdot ${x}^u\\cdot ${y}^w`)} mit einer reinen Zahl k. Welche Hochzahlen müssen es sein, damit ${m(qt.unit)} herauskommt? Gegeben sind ${units([...(c.fixed ? [c.fixed] : []), x, y])}.`,
        find: [
          { name: 'u', value: u, wrong: [[-u, 'Das Vorzeichen ist vertauscht: Schreib auf, wie oft jede Einheit oben und unten steht.', UNIT], [1, 'Zähl noch einmal, wie oft die Einheit links vorkommt.', UNIT]] },
          { name: 'w', value: w, wrong: [[-w, 'Das Vorzeichen ist vertauscht. Muss die Größe oben oder unten stehen?', UNIT]] },
        ],
        hints: ['Such zuerst eine Einheit, die nur in einer der beiden Größen steckt. Sie legt eine Hochzahl fest.', `${QUANTITIES[x]!.name}: ${m(qx.unit)}, ${QUANTITIES[y]!.name}: ${m(qy.unit)}. Zusammen muss ${m(qt.unit)} entstehen.`],
        solution: `${m(`${c.target}=k${c.fixed ? `\\cdot ${c.fixed}` : ''}\\cdot ${x}^{${dec(u)}}\\cdot ${y}^{${dec(w)}}`)}.${d === 5 ? ' Hoch 0,5 ist die Wurzel.' : ''} Die Zahl k findest du so nicht, aber die Bauart der Formel steht fest.`,
      });
    }
    const c = rng.pick(RESULT_CASES[d as 1 | 2 | 3]);
    const u = dimOf(c.e);
    const flat = dimOf(Object.fromEntries(Object.entries(c.e).map(([q, n]) => [q, Math.sign(n)])));
    const NAMES = ['\\text{m}', '\\text{kg}', '\\text{s}'];
    const shown = [1, 0, 2].filter((i) => u[i] !== 0);
    const letters = ['a', 'b', 'c'];
    return ask({
      instruction: `Rechne nur mit den Einheiten: ${m(c.tex)}. Gegeben sind ${units(Object.keys(c.e))}. Das Ergebnis hat die Einheit ${m(shown.map((i, k) => `${NAMES[i]}^${letters[k]}`).join('\\cdot '))}. Wie groß sind die Hochzahlen?`,
      find: shown.map((i, k) => ({ name: letters[k]!, value: u[i]!, wrong: [[-u[i]!, 'Falsches Vorzeichen: Einheiten unter dem Bruchstrich zählen negativ.', UNIT], ...(flat[i] !== u[i] ? [[flat[i]!, 'Ein Quadrat gilt auch für die Einheit.', UNIT] as const] : [])] })),
      hints: ['Schreib statt jeder Größe ihre Einheit hin. Danach kürzt du wie bei Zahlen.', 'Oben zählt plus, unten zählt minus. Ein Quadrat zählt doppelt.'],
      solution: `Es bleibt ${m(unitTex(u))}${Object.values(QUANTITIES).some((q) => same(q.dim, u)) ? `, das ist die Einheit für ${Object.values(QUANTITIES).find((q) => same(q.dim, u))!.name}` : ''}.`,
    });
  },
};

/* ── Kann das stimmen? ── */
interface Claim { readonly text: string; readonly unit?: string; readonly right: number; readonly wrong: readonly (readonly [number, string])[]; readonly why: string; readonly next: string }
const near = (x: number): number => Number(x.toPrecision(4));
export const CLAIMS: Readonly<Record<DifficultyLevel, readonly ((rng: Rng) => Claim | null)[]>> = {
  1: [
    (g) => {
      const [p, q] = [20 * g.int(3, 25), g.pick([10, 15, 20, 25])];
      const off = (p * q) / 100;
      return { text: `Eine Jacke kostet ${p} €. Darauf gibt es ${q} % Rabatt. Was kostet sie?`, unit: '€', right: p - off, wrong: [[p + off, 'Mit Rabatt kann sie nicht teurer werden.'], [off / 2, 'So billig wäre sie nur bei weit über 80 % Rabatt.'], [p * 10 - off, 'Das ist ein Vielfaches des alten Preises.']], why: 'Der neue Preis liegt etwas unter dem alten.', next: 'Dieselbe Frage hilft bei jeder Prozentaufgabe: Muss es mehr oder weniger werden, und ungefähr wie viel?' };
    },
    (g) => {
      const base = 10 * g.int(3, 12);
      const xs = g.shuffle([base - 4, base - 1, base + 2, base + 7]);
      return { text: `Vier Messwerte sind ${xs.join(', ')}. Wie groß ist der Mittelwert?`, right: base + 1, wrong: [[base + 15, 'Der Mittelwert kann nicht größer sein als der größte Wert.'], [base - 12, 'Der Mittelwert kann nicht kleiner sein als der kleinste Wert.'], [4 * base + 4, 'Das ist die Summe. Sie muss noch durch 4 geteilt werden.']], why: 'Ein Mittelwert liegt immer zwischen dem kleinsten und dem größten Wert.', next: 'So prüfst du auch Schwerpunkte und Erwartungswerte: Beide sind Mittelwerte und liegen immer zwischen den äußersten Werten.' };
    },
  ],
  2: [
    (g) => {
      const [k, x] = [g.pick([0.7, 0.8, 0.9]), 10 * g.int(3, 19)];
      return { text: `Was ergibt ${m(`${dec(k)}\\cdot ${x}`)}?`, right: round(k * x), wrong: [[near(x / k), 'Mal eine Zahl unter 1 macht kleiner, nicht größer.'], [round((k * x) / 10), 'Viel zu klein: Der Faktor liegt nahe bei 1, also bleibt fast alles übrig.'], [round(k * x * 10), 'Mal eine Zahl unter 1 macht kleiner, nicht zehnmal so groß.']], why: `${dec(k)} ist etwas weniger als 1, also kommt etwas weniger als ${x} heraus.`, next: 'Merk dir die Schwelle 1: Mal einen Faktor unter 1 wird es kleiner, über 1 größer. Damit prüfst du Wirkungsgrade, Rabatte und Maßstäbe.' };
    },
    (g) => {
      const [k, n] = [g.pick([0.2, 0.4, 0.5]), g.int(6, 60)];
      const x = round(k * n);
      return x === n ? null : { text: `Aus ${dec(x)} m Draht werden Stücke zu je ${dec(k)} m geschnitten. Wie viele werden es?`, right: n, wrong: [[near(k * x), 'Ein Stück ist kürzer als ein Meter. Es müssen also mehr Stücke werden als Meter.'], [round(x * 0.8), 'Zu wenig: Aus jedem Meter werden schon mehrere Stücke.'], [n * 100, `Dafür müsste jedes Stück nur wenige Millimeter lang sein.`]], why: `In einen Meter passen ${dec(1 / k)} Stücke. Also sind es mehr Stücke als Meter.`, next: 'Durch eine Zahl unter 1 teilen macht größer. Das merkst du dir am besten mit „Wie oft passt es hinein?“.' };
    },
  ],
  3: [
    (g) => {
      const [k, [a, b, c]] = [g.int(1, 6), g.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17]] as const)];
      return { text: `Ein Platz ist ${a * k} m breit und ${b * k} m lang. Wie lang ist der Weg quer hinüber, von Ecke zu Ecke?`, unit: 'm', right: c * k, wrong: [[(a + b) * k + k, 'Quer hinüber ist kürzer als außen herum.'], [(b - 1) * k, 'Die Schräge ist immer länger als die längere Seite.'], [a * b * k * k + k, 'Das ist viel länger als außen herum.']], why: `Die Schräge ist länger als ${b * k} m, aber kürzer als ${a * k} m und ${b * k} m zusammen.`, next: 'Dieselben zwei Grenzen gelten für jede Kraft, die du aus zwei Richtungen zusammensetzt: größer als die größere, kleiner als beide zusammen.' };
    },
    (g) => {
      const [p, q] = [g.int(1, 4) / 10, g.int(1, 4) / 10];
      return { text: `Pumpe A fällt mit Wahrscheinlichkeit ${dec(p)} aus, Pumpe B unabhängig davon mit ${dec(q)}. Wie wahrscheinlich fallen beide aus?`, right: round(p * q), wrong: [[round(p + q), 'Beides zusammen ist seltener als jedes für sich, nicht häufiger.'], [round(1 + p * q), 'Eine Wahrscheinlichkeit ist nie größer als 1.'], [round(Math.max(p, q) + 0.05), 'Dass beide ausfallen, ist seltener als ein einzelner Ausfall.']], why: 'Beides zusammen kann nicht häufiger sein als das Seltenere allein.', next: 'Bei „beide“ wird es seltener, bei „mindestens einer“ häufiger als jedes für sich. Und jede Wahrscheinlichkeit liegt zwischen 0 und 1.' };
    },
  ],
  4: [
    (g) => {
      const [a, b] = g.pick([[10, 40], [20, 30], [30, 60], [20, 80], [60, 40], [12, 36]] as const);
      const lo = Math.min(a, b);
      return { text: `Zwei Widerstände mit ${a} Ω und ${b} Ω sind parallel geschaltet. Wie groß ist der Gesamtwiderstand?`, unit: 'Ω', right: round((a * b) / (a + b)), wrong: [[a + b, 'Das wäre die Reihenschaltung. Parallel hat der Strom zwei Wege, der Widerstand sinkt.'], [(a + b) / 2, `Der zweite Weg macht es leichter. Es muss weniger sein als ${lo} Ω.`], [round(lo * 0.3), `Zu klein: Selbst mit zweimal ${lo} Ω wären es noch ${lo / 2} Ω.`]], why: `Parallel liegt das Ergebnis immer unter dem kleineren Wert, aber über seiner Hälfte: zwischen ${lo / 2} Ω und ${lo} Ω.`, next: 'Diese Schranken gelten auch für zwei Federn hintereinander und für zwei Leute, die sich eine Arbeit teilen.' };
    },
    (g) => {
      const [cold, diff, k] = [10 * g.int(1, 2), g.pick([40, 60]), g.pick([3, 4])];
      const hot = cold + diff;
      const T = round(cold + diff / (k + 1));
      return { text: `${k} Liter Wasser mit ${cold} °C und 1 Liter mit ${hot} °C werden gemischt. Welche Temperatur stellt sich ein?`, unit: '°C', right: T, wrong: [[(cold + hot) / 2, 'Die Mitte wäre es nur bei gleichen Mengen.'], [round(hot - diff / (k + 1)), 'Es ist viel mehr kaltes Wasser da. Das Ergebnis liegt näher am kalten.'], [cold - 5, 'Kälter als das kalte Wasser kann es nicht werden.']], why: 'Das Ergebnis liegt zwischen beiden Temperaturen und näher bei der größeren Menge.', next: 'So schätzt du jeden gewichteten Mittelwert ab: Der größere Anteil zieht das Ergebnis zu sich.' };
    },
  ],
  5: [
    (g) => {
      const [a, b, v] = g.pick([[40, 60, 48], [30, 60, 40], [60, 90, 72], [20, 30, 24], [80, 120, 96]] as const);
      return { text: `Du fährst mit ${a} km/h hin und dieselbe Strecke mit ${b} km/h zurück. Wie schnell warst du im Schnitt?`, unit: 'km/h', right: v, wrong: [[(a + b) / 2, `Mit ${a} km/h warst du länger unterwegs. Der Schnitt liegt also näher an ${a} als an ${b}.`], [(a + b) / 2 + (b - a) / 4, `Mit ${a} km/h warst du länger unterwegs. Der Schnitt muss unter der Mitte liegen.`], [a - 5, `Langsamer als ${a} km/h warst du nie.`]], why: `Der Schnitt liegt zwischen beiden Werten, aber unter ${(a + b) / 2}, weil die langsame Fahrt länger dauert.`, next: 'Immer wenn „pro Zeit“ gemittelt wird, zählt die Zeit und nicht die Strecke. Genau so ist es bei Stückzahlen von zwei Maschinen.' };
    },
    (g) => {
      const [K, n, p] = [1000 * g.int(1, 9), g.pick([2, 3]), g.pick([10, 20])];
      const v = round(K * (1 + p / 100) ** n, 2);
      return { text: `${K} € wachsen ${n} Jahre lang um ${p} % im Jahr, mit Zinseszins. Wie viel ist es dann?`, unit: '€', right: v, wrong: [[K * (1 + (n * p) / 100), `So viel wäre es ohne Zinseszins. Mit Zinseszins muss es etwas mehr sein.`], [K * (1 + p / 100), 'Das ist erst der Stand nach einem Jahr.'], [K * 2 + 500, 'Zu viel: Der Zinseszins bringt nur ein bisschen mehr als die einfachen Zinsen.']], why: `Ohne Zinseszins wären es ${K * (1 + (n * p) / 100)} €. Richtig ist etwas mehr.`, next: 'Die einfache Rechnung ohne Zinseszins ist deine untere Schranke. Je länger es dauert, desto weiter liegt das echte Ergebnis darüber.' };
    },
  ],
};
const show = (x: number, unit?: string): string => `${m(dec(x))}${unit ? ` ${unit}` : ''}`;
export const plausiblePickGen: Spec = {
  id: grGen('plausible-pick'),
  title: 'Welches Ergebnis kann stimmen?',
  skills: [grSkill('plausible')],
  difficulties: ALL,
  provokes: [grBug('implausible')],
  ...VALUES,
  makeCore(rng, d): TaskCore {
    const c = until(() => rng.pick(CLAIMS[d])(rng));
    return choiceCore({
      instruction: c.text,
      question: 'Rechne nicht nach. Welches Ergebnis ist als einziges möglich?',
      options: shuffle(rng, [{ text: show(c.right, c.unit), correct: true, feedback: `Richtig. ${c.why}` }, ...c.wrong.map(([x, why]) => ({ text: show(x, c.unit), correct: false, feedback: why, bug: grBug('implausible') }))]),
      explanation: c.why,
      next: c.next,
    });
  },
};

interface FormulaCheck { readonly level: DifficultyLevel; readonly text: string; readonly right: string; readonly test: string; readonly wrong: readonly (readonly [string, string])[]; readonly why: string }
export const FORMULA_CHECKS: readonly FormulaCheck[] = [
  { level: 2, text: `Gesucht ist der Umfang eines Rechtecks mit den Seiten ${m('a')} und ${m('b')}.`, right: r`2\cdot(a+b)`, test: `Bei ${m('a=b=1')} muss 4 herauskommen, wie beim Quadrat.`, wrong: [[r`a\cdot b`, `Bei ${m('a=b=1')} käme 1 heraus. Ein Quadrat mit Seite 1 hat aber den Umfang 4.`], [r`2\cdot a+b`, `Vertausch ${m('a')} und ${m('b')}: Dann käme etwas anderes heraus, obwohl es dasselbe Rechteck ist.`], [r`a+b`, `Bei ${m('a=b=1')} käme 2 heraus, richtig ist 4.`]], why: 'Das Rechteck bleibt dasselbe, wenn man die Seiten vertauscht. Die Formel muss das auch aushalten.' },
  { level: 2, text: `Gesucht ist die Summe ${m(r`1+2+3+\ldots+n`)}.`, right: r`\frac{n\cdot(n+1)}{2}`, test: `Bei ${m('n=1')} muss 1 herauskommen, bei ${m('n=2')} muss es 3 sein.`, wrong: [[r`\frac{n^2}{2}`, `Bei ${m('n=1')} käme ein Halb heraus, richtig ist 1.`], [r`\frac{n\cdot(n-1)}{2}`, `Bei ${m('n=1')} käme 0 heraus, richtig ist 1.`], [r`n\cdot(n+1)`, `Bei ${m('n=1')} käme 2 heraus, richtig ist 1.`]], why: 'Kleine Zahlen kannst du im Kopf nachzählen. Stimmt die Formel schon da nicht, ist sie falsch.' },
  { level: 3, text: `Ein Ring hat außen den Radius ${m('R')} und innen den Radius ${m('r')}. Gesucht ist seine Fläche.`, right: r`\pi\cdot(R^2-r^2)`, test: `Ohne Loch (${m('r=0')}) bleibt ein voller Kreis, bei ${m('r=R')} bleibt nichts.`, wrong: [[r`\pi\cdot(R^2+r^2)`, `Bei ${m('r=R')} ist kein Ring mehr da, es muss 0 herauskommen.`], [r`2\cdot\pi\cdot(R-r)`, `Bei ${m('r=0')} muss die volle Kreisfläche ${m(r`\pi\cdot R^2`)} herauskommen.`], [r`\pi\cdot(r^2-R^2)`, 'Innen ist kleiner als außen, also käme eine negative Fläche heraus.']], why: 'Mach das Loch in Gedanken ganz klein und ganz groß. Beide Grenzfälle kennst du.' },
  { level: 3, text: `Ein Kegelstumpf hat unten den Radius ${m('R')}, oben ${m('r')} und die Höhe ${m('h')}. Gesucht ist sein Volumen.`, right: r`\frac{\pi\cdot h}{3}\cdot(R^2+R\cdot r+r^2)`, test: `Bei ${m('r=R')} ist es ein Zylinder, also ${m(r`\pi\cdot R^2\cdot h`)}. Bei ${m('r=0')} ist es ein Kegel, also ein Drittel davon.`, wrong: [[r`\frac{\pi\cdot h}{3}\cdot(R^2+r^2)`, `Bei ${m('r=R')} käme nur zwei Drittel des Zylinders heraus.`], [r`\pi\cdot h\cdot(R^2-r^2)`, `Bei ${m('r=R')} ist es ein Zylinder und nicht 0.`], [r`\frac{\pi\cdot h}{2}\cdot(R^2+r^2)`, `Bei ${m('r=0')} ist es ein Kegel, das ist ein Drittel und nicht die Hälfte.`]], why: 'Zylinder und Kegel sind die beiden Grenzfälle. Deren Formeln kennst du.' },
  { level: 4, text: `Zwei Widerstände ${m('R_1')} und ${m('R_2')} sind parallel geschaltet. Gesucht ist der Gesamtwiderstand.`, right: r`\frac{R_1\cdot R_2}{R_1+R_2}`, test: `Bei ${m('R_2=0')} ist es ein Kurzschluss, es muss 0 herauskommen. Bei gleichen Werten ist es die Hälfte.`, wrong: [[r`\frac{R_1+R_2}{2}`, `Bei ${m('R_2=0')} ist es ein Kurzschluss, es muss 0 herauskommen.`], [r`\frac{R_1+R_2}{R_1\cdot R_2}`, 'Die Einheit stimmt nicht: Ohm durch Ohm mal Ohm ist kein Widerstand.'], [r`\frac{R_1\cdot R_2}{R_1-R_2}`, 'Bei gleichen Widerständen müsste man durch 0 teilen.']], why: 'Ein Kurzschluss und zwei gleiche Widerstände sind Fälle, deren Ergebnis du kennst.' },
  { level: 4, text: `Zwei Wassermengen ${m('m_1')} und ${m('m_2')} mit den Temperaturen ${m('T_1')} und ${m('T_2')} werden gemischt. Gesucht ist die Mischtemperatur.`, right: r`\frac{m_1\cdot T_1+m_2\cdot T_2}{m_1+m_2}`, test: `Ohne zweite Menge (${m('m_2=0')}) bleibt es bei ${m('T_1')}.`, wrong: [[r`\frac{T_1+T_2}{2}`, `Bei ${m('m_2=0')} muss ${m('T_1')} herauskommen. Hier kommt die Menge gar nicht vor.`], [r`\frac{m_1\cdot T_2+m_2\cdot T_1}{m_1+m_2}`, `Bei ${m('m_2=0')} käme ${m('T_2')} heraus, obwohl davon nichts da ist.`], [r`m_1\cdot T_1+m_2\cdot T_2`, 'Bei gleichen Temperaturen käme viel mehr heraus als diese Temperatur. Die Einheit passt auch nicht.']], why: 'Lass eine Menge verschwinden. Dann muss die andere Temperatur übrig bleiben.' },
  { level: 5, text: `Eine Kiste mit der Masse ${m('m')} liegt auf einer Rampe mit dem Winkel ${m(r`\alpha`)}. Gesucht ist die Kraft, die sie die Rampe hinunterzieht.`, right: r`m\cdot g\cdot\sin\alpha`, test: `Auf ebenem Boden (${m(r`\alpha=0^{\circ}`)}) zieht nichts. Senkrecht (${m(r`\alpha=90^{\circ}`)}) zieht das volle Gewicht.`, wrong: [[r`m\cdot g\cdot\cos\alpha`, `Auf ebenem Boden käme das volle Gewicht heraus. Da rutscht aber nichts.`], [r`m\cdot g\cdot\tan\alpha`, `Senkrecht müsste ${m(r`m\cdot g`)} herauskommen, der Tangens wächst dort aber über alle Grenzen.`], [r`m\cdot g`, 'Der Winkel kommt nicht vor. Auf ebenem Boden rutscht aber nichts.']], why: 'Flach und senkrecht sind die beiden Fälle, die du ohne Formel kennst.' },
  { level: 5, text: `Kaffee kühlt von ${m('T_0')} auf die Raumtemperatur ${m('U')} ab. Gesucht ist seine Temperatur nach der Zeit ${m('t')}.`, right: r`U+(T_0-U)\cdot e^{-k\cdot t}`, test: `Am Anfang (${m('t=0')}) muss ${m('T_0')} herauskommen, nach langer Zeit ${m('U')}.`, wrong: [[r`T_0\cdot e^{-k\cdot t}`, 'Nach langer Zeit käme 0 Grad heraus und nicht die Raumtemperatur.'], [r`U+T_0\cdot e^{-k\cdot t}`, `Bei ${m('t=0')} käme ${m('U+T_0')} heraus, das ist zu warm.`], [r`U+(T_0-U)\cdot e^{k\cdot t}`, 'Der Kaffee würde immer heißer werden.']], why: 'Schau auf den Anfang und auf das Ende. Beide Werte kennst du aus der Küche.' },
  { level: 2, text: `Ein Zaun hat ${m('n')} Felder in einer Reihe. Gesucht ist die Zahl der Pfosten.`, right: 'n+1', test: `Bei ${m('n=1')} sind es 2 Pfosten, links und rechts einer.`, wrong: [['n', 'Ein einzelnes Feld braucht schon 2 Pfosten, hier käme 1 heraus.'], ['n-1', 'Bei einem Feld käme 0 heraus. Dann fällt der Zaun um.'], [r`2\cdot n`, 'Bei zwei Feldern kämen 4 heraus. Den mittleren Pfosten teilen sie sich aber, es sind 3.']], why: 'Zeichne den kleinsten Fall auf und zähl nach.' },
  { level: 2, text: `Gesucht ist die Mitte zwischen zwei Zahlen ${m('a')} und ${m('b')}.`, right: r`\frac{a+b}{2}`, test: `Zwischen 4 und 4 muss wieder 4 herauskommen, zwischen 0 und 10 die 5.`, wrong: [[r`a+\frac{b}{2}`, 'Zwischen 4 und 4 käme 6 heraus.'], ['a+b', 'Zwischen 4 und 4 käme 8 heraus.'], [r`\frac{b-a}{2}`, 'Zwischen 4 und 4 käme 0 heraus. Das ist nur der halbe Abstand.']], why: 'Zwei gleiche Werte sind der einfachste Fall: Die Mitte ist dann der Wert selbst.' },
  { level: 2, text: `Ein Preis ${m('P')} wird um ${m('p')} Prozent gesenkt. Gesucht ist der neue Preis.`, right: r`P\cdot\left(1-\frac{p}{100}\right)`, test: 'Bei 0 % bleibt der Preis, bei 100 % ist die Ware geschenkt.', wrong: [['P-p', 'Bei 100 % wäre ein Auto für 20000 € immer noch fast so teuer wie vorher.'], [r`P\cdot\frac{p}{100}`, 'Bei 0 % Rabatt käme 0 heraus. Der Preis muss aber gleich bleiben.'], [r`P\cdot\left(1+\frac{p}{100}\right)`, 'Der Preis würde steigen statt sinken.']], why: '0 % und 100 % sind die beiden Fälle, die du ohne Rechnen kennst.' },
  { level: 2, text: `Bei einer Feier sind ${m('n')} Leute. Jeder stößt einmal mit jedem an. Gesucht ist, wie oft es klingt.`, right: r`\frac{n\cdot(n-1)}{2}`, test: `Bei ${m('n=2')} klingt es einmal, bei ${m('n=3')} dreimal.`, wrong: [[r`n\cdot(n-1)`, `Bei ${m('n=2')} käme 2 heraus. Zwei Leute stoßen aber nur einmal an.`], [r`\frac{n^2}{2}`, `Bei ${m('n=2')} käme 2 heraus, richtig ist 1.`], [r`\frac{n\cdot(n+1)}{2}`, `Bei ${m('n=2')} käme 3 heraus, richtig ist 1.`]], why: 'Mit zwei oder drei Leuten zählst du es im Kopf nach.' },
  { level: 2, text: `Eine Kette besteht aus ${m('n')} Stücken Schnur. Gesucht ist die Zahl der Knoten, die alle Stücke hintereinander verbinden.`, right: 'n-1', test: 'Zwei Stücke verbindet ein Knoten.', wrong: [['n', 'Bei zwei Stücken kämen 2 Knoten heraus. Es reicht aber einer.'], ['n+1', 'Bei einem einzigen Stück kämen 2 Knoten heraus. Da gibt es nichts zu verbinden.'], [r`\frac{n}{2}`, 'Bei drei Stücken kämen anderthalb Knoten heraus.']], why: 'Der kleinste Fall reicht: ein Stück, kein Knoten.' },
  { level: 3, text: `Ein Vieleck hat ${m('n')} Ecken. Gesucht ist die Summe seiner Innenwinkel.`, right: r`(n-2)\cdot 180^{\circ}`, test: 'Beim Dreieck müssen 180 Grad herauskommen, beim Viereck 360 Grad.', wrong: [[r`n\cdot 180^{\circ}`, 'Beim Dreieck kämen 540 Grad heraus, richtig sind 180.'], [r`(n-1)\cdot 180^{\circ}`, 'Beim Dreieck kämen 360 Grad heraus, richtig sind 180.'], [r`n\cdot 90^{\circ}`, 'Beim Viereck passt es, beim Dreieck kämen aber 270 Grad heraus.']], why: 'Dreieck und Viereck kennst du. Prüf immer zwei Fälle, einer kann zufällig passen.' },
  { level: 3, text: `Ein Trapez hat unten die Länge ${m('a')}, oben ${m('c')} und die Höhe ${m('h')}. Gesucht ist seine Fläche.`, right: r`\frac{a+c}{2}\cdot h`, test: `Bei ${m('c=a')} ist es ein Rechteck, bei ${m('c=0')} ein Dreieck.`, wrong: [[r`(a+c)\cdot h`, `Bei ${m('c=a')} käme das Doppelte vom Rechteck heraus.`], [r`\frac{a-c}{2}\cdot h`, `Bei ${m('c=a')} käme 0 heraus, es ist aber ein Rechteck.`], [r`a\cdot h`, `Bei ${m('c=0')} ist es ein Dreieck, also nur die Hälfte davon.`]], why: 'Rechteck und Dreieck sind die beiden Grenzfälle.' },
  { level: 3, text: `Eine Pumpe braucht allein ${m('a')} Stunden, eine andere ${m('b')} Stunden. Gesucht ist die Zeit, wenn beide zusammen arbeiten.`, right: r`\frac{a\cdot b}{a+b}`, test: 'Zwei gleich schnelle Pumpen brauchen zusammen halb so lange.', wrong: [[r`\frac{a+b}{2}`, 'Bei zwei gleichen Pumpen käme dieselbe Zeit heraus wie bei einer allein.'], ['a+b', 'Zusammen kann es nicht länger dauern als allein.'], [r`\frac{a+b}{4}`, `Ist ${m('b')} riesig, hilft die zweite Pumpe kaum. Hier würde die Zeit trotzdem immer größer.`]], why: 'Zwei gleiche Pumpen, oder eine, die fast nichts schafft: Beide Fälle kennst du.' },
  { level: 4, text: `Ein Guthaben ${m('K')} wächst jedes Jahr mit dem Zinssatz ${m('p')}, zum Beispiel 0,03. Gesucht ist der Stand nach ${m('n')} Jahren.`, right: r`K\cdot(1+p)^n`, test: `Bei ${m('n=0')} und bei ${m('p=0')} muss ${m('K')} herauskommen.`, wrong: [[r`K\cdot(1+p)\cdot n`, `Bei ${m('n=0')} käme 0 heraus. Das Geld ist aber noch da.`], [r`K\cdot p^n`, `Bei ${m('p=0')} käme 0 heraus. Ohne Zinsen bleibt das Guthaben aber gleich.`], [r`K\cdot(1+p^n)`, `Bei ${m('n=0')} käme das Doppelte heraus.`]], why: 'Keine Zeit und kein Zins: Beide Male ändert sich nichts.' },
  { level: 4, text: `Du fährst mit ${m('a')} hin und mit ${m('b')} dieselbe Strecke zurück. Gesucht ist die Durchschnittsgeschwindigkeit.`, right: r`\frac{2\cdot a\cdot b}{a+b}`, test: `Bei ${m('b=a')} muss ${m('a')} herauskommen. Bei ${m('b=0')} kommst du nie zurück, also 0.`, wrong: [[r`\frac{a+b}{2}`, `Bei ${m('b=0')} käme die halbe Geschwindigkeit heraus. Du kommst aber nie an.`], [r`\frac{a\cdot b}{a+b}`, `Bei ${m('b=a')} käme nur die Hälfte von ${m('a')} heraus.`], [r`2\cdot(a+b)`, `Bei ${m('b=a')} käme das Vierfache heraus.`]], why: 'Gleich schnell und gar nicht schnell: Das sind die beiden Fälle, die du sofort weißt.' },
  { level: 4, text: `Du drückst mit der Kraft ${m('F')} auf einen Hebel. Dein Arm ist ${m('a')} lang, der andere ${m('b')}. Gesucht ist die Kraft auf der anderen Seite.`, right: r`F\cdot\frac{a}{b}`, test: `Bei gleich langen Armen muss ${m('F')} herauskommen. Ein längerer Arm bei dir macht die Kraft größer.`, wrong: [[r`F\cdot\frac{b}{a}`, 'Mit einem längeren Arm käme weniger Kraft heraus. Beim Brecheisen ist es umgekehrt.'], [r`F\cdot(a-b)`, 'Bei gleich langen Armen käme 0 heraus. Eine Wippe überträgt die Kraft aber.'], [r`F\cdot a\cdot b`, 'Bei gleich langen Armen müsste genau die Kraft F herauskommen. Die Einheit passt auch nicht.']], why: 'Denk an die Wippe mit gleichen Armen und an das Brecheisen mit langem Griff.' },
  { level: 5, text: `Ein Ball wird mit der Geschwindigkeit ${m('v')} unter dem Winkel ${m(r`\alpha`)} geworfen. Gesucht ist, wie weit er fliegt.`, right: r`\frac{v^2\cdot\sin(2\cdot\alpha)}{g}`, test: 'Senkrecht nach oben (90 Grad) landet er wieder bei dir, flach am Boden (0 Grad) fliegt er gar nicht.', wrong: [[r`\frac{v^2\cdot\sin\alpha}{g}`, 'Senkrecht nach oben käme die größte Weite heraus. Der Ball fällt dir aber auf den Kopf.'], [r`\frac{v^2\cdot\cos\alpha}{g}`, 'Bei 0 Grad käme die größte Weite heraus. Am Boden entlang fliegt er aber nicht.'], [r`v^2\cdot\sin(2\cdot\alpha)\cdot g`, 'Auf dem Mond ist g kleiner. Dort müsste der Ball weiter fliegen, nicht kürzer.']], why: 'Senkrecht, waagerecht und auf dem Mond: Drei Fälle, die du dir vorstellen kannst.' },
  { level: 5, text: `Eine Hohlkugel hat außen den Radius ${m('R')} und innen ${m('r')}. Gesucht ist, wie viel Material sie hat.`, right: r`\frac{4}{3}\cdot\pi\cdot(R^3-r^3)`, test: `Bei ${m('r=0')} ist es eine volle Kugel, bei ${m('r=R')} ist nichts mehr da.`, wrong: [[r`\frac{4}{3}\cdot\pi\cdot(R^3+r^3)`, `Bei ${m('r=R')} ist kein Material mehr da, es muss 0 herauskommen.`], [r`4\cdot\pi\cdot(R^3-r^3)`, `Bei ${m('r=0')} käme das Dreifache der vollen Kugel heraus.`], [r`\frac{4}{3}\cdot\pi\cdot(R^2-r^2)`, 'Die Einheit passt nicht: Hier kommen Quadratmeter heraus, kein Volumen.']], why: 'Volle Kugel und hauchdünne Schale sind die Grenzfälle.' },
  { level: 5, text: `Ein Akku wird geladen, seine Spannung nähert sich ${m('U')}. Gesucht ist die Spannung nach der Zeit ${m('t')}, angefangen bei 0.`, right: r`U\cdot\left(1-e^{-\frac{t}{T}}\right)`, test: `Bei ${m('t=0')} muss 0 herauskommen, nach langer Zeit ${m('U')}.`, wrong: [[r`U\cdot e^{-\frac{t}{T}}`, `Bei ${m('t=0')} wäre er schon voll. Das ist das Entladen.`], [r`U\cdot\left(1+e^{-\frac{t}{T}}\right)`, `Bei ${m('t=0')} käme das Doppelte von ${m('U')} heraus.`], [r`U\cdot\frac{t}{T}`, 'Nach langer Zeit würde die Spannung immer weiter steigen.']], why: 'Anfang und Ende kennst du: leer und voll.' },
];
export const plausibleFormulaGen: Spec = {
  id: grGen('plausible-formula'),
  title: 'Formel an bekannten Fällen prüfen',
  skills: [grSkill('plausible')],
  next: 'So prüfst du jede Formel, die du nur noch halb im Kopf hast: Setz einen Fall ein, dessen Ergebnis du ohne Formel kennst, etwa 0, 1, zwei gleiche Werte oder sehr lange Zeit. In der Klausur kostet das zehn Sekunden.',
  difficulties: [2, 3, 4, 5],
  provokes: [grBug('implausible')],
  ...VALUES,
  makeCore(rng, d) {
    const c = rng.pick(atLevel(FORMULA_CHECKS, d));
    return choiceCore({
      instruction: c.text,
      question: 'Welche Formel kann als einzige stimmen? Setz einfache Fälle ein.',
      options: shuffle(rng, [{ text: m(c.right), correct: true, feedback: `Richtig. ${c.test}` }, ...c.wrong.map(([tex, why]) => ({ text: m(tex), correct: false, feedback: why, bug: grBug('implausible') }))]),
      explanation: `${c.test} ${c.why}`,
    });
  },
};

/* ── Neunerprobe ── */
export const digitSum = (n: number): number => [...String(Math.abs(n))].reduce((t, c) => t + Number(c), 0);
const sumTex = (n: number): string => `${[...String(n)].join('+')}=${digitSum(n)}`;
const rootText = (n: number): string => {
  const parts = [m(sumTex(n))];
  for (let s = digitSum(n); s > 9; s = digitSum(s)) parts.push(m(sumTex(s)));
  return `${parts.join(', ')}${n % 9 === 0 ? ', die 9 zählt als 0' : ''}`;
};
const LIMIT = 'Sind die Reste verschieden, ist sicher etwas falsch. Sind sie gleich, stimmt es meistens. Vertauschte Ziffern und verrutschte Nullen bemerkt die Probe nicht.';
const NEXT_NINE = `Mach die Probe nach jeder größeren Malaufgabe. ${LIMIT} Prüf deshalb zusätzlich mit einem Überschlag, ob die Größe passt.`;
export const ninesRootGen: Spec = {
  id: grGen('nines-root'),
  title: 'Neunerrest über die Quersumme',
  skills: [grSkill('nines')],
  next: 'Mit diesem Rest vergleichst du beide Seiten einer Rechnung. Kommt 0 heraus, weißt du nebenbei: Die Zahl ist durch 9 teilbar, das hilft beim Kürzen.',
  difficulties: [1, 2],
  provokes: [],
  ...VALUES,
  makeCore(rng, d) {
    const n = until(() => { const x = d === 1 ? rng.int(112, 998) : rng.int(12345, 98765); const s = digitSum(x); return s > 9 && s < 45 ? x : null; });
    const s = digitSum(n);
    return ask({
      instruction: `Bilde den Neunerrest von ${n}: Zähl die Ziffern zusammen, so lange, bis nur eine übrig ist. Eine 9 zählt als 0.`,
      find: [{ name: '\\text{Neunerrest}', value: n % 9, wrong: [[s, 'Das ist die erste Quersumme. Sie hat noch zwei Ziffern, zähl diese noch einmal zusammen.'], ...(n % 9 === 0 ? [[9, 'Fast: Eine 9 zählt als 0, denn die Zahl ist ohne Rest durch 9 teilbar.'] as const] : [])] }],
      hints: ['Neunen und Paare, die 9 ergeben, darfst du gleich weglassen.', `${m(sumTex(n))}. Von ${s} bildest du noch einmal die Quersumme.`],
      solution: `${rootText(n)}. Der Neunerrest ist ${n % 9}.`,
    });
  },
};
/** Falsches Ergebnis mit gleicher Endziffer, das bei der Probe auffällt. */
const slip = (rng: Rng, n: number, used: ReadonlySet<number>): number => until(() => { const x = n + rng.pick([-1, 1]) * rng.pick([10, 20, 30, 40, 50, 60, 70, 80, 100, 110, 200, 300]); return x > 0 && x % 9 !== n % 9 && !used.has(x) ? x : null; });
export const ninesCheckGen: Spec = {
  id: grGen('nines-check'),
  title: 'Malaufgabe mit der Neunerprobe prüfen',
  skills: [grSkill('nines')],
  difficulties: [2, 3, 4, 5],
  provokes: [],
  ...VALUES,
  makeCore(rng, d) {
    const [a, b] = until(() => { const [x, y] = d === 2 ? [rng.int(12, 49), rng.int(12, 49)] : d === 3 ? [rng.int(23, 98), rng.int(23, 98)] : [rng.int(112, 489), rng.int(23, 98)]; return x % 9 && y % 9 && x !== y && (d < 5 || /[1-8]/.test(String(x * y).slice(1, -1))) ? [x, y] : null; });
    const p = a * b;
    const left = (a % 9) * (b % 9);
    const L = left % 9;
    if (d === 5) {
      const text = String(p);
      const at = until(() => { const i = rng.int(1, text.length - 2); const c = Number(text[i]); return c > 0 && c < 9 ? i : null; });
      const shown = `${text.slice(0, at)}\\square ${text.slice(at + 1)}`;
      const rest = digitSum(p) - Number(text[at]);
      return { ...ask({
        instruction: `Eine Ziffer ist verwischt: ${m(`${a}\\cdot ${b}=${shown}`)}. Finde sie mit der Neunerprobe, ohne die Aufgabe auszurechnen.`,
        find: [{ name: '\\text{Ziffer}', value: Number(text[at]), wrong: [[L, `Das ist der Neunerrest des ganzen Ergebnisses. Die anderen Ziffern bringen schon etwas mit.`]] }],
        hints: ['Beide Seiten müssen denselben Neunerrest haben.', `Links ist der Rest ${L}. Die sichtbaren Ziffern ergeben ${rest}, also Rest ${rest % 9}.`],
        solution: `Von Rest ${rest % 9} bis Rest ${L} fehlt ${text[at]}. Zur Probe: ${m(`${a}\\cdot ${b}=${p}`)}.`,
      }), next: 'Genau so funktionieren Prüfziffern, zum Beispiel in der IBAN: Eine Ziffer ist so gewählt, dass ein fester Rest herauskommt. Tippst du eine falsch, fällt es sofort auf.' };
    }
    const wrong = rng.chance(0.5);
    const claim = wrong ? slip(rng, p, new Set()) : p;
    const R = claim % 9;
    return { ...ask({
      instruction: `Jemand hat ${m(`${a}\\cdot ${b}=${claim}`)} ausgerechnet. Prüf es mit der Neunerprobe. Welcher Rest gehört zur linken Seite, welcher zum Ergebnis?`,
      find: [
        { name: '\\text{links}', value: L, wrong: [[left, 'Bilde auch vom Produkt der beiden Reste noch einmal die Quersumme.'], [(a + b) % 9, 'Hier wird malgenommen. Also nimmst du auch die Reste mal.'], ...(L === 0 ? [[9, 'Eine 9 zählt als 0.'] as const] : [])] },
        { name: '\\text{Ergebnis}', value: R, wrong: [[digitSum(claim), 'Bilde die Quersumme, bis nur eine Ziffer übrig ist.'], ...(R === 0 ? [[9, 'Eine 9 zählt als 0.'] as const] : [])] },
      ],
      hints: ['Bilde zuerst den Neunerrest jeder Zahl. Links nimmst du die beiden Reste mal.', `${a} hat Rest ${a % 9}, ${b} hat Rest ${b % 9}. ${m(`${a % 9}\\cdot ${b % 9}=${left}`)}.`],
      solution: wrong ? `Links ${L}, rechts ${R}. Die Reste sind verschieden, das Ergebnis ist sicher falsch. Richtig wäre ${p}.` : `Links ${L}, rechts ${R}. Die Reste sind gleich, das Ergebnis besteht die Probe.`,
    }), next: NEXT_NINE };
  },
};
export const ninesPickGen: Spec = {
  id: grGen('nines-pick'),
  title: 'Welches Ergebnis besteht die Neunerprobe?',
  skills: [grSkill('nines')],
  next: NEXT_NINE,
  difficulties: [2, 3, 4],
  provokes: [],
  ...VALUES,
  makeCore(rng, d) {
    const [a, b] = until(() => { const [x, y] = d === 2 ? [rng.int(23, 59), rng.int(12, 39)] : d === 3 ? [rng.int(34, 98), rng.int(34, 98)] : [rng.int(212, 789), rng.int(34, 98)]; return x % 9 && y % 9 && x !== y ? [x, y] : null; });
    const p = a * b;
    const used = new Set([p]);
    const others = [0, 0, 0].map(() => { const x = slip(rng, p, used); used.add(x); return x; });
    const L = p % 9;
    return choiceCore({
      instruction: `Wie viel ist ${m(`${a}\\cdot ${b}`)}? Alle Vorschläge haben dieselbe letzte Ziffer.`,
      question: 'Welches Ergebnis besteht als einziges die Neunerprobe?',
      options: shuffle(rng, [{ text: m(String(p)), correct: true, feedback: `Richtig. Links Rest ${L}, rechts auch.` }, ...others.map((x) => ({ text: m(String(x)), correct: false, feedback: `Hier ist der Rest ${x % 9}, links ist er ${L}.` }))]),
      explanation: `${a} hat Rest ${a % 9}, ${b} hat Rest ${b % 9}. ${m(`${a % 9}\\cdot ${b % 9}=${(a % 9) * (b % 9)}`)}, also Rest ${L}.`,
    });
  },
};
export const CHECK_GENERATORS: readonly Spec[] = [unitFormulaGen, unitResultGen, plausiblePickGen, plausibleFormulaGen, ninesRootGen, ninesCheckGen, ninesPickGen];
