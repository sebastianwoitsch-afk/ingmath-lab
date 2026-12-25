/** G1–G3: negative Zahlen, Rechenreihenfolge, Teiler. */
import { signed as plus } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import { add, div, mul, neg, num, pow } from '@core/math/ast';
import { grBug, grGen, grSkill } from '../ids';
import { ALL, ask, calcCore, gcd, LINES, m, nonZero, par, type Spec, until, VALUES } from './common';

/** „− (−b)“ als eigener Knoten: Der Parser würde daraus sofort + b machen. */
const lessNeg = (b: number) => neg(num(-b));
const CALC = 'Berechne ohne Taschenrechner.';

export const signedAddGen: Spec = {
  id: grGen('signed-add'),
  title: 'Negative Zahlen: plus und minus',
  skills: [grSkill('signed')],
  difficulties: ALL,
  provokes: [grBug('minus-minus')],
  ...LINES,
  makeCore(rng, d) {
    const [a, b, c, e] = [nonZero(rng, -9, 12), rng.int(2, 12), rng.int(2, 15), rng.int(2, 9)];
    if (d <= 1) return calcCore(add(num(a), lessNeg(b)), CALC);
    if (d === 2) return calcCore(add(num(a), lessNeg(b), neg(num(c))), CALC);
    if (d === 3) return calcCore(add(num(-c), lessNeg(b), num(e), lessNeg(rng.int(2, 9))), CALC);
    // Stufe 4: Minus vor einer Klammer, die selbst negativ wird
    return calcCore(add(num(a), neg(add(num(b), neg(num(b + c)))), lessNeg(e)), CALC);
  },
  asks: {
    5(rng) {
      const [a, x] = [nonZero(rng, -12, 12), nonZero(rng, -12, 12)];
      const minus = rng.chance(0.6);
      const r = minus ? a - x : a + x;
      return ask({
        instruction: `Welche Zahl gehört für ${m('x')} hin? ${m(`${a}${minus ? '-' : '+'}x=${r}`)}`,
        find: [{ name: 'x', value: x, wrong: [[-x, 'Setz deine Zahl zur Probe ein. Das Vorzeichen passt nicht.', grBug('minus-minus')], [r + a, 'Vom Ergebnis zurück musst du abziehen, nicht dazuzählen.']] }],
        check: `${a}${minus ? '-' : '+'}x=${r}`,
        hints: [`Stell dir den Zahlenstrahl vor: Du startest bei ${a} und landest bei ${r}.`, minus ? `${m(`x=${a}-${par(r)}`)}.` : `${m(`x=${r}-${par(a)}`)}.`],
        solution: `${m(minus ? `x=${a}-${par(r)}=${x}` : `x=${r}-${par(a)}=${x}`)}. Probe: ${m(`${a}${minus ? '-' : '+'}${par(x)}=${r}`)}.`,
      });
    },
  },
};

