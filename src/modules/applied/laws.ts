/** Karten V1–V8: Vorgehen bei Sachaufgaben und Wahl des Verfahrens. */
import { moduleIdOf } from './module-of';
import type { BugPatternId, LawId, SkillId } from '@core/ids';
import { lawId } from '@core/ids';
import type { Law } from '@core/knowledge/types';
import { asLatex, type DomainSpec, type NumberSet } from '@core/math/types';
import { eqBug } from '../equations/ids';
import { frBug } from '../fractions-terms/ids';
import { prBug } from '../powers-roots/ids';
import { stBug } from '../stochastics/ids';
import { B, CHOOSE, WORD } from './ids';

const tex = String.raw;
interface Card { readonly module: 'fr' | 'eq' | 'pr' | 'st'; readonly slug: string; readonly code: string; readonly title: string; readonly statement: string; readonly identity?: Readonly<Record<string, NumberSet>>; readonly when: string; readonly idea: string; readonly steps: readonly (readonly [string, string])[]; readonly howTo: readonly string[]; readonly line: string; readonly bugs: readonly BugPatternId[]; readonly skills: readonly SkillId[] }

const card = (c: Card): Law => {
  const domain: DomainSpec = { variables: Object.entries(c.identity ?? {}).map(([name, set]) => ({ name, set, role: 'parameter' as const })) };
  return {
    id: appliedLaw(c.module, c.slug),
    moduleId: moduleIdOf(c.module),
    tags: ['formelsammlung'],
    kind: c.identity ? 'law' : 'definition',
    code: c.code,
    title: c.title,
    statement: asLatex(c.statement),
    check: c.identity ? 'identity' : 'none',
    conditions: domain,
    conditionsText: c.when,
    derivedFrom: [],
    derivation: { idea: c.idea, kind: 'argument', steps: c.steps.map(([latex, because]) => ({ latex: asLatex(latex), because })) },
    howTo: c.howTo,
    mnemonics: [{ text: c.line, type: 'satz' }],
    pitfalls: c.bugs,
    rules: [],
    skills: c.skills,
  };
};

export const appliedLaw = (module: Card['module'], slug: string): LawId => lawId(moduleIdOf(module), slug);

