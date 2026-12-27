/** Nutzen und „So geht es weiter“ zum Untersuchen von Kurven. */
import type { NextTexts } from '@core/learning/generator/next';
import type { CalculatorKind } from '@core/plugin/types';

const r = String.raw;
export const CURVE_USES: Readonly<Record<string, string>> = {
  'df.extrema': 'Wo ist ein Balken am stärksten belastet, wann ist der Gewinn am größten? Immer sucht man Stellen mit Steigung 0.',
  'df.curvature': 'Die Krümmung einer Biegelinie verrät das Biegemoment. Am Wendepunkt wechselt die Seite, auf der das Material gezogen wird.',
  'df.match': 'Messkurven lesen: Aus dem Geschwindigkeitsverlauf erkennst du, wann ein Fahrzeug bremst und wo es umkehrt.',
  'df.discussion': 'Eine Formel im Kopf skizzieren, bevor du dem Computer glaubst. So fallen Tippfehler sofort auf.',
  'df.optimize': 'Wenig Material, viel Volumen, geringe Kosten: Auslegen heißt fast immer, ein Minimum oder Maximum zu suchen.',
  'df.fitting': 'Straßen, Rutschen und Nockenprofile werden durch Punkte und Steigungen festgelegt. Daraus entsteht die Funktion.',
  'df.taylor': 'Aus sin, e und Wurzel wird ein Polynom, mit dem man leicht weiterrechnet. So entsteht auch die Pendelformel.',
  'df.taylor-error': 'Eine Näherung ist nur etwas wert, wenn du weißt, wie falsch sie höchstens ist.',
  'df.smooth': 'Ein Knick in der Bahn ist ein Stoß in der Maschine. Glatte Übergänge schonen Lager und Fahrgäste.',
};
export const CURVE_NEXT: NextTexts = {
  'extrema-points': r`Mit Hoch- und Tiefpunkt kannst du die Kurve schon grob zeichnen: Dazwischen läuft sie nur in eine Richtung. In einer Sachaufgabe steht hier das Beste oder das Schlechteste, das erreichbar ist.`,
  'monotone-choice': r`Aus steigenden und fallenden Stücken ergeben sich die Gipfel und Täler von selbst: Erst hinauf, dann hinunter heißt Hochpunkt. Dafür brauchst du die zweite Ableitung nicht einmal.`,
  'extrema-check': r`Erst jetzt darfst du sagen, was an der Stelle liegt. Danach setzt du sie in f ein und bekommst die Höhe.`,
  'inflection-point': r`Am Wendepunkt ist die Kurve am steilsten oder am flachsten. Bei einem Wachstum ist das der Augenblick, in dem es am schnellsten geht. Danach wird es wieder langsamer.`,
  'curvature-choice': r`Die Krümmung sagt dir, auf welcher Seite der Tangente die Kurve liegt: bei einer Schale darüber, bei einer Kuppe darunter. So weißt du, ob eine Schätzung mit der Tangente zu klein oder zu groß ist.`,
  'graph-match': r`Dasselbe geht mit Messkurven: Aus dem Weg eines Fahrzeugs liest du sein Tempo ab, aus dem Tempo die Beschleunigung. Such zuerst die waagerechten Stellen, die sind am sichersten.`,
  'graph-read': r`So liest du aus einer Tempokurve, wann ein Fahrzeug umkehrt: dort, wo sie die Achse schneidet. Wie hoch f liegt, verrät f′ nicht. Dafür brauchst du noch einen Punkt.`,
  'curve-study': r`Trag die Punkte in ein Achsenkreuz ein und verbinde sie. Der Wendepunkt sagt dir, wo die Krümmung wechselt. Passt das Bild nicht zusammen, steckt irgendwo ein Rechenfehler.`,
  'curve-behaviour': r`Mit Symmetrie sparst du dir die halbe Rechnung. Der Verlauf ganz außen zeigt, ob ein Hochpunkt wirklich der höchste Punkt ist oder ob es weiter draußen noch höher geht.`,
  'optimize-value': r`Prüfe zum Schluss zwei Dinge: Passt die Zahl zur Aufgabe, also keine negative Länge? Und ist ein Rand vielleicht noch besser? Erst dann ist die Antwort fertig.`,
  'optimize-boundary': r`In der Technik ist x fast immer begrenzt, durch Platz, Temperatur oder Drehzahl. Oft liegt das Beste genau an dieser Grenze. Dann lohnt es sich, über die Grenze nachzudenken.`,
  'optimize-setup': r`Die Zielfunktion ist die halbe Miete. Jetzt nur noch ableiten, gleich 0 setzen und prüfen. Setz vorher eine einfache Zahl ein und schau, ob etwas Sinnvolles herauskommt.`,
  'fit-curve': r`Mach die Probe mit allen Angaben aus der Aufgabe, auch mit der Steigung. Danach kannst du die Funktion überall ausrechnen, auch zwischen den gegebenen Punkten.`,
  'fit-conditions': r`Zähl nach: Für ein Polynom dritten Grades brauchst du vier Gleichungen, für eine Parabel drei. Hast du genug, bleibt nur noch ein Gleichungssystem.`,
  'taylor-coefficients': r`Nah an der Stelle darfst du jetzt mit dem Polynom rechnen: einsetzen, ableiten, Nullstellen suchen, alles viel leichter. Je weiter du dich entfernst, desto ungenauer wird es.`,
  'taylor-value': r`So arbeiten auch Rechner im Inneren: Sie addieren wenige Potenzen. Vergleiche mit dem genauen Wert, dann siehst du, wie schnell der Fehler wächst, wenn x größer wird.`,
  'taylor-match': r`Diese drei Reihen lohnen sich auswendig. Aus ihnen baust du andere, indem du etwas für x einsetzt oder mit x malnimmst, ganz ohne neue Ableitungen.`,
  'taylor-error': r`Vergleiche den Fehler mit dem, was du brauchst. Ist deine Messung nur auf ein Hundertstel genau, reicht eine Näherung mit einem Tausendstel Fehler völlig.`,
  'taylor-series': r`Erkennst du eine Reihe, kennst du ihren Wert sofort. Achte darauf, für welche x sie gilt. Außerhalb wachsen die Glieder, und das Ergebnis ist Unsinn.`,
  'smooth-join': r`Genau so werden Kurven zusammengesetzt, etwa bei Schriften, Straßen und Rutschen. Soll auch die Krümmung passen, kommt eine dritte Gleichung mit der zweiten Ableitung dazu.`,
  'smooth-check': r`Prüf immer in dieser Reihenfolge: erst die Höhe, dann die Steigung. Hat ein Verlauf einen Knick, springt sein Tempo dort, und in einer Maschine gibt das einen Ruck.`,
};
const ids = (kind: CalculatorKind, ...xs: string[]) => xs.map((id) => [`df.${id}`, kind] as const);
export const CURVE_CALCULATOR: Readonly<Record<string, CalculatorKind>> = Object.fromEntries([
  ...ids('value', 'extrema-points', 'inflection-point', 'graph-read', 'curve-study', 'optimize-value', 'optimize-boundary', 'fit-curve', 'taylor-coefficients', 'taylor-value', 'taylor-error', 'smooth-join'),
  ...ids('none', 'monotone-choice', 'extrema-check', 'curvature-choice', 'graph-match', 'curve-behaviour', 'optimize-setup', 'fit-conditions', 'taylor-match', 'taylor-series', 'smooth-check'),
]);
