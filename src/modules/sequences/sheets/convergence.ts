/** Themenkarte Konvergenzkriterien und Potenzreihen. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { SQ, sqLaw as L, sqSkill as S } from '../ids';

const r = String.raw;

export const CONVERGENCE_SHEET = sheet({
  id: 'sq/convergence',
  moduleId: SQ,
  title: 'Hat die Reihe einen festen Wert?',
  icon: '🧱',
  minutes: 15,
  skills: [S('ratio-test'), S('leibniz'), S('power-series')],
  lead: r`Bei der geometrischen Reihe war es einfach: Faktor unter 1, dann gibt es einen festen Wert. Und bei allen anderen? Dafür reichen vier Fragen, die du immer in derselben Reihenfolge stellst.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Der Bücherturm',
        r`Du stapelst Bücher und willst wissen, ob der Turm je durch die Zimmerdecke stößt. Sind alle Bücher gleich dick, ist die Sache klar: Irgendwann ist die Decke erreicht. Also müssen die Bücher **immer dünner** werden. Aber reicht das? Werden sie nur gemächlich dünner, wächst der Turm trotzdem durch jede Decke. Werden sie schnell genug dünner, bleibt er für immer darunter.`,
        [
          ['Dicke des Buchs Nummer n', r`der Summand \(a_n\)`],
          ['Höhe des Turms nach n Büchern', 'die Teilsumme'],
          ['der Turm bleibt unter einer Höhe', 'die Reihe hat einen festen Wert, sie konvergiert'],
          ['er wächst durch jede Decke', 'sie divergiert'],
        ],
        r`Bücher haben immer eine positive Dicke. Summanden dürfen auch negativ sein, dann geht es im Turm abwechselnd hinauf und hinunter.`,
      ),
      p(r`**Das musst du schon können:** Grenzwerte, siehe [[sq/limits|Wohin läuft die Folge?]], und die geometrische Reihe, siehe [[sq/series|Summen]].`),
    ]),
    sec('null', 'Frage 1: Werden die Summanden null?', [
      p(r`Gehen die Summanden **nicht** gegen 0, bist du fertig: Es gibt keinen festen Wert. Bei \(\frac{n}{n+1}\) zählst du auf Dauer immer wieder fast 1 dazu.`),
      show(r`\text{fester Wert}\ \Rightarrow\ a_n\to 0`, L('null-sequence')),
      h('Warum die Umkehrung nicht stimmt'),
      p(r`Bei \(1+\frac12+\frac13+\frac14+\ldots\) gehen die Summanden gegen 0. Trotzdem wächst die Summe über jede Zahl hinaus. Man sieht es, wenn man Blöcke bildet:`),
      table(['Block', 'Summanden', 'zusammen'], ['1', r`\(\frac13+\frac14\)`, r`mehr als \(\frac14+\frac14=\frac12\)`], ['2', r`\(\frac15\) bis \(\frac18\)`, r`mehr als \(\frac12\)`], ['3', r`\(\frac19\) bis \(\frac1{16}\)`, r`mehr als \(\frac12\)`]),
      p(r`Jeder Block bringt mehr als ½, und es kommen immer neue. Diese Reihe heißt **harmonische Reihe**. Merk sie dir, sie ist das wichtigste Gegenbeispiel.`),
    ], S('ratio-test')),
    sec('ratio', 'Frage 2: Was sagt der Quotient?', [
      p(r`Teile das **nächste** Glied durch das **jetzige**. Bei einer geometrischen Reihe kommt immer derselbe Faktor heraus. Bei anderen Reihen ändert er sich, nähert sich aber oft einer Zahl L. Dann verhält sich die Reihe auf Dauer wie eine geometrische mit dem Faktor L.`),
      steps(r`Beispiel \(\frac{n}{2^n}\)`, [r`\frac{n+1}{2\cdot 2^n}\cdot\frac{2^n}{n} # nächstes Glied mal Kehrwert des jetzigen`, r`\frac{n+1}{2n} # gekürzt`, r`\frac{1}{2}+\frac{1}{2n} # geht gegen ½`]),
      show(r`L<1\Rightarrow\text{fester Wert}\qquad L>1\Rightarrow\text{keiner}`, L('ratio-test')),
      warn(r`Kommt genau 1 heraus, sagt das Kriterium **nichts**. Das passiert bei allen Brüchen, in denen nur Potenzen von n stehen. Dann hilft Frage 3 oder 4.`),
      tip(r`Der Quotient lohnt sich immer, wenn n in der Hochzahl steht, wie bei \(2^n\).`),
    ], S('ratio-test')),
    sec('compare', 'Frage 3 und 4: Vergleichen und Vorzeichen', [
      h('Vergleichen'),
      p(r`Ist jeder Summand kleiner als der einer Reihe mit festem Wert, hat auch deine Reihe einen. Ist jeder größer als der einer Reihe, die ohne Ende wächst, wächst auch deine.`),
      table(['Vergleichsreihe', 'fester Wert?'], [r`\(\frac1n\)`, 'nein'], [r`\(\frac1{n^2}\), \(\frac1{n^3}\)`, 'ja'], [r`\(q^n\) mit \(0<q<1\)`, 'ja']),
      h('Wechselndes Vorzeichen'),
      p(r`\(1-\frac12+\frac13-\frac14+\ldots\) geht vor, zurück, vor, zurück, und jeder Schritt ist kürzer als der davor. Die Teilsummen schließen den Wert immer enger ein, wie ein auspendelndes Pendel.`),
      show(r`1-\frac12+\frac13-\frac14+\ldots\ \text{hat einen festen Wert}`, L('leibniz')),
      p(r`Das Schöne daran: Hörst du auf, ist dein Fehler höchstens so groß wie der **erste weggelassene Summand**. Nach 99 Summanden also höchstens \(\frac{1}{100}\).`),
    ], S('leibniz')),
    sec('power', 'Potenzreihen: Für welche x klappt es?', [
      p(r`Eine **Potenzreihe** ist ein Polynom, das nie aufhört: \(1+x+x^2+x^3+\ldots\) Für x = ½ hat sie den Wert 2, für x = 3 wächst sie ohne Ende. Es kommt also auf x an.`),
      p(r`Nimm \(\sum\frac{x^n}{3^n}\). Das ist \(\left(\frac{x}{3}\right)^n\), eine geometrische Reihe mit dem Faktor \(\frac x3\). Er muss unter 1 liegen, also muss x zwischen −3 und 3 liegen. Die 3 heißt **Konvergenzradius** R.`),
      show(r`R=\frac{1}{L}`, L('radius')),
      p(r`L ist der Quotient der Vorzahlen für große n. Hier ist er \(\frac13\), der Kehrwert ist 3. Werden die Vorzahlen schnell größer, wie bei \(3^n x^n\), ist der Radius klein, nämlich \(\frac13\).`),
      ol('Quotienten der Vorzahlen bilden.', 'n groß werden lassen, Kehrwert nehmen: Das ist R.', 'Die beiden Ränder einzeln einsetzen und mit Frage 1 bis 4 prüfen.'),
      p(r`**Wofür?** Sinus, e-Funktion und Logarithmus lassen sich als Potenzreihe schreiben. So rechnet ein Computer Funktionen aus, der eigentlich nur addieren und malnehmen kann.`),
    ], S('power-series')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\sum 3^n x^n:\ R=3`, r`3\cdot\frac{1}{3}=3`, r`Setz x = 1 ein: 3 + 9 + 27 + … wächst ohne Ende, obwohl 1 kleiner ist als 3. Der Radius ist der Kehrwert.`, r`3\cdot\frac{1}{3}=1`, undefined, r`R=\frac{1}{3}`),
      ul(r`„Die Summanden gehen gegen 0, also gibt es einen festen Wert.“ Bei \(\frac1n\) stimmt das nicht.`, r`Den Quotienten umdrehen. Oben steht immer das nächste Glied, also das mit n + 1.`, r`Beim Quotienten 1 trotzdem etwas behaupten. Er sagt dann nichts.`),
    ]),
  ],
  everyday: [
    life({ icon: '🐌', title: 'Die Schnecke auf dem Gummiband', situation: r`Ein altes Rätsel: Eine Schnecke kriecht auf einem 1 m langen Gummiband jeden Tag 1 cm. In jeder Nacht wird das Band um einen ganzen Meter länger gezogen, und zwar überall gleichmäßig. Die Schnecke wird dabei mitgenommen. Kommt sie je ans Ende? Es sieht hoffnungslos aus, das Ziel rückt ja jeden Tag viel weiter weg.`, model: r`Rechne in Anteilen des Bandes. Am ersten Tag schafft sie \(\frac{1}{100}\) vom Band, am zweiten \(\frac{1}{200}\), am dritten \(\frac{1}{300}\). Der Anteil geht durch das Dehnen nicht verloren.`, calc: { 'Anteil nach 3 Tagen': [r`\frac{1}{100}\cdot\left(1+\frac{1}{2}+\frac{1}{3}\right)`, r`\frac{1}{100}\cdot\frac{11}{6}`, r`\frac{11}{600} # # 0.0183`] }, result: r`Sie **kommt an**. In der Klammer steht die harmonische Reihe, und die wird irgendwann größer als 100.`, insight: r`„Irgendwann“ ist hier sehr spät: Es dauert unvorstellbar viele Tage, eine Zahl mit über 40 Stellen. Die Reihe wächst ohne Ende, aber unglaublich langsam. Deshalb kann man ihr das am Rechner nicht ansehen.` }),
    life({ icon: '🍕', title: 'Pizza unter Freunden', situation: r`Fünf Freunde teilen sich eine Pizza, haben aber kein gutes Augenmaß. Sie schneiden sie in sechs gleiche Teile, jeder nimmt eines, eines bleibt übrig. Das übrige Stück schneiden sie wieder in sechs Teile, und so weiter. Bekommt am Ende jeder genau ein Fünftel?`, model: r`Jeder bekommt \(\frac{1}{6}+\frac{1}{36}+\frac{1}{216}+\ldots\). Das ist eine geometrische Reihe mit dem Quotienten \(\frac{1}{6}\).`, calc: [r`\frac{\frac{1}{6}}{1-\frac{1}{6}}`, r`\frac{\frac{1}{6}}{\frac{5}{6}}`, r`\frac{1}{5}`], result: r`Ja, jeder bekommt **genau ein Fünftel**.`, insight: r`Schon nach zwei Runden fehlt nur noch ein Krümel: Übrig ist dann ein Sechsunddreißigstel der Pizza, für alle zusammen.` }),
    life({ icon: '🎧', title: 'Echo in der Tiefgarage', situation: r`Du klatschst in einer leeren Tiefgarage. Der Schall läuft zwischen den Wänden hin und her, und bei jedem Hin und Her kommt nur noch ein Fünftel der Stärke zurück. In Gedanken gibt es unendlich viele Echos. Wird es dadurch unendlich laut?`, model: r`Die Stärken sind \(1,\ \frac15,\ \frac1{25}\) und so weiter. Der Quotient ist immer \(\frac15\), also unter 1.`, calc: [r`\frac{1}{1-\frac{1}{5}}`, r`\frac{5}{4}`], result: r`Alles zusammen ist nur **1,25-mal** so stark wie dein Klatschen allein.`, insight: r`Hätte die Wand gar keine Verluste, wäre der Quotient 1. Dann würde es mit jedem Ton lauter. Das kennst du vom Pfeifen, wenn ein Mikrofon zu nah am Lautsprecher steht.` }),
  ],
  engineering: [
    life({ icon: '🔊', title: 'Regler, der sich aufschaukelt', situation: r`Eine Lageregelung reagiert auf jeden Fehler mit einer Korrektur. Leider schießt sie jedes Mal über das Ziel hinaus, und die nächste Korrektur geht in die andere Richtung. Die erste Korrektur beträgt 12 mm. Bei schwacher Einstellung ist jede Korrektur halb so groß wie die vorige, bei scharfer Einstellung 1,2-mal so groß. Wo bleibt der Schlitten jeweils stehen?`, model: r`Die Korrekturen sind eine geometrische Reihe mit wechselndem Vorzeichen, der Faktor ist −0,5 oder −1,2. Nur der Betrag entscheidet, ob es einen festen Wert gibt.`, calc: { 'schwach eingestellt': [r`\frac{12}{1+0{,}5}`, r`8`] }, result: r`Schwach eingestellt bleibt er bei **8 mm** stehen. Scharf eingestellt werden die Ausschläge immer größer, er kommt **nie zur Ruhe**.`, insight: r`Techniker nennen das eine stabil und eine instabil. Hinter beiden Wörtern steckt genau diese Frage: Ist der Quotient kleiner als 1?` }),
    life({ icon: '🧮', title: 'Wie der Rechner den Sinus findet', situation: r`Ein kleiner Mikrocontroller soll \(\sin(0{,}5)\) ausrechnen, den Winkel im Bogenmaß. Er kann nur plus, minus, mal und geteilt. Dafür gibt es eine Potenzreihe: \(\sin x=x-\frac{x^3}{6}+\frac{x^5}{120}-\ldots\) Die Vorzeichen wechseln, und die Beträge fallen schnell. Reichen zwei Summanden, wenn der Fehler unter 0,001 bleiben soll?`, model: r`Zwei Summanden ausrechnen. Der Fehler ist höchstens so groß wie der erste weggelassene, also \(\frac{x^5}{120}\).`, calc: { 'Näherung': [r`0{,}5-\frac{0{,}5^3}{6}`, r`0{,}5-\frac{0{,}125}{6}`, r`\frac{23}{48} # # 0.4792`], 'Fehler höchstens': [r`\frac{0{,}5^5}{120}`, r`\frac{1}{3840} # # 0.00026`] }, result: r`Zwei Summanden **reichen**: rund 0,4792, und der Fehler liegt unter 0,0003.`, insight: r`Du weißt, wie genau dein Ergebnis ist, ohne den richtigen Wert zu kennen. Genau das macht das Leibniz-Kriterium so nützlich.` }),
    life({ icon: '🏗️', title: 'Der überhängende Ziegelstapel', situation: r`Ein Maurer legt Ziegel übereinander, jeden ein Stück weiter nach vorn als den darunter. Ohne Mörtel, und ohne dass etwas kippt. Rechnet man die beste Verteilung aus, darf der oberste Ziegel um \(\frac12\) seiner Länge überstehen, der nächste um \(\frac14\), dann \(\frac16\), dann \(\frac18\). Wie weit kann der Stapel über die Kante ragen?`, model: r`Die Überstände sind \(\frac12\cdot\left(1+\frac12+\frac13+\frac14+\ldots\right)\). In der Klammer steht wieder die harmonische Reihe.`, calc: { 'mit 4 Ziegeln': [r`\frac{1}{2}+\frac{1}{4}+\frac{1}{6}+\frac{1}{8}`, r`\frac{25}{24} # # 1.042`] }, result: r`Schon mit vier Ziegeln ragt der oberste **ganz über die Kante** hinaus. Mit genug Ziegeln käme man in Gedanken beliebig weit.`, insight: r`Eine Reihe ohne festen Wert ist hier kein Fehler, sondern die gute Nachricht: Es gibt keine Grenze. Praktisch wächst der Überstand aber so langsam, dass man für zwei Ziegellängen schon 31 Stück braucht.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Bilde für \(a_n=\frac{5}{3^n}\) den Quotienten aus nächstem und jetzigem Glied.`, 1, [r`\frac{5}{3\cdot 3^n}\cdot\frac{3^n}{5}`, r`\frac{3^n}{3\cdot 3^n}`, r`\frac{1}{3}`]),
    faded('Zwei Zeilen fehlen', r`\(1-\frac12+\frac13-\ldots\): Nach welchem n ist der erste weggelassene Summand \(\frac{1}{50}\)?`, 2, [r`\frac{1}{n+1}=\frac{1}{50}`, r`n+1=50`, r`n=49`]),
    faded('Drei Zeilen fehlen', r`Bei welchem x liegt der rechte Rand von \(\sum\frac{(x-2)^n}{8^n}\)?`, 3, [r`\frac{x-2}{8}=1`, r`x-2=8`, r`x=8+2`, r`x=10`]),
  ],
  quiz: quiz(
    [r`Gehen die Summanden von \(\sum\frac{2n}{n+1}\) gegen 0?`, r`\text{nein, gegen 2}`, '', r`? nein, gegen 2 / ja / nein, gegen 1`],
    [r`Hat \(1+\frac12+\frac13+\frac14+\ldots\) einen festen Wert?`, r`\text{nein}`, '', r`? nein / ja, die 2 / ja, die 3`],
    [r`Quotient von \(\frac{1}{7^n}\): nächstes Glied durch jetziges?`, r`\frac{1}{7}`, '', r`\frac{1}{7}`],
    [r`\(1-\frac12+\frac13-\frac14\) und dann Schluss: Wie groß ist der Fehler höchstens?`, r`\frac{1}{5}`, '', r`\frac{1}{5}`],
    [r`Welchen Radius hat \(\sum\frac{x^n}{5^n}\)?`, r`5`, '', r`5`],
    [r`Und \(\sum 4^n x^n\)?`, r`\frac{1}{4}`, '', r`\frac{1}{4}`],
  ),
  summary: [
    box(r`\text{1. Summanden nicht gegen 0: kein Wert}`, r`\text{2. Quotient unter 1: ja, über 1: nein}`, r`\text{3. Vergleichen mit } \tfrac{1}{n} \text{ oder } \tfrac{1}{n^2}`, r`\text{4. Vorzeichen wechselt, fällt gegen 0: ja}`),
    p(r`**Merksatz:** Klein werden reicht nicht. Die Summanden müssen schnell genug klein werden oder sich mit wechselndem Vorzeichen aufheben.`),
  ],
});