const CARDS: readonly Card[] = [
  { module: 'eq', slug: 'word-steps', code: 'V1', title: 'Sachaufgabe in vier Schritten', statement: tex`\text{Gesucht}\to\text{Ansatz}\to\text{Rechnen}\to\text{Antwort}`, when: 'für jede Aufgabe mit Text', idea: 'Der schwere Teil ist das Übersetzen, nicht das Rechnen. Deshalb bekommt jeder Schritt seinen eigenen Platz. Beispiel: Ein Rahmen ist 10 cm länger als breit und braucht 100 cm Leiste.', steps: [[tex`2x+2(x+10)=100`, 'Gesucht: x ist die Breite in cm. Ansatz: zweimal Breite, zweimal Länge'], [tex`4x+20=100`, 'rechnen'], [tex`x=20`, 'Antwort: 20 cm breit und 30 cm lang, zusammen 100 cm']], howTo: ['Schreib auf, wofür x steht, mit Einheit.', 'Übersetz den Text Satz für Satz in eine Gleichung.', 'Rechne die Gleichung aus.', 'Lies die Frage noch einmal. Beantworte genau sie, und prüf, ob das Ergebnis möglich ist.'], line: 'Erst benennen, dann übersetzen, dann rechnen, dann prüfen.', bugs: [B.flipped, B.countsAsValues, B.edgeOnce, B.impossible], skills: [WORD.linear, WORD.system, WORD.quadratic] },
  { module: 'fr', slug: 'share-of-whole', code: 'V2', title: 'Anteil und Ganzes', statement: tex`\text{Anteil}\cdot\text{Ganzes}=\text{Teil}`, when: 'x ist das Ganze, auf das sich der Anteil bezieht', idea: 'Das kleine Wort „von“ heißt mal. Steht ein Rest im Text, nimm den Anteil, der übrig ist.', steps: [[tex`\frac{3}{4}\cdot x=60`, 'ein Viertel ist weg, 60 sind noch da'], [tex`3x=240`, 'mal 4'], [tex`x=80`, 'das Ganze ist größer als der Rest, das passt']], howTo: ['Frag bei jedem Anteil: wovon?', 'Entscheide: Ist die Zahl im Text der Teil oder der Rest?', 'Schreib Anteil mal x gleich Zahl.'], line: '„Von“ heißt mal, und dahinter steht das Ganze.', bugs: [B.wrongWhole, B.restOrPart], skills: [WORD.fractions] },
  { module: 'pr', slug: 'constant-factor', code: 'V3', title: 'Wachstum mit festem Faktor', statement: tex`B(x)=a\cdot q^x`, when: 'a ist der Startwert, q der Faktor je Schritt', idea: 'Jeder Schritt nimmt mal q. Nach x Schritten steht q also x-mal da, und das ist eine Potenz.', steps: [[tex`100\cdot 2^x=800`, 'Start 100, jeden Schritt mal 2. Wann sind es 800?'], [tex`2^x=8`, 'durch 100'], [tex`x=3`, 'denn 2 · 2 · 2 = 8']], howTo: ['Startwert und Faktor aus dem Text holen.', 'Bei Abnahme zählt, was übrig bleibt: minus 20 % ist der Faktor 0,8.', 'Prüfen, ob x Schritte zählt oder Stunden.'], line: 'Gleicher Zuwachs: plus. Gleicher Faktor: hoch.', bugs: [B.growthAdded], skills: [WORD.growth] },
  { module: 'eq', slug: 'choose-quadratic', code: 'V4', title: 'Der kürzeste Weg bei quadratischen Gleichungen', statement: tex`a\cdot b=0\iff a=0\ \lor\ b=0`, when: 'die pq-Formel geht immer, ist aber selten am schnellsten', idea: 'Geh die Fragen unten der Reihe nach durch und nimm den ersten Weg, der passt. Ein Beispiel:', steps: [[tex`x^2=7x`, 'kein Produkt gleich null, kein einzelnes Quadrat, aber jedes Glied hat ein x'], [tex`x^2-7x=0`, 'auf null bringen'], [tex`x\cdot(x-7)=0`, 'ausklammern'], [tex`x=0\lor x=7`, 'ein Produkt gleich null: ablesen']], howTo: ['Steht ein Produkt gleich null da? Ablesen.', 'Steckt x nur in einem Quadrat? Wurzel ziehen, plus und minus.', 'Hat jedes Glied ein x? Ausklammern.', 'Nur x⁴, x² und eine Zahl? z für x² einsetzen.', 'Passen zwei ganze Zahlen? Vieta. Sonst die Formel.'], line: 'Erst hinsehen, die Formel kommt zuletzt.', bugs: [eqBug('divide-by-variable'), eqBug('zero-product-nonzero'), eqBug('sqrt-one-root')], skills: [CHOOSE.quadratic] },
  { module: 'eq', slug: 'where-is-x', code: 'V5', title: 'Wo steht das x?', statement: tex`x^3=8\ \text{(Wurzel)}\qquad 2^x=8\ \text{(Logarithmus)}`, when: 'entscheidet bei jeder Gleichung über den ersten Schritt', idea: 'Zu jedem Platz gehört ein Werkzeug, das x von dort herausholt. Ein Beispiel:', steps: [[tex`5\cdot 2^x=40`, 'x steht oben in der Hochzahl'], [tex`2^x=8`, 'die Potenz allein stellen'], [tex`x=3`, '8 ist eine glatte Potenz von 2, also Hochzahlen vergleichen']], howTo: ['Such das x und stell den Teil mit x allein.', 'x unter der Wurzel: quadrieren, dann Probe.', 'x im Nenner: erst verbotene Zahlen notieren, dann mal Nenner.', 'x zwischen Strichen: zwei Fälle.', 'x unten in der Potenz: Wurzel. x oben: gleiche Basis oder Logarithmus.'], line: 'x unten: Wurzel. x oben: Logarithmus.', bugs: [B.rootOrLog, eqBug('abs-one-case')], skills: [CHOOSE.equation] },
  { module: 'fr', slug: 'factor-order', code: 'V6', title: 'Reihenfolge beim Faktorisieren', statement: tex`k\cdot a^2-k\cdot b^2=k\cdot(a+b)(a-b)`, identity: { k: 'R', a: 'R', b: 'R' }, when: 'erst ausklammern, dann Muster suchen', idea: 'Solange ein gemeinsamer Faktor im Weg steht, siehst du das Muster nicht.', steps: [[tex`3x^2-12`, 'gemeinsamer Faktor 3'], [tex`3\left(x^2-4\right)`, 'jetzt sieht man Quadrat minus Quadrat'], [tex`3(x+2)(x-2)`, 'dritte binomische Formel']], howTo: ['Gemeinsamen Faktor suchen und ausklammern.', 'Zwei Glieder: Quadrat minus Quadrat?', 'Drei Glieder: Ist die Mitte das doppelte Produkt? Dann ein Quadrat, sonst zwei Zahlen suchen.', 'In jede Klammer noch einmal hineinsehen.'], line: 'Ausklammern zuerst.', bugs: [frBug('vieta-sign')], skills: [CHOOSE.factor] },
  { module: 'pr', slug: 'which-power-law', code: 'V7', title: 'Welches Gesetz gilt?', statement: tex`a^m\cdot a^n=a^{m+n}\qquad a^n\cdot b^n=(a\cdot b)^n`, when: 'bei Plus und Minus gibt es kein Gesetz', idea: 'Vergleich zuerst, was gleich ist: die Basis, die Hochzahl oder nichts davon.', steps: [[tex`x^3\cdot x^4=x^7`, 'gleiche Basis: Hochzahlen addieren'], [tex`25^3\cdot 4^3=100^3`, 'gleiche Hochzahl: Basen malnehmen'], [tex`\left(x^3\right)^4=x^{12}`, 'Potenz einer Potenz: Hochzahlen malnehmen']], howTo: ['Steht Mal oder Geteilt dazwischen? Bei Plus ist Schluss.', 'Gleiche Basis: Hochzahlen addieren oder abziehen.', 'Gleiche Hochzahl: Basen malnehmen oder teilen.', 'Logarithmen: Plus wird mal, Minus wird geteilt.'], line: 'Was ist gleich? Das bleibt stehen.', bugs: [prBug('add-exponents-on-sum'), prBug('log-sum-of-arguments')], skills: [CHOOSE.power] },
  { module: 'st', slug: 'which-model', code: 'V8', title: 'Welches Modell passt?', statement: tex`P(\text{mindestens einmal})=1-P(\text{nie})`, when: 'vor jeder Rechnung mit Wahrscheinlichkeiten', idea: 'Drei Fragen trennen die Modelle: Wird gezählt oder gemessen? Kommt etwas zurück? Ist das Ergebnis schon bekannt? Ein Beispiel, bei dem der Umweg über das Gegenteil hilft:', steps: [[tex`1-\left(\frac{5}{6}\right)^3`, 'mindestens eine Sechs in drei Würfen: 1 minus keine'], [tex`1-\frac{125}{216}`, 'drei Würfe ohne Sechs'], [tex`\frac{91}{216}`, 'das sind etwa 42 %']], howTo: ['Gemessen, mit Mittelwert und Streuung: Normalverteilung.', 'Ergebnis bekannt, Ursache gesucht: Vierfeldertafel, rückwärts.', 'Nichts kommt zurück: Auswahlen zählen.', 'Immer dieselbe Wahrscheinlichkeit: Bernoulli-Formel.', '„Mindestens einmal“: das Gegenteil ansehen.'], line: 'Erst das Modell, dann die Formel.', bugs: [stBug('no-replacement-ignored'), stBug('condition-swapped'), stBug('at-least-direct')], skills: [CHOOSE.model] },
];

export const APPLIED_LAWS: readonly Law[] = CARDS.map(card);
