/** Themenkarte Extremwert- und Steckbriefaufgaben. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { DF, dfLaw as L, dfSkill as S } from '../ids';

const r = String.raw;

export const OPTIMIZE_SHEET = sheet({
  id: 'df/optimize',
  moduleId: DF,
  title: 'Das Beste finden, die Kurve bauen',
  icon: '🥫',
  minutes: 15,
  skills: [S('optimize'), S('fitting')],
  lead: r`Bisher war die Funktion immer schon da. Jetzt stellst du sie selbst auf. Einmal, um das Beste herauszuholen: am wenigsten Blech, am meisten Fläche. Und einmal, weil du weißt, wie die Kurve verlaufen soll, und die passende Gleichung suchst.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Die Dusche richtig einstellen',
        r`Du drehst am Regler der Dusche. Erst zu kalt, dann angenehmer, dann zu heiß. Irgendwo dazwischen ist es genau richtig, und dort macht ein **winziger** Dreh fast keinen Unterschied mehr. Daran erkennst du den besten Punkt: Drehst du ein bisschen in die eine oder andere Richtung, ändert sich so gut wie nichts. Die Steigung ist null. Steht der Regler dagegen schon am Anschlag und es ist immer noch zu kalt, dann ist der Anschlag das Beste, was du bekommen kannst.`,
        [
          ['Reglerstellung', 'x'],
          ['wie angenehm es ist', 'Zielfunktion'],
          ['kleiner Dreh ändert nichts', r`\(f'(x)=0\)`],
          ['Regler am Anschlag', 'Rand des erlaubten Bereichs'],
        ],
        r`Bei der Dusche merkst du es sofort. Bei einer Maschine kostet jeder Versuch Geld, deshalb rechnet man vorher.`,
      ),
      p(r`**Das musst du schon können:** Hoch- und Tiefpunkte finden, siehe [[df/extrema|Gipfel, Tal und Wendepunkt]].`),
    ]),
    sec('optimize', 'In vier Schritten zum besten Wert', [
      ol('**Ziel:** Was soll möglichst groß oder klein werden? Schreib eine Formel dafür auf.', '**Zwang:** Was ist vorgegeben? Damit ersetzt du alle Buchstaben bis auf einen.', '**Null:** Ableiten, gleich 0 setzen, auflösen.', '**Rand:** Mit den Grenzen vergleichen und die Frage beantworten.'),
      p(r`Beispiel: Mit 20 m Zaun sollst du an einer Hauswand ein möglichst großes Gehege bauen. An der Wand brauchst du keinen Zaun.`),
      p(r`**Ziel:** Fläche \(A=x\cdot y\). **Zwang:** zwei Seiten x und eine Seite y ergeben 20 m, also \(y=20-2x\). Eingesetzt hängt die Fläche nur noch von x ab: \(A(x)=20x-2x^2\).`),
      steps('Null', [r`20-4x=0`, r`4x=20`, r`x=5`]),
      p(r`Dann ist \(y=10\) und die Fläche 50 m². **Rand:** x liegt zwischen 0 und 10. An beiden Enden ist die Fläche 0. Also sind 50 wirklich das Beste.`),
      show(r`\text{größter Wert bei } f'(x)=0\ \text{oder am Rand}`, L('optimum')),
      warn(r`Der Rand gewinnt manchmal. Ist an der Hauswand nur Platz für 8 m, dann darf y nicht 10 sein. Die beste erlaubte Lösung liegt dann genau bei \(y=8\).`),
    ], S('optimize')),
    sec('can', 'Die Dose mit einem Liter', [
      p(r`Eine Dose soll 1000 cm³ fassen und möglichst wenig Blech brauchen. **Ziel:** Boden, Deckel und Mantel, also \(2\pi r^2+2\pi rh\). **Zwang:** \(\pi r^2h=1000\), also \(h=\frac{1000}{\pi r^2}\). Setzt du das ein, kürzt sich fast alles, und es bleibt \(O(r)=2\pi r^2+\frac{2000}{r}\).`),
      steps('Null', [r`4\pi r-\frac{2000}{r^2}=0`, r`4\pi r^3=2000 # mal r²`, r`r^3=\frac{500}{\pi} # rund 159`], { r: 'R+' }),
      p(r`Das ergibt \(r\approx 5{,}4\) cm und \(h\approx 10{,}8\) cm. Die beste Dose ist also **genauso hoch wie breit**. Das gilt für jede Größe.`),
      tip(r`Warum sehen Getränkedosen dann schmaler aus? Weil sie gut in der Hand liegen sollen und weil Deckel und Boden dicker sind als der Mantel. Das Ziel war also ein anderes.`),
    ], S('optimize')),
    sec('fit', 'Steckbrief: Die Kurve ist gesucht', [
      p(r`Umgekehrt ist es, wenn du weißt, wie die Kurve aussehen soll. Du schreibst sie mit unbekannten Vorzahlen auf und übersetzt jede Eigenschaft in eine Gleichung.`),
      table(['Im Text steht', 'Das heißt'], ['geht durch (2 | 5)', r`\(f(2)=5\)`], ['Hochpunkt (2 | 5)', r`\(f(2)=5\) und \(f'(2)=0\)`], ['Wendepunkt (2 | 5)', r`\(f(2)=5\) und \(f''(2)=0\)`], ['berührt bei 2 die x-Achse', r`\(f(2)=0\) und \(f'(2)=0\)`], ['hat bei 2 die Steigung 7', r`\(f'(2)=7\)`]),
      p(r`Beispiel: Eine Parabel \(ax^2+c\) hat den Hochpunkt \((0\mid 4)\) und die Nullstelle 2. Der Hochpunkt liefert \(c=4\). Dass sie bei 0 waagerecht ist, steckt schon in der Form ohne \(bx\). Bleibt die Nullstelle:`),
      steps('f(2) = 0', [r`a\cdot 2^2+4=0`, r`4a=-4`, r`a=-1`]),
      p(r`Die Parabel heißt \(-x^2+4\).`),
      show(r`\text{Extrempunkt }(p\mid q)\Rightarrow f(p)=q,\ f'(p)=0`, L('profile')),
      h('Wie viele Gleichungen brauchst du?'),
      p(r`So viele wie unbekannte Vorzahlen: drei für eine Parabel, vier für eine Funktion dritten Grades. Danach löst du das Gleichungssystem und machst die Probe.`),
    ], S('fitting')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\text{Hochpunkt }(2\mid 5)\Rightarrow f(2)=5`, r`2\cdot 2=0`, r`Auch \(x^2+1\) geht durch \((2\mid 5)\), hat dort aber die Steigung 4 und keinen Hochpunkt. Die zweite Gleichung fehlt.`, r`2\cdot 2=4`, undefined, r`f(2)=5\ \text{und}\ f'(2)=0`),
      ul(r`Mit zwei Variablen ableiten. Erst eine ersetzen, dann ableiten.`, r`Nur x angeben, obwohl nach der Fläche oder den Kosten gefragt ist.`, r`Eine Lösung hinschreiben, die nicht passt, etwa eine negative Länge.`, r`Den Rand vergessen.`),
    ]),
  ],
  everyday: [
    life({ icon: '🎁', title: 'Die größte Schachtel aus einem Karton', situation: r`Du hast ein quadratisches Stück Karton, 12 cm mal 12 cm. An jeder Ecke schneidest du ein kleines Quadrat weg und klappst die Ränder hoch. Schneidest du wenig weg, wird die Schachtel flach. Schneidest du viel weg, wird sie hoch, aber winzig. Wo ist die Mitte?`, model: r`**Ziel:** Volumen \(x\cdot(12-2x)^2=4x^3-48x^2+144x\). Ableitung: \(12x^2-96x+144\). Erlaubt ist x zwischen 0 und 6.`, calc: { 'Ableitung null': [r`12x^2-96x+144=0`, r`x^2-8x+12=0`, r`x=2\lor x=6`], 'Volumen bei 2': [r`2\cdot(12-2\cdot 2)^2`, r`2\cdot 64`, r`128`] }, result: r`Schneide **2 cm** weg, dann passen **128 cm³** hinein.`, insight: r`Die zweite Lösung 6 ist der Rand: Dann hättest du den ganzen Karton weggeschnitten. Es lohnt sich also immer zu fragen, was eine Lösung in Wirklichkeit bedeutet. Das beste x ist übrigens immer ein Sechstel der Seite.` }),
    life({ icon: '🍋', title: 'Der beste Preis für Limonade', situation: r`Auf dem Schulfest verkauft ihr Limonade. Bei 2 € nehmen 60 Leute eine. Aus dem letzten Jahr wisst ihr: Jeder Euro mehr vertreibt 20 Käufer, jeder Euro weniger bringt 20 dazu. Die Zutaten kosten 1 € je Becher. Welcher Preis bringt den größten Gewinn?`, model: r`Beim Preis x kommen \(100-20x\) Käufer, und je Becher bleiben \(x-1\) Euro. **Ziel:** \((x-1)(100-20x)\), ausmultipliziert \(-20x^2+120x-100\).`, calc: { 'Ableitung null': [r`-40x+120=0`, r`40x=120`, r`x=3`], 'Gewinn': [r`(3-1)(100-20\cdot 3)`, r`2\cdot 40`, r`80`] }, result: r`Bei **3 €** kommen zwar nur noch 40 Leute, aber es bleiben **80 €**. Bei 2 € wären es 60 €.`, insight: r`Mehr Käufer heißt nicht mehr Gewinn. Der beste Preis liegt genau in der Mitte zwischen 1 €, wo nichts übrig bleibt, und 5 €, wo niemand mehr kauft.` }),
    life({ icon: '🏊', title: 'Der schnellste Weg zum Rettungsring', situation: r`Ein Bademeister steht am Ufer. Er läuft 5 Meter in der Sekunde, schwimmt aber nur 1 Meter in der Sekunde. Ein Kollege hat für seinen Weg die Zeit ausgerechnet, abhängig davon, bei welchem x er ins Wasser springt: ungefähr \(0{,}1x^2-1{,}6x+20\) Sekunden, für x von 0 bis 10. Wo soll er springen?`, model: r`**Ziel** ist die kleinste Zeit. Ableitung \(0{,}2x-1{,}6\) gleich 0 setzen, dann mit den Rändern vergleichen.`, calc: { 'Ableitung null': [r`0{,}2x-1{,}6=0`, r`0{,}2x=1{,}6`, r`x=8`], 'Zeit bei 8': [r`0{,}1\cdot 8^2-1{,}6\cdot 8+20`, r`13{,}6`], 'Zeit am Rand bei 10': [r`0{,}1\cdot 10^2-1{,}6\cdot 10+20`, r`14`], 'Zeit am Rand bei 0': [r`20`] }, result: r`Bei **8 Metern** ins Wasser, dann dauert es **13,6 Sekunden**.`, insight: r`Der gerade Weg ist nicht der schnellste, weil Schwimmen so langsam ist. Licht macht es genauso: An einer Wasseroberfläche knickt es so ab, dass die Laufzeit am kürzesten wird.` }),
  ],
  engineering: [
    life({ icon: '⛽', title: 'Sparsamste Geschwindigkeit eines Schiffs', situation: r`Ein Frachtschiff verbraucht je Stunde umso mehr Treibstoff, je schneller es fährt. Besatzung und Miete kosten aber auch jede Stunde. Die Reederei hat die Kosten je Kilometer zusammengefasst: \(k(x)=2x+\frac{800}{x}\) Euro, x in Kilometern je Stunde. Wie schnell soll es fahren?`, model: r`Ableitung \(2-\frac{800}{x^2}\) gleich 0 setzen.`, calc: { 'Ableitung null': [r`2-\frac{800}{x^2}=0`, r`2x^2=800`, r`x^2=400`, r`x=20`], 'Kosten je Kilometer': [r`2\cdot 20+\frac{800}{20}`, r`80`] }, domain: { x: 'R+' }, result: r`Mit **20 km/h** kostet jeder Kilometer **80 €**.`, insight: r`Im besten Punkt sind beide Anteile gleich groß, je 40 €. Das ist bei „etwas mal x plus etwas durch x“ immer so und eine schnelle Kontrolle. Reedereien fahren bei teurem Treibstoff tatsächlich langsamer.` }),
    life({ icon: '🛝', title: 'Eine Rutsche entwerfen', situation: r`Eine Wasserrutsche beginnt 4 Meter hoch und soll nach 4 Metern (waagerecht gemessen) unten ankommen. Damit niemand hart aufschlägt, muss sie oben und unten waagerecht sein. Gesucht ist eine Funktion dritten Grades \(ax^3+bx^2+cx+d\), die das leistet.`, model: r`Vier Eigenschaften, vier Gleichungen: \(f(0)=4\) gibt d = 4. \(f'(0)=0\) gibt c = 0. \(f'(4)=0\) gibt \(48a+8b=0\), also b = −6a. Bleibt \(f(4)=0\).`, calc: { 'f(4) = 0 mit b = −6a': [r`64a-96a+4=0`, r`-32a=-4`, r`a=\frac{1}{8}`], 'b': [r`-6\cdot\frac{1}{8}`, r`-\frac{3}{4}`] }, result: r`\(f(x)=\frac18x^3-\frac34x^2+4\)`, insight: r`Die steilste Stelle ist der Wendepunkt in der Mitte bei x = 2. Dort ist die Rutsche mit 1,5 abwärts geneigt. Ist das zu steil, muss sie länger werden. So fließt ein Ergebnis gleich wieder in den Entwurf zurück.` }),
    life({ icon: '🔩', title: 'Der Balken aus dem Baumstamm', situation: r`Aus einem runden Stamm mit 30 cm Durchmesser wird ein rechteckiger Balken gesägt. Seine Tragkraft wächst mit Breite mal Höhe zum Quadrat. Ein Quadrat nutzt den Stamm gut aus, aber trägt es auch am meisten? Der Zimmermann möchte die beste Breite x wissen.`, model: r`**Zwang** nach Pythagoras: \(x^2+h^2=900\). **Ziel:** \(x\cdot h^2=x(900-x^2)=900x-x^3\). Ableitung \(900-3x^2\).`, calc: { 'Ableitung null': [r`900-3x^2=0`, r`3x^2=900`, r`x^2=300`], 'Höhe zum Quadrat': [r`900-300`, r`600`] }, numbers: [r`\sqrt{300} # 17.3`, r`\sqrt{600} # 24.5`], result: r`Rund **17,3 cm breit und 24,5 cm hoch**. Das Verhältnis ist 1 zu 1,41.`, insight: r`Zimmerleute kannten diese Regel lange vor der Ableitung als „5 zu 7“. Hochkant trägt ein Balken viel mehr als quadratisch, weil die Höhe im Quadrat zählt.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Ein Rechteck hat den Umfang 24, also ist die Fläche \(12x-x^2\). Die Ableitung ist \(12-2x\).`, 1, [r`12-2x=0`, r`2x=12`, r`x=6`]),
    faded('Zwei Zeilen fehlen', r`Für welches \(x>0\) ist \(x+\frac{49}{x}\) am kleinsten? Die Ableitung ist \(1-\frac{49}{x^2}\).`, 2, [r`1-\frac{49}{x^2}=0`, r`x^2=49`, r`x=7`], { x: 'R+' }),
    faded('Drei Zeilen fehlen', r`Eine Parabel \(ax^2+c\) hat den Tiefpunkt \((0\mid -18)\) und die Nullstelle 3.`, 3, [r`a\cdot 3^2-18=0`, r`9a=18`, r`a=\frac{18}{9}`, r`a=2`]),
  ],
  quiz: quiz(
    [r`Mit 40 m Zaun an einer Wand: Wie lang sind die beiden Seiten, die von der Wand wegführen, bei größter Fläche?`, r`10`, r`40-4\cdot 10=0`, r`10`],
    [r`Wie viele Gleichungen liefert die Angabe „Hochpunkt (1 | 6)“?`, r`2`, '', r`2`],
    [r`Welche Gleichung kommt bei einem Wendepunkt bei 3 dazu?`, r`f''(3)=0`, '', r`? f″(3) = 0 / f′(3) = 0 / f(3) = 0`],
    [r`Für welches \(x>0\) ist \(x+\frac{25}{x}\) am kleinsten?`, r`5`, r`1-\frac{25}{5^2}=0`, r`5`],
    [r`Größter Wert von \(x^2\) für x zwischen −1 und 3?`, r`9`, r`3^2=9`, r`9`],
  ),
  summary: [
    box(r`\text{Ziel, Zwang, null, Rand}`, r`\text{Punkt} \to f\quad\text{Richtung} \to f'\quad\text{Wende} \to f''`),
    p(r`**Merksatz:** Erst eine Formel mit einer Variablen, dann ableiten, zum Schluss die Ränder.`),
  ],
});
