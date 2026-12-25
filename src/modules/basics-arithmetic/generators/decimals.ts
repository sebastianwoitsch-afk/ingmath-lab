/** G4–G6: Dezimalzahlen, Runden, Bruch und Prozent. */
import { dec } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import { grBug, grGen, grSkill } from '../ids';
import { ALL, ask, d$, gcd, m, round, type Spec, until, VALUES } from './common';

const PLACES = grBug('decimal-places');
const SHIFT = grBug('percent-shift');
const pct = (x: number): string => `${dec(x)}\\,\\%`;

export const decimalCalcGen: Spec = {
  id: grGen('decimal-calc'),
  title: 'Mit Dezimalzahlen rechnen',
  skills: [grSkill('decimals')],
  difficulties: ALL,
  provokes: [PLACES],
  ...VALUES,
  makeCore(rng, d) {
    const moved = 'Die Ziffern stimmen, das Komma nicht. Mach einen Überschlag.';
    if (d <= 1) {
      const [a, b] = [rng.int(11, 99) / 10, rng.int(11, 199) / 100];
      const add = rng.chance(0.5);
      const r = round(add ? a + b : a - b);
      const digits = round((add ? a * 10 + b * 100 : a * 10 - b * 100) / 100);
      const expr = `${dec(a)}${add ? '+' : '-'}${dec(b)}`;
      return ask({ instruction: `Rechne im Kopf: ${m(expr)}`, find: [{ name: '\\text{Ergebnis}', value: r, wrong: [[digits, 'Schreib Komma unter Komma, dann stehen Zehntel unter Zehnteln.', PLACES]] }], hints: ['Komma unter Komma. Fehlende Stellen füllst du mit Nullen auf.', `${m(`${a.toFixed(2).replace('.', '{,}')}${add ? '+' : '-'}${b.toFixed(2).replace('.', '{,}')}`)}.`], solution: `${m(`${expr}=${dec(r)}`)}.` });
    }
    const mult = (x: number, y: number, p: number, q: number) => {
      const [a, b, r] = [round(x / 10 ** p), round(y / 10 ** q), round((x * y) / 10 ** (p + q))];
      const expr = `${dec(a)}\\cdot ${dec(b)}`;
      return ask({
        instruction: `Rechne im Kopf: ${m(expr)}`,
        find: [{ name: '\\text{Ergebnis}', value: r, wrong: [[r * 10, moved, PLACES], [r * 100, moved, PLACES], [round(r / 10), moved, PLACES]] }],
        hints: ['Rechne erst ohne Komma. Danach zählst du die Stellen hinter dem Komma beider Zahlen zusammen.', `${m(`${x}\\cdot ${y}=${x * y}`)}. Hinter das Komma gehören ${p + q} Stellen.`],
        solution: `${m(`${x}\\cdot ${y}=${x * y}`)}, mit ${p + q} Stellen hinter dem Komma: ${m(`${expr}=${dec(r)}`)}.`,
      });
    };
    if (d === 2) return mult(rng.int(2, 9), rng.int(2, 9), 1, 1);
    if (d === 3) return mult(rng.int(2, 15), rng.int(2, 9), 1, 2);
    if (d === 4) {
      const [y, q, p] = [rng.int(2, 9), rng.int(2, 15), rng.pick([1, 2])];
      const [b, a] = [round(y / 10 ** p), round((q * y) / 10 ** p / rng.pick([1, 1, 10]))];
      const r = round(a / b);
      return ask({
        instruction: `Rechne im Kopf: ${m(`${dec(a)}:${dec(b)}`)}`,
        find: [{ name: '\\text{Ergebnis}', value: r, wrong: [[r * 10, moved, PLACES], [round(r / 10), moved, PLACES], [round(r / 100), 'Teilen durch eine Zahl unter 1 macht das Ergebnis größer, nicht kleiner.', PLACES]] }],
        hints: ['Verschieb das Komma in beiden Zahlen gleich weit nach rechts, bis der Teiler ganz ist.', `${m(`${dec(round(a * 10 ** p))}:${y}`)}.`],
        solution: `${m(`${dec(a)}:${dec(b)}=${dec(round(a * 10 ** p))}:${y}=${dec(r)}`)}.`,
      });
    }
    const [x, a, p, q] = [rng.int(2, 9), rng.int(2, 9), rng.int(1, 2), rng.int(1, 2)];
    const [u, v, r] = [round(x / 10 ** p), round(a / 10 ** q), round((x * a) / 10 ** (p + q))];
    return ask({
      instruction: `Welche Zahl gehört für ${m('a')} hin? ${m(`${dec(u)}\\cdot a=${dec(r)}`)}`,
      find: [{ name: 'a', value: v, wrong: [[v * 10, moved, PLACES], [round(v / 10), moved, PLACES]] }],
      check: `${dec(u)}\\cdot a=${dec(r)}`,
      hints: ['Rückwärts wird aus Mal ein Geteilt.', `${m(`a=${dec(r)}:${dec(u)}`)}. Verschieb das Komma in beiden Zahlen um ${p} ${p === 1 ? 'Stelle' : 'Stellen'}.`],
      solution: `${m(`a=${dec(r)}:${dec(u)}=${dec(round(r * 10 ** p))}:${x}=${dec(v)}`)}.`,
    });
  },
};

