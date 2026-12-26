/** G7–G10: Prozentrechnung, Dreisatz, Zehnerpotenzen, Einheiten. */
import { dec } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import { grBug, grGen, grSkill } from '../ids';
import { ALL, ask, d$, m, round, type Spec, until, VALUES } from './common';

const pct = (x: number): string => `${dec(x)}\\,\\%`;
const BASE = grBug('percent-base');
const ADD = grBug('percent-add');

export const percentGen: Spec = {
  id: grGen('percent-calc'),
  title: 'Prozentwert, Prozentsatz, Grundwert',
  skills: [grSkill('percent')],
  difficulties: ALL,
  provokes: [BASE, grBug('percent-shift')],
  ...VALUES,
  makeCore(rng, d) {
    const p = d <= 1 ? rng.pick([10, 20, 25, 50]) : rng.pick([5, 10, 15, 20, 30, 40, 60]);
    const G = rng.int(2, 30) * 20;
    const W = round((p * G) / 100);
    if (d <= 1) return ask({ instruction: `Wie viel sind ${m(pct(p))} von ${G} €? Gesucht ist ${m('W')} in €.`, find: [{ name: 'W', value: W, wrong: [[G - W, 'Das ist der Rest, der übrig bleibt.'], [round(G / p), `${p} Prozent heißt nicht „geteilt durch ${p}“, sondern ${p} Hundertstel.`]] }], hints: ['Prozent heißt Hundertstel. Oft hilft der Weg über 10 % oder über einen einfachen Bruch.', `${m('10\\,\\%')} von ${G} sind ${dec(G / 10)}.`], solution: `${m(`W=\\frac{${p}}{100}\\cdot ${G}=${dec(W)}`)}.` });
    if (d === 2) return ask({ instruction: `Ein Akku fasst ${G} Wh und hat noch ${dec(W)} Wh. Wie viel Prozent ${m('p')} sind das?`, find: [{ name: 'p', value: p, wrong: [[round(p / 100), 'Das ist die Dezimalzahl. Für Prozent noch mal 100.', grBug('percent-shift')], [100 - p, 'Das ist der Teil, der schon verbraucht ist.']] }], check: `\\frac{p}{100}\\cdot ${G}=${dec(W)}`, hints: ['Teile den Anteil durch das Ganze.', `${m(`\\frac{${dec(W)}}{${G}}=${dec(round(p / 100))}`)}.`], solution: `${m(`p=\\frac{${dec(W)}}{${G}}\\cdot 100=${p}`)}.` });
    if (d === 3) return ask({ instruction: `${m(pct(p))} einer Strecke sind ${dec(W)} km. Wie lang ist die ganze Strecke ${m('G')} (in km)?`, find: [{ name: 'G', value: G, wrong: [[round((p * W) / 100), 'Gesucht ist das Ganze, es muss größer sein als der Teil.', BASE]] }], check: `\\frac{${p}}{100}\\cdot G=${dec(W)}`, hints: ['Rechne zuerst aus, wie viel 1 % oder 10 % sind. Dann auf 100 % hochrechnen.', `${m('1\\,\\%')} sind ${d$(round(W / p))}.`], solution: `${m(`G=\\frac{${dec(W)}}{${p}}\\cdot 100=${G}`)}.` });
    const down = d >= 5 || rng.chance(0.5);
    const E = round(down ? G - W : G + W);
    const f = round(down ? 1 - p / 100 : 1 + p / 100);
    if (d === 4)
      return ask({ instruction: `Eine Bohrmaschine kostet ${G} €. Der Preis ${down ? 'sinkt' : 'steigt'} um ${m(pct(p))}. Mit welchem Faktor ${m('q')} kannst du direkt rechnen, und wie hoch ist der neue Preis ${m('E')} in €?`, find: [{ name: 'q', value: f, wrong: [[round(p / 100), `Das ist nur die Änderung. Das Ganze (1) ${down ? 'minus' : 'plus'} die Änderung ergibt den Faktor.`], ...(p < 10 ? [[round(down ? 1 - p / 10 : 1 + p / 10), `Das wären ${10 * p} %. Prozent heißt Hundertstel: ${p} % sind ${dec(p / 100)}.`, grBug('percent-shift')] as [number, string, ReturnType<typeof grBug>]] : [])] }, { name: 'E', value: E, wrong: [[W, 'Das ist nur die Änderung, nicht der neue Preis.'], [round(down ? G + W : G - W), 'Falsche Richtung: Lies noch einmal, ob der Preis steigt oder sinkt.']] }], hints: [`Der alte Preis ist 100 %. Wie viel Prozent sind es nach der Änderung?`, `${m(`100\\,\\%${down ? '-' : '+'}${pct(p)}=${pct(100 * f)}`)}.`], solution: `${m(`q=${dec(f)}`)} und ${m(`E=${dec(f)}\\cdot ${G}=${dec(E)}`)}.` });
    return ask({ instruction: `Nach ${m(pct(p))} Rabatt kostet eine Bohrmaschine noch ${dec(E)} €. Was kostete sie vorher (${m('G')} in €)?`, find: [{ name: 'G', value: G, wrong: [[round(E * (1 + p / 100)), `Der Rabatt bezog sich auf den alten Preis, nicht auf ${dec(E)} €.`, BASE], [round(E + p), 'Prozente sind keine Euro.']] }], check: `${dec(f)}\\cdot G=${dec(E)}`, hints: [`${dec(E)} € sind nicht 100 %, sondern weniger. Wie viel Prozent vom alten Preis sind es?`, `${m(`${dec(f)}\\cdot G=${dec(E)}`)}.`], solution: `${dec(E)} € sind ${m(pct(100 - p))}, also ${m(`G=\\frac{${dec(E)}}{${dec(f)}}=${G}`)}.` });
  },
};

