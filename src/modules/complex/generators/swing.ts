/** Differenzialgleichungen 2. Ordnung, freie, gedämpfte und erzwungene Schwingung, Systeme. */
import { dec } from '@core/learning/generator/ask';
import { shuffle } from '@core/learning/generator/choice';
import { cxBug as B, cxGen, cxSkill } from '../ids';
import { ALL, ask, choose, flip, m, nz, signed, type Spec, until, VALUES, z } from './common';

const S = (s: string) => [cxSkill(s)];
const option = (text: string, correct: boolean, feedback: string, bug?: ReturnType<typeof B>) => ({ text: m(text), correct, feedback, ...(bug ? { bug } : {}) });
/** e^(kx) */
const ex = (k: number, x = 'x'): string => (k === 0 ? '' : `e^{${k === 1 ? '' : k === -1 ? '-' : k}${x}}`);
const wave = (w: number, x = 'x'): string => (w === 1 ? x : `${w}${x}`);
/** y'' + p·y' + q·y = 0 */
export const ode2 = (p: number, q: number, right = '0'): string => `y''${signed(p, "y'")}${signed(q, 'y')}=${right}`;
/** Allgemeine Lösung zu λ = a ± b·i. */
const swing = (a: number, w: number): string => (a === 0 ? `y=C_1\\cos(${wave(w)})+C_2\\sin(${wave(w)})` : `y=${ex(a)}\\cdot\\left(C_1\\cos(${wave(w)})+C_2\\sin(${wave(w)})\\right)`);
const two = (r: number, s: number): string => `y=${r === 0 ? 'C_1' : `C_1${ex(r)}`}+${s === 0 ? 'C_2' : `C_2${ex(s)}`}`;

