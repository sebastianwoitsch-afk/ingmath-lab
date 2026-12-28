/** Themenkarte Dezimalzahlen, Runden, Überschlagen. */
import { analogy, box, faded, h, law, life, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { GR, grLaw as L, grSkill as S } from '../ids';

const r = String.raw;

export const DECIMALS_SHEET = sheet({
  id: 'gr/decimals',
  moduleId: GR,
  title: 'Dezimalzahlen und Runden',
  icon: '📏',
  minutes: 10,
  skills: [S('decimals'), S('rounding'), S('mean'), S('plausible')],
  lead: r`Mit dem Komma im Kopf rechnen ist leichter, als es aussieht: Du rechnest erst ohne Komma und setzt es danach an die richtige Stelle.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Der Zollstock',
        r`Klapp in Gedanken einen Zollstock auf. Er hat ganze Meter. Jeder Meter ist in 10 Dezimeter geteilt, jeder Dezimeter in 10 Zentimeter und jeder Zentimeter in 10 Millimeter. Die Stellen hinter dem Komma sind genau diese immer feineren Teilungen. \(1{,}234\) m heißt: 1 Meter, 2 Dezimeter, 3 Zentimeter, 4 Millimeter.`,
        [
          ['Dezimeter', 'erste Stelle, Zehntel'],
          ['Zentimeter', 'zweite Stelle, Hundertstel'],
          ['Millimeter', 'dritte Stelle, Tausendstel'],
          ['feiner ablesen', 'mehr Stellen hinter dem Komma'],
        ],
        r`Ein Zollstock hört beim Millimeter auf. Eine Dezimalzahl kann beliebig viele Stellen haben, manche hören nie auf, etwa \(\frac13=0{,}333\ldots\)`,
      ),
      p(r`**Das musst du schon können:** das kleine Einmaleins.`),
    ]),
    sec('decimals', 'Vergleichen und rechnen', [
      p(r`Welche Zahl ist größer, \(0{,}5\) oder \(0{,}45\)? Wer nur auf die Länge schaut, tippt auf \(0{,}45\). Häng eine Null an, dann siehst du es: \(0{,}50\) gegen \(0{,}45\). Am Zollstock sind das 50 cm gegen 45 cm.`),
      h('Plus und minus'),
      p(r`Schreib Komma unter Komma. Leere Stellen füllst du mit Nullen auf.`),
      steps('Komma unter Komma', [r`7{,}2+1{,}51`, r`7{,}20+1{,}51`, r`8{,}71`]),
      h('Malnehmen'),
      p(r`Rechne ohne Komma. Zähl dann die Stellen hinter dem Komma **beider** Zahlen zusammen. So viele hat das Ergebnis.`),
      steps(r`\(0{,}4\cdot 0{,}03\)`, [r`0{,}4\cdot 0{,}03`, r`\frac{4}{10}\cdot\frac{3}{100} # eine und zwei Stellen`, r`\frac{12}{1000} # zusammen drei`, r`0{,}012`]),
      show(r`\frac{a}{10}\cdot\frac{b}{100}=\frac{a\cdot b}{1000}`, L('decimal-product')),
      h('Teilen'),
      p(r`Mach zuerst die Zahl ganz, **durch die** du teilst. Schieb das Komma in beiden Zahlen gleich weit. Am Ergebnis ändert das nichts, denn 12 € auf 4 Leute ist dasselbe wie 1200 ct auf 400.`),
      steps(r`\(1{,}2:0{,}04\)`, [r`\frac{1{,}2}{0{,}04}`, r`\frac{120}{4} # beide Kommas zwei Stellen weiter`, r`30`]),
      law(r`\frac{a}{b}=\frac{10\cdot a}{10\cdot b}`, L('decimal-quotient'), { b: 'R+' }),
      tip(r`Teilst du durch eine Zahl unter 1, wird das Ergebnis **größer**. Frag dich: Wie oft passt ein 4-cm-Stück in 1,20 m? Oft!`),
    ], S('decimals')),
    sec('rounding', 'Runden und überschlagen', [
      p(r`Runden heißt: zum nächsten einfachen Wert gehen. Ob du auf- oder abrundest, entscheidet nur **eine** Ziffer, nämlich die direkt rechts neben der Stelle, auf die du rundest.`),
      table(['Nächste Ziffer', 'Was tun?', 'Beispiel auf eine Stelle'], ['0, 1, 2, 3, 4', 'Stelle bleibt', '3,74 wird 3,7'], ['5, 6, 7, 8, 9', 'Stelle plus 1', '3,78 wird 3,8']),
      show(r`3{,}746\approx 3{,}75`, L('rounding')),
      p(r`Steht dort eine 9, die um 1 größer werden soll, wird sie zur 10 und die 1 wandert nach links: \(7{,}996\) auf zwei Stellen ist \(8{,}00\).`),
      h('Der Überschlag'),
      p(r`Bevor du genau rechnest, rundest du beide Zahlen grob und rechnest im Kopf. Aus \(49{,}7\cdot 20{,}3\) wird \(50\cdot 20=1000\). Steht im Taschenrechner dann 100,891, weißt du sofort: Da fehlt eine Stelle.`),
      warn(r`Runde nur **einmal**, und zwar am Ende. Wer Zwischenergebnisse rundet, sammelt kleine Fehler ein, bis einer davon sichtbar wird.`),
    ], S('rounding')),
    sec('mean', 'Mittelwert mit geschätzter Mitte', [
      p(r`Du misst eine Welle viermal und liest 98, 103, 101 und 106 ab. Für den Mittelwert könntest du alles zusammenzählen und durch 4 teilen. Leichter geht es wie bei einer Wippe: Du schätzt, wo der Drehpunkt ungefähr liegt, und schaust nur noch, wie weit die Werte links und rechts davon sitzen.`),
      p(r`Nimm 100 als Mitte. Dann bleiben ganz kleine Zahlen übrig:`),
      table(['Wert', 'Abweichung von 100'], ['98', '−2'], ['103', '+3'], ['101', '+1'], ['106', '+6']),
      steps('Nur die Abweichungen mitteln', [r`100+\frac{-2+3+1+6}{4}`, r`100+\frac{8}{4}`, r`100+2`, r`102`]),
      law(r`\frac{(m+a)+(m+b)+(m+c)}{3}=m+\frac{a+b+c}{3}`, L('mean-guess')),
      p(r`Hättest du 105 geschätzt, wären die Abweichungen −7, −2, −4 und +1, zusammen −12, geteilt durch 4 also −3. Wieder 102. **Jede Schätzung führt zum richtigen Ergebnis**, eine gute macht die Zahlen nur kleiner.`),
      tip(r`Kommt ein Wert mehrmals vor, zählt auch seine Abweichung mehrmals.`),
    ], S('mean')),
    sec('plausible', 'Kann das stimmen?', [
      p(r`An der Kasse merkst du sofort, wenn für drei Brötchen 45 € auf dem Display stehen. Du hast nichts nachgerechnet, du weißt nur, was **möglich** ist. Genau diesen Blick brauchst du auch bei Rechnungen.`),
      table(['Blick', 'Frage', 'Beispiel'], ['Vorzeichen', 'Darf es negativ sein?', 'Eine Länge nie'], ['Größe', 'Muss es mehr oder weniger werden?', r`\(0{,}8\cdot 45\) ist weniger als 45`], ['Einfacher Fall', 'Was wäre bei 0, 1 oder zwei gleichen Werten?', 'Ein Quadrat mit Seite 1 hat Umfang 4'], ['Grenzfall', 'Was wäre, wenn etwas verschwindet oder riesig wird?', 'Ein Ring ohne Loch ist ein Kreis']),
      show(r`\text{kleinster Wert}\le\text{Mittelwert}\le\text{größter Wert}`, L('plausible')),
      p(r`Die letzten beiden Blicke prüfen sogar **Formeln**. Weißt du nicht mehr, ob ein Ring die Fläche \(\pi(R^2-r^2)\) oder \(\pi(R^2+r^2)\) hat? Mach das Loch so groß wie den Kreis. Dann ist nichts mehr da, und nur die erste Formel ergibt 0.`),
    ], S('plausible')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`0{,}4\cdot 0{,}03=0{,}12`, r`0{,}4\cdot 0{,}03=0{,}12`, r`Drei Stellen hinter dem Komma müssen es sein, eine und zwei.`, r`0{,}4\cdot 0{,}03=0{,}012`),
      wrong(r`\frac{1{,}2}{0{,}04}=0{,}3`, r`\frac{1{,}2}{0{,}04}=0{,}3`, r`Das Komma wurde falsch verschoben. In 1,20 m passen dreißig Stücke zu 4 cm.`, r`\frac{1{,}2}{0{,}04}=30`),
      ul(r`\(0{,}45\) für größer als \(0{,}5\) halten, weil 45 größer ist als 5.`, r`Beim Runden mehrere Ziffern nacheinander runden: \(2{,}449\) auf eine Stelle ist \(2{,}4\), nicht \(2{,}5\).`),
    ]),
    sec('tricks', 'Kopfrechentricks', [
      ul(r`**Mal 0,5** ist halbieren, **mal 0,25** ist vierteln.`, r`**Durch 0,5** ist verdoppeln, **durch 0,25** ist mal 4.`, r`**Komma tauschen:** \(0{,}2\cdot 35\) ist dasselbe wie \(2\cdot 3{,}5=7\). Eine Stelle rechts, dafür eine Stelle links.`),
    ]),
  ],
  everyday: [
    life({ icon: '🧀', title: 'Käse an der Theke', situation: r`Du lässt dir an der Käsetheke ein Stück abschneiden. Die Waage zeigt 0,3 kg, auf dem Schild steht 18,50 € je Kilogramm. Hinter dir ist eine Schlange, und du willst vorher wissen, was auf dich zukommt.`, model: r`Menge mal Preis. Ohne Komma: \(3\cdot 185=555\). Es gibt zusammen zwei Stellen hinter dem Komma.`, calc: [r`0{,}3\cdot 18{,}5`, r`5{,}55`], result: r`Das Stück kostet **5,55 €**.`, insight: r`Überschlag: ein Drittel von 18 ist 6. Das passt. So prüfst du das Komma, ohne nachzurechnen.` }),
    life({ icon: '🥤', title: 'Wie viele Gläser?', situation: r`Für eine Feier stehen 3 Liter Saft bereit. Die Gläser fassen 0,2 Liter. Reicht das für 14 Gäste, wenn jeder ein Glas bekommt?`, model: r`Wie oft passt 0,2 in 3? Komma in beiden Zahlen eine Stelle nach rechts.`, calc: [r`\frac{3}{0{,}2}`, r`\frac{30}{2}`, r`15`], result: r`Es reicht für **15 Gläser**, eines bleibt übrig.`, insight: r`Durch eine kleine Zahl teilen ergibt eine große Zahl. Das ist kein Rechenfehler, sondern viele kleine Gläser.` }),
    life({ icon: '🛒', title: 'Reicht der Schein?', situation: r`Im Wagen liegen Brot für 3,79 €, Butter für 2,19 €, Kaffee für 6,95 € und Obst für 4,30 €. In der Tasche hast du einen Zwanziger. Du stehst schon fast an der Kasse.`, model: r`Runde jeden Preis auf ganze Euro: 4, 2, 7 und 4. Danach die genaue Summe zum Vergleich.`, calc: { 'Überschlag': [r`4+2+7+4`, r`17`], 'Genau': [r`3{,}79+2{,}19+6{,}95+4{,}30`, r`17{,}23`] }, result: r`Rund 17 €, genau **17,23 €**. Der Zwanziger reicht.`, insight: r`Auf- und Abrunden gleichen sich meistens aus. Der Überschlag lag nur 23 Cent daneben.` }),
    life({ icon: '🏃', title: 'Eine Zehntelsekunde', situation: r`Beim Sportfest läuft Mia die 100 Meter in 14,8 Sekunden, Jana in 14,75 Sekunden. Der Stadionsprecher ruft Mia als Siegerin aus. Hat er recht?`, model: r`Beide Zeiten mit gleich vielen Stellen schreiben. Kleiner ist schneller.`, calc: [r`14{,}80-14{,}75`, r`0{,}05`], result: r`Nein, **Jana** war 5 Hundertstel schneller.`, insight: r`75 sieht größer aus als 8, aber 8 Zehntel sind 80 Hundertstel.` }),
  ],
  engineering: [
    life({ icon: '🔧', title: 'Passt die Welle in die Bohrung?', situation: r`Eine Bohrung hat laut Messung 20,05 mm Durchmesser. Die Welle, die hineinsoll, misst 19,985 mm. Auf der Zeichnung steht, das Spiel dazwischen darf höchstens 0,08 mm betragen.`, model: r`Spiel ist Bohrung minus Welle. Komma unter Komma, die fehlende Stelle mit 0 füllen.`, calc: [r`20{,}050-19{,}985`, r`0{,}065`], result: r`**0,065 mm** Spiel, das ist erlaubt.`, insight: r`Hier entscheidet die dritte Stelle. Wer vorher auf zwei Stellen rundet, bekommt 0,06 oder 0,07 und verliert die Information, um die es geht.` }),
    life({ icon: '🏗️', title: 'Bleche im Stapel', situation: r`Ein Stapel Bleche ist 0,45 m hoch. Jedes Blech ist 1,5 mm dick. Zählen willst du sie nicht einzeln. Wie viele liegen dort?`, model: r`Erst gleiche Einheiten: 0,45 m sind 450 mm. Dann teilen.`, calc: [r`\frac{450}{1{,}5}`, r`\frac{4500}{15}`, r`300`], result: r`Es sind **300 Bleche**.`, insight: r`Zuerst die Einheiten, dann das Komma, dann erst rechnen. In dieser Reihenfolge geht fast nichts schief.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Berechne \(0{,}6\cdot 0{,}7\).`, 1, [r`0{,}6\cdot 0{,}7`, r`\frac{42}{100}`, r`0{,}42`]),
    faded('Zwei Zeilen fehlen', r`Berechne \(0{,}36:0{,}9\).`, 2, [r`\frac{0{,}36}{0{,}9}`, r`\frac{3{,}6}{9}`, r`0{,}4`]),
    faded('Drei Zeilen fehlen', r`Berechne \(0{,}5\cdot 0{,}08+1{,}2\).`, 3, [r`0{,}5\cdot 0{,}08+1{,}2`, r`\frac{40}{1000}+1{,}2`, r`0{,}04+1{,}2`, r`1{,}24`]),
  ],
  quiz: quiz(
    [r`\(0{,}3\cdot 0{,}2\)?`, r`0{,}06`, r`0{,}3\cdot 0{,}2=0{,}06`, r`0{,}06`],
    [r`\(2{,}4:0{,}6\)?`, r`4`, r`\frac{2{,}4}{0{,}6}=4`, r`4`],
    [r`\(5-0{,}35\)?`, r`4{,}65`, r`5-0{,}35=4{,}65`, r`4{,}65`],
    [r`Welche Zahl ist am größten?`, r`0{,}7`, '', r`? 0,7 / 0,65 / 0,699`],
    [r`Runde \(12{,}847\) auf eine Stelle hinter dem Komma.`, r`12{,}8`, '', r`12{,}8`],
    [r`Welcher Wert liegt bei \(39{,}8\cdot 5{,}1\) am nächsten?`, r`200`, '', r`? 200 / 20 / 2000`],
  ),
  summary: [
    box(r`\text{Malnehmen: Stellen zusammenzählen}`, r`\text{Teilen: Komma in beiden Zahlen gleich weit}`, r`\text{Runden: ab 5 nach oben}`),
    p(r`**Merksatz:** Erst überschlagen, dann rechnen, zum Schluss einmal runden.`),
  ],
});