export const percentChainGen: Spec = {
  id: grGen('percent-chain'),
  title: 'Prozente nacheinander',
  skills: [grSkill('percent')],
  difficulties: [3, 4, 5],
  provokes: [ADD],
  ...VALUES,
  makeCore(rng, d) {
    if (d >= 5) {
      const [down, up, G] = [...rng.pick([[20, 25], [50, 100], [60, 150], [75, 300], [90, 900], [96, 2400], [80, 400], [95, 1900]] as const), rng.int(2, 20) * 100];
      return ask({
        instruction: `Ein Wert von ${G} sinkt um ${m(pct(down))}. Um wie viel Prozent ${m('p')} muss er danach steigen, damit er wieder so groß ist wie vorher?`,
        find: [{ name: 'p', value: up, wrong: [[down, 'Die zweite Änderung bezieht sich auf den kleineren Wert. Gleich viele Prozent sind dann weniger.', ADD]] }],
        check: `${dec(round(1 - down / 100))}\\cdot\\left(1+\\frac{p}{100}\\right)=1`,
        hints: [`Nach dem Sinken sind es noch ${dec(round((G * (100 - down)) / 100))}. Wie viel fehlt bis ${G}?`, `Der Zuwachs von ${dec(round((G * down) / 100))} bezieht sich jetzt auf ${dec(round((G * (100 - down)) / 100))}.`],
        solution: `${m(`p=\\frac{${dec(round((G * down) / 100))}}{${dec(round((G * (100 - down)) / 100))}}\\cdot 100=${up}`)}.`,
      });
    }
    const [a, b] = until(() => {
      const x = [rng.pick([-1, 1]) * rng.pick([10, 20, 25, 30, 40, 50]), rng.pick([-1, 1]) * rng.pick([10, 20, 50])] as const;
      return d === 3 ? (x[0] > 0 && x[1] < 0 ? x : null) : x[0] < 0 || x[1] > 0 ? x : null;
    });
    const [fa, fb] = [1 + a / 100, 1 + b / 100];
    const f = round(fa * fb);
    const G = d === 3 ? rng.int(1, 9) * 100 : 0;
    const say = (x: number) => `${x > 0 ? 'steigt' : 'sinkt'} um ${m(pct(Math.abs(x)))}`;
    if (d === 3)
      return ask({ instruction: `Ein Preis von ${G} € ${say(a)} und ${say(b).replace(/^(steigt|sinkt)/, '$1 danach')}. Wie hoch ist er am Ende (${m('E')} in €)?`, find: [{ name: 'E', value: round(G * f), wrong: [[round(G * (1 + (a + b) / 100)), 'Die zweite Änderung wirkt auf den schon geänderten Preis. Prozente darf man nicht einfach zusammenzählen.', ADD]] }], hints: ['Rechne in zwei Schritten. Der zweite Schritt beginnt beim neuen Preis.', `Nach dem ersten Schritt sind es ${dec(round(G * fa))} €.`], solution: `${m(`E=${G}\\cdot ${dec(round(fa))}\\cdot ${dec(round(fb))}=${dec(round(G * f))}`)}.` });
    const total = round((f - 1) * 100);
    return ask({ instruction: `Ein Wert ${say(a)} und ${say(b).replace(/^(steigt|sinkt)/, '$1 danach')}. Um wie viel Prozent ${m('p')} hat er sich insgesamt verändert? Eine Abnahme gibst du mit Minus an.`, find: [{ name: 'p', value: total, wrong: [[a + b, 'Die Prozente beziehen sich auf verschiedene Werte. Nimm die Faktoren mal, statt die Prozente zu addieren.', ADD], [-total, 'Der Betrag stimmt. Prüf, ob es am Ende mehr oder weniger ist.']] }], hints: ['Mach aus jeder Änderung einen Faktor und nimm beide mal.', `${m(`${dec(round(fa))}\\cdot ${dec(round(fb))}=${dec(f)}`)}. Vergleich mit 1.`], solution: `${m(`${dec(round(fa))}\\cdot ${dec(round(fb))}=${dec(f)}`)}, also ${m(`p=${dec(total)}`)}.` });
  },
};