export const signedMulGen: Spec = {
  id: grGen('signed-mul'),
  title: 'Negative Zahlen: mal und geteilt',
  skills: [grSkill('signed')],
  difficulties: ALL,
  provokes: [grBug('sign-product')],
  ...LINES,
  makeCore(rng, level, mode) {
    const d = mode === 'scratchpad' ? level : Math.max(2, level);
    const [a, b, c, e] = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 12), rng.int(2, 6)];
    if (d <= 1) return calcCore(mul(num(rng.chance(0.6) ? -a : a), num(-b)), CALC);
    if (d === 2) return calcCore(add(mul(num(-a), num(-b)), neg(num(c))), CALC);
    if (d === 3) return calcCore(add(mul(num(-a), num(-b)), neg(mul(num(c), num(-e)))), CALC);
    // Stufe 4: Quadrat mit und ohne Klammer, dazu ein Bruch
    return calcCore(add(rng.chance(0.5) ? pow(num(-e), num(2)) : neg(pow(num(e), num(2))), mul(num(-a), num(-b)), div(num(-c * e), num(e))), CALC);
  },
  asks: {
    5(rng) {
      const [a, x, c] = [nonZero(rng, -9, 9), nonZero(rng, -9, 9), nonZero(rng, -15, 15)];
      const k = Math.abs(a) === 1 ? a * 4 : a;
      const r = k * x + c;
      return ask({
        instruction: `Welche Zahl gehört für ${m('x')} hin? ${m(`${k}\\cdot x${plus(c)}=${r}`)}`,
        find: [{ name: 'x', value: x, wrong: [[-x, 'Prüf das Vorzeichen: Gleiche Vorzeichen ergeben plus, verschiedene minus.', grBug('sign-product')], [k * x, `Teile noch durch ${k}.`]] }],
        check: `${k}\\cdot x${plus(c)}=${r}`,
        hints: [`Mach zuerst die ${c > 0 ? 'Addition' : 'Subtraktion'} rückgängig, dann die Multiplikation.`, `${m(`${k}\\cdot x=${k * x}`)}.`],
        solution: `${m(`${k}\\cdot x=${k * x}`)}, also ${m(`x=${k * x}:${par(k)}=${x}`)}.`,
      });
    },
  },
};

export const signedLifeGen: Spec = {
  id: grGen('signed-life'),
  title: 'Temperatur, Konto, Stockwerk',
  skills: [grSkill('signed')],
  difficulties: [1, 3, 5],
  provokes: [grBug('minus-minus')],
  ...VALUES,
  makeCore(rng, d) {
    if (d <= 1) {
      const [t, k] = [rng.int(-9, 6), rng.int(3, 14)];
      const up = rng.chance(0.5);
      const r = up ? t + k : t - k;
      return ask({
        instruction: `Am Abend zeigt das Thermometer ${t} °C. Bis zum Morgen wird es ${k} Grad ${up ? 'wärmer' : 'kälter'}. Welche Temperatur ${m('T')} (in °C) herrscht dann?`,
        find: [{ name: 'T', value: r, wrong: [[up ? t - k : t + k, 'Du bist in die falsche Richtung gegangen.'], [-r, 'Das Vorzeichen stimmt nicht. Geh auf dem Thermometer über die Null.']] }],
        hints: ['Wärmer heißt auf dem Thermometer nach oben, kälter nach unten.', `${m(`${t}${up ? '+' : '-'}${k}`)}.`],
        solution: `${m(`T=${t}${up ? '+' : '-'}${k}=${r}`)} °C.`,
      });
    }
    if (d === 3) {
      const [cold, warm] = [-rng.int(3, 25), rng.int(2, 30)];
      return ask({
        instruction: `Im Gefrierraum sind es ${cold} °C, in der Halle davor ${warm} °C. Wie groß ist der Unterschied ${m('u')} in Grad, und wie warm (${m('T')} in °C) ist es genau in der Mitte zwischen beiden Werten?`,
        find: [
          { name: 'u', value: warm - cold, wrong: [[Math.abs(warm + cold), 'Der Unterschied reicht vom Minusbereich über die Null bis ins Plus. Beide Strecken zählen.', grBug('minus-minus')]] },
          { name: 'T', value: (warm + cold) / 2, wrong: [[(warm - cold) / 2, 'Das ist der halbe Abstand. Zähl ihn noch zum kälteren Wert dazu.']] },
        ],
        hints: ['Unterschied heißt: größerer Wert minus kleinerer Wert.', `${m(`u=${warm}-\\left(${cold}\\right)`)}. Für die Mitte beide Werte addieren und halbieren.`],
        solution: `${m(`u=${warm}+${-cold}=${warm - cold}`)} und ${m(`T=\\frac{${warm}+\\left(${cold}\\right)}{2}=${String((warm + cold) / 2).replace('.', '{,}')}`)}.`,
      });
    }
    const [end, rent, wage] = [rng.int(-20, 20) * 10, rng.int(30, 80) * 10, rng.int(90, 200) * 10];
    const start = end + rent - wage;
    return ask({
      instruction: `Am Monatsende steht dein Konto bei ${end} €. Davor kamen ${wage} € Lohn dazu und ${rent} € Miete gingen ab. Wie hoch war der Kontostand ${m('s')} (in €) ganz am Anfang?`,
      find: [{ name: 's', value: start, wrong: [[end + wage - rent, 'Du hast vorwärts gerechnet. Rückwärts wird aus dem Lohn ein Minus und aus der Miete ein Plus.', grBug('minus-minus')], [-start, 'Das Vorzeichen stimmt nicht. Mach die Probe vorwärts.']] }],
      check: `s+${wage}-${rent}=${end}`,
      hints: ['Spul die Buchungen zurück: Was dazukam, ziehst du ab. Was abging, zählst du dazu.', `${m(`s=${end}-${wage}+${rent}`)}.`],
      solution: `${m(`s=${end}-${wage}+${rent}=${start}`)}.`,
    });
  },
};

