/**
 * Die Nebelwesen: Jedes stellt genau einen typischen Rechenfehler an (Kennung = Fehlermuster).
 * Texte wie im Konzept „Bestiarium“; `wrong` ist absichtlich eine falsche Rechnung.
 */
import type { BugPatternId } from '../ids';

export interface Creature {
  readonly id: BugPatternId;
  /** Viertel, in dessen Kapitel es steht; „core“ kommt überall in der Stadt vor. */
  readonly home: string;
  readonly name: string;
  /** Zeichen auf dem Bauch. */
  readonly glyph: string;
  readonly wrong: string;
  readonly motto: string;
}

const c = (home: string, id: string, name: string, glyph: string, wrong: string, motto: string): Creature => ({ home, id: id as BugPatternId, name, glyph, wrong, motto });

export const CREATURES: readonly Creature[] = [
  c('core', 'core/cancel-across-sum', 'Summenknabberer', '(a)', '(a + 5) : a = 5', 'Gekürzt werden nur Faktoren, nie Summanden.'),
  c('core', 'core/minus-distribution', 'Klammerkobold', '−(', '−(x − 3) = −x − 3', 'Ein Minus vor der Klammer dreht jedes Vorzeichen darin um.'),
  c('core', 'core/binomial-missing-cross-term', 'Mittelglieddieb', 'x²', '(x + 3)² = x² + 9', 'In die Mitte gehört immer das doppelte Produkt.'),
  c('core', 'core/power-of-sum', 'Potenzstreuer', '(+)³', '(2 + 3)³ = 2³ + 3³', 'Eine Hochzahl verteilst du über Mal, nie über Plus.'),
  c('core', 'core/root-of-sum', 'Wurzelspalter', '√+', '√(16 + 9) = 4 + 3', 'Erst die Summe ausrechnen, dann die Wurzel ziehen.'),
  c('core', 'core/power-product-from-sum', 'Malschmuggler', '·²', '4² + 3² = (4 · 3)²', 'Gleiche Hochzahlen fasst du nur bei Mal zusammen, nie bei Plus.'),
  c('core', 'core/negative-exponent-sign', 'Minusmaske', '⁻¹', '2⁻³ = −8', 'Ein Minus in der Hochzahl heißt Kehrwert, nicht negativ.'),
  c('core', 'core/fraction-add-across', 'Bruchquetscher', '½+', '1/2 + 1/3 = 2/5', 'Erst gleichnamig machen, dann nur die Zähler addieren.'),
  c('core', 'core/product-multiplies-exponents', 'Hochstapler', '··', 'x² · x³ = x⁶', 'Gleiche Basis mal gleiche Basis: Hochzahlen addieren.'),
  c('core', 'core/extraneous-kept', 'Scheinling', '√?', '√x = −2, also x = 4', 'Nach dem Quadrieren entscheidet erst die Probe.'),
  c('core', 'core/domain-ignored', 'Nullnennergeist', '÷0', 'x/(x − 2) = 2/(x − 2), also x = 2', 'Erst fragen, was x nicht sein darf, dann rechnen.'),
  c('core', 'core/solution-missing', 'Lösungsschlucker', 'L?', '(x − 1)(x + 4) = 0, also nur x = 1', 'Zähl am Ende nach: Steht jede Lösung in L?'),
  c('pr', 'pr/log-wrong-definition', 'Logteiler', 'log', 'log₂ 8 = 8 : 2 = 4', 'Der Logarithmus fragt nach der Hochzahl.'),
  c('pr', 'pr/log-sum-of-arguments', 'Logverschmelzer', 'l+l', 'lg 10 + lg 90 = lg 100', 'Log plus Log heißt innen mal.'),
  c('pr', 'pr/log-power-outside', 'Hochzahlwerfer', 'lnⁿ', 'ln(x³) = (ln x)³', 'Die Hochzahl springt als Faktor vor den Logarithmus.'),
  c('pr', 'pr/log-quotient-as-difference', 'Bruchzerrer', 'ln:', 'ln 8 : ln 2 = ln 8 − ln 2', 'Minus gilt für den Log eines Bruchs, nicht für den Bruch zweier Logs.'),
  c('pr', 'pr/power-of-power-adds', 'Turmbauer', 'ⁿⁿ', '(a²)³ = a⁵', 'Hoch und noch mal hoch: Hochzahlen malnehmen.'),
  c('pr', 'pr/quotient-divides-exponents', 'Hochzahlteiler', 'aⁿ:', 'a⁶ : a² = a³', 'Beim Teilen gleicher Basen Hochzahlen abziehen.'),
  c('pr', 'pr/base-times-exponent', 'Malhochdreher', '2³', '2³ = 6', 'Die Hochzahl zählt die Faktoren, sie ist keiner.'),
  c('pr', 'pr/rational-exponent-inverted', 'Wurzelkopfüber', '∛', '³√(a²) = a^(3/2)', 'Die Wurzelzahl gehört nach unten in den Nenner.'),
  c('pr', 'pr/missing-absolute', 'Betragsvergesser', '|x|', '√(x²) = x', 'Wurzel aus x² ist der Betrag von x.'),
  c('pr', 'pr/minus-binding', 'Minusmogler', '−²', '−2² = 4', 'Erst hoch, dann Minus, außer eine Klammer sagt es anders.'),
  c('pr', 'pr/zero-exponent-zero', 'Nullhochnuller', '⁰', '5⁰ = 0', 'Hoch 0 ist 1, denn 5³ : 5³ ist auch 1.'),
  c('pr', 'pr/coefficient-not-powered', 'Zahlvergesser', '2x³', '(2x)³ = 2x³', 'Die Hochzahl gilt für alles in der Klammer, auch für die Zahl.'),
  c('pr', 'pr/add-exponents-on-sum', 'Plusstapler', 'x+x', 'x² + x³ = x⁵', 'Hochzahlen addierst du nur bei Mal, nie bei Plus.'),
  c('pr', 'pr/log-of-one', 'Lognuller', 'ln1', 'ln 1 = 1', 'ln 1 ist 0, weil e⁰ = 1. Den ln von 0 gibt es nicht.'),
  c('fr', 'fr/distribute-partial', 'Halbverteiler', '3(', '3(x + 2) = 3x + 2', 'Der Faktor besucht jeden in der Klammer.'),
  c('fr', 'fr/vieta-sign', 'Vietaverdreher', '(+)', 'Nullstellen 2 und 3, also (x + 2)(x + 3)', 'Nullstelle 2 ergibt den Faktor x − 2.'),
  c('fr', 'fr/divide-without-reciprocal', 'Kehrwertmuffel', ':½', '1/2 : 3/4 = 3/8', 'Durch einen Bruch teilen heißt: mal Kehrwert.'),
  c('fr', 'fr/nested-fraction-flip', 'Doppelbruchkipper', '///', '(a/b) : c = a · c/b', 'Teilen durch c schiebt c in den Nenner.'),
  c('fr', 'fr/reduce-one-side', 'Einseitenkürzer', '6/8', '6/8 = 3/8', 'Oben und unten durch dieselbe Zahl teilen.'),
  c('fr', 'fr/pbz-missing-square', 'Partialpfuscher', 'A/', '(x + 3)/(x − 1)² = A/(x − 1)', 'Eine doppelte Nullstelle braucht zwei Brüche.'),
  c('fr', 'fr/square-sum-split', 'Kopfrechenklau', '41²', '41² = 40² + 1²', 'Beim Zerlegen fehlt sonst 2 · 40 · 1.'),
  c('fr', 'fr/square-five-carry', 'Fünferflunkerer', '35²', '35² = 925', 'Zehnerziffer mal Nachfolger, dann 25 anhängen.'),
  c('fr', 'fr/times-25-wrong-divisor', 'Viertelverwechsler', '25·', '25 · 12 = 1200 : 5', '25 ist ein Viertel von 100.'),
  c('fr', 'fr/near-100-wrong-sign', 'Neunundneunziger', '99', '99 · 7 = 700 + 7', '99 ist einer weniger, also einmal abziehen.'),
  c('fr', 'fr/minus-before-fraction', 'Bruchstrichblinder', '−/', '−(x − 2)/3 = (−x − 2)/3', 'Der Bruchstrich ist eine unsichtbare Klammer.'),
  c('fr', 'fr/integer-times-both', 'Doppelmaler', '3⅖', '3 · 2/5 = 6/15', 'Eine ganze Zahl geht nur in den Zähler.'),
  c('fr', 'fr/factor-missing-one', 'Einsverschlucker', 'x·x', 'x² + x = x · x', 'Wird ein Summand ganz ausgeklammert, bleibt eine 1 stehen.'),
  c('fr', 'fr/binomial-last-sign', 'Endminuskleber', '(−)²', '(x − 3)² = x² − 6x − 9', 'Am Ende steht ein Quadrat, und das ist nie negativ.'),
  c('fr', 'fr/pairwise-product', 'Paartänzer', ')(', '(x + 2)(x + 3) = x² + 6', 'Jeder mit jedem: Zwei mal zwei Summanden geben vier Produkte.'),
  c('fr', 'fr/left-to-right', 'Linksrechner', '+·', '2 + 3 · 4 = 20', 'Punkt vor Strich, nicht einfach von links nach rechts.'),
  c('fr', 'fr/pbz-special-ansatz', 'Ansatzsparer', 'x²+1', 'x : ((x − 1)(x² + 1)) = A : (x − 1) + B : (x² + 1)', 'Über x² + 1 gehört Bx + C. Ist der Zählergrad nicht kleiner, erst teilen.'),
  c('eq', 'eq/one-side-only', 'Waagenkipper', '=', '2x + 3 = 7, also 2x = 7', 'Was links passiert, passiert auch rechts.'),
  c('eq', 'eq/move-without-sign', 'Seitenspringer', '±4', 'x − 4 = 6, also x = 6 − 4', 'Wer die Seite wechselt, wechselt das Vorzeichen.'),
  c('eq', 'eq/divide-coefficient-wrong', 'Abzieher', '3x', '3x = 12, also x = 12 − 3', '3x heißt 3 mal x, also hilft nur Teilen.'),
  c('eq', 'eq/divide-by-variable', 'Nullfresser', 'x²', 'x² = 3x, also x = 3', 'Nie durch x teilen, lieber ausklammern.'),
  c('eq', 'eq/sqrt-one-root', 'Plusminusdieb', '±', 'x² = 9, also x = 3', 'Wurzelziehen in einer Gleichung bringt Plus und Minus.'),
  c('eq', 'eq/pq-not-normalized', 'Normverweigerer', '2x²', '2x² + 8x + 6 = 0 mit p = 8, q = 6', 'Vor der pq-Formel muss vor x² eine 1 stehen.'),
  c('eq', 'eq/pq-sign', 'Halbkreuzer', 'p', 'x² − 6x + 8 = 0, also x = −3 ± 1', 'Minus p Halbe: das Vorzeichen von p umdrehen.'),
  c('eq', 'eq/zero-product-nonzero', 'Sechserspalter', '·=6', '(x − 1)(x − 2) = 6, also x − 1 = 6', 'Faktoren einzeln ansehen geht nur bei rechts 0.'),
  c('eq', 'eq/square-termwise', 'Stückquadrierer', '()²', '√(x + 5) = x − 1, also x + 5 = x² − 1', 'Immer die ganze Seite quadrieren, mit Klammer.'),
  c('eq', 'eq/abs-one-case', 'Einauge', '|5|', '|x − 3| = 5, also x = 8', 'Ein Betrag hat zwei Fälle: plus und minus.'),
  c('eq', 'eq/abs-no-cases', 'Strichradierer', '|||', '|x − 1| + |x + 2| = 2x + 1', 'Mehrere Beträge heißt: Fälle an den Nullstellen trennen.'),
  c('eq', 'eq/ineq-no-flip', 'Pfeilstarrer', '<', '−2x < 6, also x < −3', 'Mal oder durch Negativ dreht das Zeichen um. Auch ln 0,9 ist negativ.'),
  c('eq', 'eq/ineq-square-root', 'Halbintervaller', 'x²<', 'x² < 4, also x < 2', 'Kleiner beim Quadrat heißt zwischen Minus und Plus.'),
  c('eq', 'eq/ln-one-summand', 'Logpicker', 'eˣ', '3e²ˣ = 12, also 3 · 2x = ln 12', 'Erst die e-Potenz allein stellen, dann ln.'),
  c('eq', 'eq/gauss-rhs-forgotten', 'Rechtsvergesser', 'II', 'II − 2 · I nur links gerechnet', 'Die Zeile endet erst hinter dem Gleichheitszeichen.'),
  c('eq', 'eq/null-row-empty', 'Nullzeilenschreck', '0=0', '0 = 0, also keine Lösung', '0 = 0 ist wahr: unendlich viele Lösungen.'),
  c('eq', 'eq/horner-missing-zero', 'Lückenhüpfer', 'x³', 'x³ − 7x + 6 als 1, −7, 6', 'Fehlt eine Potenz, bekommt sie eine 0.'),
  c('eq', 'eq/remainder-ignored', 'Restwegwischer', 'R5', 'Rest 5, trotzdem Nullstelle', 'Nur Rest 0 macht die Zahl zur Nullstelle.'),
  c('eq', 'eq/interval-bracket', 'Klammerverwechsler', '[;)', 'x < 3 als (−∞; 3]', 'Gehört die Grenze dazu, eckig. Sonst rund.'),
  c('eq', 'eq/pq-sign-of-q', 'Qverdreher', '−q', 'x² + 4x − 5 = 0, unter der Wurzel 4 − 5', 'Unter der Wurzel steht minus q. Ist q negativ, wird daraus plus.'),
  c('eq', 'eq/denominator-skips-term', 'Summandenvergesser', '+2', '1/x + 2 = 3/x, also 1 + 2 = 3', 'Mal Hauptnenner trifft jeden Summanden, auch den ohne Bruch.'),
  c('eq', 'eq/newton-sign', 'Newtonumdreher', 'x₁', 'x₁ = x₀ + f(x₀) : f′(x₀)', 'Alter Wert minus Funktion durch Ableitung. Der Bruch darf nicht kopfstehen.'),
  c('eq', 'eq/ineq-rational-no-cases', 'Nennerblinder', '1/x', '1/x < 2, also 1 < 2x', 'Der Nenner kann negativ sein. Lieber alles auf eine Seite und Vorzeichen prüfen.'),
  c('fn', 'fn/slope-inverted', 'Steigungsdreher', 'Δ', 'm = Δx : Δy', 'Hoch durch rüber, nie andersherum.'),
  c('fn', 'fn/vertex-sign', 'Scheitelspiegler', '∪', '(x − 2)² + 1 hat S(−2 | 1)', 'Der Scheitel liegt da, wo die Klammer null wird.'),
  c('fn', 'fn/square-no-balance', 'Ergänzungsschummler', '(+3)', 'x² + 6x + 2 = (x + 3)² + 2', 'Was du ergänzt, musst du wieder abziehen.'),
  c('fn', 'fn/shift-direction', 'Linksrücker', '→', 'f(x − 3) rückt nach links', 'x minus 3 heißt 3 nach rechts.'),
  c('fn', 'fn/stretch-x-confused', 'Dehnling', '↔', 'f(2x) ist doppelt so breit', 'Mal 2 im Inneren macht den Graphen halb so breit.'),
  c('fn', 'fn/multiplicity-ignored', 'Doppelschneider', '()²', '(x − 1)² wechselt das Vorzeichen', 'Doppelte Nullstellen berühren nur.'),
  c('fn', 'fn/inverse-reciprocal', 'Kehrwertmaske', 'f⁻¹', 'f⁻¹(x) = 1 : f(x)', 'Die Umkehrfunktion geht rückwärts, sie ist kein Bruch.'),
  c('fn', 'fn/inverse-not-swapped', 'Tauschverweigerer', 'x↔y', 'Umkehrfunktion: x = (y − 4) : 2', 'Nach x auflösen und dann x und y tauschen.'),
  c('fn', 'fn/domain-forgotten', 'Bedingungsschlucker', 'D', '√x : (x − 2) hat D = [0; ∞)', 'Jede Bedingung sammeln: Nenner, Wurzel, Logarithmus.'),
  c('fn', 'fn/removable-as-pole', 'Lochbohrer', '○', '(x² − 1) : (x − 1) hat einen Pol bei 1', 'Kürzt sich der Faktor weg, bleibt nur eine Lücke.'),
  c('fn', 'fn/horizontal-asymptote-degree', 'Gradverwechsler', '⟶', '(3x² + 1) : (x² − 4) geht gegen 0', 'Gleicher Grad: die Zahlen vor den höchsten Potenzen teilen.'),
  c('fn', 'fn/one-sided-sign', 'Polspringer', '∞', '1 : (x − 2) geht links von 2 gegen +∞', 'Setz eine Zahl knapp daneben ein, dann siehst du das Vorzeichen.'),
  c('fn', 'fn/delta-epsilon-swapped', 'Epsilontauscher', 'ε', 'f(x) = 3x, also δ = 3ε', 'Bei Steigung m gilt δ = ε : |m|.'),
  c('fn', 'fn/factor-k-confused', 'Wachstumsmogler', 'k', '10 % Wachstum, also k = 1,1', 'k ist der ln des Wachstumsfaktors.'),
  c('fn', 'fn/half-life-inverted', 'Halbwertsdreher', 'T½', 'T = k : ln 2', 'Schneller Zerfall heißt kurze Zeit: ln 2 durch k.'),
  c('fn', 'fn/deg-rad-mixed', 'Gradgaukler', '30°', 'sin 30 = 1/2', 'Ohne Gradzeichen ist Bogenmaß gemeint.'),
  c('fn', 'fn/sin-additive', 'Sinuszerteiler', 's+s', 'sin(45° + 30°) = sin 45° + sin 30°', 'Sinus ist kein Faktor, den man verteilt.'),
  c('fn', 'fn/period-times-b', 'Wellendehner', '2π', 'sin(2x) hat die Periode 4π', 'Schneller schwingen heißt kürzere Periode: 2π durch b.'),
  c('fn', 'fn/phase-c-not-cb', 'Phasenschieber', 'φ', 'sin(2x − π) ist um π verschoben', 'Erst b ausklammern, dann ablesen.'),
  c('fn', 'fn/cosh-trig-identity', 'Hyperbelhochstapler', 'ch', 'cosh² x + sinh² x = 1', 'Bei cosh und sinh steht ein Minus: cosh² − sinh² = 1.'),
  c('fn', 'fn/zero-vs-intercept', 'Achsenverwechsler', 'f(0)', 'Nullstelle gesucht, f(0) berechnet', 'Nullstelle heißt: f(x) ist 0. f(0) ist der y-Achsenabschnitt.'),
  c('fn', 'fn/second-angle-missing', 'Zweitwinkelvergesser', '∠', 'sin x = 1/2 auf [0; 2π), also nur x = π/6', 'Am Einheitskreis nach dem Zwilling schauen: hier 5π/6.'),
  c('fn', 'fn/composition-order', 'Kettenknoter', '∘', 'f(x) = x², g(x) = x + 3, also f(g(x)) = x² + 3', 'Erst innen, dann außen: g(x) kommt als Ganzes in f.'),
  c('fn', 'fn/symmetry-swapped', 'Spiegelverwechsler', '−x', 'f(−x) = −f(x), also achsensymmetrisch', 'Gleich heißt Achse, Vorzeichen gedreht heißt Punkt.'),
  c('st', 'st/path-add', 'Pfadaddierer', '⅓', '1/2 und dann 1/3 ergibt 5/6', 'Entlang eines Pfades malnehmen.'),
  c('st', 'st/paths-multiply', 'Astverknoter', '∥', 'Pfad 1 oder Pfad 2: P₁ · P₂', 'Verschiedene Pfade zusammenzählen.'),
  c('st', 'st/no-replacement-ignored', 'Zurückleger', '3/5', '3 von 5 Kugeln sind rot, zwei Rote ohne Zurücklegen: 3/5 · 3/5', 'Ohne Zurücklegen wird der Topf kleiner.'),
  c('st', 'st/at-least-direct', 'Mindestensmogler', '≥1', 'mindestens eine Sechs in 3 Würfen: 3/6', 'Mindestens einmal heißt 1 minus keinmal.'),
  c('st', 'st/complement-missing', 'Gegenteilvergesser', '1−', 'P(mindestens eine Sechs in 3 Würfen) = (5/6)³', 'Am Ende fragen: Ist das E oder das Gegenteil?'),
  c('st', 'st/addition-no-intersection', 'Doppelzähler', 'A∪B', 'P(A oder B) = P(A) + P(B), obwohl beides zugleich geht', 'Was in beiden steckt, einmal abziehen.'),
  c('st', 'st/order-confusion', 'Reihenfolgewirrer', 'n·k', '2 aus 5 auswählen: 5 · 4 = 20', 'Ist die Reihenfolge egal, durch die Umordnungen teilen.'),
  c('st', 'st/repetition-confusion', 'Wiederholungstäter', '10⁴', '4 verschiedene Ziffern: 10⁴', 'Darf nichts doppelt sein, wird die Auswahl jedes Mal kleiner.'),
  c('st', 'st/condition-swapped', 'Bedingungstauscher', 'P(|)', 'P(krank | Test positiv) = P(Test positiv | krank)', 'Hinter dem Strich steht, was man schon weiß.'),
  c('st', 'st/conditional-as-joint', 'Grundmengenverlierer', 'A|B', 'P(B | A) = P(A und B)', 'Mit Bedingung heißt: durch P(A) teilen.'),
  c('st', 'st/independent-vs-disjoint', 'Beziehungsstifter', '∩', 'unabhängig, also P(A und B) = 0', 'Unabhängig heißt malnehmen, nicht unmöglich.'),
  c('st', 'st/expectation-unweighted', 'Gleichmacher', 'Ø', 'E(X) = Summe der Werte : Anzahl', 'Jeder Wert zählt so viel wie seine Wahrscheinlichkeit.'),
  c('st', 'st/sigma-vs-variance', 'Quadratvergesser', 'σ²', 'σ = n · p · (1 − p)', 'Sigma ist die Wurzel aus der Varianz.'),
  c('st', 'st/binom-coefficient-missing', 'Pfadunterschlager', 'nCk', 'P(X = 2) = p² · (1 − p)³ bei n = 5', 'Wie viele Pfade gibt es? Davor steht n über k.'),
  c('st', 'st/complement-off-by-one', 'Einsdaneben', '≥3', 'P(X ≥ 3) = 1 − P(X ≤ 3)', 'Das Gegenteil von mindestens 3 ist höchstens 2.'),
  c('st', 'st/z-sign', 'Mittelwertdreher', 'z', 'z = (μ − x) : σ', 'Wert minus Mittelwert, nicht umgekehrt.'),
  c('st', 'st/z-variance', 'Varianzteiler', 'σ²', 'z = (x − μ) : σ²', 'Geteilt wird durch σ, nicht durch σ².'),
  c('st', 'st/phi-negative', 'Glockenkipper', 'Φ−', 'Φ(−1) = −Φ(1)', 'Flächen sind nie negativ: 1 minus Φ(z).'),
  c('st', 'st/phi-interval-add', 'Flächenstapler', 'Φ+', 'P(a ≤ X ≤ b) = Φ(b) + Φ(a)', 'Dazwischen heißt: große Fläche minus kleine.'),
  c('st', 'st/continuity-missing', 'Halbschrittvergesser', '½', 'P(X ≤ 20) ≈ Φ((20 − μ) : σ)', 'Bei der Näherung einen halben Schritt dazugeben.'),
  c('st', 'st/point-zero', 'Punktnuller', '=20', 'P(X = 20) ≈ 0', 'Aus dem Punkt einen Streifen machen: von 19,5 bis 20,5.'),
  c('st', 'st/hypotheses-swapped', 'Hypothesentauscher', 'H₀', 'H₀ ist, was ich zeigen will', 'Was du zeigen willst, kommt in H₁.'),
  c('st', 'st/alpha-not-halved', 'Randverschwender', 'α/2', 'zweiseitig auf 5 %, also an beiden Rändern je 5 %', 'Zwei Ränder teilen sich α: je Rand nur die Hälfte.'),
  c('st', 'st/alpha-point', 'Einzelprüfer', '=k', 'P(X = k) ≤ α', 'Zum Ablehnungsbereich gehören alle Werte ab k.'),
  c('st', 'st/error-types-swapped', 'Fehlertauscher', 'α↔β', 'Fehler 1. Art: H₀ ist falsch und bleibt', 'Erste Art: Wahres abgelehnt.'),
  c('st', 'st/inequality-direction', 'Umfangskipper', '0,9ⁿ', '0,9ⁿ ≥ 0,05', '„Kein Treffer“ darf höchstens 5 % haben.'),
  c('st', 'core/prob-range', 'Überprozenter', '>1', 'P(A) = 7/6', 'Eine Wahrscheinlichkeit liegt immer zwischen 0 und 1.'),
  c('st', 'st/false-laplace', 'Gleichwahrscheinler', '⚅⚅', 'Augensumme 7 mit zwei Würfeln: 1/11', 'Zähle die 36 Würfelpaare, nicht die 11 Summen.'),
  c('st', 'st/zero-factorial', 'Fakultätsnuller', '0!', '0! = 0', '0! ist 1, n über 0 auch: Nichts zu tun geht auf genau eine Weise.'),
  c('st', 'st/variance-factor', 'Varianzverdoppler', '2X', 'V(2X) = 2 · V(X)', 'Ein Faktor kommt bei der Varianz als Quadrat heraus. Plus 5 ändert sie gar nicht.'),
  c('ns', 'ns/digit-order', 'Rückwärtsleser', '←₂', '13 durch 2 geteilt, Reste 1, 0, 1, 1 von oben gelesen: 1011₂', 'Rechts stehen die Einer, darum Reste von unten nach oben lesen.'),
  c('ns', 'ns/exponent-from-one', 'Einszähler', '2³', '101₂ = 2³ + 2¹', 'Die rechte Stelle ist hoch 0, also 1.'),
  c('ns', 'ns/hex-letter', 'Buchstabenschieber', 'F', 'F = 16', 'A ist 10, F ist 15.'),
  c('ns', 'ns/groups-from-left', 'Gruppenlinkser', '4|', '101111₂ von links geteilt: 1011 und 11, also B3₁₆ (richtig ist 2F₁₆)', 'Gruppen immer von rechts bilden.'),
  c('ns', 'ns/ones-complement', 'Einsunterschlager', '~', '−13 ist 11110010₂', 'Erst umdrehen, dann 1 dazu.'),
  c('ns', 'ns/sign-bit-ignored', 'Vorzeichenbitblinder', '±1', '10000000₂ mit 8 Bit und Vorzeichen ist +128', 'Beginnt es mit 1, ist die Zahl negativ: Das linke Bit zählt −128.'),
  c('ns', 'ns/carry-lost', 'Übertragsverlierer', '1+1', '11₂ + 1₂ = 10₂', '1 + 1 ist 10₂: 0 hinschreiben, 1 nach links mitnehmen.'),
  c('ns', 'ns/binary-point-decimal', 'Kommaverleser', '0,1', '0,1₂ = 0,1', 'Hinter dem Komma kommen Halbe, Viertel, Achtel: 0,1₂ ist 0,5.'),
];

const byId = new Map(CREATURES.map((x) => [x.id as string, x]));
export const creatureById = (id: string): Creature | undefined => byId.get(id);
/** Kapitel des Bestiariums in Reihenfolge. */
export const CREATURE_HOMES: readonly string[] = [...new Set(CREATURES.map((x) => x.home))];

/**
 * Diese Fehler sind in keiner normalen Übungsaufgabe möglich, nur in den Jagdaufgaben
 * (ein Test in app/creatures.test.ts sucht alle Aufgabentypen danach ab).
 */
export const HUNT_ONLY: ReadonlySet<string> = new Set([
  'core/power-of-sum',
  'core/solution-missing',
  'core/prob-range',
  'pr/log-of-one',
  'fn/stretch-x-confused',
  'fn/zero-vs-intercept',
  'st/variance-factor',
]);