const INV = grBug('inverse-proportion');
export const ruleOfThreeGen: Spec = {
  id: grGen('rule-of-three'),
  title: 'Dreisatz',
  skills: [grSkill('rule-of-three')],
  difficulties: ALL,
  provokes: [INV],
  ...VALUES,
  makeCore(rng, d) {
    if (d <= 2) {
      const [a, u, b] = until(() => {
        const x = [d <= 1 ? rng.int(2, 6) : rng.int(4, 12), rng.int(2, 9), rng.int(3, 15)] as const;
        return x[0] !== x[2] && (d <= 1 || x[2] % x[0] !== 0) ? x : null;
      });
      const k = d <= 1 ? u : u + 0.5;
      const [what, unit] = rng.pick([['Meter Kabel', '€'], ['Liter Farbe', 'Quadratmeter'], ['Kilogramm Schrauben', '€'], ['Stunden Fahrt', 'Liter Diesel']] as const);
      const verb = unit === '€' ? 'kosten' : unit === 'Quadratmeter' ? 'reichen für' : 'brauchen';
      return ask({ instruction: `${a} ${what} ${verb} ${dec(a * k)} ${unit}. Wie viel ${m('x')} (in ${unit}) sind es bei ${b} ${what}?`, find: [{ name: 'x', value: round(b * k), wrong: [[round((a * a * k) / b), 'Hier gilt: je mehr, desto mehr. Du hast umgekehrt gerechnet.', INV], [k, 'Das ist der Wert für eins. Nimm ihn noch mal.']] }], check: `\\frac{x}{${b}}=\\frac{${dec(a * k)}}{${a}}`, hints: ['Rechne zuerst aus, wie viel es für eins ist.', `Für eins sind es ${m(`${dec(a * k)}:${a}=${dec(k)}`)}.`], solution: `Für eins ${m(dec(k))}, für ${b} also ${m(`x=${b}\\cdot ${dec(k)}=${dec(round(b * k))}`)}.` });
    }
    if (d <= 4) {
      const [a, b, t] = until(() => {
        const x = [rng.int(2, 9), rng.int(2, 9), rng.int(3, 24)] as const;
        const r = (x[0] * x[2]) / x[1];
        return x[0] !== x[1] && (d === 3 ? Number.isInteger(r) : Number.isInteger(r * 2) && !Number.isInteger(r)) ? x : null;
      });
      const r = round((a * t) / b);
      const more = b > a;
      const extra = d === 4;
      return ask({
        instruction: extra ? `${a} Pumpen leeren ein Becken in ${t} Stunden. Kurz vor dem Start ${more ? b - a === 1 ? 'kommt 1 gleiche Pumpe dazu' : `kommen ${b - a} gleiche Pumpen dazu` : a - b === 1 ? 'fällt 1 Pumpe aus' : `fallen ${a - b} Pumpen aus`}. Wie lange (${m('x')} in Stunden) dauert es jetzt?` : `${a} Maschinen brauchen für einen Auftrag ${t} Stunden. Wie viele Stunden ${m('x')} brauchen ${b} gleiche Maschinen?`,
        find: [{ name: 'x', value: r, wrong: [[round((b * t) / a), `${more ? 'Mehr' : 'Weniger'} Maschinen brauchen ${more ? 'weniger' : 'mehr'} Zeit, nicht umgekehrt.`, INV], [a * t, 'So lange bräuchte eine allein. Verteil die Arbeit noch.'], ...(extra ? [[round((a * t) / Math.abs(b - a)), 'Rechne mit der neuen Gesamtzahl der Pumpen, nicht nur mit der Änderung.'] as const] : [])] }],
        check: `${b}\\cdot x=${a}\\cdot ${t}`,
        hints: ['Frag zuerst: Dauert es länger oder kürzer? Dann: Wie lange bräuchte eine allein?', `Eine allein bräuchte ${m(`${a}\\cdot ${t}=${a * t}`)} Stunden.`],
        solution: `Eine allein: ${a * t} Stunden. Mit ${b}: ${m(`x=\\frac{${a * t}}{${b}}=${dec(r)}`)}.`,
      });
    }
    const [m1, h1, m2, k, each] = [rng.int(2, 5), rng.int(2, 6), rng.int(2, 6), rng.int(2, 4), rng.int(2, 9)];
    const [n1, h2] = [m1 * h1 * each, h1 + k];
    const x = m2 * h2 * each;
    return ask({
      instruction: `${m1} Maschinen fertigen in ${h1} Stunden ${n1} Teile. Wie viele Teile ${m('x')} schaffen ${m2} Maschinen in ${h2} Stunden, und wie viele Teile ${m('e')} schafft eine Maschine in einer Stunde?`,
      find: [{ name: 'e', value: each, wrong: [[round(n1 / m1), 'Das schafft eine Maschine in der ganzen Zeit. Teile noch durch die Stunden.']] }, { name: 'x', value: x, wrong: [[round((n1 * m2) / m1), 'Die andere Arbeitszeit fehlt noch.'], [round((n1 * m1 * h2) / (m2 * h1)), 'Mehr Maschinen schaffen in derselben Zeit mehr Teile.', INV]] }],
      hints: ['Geh auf die kleinste Einheit: eine Maschine, eine Stunde.', `${m(`e=${n1}:${m1}:${h1}`)}.`],
      solution: `${m(`e=\\frac{${n1}}{${m1}\\cdot ${h1}}=${each}`)} und ${m(`x=${m2}\\cdot ${h2}\\cdot ${each}=${x}`)}.`,
    });
  },
};

