/** Zehn Skills zum Anwenden. Sie liegen in bestehenden Bereichen und setzen deren Handwerk voraus. */
import type { SkillNode } from '@core/learning/types';
import { bugPatternId, type BugPatternId, type SkillId } from '@core/ids';
import { grSkill } from '../basics-arithmetic/ids';
import { eqBug, eqSkill } from '../equations/ids';
import { frSkill } from '../fractions-terms/ids';
import { prBug, prSkill } from '../powers-roots/ids';
import { stBug, stSkill } from '../stochastics/ids';
import { B, CHOOSE, WORD } from './ids';
import { moduleIdOf } from './module-of';

const node = (m: Parameters<typeof moduleIdOf>[0], id: SkillId, title: string, canDo: string, prerequisites: readonly SkillId[], typicalBugs: readonly BugPatternId[]): SkillNode => ({ moduleId: moduleIdOf(m), tier: 1, id, title, canDo, prerequisites, typicalBugs });

export const APPLIED_SKILLS: readonly SkillNode[] = [
  node('fr', WORD.fractions, 'Sachaufgaben: Brüche und Prozent', 'aus „drei Viertel voll, 30 Liter drin“ eine Gleichung machen und das Ergebnis prüfen', [grSkill('percent'), frSkill('fraction-multiply'), eqSkill('fractions')], [B.wrongWhole, B.restOrPart, B.impossible]),
  node('eq', WORD.linear, 'Sachaufgaben: lineare Gleichungen', 'Texte wie „5 € mehr als“ oder „nach 3 Stunden eingeholt“ in eine Gleichung übersetzen', [eqSkill('linear')], [B.flipped, B.edgeOnce, B.impossible]),
  node('eq', WORD.system, 'Sachaufgaben: Gleichungssysteme', 'zwei Unbekannte benennen und zu jeder Aussage eine Gleichung schreiben', [eqSkill('system'), WORD.linear], [B.countsAsValues, B.flipped]),
  node('eq', WORD.quadratic, 'Sachaufgaben: quadratische Gleichungen', 'Flächen, Würfe und Fahrzeiten berechnen und die unmögliche Lösung aussortieren', [eqSkill('pq'), WORD.linear], [B.impossible, B.edgeOnce]),
  node('pr', WORD.growth, 'Sachaufgaben: Potenzen und Wachstum', 'Verdopplung, Halbwertszeit und Volumen als Potenz schreiben und lösen', [eqSkill('exp-equations'), prSkill('root-definition')], [B.growthAdded, B.rootOrLog]),
  node('eq', CHOOSE.quadratic, 'Welcher Weg? Quadratische Gleichungen', 'vor dem Rechnen sehen, ob ablesen, Wurzel, Ausklammern, Vieta oder Formel am schnellsten ist', [eqSkill('pq'), eqSkill('substitution')], [eqBug('divide-by-variable'), eqBug('zero-product-nonzero')]),
  node('eq', CHOOSE.equation, 'Welcher Weg? Gleichungen aller Art', 'an der Stelle, an der x steht, das passende Verfahren erkennen', [eqSkill('rational'), eqSkill('radical'), eqSkill('absolute'), eqSkill('exp-equations')], [B.rootOrLog, eqBug('abs-one-case')]),
  node('fr', CHOOSE.factor, 'Welcher Weg? Faktorisieren', 'ausklammern, binomische Formel und Zahlensuche auseinanderhalten', [frSkill('factor-common'), frSkill('factor-binomial'), frSkill('factor-vieta')], [bugPatternId('core', 'binomial-missing-cross-term')]),
  node('pr', CHOOSE.power, 'Welcher Weg? Potenzen, Wurzeln, Logarithmen', 'erkennen, was gleich ist, und dann das richtige Gesetz nehmen', [prSkill('root-laws'), prSkill('same-exponent'), prSkill('log-laws')], [prBug('add-exponents-on-sum'), prBug('log-sum-of-arguments')]),
  node('st', CHOOSE.model, 'Welches Modell? Wahrscheinlichkeiten', 'Bernoulli, Ziehen ohne Zurücklegen, Rückwärtsschluss und Normalverteilung am Text erkennen', [stSkill('bernoulli'), stSkill('hypergeometric'), stSkill('bayes'), stSkill('normal-phi')], [stBug('no-replacement-ignored'), stBug('condition-swapped')]),
];

export const APPLIED_USES: Readonly<Record<string, string>> = {
  [WORD.fractions]: 'Ausschuss, Wirkungsgrad, Rabatt und Mehrwertsteuer: Im Betrieb steht nie eine fertige Gleichung.',
  [WORD.linear]: 'Kostenvergleich zweier Verfahren, Hebel und Mischungen in eine Gleichung übersetzen.',
  [WORD.system]: 'Lagerkräfte, Mischungsverhältnisse und Stückzahlen mit zwei Bedingungen bestimmen.',
  [WORD.quadratic]: 'Zuschnitte, Bremswege und Wurfbahnen auslegen und unmögliche Lösungen erkennen.',
  [WORD.growth]: 'Abkühlkurven, Lebensdauer und Maßstäbe: Volumen und Gewicht wachsen mit der dritten Potenz.',
  [CHOOSE.quadratic]: 'In der Klausur zählt Zeit: Der passende Weg spart oft die halbe Rechnung.',
  [CHOOSE.equation]: 'Technische Formeln mischen Brüche, Wurzeln und Hochzahlen. Der erste Schritt entscheidet.',
  [CHOOSE.factor]: 'Nullstellen und Polstellen von Übertragungsfunktionen siehst du erst in der Produktform.',
  [CHOOSE.power]: 'Einheiten, Skalierungen und Pegel vereinfachen, ohne ein Gesetz zu verwechseln.',
  [CHOOSE.model]: 'Qualitätsprüfung: Losgröße, Stichprobe und Messwert brauchen verschiedene Modelle.',
};
