/** „So geht es weiter“ */
import type { NextTexts } from '@core/learning/generator/next';

const r = String.raw;
export const TF_NEXT: NextTexts = {
  'laplace-lines': r`In der s-Welt wird aus einer Differenzialgleichung eine gewöhnliche Gleichung. Dieses Bild setzt du dort ein, löst nach Y auf und übersetzt am Ende zurück.`,
  'laplace-match': r`Erkennst du die Bilder auf einen Blick, brauchst du die Tafel nur noch zur Kontrolle. Rückwärts gelesen sind es dieselben Paare.`,
  'laplace-ends': r`Damit prüfst du jede Lösung in zehn Sekunden: Startet sie, wo sie soll, und landet sie auf dem erwarteten Endwert? Für den Endwert müssen alle Pole links von 0 liegen, außer dem einen bei 0.`,
  'inverse-lines': r`Setz t = 0 ein und prüf den Anfangswert. Die e-Funktionen sagen dir, wie schnell alles abklingt: Bei \(e^{-5t}\) ist nach einer Sekunde praktisch nichts mehr davon da.`,
  'inverse-cover': r`Jeder der kleinen Brüche steht in der Tafel. Zu \(\frac{A}{s+3}\) gehört \(A\cdot e^{-3t}\), und schon hast du die Lösung.`,
  'laplace-derivative': r`Setz das für jede Ableitung in deiner Gleichung ein. Danach ist keine Ableitung mehr übrig, und du kannst Y ausklammern.`,
  'ode-image': r`Jetzt in Partialbrüche zerlegen und zurückübersetzen. Die Nullstellen des Nenners kennst du schon als Lösungen der charakteristischen Gleichung.`,
  'ode-laplace': r`Mach die Probe: Anfangswert einsetzen, einmal ableiten, in die Gleichung stecken. Der Summand ohne e-Funktion ist der Endzustand.`,
  'transfer-rc': r`Mit T weißt du, wie träge die Schaltung ist, mit der Grenzfrequenz, welche Töne sie durchlässt. Ein größerer Kondensator macht sie langsamer und glättet stärker.`,
  'transfer-read': r`K sagt dir den Endwert, T das Tempo: Nach T sind 63 % erreicht, nach 3 T schon 95 %. Damit kannst du die Sprungantwort zeichnen, ohne weiterzurechnen.`,
  'transfer-chain': r`Jetzt kannst du ganze Anlagen aus Kästchen zusammensetzen. Ein größeres K macht den Regelkreis schneller und genauer, aber irgendwann schwingt er.`,
  'transfer-stable': r`Vor jedem Einschalten schaut man zuerst auf die Pole. Liegt einer rechts von 0, änderst du den Regler, bevor etwas kaputtgeht.`,
  'series-frequency': r`Alle Linien im Spektrum liegen auf diesen Vielfachen. Findest du dazwischen eine Linie, kommt sie von woanders, zum Beispiel vom Stromnetz bei 50 Hz.`,
  'series-mean': r`Der Mittelwert ist das, was ein träges Messgerät oder ein Motor davon merkt. Der Rest sind die Wellen, die obendrauf schwingen.`,
  'series-square': r`Mit den \(b_n\) kannst du das Rechteck nachbauen, je mehr Wellen, desto kantiger. Probier es im Lab „Einen Ton bauen“ aus.`,
  'series-saw': r`Die Stärken der Linien verraten die Form: Fallen sie wie 1 durch n, hat die Kurve Sprünge. Fallen sie wie 1 durch n², hat sie nur Knicke.`,
  'symmetry-pick': r`Du musst jetzt nur noch die Hälfte der Integrale rechnen. Oft lohnt es sich sogar, den Nullpunkt so zu verschieben, dass die Kurve symmetrisch wird.`,
  'symmetry-count': r`Rechne nur die Koeffizienten, die übrig sind, und nur über eine halbe Periode. Das Ergebnis nimmst du mal 2.`,
  'spectrum-read': r`Der Grundton sagt dir die Drehzahl oder die Tonhöhe. Die stärkste Linie sagt dir, wo es am meisten bringt, zu dämpfen.`,
  'spectrum-amplitude': r`Trag A als Linie bei dieser Frequenz ein. So entsteht aus allen Paaren a und b das ganze Spektrum. Der Winkel wird gebraucht, wenn du das Signal wieder zusammenbauen willst.`,
  'spectrum-distortion': r`Ist der Wert zu hoch, suchst du die stärkste Oberwelle und filterst sie heraus. Alles andere fällt unter der Wurzel kaum ins Gewicht.`,
  'pulse-spectrum': r`Bis zur ersten Nullstelle steckt fast alles, was der Impuls enthält. So breit muss der Kanal sein, durch den er passen soll.`,
  'pulse-rules': r`Diese Regeln ersparen dir fast jedes Integral: Du startest mit einem bekannten Impuls und verschiebst, streckst oder modulierst ihn nur.`,
  'decay-spectrum': r`Das ist dieselbe Formel wie beim RC-Glied. Aus der gemessenen Breite der Linie kannst du deshalb rückwärts die Dämpfung ausrechnen.`,
  'dft-four': r`Trag die Beträge über k auf, fertig ist das Spektrum. Mit 1024 statt 4 Werten macht das der Computer mit der FFT, die Rechnung bleibt dieselbe.`,
  'dft-bins': r`Jetzt kannst du die Achse unter dem Spektrum richtig beschriften. Liegt dein Ton zwischen zwei Linien, miss länger, dann rücken sie enger zusammen.`,
  'dft-alias': r`Miss mindestens doppelt so oft wie die höchste vorkommende Frequenz, besser zweieinhalbmal so oft. Musik auf CD wird deshalb 44 100-mal je Sekunde gemessen.`,
};