const SITUATIONS: readonly (readonly [text: string, kind: 0 | 1 | 2, why: string])[] = [
  ['Je mehr Brötchen du kaufst, desto mehr bezahlst du (ohne Mengenrabatt).', 0, 'Doppelt so viele Brötchen kosten doppelt so viel.'],
  ['Eine Pumpe läuft gleichmäßig. Betrachtet werden Laufzeit und geförderte Wassermenge.', 0, 'In der doppelten Zeit fließt doppelt so viel.'],
  ['Betrachtet werden Länge und Gewicht eines Stahlrohrs von der Rolle.', 0, 'Ein doppelt so langes Stück wiegt doppelt so viel.'],
  ['Auf einer Landkarte werden Kartenstrecke und wirkliche Strecke verglichen.', 0, 'Doppelt so viele Zentimeter auf der Karte sind doppelt so viele Kilometer.'],
  ['Mehrere gleiche Bagger heben dieselbe Grube aus. Betrachtet werden Zahl der Bagger und Dauer.', 1, 'Doppelt so viele Bagger brauchen halb so lange.'],
  ['Du fährst immer dieselbe Strecke. Betrachtet werden Geschwindigkeit und Fahrzeit.', 1, 'Doppelt so schnell heißt halbe Fahrzeit.'],
  ['Ein Futtervorrat ist fest. Betrachtet werden Zahl der Pferde und Zahl der Tage, die er reicht.', 1, 'Doppelt so viele Pferde fressen den Vorrat in der halben Zeit.'],
  ['Ein Gewinn wird gleichmäßig verteilt. Betrachtet werden Zahl der Leute und Anteil je Person.', 1, 'Bei doppelt so vielen Leuten bekommt jeder die Hälfte.'],
  ['Betrachtet werden Alter und Körpergröße eines Menschen.', 2, 'Mit 40 ist niemand doppelt so groß wie mit 20.'],
  ['Eine Taxifahrt kostet 4 € Grundgebühr und dazu 2 € je Kilometer.', 2, 'Wegen der Grundgebühr kostet die doppelte Strecke nicht das Doppelte.'],
  ['Betrachtet werden Seitenlänge und Fläche eines Quadrats.', 2, 'Bei doppelter Seite ist die Fläche viermal so groß.'],
  ['Heißer Kaffee kühlt ab. Betrachtet werden Zeit und Temperatur.', 2, 'Nach der doppelten Zeit ist er nicht halb so warm.'],
];
export const relationGen: Spec = {
  id: grGen('relation'),
  title: 'Welcher Zusammenhang gilt?',
  skills: [grSkill('rule-of-three')],
  difficulties: [1, 3],
  provokes: [INV],
  ...VALUES,
  makeCore(rng, d) {
    const [text, kind, why] = rng.pick(d <= 1 ? SITUATIONS.filter((s) => s[1] < 2) : SITUATIONS);
    if (d <= 1) {
      return choiceCore({
        instruction: text,
        question: 'Die erste Größe verdoppelt sich. Was passiert mit der zweiten?',
        options: shuffle(rng, [
          { text: 'Sie verdoppelt sich auch.', correct: kind === 0, feedback: kind === 0 ? `Richtig. ${why}` : why, ...(kind === 0 ? {} : { bug: INV }) },
          { text: 'Sie halbiert sich.', correct: kind === 1, feedback: kind === 1 ? `Richtig. ${why}` : why, ...(kind === 1 ? {} : { bug: INV }) },
          { text: 'Sie bleibt gleich.', correct: false, feedback: why },
        ]),
        explanation: 'Stell dir immer die Verdopplung vor. Daran erkennst du den Zusammenhang am schnellsten.',
      });
    }
    // Stufe 3: Wertepaare prüfen
    const [a, k, f] = [rng.int(2, 6), rng.int(2, 9), rng.int(2, 4)];
    const start = kind === 1 ? k * f : k;
    const next = kind === 0 ? start * f : kind === 1 ? start / f : start * f + rng.pick([-1, 1, 2, 3]);
    const names = ['proportional: je mehr, desto mehr', 'antiproportional: je mehr, desto weniger', 'keins von beiden'];
    return choiceCore({
      instruction: `Gemessen wurden zwei Wertepaare: Zu ${a} gehört ${start}, zu ${a * f} gehört ${next}.`,
      question: 'Welcher Zusammenhang passt dazu?',
      options: shuffle(rng, names.map((t, i) => ({ text: t[0]!.toUpperCase() + t.slice(1), correct: i === kind, feedback: `${i === kind ? 'Richtig. ' : ''}Der erste Wert wird mit ${f} malgenommen. Der zweite ${kind === 0 ? 'auch' : kind === 1 ? `wird durch ${f} geteilt` : `müsste dann ${start * f} oder ${dec(round(start / f, 2))} sein, ist aber ${next}`}.`, ...(i !== kind && i < 2 && kind < 2 ? { bug: INV } : {}) }))),
      explanation: 'Proportional: Quotient bleibt gleich. Antiproportional: Produkt bleibt gleich.',
    });
  },
};

