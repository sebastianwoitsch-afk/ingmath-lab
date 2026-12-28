/** Themenkarte Negative Zahlen, Rechenreihenfolge, Teiler. */
import { analogy, box, faded, h, law, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { GR, grLaw as L, grSkill as S } from '../ids';

const r = String.raw;

export const NUMBERS_SHEET = sheet({
  id: 'gr/numbers',
  moduleId: GR,
  title: 'Vorzeichen, Reihenfolge, Teiler',
  icon: '🌡️',
  minutes: 12,
  skills: [S('signed'), S('order'), S('divisors'), S('quick-times'), S('nines')],
  lead: r`Hier geht es um das Handwerkszeug, das in jeder späteren Aufgabe steckt. Du brauchst dafür nichts außer Plus, Minus, Mal und Geteilt mit normalen Zahlen.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Dein Geldbeutel und ein Schuldschein',
        r`Stell dir vor, in deinem Geldbeutel liegen Scheine und Schuldscheine. Ein 5-€-Schein ist \(+5\), ein Schuldschein über 5 € ist \(-5\). Du kannst etwas hineinlegen oder etwas herausnehmen. Legst du einen Schuldschein hinein, bist du ärmer. Nimmt dir aber jemand einen Schuldschein weg, bist du reicher, obwohl du gar kein Geld bekommen hast.`,
        [
          ['Geldschein', 'positive Zahl'],
          ['Schuldschein', 'negative Zahl'],
          ['hineinlegen', 'plus rechnen'],
          ['herausnehmen', 'minus rechnen'],
          ['Schuldschein herausnehmen', r`\(-(-5)=+5\)`],
        ],
        r`Beim Malnehmen hilft das Bild nur halb: „Dreimal einen Schuldschein wegnehmen“ geht noch, aber minus drei Geldbeutel gibt es nicht. Dafür gibt es weiter unten eine Zahlenreihe.`,
      ),
      p(r`**Das musst du schon können:** Plus, Minus, Mal und Geteilt mit Zahlen bis 100.`),
    ]),
    sec('signed', 'Negative Zahlen: plus und minus', [
      p(r`Denk an ein Thermometer. Plus heißt nach oben, minus heißt nach unten. Die Null ist nur eine Stelle, an der du vorbeikommst. Startest du bei 3 Grad und es wird 8 Grad kälter, landest du bei \(-5\).`),
      steps('Einfach nach unten', [r`3-8`, r`-5`]),
      p(r`Stehen zwei Vorzeichen direkt hintereinander, machst du zuerst eines daraus. Das zweite Minus dreht die Richtung um:`),
      law(r`a-(-b)=a+b`, L('minus-minus')),
      steps('Zwei Minus hintereinander', [r`4-(-5)`, r`4+5 # Schuldschein weggenommen`, r`9`]),
      table(['Du siehst', 'Du rechnest', 'Warum'], [r`\(+(+5)\)`, 'plus 5', 'Schein hineinlegen'], [r`\(+(-5)\)`, 'minus 5', 'Schuldschein hineinlegen'], [r`\(-(+5)\)`, 'minus 5', 'Schein herausnehmen'], [r`\(-(-5)\)`, 'plus 5', 'Schuldschein herausnehmen']),
      h('Mal und geteilt'),
      p(r`Schau dir die Reihe an. Von Zeile zu Zeile wird die zweite Zahl um 1 kleiner, und das Ergebnis wird jedes Mal um 3 größer. Damit die Reihe nicht plötzlich einen Knick bekommt, muss minus mal minus plus sein:`),
      table(['Rechnung', 'Ergebnis'], [r`\((-3)\cdot 2\)`, r`\(-6\)`], [r`\((-3)\cdot 1\)`, r`\(-3\)`], [r`\((-3)\cdot 0\)`, r`\(0\)`], [r`\((-3)\cdot(-1)\)`, r`\(3\)`], [r`\((-3)\cdot(-2)\)`, r`\(6\)`]),
      law(r`(-a)\cdot(-b)=a\cdot b`, L('sign-product')),
      tip(r`Bestimme zuerst nur das Vorzeichen und rechne dann ohne. Gleiche Vorzeichen ergeben plus, verschiedene ergeben minus. Beim Teilen ist es genauso.`),
    ], S('signed')),
    sec('order', 'Was kommt zuerst?', [
      p(r`Du kaufst einen Stift für 2 € und drei Hefte zu je 4 €. Das sind \(2+3\cdot 4=14\) Euro. Niemand käme auf die Idee, zuerst Stift und Hefte zusammenzuzählen. Genau deshalb gilt: **Mal vor Plus**.`),
      ol('Klammern', 'Hochzahlen', 'Mal und Geteilt', 'Plus und Minus'),
      show(r`a+b\cdot c=a+(b\cdot c)`, L('order')),
      steps('Alles in einer Aufgabe', [r`20-2\cdot(1+2)^2`, r`20-2\cdot 3^2 # Klammer`, r`20-2\cdot 9 # Hochzahl`, r`20-18 # Mal`, r`2 # Minus`]),
      p(r`Schreib pro Zeile nur **einen** Schritt. Das sieht langsam aus, spart aber die meisten Fehler.`),
      warn(r`Die Hochzahl gehört nur zu dem, was direkt davor steht. \(-3^2=-9\), aber \((-3)^2=9\).`),
    ], S('order')),
    sec('divisors', 'Teiler, ggT und kgV', [
      p(r`Ein **Teiler** passt ohne Rest in eine Zahl. Eine **Primzahl** hat nur zwei Teiler: 1 und sich selbst. Jede andere Zahl kannst du in Primzahlen zerlegen, wie ein Haus aus einzelnen Steinen.`),
      steps('24 in Primfaktoren', [r`24`, r`2\cdot 12`, r`2\cdot 2\cdot 6`, r`2\cdot 2\cdot 2\cdot 3`]),
      p(r`Mit den Bausteinen siehst du zwei Dinge sofort. Der **ggT** (größter gemeinsamer Teiler) besteht aus den Steinen, die **beide** Zahlen haben. Das **kgV** (kleinstes gemeinsames Vielfaches) braucht alle Steine, die in **einer** von beiden vorkommen.`),
      table(['', 'Steine', 'Wert'], ['24', '2 · 2 · 2 · 3', ''], ['36', '2 · 2 · 3 · 3', ''], ['ggT', '2 · 2 · 3', '12'], ['kgV', '2 · 2 · 2 · 3 · 3', '72']),
      show(r`\text{ggT}\cdot\text{kgV}=a\cdot b`, L('gcd-lcm')),
      tip(r`Kontrolle ohne Rechnen: Der ggT ist höchstens so groß wie die kleinere Zahl, das kgV mindestens so groß wie die größere.`),
    ], S('divisors')),
    sec('quick', 'Schnell malnehmen', [
      h('Mal 11'),
      p(r`Zieh die Ziffern auseinander und schreib ihre Summe in die Lücke. Aus 43 wird 4, dann \(4+3=7\), dann 3: also 473. Das klappt, weil mal 11 dasselbe ist wie mal 10 und noch einmal die Zahl.`),
      steps(r`\(11\cdot 43\)`, [r`11\cdot 43`, r`430+43 # zehnmal und einmal`, r`473`]),
      p(r`Ist die Summe zweistellig, wandert die 1 nach links. Bei 78 ist \(7+8=15\): In der Mitte bleibt die 5, aus der 7 wird eine 8. Ergebnis 858.`),
      law(r`11\cdot(10\cdot a+b)=100\cdot a+10\cdot(a+b)+b`, L('times-eleven')),
      h('Zahlen von 11 bis 19'),
      p(r`Stell dir zwei Stapel mit 13 und 14 Münzen vor. Schieb die 4 Einer vom zweiten zum ersten: Dann sind es 17 und 10. Das ist leicht zu rechnen, nur ein kleines Stück fehlt noch, nämlich Einer mal Einer.`),
      steps(r`\(13\cdot 14\)`, [r`13\cdot 14`, r`17\cdot 10+3\cdot 4 # 13 und 4 sind 17`, r`170+12`, r`182`]),
      law(r`(10+a)(10+b)=10\cdot(10+a+b)+a\cdot b`, L('times-teens')),
    ], S('quick-times')),
    sec('nines', 'Schnell prüfen: die Neunerprobe', [
      p(r`Stell dir vor, du packst Eier in Neunerkartons. Dich interessiert nur, wie viele am Ende **übrig bleiben**. Bei 47 Eiern sind das 2. Diesen Rest musst du nicht ausrechnen: Zähl einfach die Ziffern zusammen, \(4+7=11\), und noch einmal, \(1+1=2\).`),
      p(r`Das klappt, weil 10 Eier immer ein Karton und eins sind. Jeder Zehner lässt also genau 1 übrig, jeder Hunderter auch.`),
      p(r`Damit prüfst du \(47\cdot 53=2491\), ohne neu zu rechnen: 47 hat Rest 2, 53 hat Rest 8. \(2\cdot 8=16\), also Rest 7. Rechts ist \(2+4+9+1=16\), auch Rest 7. Passt.`),
      show(r`47\cdot 53=2491\ \Rightarrow\ 7=7`, L('nines')),
      warn(r`Verschiedene Reste heißen **sicher falsch**. Gleiche Reste heißen nur **wahrscheinlich richtig**: Vertauschst du zwei Ziffern, bleibt die Quersumme gleich.`),
    ], S('nines')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`4-(-5)=4-5`, r`4-(-5)=-1`, r`Ein Schuldschein wird weggenommen, danach hast du mehr, nicht weniger.`, r`4-(-5)=9`),
      wrong(r`(-3)\cdot(-6)=-18`, r`(-3)\cdot(-6)=-18`, r`Zwei gleiche Vorzeichen ergeben plus.`, r`(-3)\cdot(-6)=18`),
      wrong(r`20-2\cdot 3=18\cdot 3`, r`20-2\cdot 3=54`, r`Hier wurde stur von links gerechnet. Mal kommt zuerst.`, r`20-2\cdot 3=14`),
      ul(r`ggT und kgV vertauscht: Der größte gemeinsame **Teiler** ist die kleinere der beiden Zahlen.`),
    ]),
    sec('tricks', 'Kopfrechentricks', [
      ul(r`**Erst sammeln:** Zähl alle Pluszahlen zusammen, dann alle Minuszahlen, und zieh am Ende einmal ab.`, r`**Minus zählen:** Bei langen Produkten zählst du nur die Minuszeichen. Gerade Anzahl: plus. Ungerade: minus.`, r`**ggT durch Abziehen:** Der ggT von 84 und 60 steckt auch im Unterschied 24. Und in \(60-2\cdot 24=12\). Schon fertig: 12.`),
    ]),
  ],
  everyday: [
    life({ icon: '🌡️', title: 'Eine kalte Nacht', situation: r`Beim Abendessen zeigt das Thermometer am Fenster noch 4 Grad. In der Nacht klart der Himmel auf, und bis zum Morgen wird es 11 Grad kälter. Du überlegst, ob du die Pflanzen auf dem Balkon hereinholen musst.`, model: r`Kälter heißt nach unten. Von 4 aus gehst du zuerst 4 Schritte bis zur Null, dann noch 7 weiter.`, calc: [r`4-11`, r`-7`], result: r`**Minus 7 Grad.** Die Pflanzen sollten rein.`, insight: r`Du musst nicht über die Null hinwegrechnen. Teile den Weg einfach in „bis zur Null“ und „danach“ auf.` }),
    life({ icon: '💳', title: 'Eine Abbuchung wird zurückgegeben', situation: r`Auf deinem Konto sind 30 €. Du siehst, dass ein Fitnessstudio versehentlich 25 € abgebucht hat, obwohl du längst gekündigt hast. Die Bank nimmt die Abbuchung zurück.`, model: r`Die Abbuchung ist \(-25\). Zurücknehmen heißt: Du ziehst sie wieder ab.`, calc: [r`30-(-25)`, r`30+25`, r`55`], result: r`Der Kontostand steigt auf **55 €**.`, insight: r`Eine Ausgabe rückgängig zu machen fühlt sich an wie eine Einnahme. Genau das sagt „minus minus gleich plus“.` }),
    life({ icon: '🍕', title: 'Pizzaabend mit Lieferkosten', situation: r`Ihr bestellt zu viert. Jeder nimmt eine Pizza für 9 € und ein Getränk für 2 €. Dazu kommen einmal 3 € für die Lieferung. Wie viel Geld muss auf dem Tisch liegen?`, model: r`Pizza und Getränk gehören zu jeder Person, die Lieferung nur einmal. Also Klammer um Pizza und Getränk.`, calc: [r`4\cdot(9+2)+3`, r`4\cdot 11+3`, r`44+3`, r`47`], result: r`Es müssen **47 €** auf dem Tisch liegen.`, insight: r`Eine Klammer beantwortet die Frage „Was gehört zu jeder Person?“. Alles andere bleibt draußen.` }),
    life({ icon: '🚌', title: 'Zwei Busse, eine Haltestelle', situation: r`Um 7 Uhr fahren die Linien 5 und 8 gleichzeitig ab. Linie 5 kommt alle 12 Minuten, Linie 8 alle 18 Minuten. Du willst wissen, wann beide das nächste Mal zusammen an der Haltestelle stehen.`, model: r`Gesucht ist die kleinste Zahl, die in beiden Reihen vorkommt: 12, 24, **36** und 18, **36**. Das ist das kgV.`, calc: [r`\frac{12\cdot 18}{6}`, r`36`], result: r`Nach 36 Minuten, also um **7:36 Uhr**.`, insight: r`Immer wenn sich zwei Rhythmen treffen sollen, suchst du ein gemeinsames Vielfaches.` }),
  ],
  engineering: [
    life({ icon: '⚙️', title: 'Kräfte an einem Bauteil', situation: r`An einer Stange ziehen drei Kräfte. Nach rechts zählst du positiv, nach links negativ. Nach rechts wirken 120 N, nach links 80 N und noch einmal 65 N. Bewegt sich die Stange, und wenn ja, wohin?`, model: r`Alle Kräfte mit ihrem Vorzeichen addieren. Das Vorzeichen der Summe ist die Richtung.`, calc: [r`120+(-80)+(-65)`, r`120-80-65`, r`-25`], result: r`Es bleiben **25 N nach links**.`, insight: r`Das Minus im Ergebnis ist kein Fehler, sondern eine Auskunft über die Richtung. So liest du später jede Kräftebilanz.` }),
    life({ icon: '🔩', title: 'Blech ohne Verschnitt', situation: r`Aus einer Blechtafel von 84 cm mal 60 cm sollen lauter gleiche Quadrate gestanzt werden. Es soll kein Rest übrig bleiben, und die Quadrate sollen so groß wie möglich sein.`, model: r`Die Seitenlänge muss in 84 und in 60 ohne Rest passen. Gesucht ist also der ggT.`, calc: { 'Primfaktoren': [r`2\cdot 2\cdot 3`, r`12`], 'Anzahl': [r`\frac{84}{12}\cdot\frac{60}{12}`, r`7\cdot 5`, r`35`] }, result: r`**35 Quadrate** mit 12 cm Seitenlänge.`, insight: r`„So groß wie möglich“ und „ohne Rest“ zusammen sind das Erkennungszeichen für den ggT.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Berechne \(-6-(-10)\).`, 1, [r`-6-(-10)`, r`-6+10`, r`4`]),
    faded('Zwei Zeilen fehlen', r`Berechne \(5-3\cdot(2-4)\).`, 2, [r`5-3\cdot(2-4)`, r`5-3\cdot(-2)`, r`5-(-6)`, r`11`]),
    faded('Drei Zeilen fehlen', r`Berechne \((-2)^3+4\cdot(7-9)\).`, 3, [r`(-2)^3+4\cdot(7-9)`, r`(-2)^3+4\cdot(-2)`, r`-8+4\cdot(-2)`, r`-8-8`, r`-16`]),
  ],
  quiz: quiz(
    [r`\(-3-(-8)\)?`, r`5`, r`-3-(-8)=5`, r`5`],
    [r`\((-7)\cdot 4\)?`, r`-28`, r`(-7)\cdot 4=-28`, r`-28`],
    [r`\(30-4\cdot 5\)?`, r`10`, r`30-4\cdot 5=10`, r`10`],
    [r`\(2\cdot(1+3)^2\)?`, r`32`, r`2\cdot(1+3)^2=32`, r`32`],
    [r`Wie groß ist der ggT von 18 und 24?`, r`6`, '', r`6`],
    [r`Zwei Lampen blinken alle 4 und alle 6 Sekunden. Was verrät, wann sie zusammen blinken?`, r`\text{das kgV}`, '', r`? das kgV / der ggT / das Produkt`],
  ),
  summary: [
    box(r`a-(-b)=a+b\qquad (-a)\cdot(-b)=a\cdot b`, r`\text{Klammer, Hochzahl, Punkt, Strich}`, r`\text{ggT}\cdot\text{kgV}=a\cdot b`),
    p(r`**Merksatz:** Erst die Vorzeichen klären, dann die Reihenfolge, dann rechnen. Pro Zeile ein Schritt.`),
  ],
});
