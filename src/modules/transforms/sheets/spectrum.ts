/** Themenkarte: Spektrum lesen und Fourier-Transformation einzelner Impulse. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { NU, nuLaw as L, nuSkill as S } from '../../numerics/ids';

const r = String.raw;

export const SPECTRUM_SHEET = sheet({
  id: 'nu/spectrum',
  moduleId: NU,
  title: 'Was steckt im Klang?',
  icon: '📶',
  minutes: 14,
  skills: [S('spectrum'), S('fourier-transform')],
  lead: r`Auf der Stereoanlage tanzen Balken auf und ab: links die Bässe, rechts die hohen Töne. Das ist ein **Spektrum**. Es zeigt nicht, wann etwas passiert, sondern **welche Frequenzen** drinstecken und wie stark. Mechaniker hören damit kaputte Lager, Funker finden freie Kanäle.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Der Regenbogen im Glas',
        r`Weißes Licht fällt durch ein Glasprisma, und dahinter liegt ein Regenbogen an der Wand. Die Farben waren vorher schon da, nur alle übereinander. Das Prisma hat sie **sortiert**. Hältst du eine Neonröhre davor, siehst du keinen durchgehenden Bogen, sondern nur ein paar scharfe Linien. Genauso ist es mit Schwingungen: Ein lang ausgehaltener Ton gibt einzelne Linien, ein kurzer Knall einen durchgehenden Bogen. Am Muster erkennst du, wer da leuchtet oder klingt.`,
        [
          ['weißes Licht', 'Schwingung über der Zeit'],
          ['Prisma', 'Fourier-Zerlegung'],
          ['Farbe', 'Frequenz'],
          ['Helligkeit an der Stelle', r`Amplitude \(A_n\)`],
        ],
        r`Das Prisma zeigt nur, wie hell jede Farbe ist. Die Rechnung kennt zusätzlich den Winkel, also wann jede Welle ihren Höhepunkt hat.`,
      ),
      p(r`**Das musst du schon können:** was \(a_n\) und \(b_n\) sind, siehe [[nu/fourier|Jeder Ton aus Sinuswellen]].`),
    ]),
    sec('lines', 'Aus zwei Zahlen wird eine Linie', [
      p(r`Zu jeder Frequenz gehören zwei Zahlen: a für den Kosinus, b für den Sinus. Beide zusammen sind **eine einzige Welle**, nur etwas verschoben. Weil Sinus und Kosinus ihre Höhepunkte ein Viertel versetzt haben, stehen a und b senkrecht aufeinander wie im rechtwinkligen Dreieck.`),
      steps(r`\(3\cos(\omega t)+4\sin(\omega t)\)`, [r`\sqrt{3^2+4^2}`, r`5 # so hoch ist die Welle`]),
      show(r`A_n=\sqrt{a_n^2+b_n^2},\quad\tan\varphi_n=\frac{b_n}{a_n}`, L('spectrum')),
      h('Grundton und stärkste Linie'),
      p(r`Eine Klarinette spielt einen Ton. Im Spektrum stehen 150 Hz mit Stärke 4, 450 Hz mit Stärke 7 und 750 Hz mit Stärke 2. Am lautesten ist die Linie bei 450 Hz. Der **Grundton** ist trotzdem 150 Hz, denn alle anderen sind Vielfache davon.`),
      tip(r`Der Grundton ist die größte Zahl, die in alle Frequenzen ohne Rest passt. Er darf sogar fehlen: Aus 400, 600 und 1000 Hz hört dein Ohr einen Ton mit 200 Hz heraus.`),
    ], S('spectrum')),
    sec('pulse', 'Einmal ist auch ein Spektrum', [
      p(r`Was, wenn sich nichts wiederholt, wie bei einem Hammerschlag? Dann rücken die Linien immer enger zusammen, bis eine **durchgehende Kurve** entsteht. Für einen Rechteckimpuls mit Höhe A und Dauer T heißt sie:`),
      show(r`F(f)=A\cdot T\cdot\frac{\sin(\pi fT)}{\pi fT}`, L('fourier-transform')),
      p(r`Zwei Werte musst du kennen. Ganz in der Mitte bei \(f=0\) steht die **Fläche** \(A\cdot T\). Zum ersten Mal 0 wird die Kurve bei \(f=\frac{1}{T}\). Für einen Impuls mit 3 V und 2 ms sind das:`),
      steps('Fläche in V · ms', [r`3\cdot 2`, r`6`]),
      steps('Erste Nullstelle in kHz', [r`\frac{1}{2}`, r`0{,}5`]),
      h('Kurz heißt breit'),
      table(['Dauer', 'erste Nullstelle'], ['1 s', '1 Hz'], ['1 ms', '1 kHz'], ['1 µs', '1 MHz']),
      warn(r`Du kannst nicht beides haben: einen sehr kurzen Impuls **und** eine genaue Frequenz. Um einen Ton zu erkennen, musst du ihm eine Weile zuhören.`),
    ], S('fourier-transform')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`A=a+b`, r`\sqrt{6^2+8^2}=6+8`, r`Links steht 10, rechts 14. So hoch wäre die Welle nur, wenn Sinus und Kosinus gleichzeitig oben wären.`, r`\sqrt{6^2+8^2}=10`, undefined, r`A=\sqrt{a^2+b^2}`),
      ul('Die lauteste Linie für den Grundton halten.', 'Glauben, dass ein kurzer Impuls ein schmales Spektrum hat. Es ist umgekehrt.', 'Stärken verschiedener Frequenzen einfach zusammenzählen. Auch dort gilt die Wurzel aus den Quadraten.'),
    ]),
  ],
  everyday: [
    life({ icon: '☎️', title: 'Warum am Telefon jeder dünn klingt', situation: r`Eine alte Telefonleitung lässt nur 300 bis 3400 Hz durch. Dein Vater spricht mit einem Grundton von 100 Hz. Welche seiner Wellen kommt als erste an?`, model: r`Seine Wellen liegen bei 100, 200, 300 Hz und so weiter. Gesucht ist die erste ab 300.`, calc: [r`\frac{300}{100}`, r`3`], result: r`Erst die **dritte** Welle kommt durch. Der Grundton fehlt.`, insight: r`Du hörst trotzdem eine tiefe Männerstimme. Dein Gehirn erkennt den Abstand von 100 Hz zwischen den Linien und ergänzt den fehlenden Grundton selbst.` }),
    life({ icon: '🎈', title: 'Der Knall verrät den Raum', situation: r`Tontechniker lassen in einem leeren Saal einen Luftballon platzen und nehmen das Echo auf. Der Knall dauert nur etwa 0,1 ms. Bis zu welcher Frequenz prüft er den Raum?`, model: r`Fast alles steckt unterhalb der ersten Nullstelle bei 1 durch T.`, calc: [r`\frac{1}{0{,}0001}`, r`10000`], result: r`Bis rund **10 000 Hz**.`, insight: r`Mit einem einzigen Ballon bekommst du alle Töne auf einmal. Mit einer Stimmgabel müsstest du tausend Messungen machen, eine für jede Frequenz.` }),
    life({ icon: '🎸', title: 'Die Gitarre am Handy stimmen', situation: r`Deine Stimm-App zeigt für die A-Saite Linien bei 109, 218 und 327 Hz. Die mittlere ist am stärksten. Soll sind 110 Hz. Musst du die Saite spannen oder lockern?`, model: r`Grundton ist die Zahl, die in alle passt. Dann mit dem Sollwert vergleichen.`, calc: { 'Grundton': [r`\frac{218}{2}`, r`109`], 'Abweichung in %': [r`\frac{110-109}{110}\cdot 100 # # 0.909`] }, result: r`Der Grundton ist **109 Hz**, knapp 1 % zu tief. Also **spannen**.`, insight: r`Eine schlechte App nimmt die stärkste Linie, 218 Hz, und zeigt dir einen Ton eine ganze Oktave höher an.` }),
  ],
  engineering: [
    life({ icon: '🔧', title: 'Das Lager kündigt sich an', situation: r`Eine Pumpe dreht 25-mal je Sekunde. Im Schwingungsspektrum stehen 25 Hz mit Stärke 6 und 50 Hz mit Stärke 2, wie immer. Neu ist eine Linie bei 89 Hz mit Stärke 1. Ist sie ein Vielfaches der Drehzahl?`, model: r`Durch die Drehzahl teilen und schauen, ob es aufgeht.`, calc: [r`\frac{89}{25}`, r`3{,}56`], result: r`Nein, **3,56** ist keine ganze Zahl. Die Linie kommt nicht von einer Unwucht.`, insight: r`Solche krummen Vielfachen sind typisch für Wälzlager: Rollt eine Kugel über eine kleine Macke, klopft es mit einer eigenen Frequenz. Man tauscht das Lager Wochen, bevor es bricht.` }),
    life({ icon: '🔈', title: 'Wie sauber ist der Verstärker?', situation: r`Du speist einen reinen Ton ein. Am Ausgang misst du den Grundton mit 5 V, dazu eine zweite Welle mit 0,03 V und eine dritte mit 0,04 V. Wie groß ist der Klirrfaktor?`, model: r`Oberwellen über die Quadrate zusammenzählen, dann durch den Grundton.`, calc: { 'Oberwellen in V': [r`\sqrt{0{,}03^2+0{,}04^2}`, r`0{,}05`], 'in %': [r`\frac{0{,}05}{5}\cdot 100`, r`1`] }, result: r`**1 %**.`, insight: r`Bei Lautsprechern ist das ein guter Wert, bei einem Verstärker eher mäßig. Dort steht oft 0,01 % im Datenblatt.` }),
    life({ icon: '📡', title: 'Zwei Boote im Radar', situation: r`Ein Schiffsradar sendet Impulse von 0,2 µs. Wie breit muss der Empfänger mindestens hören, damit der Impuls nicht verschmiert, und wie lang ist der Impuls in Metern? Funk läuft mit 300 m je Mikrosekunde.`, model: r`Breite rund 1 durch T, Länge ist Tempo mal Zeit.`, calc: { 'Breite in MHz': [r`\frac{1}{0{,}2}`, r`5`], 'Länge in m': [r`300\cdot 0{,}2`, r`60`] }, result: r`**5 MHz** breit und **60 m** lang.`, insight: r`Hin und zurück zählt doppelt: Zwei Boote, die weniger als 30 m hintereinander fahren, verschmelzen zu einem Fleck. Kürzere Impulse trennen besser, brauchen aber mehr Bandbreite.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`\(a=5\) und \(b=12\). Wie hoch ist die Linie im Spektrum?`, 1, [r`\sqrt{5^2+12^2}`, r`13`]),
    faded('Zwei Zeilen fehlen', r`Ein Impuls ist 8 V hoch und dauert 0,25 ms. Wie groß ist sein Spektrum bei 0 Hz, wenn er doppelt so lang wird?`, 2, [r`8\cdot(2\cdot 0{,}25)`, r`8\cdot 0{,}5`, r`4`]),
    faded('Zwei Zeilen fehlen', r`Grundton 200 mV, Oberwellen 12 mV und 16 mV. Wie groß ist der Klirrfaktor in Prozent?`, 2, [r`\frac{\sqrt{12^2+16^2}}{200}\cdot 100`, r`\frac{20}{200}\cdot 100`, r`10`]),
  ],
  quiz: quiz(
    [r`\(a=8\), \(b=6\). Wie hoch ist die Welle?`, r`10`, r`\sqrt{8^2+6^2}=10`, r`10`],
    [r`Linien bei 300, 500 und 800 Hz. Wie hoch ist der Grundton in Hertz?`, r`100`, '', r`100`],
    [r`Ein Impuls dauert 4 ms. Bei wie viel Hertz wird sein Spektrum zum ersten Mal 0?`, r`250`, r`\frac{1000}{4}=250`, r`250`],
    [r`Du machst einen Impuls kürzer. Was macht sein Spektrum?`, r`\text{breiter}`, '', r`? wird breiter / wird schmaler / bleibt gleich`],
    [r`Ein Impuls ist 6 V hoch und 3 ms lang. Wie groß ist sein Spektrum bei 0 Hz in V · ms?`, r`18`, r`6\cdot 3=18`, r`18`],
  ),
  summary: [
    box(r`A_n=\sqrt{a_n^2+b_n^2}`, r`F(0)=A\cdot T,\quad\text{erste Nullstelle }f=\frac{1}{T}`),
    ol('Linien ablesen: Wo stehen sie, wie hoch sind sie?', 'Grundton: größte Zahl, die in alle passt.', 'Linien, die kein Vielfaches sind, haben eine andere Ursache.', 'Kurzer Impuls, breites Spektrum.'),
  ],
});
