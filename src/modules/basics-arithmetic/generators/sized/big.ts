/** Grundrechnen mit großen Zahlen: geht glatt auf, mit Trick oder Schema ohne Rechner. */
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import { grBug } from '../../ids';
import { gcd, m, round, until } from '../common';
import { hasCarry, many, nine, nineProof, one, t, withoutCarry, z, zp, type Sized } from './kit';

const ZERO = grBug('zero-lost');
const HALF = grBug('zeros-half');
const GAP = grBug('quotient-gap');
const CARRY = grBug('carry-lost');
const EARLY = grBug('round-early');
const LOST = 'Eine Null ist verschwunden. Zähl die Nullen beider Zahlen zusammen.';
const pct = (x: number): string => `${z(x)}\\,\\%`;
const sumDigits = (n: number): number => [...String(n)].reduce((s, c) => s + Number(c), 0);

export const BIG: Sized = {
  'signed-add': {
    big(rng) {
      const [a, b] = until(() => {
        const x = [rng.int(125, 989), rng.int(125, 989)] as const;
        return hasCarry(...x) && x[0] !== x[1] ? x : null;
      });
      const debt = rng.chance(0.4);
      const r = debt ? -(a + b) : a + b;
      const carry: [number, string, ReturnType<typeof grBug>] = [(debt ? -1 : 1) * withoutCarry(a, b), 'Über 9 wandert eine 1 nach links. Rechne die Stellen von rechts noch einmal.', CARRY];
      const expr = debt ? `-${z(a)}-${z(b)}` : `${z(a)}-\\left(-${z(b)}\\right)`;
      return one({
        text: debt ? `Ein Geschäftskonto steht bei ${t(-a)} €. Jetzt geht noch eine Rechnung über ${t(b)} € ab. Rechne ohne Rechner: ${m(expr)}` : `Ein Konto hat ${t(a)} €. Eine Abbuchung über ${t(b)} € war falsch und wird gestrichen. Rechne ohne Rechner: ${m(expr)}`,
        value: r,
        wrong: [carry, [debt ? a - b : a - b, debt ? 'Beides sind Schulden. Sie wachsen, statt sich aufzuheben.' : 'Minus minus wird plus: Die Abbuchung kommt zurück aufs Konto.', grBug('minus-minus')], [-r, 'Der Betrag stimmt, das Vorzeichen nicht.']],
        hints: [debt ? 'Schulden und noch mehr Schulden: Zähl die Beträge zusammen und setz ein Minus davor.' : 'Zwei Minus hintereinander werden plus.', `${m(`${z(a)}+${z(b)}`)}: erst die Hunderter ${m(z(Math.floor(a / 100) * 100 + Math.floor(b / 100) * 100))}, dann der Rest ${m(z((a % 100) + (b % 100)))}.`],
        way: `${m(`${z(a)}+${z(b)}=${z(a + b)}`)}${debt ? ', mit Minus davor' : ''}: ${m(z(r))}.`,
        help: 'sign-turn',
        proof: `Rückwärts: ${t(a + b)} − ${t(b)} = ${t(a)}. Passt.`,
      });
    },
  },
  'signed-mul': {
    big(rng) {
      const [a, b, p, q] = [rng.int(2, 9), rng.int(3, 12), rng.pick([10, 100]), rng.pick([10, 100])];
      const both = rng.chance(0.6);
      const [x, y] = [-a * p, both ? -b * q : b * q];
      const r = x * y;
      return one({
        text: `Rechne ohne Rechner: ${m(`${zp(x)}\\cdot ${zp(y)}`)}`,
        value: r,
        wrong: [[-r, both ? 'Minus mal Minus ist plus.' : 'Verschiedene Vorzeichen ergeben Minus.', grBug('sign-product')], [r / 10, LOST, ZERO], [r * 10, 'Eine Null zu viel. Zähl die Nullen beider Zahlen zusammen.']],
        hints: ['Erst das Vorzeichen, dann die Ziffern ohne Nullen, zum Schluss die Nullen anhängen.', `${m(`${a}\\cdot ${b}=${a * b}`)}, dazu ${String(p * q).length - 1} Nullen.`],
        way: `${both ? 'Minus mal Minus ist plus' : 'Minus mal Plus ist minus'}. ${m(`${z(x)}\\cdot ${zp(y)}=${z(r)}`)}.`,
        help: 'sign-turn',
        proof: `Rückwärts teilen: ${m(`${zp(r)}:${zp(y)}=${z(x)}`)}. Passt.`,
      });
    },
  },
  'signed-life': {
    big(rng) {
      const [end, out, wage] = [rng.int(-45, 30) * 100, rng.int(6, 19) * 50, rng.int(20, 48) * 100];
      const r = end + out - wage;
      return one({
        text: `Am Monatsende steht ein Werkstattkonto bei ${t(end)} €. Davor kamen ${t(wage)} € von Kunden herein und ${t(out)} € Miete gingen ab. Wie hoch war der Stand ${m('s')} (in €) am Monatsanfang?`,
        name: 's',
        value: r,
        check: `s+${wage}-${out}=${end}`,
        wrong: [[end + wage - out, 'Du hast vorwärts gerechnet. Rückwärts ziehst du ab, was dazukam.', grBug('minus-minus')], [-r, 'Prüf das Vorzeichen mit der Probe vorwärts.']],
        hints: ['Spul den Monat zurück: Einnahmen abziehen, Ausgaben wieder dazu.', `${m(`s=${z(end)}-${z(wage)}+${z(out)}`)}.`],
        way: `${m(`s=${z(end)}-${z(wage)}+${z(out)}=${z(r)}`)}.`,
        help: 'sign-turn',
        proof: `Vorwärts: ${m(`${z(r)}+${z(wage)}-${z(out)}=${z(end)}`)}. Passt.`,
      });
    },
  },
  order: {
    big(rng) {
      const [b, c, e] = [rng.int(3, 9) * 10, rng.int(5, 15) * 5, rng.int(5, 15) * 5];
      const a = b * (c + e) + rng.int(3, 60) * 50;
      const r = a - b * (c + e);
      const expr = `${z(a)}-${b}\\cdot\\left(${c}+${e}\\right)`;
      return one({
        text: `Von ${t(a)} Schrauben im Lager gehen ${b} Kisten weg. In jeder Kiste liegen ${c} lange und ${e} kurze. Rechne ohne Rechner: ${m(expr)}`,
        value: r,
        wrong: [[(a - b) * (c + e), 'Punkt vor Strich: Zuerst die Kisten ausrechnen, dann abziehen.', grBug('left-to-right')], [a - b * c + e, 'Die Klammer gilt ganz: Auch die kurzen Schrauben gehen mal der Kistenzahl weg.'], [a - (b * (c + e)) / 10, LOST, ZERO]],
        hints: ['Erst die Klammer, dann mal, zuletzt minus.', `Klammer ${m(`${c + e}`)}, mal ${b} sind ${m(z(b * (c + e)))}.`],
        way: `${m(`${z(a)}-${b}\\cdot ${c + e}=${z(a)}-${z(b * (c + e))}=${z(r)}`)}.`,
        help: 'order',
        proof: `Rückwärts: ${m(`${z(r)}+${z(b * (c + e))}=${z(a)}`)}. Passt.`,
      });
    },
  },
  'order-build': {
    big(rng) {
      const [n, price, off, send] = [rng.int(4, 25) * 10, rng.int(21, 60), rng.int(2, 11), rng.int(6, 24) * 10];
      const r = n * (price - off) + send;
      return one({
        text: `Eine Firma kauft ${n} Werkzeuge zu je ${price} €. Auf jedes Stück gibt es ${off} € Nachlass, dazu kommen einmal ${send} € Versand. Was kostet alles zusammen (in €)?`,
        value: r,
        wrong: [[n * price - off + send, 'So gäbe es den Nachlass nur ein einziges Mal. Er gilt für jedes Stück.', grBug('left-to-right')], [n * (price - off + send), 'So würdest du den Versand für jedes Stück bezahlen.'], [n * (price - off), 'Der Versand fehlt noch.']],
        hints: ['Was zahlst du für ein einziges Werkzeug? Erst danach mal Stückzahl.', `${m(`${n}\\cdot\\left(${price}-${off}\\right)+${send}`)}.`],
        way: `${m(`${n}\\cdot ${price - off}+${send}=${z(n * (price - off))}+${send}=${z(r)}`)}.`,
        help: 'order',
        proof: `Rückwärts: ${t(r)} ohne Versand sind ${t(r - send)}, geteilt durch ${n} sind ${price - off} € je Stück. Passt.`,
      });
    },
  },
  'gcd-lcm': {
    big(rng) {
      const [x, y, g] = until(() => {
        const p = [rng.int(2, 9), rng.int(3, 12), rng.pick([12, 15, 18, 20, 24, 25, 30, 36, 40, 45, 48, 60, 75, 80, 90, 120])] as const;
        return p[0] < p[1] && gcd(p[0], p[1]) === 1 && p[0] * p[2] >= 100 ? p : null;
      });
      const [a, b, l] = [x * g, y * g, x * y * g];
      return many({
        instruction: `Eine Platte ist ${t(a)} mm breit und ${t(b)} mm lang. Sie soll ohne Rest in möglichst große Quadrate zerlegt werden. Wie lang ist eine Seite (ggT), und was ist das kgV der beiden Zahlen?`,
        find: [
          { name: '\\text{ggT}', value: g, wrong: [[l, 'Das ist das kgV. Die Seite muss in beide Längen hineinpassen.', grBug('gcd-lcm-swapped')], ...[2, 3].filter((k) => g % k === 0).map((k) => [g / k, 'Das passt hinein, es geht aber noch größer.'] as const)] },
          { name: '\\text{kgV}', value: l, wrong: [[g, 'Das ist der ggT.', grBug('gcd-lcm-swapped')], [a * b, 'Ein gemeinsames Vielfaches, aber nicht das kleinste.']] },
        ],
        hints: [`Zieh die kleinere Zahl von der größeren ab: Der Teiler steckt auch im Unterschied ${m(z(b - a))}.`, `${m(`${z(a)}=${g}\\cdot ${x}`)} und ${m(`${z(b)}=${g}\\cdot ${y}`)}.`],
        solution: `Seite ${m(String(g))} mm, denn ${m(`${z(a)}=${g}\\cdot ${x}`)} und ${m(`${z(b)}=${g}\\cdot ${y}`)}. Das kgV ist ${m(`${g}\\cdot ${x}\\cdot ${y}=${z(l)}`)}.`,
        help: 'factors',
        noEstimate: true,
        proof: `ggT mal kgV muss Zahl mal Zahl ergeben: ${m(`${g}\\cdot ${z(l)}=${z(g * l)}`)} und ${m(`${z(a)}\\cdot ${z(b)}=${z(a * b)}`)}. Passt.`,
      });
    },
  },
  'prime-factors': {
    big(rng) {
      if (rng.chance(0.6)) {
        const [d, u, v] = [rng.int(3, 9), rng.int(1, 9), rng.int(1, 9)];
        const q = rng.chance(0.5) ? 100 * u + v : 1000 * u + 100 * rng.int(1, 9) + v;
        const n = q * d;
        const gone = Number(String(q).replace('0', ''));
        return one({
          text: `${t(n)} Dübel werden gleichmäßig auf ${d} Kartons verteilt. Rechne ohne Rechner: ${m(`${z(n)}:${d}`)}`,
          value: q,
          wrong: [[gone, `Passt die ${d} an einer Stelle nicht hinein, kommt dort eine 0 hin.`, GAP]],
          hints: ['Geh Stelle für Stelle vor. Passt der Teiler nicht hinein, schreibst du eine 0 und nimmst die nächste Ziffer dazu.', `Zerleg geschickt: ${m(`${z(n)}=${z(n - v * d)}+${v * d}`)}.`],
          way: `${m(`${z(n - v * d)}:${d}=${z(q - v)}`)} und ${m(`${v * d}:${d}=${v}`)}, zusammen ${m(z(q))}.`,
          help: 'plausible-gate',
          proof: `Rückwärts: ${m(`${z(q)}\\cdot ${d}=${z(n)}`)}. Mit ${t(gone)} kämen nur ${t(gone * d)} heraus.`,
        });
      }
      const [a, b, c] = until(() => {
        const x = [rng.int(2, 6), rng.int(1, 4), rng.int(1, 3)] as const;
        const n = 2 ** x[0] * 3 ** x[1] * 5 ** x[2];
        return n >= 360 && n <= 9000 ? x : null;
      });
      const n = 2 ** a * 3 ** b * 5 ** c;
      return many({
        instruction: `Zerlege ${t(n)} in Primfaktoren: ${m(`${z(n)}=2^a\\cdot 3^b\\cdot 5^c`)}. Wie heißen die Hochzahlen?`,
        find: [
          { name: 'a', value: a, wrong: [[2 ** a, 'Gefragt ist, wie oft die 2 vorkommt.'], [Math.min(a, c), 'Jede 10 bringt eine 2 und eine 5 mit. Im Rest stecken noch weitere Zweien.']] },
          { name: 'b', value: b, wrong: [[3 ** b, 'Gefragt ist, wie oft die 3 vorkommt.']] },
          { name: 'c', value: c, wrong: [[5 ** c, 'Gefragt ist, wie oft die 5 vorkommt.']] },
        ],
        check: `${n}=2^a\\cdot 3^b\\cdot 5^c`,
        hints: ['Spalte zuerst Zehner ab: Jede Null am Ende ist einmal 2 mal 5.', `Nach allen Fünfen bleibt ${m(z(n / 5 ** c))}. Teile so lange durch 2, wie es geht.`],
        solution: `${m(`${z(n)}=2^{${a}}\\cdot 3^{${b}}\\cdot 5^{${c}}`)}.`,
        help: 'factors',
        noEstimate: true,
        proof: `Mal genommen: ${m(`${2 ** a}\\cdot ${3 ** b}\\cdot ${5 ** c}=${z(n)}`)}. Passt.`,
      });
    },
  },
  'decimal-calc': {
    big(rng) {
      const PLACES = grBug('decimal-places');
      const split = rng.chance(0.5);
      const [y, p] = [rng.pick([2, 3, 4, 5, 6, 8]), rng.pick([1, 2])];
      const f = round(y / 10 ** p);
      const n = split ? rng.int(12, 95) * y * 10 : rng.int(12, 95) * 100;
      const r = round(split ? n / f : n * f);
      const expr = split ? `${z(n)}:${z(f)}` : `${z(n)}\\cdot ${z(f)}`;
      const moved = 'Die Ziffern stimmen, das Komma nicht. Vergleich mit deinem Überschlag.';
      return one({
        text: split ? `Aus ${t(n)} m Draht werden Stücke zu je ${t(f)} m. Wie viele sind das? ${m(expr)}` : `${t(n)} Teile wiegen je ${t(f)} kg. Wie viel Kilogramm sind das zusammen? ${m(expr)}`,
        value: r,
        wrong: [[r / 10, moved, PLACES], [r * 10, moved, PLACES], [r / 100, split ? 'Durch eine Zahl unter 1 teilen macht größer, nicht kleiner.' : moved, PLACES]],
        hints: [split ? 'Verschieb das Komma in beiden Zahlen gleich weit, bis der Teiler ganz ist.' : 'Nimm der großen Zahl so viele Nullen weg, wie die kleine Stellen hinter dem Komma hat.', `${m(split ? `${z(round(n * 10 ** p))}:${y}` : `${z(n / 10 ** p)}\\cdot ${y}`)}.`],
        way: `${m(`${expr}=${split ? `${z(round(n * 10 ** p))}:${y}` : `${z(round(n / 10 ** p))}\\cdot ${y}`}=${z(r)}`)}.`,
        help: 'decimal-shift',
        proof: split ? `Rückwärts: ${m(`${z(r)}\\cdot ${z(f)}=${z(n)}`)}. Passt.` : `Rückwärts: ${m(`${z(r)}:${z(f)}=${z(n)}`)}. Passt.`,
      });
    },
  },
  'decimal-compare': {
    big(rng) {
      const [u, k] = [rng.int(1010, 9890), rng.int(3, 9)];
      const big = u + k / 10;
      const others = [u + (k - 1) / 10 + rng.int(11, 99) / 1000, u + (k - 2) / 10 + rng.int(1, 9) / 100, u - 1 + 0.9 + rng.int(11, 99) / 1000];
      return {
        ...choiceCore({
          instruction: 'Vier Zählerstände in Kilowattstunden. Gesucht ist der höchste.',
          question: 'Welche Zahl ist die größte?',
          options: shuffle(rng, [
            { text: m(z(big)), correct: true, feedback: 'Richtig. Erst die Zahl vor dem Komma, dann Stelle für Stelle.' },
            ...others.map((x) => ({ text: m(z(x)), correct: false, feedback: `Mehr Stellen machen eine Zahl nicht größer. Häng an ${t(big)} Nullen an und vergleich Stelle für Stelle.`, bug: grBug('longer-is-bigger') })),
          ]),
          explanation: 'Schreib alle Zahlen mit gleich vielen Stellen untereinander. Die erste Stelle, die sich unterscheidet, entscheidet.',
        }),
        help: 'decimal-shift',
      };
    },
  },
  'round-value': {
    big(rng) {
      const [unit, name] = rng.pick([[100, 'Hunderter'], [1000, 'Tausender'], [10000, 'Zehntausender']] as const);
      const base = rng.int(12, 98);
      const next = rng.int(1, 9);
      const x = base * unit + (next * unit) / 10 + rng.int(1, unit / 10 - 1);
      const r = Math.round(x / unit) * unit;
      return one({
        text: `Eine Stadt hat ${t(x)} Einwohner. Runde auf ${name}.`,
        value: r,
        wrong: [[next >= 5 ? base * unit : (base + 1) * unit, `Entscheidend ist nur die nächste Ziffer, die ${next}. Ab 5 geht es nach oben.`, grBug('cut-off')], [r / 10, 'Die Stellen dahinter werden zu Nullen, sie fallen nicht weg.', ZERO]],
        hints: [`Such die Stelle der ${name}. Nur die Ziffer rechts daneben entscheidet.`, `Das ist die ${next}. ${next >= 5 ? 'Ab 5 wird aufgerundet.' : 'Unter 5 bleibt die Stelle stehen.'}`],
        way: `Rechts steht ${next}, also ${next >= 5 ? 'aufrunden' : 'abrunden'}: ${m(`${z(x)}\\approx ${z(r)}`)}.`,
        help: 'round-digit',
        noEstimate: true,
        proof: `Der Unterschied ist ${t(Math.abs(r - x))}. Er muss kleiner als die Hälfte von ${t(unit)} sein. Passt.`,
      });
    },
  },
  estimate: {
    big(rng) {
      const [a, b, short] = rng.pick([[2, 3, 0.7], [1, 3, 0.3], [1, 6, 0.2], [5, 6, 0.8], [2, 7, 0.3], [4, 9, 0.4], [5, 9, 0.6], [7, 9, 0.8]] as const);
      const n = b * rng.int(2, 15) * 50;
      const r = (a * n) / b;
      return one({
        text: `Von ${t(n)} bestellten Teilen sind ${m(`\\frac{${a}}{${b}}`)} schon geliefert. Rechne genau und ohne Rechner: ${m(`\\frac{${a}}{${b}}\\cdot ${z(n)}`)}`,
        value: r,
        wrong: [[short * n, `Du hast den Bruch schon am Anfang auf ${t(short)} gerundet. Erst am Ende runden, hier geht es sogar glatt auf.`, EARLY], [n / b === r ? r / 10 : n / b, a === 1 ? LOST : `Das ist erst ein Teil von ${b}. Nimm ihn noch mal ${a}.`, a === 1 ? ZERO : undefined]],
        hints: ['Behalte den Bruch. Teile zuerst durch den Nenner, dann mal dem Zähler.', `${m(`${z(n)}:${b}=${z(n / b)}`)}.`],
        way: `${m(`${z(n)}:${b}\\cdot ${a}=${z(n / b)}\\cdot ${a}=${z(r)}`)}. Mit ${t(short)} gerechnet kämen ${t(round(short * n))} heraus, das sind ${t(round(Math.abs(short * n - r)))} daneben.`,
        help: 'round-digit',
        proof: `Rückwärts: ${m(`${z(r)}:${a}\\cdot ${b}=${z(n)}`)}. Passt.`,
      });
    },
  },
  'convert-share': {
    big(rng) {
      const [a, b] = rng.pick([[3, 8], [5, 8], [7, 8], [3, 20], [7, 20], [9, 25], [11, 25], [3, 40], [7, 40], [3, 16]] as const);
      const n = b * rng.int(3, 24) * 20;
      const p = round((100 * a) / b);
      const r = (a * n) / b;
      return one({
        text: `Von ${t(n)} Schrauben sind ${m(pct(p))} verzinkt. Wie viele sind das? Mach aus dem Prozentsatz zuerst einen Bruch.`,
        value: r,
        wrong: [[r * 10, 'Prozent heißt Hundertstel. Das Komma wandert zwei Stellen, nicht eine.', grBug('percent-shift')], [n - r, 'Das sind die Schrauben ohne Zink.'], [r / 10, LOST, ZERO]],
        hints: [`${m(pct(p))} sind ${m(z(p / 100))}. Welcher einfache Bruch ist das?`, `${m(`\\frac{${a}}{${b}}`)}, also erst durch ${b}, dann mal ${a}.`],
        way: `${m(`${pct(p)}=\\frac{${a}}{${b}}`)}, also ${m(`${z(n)}:${b}\\cdot ${a}=${z(r)}`)}.`,
        help: 'one-percent',
        proof: `Ein Prozent sind ${t(n / 100)}. Mal ${t(p)} ergibt ${t(r)}. Passt.`,
      });
    },
  },
  'percent-match': {
    big(rng) {
      const [p, n] = [rng.pick([4, 5, 8, 12, 15, 24, 25, 32, 45, 60, 75, 125, 140]), rng.int(3, 40) * 500];
      const part = (p * n) / 100;
      const SHIFT = grBug('percent-shift');
      return {
        ...choiceCore({
          instruction: `Ein Werk plant ${t(n)} Teile und fertigt ${t(part)}.`,
          question: 'Wie viel Prozent vom Plan sind das?',
          options: shuffle(rng, [
            { text: m(pct(p)), correct: true, feedback: `Richtig: ${m(`\\frac{${z(part)}}{${z(n)}}=${z(p / 100)}`)}.` },
            { text: m(pct(p * 10)), correct: false, feedback: 'Zehnmal zu viel. Prozent heißt Hundertstel.', bug: SHIFT },
            { text: m(pct(p / 10)), correct: false, feedback: 'Zehnmal zu wenig. Das Komma wandert nur zwei Stellen.', bug: SHIFT },
          ]),
          explanation: `1 % von ${t(n)} sind ${t(n / 100)}. Wie oft das in ${t(part)} steckt, ist der Prozentsatz.`,
        }),
        help: 'one-percent',
      };
    },
  },
  'percent-calc': {
    big(rng) {
      const BASE = grBug('percent-base');
      const [p, G] = [rng.pick([5, 15, 20, 25, 35, 40]), rng.int(6, 48) * 200];
      const E = round((G * (100 - p)) / 100);
      if (rng.chance(0.5))
        return one({
          text: `Nach ${m(pct(p))} Rabatt kostet eine Maschine noch ${t(E)} €. Was kostete sie vorher (in €)?`,
          name: 'G',
          value: G,
          check: `\\frac{${100 - p}}{100}\\cdot G=${E}`,
          wrong: [[round(E * (1 + p / 100)), 'Der Rabatt bezog sich auf den alten Preis. Nimm nicht Prozente vom neuen.', BASE], [round(E * (1 - p / 100)), 'Vorher muss sie teurer gewesen sein.']],
          hints: [`${t(E)} € sind nur noch ${100 - p} % vom alten Preis.`, `1 % sind ${m(`${z(E)}:${100 - p}=${z(E / (100 - p))}`)}.`],
          way: `${m(`${z(E)}:${100 - p}\\cdot 100=${z(G)}`)}.`,
          help: 'one-percent',
          proof: `Vorwärts: ${p} % von ${t(G)} sind ${t(G - E)}, es bleiben ${t(E)}. Passt.`,
        });
      return one({
        text: `Eine Maschine kostet ${t(G)} €. Es gibt ${m(pct(p))} Rabatt. Wie hoch ist der neue Preis (in €)?`,
        value: E,
        wrong: [[G - E, 'Das ist nur der Rabatt. Zieh ihn vom alten Preis ab.'], [G + (G - E), 'Mit Rabatt wird es billiger.'], [G - (G - E) / 10, 'Der Rabatt ist zehnmal zu klein geraten.', grBug('percent-shift')]],
        hints: [`Es bleiben ${100 - p} %.`, `1 % sind ${t(G / 100)} €. Mal ${100 - p}.`],
        way: `${m(`${z(G / 100)}\\cdot ${100 - p}=${z(E)}`)}.`,
        help: 'one-percent',
        proof: `Der Rabatt ist ${t(G - E)} €. Zusammen mit ${t(E)} € sind es wieder ${t(G)} €. Passt.`,
      });
    },
  },
  'percent-chain': {
    big(rng) {
      const [a, b, G] = [rng.pick([10, 20, 25, 30, 40, 50]), rng.pick([10, 20, 30, 40, 50]), rng.int(2, 24) * 1000];
      const up = rng.chance(0.5);
      const [f, g] = up ? [1 + a / 100, 1 - b / 100] : [1 - a / 100, 1 + b / 100];
      const r = round(G * f * g);
      return one({
        text: `Ein Lager hat ${t(G)} Teile. Im Frühjahr ${up ? 'wächst' : 'schrumpft'} es um ${m(pct(a))}, im Herbst ${up ? 'schrumpft' : 'wächst'} es um ${m(pct(b))}. Wie viele Teile sind es dann?`,
        value: r,
        wrong: [[round(G * (1 + (up ? a - b : b - a) / 100)), 'Die zweite Änderung wirkt auf den schon geänderten Bestand. Prozente darfst du nicht einfach verrechnen.', grBug('percent-add')], [round(G * f), 'Der Herbst fehlt noch.']],
        hints: ['Rechne in zwei Schritten. Der zweite beginnt beim neuen Bestand.', `Nach dem Frühjahr sind es ${m(z(round(G * f)))}.`],
        way: `${m(`${z(G)}\\cdot ${z(f)}=${z(round(G * f))}`)}, dann ${m(`${z(round(G * f))}\\cdot ${z(g)}=${z(r)}`)}.`,
        help: 'one-percent',
        proof: `Beide Faktoren zusammen: ${m(`${z(f)}\\cdot ${z(g)}=${z(round(f * g))}`)}. Mal ${t(G)} ergibt ${t(r)}. Passt.`,
      });
    },
  },
  'rule-of-three': {
    big(rng) {
      if (rng.chance(0.5)) {
        const [a, b, h] = until(() => {
          const x = [rng.int(4, 24), rng.int(4, 24), rng.int(20, 90) * 5] as const;
          return x[0] !== x[1] && (x[0] * x[2]) % x[1] === 0 ? x : null;
        });
        const r = (a * h) / b;
        return one({
          text: `${a} Arbeiter brauchen für einen Auftrag ${h} Stunden. Wie viele Stunden brauchen ${b} gleich schnelle Arbeiter?`,
          value: r,
          wrong: [[round((b * h) / a), `${b > a ? 'Mehr Leute brauchen weniger' : 'Weniger Leute brauchen mehr'} Zeit, nicht umgekehrt.`, grBug('inverse-proportion')], [a * h, 'So lange bräuchte einer allein. Verteil die Arbeit noch.']],
          hints: ['Wie lange bräuchte einer allein?', `${m(`${a}\\cdot ${h}=${z(a * h)}`)} Stunden, verteilt auf ${b}.`],
          way: `${m(`${z(a * h)}:${b}=${z(r)}`)}.`,
          help: 'triple',
          proof: `Die ganze Arbeit bleibt gleich: ${m(`${b}\\cdot ${z(r)}=${z(a * h)}`)}. Passt.`,
        });
      }
      const [a, b, k] = until(() => {
        const x = [rng.int(2, 12) * 20, rng.int(3, 40) * 10, rng.int(3, 15)] as const;
        return x[0] !== x[1] ? x : null;
      });
      return one({
        text: `${a} gleiche Bleche wiegen ${t(a * k)} kg. Wie viel Kilogramm wiegen ${b} Bleche?`,
        value: b * k,
        wrong: [[round((a * a * k) / b), 'Je mehr Bleche, desto schwerer. Du hast umgekehrt gerechnet.', grBug('inverse-proportion')], [(b * k) / 10, LOST, ZERO]],
        hints: ['Wie schwer ist ein einziges Blech?', `${m(`${z(a * k)}:${a}=${k}`)} kg.`],
        way: `${m(`${z(a * k)}:${a}=${k}`)}, also ${m(`${b}\\cdot ${k}=${z(b * k)}`)}.`,
        help: 'triple',
        proof: `Gewicht durch Anzahl muss gleich bleiben: ${m(`${z(b * k)}:${b}=${k}`)}. Passt.`,
      });
    },
  },
  relation: {
    big(rng) {
      const INV = grBug('inverse-proportion');
      const kind = rng.int(0, 2);
      const [a, k, f] = [rng.int(2, 9) * 20, rng.int(2, 9) * 60, rng.int(2, 5)];
      const start = kind === 1 ? k * f : k;
      const next = kind === 0 ? start * f : kind === 1 ? start / f : start * f + rng.pick([-1, 1]) * 40;
      const names = ['Proportional: je mehr, desto mehr', 'Antiproportional: je mehr, desto weniger', 'Keins von beiden'];
      return {
        ...choiceCore({
          instruction: `Zwei Messungen: Zu ${t(a)} gehört ${t(start)}, zu ${t(a * f)} gehört ${t(next)}.`,
          question: 'Welcher Zusammenhang passt dazu?',
          options: shuffle(rng, names.map((text, i) => ({ text, correct: i === kind, feedback: `${i === kind ? 'Richtig. ' : ''}Der erste Wert wird mal ${f} genommen. Der zweite ${kind === 0 ? 'auch' : kind === 1 ? `wird durch ${f} geteilt` : `müsste dann ${t(start * f)} oder ${t(round(start / f, 2))} sein`}.`, ...(i !== kind && i < 2 && kind < 2 ? { bug: INV } : {}) }))),
          explanation: 'Proportional: Der Quotient bleibt gleich. Antiproportional: Das Produkt bleibt gleich.',
        }),
        help: 'triple',
      };
    },
  },
  scientific: {
    big(rng) {
      if (rng.chance(0.5)) {
        const [a, k] = [rng.int(2, 12), rng.int(2, 3)];
        const x = a * 10 ** k;
        const r = x * x;
        return one({
          text: `Ein quadratisches Feld ist ${t(x)} m lang und ${t(x)} m breit. Rechne ohne Rechner: ${m(`${z(x)}^2`)}`,
          value: r,
          wrong: [[a * a * 10 ** k, `Die Nullen werden mit quadriert, also verdoppelt: aus ${k} werden ${2 * k}.`, HALF], [2 * x, 'Hoch 2 heißt mal sich selbst, nicht mal 2.']],
          hints: ['Erst die Zahl ohne Nullen quadrieren. Dann doppelt so viele Nullen anhängen.', `${m(`${a}^2=${a * a}`)}, dazu ${2 * k} Nullen.`],
          way: `${m(`${z(x)}\\cdot ${z(x)}=${z(r)}`)}.`,
          help: 'times-split',
          proof: `Mit Zehnerpotenzen: ${m(`\\left(${a}\\cdot 10^${k}\\right)^2=${a * a}\\cdot 10^${2 * k}=${z(r)}`)}. Passt.`,
        });
      }
      const [x, y, p, q] = [rng.int(2, 9), rng.int(2, 9), rng.int(5, 7), -rng.int(1, 3)];
      const r = x * y * 10 ** (p + q);
      return one({
        text: `Rechne und schreib das Ergebnis ohne Zehnerpotenz: ${m(`\\left(${x}\\cdot 10^${p}\\right)\\cdot\\left(${y}\\cdot 10^{${q}}\\right)`)}`,
        value: r,
        wrong: [[x * y * 10 ** (p - q), 'Die negative Hochzahl macht kleiner. Hochzahlen werden addiert.', grBug('power-ten-sign')], [r / 10, LOST, ZERO], [r * 10, 'Eine Null zu viel.']],
        hints: ['Die Zahlen vorn malnehmen, die Hochzahlen addieren.', `${m(`${x * y}\\cdot 10^{${p + q}}`)}.`],
        way: `${m(`${x * y}\\cdot 10^{${p + q}}=${z(r)}`)}.`,
        help: 'stairs',
        proof: `Ausgeschrieben: ${m(`${z(x * 10 ** p)}\\cdot ${z(round(y * 10 ** q))}=${z(r)}`)}. Passt.`,
      });
    },
  },
  prefixes: {
    big(rng) {
      const [from, to, unit] = rng.pick([['m', 'k', 'g'], ['m', 'k', 'W'], ['k', 'G', 'W'], ['\\mu ', '', 'A'], ['', 'M', 'V']] as const);
      const shown = (p: string) => m(`\\text{${p === '\\mu ' ? 'µ' : p}${unit}}`);
      const r = rng.int(12, 980) / 1000;
      const x = round(r * 1e6);
      return one({
        text: `Rechne ${m(z(x))} ${shown(from)} in ${shown(to)} um. Dazwischen liegen zwei Vorsatzstufen.`,
        value: r,
        wrong: [[round(r * 1000), 'Das ist erst eine Stufe. Es sind zwei, also sechs Stellen.', grBug('prefix-step')], [x * 1e6, 'Die größere Einheit braucht die kleinere Zahl.', grBug('unit-direction')], [round(r * 10), 'Sechs Stellen, nicht fünf.', grBug('prefix-step')]],
        hints: ['Jede Vorsatzstufe sind drei Stellen.', `Zweimal drei Stellen nach links. Nach der ersten Stufe steht da ${m(z(round(r * 1000)))}.`],
        way: `${m(`${z(x)}:1\\,000\\,000=${z(r)}`)}.`,
        help: 'stairs',
        noEstimate: true,
        proof: `Rückwärts: ${m(`${z(r)}\\cdot 1\\,000\\,000=${z(x)}`)}. Passt.`,
      });
    },
  },
  'unit-convert': {
    big(rng) {
      const [from, to, f, len, thing] = rng.pick([['m²', 'cm²', 10000, 100, 'Eine Werkstattwand hat'], ['m²', 'mm²', 1e6, 1000, 'Ein Blech hat'], ['m³', 'l', 1000, 10, 'Ein Becken fasst'], ['m³', 'cm³', 1e6, 100, 'Ein Betonklotz hat']] as const);
      const v = rng.int(12, 95) / 10;
      const r = round(v * f);
      return one({
        text: `${thing} ${t(v)} ${from}. Wie viel ist das in ${to}?`,
        value: r,
        wrong: [[round(v * len), `Mit ${t(len)} rechnest du nur eine Länge um. Bei ${from === 'm³' ? 'einem Raum zählt der Faktor dreimal' : 'einer Fläche zählt der Faktor zweimal'}.`, grBug('unit-square')], [r / 10, LOST, ZERO], [round(v / f, 9), 'Die kleinere Einheit braucht die größere Zahl.', grBug('unit-direction')]],
        hints: [`Die kleinere Einheit braucht die größere Zahl.`, `1 ${from} sind ${t(f)} ${to}.`],
        way: `${m(`${z(v)}\\cdot ${z(f)}=${z(r)}`)}.`,
        help: 'stairs',
        proof: `Rückwärts: ${m(`${z(r)}:${z(f)}=${z(v)}`)}. Passt.`,
      });
    },
  },
  speed: {
    big(rng) {
      const s = rng.int(58, 118) * 2.5;
      const k = round(s * 3.6);
      return one({
        text: `Ein Flugzeug fliegt mit ${t(k)} km/h. Wie viele Meter sind das in einer Sekunde?`,
        value: s,
        wrong: [[round(k * 3.6), 'In einer Sekunde kommst du nicht weiter als in einer Stunde. Hier wird geteilt.', grBug('speed-direction')], [round((k * 1000) / 60), 'Eine Stunde hat 3 600 Sekunden, nicht 60.']],
        hints: ['Von km/h nach m/s durch 3,6.', `Leichter: ${m(`${z(k * 10)}:36`)}, also erst durch 4, dann durch 9.`],
        way: `${m(`${z(k)}:3{,}6=${z(s)}`)}.`,
        help: 'stairs',
        proof: `Rückwärts: ${m(`${z(s)}\\cdot 3{,}6=${z(k)}`)}. Passt.`,
      });
    },
  },
  'times-eleven': {
    big(rng) {
      const [n, p, q] = [rng.int(12, 98), rng.pick([10, 100]), rng.pick([1, 10])];
      const [x, y] = [n * p, 11 * q];
      const r = x * y;
      const [a, b] = [Math.floor(n / 10), n % 10];
      return one({
        text: `${y} Paletten tragen je ${t(x)} Ziegel. Rechne ohne Rechner: ${m(`${y}\\cdot ${z(x)}`)}`,
        value: r,
        wrong: [[r / 10, LOST, ZERO], [x * q * 10, 'Das ist erst mal 10. Einmal die Zahl fehlt noch.'], ...(a + b > 9 ? [[r - 100 * p * q, 'Der Übertrag aus der Mitte fehlt: Über 9 wandert eine 1 nach links.', CARRY] as const] : [])],
        hints: ['Erst ohne Nullen: mal 11 heißt, die Ziffern auseinanderziehen und ihre Summe dazwischen.', `${m(`11\\cdot ${n}=${11 * n}`)}, dazu ${String(p * q).length - 1} Nullen.`],
        way: `${m(`11\\cdot ${n}=${11 * n}`)}, mit den Nullen ${m(z(r))}.`,
        help: 'times-split',
        proof: nineProof(x, y),
      });
    },
  },
  'times-teens': {
    big(rng) {
      if (rng.chance(0.5)) {
        const [a, b] = [rng.pick([-1, 1]) * rng.int(1, 9), rng.int(1, 9)];
        const same = rng.chance(0.6);
        const [x, y] = [100 - Math.abs(a), same ? 100 + Math.abs(a) : 100 + b];
        const [u, v] = [100 - x, y - 100];
        const r = x * y;
        return one({
          text: `Rechne ohne Rechner: ${m(`${x}\\cdot ${y}`)}. Beide Zahlen liegen nah an 100.`,
          value: r,
          wrong: [[10000 + u * v + 100 * (v - u), `Der letzte Teil muss weg, nicht dazu: eine Zahl liegt unter 100, die andere darüber.`], [10000 + 100 * (v - u), `Es fehlt noch ${m(`${u}\\cdot ${v}=${u * v}`)}.`]],
          hints: [u === v ? 'Beide sind gleich weit von 100 weg. Dann ist es 100 · 100 minus Abstand mal Abstand.' : `Rechne ${m(`${x}\\cdot 100`)} und dann noch ${m(`${x}\\cdot ${v}`)}.`, u === v ? `${m(`100\\cdot 100-${u}\\cdot ${u}`)}.` : `${m(`${z(x * 100)}+${x * v}`)}.`],
          way: u === v ? `${m(`100\\cdot 100-${u}\\cdot ${u}=${z(r)}`)}.` : `${m(`${z(x * 100)}+${x * v}=${z(r)}`)}.`,
          help: 'times-split',
          proof: nineProof(x, y),
        });
      }
      const [a, b] = [rng.int(12, 19), rng.int(12, 19)];
      const [p, q] = rng.pick([[10, 10], [10, 1], [100, 1], [10, 100]] as const);
      const [x, y] = [a * p, b * q];
      const r = x * y;
      return one({
        text: `Ein Lagerplatz ist ${t(x)} m lang und ${t(y)} m breit. Rechne ohne Rechner: ${m(`${z(x)}\\cdot ${z(y)}`)}`,
        value: r,
        wrong: [[r / 10, LOST, ZERO], [100 * p * q + (a - 10) * (b - 10) * p * q, 'Die Mitte fehlt: Zehner mal Einer, und das zweimal.'], [r * 10, 'Eine Null zu viel.']],
        hints: ['Erst ohne Nullen rechnen: die Einer der zweiten Zahl zur ersten, mal 10, dann Einer mal Einer.', `${m(`${a}\\cdot ${b}=${a * b}`)}.`],
        way: `${m(`${a}\\cdot ${b}=${a * b}`)}, mit ${String(p * q).length - 1} ${p * q === 10 ? 'Null' : 'Nullen'} dahinter: ${m(z(r))}.`,
        help: 'times-split',
        proof: nineProof(x, y),
      });
    },
  },
  'mean-guess': {
    big(rng) {
      const G = rng.int(4, 60) * 200;
      const dev = until(() => {
        const xs = Array.from({ length: 4 }, () => rng.int(-12, 12) * 5);
        const s = xs.reduce((a, b) => a + b, 0);
        return s && s % 4 === 0 && new Set(xs).size === 4 ? xs : null;
      });
      const s = dev.reduce((a, b) => a + b, 0);
      const xs = dev.map((v) => G + v);
      return one({
        text: `Vier Lastwagen haben ${xs.map(t).join(' kg, ').replace(/, ([^,]*)$/, ' und $1')} kg geladen. Wie viel Kilogramm sind es im Mittel? Such dir eine runde Mitte.`,
        value: G + s / 4,
        wrong: [[G + s, 'Teil die Summe der Abweichungen noch durch 4.'], [G - s / 4, 'Die Abweichung hat das falsche Vorzeichen.'], [s / 4, 'Das ist nur die Abweichung. Zähl die Mitte wieder dazu.'], [4 * G + s, 'Das ist die Summe. Teil sie noch durch 4.']],
        hints: [`Nimm ${m(z(G))} als Mitte und schreib nur die Abweichungen auf.`, `Die Abweichungen ergeben zusammen ${m(z(s))}, verteilt auf 4.`],
        way: `${m(`${z(G)}${s < 0 ? '-' : '+'}${Math.abs(s)}:4=${z(G + s / 4)}`)}.`,
        next: 'Mal Anzahl ergibt das Mittel wieder die ganze Ladung. So rechnest du aus, was zehn oder hundert solche Fahrten bringen.',
        help: 'mean',
        noEstimate: true,
        proof: `Die Abweichungen vom Mittelwert müssen sich aufheben: ${m(xs.map((x, i) => `${x - G - s / 4 < 0 ? '-' : i ? '+' : ''}${Math.abs(x - G - s / 4)}`).join('') + '=0')}. Passt.`,
      });
    },
  },
  'mean-weighted': {
    big(rng) {
      const [a, b, d, G] = until(() => {
        const x = [rng.int(1, 9) * 50, rng.int(1, 9) * 50, rng.int(1, 9) * 20, rng.int(10, 40) * 100] as const;
        return x[0] !== x[1] && Number.isInteger((x[1] * x[2]) / (x[0] + x[1])) ? x : null;
      });
      const r = G + (b * d) / (a + b);
      return one({
        text: `${a} Bauteile wiegen je ${t(G)} g, weitere ${b} wiegen je ${t(G + d)} g. Wie schwer ist ein Teil im Mittel (in g)?`,
        value: r,
        wrong: [[G + d / 2, 'Beide Sorten kommen verschieden oft vor. Die häufigere zählt mehr.'], [G + (a * d) / (a + b), 'Die Mengen sind vertauscht. Zu welcher Sorte gehört das höhere Gewicht?']],
        hints: [`Nimm ${m(z(G))} als Mitte. Nur die ${b} schwereren Teile weichen ab, jedes um ${d} g.`, `${m(`${b}\\cdot ${d}=${z(b * d)}`)}, verteilt auf ${a + b} Teile.`],
        way: `${m(`${z(b * d)}:${a + b}=${(b * d) / (a + b)}`)}, also ${m(`${z(G)}+${(b * d) / (a + b)}=${z(r)}`)}.`,
        next: 'Genauso rechnest du den Preis einer Mischung, eine Gesamtnote mit verschieden schweren Fächern oder den Schwerpunkt aus zwei Teilen.',
        help: 'mean',
        noEstimate: true,
        proof: `Mittelwert mal Anzahl ist das Gesamtgewicht: ${m(`${z(r)}\\cdot ${a + b}=${z(r * (a + b))}`)} und ${m(`${a}\\cdot ${z(G)}+${b}\\cdot ${z(G + d)}=${z(a * G + b * (G + d))}`)}. Passt.`,
      });
    },
  },
  'unit-result': {
    big(rng) {
      const c = rng.pick([
        { tex: 'v=\\frac{s}{t}', say: (x: number, y: number) => `Ein Zug fährt ${t(x * y)} m in ${y} s. Gesucht ist seine Geschwindigkeit ${m('v=\\frac{s}{t}')}`, x: [20, 80], y: [20, 90], div: true, m: 1, s: -1 },
        { tex: 'Q=\\frac{V}{t}', say: (x: number, y: number) => `Aus einem Becken laufen ${t(x * y)} m³ in ${y} s. Gesucht ist ${m('Q=\\frac{V}{t}')}`, x: [12, 60], y: [20, 90], div: true, m: 3, s: -1 },
        { tex: 'V=A\\cdot h', say: (x: number, y: number) => `Eine Halle hat ${t(x)} m² Grundfläche und ist ${y} m hoch. Gesucht ist ${m('V=A\\cdot h')}`, x: [120, 950], y: [4, 12], div: false, m: 3, s: 0 },
        { tex: 's=v\\cdot t', say: (x: number, y: number) => `Ein Förderband läuft mit ${x} m/s und ist ${t(y)} s in Betrieb. Gesucht ist ${m('s=v\\cdot t')}`, x: [2, 9], y: [300, 900], div: false, m: 1, s: 0 },
      ] as const);
      const [x, y] = [c.x[0] >= 100 ? 10 * rng.int(c.x[0] / 10, c.x[1] / 10) : rng.int(c.x[0], c.x[1]), c.y[0] >= 100 ? 10 * rng.int(c.y[0] / 10, c.y[1] / 10) : rng.int(c.y[0], c.y[1])];
      const r = c.div ? x : x * y;
      const UNIT = grBug('unit-mismatch');
      return many({
        instruction: `${c.say(x, y)}. Das Ergebnis hat die Einheit ${m('\\text{m}^a\\cdot\\text{s}^b')}. Bestimme Hochzahlen und Zahlenwert ${m('W')}.`,
        find: [
          { name: 'a', value: c.m, wrong: [[2, 'Zähl, wie oft Meter oben steht.', UNIT], [1, 'Zähl, wie oft Meter oben steht.', UNIT]] },
          { name: 'b', value: c.s, wrong: [[1, c.s ? 'Die Sekunde steht unter dem Bruchstrich, sie zählt minus.' : 'Die Sekunden kürzen sich weg.', UNIT], [-1, 'Die Sekunden kürzen sich weg.', UNIT]] },
          { name: 'W', value: r, wrong: [[c.div ? x * y * y : round(x / y), 'Schau auf die Einheit: Wird hier malgenommen oder geteilt?', UNIT], [r / 10, LOST, ZERO]] },
        ],
        hints: ['Setz erst nur die Einheiten ein und kürze. Danach rechnest du mit den Zahlen.', `${m(c.div ? `W=${z(x * y)}:${y}` : `W=${z(x)}\\cdot ${z(y)}`)}.`],
        solution: `${m(`a=${c.m}`)}, ${m(`b=${c.s}`)} und ${m(`W=${z(r)}`)}.`,
        help: 'unit-cancel',
        proof: c.div ? `Rückwärts: ${m(`${z(r)}\\cdot ${y}=${z(x * y)}`)}. Passt.` : `Rückwärts: ${m(`${z(r)}:${z(y)}=${z(x)}`)}. Passt.`,
      });
    },
  },
  'plausible-pick': {
    big(rng) {
      const IMP = grBug('implausible');
      const q = until(() => {
        if (rng.chance(0.5)) {
          const [f, n] = [rng.pick([0.7, 0.8, 0.9]), rng.int(11, 98) * 100];
          const v = round(f * n);
          return { text: `Ein Motor nimmt ${t(n)} W auf und gibt ${t(f)} davon ab. Wie viel Watt sind das?`, right: v, wrong: [[Math.round(n / f), 'Mehr kann er nicht abgeben, als er aufnimmt.'], [v / 10, 'Viel zu klein: Der Faktor liegt nahe bei 1.'], [v * 10, 'Mal eine Zahl unter 1 macht kleiner.']] as const, why: `${t(f)} ist etwas weniger als 1, also kommt etwas weniger als ${t(n)} heraus.` };
        }
        const [a, b] = [rng.int(11, 48) * 100, rng.int(3, 9) * 10 + rng.pick([-1, 1])];
        const v = a * b;
        return { text: `${t(a)} Ziegel kosten je ${b} Cent. Wie viele Cent sind das?`, right: v, wrong: [[v / 10, `Schon ${t(Math.floor(a / 1000) * 1000)} mal ${Math.floor(b / 10) * 10} ist mehr.`], [v * 10, 'Zehnmal zu viel. Zähl beim Überschlag die Nullen.'], [v + 7, 'Die letzte Ziffer muss eine 0 sein, denn die erste Zahl endet auf 0.']] as const, why: `Überschlag und letzte Ziffer reichen: ${t(a)} mal ${b} endet auf 00 und liegt bei ${t(Math.round(a / 1000) * 1000 * Math.round(b / 10) * 10)}.` };
      });
      return {
        ...choiceCore({
          instruction: q.text,
          question: 'Rechne nicht nach. Welches Ergebnis ist als einziges möglich?',
          options: shuffle(rng, [{ text: m(z(q.right)), correct: true, feedback: `Richtig. ${q.why}` }, ...q.wrong.map(([x, why]) => ({ text: m(z(x)), correct: false, feedback: why, bug: IMP }))]),
          explanation: q.why,
        }),
        help: 'plausible-gate',
      };
    },
  },
  'nines-root': {
    big(rng) {
      const n = rng.int(10234567, 98765432);
      const s = sumDigits(n);
      return one({
        text: `Eine Seriennummer heißt ${t(n)}. Bestimme ihren Neunerrest. Eine 9 zählt als 0.`,
        name: '\\text{Neunerrest}',
        value: n % 9,
        wrong: [[s, 'Das ist die erste Quersumme. Bilde davon noch einmal die Quersumme.'], ...(n % 9 === 0 ? [[9, 'Fast: Eine 9 zählt als 0.'] as const] : [])],
        hints: ['Streich zuerst alle Neunen und Paare, die 9 ergeben: 1 und 8, 2 und 7, 3 und 6, 4 und 5.', `Die Quersumme ist ${s}. Davon noch einmal.`],
        way: `Quersumme ${s}, Neunerrest ${m(String(n % 9))}.`,
        help: 'nine-check',
      });
    },
  },
  'nines-check': {
    big(rng) {
      const [a, b] = until(() => {
        const x = [rng.int(112, 989), rng.int(112, 989)] as const;
        return x[0] % 9 && x[1] % 9 && x[0] !== x[1] ? x : null;
      });
      const wrong = rng.chance(0.5);
      const claim = wrong ? a * b + rng.pick([-1, 1]) * rng.pick([10, 20, 100, 200, 300, 1000]) : a * b;
      const [L, R] = [(nine(a) * nine(b)) % 9, nine(claim)];
      return many({
        instruction: `Auf einer Rechnung steht ${m(`${a}\\cdot ${b}=${z(claim)}`)}. Prüf mit der Neunerprobe. Welcher Rest gehört zur linken Seite, welcher zum Ergebnis?`,
        find: [
          { name: '\\text{links}', value: L, wrong: [[nine(a) * nine(b), 'Bilde auch vom Produkt der Reste noch einmal die Quersumme.'], [(a + b) % 9, 'Hier wird malgenommen, also nimmst du auch die Reste mal.']] },
          { name: '\\text{Ergebnis}', value: R, wrong: [[sumDigits(claim), 'Bilde die Quersumme, bis nur eine Ziffer übrig ist.']] },
        ],
        hints: ['Bilde zuerst den Neunerrest jeder Zahl.', `${a} hat Rest ${nine(a)}, ${b} hat Rest ${nine(b)}.`],
        solution: `Links ${m(String(L))}, rechts ${m(String(R))}. ${wrong ? `Verschieden, die Rechnung ist sicher falsch. Richtig wäre ${t(a * b)}.` : 'Gleich, das Ergebnis besteht die Probe.'}`,
        next: 'Verschiedene Reste heißt: sicher falsch. Bei gleichen Resten machst du noch einen Überschlag, dann bleibt kaum ein Fehler übrig.',
        help: 'nine-check',
      });
    },
  },
  'nines-pick': {
    big(rng) {
      const [a, b] = until(() => {
        const x = [rng.int(1112, 4989), rng.int(112, 989)] as const;
        return x[0] % 9 && x[1] % 9 ? x : null;
      });
      const p = a * b;
      const L = p % 9;
      const used = new Set([p]);
      const others = [0, 0, 0].map(() => {
        const x = until(() => {
          const y = p + rng.pick([-1, 1]) * rng.pick([10, 100, 1000, 20, 200, 2000, 300, 3000, 40, 500]);
          return y % 9 !== L && !used.has(y) ? y : null;
        });
        used.add(x);
        return x;
      });
      return {
        ...choiceCore({
          instruction: `Wie viel ist ${m(`${z(a)}\\cdot ${b}`)}? Alle Vorschläge haben dieselbe letzte Ziffer.`,
          question: 'Welches Ergebnis besteht als einziges die Neunerprobe?',
          options: shuffle(rng, [{ text: m(z(p)), correct: true, feedback: `Richtig. Links Rest ${L}, rechts auch.` }, ...others.map((x) => ({ text: m(z(x)), correct: false, feedback: `Hier ist der Rest ${nine(x)}, links ist er ${L}.` }))]),
          explanation: `${t(a)} hat Rest ${nine(a)}, ${b} hat Rest ${nine(b)}. ${m(`${nine(a)}\\cdot ${nine(b)}=${nine(a) * nine(b)}`)}, also Rest ${L}.`,
        }),
        help: 'nine-check',
      };
    },
  },
};