export const orderGen: Spec = {
  id: grGen('order'),
  title: 'Klammer, Hochzahl, Punkt, Strich',
  skills: [grSkill('order')],
  difficulties: ALL,
  provokes: [grBug('left-to-right'), grBug('right-to-left')],
  ...LINES,
  makeCore(rng, d) {
    const [a, b, c, e] = [rng.int(10, 40), rng.int(2, 6), rng.int(2, 7), rng.int(1, 5)];
    // Lauter Strichrechnung: von links nach rechts
    if (d <= 2 && rng.chance(0.3)) return calcCore(d <= 1 ? `${a + 12}-${b + c}-${c}` : `${a + 12}-${b * c}+${c}-${e}`, CALC);
    if (d <= 1) return calcCore(`${a}${rng.chance(0.5) ? '+' : '-'}${b}\\cdot ${c}`, CALC);
    if (d === 2) return calcCore(`${a}-${b}\\cdot\\left(${c}+${e}\\right)`, CALC);
    if (d === 3) return calcCore(`${a}-${b}\\cdot\\left(${rng.int(1, 3)}+${rng.int(1, 2)}\\right)^2`, CALC);
    // Stufe 4: Bruchstrich als Klammer, negatives Zwischenergebnis
    return calcCore(`${b}\\cdot\\left(${e}-${e + rng.int(2, 4)}\\right)^2-\\frac{${b * c}+${b * e}}{${b}}`, CALC);
  },
  asks: {
    5(rng) {
      const [b, x, e, a] = [rng.int(2, 7), rng.int(2, 9), rng.int(1, 6), rng.int(5, 40)];
      const r = a - b * (x + e);
      return ask({
        instruction: `Welche Zahl gehört für ${m('x')} hin? ${m(`${a}-${b}\\cdot\\left(x+${e}\\right)=${r}`)}`,
        find: [{ name: 'x', value: x, wrong: [[x + e, `Das ist der Wert der ganzen Klammer. Zieh noch ${e} ab.`], [b * (x + e), `Teile noch durch ${b}, dann bist du bei der Klammer.`]] }],
        check: `${a}-${b}\\cdot\\left(x+${e}\\right)=${r}`,
        hints: ['Mach die Schritte rückgängig, den letzten zuerst: erst Strich, dann Punkt, dann die Klammer.', `${m(`${b}\\cdot\\left(x+${e}\\right)=${b * (x + e)}`)}.`],
        solution: `Die Klammer ist ${m(`${b * (x + e)}:${b}=${x + e}`)}, also ${m(`x=${x + e}-${e}=${x}`)}.`,
      });
    },
  },
};

