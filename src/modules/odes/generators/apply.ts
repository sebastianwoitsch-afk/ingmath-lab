/** Homogene Werte, Variation und Störansatz in Zahlen, Sachaufgaben: Abkühlen, Bremsen, Laden. */
import { askCore } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import { dgBug as B, dgGen, dgSkill } from '../ids';
import { ALL, ex, lead, m, nz, par, q, signed, type Spec, VALUES } from './common';

const dec = (n: number): string => String(Number(n.toFixed(4))).replace('.', '{,}').replace('-', '-');
const say = (n: number): string => String(Number(n.toFixed(4))).replace('.', ',').replace('-', '−');

export const homogeneousValue: Spec = {
  id: dgGen('homogeneous-value'), title: 'Hochzahl und Vielfache ablesen', skills: [dgSkill('homogeneous')], difficulties: [1, 3, 5], provokes: [B('sign-lost')], ...VALUES,
  makeCore(rng, d) {
    if (d === 1) { const [a, k] = [rng.int(2, 6), nz(rng, -6, 6)]; return askCore({
      instruction: `Alle Lösungen von ${m(`${a}y'${signed(a * k, 'y')}=0`)} haben die Form ${m('y=C\\cdot e^{kx}')}. Wie groß ist k?`,
      find: [{ name: 'k', value: -k, wrong: [[k, 'Beim Hinüberbringen dreht sich das Vorzeichen.', B('sign-lost')], [-a * k, `Teile noch durch die ${a} vor y′.`]] }],
      hints: ['Stell nach y′ um. Was vor y steht, kommt in die Hochzahl.', `${m(`y'=${lead(-k, 'y')}`)}.`], solution: `${m(`k=${-k}`)}.`,
    }); }
    const [n, t] = [rng.int(2, 5), rng.int(2, 9)];
    if (d === 3) { const s = rng.int(1, 6); const p = rng.int(2, 3); return askCore({
      instruction: `Eine Lösung von ${m("y'=k\\cdot y")} hat bei 0 den Wert ${s} und bei ${t} den Wert ${s * n}. Welchen Wert hat sie bei ${p * t}?`,
      find: [{ name: `y(${p * t})`, value: s * n ** p, wrong: [[s + p * s * (n - 1), 'So wächst eine Gerade. Hier wird in gleichen Schritten immer mit derselben Zahl malgenommen.', B('straight-line')], [s * n * p, 'Nicht mal zwei oder drei nehmen, sondern den Faktor noch einmal anwenden.']] }],
      hints: [`Von 0 bis ${t} wird aus ${s} das ${n}-Fache. Der nächste gleich lange Schritt macht dasselbe.`, `${m(`${s}\\cdot ${n}^${p}`)}.`], solution: `${m(`${s}\\cdot ${n}^${p}=${s * n ** p}`)}.`,
    }); }
    const [a, b] = [rng.int(2, 9), nz(rng, -5, 5)];
    return askCore({
      instruction: `Welche Gleichung ${m("y'+a\\cdot y=0")} hat die Lösung ${m(`y=${b}${ex(-a)}`)}? Und welche Steigung hat diese Lösung bei 0?`,
      find: [{ name: 'a', value: a, wrong: [[-a, 'Links steht a mit Plus. Setz zur Probe ein.', B('sign-lost')]] }, { name: "y'(0)", value: -a * b, wrong: [[-a, `Die Steigung ist ${-a} mal die Höhe ${b}.`], [a * b, 'Achte auf das Minus in der Hochzahl.', B('sign-lost')]] }],
      hints: ['Leite ab und setz ein.', `${m(`y'=-${a}\\cdot y`)}, und bei 0 ist die Höhe ${say(b)}.`], solution: `${m(`a=${a}`)}, Steigung ${m(`-${a}\\cdot ${par(b)}=${-a * b}`)}.`,
    });
  },
};
const VS = B('variation-stop');
export const variationSteps: Spec = {
  id: dgGen('variation-steps'), title: 'Von C′(x) zu C(x)', skills: [dgSkill('variation')], difficulties: [1, 2, 3, 5], provokes: [VS], ...VALUES,
  makeCore(rng, d) {
    const a = nz(rng, -5, 6);
    let b = nz(rng, -5, 6);
    while (b === -a) b = nz(rng, -5, 6);
    const s = nz(rng, -9, 9);
    if (d === 1) return askCore({
      instruction: `In ${m(`y'${signed(a, 'y')}=${lead(s, ex(b))}`)} setzt du ${m(`y=C(x)\\cdot ${ex(-a)}`)} ein. Übrig bleibt ${m("C'(x)=p\\cdot e^{qx}")}. Wie groß sind p und q?`,
      find: [{ name: 'p', value: s, wrong: [[q(s, a + b), 'So weit ist es noch nicht: Das Teilen kommt erst beim Integrieren.']] }, { name: 'q', value: a + b, wrong: [[b, `Die andere Seite muss auch durch ${m(ex(-a))} geteilt werden.`], [b - a, `Teilen durch ${m(ex(-a))} ist Malnehmen mit ${m(ex(a))}.`]] }],
      hints: [`Nach dem Einsetzen steht da ${m(`C'(x)\\cdot ${ex(-a)}=${lead(s, ex(b))}`)}. Alles mit C ohne Strich hebt sich weg.`, `Nimm mal ${m(ex(a))}: Die Hochzahlen zählen sich zusammen.`],
      solution: `${m(`C'(x)=${lead(s, a + b === 0 ? '1' : ex(a + b))}`)}.`,
    });
    if (d === 2) { const r = nz(rng, -7, 7); return askCore({
      instruction: `Bei der Variation der Konstanten kommt ${m(`C'(x)=${lead(s * r, ex(r))}`)} heraus. Dann ist ${m(`C(x)=p\\cdot ${ex(r)}+C`)}. Wie groß ist p?`,
      find: [{ name: 'p', value: s, wrong: [[s * r, 'Das ist noch C′. Beim Integrieren teilst du durch die Zahl in der Hochzahl.', VS], [s * r * r, 'Teilen, nicht malnehmen.']] }],
      hints: ['Integrieren macht den Strich weg.', `Teile durch ${par(r)}.`], solution: `${m(`${s * r}\\div ${par(r)}=${s}`)}.`,
    }); }
    if (d === 3) { const u = nz(rng, -5, 5); return askCore({
      instruction: `Es ist ${m(`y\\cdot ${ex(a)}=${lead(u, ex(a + b))}+C`)}, und es gilt ${m(`y(0)=${s}`)}. Die Lösung hat die Form ${m(`y=${lead(u, 'e^{px}')}+C\\cdot e^{rx}`)}. Wie groß sind p, r und C?`,
      find: [{ name: 'p', value: b, wrong: [[a + b, `Teile auch diesen Summanden durch ${m(ex(a))}.`]] }, { name: 'r', value: -a, wrong: [[0, 'Das C wird mitgeteilt.', B('c-not-divided')], [a, `Teilen durch ${m(ex(a))} macht die Hochzahl negativ.`]] }, { name: 'C', value: s - u, wrong: [[s, `Bei 0 steht da ${m(`${u}+C`)}.`, B('start-is-c')]] }],
      hints: [`Jeden Summanden durch ${m(ex(a))} teilen, auch das C.`, `Bei 0 sind beide e-Funktionen 1: ${m(`${s}=${u}+C`)}.`], solution: `${m(`y=${lead(u, ex(b))}${signed(s - u, ex(-a)) || '+0'}`)}.`,
    }); }
    const [n, k] = [rng.int(1, 4), rng.int(1, 5)];
    const xs = n === 1 ? 'x' : `x^${n}`;
    return askCore({
      instruction: `In ${m(`y'+\\frac{${n === 1 ? '' : n}y}{x}=${lead(k * (n + 2), 'x')}`)} setzt du ${m(`y=\\frac{C(x)}{${xs}}`)} ein. Dann ist ${m(`C'(x)=p\\cdot x^{${n + 1}}`)} und ${m(`y=r\\cdot x^2+\\frac{C}{${xs}}`)}. Wie groß sind p und r?`,
      find: [{ name: 'p', value: k * (n + 2), wrong: [[k, 'Geteilt wird erst beim Integrieren.']] }, { name: 'r', value: k, wrong: [[k * (n + 2), `Beim Integrieren durch die neue Hochzahl ${n + 2} teilen.`, VS]] }],
      hints: [`Es bleibt ${m(`\\frac{C'(x)}{${xs}}=${lead(k * (n + 2), 'x')}`)}.`, `${m(`C(x)=${lead(k, `x^{${n + 2}}`)}+C`)}, dann durch ${m(xs)} teilen.`], solution: `${m(`y=${lead(k, 'x^2')}+\\frac{C}{${xs}}`)}.`,
    });
  },
};
const ST = B('stationary');
const RES = B('resonance');
export const ansatzValues: Spec = {
  id: dgGen('ansatz-values'), title: 'Zahlen im Ansatz bestimmen', skills: [dgSkill('ansatz')], difficulties: [1, 2, 3, 5], provokes: [ST], ...VALUES,
  makeCore(rng, d) {
    const a = rng.int(2, 9);
    if (d === 1) { const A = nz(rng, -9, 9); return askCore({
      instruction: `Welche feste Zahl A löst ${m(`y'+${a}y=${a * A}`)}?`,
      find: [{ name: 'A', value: A, wrong: [[a * A, `Ist y eine feste Zahl, ist y′ gleich 0. Dann bleibt noch ${a} mal y.`, ST]] }],
      hints: ['Eine feste Zahl hat die Steigung 0.', `${m(`0+${a}A=${a * A}`)}.`], solution: `${m(`A=${A}`)}. Auf diesen Wert laufen alle Lösungen zu.`,
    }); }
    const [A, Bv] = [nz(rng, -5, 5), nz(rng, -6, 6)];
    if (d === 2) return askCore({
      instruction: `Für ${m(`y'+${a}y=${lead(a * A, 'x')}${signed(A + a * Bv) || '+0'}`)} machst du den Ansatz ${m('y_p=Ax+B')}. Wie groß sind A und B?`,
      find: [{ name: 'A', value: A, wrong: [[a * A, `Vor dem x steht links ${a} mal A.`, ST]] }, { name: 'B', value: Bv, wrong: [[q(A + a * Bv, a), 'Auch y′ = A gehört zu den Zahlen ohne x.', B('check-half')], [A + a * Bv, `Zieh A ab und teile durch ${a}.`, ST]] }],
      hints: ['Ansatz ableiten und einsetzen. Dann vergleichst du die Zahlen vor x und die Zahlen ohne x.', `Mit x: ${m(`${a}A=${a * A}`)}. Ohne x: ${m(`A+${a}B=${A + a * Bv}`)}.`], solution: `${m(`A=${A}`)} und ${m(`B=${Bv}`)}.`,
    });
    let b = nz(rng, -6, 6);
    while (b === -a) b = nz(rng, -6, 6);
    if (d === 3) return askCore({
      instruction: `Für ${m(`y'+${a}y=${lead((a + b) * A, ex(b))}`)} machst du den Ansatz ${m(`y_p=A\\cdot ${ex(b)}`)}. Wie groß ist A?`,
      find: [{ name: 'A', value: A, wrong: [[(a + b) * A, 'Setz den Ansatz links ein, da kommt noch ein Faktor dazu.', ST], [q((a + b) * A, a), `Auch y′ bringt etwas mit, nämlich ${b} mal A.`, B('check-half')]] }],
      hints: ['Ansatz ableiten, einsetzen, die e-Funktion kürzt sich.', `${m(`${b}A+${a}A=${(a + b) * A}`)}.`], solution: `${m(`${a + b}\\cdot A=${(a + b) * A}`)}, also ${m(`A=${A}`)}.`,
    });
    const [s, y0] = [nz(rng, -9, 9), nz(rng, -9, 9)];
    return askCore({
      instruction: `In ${m(`y'+${a}y=${lead(s, ex(-a))}`)} steht das Störglied schon in der homogenen Lösung. Der Ansatz ist deshalb ${m(`y_p=A\\cdot x\\cdot ${ex(-a)}`)}. Wie groß ist A? Und wie groß ist C, wenn ${m(`y(0)=${y0}`)} gilt?`,
      find: [{ name: 'A', value: s, wrong: [[q(s, a), `Beim Einsetzen heben sich die Teile mit x weg. Übrig bleibt A allein.`, ST]] }, { name: 'C', value: y0, wrong: [[y0 - s, 'Bei 0 ist der Teil mit x gleich 0.']] }],
      hints: [`Produktregel: ${m(`y_p'=A\\cdot ${ex(-a)}-${a}A\\cdot x\\cdot ${ex(-a)}`)}.`, 'Mit dem Summanden aus der Gleichung hebt sich der zweite Teil weg.'], solution: `${m(`A=${s}`)}, und weil bei 0 das x alles auslöscht, ist ${m(`C=${y0}`)}.`,
    });
  },
};
export const ansatzChoice: Spec = {
  id: dgGen('ansatz-choice'), title: 'Welcher Ansatz passt?', skills: [dgSkill('ansatz')], difficulties: [1, 3], provokes: [RES], ...VALUES,
  makeCore(rng, d) {
    const [a, s, b] = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 9)];
    const rows = d === 1
      ? [[`${s}x+${b}`, 'y_p=Ax+B', [['y_p=Ax', 'Beim Ableiten entsteht eine Zahl ohne x. Dafür brauchst du das B.'], ['y_p=A', 'Eine feste Zahl kann rechts kein x erzeugen.'], ['y_p=A\\cdot e^x', 'Ohne e-Funktion rechts brauchst du auch im Ansatz keine.']]], [`${s}\\sin(${b}x)`, `y_p=A\\sin(${b}x)+B\\cos(${b}x)`, [[`y_p=A\\sin(${b}x)`, 'Beim Ableiten entsteht cos. Der muss im Ansatz auch vorkommen.'], ['y_p=Ax+B', 'Ein Polynom schwingt nicht.'], [`y_p=A\\cdot e^{${b}x}`, 'Eine e-Funktion schwingt nicht.']]], [`${s}x^2`, 'y_p=Ax^2+Bx+C', [['y_p=Ax^2', 'Beim Ableiten entsteht ein Summand mit x. Der bliebe übrig.'], ['y_p=Ax+B', 'Das x² rechts kann so nicht entstehen.'], ['y_p=A\\cdot e^{2x}', 'Ohne e-Funktion rechts brauchst du auch im Ansatz keine.']]], [`${s}e^{${b}x}`, `y_p=A\\cdot e^{${b}x}`, [['y_p=A\\cdot e^x', `Die Hochzahl muss dieselbe bleiben, also ${m(`${b}x`)}.`], [`y_p=A\\cdot x+${b}`, 'Ein Polynom ergibt nie eine e-Funktion.'], [`y_p=A\\cdot x\\cdot e^{${b}x}`, 'Das zusätzliche x brauchst du nur, wenn die e-Funktion schon in der homogenen Lösung steckt.']]]] as const
      : [[`${s}e^{-${a}x}`, `y_p=A\\cdot x\\cdot e^{-${a}x}`, [[`y_p=A\\cdot e^{-${a}x}`, 'Das ist schon die homogene Lösung. Links käme 0 heraus.', RES], [`y_p=A\\cdot e^{${a}x}`, 'Das Vorzeichen in der Hochzahl muss bleiben.'], ['y_p=Ax+B', 'Ein Polynom ergibt nie eine e-Funktion.']]], [`${s}e^{-${a}x}+${b}`, `y_p=A\\cdot x\\cdot e^{-${a}x}+B`, [[`y_p=A\\cdot e^{-${a}x}+B`, 'Der erste Teil ist schon die homogene Lösung. Links käme dafür 0 heraus.', RES], [`y_p=A\\cdot x\\cdot e^{-${a}x}`, `Für die ${b} brauchst du noch eine feste Zahl.`], [`y_p=A\\cdot e^{-${a}x}+Bx`, 'Das x gehört zur e-Funktion, nicht zur Zahl.', RES]]]] as const;
    const [g, right, wrong] = rng.pick<(typeof rows)[number]>(rows);
    return choiceCore({
      instruction: `Gegeben ist ${m(`y'+${a}y=${g}`)}. Die homogene Lösung ist ${m(`y_h=C\\cdot e^{-${a}x}`)}.`, question: 'Welcher Ansatz führt zur speziellen Lösung?',
      options: shuffle(rng, [{ text: m(right), correct: true, feedback: 'Richtig. Von derselben Art wie das Störglied, und nichts davon steckt schon in der homogenen Lösung.' }, ...(wrong as readonly (readonly [string, string, typeof RES?])[]).map(([t, feedback, bug]) => ({ text: m(t), correct: false, feedback, ...(bug ? { bug } : {}) }))]),
      explanation: 'Der Ansatz sieht aus wie das Störglied samt allem, was beim Ableiten daraus entsteht. Steckt er schon in der homogenen Lösung, nimm ihn mal x.',
    });
  },
};

const ROOM = B('room-forgotten');
const LINE = B('straight-line');
export const coolGen: Spec = {
  id: dgGen('apply-cool'), title: 'Abkühlen, Laden, Bremsen', skills: [dgSkill('apply')], difficulties: ALL, provokes: [ROOM, LINE], ...VALUES,
  makeCore(rng, d) {
    const room = rng.int(15, 25);
    if (d === 1) { const [k, D] = [rng.int(2, 9), 10 * rng.int(3, 7)]; const v = (k * D) / 100; return askCore({
      decimal: true,
      instruction: `Kaffee hat ${room + D} °C, das Zimmer ${room} °C. Er kühlt nach ${m(`T'=-${dec(k / 100)}\\cdot(T-${room})`)} ab, in Grad je Minute. Um wie viel Grad je Minute ändert er sich gerade?`,
      find: [{ name: "T'", value: q(-k * D, 100), wrong: [[q(-k * (room + D), 100), `Es zählt der Unterschied zum Zimmer, also ${D} Grad.`, ROOM], [q(k * D, 100), 'Der Kaffee wird kälter, also negativ.']] }],
      hints: ['Setz die Temperatur jetzt in die Klammer ein.', `${m(`-${dec(k / 100)}\\cdot ${D}`)}.`], solution: `${m(`-${dec(k / 100)}\\cdot ${D}=${dec(-v)}`)} Grad je Minute. Später, wenn der Unterschied kleiner ist, geht es langsamer.`,
    }); }
    if (d === 2) { const [D, h, n] = [8 * rng.int(4, 9), rng.int(4, 15), rng.int(2, 3)]; const end = D / 2 ** n; return askCore({
      instruction: `Tee hat ${room + D} °C, das Zimmer ${room} °C. Alle ${h} Minuten halbiert sich der Unterschied zum Zimmer. Wie warm ist der Tee nach ${n * h} Minuten?`,
      find: [{ name: 'T', value: room + end, wrong: [[q(room + D, 2 ** n), 'Nur der Unterschied zum Zimmer halbiert sich, nicht die Temperatur selbst.', ROOM], [end, `Das ist erst der Unterschied. Zähl die ${room} °C dazu.`, ROOM], [room + D - (n * D) / 2, 'In der zweiten Hälfte kühlt er nicht mehr so schnell ab wie in der ersten.', LINE]] }],
      hints: [`Der Unterschied ist am Anfang ${D} Grad. Halbiere ihn ${n}-mal.`, `Übrig sind ${end} Grad Unterschied.`], solution: `${m(`${room}+${D}\\div ${2 ** n}=${room + end}`)} °C.`,
    }); }
    if (d === 3) { const [U, n, h] = [8 * rng.int(1, 30), rng.int(2, 3), rng.int(2, 20)]; const left = U / 2 ** n; return askCore({
      instruction: `Ein Kondensator wird an ${U} Volt geladen, am Anfang ist er leer. Alle ${h} Sekunden halbiert sich, was noch fehlt. Welche Spannung hat er nach ${n * h} Sekunden?`,
      find: [{ name: 'U', value: U - left, wrong: [[left, 'So viel fehlt noch. Gefragt ist, was schon da ist.'], [(n * U) / 2, 'Es wird immer langsamer: Jedes Mal kommt nur die Hälfte vom Rest dazu.', LINE], [U, 'Ganz voll wird er so nie.']] }],
      hints: [`Am Anfang fehlen ${U} Volt. Halbiere das ${n}-mal.`, `Es fehlen dann noch ${left} Volt.`], solution: `${m(`${U}-${left}=${U - left}`)} Volt.`,
    }); }
    if (d === 4) { const kind = rng.int(0, 1); const [a, v, b] = [rng.int(2, 9), kind ? rng.pick([4, 5, 8, 10, 16, 20]) : rng.int(3, 20), rng.int(2, 8)]; return askCore({
      instruction: kind ? `Ein Fallschirmspringer wird nach ${m(`v'=10-${dec(10 / (5 * v))}\\cdot v`)} schneller (in Metern je Sekunde). Welchem Tempo nähert er sich? Und wie groß ist ${m("v'")}, wenn er gerade ${v} m/s schnell ist?` : `In einen Tank laufen ${a * v} Liter je Minute hinein. Heraus läuft je Minute ein ${b === 2 ? 'halber' : b}tel des Inhalts: ${m(`y'=${a * v}-\\frac{y}{${b}}`)}. Auf welchem Stand pendelt sich der Tank ein? Und wie groß ist ${m("y'")}, wenn gerade ${b * v} Liter drin sind?`.replace('ein halbertel', 'die Hälfte').replace('ein 3tel', 'ein Drittel').replace(/ein (\d)tel/, (_, n: string) => `ein ${['', '', '', '', 'Viertel', 'Fünftel', 'Sechstel', 'Siebtel', 'Achtel'][Number(n)]}`),
      find: kind ? [{ name: 'v_{\\text{Ende}}', value: 5 * v, wrong: [[10, 'Das ist die Beschleunigung am Anfang.', ST], [0, 'Er bleibt nicht stehen, nur das Schnellerwerden hört auf.']] }, { name: "v'", value: 8, wrong: [[10, 'Der Luftwiderstand bremst schon mit.'], [2, 'Das ist der Anteil des Luftwiderstands. Zieh ihn von 10 ab.']] }] : [{ name: 'y_{\\text{Ende}}', value: a * v * b, wrong: [[a * v, `Bei diesem Stand liefe nur ein Teil davon heraus. Setz ${m("y'=0")}.`, ST]] }, { name: "y'", value: a * v - v, wrong: [[a * v, 'Es läuft auch etwas heraus.'], [v - a * v, 'Zufluss minus Abfluss, nicht umgekehrt.']] }],
      hints: [`Am Ende ändert sich nichts mehr, dann ist ${m(kind ? "v'=0" : "y'=0")}.`, kind ? `${m(`10=${dec(2 / v)}\\cdot v`)} am Ende. Bei ${v} m/s bremst die Luft mit 2.` : `${m(`${a * v}=\\frac{y}{${b}}`)}.`],
      solution: kind ? `${m(`v=10\\div ${dec(2 / v)}=${5 * v}`)} m/s, und jetzt gerade ${m("v'=10-2=8")}.` : `${m(`y=${a * v}\\cdot ${b}=${a * v * b}`)} Liter, und jetzt gerade ${m(`y'=${a * v}-${v}=${a * v - v}`)}.`,
    }); }
    const [D, h, n] = [2 ** rng.int(5, 6), rng.int(3, 12), rng.int(2, 4)];
    return askCore({
      instruction: `Eine Tasse mit ${room + D} °C steht in einem Raum mit ${room} °C. Nach ${h} Minuten hat sie ${room + D / 2} °C. Nach wie vielen Minuten hat sie ${room + D / 2 ** n} °C? Und wie warm wird sie nach sehr langer Zeit?`,
      find: [{ name: 't', value: n * h, wrong: [[q(h * (D - D / 2 ** n), D / 2), 'So ginge es, wenn sie gleichmäßig abkühlte. Sie wird aber immer langsamer.', LINE], [2 ** n * h, 'Zähl, wie oft sich der Unterschied halbiert.']] }, { name: 'T_{\\text{Ende}}', value: room, wrong: [[0, 'Kälter als das Zimmer wird sie nicht.', ROOM]] }],
      hints: [`Der Unterschied zum Raum ist erst ${D}, nach ${h} Minuten ${D / 2} Grad.`, `Am Ende sind es ${D / 2 ** n} Grad Unterschied. Wie oft musst du halbieren?`], solution: `${n}-mal halbiert, also ${m(`${n}\\cdot ${h}=${n * h}`)} Minuten. Auf Dauer nimmt sie die Raumtemperatur an.`,
    });
  },
};
export const setupGen: Spec = {
  id: dgGen('apply-setup'), title: 'Vom Text zur Gleichung', skills: [dgSkill('apply')], difficulties: [1, 3], provokes: [ROOM], ...VALUES,
  makeCore(rng, d) {
    const [room, hot, k, inn] = [rng.int(15, 25), rng.int(70, 95), rng.int(2, 9), rng.int(3, 40)];
    type Opt = readonly [string, string, typeof ROOM?];
    const rows: readonly (readonly [text: string, right: string, wrong: readonly Opt[], why: string])[] = d === 1 ? [
      [`Suppe mit ${hot} °C steht in einer Küche mit ${room} °C. Sie kühlt umso schneller ab, je größer der Unterschied zur Küche ist.`, `T'=-k\\cdot(T-${room})`, [["T'=-k\\cdot T", 'So würde sie auf 0 °C abkühlen. Es zählt der Unterschied zur Küche.', ROOM], [`T'=k\\cdot(T-${room})`, 'Damit würde heiße Suppe immer heißer.'], [`T'=-k\\cdot(${hot}-${room})`, 'So bliebe das Tempo immer gleich. Es hängt aber von der Temperatur jetzt ab.', LINE]], 'Änderung = minus Zahl mal Unterschied.'],
      [`Eine Limo mit ${rng.int(3, 9)} °C steht auf der Terrasse bei ${room + 10} °C. Sie wird umso schneller warm, je größer der Unterschied zur Luft ist.`, `T'=k\\cdot(${room + 10}-T)`, [["T'=k\\cdot T", 'Dann würde sie immer schneller warm, ohne Ende.', ROOM], [`T'=-k\\cdot(${room + 10}-T)`, 'Damit würde die kalte Limo noch kälter.'], ["T'=-k\\cdot T", 'Dann würde sie kälter und liefe gegen 0 °C.', ROOM]], 'Die Klammer ist hier positiv, die Limo wird also wärmer.'],
    ] : [
      [`In einen Tank laufen ${inn} Liter je Minute. Gleichzeitig läuft in jeder Minute ${k} % des Inhalts heraus.`, `y'=${inn}-${dec(k / 100)}\\cdot y`, [[`y'=${inn}+${dec(k / 100)}\\cdot y`, 'Was herausläuft, wird abgezogen.'], [`y'=${inn}-${k}`, `Es sind ${k} % vom Inhalt, nicht ${k} Liter. Der Abfluss hängt also von y ab.`, LINE], [`y'=(${inn}-${dec(k / 100)})\\cdot y`, 'Der Zufluss hängt nicht vom Inhalt ab.']], 'Änderung = was dazukommt minus was weggeht.'],
      [`Ein Boot mit abgestelltem Motor wird vom Wasser gebremst. Die Bremskraft wächst mit dem Quadrat des Tempos.`, "v'=-k\\cdot v^2", [["v'=-k\\cdot v", 'Hier steht das Tempo nur einfach. Gesagt ist: mit dem Quadrat.'], ["v'=-k", 'So bliebe das Bremsen immer gleich stark.', LINE], ["v'=k\\cdot v^2", 'Damit würde das Boot schneller.']], 'Bremsen heißt minus, Quadrat heißt v hoch 2.'],
      [`Auf dem Konto liegen y Euro. Es gibt laufend ${k} % Zinsen im Jahr, und du hebst jedes Jahr ${100 * inn} € gleichmäßig ab.`, `y'=${dec(k / 100)}\\cdot y-${100 * inn}`, [[`y'=${dec(k / 100)}\\cdot y+${100 * inn}`, 'Abheben macht das Konto kleiner.'], [`y'=${k}-${100 * inn}`, 'Die Zinsen hängen davon ab, wie viel gerade da ist.', LINE], [`y'=${dec(k / 100)}\\cdot(y-${100 * inn})`, 'Zinsen gibt es auf das ganze Guthaben.']], 'Änderung = Zinsen auf y minus Entnahme.'],
    ];
    const [text, right, wrong, why] = rng.pick(rows);
    return choiceCore({
      instruction: text, question: 'Welche Gleichung beschreibt das?',
      options: shuffle(rng, [{ text: m(right), correct: true, feedback: `Richtig. ${why}` }, ...wrong.map(([t, feedback, bug]) => ({ text: m(t), correct: false, feedback, ...(bug ? { bug } : {}) }))]),
      explanation: `${why} Mach die Probe mit einem Extremfall: Was passiert, wenn y sehr groß oder 0 ist?`,
    });
  },
};
export const APPLY_GENERATORS: readonly Spec[] = [homogeneousValue, variationSteps, ansatzValues, ansatzChoice, coolGen, setupGen];
