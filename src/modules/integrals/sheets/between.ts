/** Themenkarte Fläche zwischen Kurven, Mittelwert, Arbeit. */
import { analogy, box, faded, h, law, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { IT, itLaw as L, itSkill as S } from '../ids';

const r = String.raw;

export const BETWEEN_SHEET = sheet({
  id: 'it/between',
  moduleId: IT,
  title: 'Zwischen zwei Kurven, Mittelwert, Arbeit',
  icon: '🍃',
  minutes: 13,
  skills: [S('between'), S('mean')],
  lead: r`Mit dem Integral kannst du jetzt richtig etwas anfangen. Du rechnest Flächen aus, die oben und unten krumm sind, findest den Durchschnitt einer Größe, die sich ständig ändert, und weißt, wie viel Arbeit in einer gespannten Feder steckt.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Ein Laubblatt mit dem Lineal ausmessen',
        r`Leg ein Laubblatt auf Karopapier. Es hat oben einen Rand und unten einen, beide krumm. An jeder Stelle misst du nur eins: **wie hoch ist das Blatt hier?** Also oberer Rand minus unterer Rand. Machst du das in lauter schmalen Streifen und zählst alles zusammen, hast du die Fläche des Blatts. Wo es auf dem Papier liegt, ist dabei völlig egal.`,
        [
          ['oberer Rand', r`\(f(x)\)`],
          ['unterer Rand', r`\(g(x)\)`],
          ['Höhe an einer Stelle', r`\(f(x)-g(x)\)`],
          ['Stiel und Spitze', 'die Schnittstellen'],
        ],
        r`Bei einem Blatt siehst du, wo oben ist. Bei zwei Formeln musst du eine Stelle dazwischen einsetzen.`,
      ),
      p(r`**Das musst du schon können:** ein bestimmtes Integral ausrechnen, siehe [[it/definite|Integral mit Grenzen]].`),
    ]),
    sec('between', 'Deckel minus Boden', [
      p(r`Wie groß ist die Fläche zwischen der Geraden \(y=x\) und der Parabel \(y=x^2\)?`),
      steps('1. Wo schneiden sie sich?', [r`x=x^2`, r`x-x^2=0`, r`x(1-x)=0`, r`x=0\lor x=1`]),
      p(r`**2. Welche liegt oben?** Setz ½ ein: Die Gerade hat dort die Höhe ½, die Parabel nur ¼. Die Gerade ist der Deckel.`),
      steps('3. Abstand integrieren', [r`\int_0^1(x-x^2)\,dx`, r`\left[\frac{x^2}{2}-\frac{x^3}{3}\right]_0^1`, r`\frac{1}{2}-\frac{1}{3}`, r`\frac{1}{6}`]),
      law(r`A=\int_{x_1}^{x_2}(f(x)-g(x))\,dx`, L('between'), undefined, r`\int_0^1(x-x^2)\,dx=\frac{1}{6}`),
      warn(r`Kommt etwas Negatives heraus, hast du Deckel und Boden vertauscht. Dann rechne nicht neu, sondern lass einfach das Minus weg. Kreuzen sich die Kurven dazwischen noch einmal, musst du dort teilen.`),
      p(r`Ob die Fläche über oder unter der x-Achse liegt, spielt keine Rolle. Schiebst du beide Kurven um 100 nach oben, hebt sich die 100 beim Abziehen weg.`),
    ], S('between')),
    sec('mean', 'Der Mittelwert', [
      p(r`Der Durchschnitt von drei Zahlen ist Summe durch Anzahl. Bei einer Kurve hast du unendlich viele Werte. Aus der Summe wird das Integral, aus der Anzahl die **Breite**.`),
      show(r`\overline{f}=\frac{1}{b-a}\int_a^b f(x)\,dx`, L('mean')),
      steps(r`Mittelwert von \(x^2\) zwischen 0 und 3`, [r`\frac{1}{3}\cdot\int_0^3x^2\,dx`, r`\frac{1}{3}\cdot 9`, r`3`]),
      p(r`Stell dir die Fläche als Wasser in einem schmalen Becken vor. Glättet sich die Oberfläche, steht das Wasser überall gleich hoch. Diese Höhe ist der Mittelwert, hier 3.`),
      tip(r`Der Mittelwert liegt immer zwischen dem kleinsten und dem größten Wert. Hier zwischen 0 und 9. Er ist aber meist **nicht** die Mitte davon, denn \(x^2\) bleibt lange klein.`),
    ], S('mean')),
    sec('work', 'Arbeit, Weg, Menge', [
      p(r`Immer wenn du „Größe mal Strecke“ oder „Größe mal Zeit“ rechnen würdest, die Größe sich aber unterwegs ändert, brauchst du ein Integral.`),
      table(['Bleibt gleich', 'Ändert sich', 'Ergebnis'], ['Kraft mal Weg', r`\(\int F(s)\,ds\)`, 'Arbeit'], ['Tempo mal Zeit', r`\(\int v(t)\,dt\)`, 'Weg'], ['Zufluss mal Zeit', r`\(\int f(t)\,dt\)`, 'Menge'], ['Leistung mal Zeit', r`\(\int P(t)\,dt\)`, 'Energie']),
      h('Die Feder'),
      p(r`Eine Feder zieht umso stärker, je weiter du sie dehnst, zum Beispiel mit \(6s\) Newton bei s Zentimetern. Bis 4 cm kostet das:`),
      steps('Arbeit beim Spannen (in Ncm)', [r`\int_0^46s\,ds`, r`3\cdot 4^2`, r`48`]),
      p(r`Am Ende ziehst du mit 24 N. Wer 24 mal 4 rechnet, kommt auf das Doppelte, denn am Anfang ging es ja viel leichter.`),
    ], S('mean')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`A=\int_0^1(x^2-x)\,dx`, r`\int_0^1(x^2-x)\,dx=\frac{1}{6}`, r`Hier kommt \(-\frac{1}{6}\) heraus. Oben liegt die Gerade.`, r`\int_0^1(x-x^2)\,dx=\frac{1}{6}`),
      wrong(r`\overline{f}=\int_0^3 x^2\,dx`, r`\int_0^3x^2\,dx=3`, r`9 ist die ganze Fläche. Teile noch durch die Breite 3.`, r`\frac{1}{3}\cdot\int_0^3x^2\,dx=3`),
      ul(r`Beim Mittelwert durch 2 teilen statt durch die Breite.`, r`Eine Klammer vergessen: \(f(x)-(3x-2)\), nicht \(f(x)-3x-2\).`, r`Bei der Feder von \(s_1\) bis \(s_2\) den Unterschied quadrieren. Quadriere jede Grenze für sich.`),
    ]),
  ],
  everyday: [
    life({ icon: '🌷', title: 'Ein Beet zwischen zwei Wegen', situation: r`Im Park führt ein gerader Weg entlang \(y=x\), ein zweiter macht einen Bogen entlang \(y=4x-x^2\), beides in Metern. Dazwischen soll ein Blumenbeet angelegt werden. Auf jeden Quadratmeter kommen 16 Tulpen. Wie viele werden gebraucht?`, model: r`Schnittstellen: \(4x-x^2=x\) ergibt 0 und 3. Oben liegt der Bogen, der Abstand ist \(3x-x^2\).`, calc: { 'Fläche': [r`\int_0^3(3x-x^2)\,dx`, r`\frac{3\cdot 3^2}{2}-\frac{3^3}{3}`, r`4{,}5`], 'Tulpen': [r`16\cdot 4{,}5`, r`72`] }, result: r`Das Beet hat **4,5 m²**, es braucht **72 Tulpen**.`, insight: r`Der größte Abstand liegt in der Mitte bei 1,5 und ist 2,25 m. Zwei Drittel von 3 mal 2,25 sind 4,5. So kontrollierst du eine Fläche zwischen Parabel und Gerade im Kopf.` }),
    life({ icon: '🌡️', title: 'Wie warm war es im Durchschnitt?', situation: r`An einem Frühlingstag war es um Mitternacht 2 °C, mittags 20 °C und um Mitternacht wieder 2 °C. Dazwischen passt \(-\frac{t^2}{8}+3t+2\), t in Stunden. Die Heizkostenabrechnung braucht die mittlere Temperatur. Ist das einfach die Mitte, also 11 °C?`, model: r`Integral von 0 bis 24, geteilt durch 24. Stammfunktion \(-\frac{t^3}{24}+\frac{3t^2}{2}+2t\).`, calc: [r`\frac{1}{24}\cdot\int_0^{24}(-\frac{t^2}{8}+3t+2)\,dt`, r`\frac{1}{24}\cdot(-576+864+48)`, r`\frac{336}{24}`, r`14`], result: r`Im Mittel waren es **14 °C**, nicht 11.`, insight: r`Es war eben länger warm als kalt. Wetterdienste machen es genauso, nur mit Messwerten jede Stunde statt mit einer Formel. Je öfter sie messen, desto näher kommen sie an das Integral.` }),
    life({ icon: '💪', title: 'Das Fitnessband', situation: r`Ein Gummiband zieht mit 400 Newton je Meter, bei s Metern Dehnung also mit \(400s\). Du ziehst es 50 cm auseinander, 20-mal hintereinander. Wie viel Arbeit leistest du?`, model: r`Einmal ziehen ist \(\int_0^{0{,}5}400s\,ds\), das Ergebnis hat die Einheit Joule.`, calc: { 'Einmal ziehen': [r`\int_0^{0{,}5}400s\,ds`, r`200\cdot 0{,}5^2`, r`50`], '20-mal': [r`20\cdot 50`, r`1000`] }, result: r`Einmal sind es **50 Joule**, zusammen **1000 Joule**.`, insight: r`Ziehst du nur halb so weit, kostet es nicht die Hälfte, sondern ein Viertel. Die letzten Zentimeter sind die schweren, das merkst du auch.` }),
  ],
  engineering: [
    life({ icon: '✈️', title: 'Querschnitt eines Flügels', situation: r`Das Profil eines Modellflügels ist 4 dm lang. Die Oberseite folgt \(\frac{x(4-x)}{2}\), die Unterseite \(\frac{x(4-x)}{8}\), in Dezimetern. Für den Schaumkern braucht die Werkstatt den Querschnitt. Der Flügel ist 10 dm lang.`, model: r`Beide Kurven treffen sich bei 0 und 4. Abstand: \(\frac{3}{8}x(4-x)=\frac{3}{2}x-\frac{3}{8}x^2\).`, calc: { 'Querschnitt': [r`\int_0^4(\frac{3}{2}x-\frac{3}{8}x^2)\,dx`, r`\frac{3\cdot 4^2}{4}-\frac{4^3}{8}`, r`4`], 'Volumen': [r`4\cdot 10`, r`40`] }, result: r`Der Querschnitt ist **4 dm²**, der Kern hat **40 dm³**, also 40 Liter Schaum.`, insight: r`Querschnitt mal Länge ist der Weg zu jedem Strangprofil: Aluleisten, Dichtungen, Schienen. Mal Dichte hast du gleich das Gewicht.` }),
    life({ icon: '🔦', title: 'Gleichrichter: Was kommt im Mittel an?', situation: r`Ein Netzteil klappt die negativen Halbwellen des Wechselstroms nach oben. Übrig bleibt eine Kette von Sinusbögen mit der Höhe 10 Volt. Das Messgerät zeigt den Mittelwert an. Welche Zahl muss dort stehen?`, model: r`Es genügt ein Bogen von 0 bis π: \(\frac{1}{\pi}\int_0^{\pi}10\sin x\,dx\).`, calc: [r`\frac{1}{\pi}\cdot\int_0^{\pi}10\sin(x)\,dx`, r`\frac{1}{\pi}\cdot 20`, r`\frac{20}{\pi} # # 6.37`], result: r`Das Gerät zeigt etwa **6,4 Volt**.`, insight: r`Merk dir die 64 %: So hoch ist ein Sinusbogen im Mittel. Ohne Gleichrichter wäre der Mittelwert über eine ganze Schwingung 0, denn die beiden Hälften heben sich auf.` }),
    life({ icon: '🔩', title: 'Ventilfeder im Motor', situation: r`Eine Ventilfeder hat 40 Newton je Millimeter. Sie ist beim Einbau schon 5 mm zusammengedrückt, beim Öffnen des Ventils werden es 15 mm. Wie viel Arbeit muss die Nockenwelle dafür jedes Mal aufbringen?`, model: r`Von 5 bis 15 integrieren, nicht von 0 bis 10: \(\int_5^{15}40s\,ds\). Das Ergebnis steht in Newtonmillimetern, 1000 davon sind 1 Joule.`, calc: { 'Arbeit in Nmm': [r`\int_5^{15}40s\,ds`, r`20\cdot 15^2-20\cdot 5^2`, r`4500-500`, r`4000`] }, result: r`**4000 Nmm**, das sind **4 Joule** je Öffnung.`, insight: r`Von 0 bis 10 wären es nur 2 Joule. Die Vorspannung verdoppelt hier die Arbeit. Dafür schließt das Ventil sicher. Bei 3000 Umdrehungen je Minute öffnet es 25-mal in der Sekunde, das sind 100 Watt.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Fläche zwischen \(y=4\) und \(y=x^2\), Schnittstellen −2 und 2.`, 1, [r`\int_{-2}^{2}(4-x^2)\,dx`, r`(8-\frac{8}{3})-(-8+\frac{8}{3})`, r`\frac{32}{3}`]),
    faded('Zwei Zeilen fehlen', r`Mittelwert von \(6x\) zwischen 1 und 5.`, 2, [r`\frac{1}{5-1}\cdot\int_1^56x\,dx`, r`\frac{1}{4}\cdot(3\cdot 5^2-3\cdot 1^2)`, r`\frac{72}{4}`, r`18`]),
    faded('Drei Zeilen fehlen', r`Eine Feder mit \(10s\) Newton wird von 2 cm auf 6 cm gespannt. Wie groß ist die Arbeit in Ncm?`, 3, [r`\int_2^610s\,ds`, r`\left[5s^2\right]_2^6`, r`180-20`, r`160`]),
  ],
  quiz: quiz(
    [r`Bei welcher positiven Stelle schneiden sich \(y=5x\) und \(y=x^2\)?`, r`5`, r`5\cdot 5=5^2`, r`5`],
    [r`Das Integral von f zwischen 2 und 8 ist 42. Wie groß ist der Mittelwert?`, r`7`, r`\frac{42}{8-2}=7`, r`7`],
    [r`Wie groß ist die Fläche zwischen \(y=x\) und \(y=x^2\)? Gib einen Bruch an.`, r`\frac{1}{6}`, r`\int_0^1(x-x^2)\,dx=\frac{1}{6}`, r`1/6`],
    [r`Eine Feder wird doppelt so weit gedehnt. Wie viel mal so groß ist die Arbeit?`, r`4`, r`2^2=4`, r`4`],
    [r`Bei der Fläche zwischen zwei Kurven kommt −3 heraus. Was ist passiert?`, r`\text{oben und unten vertauscht}`, '', r`? oben und unten vertauscht / die Fläche ist negativ / es gibt keine Fläche`],
  ),
  summary: [
    box(r`A=\int_{x_1}^{x_2}(\text{oben}-\text{unten})\,dx`, r`\overline{f}=\frac{\text{Integral}}{\text{Breite}}`, r`W=\int F(s)\,ds`),
    ol('Gleichsetzen: Schnittstellen.', 'Eine Stelle dazwischen: Wer ist oben?', 'Abstand integrieren.'),
  ],
});
