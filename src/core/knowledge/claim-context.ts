/**
 * Situation zu einer Aussage in „Wahr oder falsch?“. Manche Aussagen sind nur in einer bestimmten Lage wahr oder falsch
 * (3 → 8, 4 → 10,67 stimmt beim Kabelpreis, aber nicht bei Maschinen und Stunden). Dann muss die Lage dabeistehen.
 * Regel (geprüft in review-p33): Hat ein Fehler einer Karte eine Situation, hat auch die Karte selbst eine, sonst verriete sie die Antwort.
 */
import type { BugPattern } from '../cas/types';
import type { Law } from './types';

const BINOMIAL = 'X zählt die Treffer bei n unabhängigen Versuchen mit der Trefferwahrscheinlichkeit p.';
const APPROX = 'X ist binomialverteilt und wird mit der Normalverteilung genähert, Stetigkeitskorrektur eingeschlossen.';
const NORMAL = 'X ist normalverteilt mit dem Erwartungswert μ und der Standardabweichung σ.';
const VALUES = 'X nimmt die Werte x₁ bis xₙ mit den Wahrscheinlichkeiten p₁ bis pₙ an.';
const ANY_SIGN = 'a darf jede reelle Zahl sein, auch eine negative.';
const DOUBLING = 'Ein Bestand wächst nach \\(f(t)=a\\cdot e^{kt}\\). T ist die Zeit, in der er sich verdoppelt.';

const BUG: Readonly<Record<string, string>> = {
  'gr/inverse-proportion': '3 gleiche Maschinen brauchen zusammen 8 Stunden für einen Auftrag. Wie viele Stunden brauchen 4 davon?',
  'gr/percent-add': 'Ein Preis steigt zuerst um 20 % und sinkt danach um 20 %. Was bleibt insgesamt als Änderung?',
  'pr/growth-added': 'Ein Bestand von 100 verdoppelt sich in jedem Schritt. So viel ist es nach x Schritten:',
  'pr/missing-absolute': ANY_SIGN,
  'eq/horner-missing-zero': 'Für das Horner-Schema schreibst du die Vorzahlen des Polynoms in die erste Zeile.',
  'eq/edge-once': 'Von einem 60 cm breiten Blech wird links und rechts je ein x cm breiter Streifen abgeschnitten. Diese Breite bleibt übrig:',
  'st/addition-no-intersection': 'A und B sind zwei beliebige Ereignisse.',
  'st/path-add': 'A und B sind zwei Ereignisse nacheinander, wie im Baumdiagramm.',
  'st/no-replacement-ignored': 'In einer Urne liegen 3 rote und 2 blaue Kugeln. Du ziehst zweimal, ohne zurückzulegen.',
  'st/sigma-vs-variance': BINOMIAL,
  'st/binom-coefficient-missing': BINOMIAL,
  'st/complement-off-by-one': BINOMIAL,
  'st/expectation-unweighted': VALUES,
  'st/z-sign': NORMAL,
  'st/z-variance': NORMAL,
  'st/phi-negative': NORMAL,
  'st/phi-interval-add': NORMAL,
  'st/continuity-missing': APPROX,
  'st/point-zero': APPROX,
  'st/alpha-point': 'Rechtsseitiger Test mit dem Signifikanzniveau α. So findest du die Grenze k des Ablehnungsbereichs:',
  'st/inequality-direction': 'Du willst mit mindestens 95 % Wahrscheinlichkeit wenigstens einen Treffer. n ist die Zahl der Versuche.',
  'ns/ones-complement': 'Die Zahl wird im Zweierkomplement mit 8 Bit gespeichert.',
  'fn/slope-inverted': 'm ist die Steigung der Geraden durch zwei Punkte.',
  'fn/vertex-sign': 'S ist der Scheitel der Parabel.',
  'fn/inverse-not-swapped': 'Gesucht ist die Umkehrfunktion von \\(f(x)=2x+4\\).',
  'fn/inverse-reciprocal': '\\(f^{-1}\\) ist die Umkehrfunktion von f.',
  'fn/factor-k-confused': 'Ein Bestand von 100 wächst in jedem Schritt um 10 %.',
  'fn/half-life-inverted': DOUBLING,
  'fn/delta-epsilon-swapped': 'Du zeigst, dass \\(f(x)=3x\\) stetig ist, und suchst zu ε ein passendes δ.',
  'fn/composition-order': 'f und g sind zwei beliebige Funktionen.',
  'sq/ratio-as-difference': 'Eine Folge beginnt mit 3, 6, 12. So geht es nach derselben Regel weiter:',
};

