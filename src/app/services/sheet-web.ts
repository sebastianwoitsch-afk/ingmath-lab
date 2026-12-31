/**
 * Freie deutsche Erklärseiten zu den Themenkarten, Stand Dezember 2026. Nur Seiten ohne Anmeldung und ohne Werbung:
 * Serlo (gemeinnützig), Wikibooks und Wikipedia. Die App selbst lädt davon nichts, erst der Tipp öffnet den Browser.
 */
export interface WebLink {
  readonly title: string;
  readonly url: string;
}

const serlo = (title: string, path: string): WebLink => ({ title, url: `https://de.serlo.org/mathe/${path}` });
const wiki = (title: string, page: string): WebLink => ({ title, url: `https://de.wikipedia.org/wiki/${page}` });
const book = (title: string, page: string): WebLink => ({ title, url: `https://de.wikibooks.org/wiki/${page}` });

export const SHEET_WEB: Readonly<Record<string, readonly WebLink[]>> = {
  'dg/idea': [wiki('Gewöhnliche Differentialgleichung', 'Gew%C3%B6hnliche_Differentialgleichung')],
  'dg/separate': [wiki('Trennung der Veränderlichen', 'Trennung_der_Ver%C3%A4nderlichen'), wiki('Anfangswertproblem', 'Anfangswertproblem')],
  'dg/disturbed': [wiki('Variation der Konstanten', 'Variation_der_Konstanten'), wiki('Lineare gewöhnliche Differentialgleichung', 'Lineare_gew%C3%B6hnliche_Differentialgleichung')],
  'dg/cooling': [wiki('Halbwertszeit', 'Halbwertszeit'), wiki('Zeitkonstante', 'Zeitkonstante')],
  'it/anti': [wiki('Stammfunktion', 'Stammfunktion')],
  'it/definite': [wiki('Integralrechnung', 'Integralrechnung'), wiki('Hauptsatz (Fundamentalsatz der Analysis)', 'Fundamentalsatz_der_Analysis')],
  'it/between': [wiki('Integralrechnung', 'Integralrechnung')],
  'it/substitution': [wiki('Integration durch Substitution', 'Integration_durch_Substitution')],
  'it/parts': [wiki('Partielle Integration', 'Partielle_Integration'), wiki('Partialbruchzerlegung', 'Partialbruchzerlegung')],
  'it/solids': [wiki('Rotationskörper', 'Rotationsk%C3%B6rper'), wiki('Länge einer Kurve', 'L%C3%A4nge_(Mathematik)')],
  'it/improper': [wiki('Uneigentliches Integral', 'Uneigentliches_Integral')],
  'df/extrema': [wiki('Extremwert', 'Extremwert'), wiki('Wendepunkt', 'Wendepunkt')],
  'df/curve': [wiki('Kurvendiskussion', 'Kurvendiskussion')],
  'df/optimize': [wiki('Extremwertprobleme (Differentialrechnung)', 'Differentialrechnung')],
  'df/taylor': [wiki('Taylorreihe', 'Taylor-Reihe')],
  'df/smooth': [wiki('Differenzierbarkeit', 'Differenzierbare_Funktion')],
  'df/rate': [wiki('Differenzenquotient', 'Differenzenquotient')],
  'df/rules': [wiki('Ableitungsregeln (Differentialrechnung)', 'Differentialrechnung')],
  'df/product-chain': [wiki('Produktregel', 'Produktregel'), wiki('Kettenregel', 'Kettenregel')],
  'df/tangent': [wiki('Tangente', 'Tangente'), wiki('Regel von de L’Hospital', 'Regel_von_L%E2%80%99Hospital')],
  'sq/sequences': [wiki('Folge', 'Folge_(Mathematik)'), wiki('Geometrische Folge', 'Geometrische_Folge')],
  'sq/limits': [wiki('Grenzwert einer Folge', 'Grenzwert_(Folge)')],
  'sq/series': [wiki('Geometrische Reihe', 'Geometrische_Reihe'), wiki('Vollständige Induktion', 'Vollst%C3%A4ndige_Induktion')],
  'sq/convergence': [wiki('Quotientenkriterium', 'Quotientenkriterium'), wiki('Konvergenzradius', 'Konvergenzradius')],
  'gr/numbers': [wiki('Operatorrangfolge (Punkt vor Strich)', 'Operatorrangfolge'), wiki('Größter gemeinsamer Teiler', 'Gr%C3%B6%C3%9Fter_gemeinsamer_Teiler')],
  'gr/decimals': [wiki('Rundung', 'Rundung')],
  'gr/percent': [wiki('Prozent', 'Prozent'), wiki('Dreisatz', 'Dreisatz')],
  'gr/units': [wiki('Vorsätze für Maßeinheiten', 'Vors%C3%A4tze_f%C3%BCr_Ma%C3%9Feinheiten')],
  'pr/powers': [serlo('Potenzen und Wurzeln, Übersicht', '16392/potenzen-und-wurzeln')],
  'pr/roots': [serlo('Potenzen und Wurzeln, Übersicht', '16392/potenzen-und-wurzeln')],
  'pr/logarithm': [serlo('Logarithmen, Rechenregeln', '43367/2-logarithmen'), serlo('Aufgaben zum Rechnen mit Logarithmen', '23768/aufgaben-zum-rechnen-mit-logarithmen')],
  'fr/fractions': [serlo('Rechnen mit Brüchen, Überblick', '50493/rechnen-mit-bruechen-ueberblick'), serlo('Brüche addieren und subtrahieren', '1619/brueche-addieren-und-subtrahieren')],
  'fr/expand': [serlo('Überblick zu den binomischen Formeln', '18631/ueberblick-zu-den-binomischen-formeln')],
  'fr/factoring': [serlo('Überblick zu den binomischen Formeln', '18631/ueberblick-zu-den-binomischen-formeln'), serlo('Linearfaktorzerlegung durchführen', '2189/linearfaktorzerlegung-durchfuehren')],
  'fr/rational-terms': [serlo('Rechnen mit Bruchtermen', '156343/rechnen-mit-bruchtermen'), wiki('Partialbruchzerlegung', 'Partialbruchzerlegung')],
  'eq/linear': [serlo('Aufgaben zu linearen Gleichungen und Ungleichungen', '40789/aufgaben-zu-linearen-gleichungen-und-ungleichungen')],
  'eq/systems': [serlo('Einführung in lineare Gleichungssysteme, Teil 2', '72174/einfuehrung-in-lineare-gleichungssysteme-teil-2'), wiki('Gauß-Verfahren', 'Gau%C3%9Fsches_Eliminationsverfahren')],
  'eq/quadratic': [serlo('Lösung von quadratischen Gleichungen', '221122/loesung-von-quadratischen-gleichungen'), serlo('Die pq-Formel', '26529/die-pq-formel-zur-loesung-quadratischer-gleichungen')],
  'eq/word': [wiki('Textaufgabe', 'Textaufgabe'), book('Textaufgaben mit quadratischen Gleichungen', 'Mathematrix:_Kompass/_Funktionen/_Quadratische_Gleichung_Textaufgaben')],
  'eq/choose': [serlo('Lösung von quadratischen Gleichungen', '221122/loesung-von-quadratischen-gleichungen'), serlo('Überblick zu den binomischen Formeln', '18631/ueberblick-zu-den-binomischen-formeln')],
  'eq/rational-radical': [serlo('Bruchgleichungen lösen', '1851/bruchgleichungen-loesen'), serlo('Wurzelgleichungen', '261339/wurzelgleichungen')],
  'eq/absolute': [serlo('Aufgaben mit Betragsgleichungen', '40789/aufgaben-zu-linearen-gleichungen-und-ungleichungen')],
  'eq/inequalities': [serlo('Ungleichungen lösen', '1995/ungleichungen-loesen'), serlo('Gemischte Aufgaben zu Ungleichungen', '26254/gemischte-aufgaben-zu-ungleichungen')],
  'eq/polynomial': [serlo('Nullstellen von Polynomen, Berechnungsmethoden', '51979/berechnungsmethoden-nullstellen-von-polynomfunktionen'), serlo('Aufgaben zum Newton-Verfahren', '26420/aufgaben-zum-newtonschen-naeherungsverfahren')],
  'eq/exponential': [serlo('Exponentialgleichung', '2003/exponentialgleichung')],
  'st/laplace': [serlo('Zufallsexperiment und Laplace', '60088/zufallsexperiment')],
  'st/tree': [serlo('Baumdiagramm und Pfadregeln', 'stochastik/grundbegriffe-methoden/baumdiagramm-vierfeldertafel/baumdiagramm'), serlo('Aufgaben zum Baumdiagramm', '25616/aufgaben-zum-baumdiagramm')],
  'st/combinatorics': [serlo('Binomialkoeffizient', '28557/binomialkoeffizient'), serlo('Kombinatorik', 'stochastik/kombinatorik/kombinatorik')],
  'st/conditional': [serlo('Bedingte Wahrscheinlichkeit', '1973/bedingte-wahrscheinlichkeit'), serlo('Von der Vierfeldertafel zum Baumdiagramm', '270032/von-der-vierfeldertafel-zum-baumdiagramm')],
  'st/binomial': [serlo('Binomialverteilung', '1587/binomialverteilung'), serlo('Standardabweichung', '1635/standardabweichung')],
  'st/normal': [serlo('Normalverteilung', 'stochastik/wichtige-modelle-verteilungen/normalverteilung/normalverteilung'), serlo('Aufgaben zur Normalverteilung', '30081/aufgaben-zur-normalverteilung')],
  'st/tests': [serlo('Hypothesentest', '1965/hypothesentest'), serlo('Einführung in Hypothesentests', '268745/einfuehrung-in-hypothesentests')],
  'ns/systems': [serlo('Hexadezimalsystem', '97552/hexadezimalsystem'), wiki('Zweierkomplement', 'Zweierkomplement')],
  'ns/binary-math': [wiki('Dualsystem, mit Grundrechenarten', 'Dualsystem')],
  'fn/concept': [serlo('Was ist eine Funktion?', '1583/was-ist-eine-funktion')],
  'fn/linear-quadratic': [serlo('Parabeln verschieben, stauchen und strecken', '18807/ueberblick-zu-parabeln-verschieben-stauchen-und-strecken')],
  'fn/transformations': [serlo('Transformationen von Funktionen, Überblick', '309705/transformationen-von-funktionen-ein-ueberblick'), serlo('Umkehrfunktion', '1815/umkehrfunktion')],
  'fn/polynomials': [serlo('Asymptoten berechnen', 'funktionen/kurvendiskussion/grenzwerte-asymptoten/berechnung-asymptote-gebrochenrationalen-funktionen'), serlo('Aufgaben zu gebrochen-rationalen Funktionen', '26403/aufgaben-zu-gebrochen-rationalen-funktionen')],
  'fn/growth': [serlo('Wachstumsprozesse, Übersicht', '247251/wachstumsprozesse-eine-uebersicht'), serlo('Aufgaben zum exponentiellen Wachstum', '40847/aufgaben-zum-exponentiellen-wachstum')],
  'fn/trigonometry': [serlo('Sinus, Kosinus und Tangens', '1565/sinus-kosinus-und-tangens'), serlo('Aufgaben zur allgemeinen Sinusfunktion', '112676/aufgaben-zur-allgemeinen-sinusfunktion')],
  'fn/hyperbolic': [wiki('Sinus hyperbolicus und Kosinus hyperbolicus', 'Sinus_Hyperbolicus')],
  'fn/limits': [book('Ing-Mathematik: Grenzwerte und Stetigkeit', 'Ing_Mathematik:_Grenzwerte_und_Stetigkeit'), wiki('Stetige Funktion, mit ε-δ', 'Stetige_Funktion')],
  'cx/idea': [wiki('Komplexe Zahl, mit Zahlenebene', 'Komplexe_Zahl')],
  'cx/polar': [wiki('Eulersche Formel', 'Eulersche_Formel'), wiki('Einheitswurzel, mit Bildern', 'Einheitswurzel')],
  'cx/quadratic': [wiki('Komplexe Wechselstromrechnung', 'Komplexe_Wechselstromrechnung')],
  'cx/swing': [wiki('Schwingung, frei und gedämpft', 'Schwingung')],
  'cx/drive': [wiki('Erzwungene Schwingung und Resonanz', 'Erzwungene_Schwingung')],
  'nu/exact': [wiki('Gleitkommazahl', 'Gleitkommazahl'), wiki('Fehlerfortpflanzung', 'Fehlerfortpflanzung')],
  'nu/through': [wiki('Spline, mit der Latte der Bootsbauer', 'Spline')],
  'nu/fit': [wiki('Methode der kleinsten Quadrate', 'Methode_der_kleinsten_Quadrate')],
  'nu/area': [wiki('Trapezregel', 'Trapezregel'), wiki('Simpsonregel', 'Simpsonregel')],
  'nu/steps': [wiki('Euler-Verfahren', 'Explizites_Euler-Verfahren'), wiki('Klassisches Runge-Kutta-Verfahren', 'Klassisches_Runge-Kutta-Verfahren')],
};

export const siteOf = (url: string): string => (url.includes('serlo') ? 'Serlo' : url.includes('wikibooks') ? 'Wikibooks' : 'Wikipedia');
