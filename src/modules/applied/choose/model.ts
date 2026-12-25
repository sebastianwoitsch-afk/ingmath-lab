/** Welches Modell? Erst erkennen, was für ein Zufallsversuch vorliegt, dann rechnen. */
import { again, askCore, dec, tx } from '@core/learning/generator/ask';
import type { ChoiceOption, DifficultyLevel, Rng, TaskCore } from '@core/learning/types';
import * as Q from '@core/math/rational';
import type { Rational } from '@core/math/types';
import { stBug } from '../../stochastics/ids';
import type { Spec } from '../story';
import { CHOOSE, stGen } from '../ids';
import type { Method } from './kit';

type K = 'count' | 'binomial' | 'hyper' | 'never' | 'bayes' | 'normal' | 'path';

const M: Readonly<Record<K, Method>> = {
  count: { name: 'Zählen: günstige durch mögliche Ergebnisse', sign: 'Es wird einmal gezogen oder gewürfelt, und alle Ergebnisse sind gleich wahrscheinlich.', needs: 'Einfaches Zählen reicht nur, wenn einmal gezogen wird und alles gleich wahrscheinlich ist.' },
  binomial: { name: 'Bernoulli-Formel: n Versuche, immer dieselbe Wahrscheinlichkeit', sign: 'Eine feste Zahl gleicher Versuche, jeder mit derselben Trefferwahrscheinlichkeit, und gefragt ist nach der Zahl der Treffer.', needs: 'Bernoulli braucht mehrere Versuche mit immer derselben Wahrscheinlichkeit und fragt, wie viele davon Treffer sind.' },
  hyper: { name: 'Ziehen ohne Zurücklegen: Auswahlen zählen', sign: 'Aus einer kleinen Menge wird mehrmals gezogen, nichts kommt zurück. Mit jedem Zug ändert sich die Wahrscheinlichkeit.', needs: 'Auswahlen ohne Zurücklegen zählst du, wenn aus einer kleinen Menge mehrmals gezogen wird und nichts zurückkommt.' },
  never: { name: 'Gegenereignis: 1 minus „kein einziges Mal“', sign: '„Mindestens einmal“ ist das Gegenteil von „nie“. Nie hat nur einen Pfad.', needs: 'Das Gegenereignis „nie“ hilft bei „mindestens einmal“. Danach ist hier nicht gefragt.' },
  bayes: { name: 'Vierfeldertafel: von hinten nach vorn schließen', sign: 'Das Ergebnis ist schon bekannt, gefragt ist nach der Ursache. Mit gedachten 1000 Fällen wird es übersichtlich.', needs: 'Rückwärts schließen musst du nur, wenn das Ergebnis bekannt und die Ursache gesucht ist.' },
  normal: { name: 'Normalverteilung: standardisieren und Φ ablesen', sign: 'Gemessen wird eine Größe wie Länge oder Gewicht, mit Mittelwert und Streuung.', needs: 'Die Normalverteilung passt zu Messwerten mit Mittelwert und Streuung. Hier wird gezählt, nicht gemessen.' },
  path: { name: 'Pfadregel: Wahrscheinlichkeiten entlang des Pfads malnehmen', sign: 'Mehrere Schritte hintereinander, und gefragt ist genau ein Ablauf.', needs: 'Einfach malnehmen genügt nur, wenn genau ein Ablauf gefragt ist. Hier gibt es mehrere.' },
};

type Wrong = readonly [K, string?, Parameters<typeof stBug>[0]?];
interface Case {
  readonly text: string;
  readonly right: K;
  readonly wrong: readonly Wrong[];
  readonly longer?: readonly [K, string];
  readonly ask: Omit<Parameters<typeof askCore>[0], 'instruction'>;
}

const binom = (n: number, k: number): number => Array.from({ length: k }, (_, i) => (n - i) / (i + 1)).reduce((a, b) => a * b, 1);
const C = (n: number, k: number): number => Math.round(binom(n, k));
const frac = (r: Rational): string => (r.den === 1 ? `${r.num}` : `\\frac{${r.num}}{${r.den}}`);
const raw = (a: number | string, b: number | string): string => `\\frac{${a}}{${b}}`;
const NO_PUT_BACK: Wrong = ['binomial', 'Hier kommt nichts zurück. Die Wahrscheinlichkeit ändert sich also mit jedem Zug.', 'no-replacement-ignored'];