const SIGN = grBug('power-ten-sign');
export const scientificGen: Spec = {
  id: grGen('scientific'),
  title: 'Zahlen mit Zehnerpotenz',
  skills: [grSkill('powers-of-ten')],
  difficulties: ALL,
  provokes: [SIGN],
  ...VALUES,
  makeCore(rng, d) {
    const a = round(rng.int(11, 98) / 10);
    const NORM = `${m('a\\cdot 10^n')} mit ${m('1\\le a<10')}`;
    if (d <= 1) {
      const n = rng.int(2, 5);
      const v = round(a * 10 ** n);
      return ask({ instruction: `Schreib ohne Zehnerpotenz: ${m(`${dec(a)}\\cdot 10^${n}`)}`, find: [{ name: '\\text{Zahl}', value: v, wrong: [[v * 10, 'Eine Stelle zu weit verschoben.'], [v / 10, 'Das Komma muss noch eine Stelle weiter.'], [round(a * 10 * n), 'Zehn hoch n heißt nicht 10 mal n.']] }], hints: ['Die Hochzahl sagt, um wie viele Stellen das Komma nach rechts wandert.', `${n} Stellen nach rechts. Fehlende Stellen werden zu Nullen.`], solution: `Komma ${n} Stellen nach rechts: ${m(`${dec(a)}\\cdot 10^${n}=${v}`)}.` });
    }
    const small = d === 3;
    if (d <= 3) {
      const n = small ? -rng.int(2, 5) : rng.int(3, 7);
      const v = small ? (a / 10 ** -n).toFixed(1 - n) : String(round(a * 10 ** n));
      const shown = m(v.replace(/0+$/, (z) => (small ? '' : z)).replace('.', '{,}'));
      return ask({ instruction: `Schreib ${shown} als ${NORM}.`, find: [{ name: 'a', value: a, wrong: [[a * 10, 'Vor dem Komma darf nur eine Ziffer stehen.'], [a / 10, 'Vor dem Komma muss eine Ziffer stehen, die nicht 0 ist.']] }, { name: 'n', value: n, wrong: [[-n, small ? 'Die Zahl ist kleiner als 1, die Hochzahl muss negativ sein.' : 'Die Zahl ist groß, die Hochzahl muss positiv sein.', SIGN], [n + 1, 'Zähl die Stellen noch einmal: vom alten Platz des Kommas bis hinter die erste Ziffer.']] }], hints: ['Schieb das Komma, bis genau eine Ziffer davor steht, die nicht 0 ist.', `Das sind ${Math.abs(n)} Stellen nach ${small ? 'rechts, die Hochzahl wird also negativ' : 'links, die Hochzahl ist also positiv'}.`], solution: `${m(`a=${dec(a)}`)} und ${m(`n=${n}`)}.` });
    }
    const [x, y, p, q] = until(() => {
      const t = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 8), -rng.int(2, 8)] as const;
      return t[0] * t[1] >= 10 && t[0] * t[1] % 10 !== 0 ? t : null;
    });
    if (d === 4)
      return ask({ instruction: `Berechne ${m(`\\left(${x}\\cdot 10^{${p}}\\right)\\cdot\\left(${y}\\cdot 10^{${q}}\\right)`)} und schreib das Ergebnis als ${NORM}.`, find: [{ name: 'a', value: (x * y) / 10, wrong: [[x * y, 'Vor dem Komma darf nur eine Ziffer stehen. Schieb das Komma noch eine Stelle.']] }, { name: 'n', value: p + q + 1, wrong: [[p + q, 'Durch das Verschieben des Kommas kommt noch 1 dazu.'], [p - q, 'Die negative Hochzahl wird addiert, das macht sie kleiner.', SIGN], [p * q, 'Beim Malnehmen werden Hochzahlen addiert.']] }], hints: ['Zahlen für sich malnehmen, Hochzahlen für sich addieren.', `${m(`${x * y}\\cdot 10^{${p + q}}`)}. Jetzt noch das Komma verschieben.`], solution: `${m(`${x * y}\\cdot 10^{${p + q}}`)}, also ${m(`a=${dec((x * y) / 10)}`)} und ${m(`n=${p + q + 1}`)}.` });
    return ask({ instruction: `Welche Zahlen gehören für ${m('a')} und ${m('n')} hin? ${m(`\\left(${x}\\cdot 10^{${p}}\\right)\\cdot\\left(a\\cdot 10^n\\right)=${dec((x * y) / 10)}\\cdot 10^{${p + q + 1}}`)}, dabei ist ${m('a')} eine ganze Zahl von 1 bis 9.`, find: [{ name: 'a', value: y, wrong: [[(y / 10), `Mit ${m('a')} von 1 bis 9 passt nur ${x * y} als Produkt.`]] }, { name: 'n', value: q, wrong: [[-q, 'Prüf das Vorzeichen der Hochzahl.', SIGN], [q + 1, 'Das Komma wurde im Ergebnis um eine Stelle verschoben. Zieh das wieder ab.']] }], check: `\\left(${x}\\cdot 10^{${p}}\\right)\\cdot a\\cdot 10^n=${dec((x * y) / 10)}\\cdot 10^{${p + q + 1}}`, hints: [`Schreib das Ergebnis um: ${m(`${x * y}\\cdot 10^{${p + q}}`)}.`, `${m(`${x}\\cdot a=${x * y}`)} und ${m(`${p}+n=${p + q}`)}.`], solution: `${m(`a=${y}`)} und ${m(`n=${q}`)}.` });
  },
};

