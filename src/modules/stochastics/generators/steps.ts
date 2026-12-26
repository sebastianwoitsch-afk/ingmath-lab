/** Auswahl „Welche Rechnung stimmt?“ (p30): macht Denkfehler möglich, die in den Rechenaufgaben dieser Skills nicht vorkommen. */
import { tx } from '@core/learning/generator/ask';
import { which, WHICH } from '@core/learning/generator/which';
import { stBug as b, stGen, stSkill } from '../ids';
import type { Spec } from './common';

const Q1 = 'Welche Rechnung stimmt?';
const komma = (x: number, digits = 2): string => String(Number(x.toFixed(digits))).replace('.', '{,}');
const plain = (s: string): string => s.replace('{,}', ',');

const nothingChosenGen: Spec = {
  id: stGen('nothing-chosen'),
  title: 'Was ist 0! und n über 0?',
  skills: [stSkill('permutation')],
  difficulties: [2, 4],
  provokes: [b('zero-factorial')],
  ...WHICH,
  makeCore(rng, d) {
    if (d <= 2) {
      const n = rng.int(3, 7);
      const f = [1, 1, 2, 6, 24, 120, 720, 5040][n]!;
      const what = rng.pick([`${n} Bücher sollen alle ins Regal.`, `${n} Läuferinnen kommen nacheinander ins Ziel.`, `${n} Lieder laufen in zufälliger Reihenfolge.`, `${n} Teile werden nacheinander montiert.`]);
      return which(rng, `${what} Wie viele Reihenfolgen gibt es? Die Formel ist ${tx(`\\frac{${n}!}{(${n}-${n})!}`)}, unten steht also 0!.`, [`\\frac{${n}!}{0!}=${f}`, `0! ist 1, also bleibt ${n}! = ${f}.`],
        [[`\\frac{${n}!}{0!}=0`, '0! ist nicht 0. Nichts anzuordnen geht auf genau eine Weise.', b('zero-factorial')], [`\\frac{${n}!}{0!}=${n}`, `${n}! heißt: alle Zahlen von 1 bis ${n} malnehmen.`]], '0! = 1.', Q1);
    }
    const n = rng.int(4, 20);
    return which(rng, `Ein Team aus ${n} Leuten schickt niemanden zur Messe. Wie viele Möglichkeiten gibt es, 0 Leute auszuwählen?`, [`\\binom{${n}}{0}=1`, 'Alle bleiben da. Das ist genau eine Möglichkeit.'],
      [[`\\binom{${n}}{0}=0`, 'Auch „niemand“ ist eine Auswahl.', b('zero-factorial')], [`\\binom{${n}}{0}=${n}`, 'So viele Möglichkeiten gibt es, genau eine Person zu schicken.']], 'n über 0 ist immer 1.', Q1);
  },
};

const drawTogetherGen: Spec = {
  id: stGen('draw-together'),
  title: 'Auf einen Griff ziehen',
  skills: [stSkill('laplace-combin')],
  difficulties: [2, 4],
  provokes: [b('no-replacement-ignored'), b('order-confusion')],
  ...WHICH,
  makeCore(rng, d) {
    const [bad, all] = [rng.int(3, 5), rng.int(8, 12)];
    const k = d <= 2 ? 2 : 3;
    const falling = (n: number) => Array.from({ length: k }, (_, i) => n - i).reduce((p, x) => p * x, 1);
    const [a, c, f] = [falling(bad), falling(all), k === 2 ? 2 : 6];
    const again = Array.from({ length: k }, () => `\\frac{${bad}}{${all}}`).join('\\cdot ');
    return which(rng, `In einer Kiste liegen ${all} Schrauben, ${bad} davon sind defekt. Du greifst ${k === 2 ? 'zwei' : 'drei'} auf einmal heraus. Wie wahrscheinlich sind alle defekt?`, [`\\frac{\\binom{${bad}}{${k}}}{\\binom{${all}}{${k}}}=\\frac{${a / f}}{${c / f}}`, `Nur defekte ausgewählt, geteilt durch alle möglichen Griffe.`],
      [[`${again}=\\frac{${bad ** k}}{${all ** k}}`, `Nach der ersten Schraube sind nur noch ${all - 1} da. So würdest du die erste wieder zurücklegen.`, b('no-replacement-ignored')], [`\\frac{\\binom{${bad}}{${k}}}{${Array.from({ length: k }, (_, i) => all - i).join('\\cdot ')}}=\\frac{${a / f}}{${c}}`, 'Oben zählt die Reihenfolge nicht, unten schon. Beides muss gleich gezählt werden.', b('order-confusion')]], 'Auf einen Griff heißt: ohne Zurücklegen und ohne Reihenfolge.', Q1);
  },
};