const count = (rng: Rng): Case => {
  const [n, a] = [rng.int(12, 40), rng.int(3, 9)];
  const [things, sort] = rng.pick([['Lose', 'Gewinne'], ['Karten', 'rote Karten'], ['Schrauben', 'verzinkte Schrauben'], ['Tassen', 'blaue Tassen']] as const);
  const p = Q.rat(a, n);
  return {
    text: `In einer Kiste liegen ${n} ${things}, darunter ${a} ${sort}. Du greifst ohne hinzusehen einmal hinein. Wie groß ist die Wahrscheinlichkeit für ${sort.startsWith('Gew') ? 'einen Gewinn' : `eine der ${a}`}?`,
    right: 'count',
    wrong: [['binomial'], ['never'], ['normal']],
    ask: { find: [{ name: 'P', value: p, wrong: [[Q.rat(a, n - a), 'Geteilt wird durch alle, nicht nur durch die anderen.'], [Q.sub(Q.ONE, p), 'Das ist die Wahrscheinlichkeit für das Gegenteil.', stBug('complement-missing')]] }], hints: ['Günstige durch mögliche.', `Günstig sind ${a}, möglich sind ${n}.`], solution: `${tx(`P=${raw(a, n)}=${frac(p)}`)}.` },
  };
};

const exactly = (rng: Rng, d: DifficultyLevel): Case | null => {
  const [n, k] = d <= 2 ? [rng.int(3, 4), rng.int(1, 2)] : [rng.int(4, 5), 2];
  const p = rng.pick([Q.rat(1, 2), Q.rat(1, 3), Q.rat(1, 4), Q.rat(1, 5), Q.rat(1, 10)]);
  const q = Q.sub(Q.ONE, p);
  const text = rng.pick([
    `Eine Maschine liefert mit Wahrscheinlichkeit ${tx(frac(p))} ein Teil mit Kratzer, jedes Mal unabhängig. Du nimmst ${n} Teile vom laufenden Band. Wie wahrscheinlich haben genau ${k} davon einen Kratzer?`,
    `Bei einem Quiz rätst du ${n} Fragen. Jede Antwort stimmt mit Wahrscheinlichkeit ${tx(frac(p))}. Wie wahrscheinlich rätst du genau ${k} richtig?`,
    `Ein Glücksrad zeigt mit Wahrscheinlichkeit ${tx(frac(p))} einen Gewinn. Du drehst ${n}-mal. Wie wahrscheinlich gewinnst du genau ${k}-mal?`,
    `Eine Ampel steht bei deiner Ankunft mit Wahrscheinlichkeit ${tx(frac(p))} auf Grün, an jedem Tag neu. Wie wahrscheinlich hast du an ${n} Tagen genau ${k}-mal Grün?`,
  ]);
  const one = Q.mul(Q.powInt(p, k)!, Q.powInt(q, n - k)!);
  const P = Q.mul(Q.rat(C(n, k)), one);
  return {
    text,
    right: 'binomial',
    wrong: [['hyper', 'Die Wahrscheinlichkeit bleibt bei jedem Versuch gleich. Es wird nichts aus einer kleinen Menge herausgenommen.'], ['path', 'Es gibt mehrere Abläufe mit dieser Trefferzahl. Alle zählen.', 'binom-coefficient-missing'], ['never']],
    ask: { find: [{ name: 'Z', value: C(n, k), wrong: [[n * k, 'Zähl die Abläufe: Auf welche Plätze können die Treffer fallen?']] }, { name: 'P', value: P, wrong: [[one, `Das ist nur ein Ablauf. Es gibt ${C(n, k)} davon.`, stBug('binom-coefficient-missing')], [Q.powInt(p, k)!, 'Die Versuche ohne Treffer fehlen noch.']] }], hints: [`${tx('Z')} ist die Zahl der Abläufe mit genau ${k} ${k === 1 ? 'Treffer' : 'Treffern'}, ${tx('P')} die gesuchte Wahrscheinlichkeit.`, `Ein Ablauf hat die Wahrscheinlichkeit ${tx(`\\left(${frac(p)}\\right)^{${k}}\\cdot\\left(${frac(q)}\\right)^{${n - k}}`)}.`], solution: `Es gibt ${tx(`Z=${C(n, k)}`)} Abläufe, jeder mit ${tx(frac(one))}. Also ${tx(`P=${C(n, k)}\\cdot ${frac(one)}=${frac(P)}`)}.` },
  };
};