export const decimalCompareGen: Spec = {
  id: grGen('decimal-compare'),
  title: 'Dezimalzahlen vergleichen',
  skills: [grSkill('decimals')],
  difficulties: [1, 3],
  provokes: [grBug('longer-is-bigger')],
  ...VALUES,
  makeCore(rng, d) {
    const [k, u] = [rng.int(3, 9), rng.int(0, d <= 1 ? 3 : 9)];
    const big = u + k / 10;
    // kürzere Zahl gewinnt gegen längere mit kleinerer Zehntelstelle
    const others = d <= 1 ? [u + (k - 1) / 10 + rng.int(1, 9) / 100, u + (k - 2) / 10 + rng.int(1, 9) / 100] : [u + (k - 1) / 10 + rng.int(11, 99) / 1000, u + (k - 1) / 10 + 0.09 + rng.int(1, 9) / 10000, u + k / 100 + rng.int(1, 9) / 1000];
    return choiceCore({
      instruction: rng.pick(['Drei Bohrer liegen vor dir. Gesucht ist der dickste (in mm).', 'Verglichen werden Messwerte in Metern.', 'Verglichen werden Preise je Liter in Euro.']).replace('Drei', d <= 1 ? 'Drei' : 'Vier'),
      question: 'Welche Zahl ist die größte?',
      options: shuffle(rng, [
        { text: d$(big), correct: true, feedback: 'Richtig. Entscheidend ist die erste Stelle, die sich unterscheidet.' },
        ...others.map((x) => ({ text: d$(round(x)), correct: false, feedback: `Mehr Stellen machen eine Zahl nicht größer. Häng Nullen an ${dec(big)} an und vergleich Stelle für Stelle.`, bug: grBug('longer-is-bigger') })),
      ]),
      explanation: 'Schreib alle Zahlen mit gleich vielen Stellen, dann siehst du die Reihenfolge sofort.',
    });
  },
};

export const roundingGen: Spec = {
  id: grGen('round-value'),
  title: 'Runden',
  skills: [grSkill('rounding')],
  difficulties: ALL,
  provokes: [grBug('cut-off')],
  ...VALUES,
  makeCore(rng, d) {
    const CUT = grBug('cut-off');
    if (d >= 5) {
      const step = rng.pick([10, 100]);
      const r = rng.int(3, 98) * step;
      return ask({
        instruction: `Ein Zähler wurde auf ${step === 10 ? 'Zehner' : 'Hunderter'} gerundet, heraus kam ${r}. Welche ganze Zahl kann es mindestens (${m('u')}) und höchstens (${m('v')}) gewesen sein?`,
        find: [
          { name: 'u', value: r - step / 2, wrong: [[r - step / 2 + 1, `Auch ${r - step / 2} wird schon aufgerundet.`], [r, 'Auch etwas kleinere Zahlen werden auf diesen Wert aufgerundet.', CUT]] },
          { name: 'v', value: r + step / 2 - 1, wrong: [[r + step / 2, 'Diese Zahl würde schon auf den nächsten Wert aufgerundet.'], [r + step - 1, 'Das gälte, wenn man einfach abschneiden würde.', CUT]] },
        ],
        hints: ['Ab der Mitte zwischen zwei Rundungswerten wird aufgerundet.', `Die Mitte darunter ist ${r - step / 2}, die Mitte darüber ${r + step / 2}.`],
        solution: `Von ${m(`u=${r - step / 2}`)} bis ${m(`v=${r + step / 2 - 1}`)}.`,
      });
    }
    // Stellen hinter dem Komma, auf die gerundet wird; −1 = Zehner
    const places = d <= 1 ? rng.pick([-1, -2]) : d === 2 ? rng.pick([0, 1]) : d === 3 ? rng.pick([2, 3]) : rng.pick([1, 2]);
    const unit = 10 ** -places;
    const base = d <= 1 ? rng.int(2, 80) : d === 4 ? rng.int(1, 9) * 10 ** places + (10 ** places - 1) : rng.int(12, 900);
    const next = d === 4 ? rng.int(5, 9) : rng.int(0, 9);
    const tail = d >= 3 ? rng.int(1, 9) : 0;
    const x = round((base + next / 10 + tail / 100) * unit);
    const [up, down] = [round((base + 1) * unit), round(base * unit)];
    const r = next >= 5 ? up : down;
    const name = { '-2': 'Hunderter', '-1': 'Zehner', '0': 'Ganze', '1': 'eine Stelle hinter dem Komma', '2': 'zwei Stellen hinter dem Komma', '3': 'drei Stellen hinter dem Komma' }[String(places)]!;
    return ask({
      instruction: `Runde ${d$(x)} auf ${name}.`,
      find: [{ name: '\\text{gerundet}', value: r, wrong: [[next >= 5 ? down : up, next >= 5 ? `Die nächste Ziffer ist ${next}. Ab 5 wird aufgerundet, nicht abgeschnitten.` : `Die nächste Ziffer ist ${next}. Unter 5 bleibt die Stelle, wie sie ist.`, CUT]] }],
      hints: ['Schau nur auf die eine Ziffer rechts von der Stelle, auf die du rundest.', `Diese Ziffer ist ${next}. ${next >= 5 ? 'Ab 5 geht es nach oben.' : 'Unter 5 geht es nach unten.'}${d === 4 ? ' Aus 9 wird dabei 10, die 1 wandert nach links.' : ''}`],
      solution: `Rechts steht ${next}, also ${next >= 5 ? 'aufrunden' : 'abrunden'}: ${m(`${dec(x)}\\approx ${dec(r)}`)}.`,
    });
  },
};