const LAW: Readonly<Record<string, string>> = {
  'gr/percent-formula': 'G ist das Ganze, W der Teil davon und p die Prozentzahl.',
  'gr/proportion': 'Kabel wird nach Metern verkauft: doppelte Länge x, doppelter Preis y.',
  'pr/constant-factor': 'Ein Bestand a wird in jedem Schritt mit demselben Faktor q malgenommen. So viel ist es nach x Schritten:',
  'pr/def-root': 'a ist nicht negativ.',
  'pr/root-of-square': ANY_SIGN,
  'eq/horner': 'Ein Polynom p wird durch (x − r) geteilt. q ist das Ergebnis, p(r) der Rest.',
  'eq/coefficient-sum': 'aₙ bis a₀ sind die Vorzahlen des Polynoms p.',
  'eq/word-steps': 'In dieser Reihenfolge löst du eine Textaufgabe:',
  'fr/middle-distance': 'r und s sind zwei Zahlen, m ist ihre Mitte und d der Abstand zur Mitte.',
  'st/addition': 'A und B sind zwei beliebige Ereignisse.',
  'st/path-product': 'A und B sind zwei Ereignisse nacheinander, wie im Baumdiagramm.',
  'st/reliability': 'Mehrere Bauteile arbeiten unabhängig voneinander.',
  'st/at-least-once': 'n unabhängige Versuche, jeder trifft mit der Wahrscheinlichkeit p.',
  'st/independence': 'A und B sind unabhängig.',
  'st/product-rule': 'Auf k Stufen nacheinander gibt es n₁, n₂ bis nₖ Möglichkeiten. N ist die Anzahl aller Kombinationen.',
  'st/expectation': VALUES,
  'st/variance': 'μ ist der Erwartungswert von X.',
  'st/shift-formula': 'μ ist der Erwartungswert von X.',
  'st/bernoulli': BINOMIAL,
  'st/binomial-parameters': BINOMIAL,
  'st/cumulative-complement': BINOMIAL,
  'st/hypergeometric': 'Von N Teilen sind M defekt. Du ziehst n Teile ohne Zurücklegen, X zählt die defekten.',
  'st/poisson': 'X zählt seltene Ereignisse, im Mittel sind es λ. X ist Poisson-verteilt.',
  'st/normal-standardize': NORMAL,
  'st/normal-phi': NORMAL,
  'st/normal-quantile': NORMAL,
  'st/moivre-laplace': APPROX,
  'st/significance-test': 'Rechtsseitiger Test mit dem Signifikanzniveau α. So findest du die Grenze k des Ablehnungsbereichs:',
  'st/test-errors': 'α ist der Fehler 1. Art, β der Fehler 2. Art, K der Ablehnungsbereich.',
  'st/sample-size': 'Du willst mit mindestens der Wahrscheinlichkeit P wenigstens einen Treffer. n ist die Zahl der Versuche.',
  'st/exponential': 'T ist die Lebensdauer eines Bauteils, exponentialverteilt mit der Ausfallrate λ.',
  'st/binomial-distribution-symmetry': 'X zählt die Treffer, Y die Nieten bei n unabhängigen Versuchen.',
  'st/which-model': 'Du suchst den kürzesten Weg zu „mindestens einmal“.',
  'ns/twos-complement': 'Eine negative Zahl wird im Zweierkomplement gespeichert.',
  'fn/slope': 'm ist die Steigung der Geraden durch zwei Punkte.',
  'fn/vertex-form': '\\(f(x)=ax^2+bx+c\\) ist eine Parabel, a ist nicht 0.',
  'fn/vertex-direct': '\\(f(x)=ax^2+bx+c\\), S ist der Scheitel der Parabel.',
  'fn/inverse': '\\(f^{-1}\\) ist die Umkehrfunktion von f.',
  'fn/growth': 'Ein Bestand a wächst in jedem Schritt mit dem Faktor q.',
  'fn/doubling-time': 'Ein Bestand ändert sich nach \\(f(t)=a\\cdot e^{kt}\\). Gesucht sind Verdopplungszeit und Halbwertszeit.',
  'fn/doubling-rule-70': 'Ein Bestand wächst je Schritt um p %, p ist klein. T ist die Verdopplungszeit.',
  'fn/bounded-growth': 'Ein Bestand wächst auf die Schranke S zu, f beschränkt und g logistisch.',
  'fn/epsilon-delta': 'f ist an der Stelle x₀ stetig.',
  'fn/composition': 'f und g sind zwei beliebige Funktionen.',
  'sq/arithmetic': 'Von Glied zu Glied kommt immer derselbe Wert d dazu. n ist die Platznummer und beginnt bei 1.',
  'sq/geometric-sequence': 'Von Glied zu Glied wird immer mit q malgenommen. n ist die Platznummer und beginnt bei 1.',
  'sq/geometric-partial': 'a ist der erste von n Summanden, jeder ist q-mal so groß wie der vorige, q ist nicht 1.',
  'sq/geometric-series': 'a ist der erste Summand, der Faktor q liegt zwischen −1 und 1.',
  'sq/limit-fraction': 'n wird größer als jede Zahl. Wohin geht der Bruch?',
  'sq/radius': 'R ist der Konvergenzradius der Potenzreihe mit den Vorzahlen aₙ.',
  'nu/error': 'Ein Messwert wird mit dem Sollwert verglichen.',
  'nu/trapezoid': 'f₀ bis fₙ sind Messwerte im Abstand h. Gesucht ist die Fläche T mit der Trapezregel.',
  'nu/simpson': 'f₀ bis fₙ sind Messwerte im Abstand h. Gesucht ist die Fläche S mit der Simpsonregel.',
  'nu/runge-kutta': 'Ein Runge-Kutta-Schritt mit der Weite h und den Steigungen k₁ bis k₄.',
};

/** Ohne Fehlermuster: die Lage zur wahren Aussage der Karte. */
export const claimContext = (law: Pick<Law, 'id'> | undefined, bug?: Pick<BugPattern, 'id'>): string | undefined => (bug ? BUG[bug.id] ?? (law && LAW[law.id]) : law && LAW[law.id]);
export const bugContext = (id: string): string | undefined => BUG[id];
export const CONTEXT_IDS = { bugs: Object.keys(BUG), laws: Object.keys(LAW) } as const;