const draw = (rng: Rng, d: DifficultyLevel): Case | null => {
  const [N, a] = [rng.int(6, d >= 4 ? 12 : 9), rng.int(2, 5)];
  const [n, k] = d <= 2 ? [2, rng.int(1, 2)] : [3, rng.int(1, 2)];
  if (a >= N - 1 || k > a || n - k > N - a) return null;
  const [good, all] = [C(a, k) * C(N - a, n - k), C(N, n)];
  const P = Q.rat(good, all);
  const text = rng.pick([
    `In einer Schale liegen ${N} Pralinen, ${a} davon mit Marzipan. Du nimmst nacheinander ${n} heraus und isst sie. Wie wahrscheinlich sind genau ${k} mit Marzipan dabei?`,
    `Von ${N} Dichtungen in der Schachtel sind ${a} beschädigt. Du greifst ${n} auf einmal heraus. Wie wahrscheinlich sind genau ${k} davon beschädigt?`,
    `Aus einem Team mit ${N} Leuten werden ${n} ausgelost. ${a} von ihnen sprechen Spanisch. Wie wahrscheinlich sind genau ${k} mit Spanisch dabei?`,
  ]);
  return {
    text,
    right: 'hyper',
    wrong: [NO_PUT_BACK, ['count', 'Es wird mehrmals gezogen. Zähl nicht einzelne Stücke, sondern ganze Auswahlen.'], ['never']],
    ask: { find: [{ name: 'G', value: good, wrong: [[C(a, k), `Die übrigen ${n - k} kommen aus den anderen ${N - a}. Auch dafür gibt es Möglichkeiten.`]] }, { name: 'M', value: all, wrong: [[N ** n, 'So wäre es mit Zurücklegen und mit Reihenfolge.', stBug('no-replacement-ignored')], [Array.from({ length: n }, (_, i) => N - i).reduce((x, y) => x * y, 1), 'Die Reihenfolge ist egal. Teile durch die Umordnungen.', stBug('order-confusion')]] }, { name: 'P', value: P }], hints: [`${tx('G')} zählt die passenden Auswahlen, ${tx('M')} alle Auswahlen von ${n} aus ${N}.`, `${tx(`G=\\binom{${a}}{${k}}\\cdot\\binom{${N - a}}{${n - k}}`)} und ${tx(`M=\\binom{${N}}{${n}}`)}.`], solution: `${tx(`G=${C(a, k)}\\cdot ${C(N - a, n - k)}=${good}`)}, ${tx(`M=${all}`)}, also ${tx(`P=${frac(P)}`)}.` },
  };
};