export const estimateGen: Spec = {
  id: grGen('estimate'),
  title: 'Überschlagen',
  skills: [grSkill('rounding')],
  difficulties: [2, 4],
  provokes: [],
  ...VALUES,
  makeCore(rng, d) {
    const [a, b] = [rng.int(2, 9), rng.int(2, 9)];
    const near = (n: number) => round(n + rng.pick([-1, 1]) * rng.int(1, 4) / 10);
    const [x, y, r] = d <= 2 ? [near(a * 10), near(b * 10), a * b * 100] : [near(a * 10), round(b / 10 + rng.pick([-1, 1]) * rng.int(1, 3) / 1000), a * b];
    const expr = `${dec(x)}\\cdot ${dec(y)}`;
    return choiceCore({
      instruction: `Der Taschenrechner ist weg, du brauchst nur die Größenordnung von ${m(expr)}.`,
      question: 'Welcher Wert liegt am nächsten?',
      options: shuffle(rng, [
        { text: m(dec(r)), correct: true, feedback: `Richtig: ${m(`${a * 10}\\cdot ${dec(d <= 2 ? b * 10 : b / 10)}=${dec(r)}`)}.` },
        ...[r / 10, r * 10, r * 100].map((v) => ({ text: m(dec(round(v))), correct: false, feedback: 'Die Ziffern passen, die Größenordnung nicht. Runde beide Zahlen und rechne noch einmal.' })),
      ]),
      explanation: 'Beim Überschlag rundest du beide Zahlen so, dass du im Kopf rechnen kannst. So findest du Tippfehler um den Faktor 10 sofort.',
    });
  },
};