const fourfoldOrGen: Spec = {
  id: stGen('fourfold-or'),
  title: 'Vierfeldertafel: Felder verbinden',
  skills: [stSkill('fourfold')],
  difficulties: [2, 4],
  provokes: [b('paths-multiply')],
  ...WHICH,
  makeCore(rng, d) {
    const [x, y] = [rng.pick([0.1, 0.2, 0.3, 0.4]), rng.pick([0.15, 0.25, 0.35, 0.05])];
    const [sum, prod] = [komma(x + y), komma(x * y, 4)];
    const low = d <= 2;
    return which(rng, low
      ? `In der Tafel steht ${tx(`P(A\\cap B)=${komma(x)}`)} und ${tx(`P(\\overline{A}\\cap B)=${komma(y)}`)}. Wie groß ist ${tx('P(B)')}?`
      : `Eine Anlage hat zwei Melder. Nur Melder A schlägt mit ${tx(`P(A\\cap\\overline{B})=${komma(x)}`)} an, nur Melder B mit ${tx(`P(\\overline{A}\\cap B)=${komma(y)}`)}. Wie wahrscheinlich schlägt genau einer an?`,
      [`${komma(x)}+${komma(y)}=${sum}`, low ? 'B besteht aus den beiden Feldern „mit A“ und „ohne A“. Felder zählt man zusammen.' : 'Die beiden Fälle schließen sich aus. Du zählst ihre Felder zusammen.'],
      [[`${komma(x)}\\cdot ${komma(y)}=${prod}`, 'Malgenommen wird entlang eines Pfades. Zwei getrennte Felder werden addiert.', b('paths-multiply')], low ? [`1-${komma(x)}=${komma(1 - x)}`, 'Das ist alles außer dem einen Feld, also viel zu viel.'] : [`1-${sum}=${komma(1 - x - y)}`, 'Das ist das Gegenteil: Beide schlagen an oder keiner.']], 'Getrennte Felder einer Vierfeldertafel zählt man zusammen.', Q1);
  },
};

const varianceScaleGen: Spec = {
  id: stGen('variance-scale'),
  title: 'Varianz: Werte strecken und verschieben',
  skills: [stSkill('expectation')],
  difficulties: [3, 4],
  provokes: [b('variance-factor')],
  ...WHICH,
  makeCore(rng, d) {
    const [a, v] = [rng.int(2, 5), rng.int(2, 9)];
    return d <= 3
      ? which(rng, `Ein Glücksspiel hat ${tx(`V(X)=${v}`)}. Jetzt werden alle Gewinne mal ${a} genommen.`, [`V(${a}X)=${a * a * v}`, `Die Varianz misst quadrierte Abstände, also ${a} · ${a} = ${a * a}: Sie wird ${a * a}-mal so groß.`],
          [[`V(${a}X)=${a * v}`, `So ändert sich der Erwartungswert. Bei der Varianz zählt der Faktor zweimal.`, b('variance-factor')], [`V(${a}X)=${v}`, `Das gilt nur, wenn zu jedem Gewinn dasselbe dazukommt.`]], 'V(aX) = a² · V(X).', Q1)
      : which(rng, `Eine Waage zeigt immer ${a} g zu viel an. Ohne diesen Fehler wäre ${tx(`V(X)=${v}`)}.`, [`V(X+${a})=${v}`, 'Alle Werte rücken gleich weit, die Abstände bleiben gleich.'],
          [[`V(X+${a})=${v + a}`, `Die ${a} g verschieben die Mitte, nicht die Streuung.`, b('variance-factor')], [`V(X+${a})=${v + a * a}`, 'Quadriert wird nur ein Faktor. Hier wird aber dazugezählt.', b('variance-factor')]], 'V(X + b) = V(X).', Q1);
  },
};

const bernoulliPathGen: Spec = {
  id: stGen('bernoulli-path'),
  title: 'Ein Pfad der Bernoulli-Kette',
  skills: [stSkill('bernoulli')],
  difficulties: [1, 3],
  provokes: [b('path-add'), b('binom-coefficient-missing')],
  ...WHICH,
  makeCore(rng, d) {
    const p = rng.pick([0.1, 0.2, 0.3, 0.4, 0.6, 0.7]);
    const who = rng.pick(['Ein Basketballer trifft jeden Wurf', 'Eine Bogenschützin trifft mit jedem Pfeil', 'Ein Roboter greift jedes Teil auf Anhieb']);
    const [P1, Q0] = [komma(p), komma(1 - p)];
    if (d <= 1)
      return which(rng, `${who} mit der Wahrscheinlichkeit ${tx(P1)}. Wie wahrscheinlich klappt es bei zwei Versuchen beide Male?`, [`${P1}\\cdot ${P1}=${komma(p * p, 4)}`, 'Erst treffen und dann noch einmal treffen: entlang des Pfades malnehmen.'],
        [[`${P1}+${P1}=${komma(2 * p)}`, 'Zweimal hintereinander treffen ist schwerer als einmal. Der Wert muss kleiner werden.', b('path-add')], [`${P1}\\cdot ${Q0}=${komma(p * (1 - p), 4)}`, 'Das ist: erst treffen, dann daneben.']], 'Entlang eines Pfades wird malgenommen.', Q1);
    return which(rng, `${who} mit der Wahrscheinlichkeit ${tx(P1)}. Wie wahrscheinlich klappt es bei drei Versuchen genau einmal?`, [`3\\cdot ${P1}\\cdot ${Q0}^2`, 'Der Treffer kann beim ersten, zweiten oder dritten Versuch kommen: drei Pfade.'],
      [[`${P1}\\cdot ${Q0}^2`, 'Das ist nur ein einziger Pfad, zum Beispiel Treffer, daneben, daneben.', b('binom-coefficient-missing')], [`${P1}+${Q0}+${Q0}`, `Das ist ${plain(komma(p + 2 * (1 - p)))}, also mehr als 1. Entlang eines Pfades wird malgenommen.`, b('path-add')]], 'Ein Pfad ist ein Produkt. Davor steht, wie viele Pfade es gibt.', Q1);
  },
};