const atLeastOnce = (rng: Rng, d: DifficultyLevel): Case => {
  const n = d <= 1 ? 2 : rng.int(2, 4);
  const p = rng.pick([Q.rat(1, 6), Q.rat(1, 5), Q.rat(1, 4), Q.rat(1, 10), Q.rat(1, 3)]);
  const q = Q.sub(Q.ONE, p);
  const none = Q.powInt(q, n)!;
  const P = Q.sub(Q.ONE, none);
  const text = rng.pick([
    `Ein Sensor fällt an einem Tag mit Wahrscheinlichkeit ${tx(frac(p))} aus, unabhängig von den anderen Tagen. Wie wahrscheinlich fällt er in ${n} Tagen mindestens einmal aus?`,
    `Beim Angeln beißt mit jedem Wurf mit Wahrscheinlichkeit ${tx(frac(p))} ein Fisch. Du wirfst ${n}-mal. Wie wahrscheinlich fängst du mindestens einen?`,
    `Eine Tombola wirbt: Jedes Los gewinnt mit Wahrscheinlichkeit ${tx(frac(p))}. Du kaufst ${n} Lose. Wie wahrscheinlich ist mindestens ein Gewinn dabei?`,
  ]);
  return {
    text,
    right: 'never',
    longer: ['binomial', `Damit klappt es auch, wenn du die Fälle mit 1 bis ${n} Treffern einzeln ausrechnest und addierst.`],
    wrong: [['count', `${n} mal ${frac(p).replace(/\\frac\{(\d+)\}\{(\d+)\}/, '$1/$2')} stimmt nicht: Bei genügend Versuchen käme mehr als 1 heraus.`, 'at-least-direct'], ['hyper', 'Die Wahrscheinlichkeit bleibt jedes Mal gleich, es wird nichts herausgenommen.']],
    ask: { find: [{ name: 'N', value: none, wrong: [[q, `Das gilt für einen Versuch. Es sind ${n}.`]] }, { name: 'P', value: P, wrong: [[Q.mul(p, Q.rat(n)), 'Wahrscheinlichkeiten von Versuchen, die zugleich klappen können, darf man nicht einfach addieren.', stBug('at-least-direct')], [none, 'Das ist „nie“. Gefragt ist das Gegenteil.', stBug('complement-missing')]] }], hints: [`${tx('N')} ist die Wahrscheinlichkeit für „kein einziges Mal“.`, `${tx(`N=\\left(${frac(q)}\\right)^{${n}}`)}, und ${tx('P=1-N')}.`], solution: `${tx(`N=\\left(${frac(q)}\\right)^{${n}}=${frac(none)}`)}, also ${tx(`P=1-${frac(none)}=${frac(P)}`)}.` },
  };
};

const backwards = (rng: Rng): Case | null => {
  const [base, hit, false_] = [rng.pick([10, 20, 40, 50, 100, 200]), rng.pick([80, 90, 95, 60]), rng.pick([5, 10, 20])];
  const [sick, healthy] = [base, 1000 - base];
  const [tp, fp] = [(sick * hit) / 100, (healthy * false_) / 100];
  if (!Number.isInteger(tp) || !Number.isInteger(fp)) return null;
  const P = Q.rat(tp, tp + fp);
  const share = `${dec(base / 10).replace('{,}', ',')} %`;
  const text = rng.pick([
    `Von den Gussteilen haben ${share} einen Riss. Das Prüfgerät erkennt ${hit} % der gerissenen Teile, schlägt aber auch bei ${false_} % der heilen an. Bei einem Teil leuchtet die Lampe. Wie wahrscheinlich hat es wirklich einen Riss?`,
    `Von allen Mails sind ${share} Betrugsversuche. Der Filter markiert ${hit} % davon, dazu auch ${false_} % der harmlosen. Eine Mail ist markiert. Wie wahrscheinlich ist sie wirklich ein Betrugsversuch?`,
    `Eine Allergie haben ${share} der Leute. Ein Test zeigt sie bei ${hit} % der Betroffenen an, aber auch bei ${false_} % der anderen. Dein Test ist positiv. Wie wahrscheinlich hast du die Allergie?`,
  ]);
  return {
    text,
    right: 'bayes',
    wrong: [['path', 'Der Pfad liefert „betroffen und Anzeige“. Gefragt ist aber: betroffen, wenn die Anzeige schon da ist.', 'conditional-as-joint'], ['count', `${hit} % ist die umgekehrte Richtung: Anzeige, wenn betroffen.`, 'condition-swapped'], ['binomial']],
    ask: { find: [{ name: 'R', value: tp, wrong: [[sick, 'So viele sind betroffen. Nicht alle werden angezeigt.']] }, { name: 'F', value: fp, wrong: [[(sick * false_) / 100, 'Falscher Alarm kommt von den anderen, nicht von den Betroffenen.']] }, { name: 'P', value: P, wrong: [[Q.rat(hit, 100), 'Das ist die umgekehrte Richtung.', stBug('condition-swapped')], [Q.rat(tp, 1000), 'Teile nur durch die Fälle mit Anzeige, nicht durch alle 1000.', stBug('conditional-as-joint')]] }], hints: [`Denk dir 1000 Fälle. ${tx('R')}: betroffen mit Anzeige. ${tx('F')}: falscher Alarm.`, `Betroffen sind ${sick}, davon ${hit} %. Nicht betroffen sind ${healthy}, davon ${false_} %.`], solution: `${tx(`R=${tp}`)} und ${tx(`F=${fp}`)}. Von ${tp + fp} Anzeigen sind ${tp} echt: ${tx(`P=${raw(tp, tp + fp)}${Q.rat(tp, tp + fp).den === tp + fp ? '' : `=${frac(P)}`}`)}.${tp < fp ? ' Das ist weniger als die Hälfte, weil es viel mehr Nichtbetroffene gibt.' : ''}` },
  };
};