export const secondRoots: Spec = {
  id: cxGen('second-roots'), title: 'Charakteristische Gleichung lösen', skills: S('second-order'), difficulties: [1, 2, 3, 4], provokes: [], ...VALUES,
  makeCore(rng, d) {
    if (d === 4) { const [a, w] = [nz(rng, -5, 5), rng.int(1, 8)]; return ask({
      instruction: `Setz ${m('y=e^{\\lambda x}')} in ${m(ode2(-2 * a, a * a + w * w))} ein. Heraus kommt ${m('\\lambda=a\\pm bi')}. Wie groß sind a und b (b positiv)?`,
      find: [{ name: 'a', value: a, wrong: [[-a, 'Achte auf das Vorzeichen in der pq-Formel.'], [2 * a, 'In der pq-Formel steht die Hälfte.']] }, { name: 'b', value: w, wrong: [[w * w, 'Zieh noch die Wurzel.']] }],
      hints: ['Aus y″ wird λ², aus y′ wird λ, aus y wird 1.', `${m(`\\lambda^2${signed(-2 * a, '\\lambda ')}+${a * a + w * w}=0`)}, unter der Wurzel steht ${m(`-${w * w}`)}.`],
      solution: `${m(`\\lambda=${a}\\pm ${w === 1 ? '' : w}i`)}. Es gibt eine Schwingung.`,
    }); }
    const [r, s] = until(() => { const [x, y] = d === 1 ? [rng.int(1, 6), rng.int(1, 6)] : d === 2 ? [nz(rng, -7, 7), nz(rng, -7, 7)] : [nz(rng, -8, 8), 0]; return x === y || (d === 2 && x === -y) ? null : [Math.min(x, y), Math.max(x, y)]; });
    const [p, q] = [-(r + s), r * s];
    return ask({
      instruction: `Setz ${m('y=e^{\\lambda x}')} in ${m(ode2(p, q))} ein. Welche zwei Zahlen λ kommen heraus? Die kleinere zuerst.`,
      find: [{ name: '\\lambda_1', value: r, wrong: [[-s, 'Die Vorzeichen sind vertauscht.'], [s, 'Die kleinere zuerst.']] }, { name: '\\lambda_2', value: s, wrong: [[-r, 'Die Vorzeichen sind vertauscht.'], [r, 'Hier kommt die größere hin.']] }],
      hints: ['Aus y″ wird λ², aus y′ wird λ, aus y wird 1.', q ? `${m(`\\lambda^2${signed(p, '\\lambda ')}${signed(q)}=0`)}. Summe ${r + s}, Produkt ${q}.` : `${m(`\\lambda^2${signed(p, '\\lambda ')}=0`)}, klammere λ aus.`],
      solution: `${r} und ${s}, also ${m(two(r, s))}.`,
    });
  },
};
export const secondForm: Spec = {
  id: cxGen('second-form'), title: 'Welche Lösung gehört dazu?', skills: S('second-order'), difficulties: ALL, provokes: [B('double-root'), B('parts-swapped')], ...VALUES,
  makeCore(rng, d) {
    const kind = d === 1 ? 0 : d === 2 ? 1 : d === 3 ? 2 : d === 5 ? rng.int(1, 2) : rng.int(0, 2);
    const a = d === 5 ? rng.int(1, 9) : -rng.int(1, 5);
    const ask4 = (eq: string, options: Parameters<typeof choose>[0]['options'], explanation: string) => choose({ instruction: `Welche allgemeine Lösung hat ${m(eq)}?`, options: shuffle(rng, options), explanation });
    if (kind === 0) { const [r, s] = until(() => { const [x, y] = [nz(rng, -5, 5), nz(rng, -5, 5)]; return x === y || x === -y ? null : [Math.min(x, y), Math.max(x, y)]; }); return ask4(ode2(-(r + s), r * s), [
      option(two(r, s), true, `Richtig: λ ist ${r} oder ${s}.`),
      option(two(-s, -r), false, 'Die Vorzeichen in den Hochzahlen sind vertauscht. Setz zur Probe eine davon ein.'),
      option(`y=C\\cdot ${ex(r)}`, false, 'Das ist nur ein Teil. Bei Ordnung 2 gehören immer zwei Konstanten dazu.'),
      option(`y=(C_1+C_2x)\\cdot ${ex(r)}`, false, 'Das x davor brauchst du nur, wenn beide λ gleich sind.'),
    ], `${m(`\\lambda^2${signed(-(r + s), '\\lambda ')}${signed(r * s)}=0`)} hat die Lösungen ${r} und ${s}. Zu jeder gehört eine e-Funktion.`); }
    if (kind === 1) return ask4(ode2(-2 * a, a * a), [
      option(`y=(C_1+C_2x)\\cdot ${ex(a)}`, true, `Richtig: λ ist zweimal ${a}, deshalb kommt ein x dazu.`),
      option(`y=C_1${ex(a)}+C_2${ex(a)}`, false, 'Beide Teile sind gleich, das ist in Wahrheit nur eine Konstante. Die zweite Lösung bekommt ein x davor.', B('double-root')),
      option(two(-Math.abs(a), Math.abs(a)), false, `λ ist zweimal ${a}, nicht einmal plus und einmal minus.`),
      option(swing(0, Math.abs(a)), false, 'Schwingen würde es nur, wenn unter der Wurzel ein Minus steht.'),
    ], `${m(`(\\lambda${signed(-a)})^2=0`)}: zweimal dieselbe Lösung. Dann heißt die zweite Funktion ${m(`x\\cdot ${ex(a)}`)}.`);
    const w = until(() => { const x = rng.int(2, 7); return x === Math.abs(a) ? null : x; });
    const b = d === 3 && rng.chance(0.35) ? 0 : a;
    if (b === 0) return ask4(ode2(0, w * w), [
      option(swing(0, w), true, `Richtig: ${m(`\\lambda=\\pm ${w}i`)}, eine Schwingung ohne Dämpfung.`),
      option(two(-w, w), false, `Aus ${m(`\\lambda^2=-${w * w}`)} folgt ${m(`\\pm ${w}i`)}, nicht ${m(`\\pm ${w}`)}.`, B('minus-lost')),
      option(swing(0, w * w), false, 'Zieh noch die Wurzel aus der Zahl vor y.'),
      option(`y=(C_1+C_2x)\\cdot ${ex(w)}`, false, 'Das wäre der Fall mit zwei gleichen Lösungen.'),
    ], `${m(`\\lambda^2=-${w * w}`)}, also ${m(`\\lambda=\\pm ${w}i`)}. Ohne Realteil gibt es keine e-Funktion davor.`);
    return ask4(ode2(-2 * a, a * a + w * w), [
      option(swing(a, w), true, `Richtig: ${m(`\\lambda=${a}\\pm ${w}i`)}.`),
      option(swing(w, Math.abs(a)), false, 'Vertauscht: Der Realteil gehört in die e-Funktion, der Teil mit i in Sinus und Kosinus.', B('parts-swapped')),
      option(swing(-a, w), false, 'Das Vorzeichen in der e-Funktion ist verdreht. Setz in die pq-Formel ein.'),
      option(two(a - w, a + w), false, 'Unter der Wurzel steht ein Minus. Es kommen keine zwei reellen Zahlen heraus.', B('minus-lost')),
    ], `${m(`\\lambda=${a}\\pm\\sqrt{${a * a}-${a * a + w * w}}=${a}\\pm ${w}i`)}. Realteil in die e-Funktion, die Zahl vor i in Sinus und Kosinus.`);
  },
};
export const secondInitial: Spec = {
  id: cxGen('second-initial'), title: 'Zwei Startwerte einsetzen', skills: S('second-order'), difficulties: [2, 3, 4, 5], provokes: [], ...VALUES,
  makeCore(rng, d) {
    const [C, D] = d === 2 ? [rng.int(1, 9), rng.int(1, 9)] : [nz(rng, -6, 6), nz(rng, -6, 6)];
    if (d <= 3) { const [r, s] = until(() => { const [x, y] = d === 2 ? [rng.int(1, 5), rng.int(1, 5)] : [nz(rng, -4, 4), nz(rng, -4, 4)]; return x === y ? null : [x, y]; }); return ask({
      instruction: `Es ist ${m(two(r, s))}. Am Anfang gilt ${m(`y(0)=${C + D}`)} und ${m(`y'(0)=${r * C + s * D}`)}. Wie groß sind die beiden Konstanten?`,
      find: [{ name: 'C_1', value: C, wrong: [[D, 'Die beiden sind vertauscht.']] }, { name: 'C_2', value: D, wrong: [[C, 'Die beiden sind vertauscht.']] }],
      hints: ['Setz x = 0 in y und in y′ ein. e hoch 0 ist 1.', `${m(`C_1+C_2=${C + D}`)} und ${m(`${r === 1 ? '' : r === -1 ? '-' : r}C_1${signed(s, 'C_2')}=${r * C + s * D}`)}.`],
      solution: `${m(`C_1=${C}`)}, ${m(`C_2=${D}`)}.`,
    }); }
    if (d === 4) { const w = rng.int(2, 6); return ask({
      instruction: `Es ist ${m(swing(0, w))}. Am Anfang gilt ${m(`y(0)=${C}`)} und ${m(`y'(0)=${w * D}`)}. Wie groß sind die Konstanten?`,
      find: [{ name: 'C_1', value: C }, { name: 'C_2', value: D, wrong: [[w * D, `Beim Ableiten kommt noch die ${w} nach vorn. Teil dadurch.`]] }],
      hints: ['Bei x = 0 ist der Kosinus 1 und der Sinus 0. Beim Ableiten tauschen sie die Rollen.', `${m(`y'(0)=${w}\\cdot C_2`)}.`],
      solution: `${m(`C_1=${C}`)}, ${m(`C_2=\\frac{${w * D}}{${w}}=${D}`)}.`,
    }); }
    const [a, w] = [-rng.int(1, 4), rng.int(2, 5)];
    return ask({
      instruction: `Es ist ${m(swing(a, w))}. Am Anfang gilt ${m(`y(0)=${C}`)} und ${m(`y'(0)=${a * C + w * D}`)}. Wie groß sind die Konstanten?`,
      find: [{ name: 'C_1', value: C }, { name: 'C_2', value: D, wrong: [[{ num: a * C + w * D, den: w }, 'Produktregel: Auch die e-Funktion wird abgeleitet, das bringt noch einen Teil mit C₁.']] }],
      hints: ['Leite mit der Produktregel ab und setz dann x = 0 ein.', `${m(`y'(0)=${a}\\cdot C_1+${w}\\cdot C_2`)}.`],
      solution: `${m(`${a}\\cdot ${C < 0 ? `(${C})` : C}+${w}\\cdot C_2=${a * C + w * D}`)}, also ${m(`C_2=${D}`)}.`,
    });
  },
};

const tone = (a: number, w: number): string => `${a === 0 ? '' : `${ex(a, 't')}\\cdot`}\\cos(${wave(w, 't')})`;
export const vibrationRead: Spec = {
  id: cxGen('vibration-read'), title: 'Dämpfung und Tempo ablesen', skills: S('vibration'), difficulties: [1, 2, 3, 4], provokes: [B('parts-swapped')], ...VALUES,
  makeCore(rng, d) {
    const [k, w] = until(() => { const [x, y] = d === 2 ? [rng.int(1, 3), rng.int(2, 6)] : [rng.int(1, 8), rng.int(2, 12)]; return x === y ? null : [x, y]; });
    if (d === 1) return ask({
      instruction: `Eine Feder schwingt nach ${m(ode2(0, w * w))}. Wie groß ist ihr Tempo ω (in Bogenmaß je Sekunde)?`,
      find: [{ name: '\\omega', value: w, wrong: [[w * w, 'Zieh noch die Wurzel aus der Zahl vor y.']] }],
      hints: ['Ohne y′ gibt es keine Dämpfung.', `${m(`\\omega^2=${w * w}`)}.`],
      solution: `${m(`\\omega=\\sqrt{${w * w}}=${w}`)}. Eine volle Schwingung dauert ${m(`\\frac{2\\pi}{${w}}`)} Sekunden.`,
    });
    const right = `${m(ode2(2 * k, k * k + w * w))}`;
    if (d === 2 || d === 3) return ask({
      instruction: `Ein Stoßdämpfer folgt ${right}. Die Lösung ist ${m('e^{-\\delta t}\\cdot(\\ldots\\cos(\\omega t)\\ldots)')}. Wie groß sind Dämpfung δ und Tempo ω?`,
      find: [{ name: '\\delta', value: k, wrong: [[2 * k, 'Vor y′ steht das Doppelte der Dämpfung.'], [w, 'Das ist das Tempo. Die Dämpfung kommt aus der Zahl vor y′.', B('parts-swapped')], [-k, 'Das Minus steht schon in der Hochzahl. δ selbst ist positiv.']] }, { name: '\\omega', value: w, wrong: [[k, 'Das ist die Dämpfung.', B('parts-swapped')], [w * w, 'Zieh noch die Wurzel.'], [{ num: Math.round(Math.sqrt(k * k + w * w) * 1000), den: 1000 }, 'Das wäre das Tempo ohne Dämpfung. Die Dämpfung macht es langsamer.']] }],
      hints: ['Lös die charakteristische Gleichung. Der Realteil dämpft, der Teil mit i schwingt.', `${m(`\\lambda=-${k}\\pm\\sqrt{${k * k}-${k * k + w * w}}`)}.`],
      solution: `${m(`\\lambda=-${k}\\pm ${w}i`)}: Es klingt mit ${m(ex(-k, 't'))} ab und schwingt mit ${m(`\\cos(${wave(w, 't')})`)}.`,
    });
    return ask({
      instruction: `Du siehst eine Schwingung ${m(`y=${tone(-k, w)}`)}. Sie löst ${m("y''+p\\,y'+q\\,y=0")}. Wie heißen p und q?`,
      find: [{ name: 'p', value: 2 * k, wrong: [[k, 'Vor y′ steht das Doppelte der Dämpfung.'], [-2 * k, 'Gedämpft wird es nur mit plus vor y′.']] }, { name: 'q', value: k * k + w * w, wrong: [[w * w, 'Die Dämpfung steckt auch in q.'], [w * w - k * k, 'Aus i² wird −1, dadurch wird aus dem Minus ein Plus.', B('i-squared')]] }],
      hints: [`Die Lösungen sind ${m(`\\lambda=-${k}\\pm ${w}i`)}.`, 'Vieta: Summe der Lösungen ist −p, ihr Produkt ist q.'],
      solution: `${m(ode2(2 * k, k * k + w * w))}.`,
    });
  },
};
export const vibrationCase: Spec = {
  id: cxGen('vibration-case'), title: 'Schwingt es oder kriecht es?', skills: S('vibration'), difficulties: [1, 2, 3], provokes: [], ...VALUES,
  makeCore(rng, d) {
    const w0 = rng.int(2, 9);
    const kind = d === 1 ? rng.pick(['free', 'swing'] as const) : rng.pick(['swing', 'limit', 'creep'] as const);
    const p = kind === 'free' ? 0 : kind === 'limit' ? 2 * w0 : kind === 'swing' ? rng.int(1, 2 * w0 - 1) : 2 * w0 + rng.int(1, 8);
    const T = { free: 'Es schwingt immer gleich weit weiter.', swing: 'Es schwingt und wird dabei immer schwächer.', limit: 'Es geht am schnellsten zurück und schwingt gerade nicht mehr.', creep: 'Es kriecht langsam zurück, ohne zu schwingen.' };
    const mass = d === 3 ? rng.int(2, 5) : 1;
    const eq = mass === 1 ? ode2(p, w0 * w0) : `${mass}y''${signed(p * mass, "y'")}+${w0 * w0 * mass}y=0`;
    const first = mass === 1 ? '' : `Geteilt durch ${mass}: ${m(ode2(p, w0 * w0))}. `;
    const why = { free: 'Ohne y′ bremst nichts.', swing: `${m(`${p}^2=${p * p}`)} ist kleiner als ${m(`4\\cdot ${w0 * w0}=${4 * w0 * w0}`)}, unter der Wurzel steht ein Minus.`, limit: `${m(`${p}^2=4\\cdot ${w0 * w0}`)}, die Wurzel ist genau 0. Das heißt aperiodischer Grenzfall.`, creep: `${m(`${p}^2=${p * p}`)} ist größer als ${m(`4\\cdot ${w0 * w0}=${4 * w0 * w0}`)}, es gibt zwei reelle Hochzahlen.` };
    return choose({
      instruction: `Eine Tür mit Feder und Dämpfer folgt ${m(eq)}. Du lenkst sie aus und lässt los.`,
      question: 'Was passiert?',
      options: (Object.keys(T) as (keyof typeof T)[]).map((k) => ({ text: T[k], correct: k === kind, feedback: k === kind ? `Richtig. ${first}${why[kind]}` : `${first}Vergleich ${m('p^2')} mit ${m('4q')}. ${why[kind]}` })),
      explanation: `${first}${why[kind]}`,
    });
  },
};
export const vibrationMass: Spec = {
  id: cxGen('vibration-mass'), title: 'Masse, Feder, Dämpfer', skills: S('vibration'), difficulties: [2, 3, 5], provokes: [], ...VALUES,
  makeCore(rng, d) {
    const [mass, w] = [rng.int(2, 9), rng.int(2, 9)];
    const c = mass * w * w;
    if (d === 2) return ask({
      instruction: `An einer Feder mit ${c} N/m hängt ein Gewicht von ${mass} kg. Mit welchem Tempo ω schwingt es (in 1/s)?`,
      find: [{ name: '\\omega', value: w, wrong: [[w * w, 'Zieh noch die Wurzel.'], [c * mass, 'Federkraft durch Masse, nicht mal.']] }],
      hints: [`${m("m\\,y''+c\\,y=0")}, geteilt durch die Masse.`, `${m(`\\omega^2=\\frac{${c}}{${mass}}=${w * w}`)}.`],
      solution: `${m(`\\omega=\\sqrt{${w * w}}=${w}`)}. Eine Schwingung dauert ungefähr ${dec(Math.round((2 * Math.PI * 100) / w) / 100).replace('{,}', ',')} Sekunden.`,
    });
    if (d === 3) return ask({
      instruction: `Eine Tür hat ${m(`${mass}y''+d\\cdot y'+${c}y=0`)}. Bei welchem d geht sie am schnellsten zu, ohne zu schwingen?`,
      find: [{ name: 'd', value: 2 * mass * w, wrong: [[2 * w, `Die Gleichung ist noch nicht durch ${mass} geteilt.`], [mass * w, 'In der pq-Formel steht die Hälfte. Es fehlt noch ein Faktor 2.']] }],
      hints: ['Gesucht ist der Grenzfall: Unter der Wurzel steht genau 0.', `${m(`d^2=4\\cdot ${mass}\\cdot ${c}=${4 * mass * c}`)}.`],
      solution: `${m(`d=\\sqrt{${4 * mass * c}}=${2 * mass * w}`)}. Kleiner: Sie pendelt nach. Größer: Sie kriecht.`,
    });
    const k = until(() => { const x = rng.int(1, 6); return x === w ? null : x; });
    const [dd, cc] = [2 * k * mass, mass * (k * k + w * w)];
    return ask({
      instruction: `Ein Fahrwerk folgt ${m(`${mass}y''+${dd}y'+${cc}y=0`)}. Wie groß sind Dämpfung δ und Tempo ω der Schwingung?`,
      find: [{ name: '\\delta', value: k, wrong: [[2 * k, 'Vor y′ steht das Doppelte der Dämpfung.'], [mass * k, `Teil die Gleichung zuerst durch ${mass}.`], [w, 'Vertauscht: Das ist das Tempo.', B('parts-swapped')]] }, { name: '\\omega', value: w, wrong: [[k, 'Vertauscht: Das ist die Dämpfung.', B('parts-swapped')], [w * w, 'Zieh noch die Wurzel.']] }],
      hints: [`Teil zuerst alles durch ${mass}.`, `${m(ode2(2 * k, k * k + w * w))}, also ${m(`\\lambda=-${k}\\pm\\sqrt{${k * k}-${k * k + w * w}}`)}.`],
      solution: `${m(`\\lambda=${z(-k, w).replace('+', '\\pm ')}`)}.`,
    });
  },
};

export const forcedAnsatz: Spec = {
  id: cxGen('forced-ansatz'), title: 'Welcher Ansatz passt?', skills: S('forced'), difficulties: [1, 2, 3, 4], provokes: [B('resonance-ansatz')], ...VALUES,
  makeCore(rng, d) {
    const w = rng.int(2, 9);
    const s = rng.int(2, 9);
    const hit = d === 2 || (d === 4 && rng.chance(0.5));
    const v = hit ? w : until(() => { const x = rng.int(1, 9); return x === w ? null : x; });
    const damped = d === 3;
    const f = rng.pick(['\\cos', '\\sin'] as const);
    const eq = ode2(damped ? rng.int(1, 6) : 0, w * w, `${s}${f}(${wave(v)})`);
    const both = `y_p=A\\cos(${wave(v)})+B\\sin(${wave(v)})`;
    const xt = `y_p=x\\cdot\\left(A\\cos(${wave(v)})+B\\sin(${wave(v)})\\right)`;
    return choose({
      instruction: `Welcher Ansatz passt zu ${m(eq)}?`,
      options: shuffle(rng, [
        option(hit ? xt : both, true, hit ? 'Richtig. Der Antrieb trifft genau den Eigentakt, deshalb kommt ein x davor.' : 'Richtig. Der Ansatz schwingt im Takt des Antriebs.'),
        option(hit ? both : xt, false, hit ? 'Dieser Ansatz steckt schon in der freien Lösung. Eingesetzt käme links 0 heraus.' : `Ein x davor brauchst du nur, wenn der Antrieb den Eigentakt ${w} trifft${damped ? ' und nichts dämpft' : ''}.`, B('resonance-ansatz')),
        ...(hit ? [option(`y_p=A\\cdot e^{${v}x}`, false, 'Eine e-Funktion schwingt nicht. Der Ansatz sieht so aus wie die rechte Seite.')] : [option(`y_p=A\\cos(${wave(w)})+B\\sin(${wave(w)})`, false, 'Das ist der Eigentakt. Auf Dauer schwingt es aber im Takt des Antriebs.')]),
        option(`y_p=A\\cdot x+B`, false, 'Das passt zu einer rechten Seite mit x. Hier steht eine Schwingung.'),
      ]),
      explanation: hit ? `Der Eigentakt ist ${m(`\\sqrt{${w * w}}=${w}`)}, der Antrieb auch. Das ist Resonanz, also ein x davor.` : `Rechts schwingt es mit ${v}. Der Ansatz schwingt genauso, mit Kosinus und Sinus, weil beim Ableiten beides entsteht.`,
    });
  },
};
export const forcedValues: Spec = {
  id: cxGen('forced-values'), title: 'Wie weit schwingt es auf Dauer?', skills: S('forced'), difficulties: ALL, provokes: [B('derive-twice')], ...VALUES,
  makeCore(rng, d) {
    if (d <= 2) {
      const [w, v] = until(() => { const [x, y] = [rng.int(1, 6), rng.int(1, d === 1 ? 3 : 6)]; return x === y ? null : [x, y]; });
      const A = nz(rng, -5, 6);
      const f = rng.pick(['\\cos', '\\sin'] as const);
      const s = A * (w * w - v * v);
      return ask({
        instruction: `Setz ${m(`y_p=A\\cdot ${f}(${wave(v)})`)} in ${m(ode2(0, w * w, `${s}${f}(${wave(v)})`))} ein. Wie groß ist A?`,
        find: [{ name: 'A', value: A, wrong: [...(v > 1 && w * w !== v ? [[{ num: s, den: w * w - v }, `Zweimal ableiten bringt ${m(`${v}^2=${v * v}`)} nach vorn.`, B('derive-twice')] as const] : []), [{ num: s, den: w * w + v * v }, 'Zweimal abgeleitet kommt ein Minus dazu.'], [{ num: s, den: w * w }, 'y″ fehlt noch in der Rechnung.']] }],
        hints: [`${m(`y_p''=-${v * v === 1 ? '' : v * v}A\\cdot ${f}(${wave(v)})`)}.`, `${m(`(${w * w}-${v * v})\\cdot A=${s}`)}.`],
        solution: `${m(`${w * w - v * v}\\cdot A=${s}`)}, also ${m(`A=${A}`)}. Der Ausschlag ist auf Dauer ${Math.abs(A)}.`,
      });
    }
    if (d <= 4) {
      const [A, D, v, p, q] = [nz(rng, -4, 4), nz(rng, -4, 4), d === 3 ? 1 : rng.int(2, 4), rng.int(1, 5), rng.int(1, 9)];
      const [P, R] = [(q - v * v) * A + p * v * D, (q - v * v) * D - p * v * A];
      const side = [P ? `${P === 1 ? '' : P === -1 ? '-' : P}\\cos(${wave(v)})` : '', R ? `${P ? signed(R, `\\sin(${wave(v)})`) : `${R === 1 ? '' : R === -1 ? '-' : R}\\sin(${wave(v)})`}` : ''].join('') || '0';
      if (side === '0') return forcedValues.makeCore(rng, d, undefined as never);
      const k = q - v * v;
      return ask({
        instruction: `Setz ${m(`y_p=A\\cos(${wave(v)})+B\\sin(${wave(v)})`)} in ${m(ode2(p, q, side))} ein und vergleiche. Wie groß sind A und B?`,
        find: [{ name: 'A', value: A, wrong: [[D, 'A und B sind vertauscht.']] }, { name: 'B', value: D, wrong: [[A, 'A und B sind vertauscht.']] }],
        hints: ['Leite zweimal ab und sortiere: alles mit Kosinus, alles mit Sinus.', `Kosinus: ${m(`${k}A${signed(p * v, 'B')}=${P}`)}, Sinus: ${m(`${k}B${signed(-p * v, 'A')}=${R}`)}.`],
        solution: `${m(`A=${A}`)}, ${m(`B=${D}`)}.`,
      });
    }
    const [w, A] = [rng.int(1, 6), rng.int(1, 8)];
    const s = 2 * w * A;
    return ask({
      instruction: `Der Antrieb trifft den Eigentakt: ${m(ode2(0, w * w, `${s}\\cos(${wave(w)})`))}. Setz ${m(`y_p=A\\cdot x\\cdot\\sin(${wave(w)})`)} ein. Wie groß ist A?`,
      find: [{ name: 'A', value: A, wrong: [[2 * A, 'Es fehlt noch die 2 aus der Produktregel.'], [s, `Teil noch durch ${2 * w}.`]] }],
      hints: ['Zweimal mit der Produktregel ableiten. Alles mit x hebt sich gegen den Term mit y weg.', `Übrig bleibt ${m(`2\\cdot ${w}\\cdot A=${s}`)}.`],
      solution: `${m(`A=\\frac{${s}}{${2 * w}}=${A}`)}. Das x davor heißt: Der Ausschlag wächst immer weiter, bis etwas bricht.`,
    });
  },
};
export const forcedMeaning: Spec = {
  id: cxGen('forced-meaning'), title: 'Resonanz erkennen', skills: S('forced'), difficulties: [1, 2, 3], provokes: [], ...VALUES,
  makeCore(rng, d) {
    const [w, mass] = [rng.int(3, 12), rng.int(2, 9)];
    const c = mass * w * w;
    const text = rng.pick([['Eine Waschmaschine', 'Trommel'], ['Ein Ventilator auf Federn', 'Flügel'], ['Ein Motor auf Gummifüßen', 'Welle']] as const);
    if (d === 1) return ask({
      instruction: `${text[0]} schwingt nach ${m(ode2(0, w * w))}, wenn man dagegenstößt. Bei welchem Antriebstempo ω (in 1/s) wird es gefährlich?`,
      find: [{ name: '\\omega', value: w, wrong: [[w * w, 'Zieh noch die Wurzel aus der Zahl vor y.']] }],
      hints: ['Gefährlich ist der Eigentakt.', `${m(`\\omega=\\sqrt{${w * w}}`)}.`],
      solution: `Bei ${m(`\\omega=${w}`)} trifft jeder Schubs im richtigen Moment, der Ausschlag wächst immer weiter.`,
    });
    if (d === 2) return ask({
      instruction: `${text[0]} wiegt ${mass} kg und steht auf Federn mit zusammen ${c} N/m. Bei welchem Tempo ω der ${text[1]} (in 1/s) droht Resonanz?`,
      find: [{ name: '\\omega', value: w, wrong: [[w * w, 'Zieh noch die Wurzel.']] }],
      hints: [`${m('\\omega=\\sqrt{\\frac{c}{m}}')}.`, `${m(`\\sqrt{\\frac{${c}}{${mass}}}=\\sqrt{${w * w}}`)}.`],
      solution: `${m(`\\omega=${w}`)}.`,
    });
    const u = w * 2;
    return ask({
      instruction: `${text[0]} wiegt ${mass} kg und kommt bei ${m(`\\omega=${w}`)} in Resonanz. Du willst die Resonanz auf ${m(`\\omega=${u}`)} verschieben. Welche Federhärte (in N/m) brauchst du?`,
      find: [{ name: 'c', value: mass * u * u, wrong: [[2 * c, 'Das Tempo geht im Quadrat ein. Doppeltes Tempo braucht vierfache Härte.'], [u * u, 'Nimm noch mal die Masse.']] }],
      hints: [`${m('c=m\\cdot\\omega^2')}.`, `${m(`${mass}\\cdot ${u}^2`)}.`],
      solution: `${m(`${mass}\\cdot ${u * u}=${mass * u * u}`)} N/m, das Vierfache von vorher.`,
    });
  },
};

/** x' = a·x + b·y, y' = c·x + e·y mit gewählten Eigenwerten. */
const row = (p: number, q: number): string => (p ? `${p === 1 ? '' : p === -1 ? '-' : p}x${q ? signed(q, 'y') : ''}` : `${q === 1 ? '' : q === -1 ? '-' : q}y`);
const matrix = (a: number, b: number, c: number, e: number): string => `x'=${row(a, b)},\\quad y'=${row(c, e)}`;
export const systemEigen: Spec = {
  id: cxGen('system-eigen'), title: 'Eigenwerte eines Systems', skills: S('system'), difficulties: [1, 2, 3, 4], provokes: [], ...VALUES,
  makeCore(rng, d) {
    const [a, b, c, e, l1, l2] = until(() => {
      const R = d === 2 ? 3 : d === 3 ? 6 : 9;
      const k = nz(rng, -5, 5);
      const [x, v] = d === 1 ? [k, k] : [nz(rng, -R, R), nz(rng, -R, R)];
      const p = d === 1 ? rng.int(1, 4) : nz(rng, -R, R);
      const q = d === 1 ? p : nz(rng, -R, R);
      const [t, det] = [x + v, x * v - p * q];
      const D = t * t - 4 * det;
      const r = Math.sqrt(D);
      if (D <= 0 || !Number.isInteger(r) || (t + r) % 2) return null;
      if (d === 4 && p * q >= 0) return null;
      return [x, p, q, v, (t - r) / 2, (t + r) / 2] as const;
    });
    const [t, det] = [a + e, a * e - b * c];
    return ask({
      instruction: `Zwei Größen hängen voneinander ab: ${m(matrix(a, b, c, e))}. Wie heißen die beiden Eigenwerte? Den kleineren zuerst.`,
      find: [{ name: '\\lambda_1', value: l1, wrong: [[Math.min(a, e), 'Auf der Diagonale stehen sie nur, wenn die Größen nichts voneinander wissen.'], [-l2, 'Die Vorzeichen sind vertauscht.']] }, { name: '\\lambda_2', value: l2, wrong: [[Math.max(a, e), 'Auf der Diagonale stehen sie nur, wenn die Größen nichts voneinander wissen.'], [-l1, 'Die Vorzeichen sind vertauscht.']] }],
      hints: ['Summe der Eigenwerte ist die Summe der Diagonale, ihr Produkt ist die Determinante.', `Summe ${t}, Produkt ${m(`${a}\\cdot ${e < 0 ? `(${e})` : e}-${b < 0 ? `(${b})` : b}\\cdot ${c < 0 ? `(${c})` : c}=${det}`)}.`],
      solution: `${m(`\\lambda^2${signed(-t, '\\lambda ')}${signed(det)}=0`)} hat die Lösungen ${l1} und ${l2}. ${l2 < 0 ? 'Beide negativ: Alles klingt ab.' : l1 > 0 ? 'Beide positiv: Alles wächst.' : l1 * l2 === 0 ? 'Eine ist 0: Etwas bleibt für immer gleich.' : 'Eine ist positiv: Auf Dauer wächst es.'}`,
    });
  },
};
export const systemTanks: Spec = {
  id: cxGen('system-tanks'), title: 'Zwei verbundene Tanks', skills: S('system'), difficulties: ALL, provokes: [B('one-tank')], ...VALUES,
  makeCore(rng, d) {
    const [mid, half] = [10 * rng.int(4, 12), 8 * rng.int(1, 4)];
    const [x0, y0] = flip(rng) > 0 ? [mid + half, mid - half] : [mid - half, mid + half];
    const k = rng.pick([0.1, 0.2, 0.3, 0.4, 0.5]);
    const law = `${m(`x'=-${dec(k)}(x-y)`)} und ${m(`y'=${dec(k)}(x-y)`)}`;
    const start = `Zwei gleiche Wassertanks sind unten mit einem Rohr verbunden. Im ersten stehen ${x0} cm, im zweiten ${y0} cm.`;
    if (d <= 2) return ask({
      instruction: `${start} Es gilt ${law}. Auf welcher Höhe treffen sie sich${d === 2 ? ', und mit welcher Zahl in der Hochzahl schrumpft der Unterschied' : ''}?`,
      find: [{ name: '\\text{Höhe in cm}', value: mid, wrong: [[Math.abs(x0 - y0) / 2, 'Das ist nur der halbe Unterschied. Zähl ihn zum niedrigeren Stand dazu.'], [x0 + y0, 'Das ist die Summe. Sie verteilt sich auf zwei Tanks.']] }, ...(d === 2 ? [{ name: '\\lambda', value: Math.round(-2 * k * 10) / 10, wrong: [[-k, 'Was hier abfließt, kommt drüben an. Der Unterschied ändert sich doppelt.', B('one-tank')] as const, [2 * k, 'Der Unterschied wird kleiner, also gehört ein Minus davor.'] as const] }] : [])],
      hints: ['Das Wasser wird nicht mehr und nicht weniger: Die Summe bleibt gleich.', d === 2 ? `Zieh beide Gleichungen voneinander ab: ${m(`(x-y)'=-${dec(2 * k)}\\cdot(x-y)`)}.` : `${m(`(${x0}+${y0}):2`)}.`],
      solution: `Beide enden bei ${mid} cm.${d === 2 ? ` Der Unterschied folgt ${m(`e^{-${dec(2 * k)}t}`)}.` : ''}`,
      decimal: true,
    });
    const n = d === 3 ? 1 : d === 4 ? 2 : 3;
    const s = Math.sign(x0 - y0) * (half / 2 ** n);
    const h = rng.int(2, 12);
    return ask({
      instruction: `${start} Der Unterschied halbiert sich alle ${h} Minuten. Wie hoch steht das Wasser nach ${n * h} Minuten in jedem Tank (in cm)?`,
      find: [{ name: '\\text{Tank 1}', value: mid + s, wrong: [[mid - s, 'Die beiden sind vertauscht. Wer höher angefangen hat, bleibt höher.'], [x0 / 2 ** n, 'Halbiert wird der Unterschied, nicht der Stand.']] }, { name: '\\text{Tank 2}', value: mid - s, wrong: [[mid + s, 'Die beiden sind vertauscht.'], [y0 / 2 ** n, 'Halbiert wird der Unterschied, nicht der Stand.']] }],
      hints: ['Teil auf in zwei Dinge: Die Mitte bleibt, der Unterschied schrumpft.', `Die Mitte ist ${mid}, der Unterschied ist dann noch ${2 * half / 2 ** n}.`],
      solution: `${m(`${mid}\\pm ${dec(Math.abs(s))}`)} cm.`,
      decimal: true,
    });
  },
};
export const systemKind: Spec = {
  id: cxGen('system-kind'), title: 'Was machen die Eigenwerte?', skills: S('system'), difficulties: [2, 3, 5], provokes: [], ...VALUES,
  makeCore(rng, d) {
    const [a, b] = [rng.int(1, 9), rng.int(1, 9)];
    const T = { calm: 'Beide Größen klingen ab, ohne zu schwingen.', grow: 'Mindestens eine Größe wächst immer weiter.', spiral: 'Beide schwingen und klingen dabei ab.', turn: 'Beide schwingen immer gleich weit weiter.' };
    const kinds = d === 2 ? (['calm', 'grow'] as const) : (['calm', 'grow', 'spiral', 'turn'] as const);
    const kind = rng.pick(kinds);
    const plain = kind === 'calm' ? `${-a}\\text{ und }${-a - b}` : kind === 'grow' ? `${-a}\\text{ und }${b}` : kind === 'spiral' ? `-${a}\\pm ${b === 1 ? '' : b}i` : `\\pm ${b === 1 ? '' : b}i`;
    const why = { calm: 'Beide Hochzahlen sind negativ, und es gibt keinen Teil mit i.', grow: `Die positive ${b} gewinnt auf Dauer immer.`, spiral: `Der Realteil ${-a} dämpft, der Teil mit i schwingt.`, turn: 'Ohne Realteil wird nichts gedämpft und nichts verstärkt.' };
    // Stufe 5: Eigenwerte selbst ablesen, aus der Diagonale oder aus Paaren wie x' = ax − by, y' = bx + ay
    const c = nz(rng, -6, 6);
    const sys = kind === 'calm' ? matrix(-a, c, 0, -a - b) : kind === 'grow' ? matrix(-a, c, 0, b) : matrix(kind === 'spiral' ? -a : 0, -b, b, kind === 'spiral' ? -a : 0);
    const read = d < 5 ? '' : `Die Eigenwerte sind ${m(plain)}${kind === 'calm' || kind === 'grow' ? '. Sie stehen auf der Diagonale, weil in der zweiten Gleichung kein x vorkommt' : ''}. `;
    return choose({
      instruction: d < 5 ? `Ein System aus zwei Gleichungen hat die Eigenwerte ${m(plain)}.` : `Bestimm die Eigenwerte: ${m(sys)}.`,
      question: 'Was passiert auf Dauer?',
      options: (Object.keys(T) as (keyof typeof T)[]).map((k) => ({ text: T[k], correct: k === kind, feedback: k === kind ? `Richtig. ${read}${why[kind]}` : `Nein. ${read}${why[kind]}` })),
      explanation: `${read}${why[kind]} Schau immer zuerst auf den Realteil, dann auf das i.`,
    });
  },
};
export const SWING_GENERATORS: readonly Spec[] = [secondRoots, secondForm, secondInitial, vibrationRead, vibrationCase, vibrationMass, forcedAnsatz, forcedValues, forcedMeaning, systemEigen, systemTanks, systemKind];