const DIR = grBug('unit-direction');
const STEP = grBug('prefix-step');
const PREFIX = { G: 9, M: 6, k: 3, '': 0, m: -3, '\\mu ': -6, n: -9 } as const;
const PREFIX_NAME: Readonly<Record<string, string>> = { G: 'Giga', M: 'Mega', k: 'Kilo', '': 'die Einheit ohne Vorsatz', m: 'Milli', '\\mu ': 'Mikro', n: 'Nano' };
export const prefixGen: Spec = {
  id: grGen('prefixes'),
  title: 'Vorsätze: Kilo, Milli, Mikro',
  skills: [grSkill('powers-of-ten')],
  difficulties: [1, 3, 5],
  provokes: [DIR, STEP, SIGN],
  ...VALUES,
  makeCore(rng, d) {
    const unit = (p: string, u: string) => m(`\\text{${p === '\\mu ' ? 'µ' : p}${u}}`);
    if (d >= 5) {
      const [i, r] = [rng.int(2, 25), rng.int(2, 12)];
      const mV = rng.chance(0.5);
      return ask({ instruction: `Durch einen Widerstand von ${r} ${unit('k', 'Ω')} fließen ${i} ${unit(mV ? '\\mu ' : 'm', 'A')}. Wie groß ist die Spannung ${m('U')} in ${unit(mV ? 'm' : '', 'V')}? Es gilt ${m('U=R\\cdot I')}.`, find: [{ name: 'U', value: i * r, wrong: [[i * r * 1000, 'Kilo und der kleine Vorsatz heben sich zum Teil auf. Addiere die Hochzahlen.', SIGN], [(i * r) / 1000, 'Addiere die Hochzahlen beider Vorsätze.', SIGN]] }], hints: ['Schreib beide Vorsätze als Zehnerpotenz und addiere die Hochzahlen.', `Kilo ist ${m('10^3')}, ${mV ? 'Mikro' : 'Milli'} ist ${m(`10^{${mV ? -6 : -3}}`)}. Zusammen ${m(`10^{${mV ? -3 : 0}}`)}.`], solution: `${m(`U=${r}\\cdot ${i}=${i * r}`)}, denn die Vorsätze ergeben zusammen ${m(`10^{${mV ? -3 : 0}}`)}.` });
    }
    const [from, to] = until(() => {
      const ks = Object.keys(PREFIX) as (keyof typeof PREFIX)[];
      const x = [rng.pick(d <= 1 ? (['k', '', 'm'] as const) : ks), rng.pick(d <= 1 ? (['k', '', 'm'] as const) : ks)] as const;
      return Math.abs(PREFIX[x[0]] - PREFIX[x[1]]) === 3 && (d <= 1 || Math.abs(PREFIX[x[0]]) + Math.abs(PREFIX[x[1]]) > 3) ? x : null;
    });
    const k = PREFIX[from] - PREFIX[to];
    const x = k > 0 ? round(rng.int(2, 99) / rng.pick([10, 100])) : rng.int(2, 99) * 10;
    const r = k > 0 ? round(x * 1000) : round(x / 1000);
    const u = rng.pick(d <= 1 ? ['m', 'g', 'V', 'A'] : ['V', 'A', 'W']);
    return ask({ instruction: `Rechne ${d$(x)} ${unit(from, u)} in ${unit(to, u)} um.`, find: [{ name: '\\text{Wert}', value: r, wrong: [[k > 0 ? round(x / 1000) : x * 1000, 'Falsche Richtung: In der kleineren Einheit wird die Zahl größer.', DIR], [k > 0 ? round(x * 100) : round(x / 100), 'Von Vorsatz zu Vorsatz sind es drei Stellen, nicht zwei.', STEP], [k > 0 ? round(x * 10000) : round(x / 10000, 9), 'Von Vorsatz zu Vorsatz sind es immer drei Stellen.', STEP]] }], hints: ['Wird die Einheit kleiner, wird die Zahl größer, und umgekehrt.', `Zwischen den Einheiten liegen drei Stellen: ${PREFIX_NAME[from]} und ${PREFIX_NAME[to]}.`], solution: `Komma drei Stellen nach ${k > 0 ? 'rechts' : 'links'}: ${m(dec(r))} ${unit(to, u)}.` });
  },
};