const PHI: Readonly<Record<string, number>> = { '0.5': 0.6915, '1': 0.8413, '1.5': 0.9332, '2': 0.9772 };
const measured = (rng: Rng, d: DifficultyLevel): Case => {
  const [what, unit, mu, sigma] = rng.pick([['Die Länge eines Bolzens', 'mm', 80, 2], ['Das Gewicht einer Packung Mehl', 'g', 1000, 4], ['Die Fahrzeit zur Arbeit', 'Minuten', 30, 4], ['Der Durchmesser einer Welle', 'µm über Nennmaß', 20, 2], ['Die Körpergröße in der Gruppe', 'cm', 176, 8]] as const);
  const z = rng.pick([0.5, 1, 1.5, 2]);
  const x = mu + z * sigma;
  const phi = PHI[String(z)]!;
  const inside = d >= 5;
  const P = inside ? Math.round((2 * phi - 1) * 10_000) / 10_000 : Math.round((1 - phi) * 10_000) / 10_000;
  const num = (n: number) => dec(n).replace('{,}', ',');
  return {
    text: inside
      ? `${what} schwankt um den Mittelwert ${mu} ${unit} mit Standardabweichung ${sigma} ${unit}, verteilt wie eine Glocke. Wie wahrscheinlich liegt der Wert zwischen ${num(mu - z * sigma)} und ${num(x)} ${unit}?`
      : `${what} schwankt um den Mittelwert ${mu} ${unit} mit Standardabweichung ${sigma} ${unit}, verteilt wie eine Glocke. Wie wahrscheinlich liegt der Wert über ${num(x)} ${unit}?`,
    right: 'normal',
    wrong: [['binomial'], ['count', 'Es gibt keine einzelnen, gleich wahrscheinlichen Ergebnisse zum Zählen.'], ['hyper']],
    ask: { decimal: true, panel: { kind: 'phi' }, find: [{ name: 'z', value: z, wrong: [[-z, 'Wert minus Mittelwert, nicht umgekehrt.', stBug('z-sign')], [z / sigma, 'Geteilt wird nur einmal durch die Standardabweichung.', stBug('z-variance')]] }, { name: 'P', value: P, tolerance: 0.0006, wrong: [[phi, inside ? 'Das ist alles links von der oberen Grenze. Das Stück links unten muss noch weg.' : 'Φ gibt die Fläche links davon an. Gefragt ist rechts.', stBug('complement-missing')]] }], hints: [`Wie viele Standardabweichungen liegt ${inside ? 'die obere Grenze' : 'die Grenze'} über dem Mittelwert?`, `${tx(`z=\\frac{${dec(x)}-${mu}}{${sigma}}`)}. In der Tafel steht ${tx(`\\Phi(${dec(z)})=${dec(phi)}`)}.`], solution: inside ? `${tx(`z=${dec(z)}`)}, also ${tx(`P=2\\cdot ${dec(phi)}-1=${dec(P)}`)}.` : `${tx(`z=${dec(z)}`)}, also ${tx(`P=1-${dec(phi)}=${dec(P)}`)}.` },
  };
};

