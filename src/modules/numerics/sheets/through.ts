/** Themenkarte: Newton-Schema und Splines. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { NU, nuLaw as L, nuSkill as S } from '../ids';

const r = String.raw;

export const THROUGH_SHEET = sheet({
  id: 'nu/through',
  moduleId: NU,
  title: 'Eine Kurve durch alle Punkte',
  icon: '🎢',
  minutes: 15,
  skills: [S('newton-poly'), S('spline')],
  lead: r`Du hast drei Messwerte und brauchst einen Wert **dazwischen**. Oder du willst eine Achterbahn bauen, die durch bestimmte Stützen geht, ohne dass den Leuten der Kopf wegfliegt. Beide Male suchst du eine Kurve, die alle Punkte genau trifft. Für wenige Punkte nimmst du das Newton-Schema, für viele setzt du kurze Bögen aneinander.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Die biegsame Latte des Bootsbauers',
        r`Früher zeichneten Bootsbauer den Rumpf so: Sie schlugen an den wichtigen Stellen Nägel in den Boden und legten eine dünne **Holzlatte** daran entlang. Die Latte biegt sich von allein so sanft wie möglich von Nagel zu Nagel. Kein Knick, keine Beule. Auf Englisch heißt so eine Latte *spline*, und genau daher hat die Kurve ihren Namen. Was die Latte von selbst kann, rechnen wir hier nach: An jedem Nagel müssen Höhe, Richtung und Biegung von links und rechts zusammenpassen.`,
        [
          ['Nägel', 'Messpunkte'],
          ['Latte', 'Spline'],
          ['zwei Bretter mit Kante aneinander', 'Knick'],
          ['Biegung der Latte', 'Krümmung'],
        ],
        r`Eine echte Latte bricht, wenn du sie zu stark biegst. Die Formel biegt sich immer.`,
      ),
      p(r`**Das musst du schon können:** Steigung zwischen zwei Punkten, siehe [[fn/linear-quadratic|Geraden und Parabeln]], und für Splines Ableitungen, siehe [[df/smooth|Glatt oder Knick]].`),
    ]),
    sec('newton', 'Das Newton-Schema', [
      p(r`Durch zwei Punkte geht eine Gerade, durch drei eine Parabel. Du könntest dafür ein Gleichungssystem lösen. Newton geht schneller: Er baut die Kurve **Punkt für Punkt** auf. Beispiel: (0 | 1), (1 | 3), (2 | 7).`),
      table(['x', 'y', 'Steigung', 'Unterschied'], ['0', '**1**', '', ''], ['1', '3', '**2**', ''], ['2', '7', '4', '**1**']),
      ol(r`**y-Werte** untereinander schreiben: 1, 3, 7.`, r`**Steigungen** zwischen Nachbarn: \(\frac{3-1}{1-0}=2\) und \(\frac{7-3}{2-1}=4\).`, r`**Unterschied der Steigungen** durch den ganzen Abstand vom ersten bis zum dritten Punkt: \(\frac{4-2}{2-0}=1\).`),
      p(r`Die fetten Zahlen in der obersten Schräge sind fertig. Sie stehen vor den Klammern:`),
      steps('Zusammensetzen', [r`1+2(x-0)+1(x-0)(x-1)`, r`1+2x+x^2-x # ausmultipliziert`, r`x^2+x+1`]),
      show(r`p(x)=c_0+c_1(x-x_0)+c_2(x-x_0)(x-x_1)`, L('newton')),
      p(r`Bei \(x=1{,}5\) bekommst du den Zwischenwert \(1{,}5^2+1{,}5+1=4{,}75\).`),
      tip(r`**Der große Vorteil:** Kommt später ein vierter Messpunkt dazu, bleibt alles stehen. Du rechnest nur eine Zahl mehr aus. Beim Gleichungssystem müsstest du von vorn anfangen.`),
      warn(r`Bei vielen Punkten fängt so eine Kurve an, zwischen den Punkten wild zu schwingen. Ab etwa sechs Punkten nimm lieber Splines.`),
    ], S('newton-poly')),
    sec('spline', 'Splines: kurze Bögen, glatt verbunden', [
      p(r`Statt einer langen, komplizierten Kurve nimmst du zwischen je zwei Punkten einen eigenen kurzen Bogen. An der **Nahtstelle** muss dreierlei stimmen:`),
      table(['Was muss gleich sein?', 'Wenn nicht'], [r`Höhe \(s\)`, 'Sprung'], [r`Steigung \(s'\)`, 'Knick'], [r`Krümmung \(s''\)`, 'Ruck, den man spürt, aber kaum sieht']),
      show(r`s_1(x_1)=s_2(x_1),\quad s_1'(x_1)=s_2'(x_1),\quad s_1''(x_1)=s_2''(x_1)`, L('spline')),
      p(r`Beispiel: Links gilt \(s_1(x)=x^2\) bis \(x=1\). Rechts schreiben wir \(s_2(x)=a+b(x-1)+c(x-1)^2\). Bei \(x=1\) sind alle Klammern 0, darum sind die Zahlen direkt abzulesen:`),
      ul(r`**a** ist die Höhe: \(1^2=1\).`, r`**b** ist die Steigung: \(2\cdot 1=2\).`, r`**c** ist die halbe Krümmung: \(\frac{2}{2}=1\).`),
      h('Wie liegt die Latte von allein?'),
      p(r`Ist die Latte an den Enden frei, hat sie dort keine Biegung. Durch drei Punkte im gleichen Abstand h ist ihre Krümmung in der Mitte \(M=\frac{3(y_0-2y_1+y_2)}{2h^2}\). Für (0 | 0), (1 | 2), (2 | 0) heißt das:`),
      steps('Krümmung in der Mitte', [r`\frac{3\cdot(0-2\cdot 2+0)}{2\cdot 1^2}`, r`\frac{-12}{2}`, r`-6 # negativ: Die Latte wölbt sich nach oben`]),
    ], S('spline')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`p(x)=c_0+c_1x+c_2x^2`, r`1+2\cdot 2+1\cdot 2^2=7`, r`Bei x = 2 kommt 9 heraus, gemessen wurden aber 7. Die Zahlen gehören vor die Klammern, nicht vor x und x².`, r`1+2\cdot 2+1\cdot 2\cdot(2-1)=7`, undefined, r`p(x)=c_0+c_1(x-x_0)+c_2(x-x_0)(x-x_1)`),
      ul(r`In der dritten Spalte durch den Nachbarabstand teilen. Es ist der **ganze** Abstand.`, r`Beim Spline x statt \(x-x_1\) einsetzen.`, 'Nur auf gleiche Höhe achten und den Knick übersehen.'),
    ]),
  ],
  everyday: [
    life({ icon: '🌡️', title: 'Wie warm war es um halb elf?', situation: r`Deine Wetterstation speichert nur zu vollen Stunden: 9 Uhr 12 °C, 10 Uhr 16 °C, 11 Uhr 18 °C. Dein Nachbar behauptet, um halb elf seien es schon 18 °C gewesen. Kann das sein?`, model: r`Zähl die Stunden ab 9 Uhr: x = 0, 1, 2. Steigungen 4 und 2, dritte Spalte \(\frac{2-4}{2}=-1\). Gesucht ist x = 1,5.`, calc: [r`12+4\cdot 1{,}5-1\cdot 1{,}5\cdot 0{,}5`, r`18-0{,}75`, r`17{,}25`], result: r`Ungefähr **17,3 °C**. Der Nachbar liegt etwas zu hoch.`, insight: r`Die gerade Verbindung zwischen 16 und 18 hätte 17 °C ergeben. Die Parabel merkt, dass der Anstieg nachlässt, und liegt deshalb in der Mitte etwas darüber.` }),
    life({ icon: '👶', title: 'Wachstum zwischen den Messstrichen', situation: r`Am Türrahmen stehen Striche: mit 2 Jahren 88 cm, mit 4 Jahren 103 cm, mit 6 Jahren 116 cm. Oma fragt, wie groß das Kind mit 5 war.`, model: r`Steigungen: \(\frac{15}{2}=7{,}5\) und \(\frac{13}{2}=6{,}5\). Dritte Spalte: \(\frac{6{,}5-7{,}5}{4}=-0{,}25\).`, calc: [r`88+7{,}5\cdot(5-2)-0{,}25\cdot(5-2)\cdot(5-4)`, r`88+22{,}5-0{,}75`, r`109{,}75`], result: r`Ungefähr **110 cm**.`, insight: r`Dieselbe Formel für 20 Jahre gibt \(88+135-72=151\) cm und fällt danach sogar wieder. Zwischen den Punkten ist die Kurve gut, weit außerhalb ist sie Unsinn.` }),
    life({ icon: '🛹', title: 'Die Rampe ohne Schlagloch', situation: r`Du baust eine Skaterampe. Der erste Teil folgt \(y=0{,}5x^2\) bis \(x=2\) (in Metern). Danach soll ein gerades Brett anschließen. Wie steil muss es stehen, damit die Rollen nicht hängen bleiben?`, model: r`Höhe und Steigung an der Nahtstelle müssen gleich sein. Die Steigung von \(0{,}5x^2\) ist \(x\).`, calc: { 'Höhe in m': [r`0{,}5\cdot 2^2`, r`2`], 'Winkel in Grad': [r`\frac{180}{\pi}\cdot\arctan(2) # # 63.4`] }, result: r`Das Brett beginnt auf 2 m Höhe mit Steigung **2**, das sind gut 63°.`, insight: r`Knick gibt es jetzt keinen. Du spürst trotzdem einen Ruck, weil die Biegung plötzlich aufhört. Für wirklich sanfte Übergänge muss auch die Krümmung passen.` }),
  ],
  engineering: [
    life({ icon: '💧', title: 'Der Wert, der nicht in der Tabelle steht', situation: r`Für eine Pumpe brauchst du die Zähigkeit von Wasser bei 25 °C. In der Tabelle stehen nur 20 °C mit 1,00, 30 °C mit 0,80 und 40 °C mit 0,65 (in mPa·s).`, model: r`Steigungen −0,02 und −0,015 je Grad. Dritte Spalte: \(\frac{-0{,}015+0{,}02}{20}=0{,}00025\).`, calc: [r`1-0{,}02\cdot 5+0{,}00025\cdot 5\cdot(-5)`, r`0{,}9-0{,}00625`, r`0{,}89375`], result: r`Rund **0,89 mPa·s**. In genauen Tabellen steht derselbe Wert.`, insight: r`Einfach die Mitte zu nehmen ergäbe 0,90. Auch gut, aber mit drei Punkten hast du fast umsonst eine Stelle mehr.` }),
    life({ icon: '🚄', title: 'Warum Gleise nicht einfach im Kreis gehen', situation: r`Ein Zug fährt mit 40 m/s aus der Geraden direkt in einen Kreisbogen mit 800 m Radius. Im selben Augenblick drückt ihn eine Beschleunigung von \(\frac{v^2}{r}\) zur Seite. Wie stark ist sie, und was hat das mit Splines zu tun?`, model: r`Einsetzen. Auf der Geraden ist die Krümmung 0, im Bogen \(\frac{1}{800}\).`, calc: [r`\frac{40^2}{800}`, r`\frac{1600}{800}`, r`2`], result: r`**2 m/s²**, und zwar von einer Zehntelsekunde auf die andere. Da fliegt der Kaffee vom Tisch.`, insight: r`Höhe und Steigung passen an dieser Naht, die Krümmung nicht. Deshalb liegt zwischen Gerade und Kreis immer ein **Übergangsbogen**, dessen Krümmung langsam wächst. Bei Achterbahnen ist es genauso.` }),
    life({ icon: '🖋️', title: 'Der Bogen im Buchstaben S', situation: r`Eine Schriftgestalterin setzt zwei Bögen aneinander. Der erste ist \(s_1(x)=x^3-2x+1\) und endet bei \(x=1\). Welche Höhe, Steigung und Krümmung muss der zweite Bogen am Anfang haben?`, model: r`Ableitungen: \(3x^2-2\) und \(6x\). Überall 1 einsetzen.`, calc: { 'Höhe': [r`1^3-2\cdot 1+1`, r`0`], 'Steigung': [r`3\cdot 1^2-2`, r`1`], 'Krümmung': [r`6\cdot 1`, r`6`] }, result: r`Der zweite Bogen beginnt mit \(0+1\cdot(x-1)+3(x-1)^2+\ldots\)`, insight: r`Vor dem Quadrat steht die **halbe** Krümmung, also 3. Mit dem Glied dahinter steuert sie dann, wo der Bogen landet. So sind alle Schriften gebaut, die du gerade liest.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Newton-Schema für (0 | 2), (1 | 5), (2 | 12): Steigungen 3 und 7, dritte Spalte 2. Multiplizier aus.`, 1, [r`2+3x+2x(x-1)`, r`2+3x+2x^2-2x`, r`2x^2+x+2`]),
    faded('Zwei Zeilen fehlen', r`Bei (1 | 4), (3 | 10), (4 | 16) sind die Steigungen 3 und 6. Wie groß ist die Zahl in der dritten Spalte?`, 2, [r`\frac{6-3}{4-1}`, r`\frac{3}{3}`, r`1`]),
    faded('Zwei Zeilen fehlen', r`Links gilt \(s_1(x)=x^3\) bis \(x=2\). Setz Höhe, Steigung und halbe Krümmung ein und multiplizier zur Kontrolle aus.`, 2, [r`8+12(x-2)+6(x-2)^2`, r`8+12x-24+6x^2-24x+24`, r`6x^2-12x+8`]),
  ],
  quiz: quiz(
    [r`Durch wie viele Punkte ist eine Parabel festgelegt?`, r`3`, '', r`3`],
    [r`Punkte (0 | 5) und (2 | 11). Wie groß ist \(c_1\)?`, r`3`, r`\frac{11-5}{2-0}=3`, r`3`],
    [r`Steigungen 2 und 8, die Punkte liegen bei 0, 1 und 3. Wie groß ist \(c_2\)?`, r`2`, r`\frac{8-2}{3-0}=2`, r`2`],
    [r`Höhe gleich, Steigung verschieden. Was siehst du?`, r`\text{einen Knick}`, '', r`? einen Knick / einen Sprung / gar nichts`],
    [r`Links \(s_1(x)=x^2+x\) bis \(x=2\). Welche Steigung braucht der nächste Bogen dort?`, r`5`, r`2\cdot 2+1=5`, r`5`],
  ),
  summary: [
    box(r`c_1=\frac{y_1-y_0}{x_1-x_0},\quad c_2=\frac{\text{Steigung}_2-\text{Steigung}_1}{x_2-x_0}`, r`p(x)=c_0+c_1(x-x_0)+c_2(x-x_0)(x-x_1)`),
    ol('Wenige Punkte: Newton-Schema, oberste Schräge ablesen.', 'Neuer Punkt: nur eine Zahl dazurechnen.', 'Viele Punkte: kurze Bögen. An jeder Naht Höhe, Steigung, Krümmung vergleichen.', 'Nur zwischen den Punkten ablesen, nicht weit außerhalb.'),
  ],
});