const SQ = grBug('unit-square');
const MIN = grBug('minutes-decimal');
const TEMPO = grBug('speed-direction');
interface Conv { readonly from: string; readonly to: string; readonly f: number; readonly why: string; readonly len?: number }
const LENGTH: readonly Conv[] = [
  { from: 'm', to: 'cm', f: 100, why: '1 m sind 100 cm.' }, { from: 'cm', to: 'mm', f: 10, why: '1 cm sind 10 mm.' }, { from: 'km', to: 'm', f: 1000, why: '1 km sind 1000 m.' }, { from: 'm', to: 'mm', f: 1000, why: '1 m sind 1000 mm.' }, { from: 'kg', to: 'g', f: 1000, why: '1 kg sind 1000 g.' }, { from: 't', to: 'kg', f: 1000, why: '1 t sind 1000 kg.' },
];
const TIME: readonly Conv[] = [{ from: 'h', to: 'min', f: 60, why: 'Eine Stunde hat 60 Minuten.' }, { from: 'min', to: 's', f: 60, why: 'Eine Minute hat 60 Sekunden.' }, { from: 'Tage', to: 'h', f: 24, why: 'Ein Tag hat 24 Stunden.' }];
const AREA: readonly Conv[] = [{ from: 'cm²', to: 'mm²', f: 100, len: 10, why: 'Ein Quadratzentimeter ist 10 mm mal 10 mm groß.' }, { from: 'm²', to: 'cm²', f: 10000, len: 100, why: 'Ein Quadratmeter ist 100 cm mal 100 cm groß.' }, { from: 'm²', to: 'dm²', f: 100, len: 10, why: 'Ein Quadratmeter ist 10 dm mal 10 dm groß.' }];
const VOLUME: readonly Conv[] = [{ from: 'm³', to: 'l', f: 1000, len: 10, why: 'Ein Kubikmeter ist 10 dm mal 10 dm mal 10 dm groß, und 1 dm³ ist 1 Liter.' }, { from: 'cm³', to: 'mm³', f: 1000, len: 10, why: 'Ein Kubikzentimeter ist 10 mm mal 10 mm mal 10 mm groß.' }, { from: 'l', to: 'cm³', f: 1000, len: 10, why: 'Ein Liter ist ein Würfel mit 10 cm Kante.' }];
export const unitGen: Spec = {
  id: grGen('unit-convert'),
  title: 'Länge, Zeit, Fläche, Volumen',
  skills: [grSkill('units')],
  difficulties: ALL,
  provokes: [SQ, DIR, STEP, MIN],
  ...VALUES,
  makeCore(rng, d) {
    if (d >= 5) {
      if (rng.chance(0.5)) {
        const rho = rng.pick([0.8, 0.9, 1.2, 2.7, 7.8, 8.9, 11.3, 2.4]);
        const v = rng.int(2, 9);
        return ask({ instruction: `Ein Werkstoff wiegt ${dec(rho)} g je cm³. Wie viel wiegt 1 m³ davon (${m('r')} in kg), und wie viel wiegen ${v} Liter (${m('w')} in kg)?`, find: [{ name: 'r', value: round(rho * 1000), wrong: [[round(rho * 10), 'Ein Kubikmeter hat 100 · 100 · 100 Kubikzentimeter, nicht nur 100.', SQ], [rho, 'So viel wiegt ein Liter, in Kilogramm.']] }, { name: 'w', value: round(rho * v), wrong: [[round(rho * v * 1000), 'Das sind Gramm. Gefragt sind Kilogramm.']] }], hints: ['1 m³ sind eine Million cm³, und 1 kg sind 1000 g.', `Ein Liter sind 1000 cm³. Er wiegt also ${dec(rho)} kg.`], solution: `${m(`r=\\frac{${dec(rho)}\\cdot 1000000}{1000}=${dec(round(rho * 1000))}`)} und ${m(`w=${v}\\cdot ${dec(rho)}=${dec(round(rho * v))}`)}.` });
      }
      const [q, t] = [rng.int(2, 20) * 5, rng.int(2, 8)];
      return ask({ instruction: `Eine Pumpe fördert ${q} Liter in der Minute. Wie viele Kubikmeter ${m('q')} sind das in einer Stunde, und wie viele Kubikmeter ${m('V')} in ${t} Stunden?`, find: [{ name: 'q', value: round((q * 60) / 1000), wrong: [[q * 60, 'Das sind Liter. Tausend Liter sind ein Kubikmeter.'], [round((q * 60) / 100), 'Ein Kubikmeter hat 1000 Liter, nicht 100.', SQ], [round(q / 1000), 'Das ist die Menge in einer Minute.']] }, { name: 'V', value: round((q * 60 * t) / 1000), wrong: [[round((q * t) / 1000), 'Rechne erst von Minuten auf Stunden um.']] }], hints: ['Rechne zuerst die Zeit um, dann die Menge.', `In einer Stunde sind es ${q * 60} Liter.`], solution: `${m(`q=\\frac{${q}\\cdot 60}{1000}=${dec(round((q * 60) / 1000))}`)} und ${m(`V=${t}\\cdot ${dec(round((q * 60) / 1000))}=${dec(round((q * 60 * t) / 1000))}`)}.` });
    }
    const c = rng.pick(d <= 1 ? LENGTH : d === 2 ? TIME : d === 3 ? AREA : [...VOLUME, ...AREA]);
    const back = d === 4 ? rng.chance(0.75) : d <= 1 && rng.chance(0.4);
    const v = d === 2 ? rng.pick([0.25, 0.5, 0.75, 1.5, 2.5, 1.25, 1.75, 3.5, 0.1, 0.2, 1.2, 2.25]) : round(rng.int(12, 95) / 10);
    const x = back ? round(v * c.f) : v;
    const r = back ? v : round(v * c.f);
    const [a, b] = back ? [c.to, c.from] : [c.from, c.to];
    const flip = round(back ? x * c.f : x / c.f);
    const lin = c.len ? round(back ? x / c.len : x * c.len) : 0;
    return ask({
      instruction: `Rechne ${d$(x)} ${a} in ${b} um.`,
      find: [{ name: '\\text{Wert}', value: r, wrong: [...(c.len ? [[lin, `${c.why} Mit ${c.len} rechnest du nur eine Länge um.`, SQ] as const] : []), ...(d === 2 && v % 1 && v > 1 && c.f === 60 ? [[round(Math.floor(v) * 60 + (v % 1) * 100), `Hinter dem Komma stehen keine ${b === 's' ? 'Sekunden' : 'Minuten'}, sondern Teile von ${a === 'h' ? 'einer Stunde' : 'einer Minute'}: ${dec(round(v % 1)).replace('{,}', ',')} · 60.`, MIN] as const] : []), ...(d !== 2 ? [] : c.f === 60 ? [[round(v * 100), 'Eine Stunde hat 60 Minuten und eine Minute 60 Sekunden, nicht 100.', MIN] as const] : [[round(v * 100), 'Ein Tag hat 24 Stunden, nicht 100.'] as const]), ...(d <= 1 && c.f === 1000 ? [[back ? round(x / 100) : round(x * 100), `${c.why} Der Faktor 100 gehört zu Zentimeter und Meter.`, STEP] as const] : []), ...(flip >= 1e-5 ? [[flip, 'Falsche Richtung: In der kleineren Einheit wird die Zahl größer.', DIR] as const] : [])] }],
      hints: ['Überleg zuerst: Wird die Zahl größer oder kleiner?', c.why],
      solution: `${c.why} Also ${m(back ? `${dec(x)}:${c.f}=${dec(r)}` : `${dec(x)}\\cdot ${c.f}=${dec(r)}`)}.`,
    });
  },
};

