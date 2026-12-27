/** Themenkarte: Was eine Differenzialgleichung sagt, einordnen, Probe. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { DG, dgLaw as L, dgSkill as S } from '../ids';

const r = String.raw;

export const IDEA_SHEET = sheet({
  id: 'dg/idea',
  moduleId: DG,
  title: 'Gleichungen, in denen die Änderung steckt',
  icon: '☕',
  minutes: 12,
  skills: [S('classify'), S('check')],
  lead: r`Bisher war in einer Gleichung eine Zahl gesucht. Jetzt ist eine ganze Kurve gesucht. Du weißt nicht, wie heiß der Kaffee um halb neun ist. Du weißt nur, wie er sich verhält: je heißer, desto schneller kühlt er ab. Aus so einem Satz lässt sich der ganze Verlauf ausrechnen.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Heißer Kaffee kühlt schnell ab, lauwarmer langsam',
        r`Du stellst eine Tasse Kaffee auf den Tisch. In den ersten Minuten fällt die Temperatur rasch, du kannst fast zusehen. Nach einer halben Stunde ist er lauwarm, und jetzt tut sich kaum noch etwas. Niemand hat dem Kaffee einen Fahrplan gegeben. Er folgt in jedem Augenblick nur **einer einfachen Regel**: Wie schnell ich abkühle, hängt davon ab, wie warm ich **gerade jetzt** bin. Diese Regel ist eine Differenzialgleichung. Die Abkühlkurve ist ihre Lösung.`,
        [
          ['Temperatur jetzt', r`\(y\)`],
          ['Tempo, mit dem sie sich ändert', r`\(y'\)`],
          ['die Regel, der der Kaffee folgt', 'die Differenzialgleichung'],
          ['die ganze Abkühlkurve', 'die Lösung'],
          ['wie heiß er beim Einschenken war', 'der Anfangswert'],
        ],
        r`Der Kaffee kennt nur sein Heute. Manche Dinge, etwa eine Schaukel, haben auch Schwung. Dann hängt die Änderung noch vom Tempo ab, und es kommen zwei Striche vor. Das ist Ordnung 2.`,
      ),
      p(r`**Das musst du schon können:** ableiten mit der Kettenregel, siehe [[df/product-chain|Produkt- und Kettenregel]]. Integrieren brauchst du erst auf der nächsten Karte.`),
    ]),
    sec('read', 'Was die Gleichung sagt', [
      p(r`\(y'=-y\) liest du so: „Die Steigung ist an jeder Stelle genau so groß wie die Höhe, nur bergab.“ Bist du bei Höhe 4, geht es mit 4 bergab. Bist du bei 1, nur noch mit 1.`),
      p(r`Du kannst also an jeden Punkt einen kleinen Strich malen, der die Steigung zeigt. Alle Striche zusammen heißen **Richtungsfeld**. Eine Lösung ist eine Kurve, die überall den Strichen folgt, so wie ein Blatt auf dem Bach der Strömung folgt.`),
      p(r`Wo du das Blatt ins Wasser setzt, ist dir überlassen. Darum gibt es unendlich viele Lösungen, für jeden Startpunkt eine.`),
      tip(r`Im Lab „Richtungsfeld“ verschiebst du den Startpunkt und siehst sofort, wohin die Kurve läuft.`),
    ], S('check')),
    sec('check', 'Die Probe: ableiten und einsetzen', [
      p(r`Ob eine Funktion eine Lösung ist, findest du **immer** heraus, auch wenn du sie selbst nie gefunden hättest. Leite sie ab und setz beides ein.`),
      h('Löst 2e³ˣ die Gleichung y′ = 3y?'),
      steps('Linke Seite: ableiten', [r`(2e^{3x})'`, r`2\cdot 3\cdot e^{3x} # die 3 kommt aus der Hochzahl`, r`6e^{3x}`]),
      steps('Rechte Seite: einsetzen', [r`3\cdot 2e^{3x}`, r`6e^{3x}`]),
      p(r`Beide Seiten sind für jedes x gleich. Also ja.`),
      show(r`y'=f(x,\,y)`, L('check')),
      h('Und wenn es nicht passt?'),
      p(r`Prüf \(x^2\) in \(y'=2y\). Links steht \(2x\), rechts \(2x^2\). Bei 1 ist beides 2, bei 3 aber 6 gegen 18. Für **jedes** x muss es stimmen, also ist es keine Lösung.`),
      warn(r`Ein einziger passender Punkt beweist nichts. Ein einziger unpassender Punkt genügt, um Nein zu sagen.`),
    ], S('check')),
    sec('classify', 'Einordnen in drei Fragen', [
      p(r`Bevor du rechnest, sortierst du die Gleichung ein. Davon hängt ab, welches Verfahren klappt.`),
      ol(r`**Wie viele Striche** hat die höchste Ableitung? Das ist die **Ordnung**.`, r`Kommen y, \(y'\), \(y''\) nur **einzeln und in der ersten Potenz** vor? Dann ist sie **linear**.`, r`Gibt es einen Summanden **ganz ohne y**? Er heißt **Störglied**. Ohne Störglied ist die Gleichung **homogen**.`),
      table(['Gleichung', 'Ordnung', 'linear?', 'homogen?'], [r`\(y''+3y=\sin x\)`, '2', 'ja', r`nein, \(\sin x\) stört`], [r`\(y'+x^2y=0\)`, '1', r`ja, \(x^2\) ist egal`, 'ja'], [r`\((y')^2+y=0\)`, '1', r`nein, \(y'\) steht hoch 2`, '–'], [r`\(y'=y\cdot(1-y)\)`, '1', r`nein, darin steckt \(y^2\)`, '–']),
      show(r`y'+a(x)\cdot y=s(x)`, L('kinds')),
      tip(r`Bist du unsicher, ob die Gleichung homogen ist? Setz \(y=0\) ein. Kommt 0 = 0 heraus, ist kein Störglied da.`),
    ], S('classify')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`(e^{3x})'=e^{3x}`, r`(e^{3x})'=e^{3x}`, r`Die 3 aus der Hochzahl kommt nach vorn. Bei 0 ist die Steigung 3, nicht 1.`, r`(e^{3x})'=3e^{3x}`),
      ul(r`\((y')^4\) für Ordnung 4 halten. Es ist nur ein Strich, also Ordnung 1.`, r`„Nicht linear“ sagen, weil \(x^2\) vorkommt. Auf x kommt es nicht an.`, r`Bei der Probe nur y einsetzen und \(y'\) vergessen.`),
    ]),
  ],
  everyday: [
    life({ icon: '🍞', title: 'Stimmt die Formel für den Hefeteig?', situation: r`Auf einer Backseite steht: „Der Teig wächst nach \(2e^{0{,}5t}\) Litern, t in Stunden.“ Darüber steht die Regel, nach der Hefe arbeitet: Jede Stunde kommt gerade die Hälfte des Volumens dazu, also \(y'=0{,}5y\). Passt die Formel zur Regel? Und wie groß ist der Teig nach zwei Stunden?`, model: r`Probe: Ableiten und mit der Hälfte von y vergleichen. Danach 2 einsetzen.`, calc: { 'Links': [r`(2e^{0{,}5t})'`, r`e^{0{,}5t}`], 'Rechts': [r`0{,}5\cdot 2e^{0{,}5t}`, r`e^{0{,}5t}`], 'Nach zwei Stunden': [r`2\cdot e^{0{,}5\cdot 2} # # 5.44`] }, result: r`Die Formel passt. Nach zwei Stunden sind es rund **5,4 Liter**, die Schüssel sollte also groß genug sein.`, insight: r`Du musstest nicht wissen, wie man auf die Formel kommt. Die Probe reicht. Genau so prüfst du auch Ergebnisse, die dir ein Programm oder ein Forum liefert.` }),
    life({ icon: '🛁', title: 'Die Wanne, die nie überläuft', situation: r`Der Hahn läuft mit 12 Litern je Minute in die Badewanne, der Stöpsel ist undicht. Je voller die Wanne, desto stärker drückt das Wasser hinaus: Es laufen je Minute 10 % des Inhalts weg. Du fürchtest eine Überschwemmung, die Wanne fasst 150 Liter.`, model: r`Änderung = Zufluss minus Abfluss: \(y'=12-0{,}1y\). Am höchsten Stand ändert sich nichts mehr, also ist dort \(y'=0\).`, calc: [r`12-0{,}1y=0`, r`0{,}1y=12`, r`y=120`], result: r`Bei **120 Litern** ist Schluss, die Wanne läuft nicht über.`, insight: r`Du hast die Gleichung gar nicht gelöst. Oft genügt die Frage: Wo ist die Änderung null? Dieser Wert heißt Gleichgewicht, und er ist meistens das Wichtigste an der ganzen Aufgabe.` }),
    life({ icon: '🗣️', title: 'Wie schnell läuft ein Gerücht um?', situation: r`In einem Betrieb mit 100 Leuten kennt anfangs einer ein Gerücht. Weitererzählt wird es nur, wenn jemand, der es kennt, auf jemanden trifft, der es nicht kennt. Die Regel dafür ist \(y'=0{,}01\cdot y\cdot(100-y)\), in Leuten je Stunde. Wann läuft es am schnellsten: am Anfang, in der Mitte oder am Ende?`, model: r`Setz drei verschiedene Stände ein und vergleiche \(y'\).`, calc: { 'Einer weiß es': [r`0{,}01\cdot 1\cdot 99`, r`0{,}99`], 'Die Hälfte weiß es': [r`0{,}01\cdot 50\cdot 50`, r`25`], '99 wissen es': [r`0{,}01\cdot 99\cdot 1`, r`0{,}99`] }, result: r`Am schnellsten geht es, wenn **die Hälfte** Bescheid weiß: 25 neue Leute je Stunde.`, insight: r`Diese Gleichung ist nicht linear, denn beim Ausmultiplizieren entsteht \(y^2\). Sie beschreibt auch, wie sich eine Grippe oder ein neues Handy verbreitet: langsam, dann rasend, dann wieder langsam.` }),
  ],
  engineering: [
    life({ icon: '🔩', title: 'Die Feder schwingt: Ordnung 2', situation: r`Ein Gewicht hängt an einer Feder. Die Feder zieht umso stärker zurück, je weiter es ausgelenkt ist. Kraft heißt Beschleunigung, und Beschleunigung ist die zweite Ableitung des Wegs. Für diese Feder gilt \(y''=-9y\). Der Kollege behauptet, \(\sin(3t)\) sei eine Lösung.`, model: r`Zweimal ableiten und mit −9 mal y vergleichen.`, calc: { 'Einmal ableiten': [r`(\sin(3t))'`, r`3\cos(3t)`], 'Noch einmal': [r`(3\cos(3t))'`, r`-9\sin(3t)`] }, result: r`Es kommt genau **−9 mal y** heraus, der Kollege hat recht.`, insight: r`Zwei Striche heißen Ordnung 2, und Ordnung 2 braucht zwei Startwerte: wo das Gewicht losgelassen wurde und mit welchem Schwung. Bei Ordnung 1 genügt einer.` }),
    life({ icon: '🔋', title: 'Was sagt das Datenblatt?', situation: r`Im Datenblatt eines Kondensators steht für das Laden \(U'=\frac{12-U}{4}\), U in Volt, t in Sekunden. Du sollst ohne Rechnerei erklären, wie sich die Spannung verhält: am Anfang, bei 8 Volt und am Ende.`, model: r`Setz die Spannung ein, dann hast du das Tempo der Änderung.`, calc: { 'Leer': [r`\frac{12-0}{4}`, r`3`], 'Bei 8 Volt': [r`\frac{12-8}{4}`, r`1`], 'Bei 12 Volt': [r`\frac{12-12}{4}`, r`0`] }, result: r`Erst steigt sie mit **3 Volt je Sekunde**, bei 8 Volt nur noch mit **1**, bei 12 Volt gar nicht mehr.`, insight: r`Es ist wieder der Kaffee, nur andersherum: Je näher am Ziel, desto langsamer. Die Gleichung ist linear, und die 12 ist das Störglied, nämlich die Spannung von außen.` }),
    life({ icon: '🪂', title: 'Warum der Fallschirmspringer nicht immer schneller wird', situation: r`Ein Fallschirmspringer fällt. Die Schwerkraft macht ihn je Sekunde um 10 m/s schneller, die Luft bremst mit dem Quadrat des Tempos: \(v'=10-0{,}004v^2\). Ein Bekannter meint, er müsse bis zum Boden immer schneller werden.`, model: r`Höchstes Tempo heißt \(v'=0\). Löse danach auf.`, calc: [r`10-0{,}004v^2=0`, r`v^2=2500`, r`v=50`], domain: { v: 'R+' }, result: r`Bei **50 m/s**, das sind 180 km/h, ist Schluss.`, insight: r`Die Gleichung ist nicht linear, weil \(v^2\) vorkommt. Trotzdem hast du das Wichtigste mit einer quadratischen Gleichung gefunden. Öffnet sich der Schirm, wird die Zahl vor \(v^2\) viel größer und das Endtempo viel kleiner.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Löst \(5e^{-2x}\) die Gleichung \(y'=-2y\)? Rechne die linke Seite.`, 1, [r`(5e^{-2x})'`, r`5\cdot(-2)\cdot e^{-2x}`, r`-10e^{-2x} # und −2 mal y ist dasselbe`]),
    faded('Zwei Zeilen fehlen', r`Löst \(x^3\) die Gleichung \(x\cdot y'=3y\)? Rechne die linke Seite.`, 2, [r`x\cdot(x^3)'`, r`x\cdot 3x^2`, r`3x^3 # genau 3 mal y`]),
    faded('Drei Zeilen fehlen', r`Bei welchem Stand ändert sich \(y'=30-5y\) nicht mehr?`, 3, [r`30-5y=0`, r`5y=30`, r`y=\frac{30}{5}`, r`y=6`]),
  ],
  quiz: quiz(
    [r`Welche Ordnung hat \(y'''+(y')^5=0\)?`, r`3`, '', r`3`],
    [r`\(y=e^{kx}\) löst \(y'=7y\). Wie groß ist k?`, r`7`, '', r`7`],
    [r`Ist \(y'+x^3\cdot y=0\) linear?`, r`\text{ja}`, '', r`? ja / nein`],
    [r`Wie steil ist die Lösung von \(y'=2x+y\) im Punkt (1 | 4)?`, r`6`, r`2\cdot 1+4=6`, r`6`],
    [r`Was ist das Störglied in \(y'+4y=\cos x\)?`, r`\cos x`, '', r`? cos x / 4y / y′`],
  ),
  summary: [
    box(r`\text{Ordnung: Striche zählen}`, r`\text{linear: y nur einzeln, nur hoch 1}`, r`\text{homogen: kein Summand ohne y}`),
    ol('Gleichung in Worten lesen: Die Änderung hängt ab von …', 'Drei Fragen: Ordnung, linear, homogen.', 'Probe: ableiten, beides einsetzen, für jedes x vergleichen.'),
  ],
});
