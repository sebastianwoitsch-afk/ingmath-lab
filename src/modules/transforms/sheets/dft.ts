/** Themenkarte: Diskrete Fourier-Transformation und Abtasten. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { NU, nuLaw as L, nuSkill as S } from '../../numerics/ids';

const r = String.raw;

export const DFT_SHEET = sheet({
  id: 'nu/dft',
  moduleId: NU,
  title: 'Vom Messwert zur Frequenz',
  icon: '📱',
  minutes: 13,
  skills: [S('dft')],
  lead: r`Dein Handy kennt keine Kurven, nur Zahlen: 44 100 Messwerte in jeder Sekunde. Trotzdem erkennt es ein Lied nach drei Sekunden. Es rechnet aus den Zahlen das Spektrum aus, mit der **diskreten Fourier-Transformation**. Mit vier Messwerten kannst du das selbst, ganz ohne Computer.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Schaukeln anschubsen',
        r`Auf dem Spielplatz stehen vier Schaukeln. Die erste bewegt sich gar nicht, die zweite schwingt langsam, die dritte schnell. Du kennst einen Rhythmus, zum Beispiel „Schub, Pause, Zug, Pause“, und wendest ihn auf jede Schaukel an. Bei fast allen heben sich deine Schübe gegenseitig auf. Nur bei der **einen**, die im selben Takt schwingt, summieren sie sich, und sie fliegt hoch. So findest du heraus, welcher Takt in deinem Rhythmus steckt. Die DFT probiert genau so jede Frequenz einmal durch und zählt zusammen.`,
        [
          ['dein Rhythmus', r`Messwerte \(x_0,x_1,x_2,x_3\)`],
          ['Schaukel Nummer k', r`Frequenz mit k Schwingungen`],
          ['wie hoch sie fliegt', r`\(|X_k|\)`],
          ['Schaukel, die stillsteht', r`Summe \(X_0\)`],
        ],
        r`Eine Schaukel wird auch von einem fast passenden Takt etwas angeregt. Bei der DFT ist das genauso: Liegt ein Ton zwischen zwei Plätzen, leuchten beide.`,
      ),
      p(r`**Das musst du schon können:** mit i rechnen, siehe [[cx/idea|Komplexe Zahlen]], und ein Spektrum lesen, siehe [[nu/spectrum|Was steckt im Klang?]].`),
    ]),
    sec('four', 'Vier Messwerte von Hand', [
      p(r`Gemessen wurde 1, 0, −1, 0. Das sieht aus wie ein Kosinus, der einmal ganz durchschwingt. Mal sehen, ob die Rechnung das auch findet. Jeder Messwert bekommt einen **Faktor**, und dann wird zusammengezählt.`),
      table(['', 'x₀', 'x₁', 'x₂', 'x₃'], [r`\(X_0\)`, '1', '1', '1', '1'], [r`\(X_1\)`, '1', '−i', '−1', 'i'], [r`\(X_2\)`, '1', '−1', '1', '−1'], [r`\(X_3\)`, '1', 'i', '−1', '−i']),
      steps(r`\(X_0\): alles zusammen`, [r`1+0+(-1)+0`, r`0 # kein Gleichanteil`]),
      steps(r`\(X_1\): eine Schwingung (die Werte mit i sind 0)`, [r`1-(-1)`, r`2`]),
      steps(r`\(X_2\): zwei Schwingungen`, [r`1-0+(-1)-0`, r`0`]),
      p(r`Bei \(X_3\) kommt noch einmal 2 heraus. Das ist nur das **Spiegelbild** von \(X_1\). Die Höhe der Welle bekommst du, wenn du beide zusammenzählst und durch 4 teilst: \(\frac{2+2}{4}=1\). Stimmt genau.`),
      show(r`X_k=\sum_{n=0}^{N-1}x_n\cdot e^{-2\pi i\frac{kn}{N}}`, L('dft')),
      tip(r`Bei echten Messwerten reicht immer die erste Hälfte, die zweite ist gespiegelt. Nimm dafür \(\frac{2}{N}\) statt \(\frac{1}{N}\) davor.`),
    ], S('dft')),
    sec('hertz', 'Vom Platz zur Frequenz', [
      p(r`Der Platz k sagt nur: So oft schwingt es **in der ganzen Aufnahme**. In Hertz wird das erst, wenn du weißt, wie lange sie dauert. Beispiel: 1000 Messungen je Sekunde, 200 Werte. Dann liegen die Linien so weit auseinander:`),
      steps('Abstand der Linien in Hz', [r`\frac{1000}{200}`, r`5`]),
      steps(r`Frequenz zu \(k=12\)`, [r`12\cdot 5`, r`60`]),
      show(r`\Delta f=\frac{f_s}{N},\quad f_{\text{max}}=\frac{f_s}{2}`, L('sampling')),
      h('Oft genug messen'),
      p(r`Eine Welle hat einen Berg und ein Tal. Misst du seltener als zweimal je Schwingung, verpasst du sie. Schlimmer noch: Sie taucht als **falsche, langsamere Welle** auf. Bei 1000 Messungen je Sekunde siehst du einen Ton von 900 Hz bei 100 Hz.`),
      steps('Wo 900 Hz auftauchen', [r`1000-900`, r`100`]),
      warn(r`Diesen Fehler kannst du hinterher nicht mehr herausrechnen. Darum sitzt vor jeder Messkarte ein Filter, der zu hohe Frequenzen wegnimmt.`),
    ], S('dft')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`k=3:\;f=3\text{ Hz}`, r`3\cdot\frac{800}{100}=3`, r`Links steht 24, rechts 3. Der Platz 3 heißt nur: drei Schwingungen in der ganzen Aufnahme.`, r`3\cdot\frac{800}{100}=24`, undefined, r`f=k\cdot\frac{f_s}{N}`),
      ul('Die gespiegelten Linien in der oberen Hälfte für echte Töne halten.', 'Glauben, dass schnelleres Messen feinere Linien gibt. Dafür musst du länger messen.', r`Bei \(X_1\) die Reihenfolge der Faktoren verdrehen: 1, −i, −1, i.`),
    ]),
  ],
  everyday: [
    life({ icon: '🎵', title: 'Warum hat die CD 44 100 Werte?', situation: r`Junge Ohren hören bis etwa 20 000 Hz. Eine CD speichert 44 100 Werte je Sekunde. Bis zu welcher Frequenz reicht das?`, model: r`Die Hälfte der Messrate ist die Grenze.`, calc: [r`\frac{44100}{2}`, r`22050`], result: r`Bis **22 050 Hz**, also etwas mehr als nötig.`, insight: r`Der kleine Rest ist für den Filter: Er kann nicht schlagartig bei 20 000 zumachen, sondern braucht etwas Auslauf.` }),
    life({ icon: '🤠', title: 'Das Rad dreht sich rückwärts', situation: r`Im Western rollt eine Kutsche an. Ein Rad hat 12 Speichen und dreht sich 1,9-mal je Sekunde. Der Film hat 24 Bilder je Sekunde. Warum läuft das Rad rückwärts?`, model: r`Alle Speichen sehen gleich aus. Es kommen also \(12\cdot 1{,}9\) Speichen je Sekunde vorbei. Verglichen wird mit 24.`, calc: { 'Speichen je Sekunde': [r`12\cdot 1{,}9`, r`22{,}8`], 'sichtbar': [r`22{,}8-24`, r`-1{,}2`] }, result: r`Du siehst **1,2 Speichen je Sekunde rückwärts**.`, insight: r`Von Bild zu Bild schafft es jede Speiche fast bis zum Platz der nächsten. Dein Auge verbindet das Nächstliegende, und das liegt ein kleines Stück zurück.` }),
    life({ icon: '⌚', title: 'Der Puls am Handgelenk', situation: r`Deine Uhr misst 25-mal je Sekunde, wie viel Licht durch die Haut kommt, und wertet 200 Werte aus. Im Spektrum ragt der Platz k = 10 heraus. Wie hoch ist dein Puls?`, model: r`Platz mal Abstand der Linien, dann mal 60 für Schläge je Minute.`, calc: { 'Abstand in Hz': [r`\frac{25}{200}`, r`0{,}125`], 'Schläge je Minute': [r`10\cdot 0{,}125\cdot 60`, r`75`] }, result: r`**75 Schläge** je Minute.`, insight: r`Eine Linie weiter wären es schon 82,5. So grob wäre die Anzeige. Gute Uhren messen deshalb länger oder schauen, ob der Puls zwischen zwei Linien liegt.` }),
  ],
  engineering: [
    life({ icon: '🌉', title: 'Eine Brücke abhören', situation: r`Eine Brücke schwingt mit etwa 2 Hz. Du willst eine Veränderung von 0,01 Hz erkennen, weil sie auf einen Riss hindeuten kann. Wie lange musst du messen?`, model: r`Der Abstand der Linien ist 1 durch Messdauer.`, calc: { 'Sekunden': [r`\frac{1}{0{,}01}`, r`100`], 'Werte bei 50 je Sekunde': [r`50\cdot 100`, r`5000`] }, result: r`Mindestens **100 Sekunden**.`, insight: r`Egal wie teuer der Sensor ist: Feine Unterschiede in der Frequenz kosten Zeit. Schneller zu messen hilft nur bei hohen Frequenzen.` }),
    life({ icon: '🏍️', title: 'Der falsche Alarm', situation: r`Ein Sensor an einem Motor misst 500-mal je Sekunde. Im Spektrum steht eine Linie bei 80 Hz, aber nichts am Motor schwingt so. Ein Kollege sagt, das Getriebe pfeift mit 420 Hz. Passt das zusammen?`, model: r`Die Grenze liegt bei 250 Hz. Alles darüber wird gespiegelt.`, calc: [r`500-420`, r`80`], result: r`Ja. Die Linie bei **80 Hz** ist das Spiegelbild von 420 Hz.`, insight: r`Der Beweis ist leicht: Miss mit einer anderen Rate, zum Beispiel 600. Dann springt die Linie auf 180 Hz. Eine echte Schwingung bliebe, wo sie ist.` }),
    life({ icon: '⚡', title: 'Strom aus vier Werten', situation: r`Ein Mikrocontroller misst den Strom genau viermal je Periode: 7, 4, 1, 0 Ampere. Wie groß sind Gleichanteil und Grundwelle?`, model: r`Gleichanteil ist \(X_0\) durch 4. Für die Grundwelle: erster minus dritter und vierter minus zweiter Wert.`, calc: { 'Gleichanteil in A': [r`\frac{7+4+1+0}{4}`, r`3`], 'Betrag von X₁': [r`\sqrt{(7-1)^2+(0-4)^2}`, r`\sqrt{52} # # 7.211`], 'Grundwelle in A': [r`\frac{2}{4}\cdot\sqrt{52} # # 3.606`] }, result: r`**3 A** Gleichanteil und eine Welle mit rund **3,6 A**.`, insight: r`Mehr als zwei Subtraktionen und eine Wurzel braucht es nicht. Billige Stromzähler arbeiten genau so.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Messwerte 5, 2, 1, 4. Wie groß ist \(X_0\)?`, 1, [r`5+2+1+4`, r`12`]),
    faded('Zwei Zeilen fehlen', r`Messwerte 7, 1, 1, 9. Wie groß ist der Betrag von \(X_1\)?`, 2, [r`\sqrt{(7-1)^2+(9-1)^2}`, r`\sqrt{36+64}`, r`10`]),
    faded('Zwei Zeilen fehlen', r`2000 Messungen je Sekunde, 400 Werte. Welche Frequenz gehört zu \(k=30\)?`, 2, [r`30\cdot\frac{2000}{400}`, r`30\cdot 5`, r`150`]),
  ],
  quiz: quiz(
    [r`Messwerte 2, 5, 4, 1. Wie groß ist \(X_0\)?`, r`12`, r`2+5+4+1=12`, r`12`],
    [r`Messwerte 9, 0, 3, 0. Wie groß ist der Realteil von \(X_1\)?`, r`6`, r`9-3=6`, r`6`],
    [r`600 Messungen je Sekunde, 60 Werte. Wie viele Hertz liegen zwischen zwei Linien?`, r`10`, r`\frac{600}{60}=10`, r`10`],
    [r`Du willst Töne bis 300 Hz messen. Wie oft je Sekunde musst du mindestens messen?`, r`600`, r`2\cdot 300=600`, r`600`],
    [r`Wie bekommst du feinere Linien im Spektrum?`, r`\text{länger messen}`, '', r`? länger messen / schneller messen / lauter drehen`],
  ),
  summary: [
    box(r`X_0=x_0+x_1+x_2+x_3`, r`X_1=(x_0-x_2)+i\cdot(x_3-x_1)`, r`f=k\cdot\frac{f_s}{N},\quad f_{\text{max}}=\frac{f_s}{2}`),
    ol('Messwerte mit den Faktoren malnehmen und zusammenzählen.', 'Betrag mal 2 durch N ist die Höhe der Welle.', 'Platz mal Abstand der Linien ist die Frequenz.', 'Mindestens doppelt so oft messen wie die höchste Frequenz.'),
  ],
});