export const orderBuildGen: Spec = {
  id: grGen('order-build'),
  title: 'Welche Rechnung passt?',
  skills: [grSkill('order')],
  difficulties: [1, 3],
  provokes: [grBug('left-to-right')],
  ...VALUES,
  makeCore(rng, d) {
    const [n, k, r] = [rng.int(3, 9), rng.int(4, 12), rng.int(2, 9)];
    if (d <= 1) {
      const [thing, box] = rng.pick([['Schrauben', 'Tüten'], ['Eier', 'Schachteln'], ['Fliesen', 'Kartons'], ['Batterien', 'Packungen']] as const);
      return choiceCore({
        instruction: `Du hast ${r} einzelne ${thing} und dazu ${n} ${box} mit je ${k} ${thing}.`,
        question: 'Welche Rechnung liefert die Gesamtzahl?',
        options: shuffle(rng, [
          { text: m(`${r}+${n}\\cdot ${k}`), correct: true, feedback: 'Richtig. Punkt vor Strich: Erst der Inhalt der Packungen, dann die einzelnen dazu.' },
          { text: m(`\\left(${r}+${n}\\right)\\cdot ${k}`), correct: false, feedback: `Hier wären auch die ${r} einzelnen Teile volle Packungen.`, bug: grBug('left-to-right') },
          { text: m(`${r}\\cdot ${n}+${k}`), correct: false, feedback: `Mal gehört zwischen die Zahl der Packungen und ihren Inhalt: ${n} mal ${k}.` },
        ]),
        explanation: 'Mal bindet stärker als Plus. Deshalb braucht diese Rechnung keine Klammer.',
      });
    }
    const [price, off] = [rng.int(12, 40), rng.int(2, 9)];
    return choiceCore({
      instruction: `Ein Werkzeug kostet ${price} €. Du kaufst ${n} Stück und bekommst auf jedes ${off} € Nachlass. Am Ende kommen einmal ${r} € Versand dazu.`,
      question: 'Welche Rechnung liefert den Endpreis?',
      options: shuffle(rng, [
        { text: m(`${n}\\cdot\\left(${price}-${off}\\right)+${r}`), correct: true, feedback: 'Richtig. Der Nachlass gilt je Stück, der Versand nur einmal.' },
        { text: m(`${n}\\cdot ${price}-${off}+${r}`), correct: false, feedback: 'Ohne Klammer wird der Nachlass nur ein einziges Mal abgezogen.', bug: grBug('left-to-right') },
        { text: m(`${n}\\cdot\\left(${price}-${off}+${r}\\right)`), correct: false, feedback: `So würdest du den Versand ${n}-mal bezahlen.` },
        { text: m(`\\left(${n}+${r}\\right)\\cdot\\left(${price}-${off}\\right)`), correct: false, feedback: 'Stückzahl und Versandkosten darf man nicht zusammenzählen.' },
      ]),
      explanation: 'Eine Klammer setzt du genau dann, wenn Plus oder Minus vor dem Mal dran sein soll.',
    });
  },
};

