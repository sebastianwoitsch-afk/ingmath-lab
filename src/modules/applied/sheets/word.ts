/** Themenkarte „Vom Text zur Gleichung“. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { EQ, eqSkill } from '../../equations/ids';
import { prSkill } from '../../powers-roots/ids';
import { appliedLaw as L } from '../laws';
import { WORD } from '../ids';

const r = String.raw;

export const WORD_SHEET = sheet({
  id: 'eq/word',
  moduleId: EQ,
  title: 'Vom Text zur Gleichung',
  icon: '📝',
  minutes: 14,
  skills: [WORD.linear, WORD.fractions, WORD.system, WORD.quadratic, WORD.growth],
  related: [eqSkill('linear'), eqSkill('system'), prSkill('root-definition')],
  lead: r`Im Leben steht nie eine fertige Gleichung. Da steht eine Rechnung, ein Plan oder eine Frage vom Chef. Diese Karte zeigt, wie du daraus in vier kleinen Schritten Mathematik machst.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Der Dolmetscher',
        r`Ein Dolmetscher rechnet nicht und erfindet nichts dazu. Er hört einen Satz und sagt **denselben Inhalt** in einer anderen Sprache. Genau das ist der Ansatz: Der Text spricht Deutsch, die Gleichung spricht Mathematik, und beide sagen dasselbe. Ein guter Dolmetscher klärt zuerst die Namen: Wer ist gemeint? Dann übersetzt er Satz für Satz und nicht alles auf einmal.`,
        [
          ['Namen klären', r`x ist die Breite in cm`],
          ['einen Satz übersetzen', 'eine Gleichung aufschreiben'],
          ['„ist“, „kostet“, „ergibt“', r`das Zeichen \(=\)`],
          ['zurückübersetzen', 'die Antwort in einem Satz'],
        ],
        r`Ein Dolmetscher gibt alles wieder. Du darfst weglassen, was für die Frage nicht wichtig ist: Die Farbe des Autos kommt in keiner Gleichung vor.`,
      ),
      p(r`**Das musst du schon können:** Gleichungen lösen, siehe [[eq/linear|Lineare Gleichungen]]. Hier geht es um den Weg dorthin.`),
    ]),
    sec('steps', 'Die vier Schritte', [
      p(r`Nimm dir für jeden Schritt eine eigene Zeile. Das wirkt am Anfang langsam, verhindert aber fast alle Fehler.`),
      ol('**Gesucht:** Gib der gesuchten Größe einen Namen und eine Einheit.', '**Ansatz:** Übersetz den Text in eine Gleichung. Noch nichts ausrechnen.', '**Rechnen:** Zeile für Zeile, wie du es kennst.', '**Antwort:** Lies die Frage noch einmal. Ist genau sie beantwortet, und kann das stimmen?'),
      show(r`\text{Gesucht}\to\text{Ansatz}\to\text{Rechnen}\to\text{Antwort}`, L('eq', 'word-steps')),
      p(r`Ein Beispiel: Ein Taxi kostet 4 € Grundgebühr und 2 € für jeden Kilometer. Am Ziel zeigt die Uhr 18 €. **Gesucht:** x ist die Strecke in km. Die Grundgebühr zahlst du einmal, die 2 € für jeden Kilometer:`),
      steps('Taxifahrt', [r`4+2x=18`, r`2x=14 # −4`, r`x=7 # :2`]),
      p(r`**Antwort:** Die Fahrt war 7 km lang. Kontrolle: 4 € und 7 mal 2 € sind 18 €.`),
      h('Kleines Wörterbuch'),
      table(['Im Text steht', 'Das heißt'], ['5 mehr als Tom', r`\(x+5\)`], ['doppelt so lang', r`\(2x\)`], ['ein Drittel von', r`\(\frac13\cdot x\)`], ['3 weniger als', r`\(x-3\)`], ['zusammen', 'plus'], ['auf 6 Leute verteilt', r`\(\frac{x}{6}\)`], ['ist, kostet, ergibt', r`\(=\)`]),
      tip(r`Bei „mehr als“ und „weniger als“ hilft eine Probe mit einer einfachen Zahl. Hat Tom 10 €, muss Lea 15 € haben. Steht in deinem Term etwas anderes, ist er verdreht.`),
    ], WORD.linear),
    sec('whole', 'Brüche und Prozent: Wovon?', [
      p(r`Ein Bruch allein sagt nichts. „Drei Viertel“ kann viel oder wenig sein, es kommt darauf an, **wovon**. Deshalb ist x hier immer das Ganze: das volle Fass, die ganze Stange, der alte Preis.`),
      show(r`\text{Anteil}\cdot\text{Ganzes}=\text{Teil}`, L('fr', 'share-of-whole')),
      p(r`Die zweite Frage heißt: Meint die Zahl im Text den **Teil** oder den **Rest**? Von einer Stange ist ein Viertel abgesägt, 60 cm sind noch da. 60 cm ist der Rest, also drei Viertel:`),
      steps('Wie lang war die Stange?', [r`x-\frac{1}{4}x=60`, r`\frac{3}{4}x=60 # ganze Stange minus ein Viertel`, r`x=80 # durch drei Viertel`]),
      warn(r`„Vom **Rest** noch einmal ein Drittel“ ist etwas anderes als „noch ein Drittel“. Beim Rest nimmst du mal: \(x\cdot\frac34\cdot\frac23\).`),
    ], WORD.fractions),
    sec('two', 'Zwei Unbekannte: zwei Aussagen', [
      p(r`Fragt der Text nach zwei Dingen, gibst du beiden einen Namen. Dann brauchst du auch zwei Gleichungen. Such im Text nach zwei verschiedenen Aussagen: Oft zählt die eine **Stück**, die andere **Geld** oder **Gewicht**.`),
      p(r`Beispiel: 60 Karten wurden verkauft, Erwachsene zahlen 8 €, Kinder 5 €, in der Kasse sind 390 €. x ist die Zahl der Erwachsenen, y die der Kinder.`),
      table(['Aussage', 'Zählt', 'Gleichung'], ['60 Karten zusammen', 'Karten', r`\(x+y=60\)`], ['390 € in der Kasse', 'Euro', r`\(8x+5y=390\)`]),
      steps('Ausrechnen', [r`x+y=60\land 8x+5y=390`, r`x+y=60\land 3x=90 # zweite minus fünfmal die erste`, r`x=30\land y=30`]),
      tip(r`Kontrollier die Einheiten: Links und rechts vom Gleichheitszeichen muss dasselbe stehen. Karten gleich Euro geht nicht.`),
    ], WORD.system),
    sec('square', 'Quadratisch: Eine Lösung ist oft unmöglich', [
      p(r`Sobald zwei Größen malgenommen werden, die beide x enthalten, wird die Gleichung quadratisch. Das passiert bei Flächen, beim Werfen und bei Fahrzeiten. Dann kommen oft **zwei** Lösungen heraus, aber nur eine passt zur Geschichte.`),
      p(r`Beispiel: Aus einem Blech von 60 cm × 40 cm wird ein Kasten. An jeder Ecke fällt ein Quadrat mit der Seite x weg. Vom Boden fehlt also **links und rechts** je x:`),
      steps('Boden mit 1500 cm²', [r`(60-2x)(40-2x)=1500`, r`4x^2-200x+900=0 # ausmultiplizieren, alles auf eine Seite`, r`x^2-50x+225=0 # :4`, r`x=5\lor x=45`]),
      p(r`45 cm geht nicht: Das Blech ist nur 40 cm breit. Der Kasten wird 5 cm hoch.`),
      warn(r`Die Gleichung kennt die Geschichte nicht. Streich am Ende selbst, was nicht sein kann: negative Längen, Zeiten vor dem Start, Ecken größer als das Blech.`),
    ], WORD.quadratic),
    sec('growth', 'Wachstum: Kommt etwas dazu, oder wird malgenommen?', [
      p(r`Es gibt zwei Arten zu wachsen. Du legst jeden Monat 50 € ins Sparschwein: Es kommt immer **gleich viel dazu**. Oder eine Kultur verdoppelt sich jeden Tag: Es wird immer mit **demselben Faktor** malgenommen.`),
      table(['Schritt', 'plus 50', 'mal 2'], ['Start', '100', '100'], ['1', '150', '200'], ['2', '200', '400'], ['3', '250', '800'], ['x', r`\(100+50x\)`, r`\(100\cdot 2^x\)`]),
      show(r`B(x)=a\cdot q^x`, L('pr', 'constant-factor')),
      steps('Wann sind es 1600?', [r`100\cdot 2^x=1600`, r`2^x=16 # :100`, r`x=4`]),
      p(r`Bei Würfeln und Modellen steht x dagegen **unten**: Doppelt so hoch heißt auch doppelt so breit und doppelt so tief, also \(2^3=8\)-mal so schwer.`),
    ], WORD.growth),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\text{Tom hat 10, Lea 5 mehr: }10-5`, r`10-5=15`, r`„5 mehr als Tom“ heißt: Zu Toms Zahl kommen 5 dazu. Lea hat 15.`, r`10+5=15`),
      wrong(r`60-x\ \text{statt}\ 60-2x`, r`60-5=50`, r`Der Rand fällt auf beiden Seiten weg. Bei 5 cm Rand bleiben von 60 cm noch 50 cm.`, r`60-2\cdot 5=50`),
      wrong(r`100+2\cdot 3\ \text{statt}\ 100\cdot 2^3`, r`100+2\cdot 3=800`, r`Dreimal verdoppeln heißt dreimal mal 2.`, r`100\cdot 2^3=800`),
      ul(r`Das Ergebnis x hinschreiben, obwohl nach etwas anderem gefragt war.`, r`Anzahl und Wert vermischen: Karten sind keine Euro.`),
    ]),
    sec('tricks', 'So findest du leichter hinein', [
      ul(r`**Skizze:** Bei Flächen, Wegen und Hebeln erst zeichnen, dann schreiben.`, r`**Zahl raten:** Rechne mit einer geratenen Zahl durch, ob es stimmt. Dann ersetz sie durch x, und die Gleichung steht da.`, r`**Laut vorlesen:** Lies deine Gleichung als Satz vor. Klingt sie wie der Text?`),
      p(r`Das Raten ist kein Trick für Anfänger. Beim Taxi rätst du 5 km: 4 und 5 mal 2 sind 14, nicht 18. Aber du hast gerade \(4+5\cdot 2\) geschrieben. Mit x statt 5 ist das der Ansatz.`),
    ]),
  ],
  everyday: [
    life({ icon: '📱', title: 'Welcher Handytarif?', situation: r`Zwei Tarife stehen zur Wahl. Der erste kostet 6 € im Monat und 3 € für jedes Gigabyte. Der zweite kostet 14 € im Monat, dafür nur 1 € je Gigabyte. Im Laden sagt man dir, der zweite sei „für Vielnutzer“. Aber ab wann bist du ein Vielnutzer?`, model: r`x ist der Verbrauch in Gigabyte. Gesucht ist die Stelle, an der beide gleich viel kosten.`, calc: [r`6+3x=14+x`, r`2x=8`, r`x=4`], result: r`Bei **4 Gigabyte** kosten beide 18 €. Darüber lohnt sich der zweite.`, insight: r`„Ab wann lohnt es sich?“ ist immer dieselbe Aufgabe: zwei Terme gleichsetzen. Das gilt für Bahncards genauso wie für Maschinen.` }),
    life({ icon: '🍕', title: 'Pizza für zwei Tische', situation: r`Tisch eins bestellt 2 Pizzen und 3 Limos und zahlt 29 €. Tisch zwei bestellt 3 Pizzen und 2 Limos und zahlt 36 €. Auf der Karte fehlen die Preise, und ihr wollt gerecht abrechnen. Was kostet eine Pizza, was eine Limo?`, model: r`x ist der Preis einer Pizza, y der einer Limo, beide in €. Jeder Tisch liefert eine Gleichung.`, calc: [r`2x+3y=29\land 3x+2y=36`, r`6x+9y=87\land 6x+4y=72`, r`5y=15\land 6x+4y=72`, r`y=3\land x=10`], result: r`Eine Pizza kostet **10 €**, eine Limo **3 €**.`, insight: r`Zwei Unbekannte brauchen zwei Aussagen. Hätten beide Tische dasselbe bestellt, wäre es nicht lösbar gewesen.` }),
    life({ icon: '🧥', title: 'Der Preis vor dem Rabatt', situation: r`Im Schaufenster hängt eine Jacke für 102 €, auf dem Schild steht „15 % reduziert“. Deine Freundin rechnet schnell 15 % auf 102 € drauf und sagt: „Die hat vorher ungefähr 117 € gekostet.“ Stimmt das?`, model: r`x ist der alte Preis. Die 15 % beziehen sich auf x, nicht auf 102 €. Es bleiben 85 % von x.`, calc: [r`0{,}85\cdot x=102`, r`x=\frac{102}{0{,}85}`, r`x=120`], result: r`Die Jacke kostete vorher **120 €**.`, insight: r`Die Frage „wovon?“ entscheidet. Prozente vom neuen Preis und Prozente vom alten Preis sind nicht dasselbe.` }),
    life({ icon: '🌳', title: 'Ein Weg um das Beet', situation: r`Im Garten liegt ein Beet von 6 m mal 4 m. Rundherum soll ein gleich breiter Weg aus Kies. Der Kies reicht für 24 m². Zusammen sind Beet und Weg dann 48 m² groß. Wie breit darf der Weg werden?`, model: r`x ist die Breite des Wegs in m. Er liegt auf beiden Seiten, also kommen in jeder Richtung 2x dazu.`, calc: [r`(6+2x)(4+2x)=48`, r`4x^2+20x-24=0`, r`x^2+5x-6=0`, r`x=1\lor x=-6`], result: r`Der Weg wird **1 m** breit.`, insight: r`Die zweite Lösung −6 streichst du: Einen Weg mit negativer Breite gibt es nicht. Und mit nur einem x wäre der Weg auf einer Seite verschwunden.` }),
  ],
  engineering: [
    life({ icon: '🏗️', title: 'Lagerkräfte am Träger', situation: r`Ein 5 m langer Träger liegt links und rechts auf. 2 m vom linken Lager entfernt drückt eine Last von 10 kN. Du sollst wissen, was jedes Lager aushalten muss. Das Gefühl sagt: Das linke mehr, denn die Last steht näher dran. Aber wie viel genau?`, model: r`x ist die Kraft links, y die Kraft rechts, beide in kN. Erste Aussage: Beide tragen zusammen die Last. Zweite Aussage: Nichts dreht sich um das linke Lager, also ist Kraft mal Abstand auf beiden Seiten gleich.`, calc: [r`x+y=10\land 5y=10\cdot 2`, r`x+y=10\land y=4`, r`x=6\land y=4`], result: r`Links **6 kN**, rechts **4 kN**.`, insight: r`Der Text sagt nirgends „zwei Gleichungen“. Du findest sie, weil es zwei Fragen gibt: Hält es nach unten, und dreht es sich nicht?` }),
    life({ icon: '🌡️', title: 'Wann ist das Werkstück kalt genug?', situation: r`Ein Teil kommt mit 180 °C aus dem Ofen, in der Halle sind es 20 °C. Alle 10 Minuten halbiert sich der Abstand zur Hallentemperatur. Anfassen darfst du es mit Handschuhen erst bei 40 °C. Wie lange musst du warten?`, model: r`x zählt die Halbierungen. Der Abstand beginnt bei 160 Grad und soll auf 20 Grad sinken.`, calc: [r`20+160\cdot\left(\frac{1}{2}\right)^x=40`, r`160\cdot\left(\frac{1}{2}\right)^x=20`, r`\left(\frac{1}{2}\right)^x=\frac{1}{8}`, r`x=3`], result: r`Nach 3 Halbierungen, also **30 Minuten**.`, insight: r`Zwei Fallen auf einmal: Halbiert wird der Abstand, nicht die Temperatur. Und x zählt Halbierungen, gefragt waren aber Minuten.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Eine Kiste und eine 4 kg schwerere wiegen zusammen 30 kg. Wie schwer ist die leichtere (x in kg)?`, 1, [r`x+(x+4)=30`, r`2x=26`, r`x=13`]),
    faded('Zwei Zeilen fehlen', r`Von einem Kuchen ist ein Drittel gegessen, 400 g sind noch da. Wie schwer war er (x in g)?`, 2, [r`x-\frac{1}{3}x=400`, r`\frac{2}{3}x=400`, r`x=600`]),
    faded('Drei Zeilen fehlen', r`Ein Rechteck ist 3 cm länger als breit und hat 40 cm² Fläche. Welche Breiten (x in cm) liefert die Gleichung?`, 3, [r`x(x+3)=40`, r`x^2+3x-40=0`, r`(x-5)(x+8)=0`, r`x=5\lor x=-8`]),
  ],
  quiz: quiz(
    [r`x ist Toms Alter. Lea ist 4 Jahre jünger als Tom. Wie alt ist Lea?`, r`x-4`, '', r`? \(x-4\) / \(x+4\) / \(4-x\)`],
    [r`Drei Viertel des Tanks sind 45 Liter. Welche Gleichung passt?`, r`\frac34x=45`, '', r`? \(\frac34x=45\) / \(x=\frac34\cdot 45\) / \(x-\frac34=45\)`],
    [r`5 € Eintritt und 2 € je Fahrt, zusammen 17 €. Wie viele Fahrten waren es?`, r`6`, r`5+2\cdot 6=17`, r`6`],
    [r`Von einem 50 cm breiten Blech wird links und rechts je x abgekantet. Wie breit ist der Boden?`, r`50-2x`, '', r`? \(50-2x\) / \(50-x\) / \(50-x^2\)`],
    [r`Zusammen 20 Räder und Dreiräder, x Räder und y Dreiräder. Wie viele Reifen sind es?`, r`2x+3y`, '', r`? \(2x+3y\) / \(x+y\) / \(3x+2y\)`],
    [r`200 Bakterien verdoppeln sich jede Stunde. Wie viele sind es nach 3 Stunden?`, r`1600`, r`200\cdot 2^3=1600`, r`1600`],
  ),
  summary: [
    box(r`\text{Gesucht}\to\text{Ansatz}\to\text{Rechnen}\to\text{Antwort}`, r`\text{Anteil}\cdot\text{Ganzes}=\text{Teil}`, r`\text{gleicher Zuwachs: }a+k\cdot x\qquad\text{gleicher Faktor: }a\cdot q^x`),
    p(r`**Merksatz:** Erst benennen, dann übersetzen, dann rechnen, dann prüfen.`),
  ],
});