const oneWay = (rng: Rng): Case => {
  const [a, b] = [rng.pick([Q.rat(9, 10), Q.rat(4, 5), Q.rat(3, 4), Q.rat(2, 3)]), rng.pick([Q.rat(1, 2), Q.rat(3, 5), Q.rat(5, 6), Q.rat(7, 10)])];
  const P = Q.mul(a, b);
  const text = rng.pick([
    `Dein Bus ist mit Wahrscheinlichkeit ${tx(frac(a))} pünktlich. Ist er pünktlich, erreichst du den Anschluss mit Wahrscheinlichkeit ${tx(frac(b))}. Wie wahrscheinlich ist der Bus pünktlich, und du erreichst den Anschluss?`,
    `Ein Teil besteht die erste Prüfung mit Wahrscheinlichkeit ${tx(frac(a))}. Wer besteht, schafft auch die zweite mit Wahrscheinlichkeit ${tx(frac(b))}. Wie wahrscheinlich besteht ein Teil beide?`,
  ]);
  return {
    text,
    right: 'path',
    wrong: [['bayes'], ['binomial', 'Die beiden Schritte haben verschiedene Wahrscheinlichkeiten. Bernoulli braucht immer dieselbe.'], ['never']],
    ask: { find: [{ name: 'P', value: P, wrong: [[Q.add(a, b), 'Entlang eines Pfads wird malgenommen. Addiert käme mehr als 1 heraus.', stBug('path-add')], [Q.rat(a.num * b.den + b.num * a.den, 2 * a.den * b.den), 'Der Durchschnitt hilft nicht. Beides muss klappen.']] }], hints: ['Beides muss nacheinander klappen.', `Entlang des Pfads: ${tx(`${frac(a)}\\cdot ${frac(b)}`)}.`], solution: `${tx(`P=${frac(a)}\\cdot ${frac(b)}=${frac(P)}`)}.` },
  };
};

const CASES: Readonly<Record<DifficultyLevel, readonly ((rng: Rng, d: DifficultyLevel) => Case | null)[]>> = {
  1: [count, oneWay, atLeastOnce],
  2: [exactly, draw, atLeastOnce],
  3: [exactly, draw, backwards],
  4: [measured, backwards, draw],
  5: [measured, exactlyAtLeastTwo, atLeastOneOfFew],
};

/** Mindestens zwei Treffer: Das Gegenteil sind null oder genau ein Treffer. */
function exactlyAtLeastTwo(rng: Rng): Case {
  const [n, p] = [rng.int(3, 4), rng.pick([Q.rat(1, 2), Q.rat(1, 3), Q.rat(1, 4), Q.rat(1, 5), Q.rat(1, 10)])];
  const q = Q.sub(Q.ONE, p);
  const [none, one] = [Q.powInt(q, n)!, Q.mul(Q.rat(n), Q.mul(p, Q.powInt(q, n - 1)!))];
  const P = Q.sub(Q.ONE, Q.add(none, one));
  const text = rng.pick([
    `Eine Anlage hat ${n} gleiche Pumpen. Jede fällt in der Woche mit Wahrscheinlichkeit ${tx(frac(p))} aus, unabhängig von den anderen. Die Anlage steht, wenn mindestens zwei ausfallen. Wie wahrscheinlich ist das?`,
    `Du triffst einen Freiwurf mit Wahrscheinlichkeit ${tx(frac(p))}. Du wirfst ${n}-mal und brauchst mindestens zwei Treffer. Wie wahrscheinlich klappt das?`,
  ]);
  return {
    text,
    right: 'binomial',
    wrong: [['never', '„Nie“ allein genügt nicht. Auch genau ein Treffer ist noch zu wenig.', 'complement-off-by-one'], ['path', 'Es gibt mehrere Abläufe mit mindestens zwei Treffern.', 'binom-coefficient-missing'], ['hyper', 'Die Wahrscheinlichkeit bleibt bei jedem Versuch gleich.']],
    ask: { find: [{ name: 'N', value: none, wrong: [[Q.powInt(p, n)!, 'Das sind lauter Treffer. Gesucht ist kein einziger.']] }, { name: 'E', value: one, wrong: [[Q.div(one, Q.rat(n))!, `Das ist nur ein Ablauf. Der Treffer kann an ${n} Stellen stehen.`, stBug('binom-coefficient-missing')]] }, { name: 'P', value: P, wrong: [[Q.sub(Q.ONE, none), 'Das wäre mindestens einer. Genau einer reicht hier nicht.', stBug('complement-off-by-one')]] }], hints: [`${tx('N')}: kein Treffer. ${tx('E')}: genau einer. Der Rest ist gesucht.`, `${tx(`N=\\left(${frac(q)}\\right)^{${n}}`)} und ${tx(`E=${n}\\cdot ${frac(p)}\\cdot\\left(${frac(q)}\\right)^{${n - 1}}`)}.`], solution: `${tx(`N=${frac(none)}`)}, ${tx(`E=${frac(one)}`)}, also ${tx(`P=1-${frac(none)}-${frac(one)}=${frac(P)}`)}.` },
  };
}

