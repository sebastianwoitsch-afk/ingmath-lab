/**
 * Rechenhilfe zum Jahrmarkt. Der Weg kommt ohne Brüche aus: Spiel so oft, wie es gleich wahrscheinliche Ergebnisse gibt,
 * setz jedes Mal eine Münze und vergleich, was du zahlst, mit dem, was zurückkommt.
 */
import type { Booth } from './fair';
import type { SchemeStep } from './scheme-kit';
import { show } from './scheme-kit';

/** Wie man alle Ergebnisse zählt, dazu die passende Themenkarte mit Abschnitt. */
const ALL: Readonly<Record<string, { readonly ask: string; readonly tip: string; readonly card: readonly [id: string, section: string, label: string] }>> = {
  wheel8: { ask: 'Wie viele Felder hat das Rad?', tip: 'Es steht oben: 8 gleich große Felder.', card: ['st/laplace', 'laplace', 'Günstige durch alle Fälle'] },
  wheel10: { ask: 'Wie viele Felder hat das Rad?', tip: 'Es steht oben: 10 gleich große Felder.', card: ['st/laplace', 'laplace', 'Günstige durch alle Fälle'] },
  die: { ask: 'Wie viele verschiedene Würfe gibt es mit einem Würfel?', tip: 'Die Zahlen 1 bis 6, also 6.', card: ['st/laplace', 'laplace', 'Günstige durch alle Fälle'] },
  dice: { ask: 'Wie viele verschiedene Würfe gibt es mit zwei Würfeln?', tip: 'Stell dir einen roten und einen blauen vor: Zu jeder der 6 roten Zahlen gibt es 6 blaue, also 6 · 6 = 36.', card: ['st/combinatorics', 'product', 'Möglichkeiten malnehmen'] },
  coins: { ask: 'Wie viele verschiedene Würfe gibt es mit drei Münzen?', tip: 'Jede Münze hat 2 Seiten: 2 · 2 · 2 = 8.', card: ['st/tree', 'rules', 'Baum und Pfadregeln'] },
  urn: { ask: 'Auf wie viele Arten kannst du zwei Kugeln nacheinander ziehen?', tip: 'Für die erste gibt es 5 Kugeln, für die zweite nur noch 4: 5 · 4 = 20.', card: ['st/tree', 'replacement', 'Ohne Zurücklegen'] },
  cards: { ask: 'Wie viele Karten sind im Stapel?', tip: 'Es steht oben: 32 Skatkarten.', card: ['st/laplace', 'laplace', 'Günstige durch alle Fälle'] },
};
/** So zählt man die Treffer. Räder sagen es schon im Namen. */
const HITS: Readonly<Record<string, string>> = {
  'eine Sechs': 'Nur die 6, also 1.',
  'eine Fünf oder Sechs': 'Die 5 und die 6, also 2.',
  'höchstens eine Vier': 'Höchstens heißt: 1, 2, 3 oder 4. Das sind 4.',
  'eine Primzahl (2, 3 oder 5)': '2, 3 und 5, also 3.',
  'Augensumme 7': '1+6, 2+5, 3+4, 4+3, 5+2 und 6+1. Das sind 6. Die Reihenfolge zählt mit, denn es sind zwei verschiedene Würfel.',
  'einen Pasch': 'Beide gleich: 1+1, 2+2, 3+3, 4+4, 5+5 und 6+6. Das sind 6.',
  'Augensumme 2 oder 12': 'Nur 1+1 und 6+6, also 2.',
  'mindestens eine Sechs': 'Rückwärts geht es leichter: Ohne Sechs gibt es 5 · 5 = 25 Würfe. Von 36 bleiben 36 − 25 = 11.',
  'mindestens Augensumme 10': 'Summe 10: 4+6, 5+5, 6+4. Summe 11: 5+6, 6+5. Summe 12: 6+6. Zusammen 6.',
  'dreimal Kopf': 'Nur Kopf, Kopf, Kopf, also 1.',
  'genau zweimal Kopf': 'Eine der drei Münzen zeigt Zahl. Dafür gibt es 3 Möglichkeiten.',
  'drei gleiche Seiten': 'Dreimal Kopf oder dreimal Zahl, also 2.',
  'beide rot': 'Zuerst eine von 2 roten, dann die eine, die übrig ist: 2 · 1 = 2.',
  'keine rote': '3 Kugeln sind nicht rot. Erst eine von 3, dann eine von 2: 3 · 2 = 6.',
  'ein Ass': 'In jeder der vier Farben eins, also 4.',
  'ein Herz': '32 Karten, vier gleich große Farben: 32 : 4 = 8.',
  'ein Bild (Bube, Dame, König)': '3 Bilder in jeder der vier Farben: 3 · 4 = 12.',
};
const FIELD: Readonly<Record<string, number>> = { ein: 1, zwei: 2, drei: 3, vier: 4 };
export const hitTip = (on: string): string => {
  const n = FIELD[on.split(' ')[0]!];
  return HITS[on] ?? `Es steht schon da: ${on}, also ${n}.`;
};
export const fairCard = (b: Booth): readonly [id: string, section: string, label: string] => ALL[b.kind]!.card;

const paid = (b: Booth): number => b.wins[0]!.den;
export const fairBack = (b: Booth): number => b.wins.reduce((s, w) => s + w.num * w.factor, 0);
/** Die Rechnung Schritt für Schritt; das Urteil fällt der Spieler selbst. */
export function fairSteps(b: Booth): readonly SchemeStep[] {
  const den = paid(b);
  return [
    { ask: ALL[b.kind]!.ask, want: den, tip: ALL[b.kind]!.tip },
    ...b.wins.flatMap((w): SchemeStep[] => [
      { ask: `Wie viele von den ${den} sind Treffer: ${w.on}?`, want: w.num, tip: hitTip(w.on) },
      { ask: `Jeder dieser Treffer bringt ${show(w.factor)} Münzen. Wie viele sind das zusammen?`, want: w.num * w.factor, tip: `${w.num} · ${show(w.factor)} = ${show(w.num * w.factor)}` },
    ]),
    ...(b.wins.length > 1 ? [{ ask: 'Wie viele Münzen kommen insgesamt zurück?', want: fairBack(b), tip: `${b.wins.map((w) => show(w.num * w.factor)).join(' + ')} = ${show(fairBack(b))}` }] : []),
  ];
}
/** Was die Zahlen bedeuten, ohne das Urteil zu nennen. */
export const fairSummary = (b: Booth): string => `In ${paid(b)} Runden kommt im Schnitt jedes Ergebnis einmal. Du zahlst dafür ${paid(b)} Münzen und bekommst ${show(fairBack(b))} zurück.`;