export const primeGen: Spec = {
  id: grGen('prime-factors'),
  title: 'Primfaktoren',
  skills: [grSkill('divisors')],
  difficulties: [1, 3, 5],
  provokes: [],
  ...VALUES,
  makeCore(rng, d) {
    const [a, b, c] = [rng.int(1, d <= 1 ? 4 : 5), rng.int(1, d <= 1 ? 2 : 3), d <= 1 ? 0 : rng.int(1, 2)];
    const n = 2 ** a * 3 ** b * 5 ** c;
    const shown = `2^{a}\\cdot 3^{b}${c ? '\\cdot 5^{c}' : ''}`;
    if (d >= 5) {
      const e = [a, b, c].map((x) => x % 2);
      const k = 2 ** e[0]! * 3 ** e[1]! * 5 ** e[2]!;
      if (k === 1) return primeGen.makeCore(rng, d, 'scratchpad');
      return ask({
        instruction: `Mit welcher kleinsten Zahl ${m('k')} musst du ${n} malnehmen, damit eine Quadratzahl herauskommt?`,
        find: [{ name: 'k', value: k, wrong: [[n, 'Das ergibt zwar eine Quadratzahl, es geht aber kleiner.']] }],
        hints: ['In einer Quadratzahl kommt jeder Primfaktor geradzahlig oft vor.', `${m(`${n}=2^{${a}}\\cdot 3^{${b}}\\cdot 5^{${c}}`)}. Welche Hochzahlen sind ungerade?`],
        solution: `${m(`${n}=2^{${a}}\\cdot 3^{${b}}\\cdot 5^{${c}}`)}. Es fehlt ${m(`k=${k}`)}, denn ${m(`${n}\\cdot ${k}=${Math.sqrt(n * k)}^2`)}.`,
      });
    }
    return ask({
      instruction: `Zerlege ${n} in Primfaktoren: ${m(`${n}=${shown}`)}. Wie heißen die Hochzahlen?`,
      find: [
        { name: 'a', value: a, wrong: [[2 ** a, 'Gefragt ist, wie oft die 2 vorkommt, nicht der Wert der Potenz.']] },
        { name: 'b', value: b, wrong: [[3 ** b, 'Gefragt ist, wie oft die 3 vorkommt, nicht der Wert der Potenz.']] },
        ...(c ? [{ name: 'c', value: c, wrong: [[5 ** c, 'Gefragt ist, wie oft die 5 vorkommt, nicht der Wert der Potenz.'] as const] }] : []),
      ],
      check: `${n}=${shown}`,
      hints: ['Teile so lange durch 2, bis es nicht mehr aufgeht. Dann durch 3, dann durch 5.', `Nach dem Teilen durch 2 bleibt ${n / 2 ** a} übrig.`],
      solution: `${m(`${n}=2^{${a}}\\cdot 3^{${b}}${c ? `\\cdot 5^{${c}}` : ''}`)}.`,
    });
  },
};