/** Mindestens einer, aber ohne Zurücklegen: Gegenereignis und Auswahlen zugleich. */
function atLeastOneOfFew(rng: Rng): Case | null {
  const [N, a, n] = [rng.int(6, 10), rng.int(2, 4), rng.int(2, 3)];
  if (N - a < n) return null;
  const [none, all] = [C(N - a, n), C(N, n)];
  const P = Q.sub(Q.ONE, Q.rat(none, all));
  const text = rng.pick([
    `Von ${N} Bauteilen in der Kiste sind ${a} fehlerhaft. Du nimmst ${n} heraus und legst nichts zurück. Wie wahrscheinlich ist mindestens ein fehlerhaftes dabei?`,
    `In der Schublade liegen ${N} Batterien, ${a} davon sind leer. Du greifst ${n} heraus. Wie wahrscheinlich ist mindestens eine leere dabei?`,
  ]);
  return {
    text,
    right: 'hyper',
    wrong: [NO_PUT_BACK, ['count', 'Es wird mehrmals gezogen. Zähl Auswahlen, nicht einzelne Stücke.'], ['path', 'Es gibt mehrere Abläufe. Leichter geht es über „keins“.', 'at-least-direct']],
    ask: { find: [{ name: 'K', value: none, wrong: [[(N - a) ** n, 'So wäre es mit Zurücklegen.', stBug('no-replacement-ignored')]] }, { name: 'M', value: all, wrong: [[N ** n, 'So wäre es mit Zurücklegen und Reihenfolge.', stBug('no-replacement-ignored')]] }, { name: 'P', value: P, wrong: [[Q.rat(none, all), 'Das ist „keins“. Gefragt ist das Gegenteil.', stBug('complement-missing')]] }], hints: [`Rechne über „keins“: ${tx('K')} zählt die Auswahlen ohne Treffer, ${tx('M')} alle.`, `${tx(`K=\\binom{${N - a}}{${n}}`)}, ${tx(`M=\\binom{${N}}{${n}}`)}, und ${tx('P=1-\\frac{K}{M}')}.`], solution: `${tx(`K=${none}`)} und ${tx(`M=${all}`)}, also ${tx(`P=1-${raw(none, all)}=${frac(P)}`)}.` },
  };
}

const build = (rng: Rng, c: Case): TaskCore => {
  const right = M[c.right];
  const options: ChoiceOption[] = [
    { text: right.name, correct: true, feedback: `Genau. ${right.sign}` },
    ...(c.longer ? [{ text: M[c.longer[0]].name, correct: false, longer: true, feedback: `${c.longer[1]} Kürzer: ${right.name}.` }] : []),
    ...c.wrong.map(([k, text, bug]): ChoiceOption => ({ text: M[k].name, correct: false, feedback: text ?? M[k].needs, ...(bug ? { bug: stBug(bug) } : {}) })),
  ];
  return {
    ...askCore({ ...c.ask, instruction: c.text }),
    guide: { labels: ['Modell', 'Rechnen'], before: { question: 'Welches Modell passt?', options: rng.shuffle(options), explanation: 'Drei Fragen helfen: Wird gezählt oder gemessen? Kommt etwas zurück? Ist das Ergebnis schon bekannt?' } },
  };
};

export const CHOOSE_MODEL: readonly Spec[] = [
  {
    id: stGen('choose-model'),
    title: 'Erst das Modell, dann rechnen',
    skills: [CHOOSE.model],
    modes: ['scratchpad'],
    difficulties: [1, 2, 3, 4, 5],
    provokes: [stBug('no-replacement-ignored'), stBug('condition-swapped'), stBug('at-least-direct')],
    strategy: [],
    makeCore: (rng, d) =>
      again((r) => {
        const c = r.pick(CASES[d])(r, d);
        return c && build(r, c);
      })(rng),
  },
];