const quantileSignGen: Spec = {
  id: stGen('quantile-sign'),
  title: 'Liegt der Wert links oder rechts von μ?',
  skills: [stSkill('normal-quantile')],
  difficulties: [2, 4],
  provokes: [b('z-sign')],
  ...WHICH,
  makeCore(rng, d) {
    const [mu, s] = [rng.pick([50, 100, 500, 1000]), rng.pick([2, 5, 10])];
    const low = rng.chance(0.6);
    const [z, P1] = d <= 2 ? [1, '84'] : [2, '97{,}7'];
    const share = low ? (d <= 2 ? '16' : '2{,}3') : P1;
    const [right, wrong] = low ? [mu - z * s, mu + z * s] : [mu + z * s, mu - z * s];
    return which(rng, `Zuckertüten wiegen im Mittel ${tx(`\\mu=${mu}`)} g mit ${tx(`\\sigma=${s}`)} g. Unter welchem Gewicht liegen etwa ${tx(`${share}\\,\\%`)} der Tüten? Die Tafel gibt ${tx(`z=${low ? '-' : ''}${z}`)}.`, [`x=${mu}${low ? '-' : '+'}${z}\\cdot ${s}=${right}`, low ? 'Weniger als die Hälfte liegt darunter, also liegt die Grenze links von μ.' : 'Mehr als die Hälfte liegt darunter, also liegt die Grenze rechts von μ.'],
      [[`x=${mu}${low ? '+' : '-'}${z}\\cdot ${s}=${wrong}`, `Unter ${wrong} g liegt ${low ? 'mehr' : 'weniger'} als die Hälfte. Das Vorzeichen von z ist verdreht.`, b('z-sign')], [`x=${low ? '-' : ''}${z}\\cdot ${s}=${low ? -z * s : z * s}`, 'Das ist nur der Abstand zum Mittelwert.']], 'x = μ + z · σ. Ein negatives z führt nach links.', Q1);
  },
};

const testWidthGen: Spec = {
  id: stGen('test-width'),
  title: 'σ-Regel im Test: σ oder σ²?',
  skills: [stSkill('test-sigma')],
  difficulties: [2, 4],
  provokes: [b('sigma-vs-variance')],
  ...WHICH,
  makeCore(rng, d) {
    const [n, p, s] = rng.pick([[100, 0.5, 5], [400, 0.5, 10], [100, 0.2, 4], [100, 0.1, 3], [400, 0.2, 8], [400, 0.1, 6], [900, 0.5, 15], [900, 0.2, 12], [900, 0.1, 9], [100, 0.8, 4], [100, 0.9, 3], [400, 0.8, 8], [400, 0.9, 6]] as const);
    const mu = Math.round(n * p);
    const [c, how] = d <= 2 ? ['1{,}96', 'Wie weit reicht der Annahmebereich nach jeder Seite, wenn zweiseitig mit α = 5 % getestet wird?'] : ['1{,}64', 'Wie weit liegt die kritische Grenze über μ, wenn rechtsseitig mit α = 5 % getestet wird?'];
    return which(rng, `Getestet wird mit n = ${n} und ${tx(`p=${komma(p)}`)}, also ${tx(`\\mu=${mu}`)} und ${tx(`n\\cdot p\\cdot (1-p)=${s * s}`)}. ${how}`, [`${c}\\cdot ${s}`, `σ ist die Wurzel aus ${s * s}, also ${s}.`],
      [[`${c}\\cdot ${s * s}`, `${s * s} ist die Varianz σ². Für die σ-Regel ziehst du erst die Wurzel.`, b('sigma-vs-variance')], [`${c}\\cdot ${mu}`, 'μ ist die Mitte, nicht die Streuung.']], 'Die σ-Regeln rechnen mit σ, nie mit σ².', 'Welcher Abstand stimmt?');
  },
};

export const ST_STEP_GENERATORS: readonly Spec[] = [nothingChosenGen, drawTogetherGen, fourfoldOrGen, varianceScaleGen, bernoulliPathGen, quantileSignGen, testWidthGen];