export const gcdGen: Spec = {
  id: grGen('gcd-lcm'),
  title: 'ggT und kgV',
  skills: [grSkill('divisors')],
  difficulties: ALL,
  provokes: [grBug('gcd-lcm-swapped')],
  ...VALUES,
  makeCore(rng, d) {
    const [x, y, g] = until(() => {
      const p = [rng.int(2, d <= 2 ? 6 : 9), rng.int(2, d <= 2 ? 6 : 9), rng.int(2, d <= 2 ? 6 : 12)] as const;
      return p[0] < p[1] && gcd(p[0], p[1]) === 1 && p[0] * p[1] * p[2] <= 420 ? p : null;
    });
    const [a, b, l] = [x * g, y * g, x * y * g];
    const G = { name: '\\text{ggT}', value: g, wrong: [[l, 'Das ist das kgV. Der ggT muss in beide Zahlen hineinpassen.', grBug('gcd-lcm-swapped')], [1, `Es geht größer: Beide Zahlen sind durch ${g} teilbar.`]] as const };
    const K = { name: '\\text{kgV}', value: l, wrong: [[g, 'Das ist der ggT. Das kgV ist mindestens so groß wie die größere Zahl.', grBug('gcd-lcm-swapped')], [a * b, 'Das ist ein gemeinsames Vielfaches, aber nicht das kleinste.']] as const };
    const way = `${m(`${a}=${g}\\cdot ${x}`)} und ${m(`${b}=${g}\\cdot ${y}`)}`;
    if (d <= 1) return ask({ instruction: `Wie groß ist der größte gemeinsame Teiler (ggT) von ${a} und ${b}?`, find: [G], hints: ['Welche Zahlen gehen in beiden Zahlen ohne Rest auf? Nimm die größte davon.', `Probier die Teiler von ${a} der Reihe nach, von groß nach klein.`], solution: `${way}. Also ist der ggT ${m(String(g))}.` });
    if (d === 2) return ask({ instruction: `Wie groß ist das kleinste gemeinsame Vielfache (kgV) von ${a} und ${b}?`, find: [K], hints: [`Schreib die Vielfachen der größeren Zahl auf: ${b}, ${2 * b}, ${3 * b} … Welches davon ist auch durch ${a} teilbar?`, `Kürzer: ${m(`${a}\\cdot ${b}`)} durch den ggT ${g} teilen.`], solution: `${m(`${l}=${x}\\cdot ${b}=${y}\\cdot ${a}`)}. Also ist das kgV ${m(String(l))}.` });
    if (d === 3) return ask({ instruction: `Bestimme ggT und kgV von ${a} und ${b}.`, find: [G, K], hints: ['Zerlege beide Zahlen in Faktoren und such den gemeinsamen Teil.', `${way}.`], solution: `${way}. ggT ${m(String(g))}, kgV ${m(`${g}\\cdot ${x}\\cdot ${y}=${l}`)}.` });
    if (d === 4) {
      if (rng.chance(0.5))
        return ask({
          instruction: `Ein Blech von ${a} cm mal ${b} cm soll ohne Rest in gleich große Quadrate geschnitten werden, so groß wie möglich. Wie lang ist eine Seite ${m('s')} (in cm), und wie viele Quadrate ${m('n')} entstehen?`,
          find: [{ name: 's', value: g, wrong: [[l, 'Das Quadrat muss in das Blech passen. Gesucht ist ein gemeinsamer Teiler.', grBug('gcd-lcm-swapped')]] }, { name: 'n', value: x * y, wrong: [[x + y, 'Zähl die Reihen mal die Quadrate je Reihe.']] }],
          hints: ['Die Seite muss in beide Längen ohne Rest passen, und sie soll möglichst groß sein.', `Der ggT von ${a} und ${b} ist ${g}. Wie oft passt er in jede Seite?`],
          solution: `${m(`s=${g}`)}. In die Seiten passen ${x} und ${y} Quadrate, zusammen ${m(`n=${x}\\cdot ${y}=${x * y}`)}.`,
        });
      return ask({
        instruction: `Zwei Maschinen werden heute gleichzeitig gewartet. Die eine ist alle ${a} Tage dran, die andere alle ${b} Tage. Nach wie vielen Tagen ${m('t')} fallen beide Termine zum ersten Mal wieder zusammen?`,
        find: [{ name: 't', value: l, wrong: [[g, `Nach ${g} Tagen ist noch keine der beiden dran. Gesucht ist ein gemeinsames Vielfaches.`, grBug('gcd-lcm-swapped')], [a * b, 'An diesem Tag fallen sie zusammen, aber nicht zum ersten Mal.']] }],
        hints: ['Der gesuchte Tag steht in beiden Terminreihen.', `Geh die Termine der zweiten Maschine durch: ${b}, ${2 * b}, ${3 * b} … Welcher ist durch ${a} teilbar?`],
        solution: `${m(`t=${y}\\cdot ${a}=${x}\\cdot ${b}=${l}`)}.`,
      });
    }
    return ask({
      instruction: `Zwei Zahlen haben den ggT ${g} und das kgV ${l}. Die eine ist ${a}. Wie groß ist die andere Zahl ${m('b')}?`,
      find: [{ name: 'b', value: b, wrong: [[l / g, 'Es gilt: ggT mal kgV ist das Produkt beider Zahlen.'], [g * l, `Das ist das Produkt beider Zahlen. Teile noch durch ${a}.`]] }],
      check: `${a}\\cdot b=${g}\\cdot ${l}`,
      hints: ['ggT und kgV zusammen enthalten genau die Faktoren beider Zahlen.', `${m(`${a}\\cdot b=${g}\\cdot ${l}`)}.`],
      solution: `${m(`b=\\frac{${g}\\cdot ${l}}{${a}}=${b}`)}.`,
    });
  },
};