export const convertGen: Spec = {
  id: grGen('convert-share'),
  title: 'Bruch, Dezimalzahl, Prozent umwandeln',
  skills: [grSkill('fraction-percent')],
  difficulties: ALL,
  provokes: [SHIFT],
  ...VALUES,
  makeCore(rng, d) {
    const den = rng.pick(d <= 1 ? [2, 4, 5, 10] : d === 2 ? [20, 25, 50] : d === 3 ? [8, 16, 40] : [4, 5, 8, 20, 25, 40]);
    const z = until(() => {
      const k = rng.int(1, den - 1);
      return gcd(k, den) === 1 ? k : null;
    });
    const v = round(z / den);
    const frac = `\\frac{${z}}{${den}}`;
    const P = { name: '\\text{Prozent}', value: round(v * 100), wrong: [[round(v * 10), 'Das Komma wandert zwei Stellen, denn Prozent heißt Hundertstel.', SHIFT], [v, 'Das ist die Dezimalzahl. In Prozent sind es hundertmal so viele.', SHIFT]] as const };
    if (d <= 3)
      return ask({
        instruction: `Schreib ${m(frac)} als Dezimalzahl und in Prozent.`,
        find: [{ name: '\\text{Dezimalzahl}', value: v, wrong: [[round(z + den / 100), 'Der Bruchstrich ist ein Geteiltzeichen, kein Komma.'], [round(v / 10), 'Die Ziffern stimmen, das Komma nicht.', SHIFT]] }, P],
        hints: [d <= 2 ? `Erweitere den Bruch auf den Nenner ${den <= 10 ? '10 oder 100' : '100'}.` : `Der Bruchstrich heißt geteilt: ${m(`${z}:${den}`)}. Halbieren hilft: ${m(`\\frac{1}{8}=0{,}125`)}.`, `Die Dezimalzahl ist ${d$(v)}. Für Prozent wandert das Komma zwei Stellen nach rechts.`],
        solution: `${m(`${frac}=${dec(v)}=${pct(round(v * 100))}`)}.`,
      });
    if (d === 4)
      return ask({
        instruction: `Schreib ${m(pct(round(v * 100)))} als vollständig gekürzten Bruch ${m('\\frac{z}{n}')}.`,
        find: [{ name: 'z', value: z, wrong: [[round(v * 100), 'Das ist der Zähler über 100. Kürze noch.']] }, { name: 'n', value: den, wrong: [[100, 'Der Bruch lässt sich noch kürzen.'], [10, 'Prozent heißt Hundertstel, nicht Zehntel.', SHIFT]] }],
        hints: ['Prozent heißt „von hundert“. Schreib die Zahl über 100 und mach sie ganz.', Number.isInteger(round(v * 100)) ? `${m(`\\frac{${round(v * 100)}}{100}`)}. Womit kannst du kürzen?` : `${m(`\\frac{${round(v * 1000)}}{1000}`)}. Womit kannst du kürzen?`],
        solution: `${m(`${pct(round(v * 100))}=${frac}`)}.`,
        decimal: false,
      });
    const n = den * rng.pick([1, 2, 4]);
    const part = round(v * n);
    return ask({
      instruction: `In einer Kiste liegen ${n} Teile. ${m(pct(round(v * 100)))} davon sind geprüft. Wie viele geprüfte Teile ${m('a')} sind das, und welcher Anteil ${m('r')} (als Dezimalzahl) fehlt noch?`,
      find: [{ name: 'a', value: part, wrong: [[n - part, 'Das sind die ungeprüften Teile.'], [part * 10, 'Prozent heißt Hundertstel. Das Komma wandert zwei Stellen.', SHIFT]] }, { name: 'r', value: round(1 - v), wrong: [[v, 'Das ist der geprüfte Anteil.'], [round(100 - v * 100), 'Das sind Prozent. Gefragt ist die Dezimalzahl.', SHIFT]] }],
      hints: ['Mach aus dem Prozentsatz einen Bruch, dann siehst du die Aufteilung.', `${m(`${pct(round(v * 100))}=${frac}`)}, und das Ganze ist 1.`],
      solution: `${m(`a=${frac}\\cdot ${n}=${part}`)} und ${m(`r=1-${dec(v)}=${dec(round(1 - v))}`)}.`,
    });
  },
};

export const samePercentGen: Spec = {
  id: grGen('percent-match'),
  title: 'Welcher Prozentsatz passt?',
  skills: [grSkill('fraction-percent')],
  difficulties: [2, 4],
  provokes: [SHIFT],
  ...VALUES,
  makeCore(rng, d) {
    const p = d <= 2 ? rng.int(1, 9) : rng.pick([rng.int(1, 9) / 10, 100 + rng.int(1, 19) * 5]);
    const v = round(p / 100);
    const back = rng.chance(0.5);
    const show = (x: number) => m(back ? dec(round(x / 100)) : pct(round(x)));
    return choiceCore({
      instruction: back ? `Gesucht ist die Dezimalzahl zu ${m(pct(p))}.` : `Gesucht ist der Prozentsatz zu ${d$(v)}.`,
      question: 'Was ist gleich viel?',
      options: shuffle(rng, [
        { text: show(p), correct: true, feedback: 'Richtig. Das Komma wandert genau zwei Stellen.' },
        { text: show(p * 10), correct: false, feedback: 'Das ist zehnmal zu viel. Prozent heißt Hundertstel, nicht Zehntel.', bug: SHIFT },
        { text: show(p / 10), correct: false, feedback: 'Das ist zehnmal zu wenig. Das Komma wandert nur zwei Stellen.', bug: SHIFT },
      ]),
      explanation: 'Merkpunkte zum Prüfen: 1 % ist 0,01, 10 % sind 0,1 und 100 % sind 1.',
    });
  },
};