export const speedGen: Spec = {
  id: grGen('speed'),
  title: 'Geschwindigkeit umrechnen',
  skills: [grSkill('units')],
  difficulties: [2, 4, 5],
  provokes: [TEMPO],
  ...VALUES,
  makeCore(rng, d) {
    const s = rng.int(1, 20) * 2.5;
    const k = round(s * 3.6);
    if (d === 2) return ask({ instruction: `Rechne ${d$(k)} km/h in m/s um.`, find: [{ name: '\\text{Wert}', value: s, wrong: [[round(k * 3.6), 'Falsche Richtung: In einer Sekunde kommst du weniger Meter weit, als du km in der Stunde fährst.', TEMPO], [round((k * 1000) / 60), 'Eine Stunde hat 3600 Sekunden, nicht 60.']] }], hints: ['1 km/h heißt: 1000 Meter in 3600 Sekunden.', 'Deshalb teilst du durch 3,6.'], solution: `${m(`${dec(k)}:3{,}6=${dec(s)}`)} m/s.` });
    if (d === 4) {
      const t = rng.int(2, 9) * 10;
      return ask({ instruction: `Ein Zug fährt gleichmäßig mit ${d$(s)} m/s. Wie viel ist das in km/h (${m('v')}), und wie weit (${m('w')} in m) kommt er in ${t} Sekunden?`, find: [{ name: 'v', value: k, wrong: [[round(s / 3.6, 4), 'Von m/s nach km/h wird die Zahl größer.', TEMPO], [round(s * 60), 'Es fehlt noch der Schritt von Metern zu Kilometern und von Minuten zu Stunden.']] }, { name: 'w', value: round(s * t), wrong: [[round(k * t), 'Zu Sekunden gehört m/s, nicht km/h.']] }], hints: ['Von m/s nach km/h nimmst du mal 3,6.', 'Weg ist Geschwindigkeit mal Zeit, mit passenden Einheiten.'], solution: `${m(`v=3{,}6\\cdot ${dec(s)}=${dec(k)}`)} und ${m(`w=${dec(s)}\\cdot ${t}=${dec(round(s * t))}`)}.` });
    }
    const [v, min] = [rng.int(2, 13) * 10, rng.pick([6, 12, 15, 18, 24, 30, 36, 45, 48])];
    const w = round((v * min) / 60);
    const k5 = rng.pick([2, 4, 5, 10]);
    const t = 60 / k5;
    return ask({ instruction: `Du fährst ${d$(w)} km in ${min} Minuten. Wie groß ist deine Geschwindigkeit ${m('v')} in km/h, und wie viele Minuten ${m('t')} brauchst du bei diesem Tempo für ${d$(round(v / k5))} km?`, find: [{ name: 'v', value: v, wrong: [[round(w / min, 4), 'Das sind Kilometer je Minute. Rechne die Minuten in Stunden um.'], [round((w * min) / 60, 4), 'Geschwindigkeit ist Weg geteilt durch Zeit.']] }, { name: 't', value: t, wrong: [[1 / k5, 'Das sind Stunden. Gefragt sind Minuten.'], [100 / k5, 'Eine Stunde hat 60 Minuten, nicht 100.']] }], hints: [`${min} Minuten sind ${m(`\\frac{${min}}{60}`)} Stunden.`, `${m(`v=${dec(w)}:${dec(round(min / 60))}`)}. In einer Stunde schaffst du ${v} km. Welcher Teil davon ist ${dec(round(v / k5))} km?`], solution: `${m(`v=\\frac{${dec(w)}}{${min}}\\cdot 60=${v}`)}. Für ${dec(round(v / k5))} km: ${m(`t=\\frac{${dec(round(v / k5))}}{${v}}\\cdot 60=${t}`)}.` });
  },
};
