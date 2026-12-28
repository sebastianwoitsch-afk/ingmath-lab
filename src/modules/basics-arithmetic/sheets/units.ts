/** Themenkarte Zehnerpotenzen, Vorsätze, Einheiten. */
import { analogy, box, faded, h, law, life, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { GR, grLaw as L, grSkill as S } from '../ids';

const r = String.raw;

export const UNITS_SHEET = sheet({
  id: 'gr/units',
  moduleId: GR,
  title: 'Zehnerpotenzen und Einheiten',
  icon: '🔬',
  minutes: 11,
  skills: [S('powers-of-ten'), S('units'), S('unit-check')],
  lead: r`Von der Dicke eines Haars bis zur Entfernung der Sonne: Mit Zehnerpotenzen schreibst du alles kurz, und mit dem richtigen Faktor wechselst du zwischen Einheiten.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Der Zoom an der Kamera',
        r`Stell dir eine Kamera vor, deren Zoom in Zehnerschritten einrastet. Du blickst auf einen Meter Tischplatte. Ein Klick hinein: Du siehst nur noch 10 cm. Noch ein Klick: 1 cm. Klickst du dagegen hinaus, siehst du 10 m, dann 100 m. Die **Hochzahl** zählt die Klicks. Hinaus zählt plus, hinein zählt minus.`,
        [
          ['ein Klick hinaus', r`mal 10, Hochzahl \(+1\)`],
          ['ein Klick hinein', r`durch 10, Hochzahl \(-1\)`],
          ['kein Klick', r`\(10^0=1\)`],
          ['drei Klicks auf einmal', 'der nächste Vorsatz: Kilo, Milli …'],
        ],
        r`Beim Zoomen ändert sich nur, was du siehst. Beim Umrechnen ändert sich die Zahl, die Länge selbst bleibt aber gleich.`,
      ),
      p(r`**Das musst du schon können:** das Komma verschieben, siehe [[gr/decimals|Dezimalzahlen und Runden]].`),
    ]),
    sec('powers', 'Zahlen mit Zehnerpotenz', [
      p(r`Die Sonne ist 150 000 000 km entfernt. Bei so vielen Nullen verzählt man sich leicht. Kürzer ist \(1{,}5\cdot 10^8\): Das Komma wandert 8 Stellen nach rechts.`),
      steps('Große Zahl', [r`150000000`, r`1{,}5\cdot 100000000`, r`1{,}5\cdot 10^8`]),
      p(r`Bei kleinen Zahlen wandert es nach links, und die Hochzahl ist negativ. \(10^{-4}\) heißt: viermal durch 10 geteilt.`),
      steps('Kleine Zahl', [r`0{,}00025`, r`\frac{2{,}5}{10000}`, r`2{,}5\cdot 10^{-4}`]),
      law(r`10^{-n}=\frac{1}{10^{n}}`, L('power-of-ten'), { n: 'N' }),
      p(r`Vor dem Komma steht immer **genau eine** Ziffer, die nicht 0 ist. So kann man Zahlen auf einen Blick vergleichen: Die größere Hochzahl gewinnt.`),
      h('Vorsätze: Zehnerpotenzen mit Namen'),
      table(['Vorsatz', 'Zeichen', 'Faktor', 'Beispiel'], ['Giga', 'G', r`\(10^9\)`, 'Gigabyte'], ['Mega', 'M', r`\(10^6\)`, 'Megawatt'], ['Kilo', 'k', r`\(10^3\)`, 'Kilometer'], ['', '', r`\(10^0\)`, 'Meter'], ['Milli', 'm', r`\(10^{-3}\)`, 'Millimeter'], ['Mikro', 'µ', r`\(10^{-6}\)`, 'Mikrometer'], ['Nano', 'n', r`\(10^{-9}\)`, 'Nanometer']),
      tip(r`Von Zeile zu Zeile sind es drei Stellen. Mehr musst du dir nicht merken.`),
      steps('0,00025 m in Mikrometer', [r`0{,}00025\cdot 10^6 # sechs Stellen nach rechts`, r`250`]),
    ], S('powers-of-ten')),
    sec('units', 'Einheiten umrechnen', [
      p(r`Die Größe bleibt gleich, nur das Maß wechselt. Eine kleine Einheit passt öfter hinein. Deshalb gilt immer: **kleinere Einheit, größere Zahl**. Diese Frage stellst du dir vor jeder Umrechnung.`),
      h('Längen'),
      table(['Von', 'Nach', 'Faktor'], ['km', 'm', '1000'], ['m', 'cm', '100'], ['cm', 'mm', '10']),
      h('Flächen und Volumen'),
      p(r`Mal dir ein Quadrat von 1 cm mal 1 cm auf und teil jede Seite in 10 mm. Es entstehen 10 Reihen mit je 10 Kästchen, also **100** Quadratmillimeter. Bei einem Würfel kommen noch 10 Schichten dazu, das macht **1000** Kubikmillimeter.`),
      law(r`(10\cdot a)^2=100\cdot a^2`, L('unit-powers')),
      table(['', 'Länge', 'Fläche', 'Volumen'], ['cm zu mm', '10', '100', '1000'], ['m zu cm', '100', '10 000', '1 000 000']),
      p(r`Zwei Brücken solltest du kennen: Ein **Liter** ist ein Würfel mit 10 cm Kante, und ein **Kubikmeter** hat 1000 Liter.`),
      h('Zeiten und Geschwindigkeiten'),
      p(r`Bei Zeiten ist der Faktor 60, nicht 100. Eineinhalb Stunden sind 90 Minuten, nicht 150. Für Geschwindigkeiten merkst du dir eine Zahl: \(3{,}6\).`),
      show(r`1\,\frac{\text{m}}{\text{s}}=3{,}6\,\frac{\text{km}}{\text{h}}`),
      steps('72 km/h in m/s', [r`\frac{72\cdot 1000}{3600} # Meter je Stunde, dann je Sekunde`, r`\frac{72}{3{,}6}`, r`20`]),
      warn(r`Rechne **zuerst** alles in passende Einheiten um und setz dann in die Formel ein. Millimeter und Meter in derselben Formel sind der häufigste Klausurfehler.`),
    ], S('units')),
    sec('check', 'Einheitenprobe: Stimmt meine Formel?', [
      p(r`Du hast \(v=\frac{s}{t}\) nach der Zeit umgestellt und bist unsicher: Ist es \(\frac{s}{v}\) oder \(\frac{v}{s}\)? Setz nur die **Einheiten** ein und kürze wie bei Zahlen.`),
      table(['Versuch', 'Einheit', 'Zeit?'], [r`\(\frac{s}{v}\)`, 'Meter durch Meter je Sekunde, das sind Sekunden', 'ja'], [r`\(\frac{v}{s}\)`, 'Meter je Sekunde durch Meter, das ist 1 durch Sekunde', 'nein'], [r`\(s\cdot v\)`, 'Quadratmeter je Sekunde', 'nein']),
      show(r`\left[\frac{m\cdot v^2}{r}\right]=\frac{\text{kg}\cdot\text{m}^2}{\text{s}^2\cdot\text{m}}=\text{N}`, L('unit-check')),
      p(r`Ein Quadrat gilt auch für die Einheit, und unter einer Wurzel halbieren sich die Hochzahlen. Steht in der Formel ein Plus, müssen beide Seiten vom Plus dieselbe Einheit haben: Meter und Sekunden kann man nicht zusammenzählen.`),
      warn(r`Die Probe findet falsche Brüche und fehlende Quadrate. Ob vorne eine 2 oder \(\frac{1}{2}\) fehlt, sieht sie nicht, denn reine Zahlen haben keine Einheit.`),
    ], S('unit-check')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`0{,}00025=2{,}5\cdot 10^4`, r`0{,}00025=2{,}5\cdot 10^4`, r`Das wären 25 000. Eine Zahl unter 1 hat eine negative Hochzahl.`, r`0{,}00025=2{,}5\cdot 10^{-4}`),
      wrong(r`3\cdot 10^2=30`, r`3\cdot 10^2=30`, r`3 cm² in mm²: Der Faktor 10 zählt zweimal, einmal für die Breite und einmal für die Höhe.`, r`3\cdot 10^2=300`),
      ul(r`2,5 Stunden als 2 Stunden 50 Minuten lesen. Es sind 2 Stunden 30 Minuten.`, r`In die falsche Richtung rechnen. Die Frage „größere oder kleinere Zahl?“ fängt das ab.`),
    ]),
    sec('tricks', 'Kopfrechentricks', [
      ul(r`**Zehnerpotenzen malnehmen:** Hochzahlen addieren. \(10^5\cdot 10^{-3}=10^2\).`, r`**Gegensätze kürzen:** Milli mal Kilo hebt sich auf. 5 mA mal 2 kΩ sind einfach 10 V.`, r`**km/h grob in m/s:** durch 4 und ein bisschen mehr. 100 km/h sind knapp 28 m/s.`),
    ]),
  ],
  everyday: [
    life({ icon: '💇', title: 'Wie dick ist ein Haar?', situation: r`Du legst 50 Haare dicht nebeneinander auf ein Lineal. Zusammen sind sie etwa 4 mm breit. Wie dick ist ein einzelnes, und wie sagt man das ohne lange Kommazahl?`, model: r`Erst teilen, dann in Mikrometer: drei Stellen nach rechts.`, calc: { 'In Millimetern': [r`\frac{4}{50}`, r`0{,}08`], 'In Mikrometern': [r`0{,}08\cdot 1000`, r`80`] }, result: r`Ein Haar ist etwa **80 µm** dick.`, insight: r`„80 Mikrometer“ kannst du dir merken und vergleichen, „0,00008 Meter“ nicht. Dafür gibt es Vorsätze.` }),
    life({ icon: '🏊', title: 'Ein Planschbecken füllen', situation: r`Ein Planschbecken ist 2 m lang, 1,5 m breit und soll 40 cm hoch gefüllt werden. Der Gartenschlauch schafft 20 Liter in der Minute. Die Kinder fragen, wann sie endlich hineindürfen.`, model: r`Alles in Meter, dann Volumen. Ein Kubikmeter hat 1000 Liter.`, calc: { 'Volumen in Kubikmetern': [r`2\cdot 1{,}5\cdot 0{,}4`, r`1{,}2`], 'Zeit in Minuten': [r`\frac{1{,}2\cdot 1000}{20}`, r`60`] }, result: r`Es sind 1200 Liter, das dauert **eine Stunde**.`, insight: r`Hättest du die 40 cm nicht umgerechnet, kämen 120 000 Liter heraus. Ein kurzer Blick, ob die Zahl passen kann, lohnt sich.` }),
    life({ icon: '⛈️', title: 'Wie weit ist das Gewitter?', situation: r`Du siehst einen Blitz und zählst 9 Sekunden bis zum Donner. Der Schall legt in einer Sekunde etwa 340 Meter zurück. Musst du schon hinein?`, model: r`Weg ist Geschwindigkeit mal Zeit. Am Ende in Kilometer.`, calc: [r`\frac{340\cdot 9}{1000}`, r`3{,}06`], result: r`Das Gewitter ist rund **3 km** entfernt. Geh lieber hinein.`, insight: r`Daher kommt die Faustregel „Sekunden durch 3“. Sie ist nichts anderes als eine Einheitenumrechnung.` }),
    life({ icon: '🎨', title: 'Reicht die Farbe?', situation: r`Auf dem Eimer steht: reicht für 25 m². Deine Wand ist 420 cm lang und 250 cm hoch, und du willst zweimal streichen.`, model: r`Zuerst die Längen in Meter, dann die Fläche. So vermeidest du den Faktor 10 000.`, calc: [r`2\cdot 4{,}2\cdot 2{,}5`, r`2\cdot 10{,}5`, r`21`], result: r`Du brauchst Farbe für **21 m²**, ein Eimer reicht.`, insight: r`Rechne die **Längen** um, bevor du malnimmst. Dann musst du dir für Flächen keinen eigenen Faktor merken.` }),
  ],
  engineering: [
    life({ icon: '🔌', title: 'Spannung am Widerstand', situation: r`Durch einen Widerstand von 4,7 kΩ fließen 2 mA. Du willst wissen, welche Spannung daran abfällt, bevor du das Messgerät anschließt.`, model: r`Spannung ist Widerstand mal Strom. Kilo und Milli als Zehnerpotenz schreiben.`, calc: [r`4{,}7\cdot 10^3\cdot 2\cdot 10^{-3}`, r`9{,}4\cdot 10^0`, r`9{,}4`], result: r`Es fallen **9,4 V** ab.`, insight: r`Kilo und Milli heben sich auf. Wer das sieht, rechnet nur noch 4,7 mal 2.` }),
    life({ icon: '🧱', title: 'Gewicht eines Stahlblocks', situation: r`Ein Stahlblock ist 20 cm lang, 10 cm breit und 5 cm hoch. Stahl wiegt 7,8 g je Kubikzentimeter. Kannst du ihn allein tragen, oder brauchst du den Kran?`, model: r`Volumen in cm³, weil die Dichte in g/cm³ gegeben ist. Am Ende in Kilogramm.`, calc: { 'Volumen': [r`20\cdot 10\cdot 5`, r`1000`], 'Masse in Kilogramm': [r`\frac{1000\cdot 7{,}8}{1000}`, r`7{,}8`] }, result: r`Der Block wiegt **7,8 kg**. Das schaffst du.`, insight: r`Such dir die Einheit aus, in der die Dichte steht, und rechne die Maße dorthin um. Dann passt am Ende alles zusammen.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Schreib \(0{,}0036\) mit Zehnerpotenz.`, 1, [r`0{,}0036`, r`\frac{3{,}6}{1000}`, r`3{,}6\cdot 10^{-3}`]),
    faded('Zwei Zeilen fehlen', r`Rechne 5 m² in cm² um.`, 2, [r`5\cdot 100^2 # der Faktor 100 zählt zweimal`, r`5\cdot 10000`, r`50000`]),
    faded('Drei Zeilen fehlen', r`Rechne 54 km/h in m/s um.`, 3, [r`\frac{54\cdot 1000}{3600}`, r`\frac{54000}{3600}`, r`\frac{540}{36}`, r`15`]),
  ],
  quiz: quiz(
    [r`\(3{,}2\cdot 10^4\) ohne Zehnerpotenz?`, r`32000`, r`3{,}2\cdot 10^4=32000`, r`32000`],
    [r`\(0{,}005=5\cdot 10^n\). Wie groß ist \(n\)?`, r`-3`, r`0{,}005=5\cdot 10^{-3}`, r`-3`],
    [r`Wie viele Meter sind 7 mm?`, r`0{,}007`, r`\frac{7}{1000}=0{,}007`, r`0{,}007`],
    [r`Wie viele mm² sind 2 cm²?`, r`200`, r`2\cdot 10^2=200`, r`200`],
    [r`Wie viele Minuten sind 1,25 Stunden?`, r`75`, r`1{,}25\cdot 60=75`, r`75`],
    [r`36 km/h sind wie viele m/s?`, r`10`, r`\frac{36}{3{,}6}=10`, r`10`],
  ),
  summary: [
    box(r`\text{Kilo }10^3,\ \text{Mega }10^6,\ \text{Milli }10^{-3},\ \text{Mikro }10^{-6}`, r`\text{Länge: Faktor, Fläche: Faktor}^2,\ \text{Volumen: Faktor}^3`, r`1\,\text{m}^3=1000\,\text{l}\qquad 1\,\frac{\text{m}}{\text{s}}=3{,}6\,\frac{\text{km}}{\text{h}}`),
    p(r`**Merksatz:** Kleinere Einheit, größere Zahl. Erst umrechnen, dann einsetzen.`),
  ],
});
