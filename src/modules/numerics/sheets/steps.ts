/** Themenkarte: Euler, Heun, Runge-Kutta. */
import { analogy, box, faded, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, wrong } from '@core/knowledge/sheet-build';
import { NU, nuLaw as L, nuSkill as S } from '../ids';

const r = String.raw;

export const STEPS_SHEET = sheet({
  id: 'nu/steps',
  moduleId: NU,
  title: 'Schritt für Schritt in die Zukunft',
  icon: '👣',
  minutes: 15,
  skills: [S('euler-heun'), S('runge-kutta')],
  lead: r`Die meisten Differenzialgleichungen aus der Technik kann **niemand** von Hand lösen. Trotzdem weiß man, wie eine Rakete fliegt und wie ein Auto beim Crash zerknittert. Das Geheimnis ist erstaunlich einfach: Schau, in welche Richtung es gerade geht. Mach einen kleinen Schritt. Schau wieder.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Durch den Nebel wandern',
        r`Du stehst im dichten Nebel an einem Hang und siehst nur deine Füße. Du spürst aber, wie steil es hier ist. Also gehst du zehn Schritte in dieser Neigung weiter, bleibst stehen, spürst neu und gehst wieder los. So kommst du ungefähr dort an, wo der Weg hinführt. **Euler** macht es genau so. **Heun** ist vorsichtiger: Er geht zur Probe vor, spürt dort die Neigung, kommt zurück und geht mit der **Mitte** aus beiden. **Runge und Kutta** schicken gleich vier Kundschafter los: einen am Anfang, zwei in die Mitte, einen ans Ende.`,
        [
          ['Neigung unter den Füßen', r`Steigung \(k=f(x,y)\)`],
          ['zehn Schritte', r`Schrittweite \(h\)`],
          ['zur Probe vorgehen', 'zweite Steigung messen'],
          ['Kundschafter', r`\(k_1\) bis \(k_4\)`],
        ],
        r`Im echten Nebel merkst du, wenn du vom Weg abkommst. Das Verfahren merkt es nicht. Jeder Fehler wird in den nächsten Schritt mitgenommen.`,
      ),
      p(r`**Das musst du schon können:** was \(y'=\ldots\) bedeutet und wie ein Richtungsfeld aussieht, siehe [[dg/idea|Differenzialgleichungen lesen]].`),
    ]),
    sec('euler', 'Euler: der einfachste Schritt', [
      p(r`Wir nehmen \(y'=-y\) mit \(y(0)=1\) und \(h=0{,}5\). Hier kennen wir die genaue Lösung \(e^{-x}\) und können prüfen, wie gut es klappt.`),
      ol(r`Steigung am alten Punkt ausrechnen: \(k=-1\).`, r`Mal Schrittweite, das ist die Änderung: \(0{,}5\cdot(-1)=-0{,}5\).`, 'Zum alten Wert dazuzählen. Fertig, weiter mit dem neuen Punkt.'),
      steps('Erster Schritt', [r`1+0{,}5\cdot(-1)`, r`0{,}5`]),
      steps('Zweiter Schritt', [r`0{,}5+0{,}5\cdot(-0{,}5) # die Steigung ist jetzt −0,5`, r`0{,}25`]),
      p(r`Genau wären es bei \(x=1\) rund 0,368. Euler sagt 0,25, das ist noch ziemlich grob. Mit halb so großen Schritten halbiert sich der Fehler ungefähr.`),
    ], S('euler-heun')),
    sec('heun', 'Heun: erst probieren, dann mitteln', [
      p(r`Euler nimmt die Steigung vom Anfang und tut so, als bliebe sie den ganzen Schritt gleich. Heun misst zusätzlich am Ende des Probeschritts.`),
      table(['', 'Rechnung', 'Wert'], [r`\(k_1\)`, 'Steigung am Anfang', '−1'], ['Probe', r`\(1+0{,}5\cdot(-1)\)`, '0,5'], [r`\(k_2\)`, 'Steigung dort', '−0,5']),
      steps('Mit der Mitte gehen', [r`1+\frac{0{,}5}{2}\cdot(-1-0{,}5)`, r`1-0{,}375`, r`0{,}625`]),
      show(r`\text{Euler: }y_1=y_0+h\,k_1,\quad\text{Heun: }y_1=y_0+\frac{h}{2}(k_1+k_2)`, L('euler-heun')),
      p(r`Genau wären es rund 0,607. Euler lag um 0,107 daneben, Heun nur noch um 0,018.`),
    ], S('euler-heun')),
    sec('rk', 'Runge-Kutta: vier Steigungen, ein Schritt', [
      p(r`Das Verfahren, mit dem fast alle Programme rechnen. Es sieht nach viel aus, ist aber nur viermal dasselbe: Steigung messen, Stück gehen, wieder messen. Leg dir eine Tabelle an:`),
      table(['', 'bei x', 'bei y', 'Steigung'], [r`\(k_1\)`, '0', '1', '−1'], [r`\(k_2\)`, '0,25', r`\(1+0{,}25\cdot(-1)=0{,}75\)`, '−0,75'], [r`\(k_3\)`, '0,25', r`\(1+0{,}25\cdot(-0{,}75)=0{,}8125\)`, '−0,8125'], [r`\(k_4\)`, '0,5', r`\(1+0{,}5\cdot(-0{,}8125)=0{,}59375\)`, '−0,59375']),
      p(r`Bis zur Mitte gehst du nur den **halben** Schritt, hier 0,25. Dann mischen: Die beiden aus der Mitte zählen doppelt, zusammen sind es sechs Anteile.`),
      steps('Zusammensetzen', [r`1+\frac{0{,}5}{6}\cdot(-1-2\cdot 0{,}75-2\cdot 0{,}8125-0{,}59375)`, r`1-\frac{0{,}5}{6}\cdot 4{,}71875`, r`\frac{233}{384} # # 0.6068`]),
      show(r`y_1=y_0+\frac{h}{6}(k_1+2k_2+2k_3+k_4)`, L('runge-kutta')),
      p(r`Genau wären es 0,6065. Der Fehler ist kleiner als ein Tausendstel, mit einem einzigen Schritt.`),
      table(['Verfahren', 'Steigungen je Schritt', 'Fehler bei halbem h'], ['Euler', '1', 'halb so groß'], ['Heun', '2', '4-mal kleiner'], ['Runge-Kutta', '4', '16-mal kleiner']),
      tip(r`Kommt dir das Muster bekannt vor? 1, 4, 1 durch 6 ist die Simpsonregel für einen Doppelstreifen. Hier ist die 4 auf zwei Messungen in der Mitte verteilt.`),
    ], S('runge-kutta')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`y_1=y_0+k`, r`1+(-1)=0{,}5`, r`Links steht 0. Die Steigung gilt für eine ganze Einheit, du gehst aber nur eine halbe weit.`, r`1+0{,}5\cdot(-1)=0{,}5`, undefined, r`y_1=y_0+h\cdot k`),
      ul(r`Bei Heun nur mit \(k_2\) gehen statt mit der Mitte.`, r`Bei Runge-Kutta für \(k_2\) und \(k_3\) den ganzen Schritt gehen.`, 'Alle vier Steigungen gleich zählen und durch 4 teilen.', 'Vergessen, dass sich auch x ändert, wenn es in der Gleichung vorkommt.'),
    ]),
  ],
  everyday: [
    life({ icon: '🍵', title: 'Wann ist der Tee trinkbar?', situation: r`Dein Tee hat 90 °C, im Zimmer sind 20 °C. Er verliert je Minute ein Zehntel des Unterschieds zur Zimmertemperatur. Du möchtest wissen, wie warm er nach zwei Minuten ist, und hast nur Papier und Bleistift.`, model: r`\(T'=-0{,}1(T-20)\). Zwei Euler-Schritte mit h = 1 Minute.`, calc: { '1. Minute': [r`90-0{,}1\cdot(90-20)`, r`83`], '2. Minute': [r`83-0{,}1\cdot(83-20)`, r`76{,}7`] }, result: r`Nach zwei Minuten noch rund **77 °C**. Lieber noch warten.`, insight: r`Genau sind es 77,3 °C. Für Tee ist Euler also völlig gut genug. So hätte es dein Kind mit dem Taschenrechner auch gekonnt, ganz ohne e-Funktion.` }),
    life({ icon: '💰', title: 'Zinsen sind Euler-Schritte', situation: r`Du legst 1000 € zu 6 % an. Einmal schreibt die Bank die Zinsen am Jahresende gut, einmal zweimal im Jahr je zur Hälfte. Was ist besser, und was hat das mit Differenzialgleichungen zu tun?`, model: r`\(K'=0{,}06\cdot K\). Einmal ein Schritt mit h = 1, einmal zwei Schritte mit h = 0,5.`, calc: { 'ein Schritt': [r`1000+1\cdot 0{,}06\cdot 1000`, r`1060`], 'zwei Schritte': [r`1030+0{,}5\cdot 0{,}06\cdot 1030`, r`1060{,}9`] }, result: r`Zweimal gutgeschrieben bringt **90 Cent** mehr.`, insight: r`Jede Gutschrift ist ein Euler-Schritt. Mit immer kleineren Schritten näherst du dich der genauen Lösung \(1000\cdot e^{0{,}06}\), das sind 1061,84 €. Mehr ist auch mit täglicher Gutschrift nicht drin.` }),
    life({ icon: '🏖️', title: 'Planschbecken mit Loch', situation: r`Im Planschbecken stehen 30 cm Wasser. Der Schlauch bringt 6 cm je Stunde dazu, durch ein Loch läuft je Stunde ein Fünftel des Standes ab. Wie hoch steht es nach einer Stunde?`, model: r`\(y'=6-0{,}2y\). Ein Heun-Schritt mit h = 1.`, calc: { 'Steigung am Anfang': [r`6-0{,}2\cdot 30`, r`0`], 'Steigung am Ende': [r`6-0{,}2\cdot(30+1\cdot 0)`, r`0`] }, result: r`Es bleibt bei **30 cm**: Zufluss und Loch halten sich genau die Waage.`, insight: r`Mit 50 cm zu Beginn wäre die Steigung \(6-10=-4\), und das Wasser sinkt. Egal, wo du startest, am Ende landest du bei 30 cm. Das zeigt dir das Verfahren, ohne dass du irgendetwas lösen musst.` }),
  ],
  engineering: [
    life({ icon: '🪂', title: 'Fallschirmspringer mit Luftwiderstand', situation: r`Ein Springer beschleunigt mit \(v'=10-0{,}004\,v^2\) (in m/s). Wegen des Quadrats ist das von Hand kaum zu lösen. Wie schnell ist er nach vier Sekunden?`, model: r`Zwei Euler-Schritte mit h = 2 ab v = 0.`, calc: { 'nach 2 s': [r`0+2\cdot(10-0{,}004\cdot 0^2)`, r`20`], 'nach 4 s': [r`20+2\cdot(10-0{,}004\cdot 20^2)`, r`20+2\cdot 8{,}4`, r`36{,}8`] }, result: r`Rund **37 m/s**, das sind gut 130 km/h.`, insight: r`Genau sind es 33,2 m/s. Euler überschätzt hier, weil die Beschleunigung während des Schritts nachlässt. Die Endgeschwindigkeit bekommst du sogar ohne Schritte: \(10=0{,}004v^2\) ergibt 50 m/s.` }),
    life({ icon: '🎛️', title: 'Wenn der Schritt zu groß ist', situation: r`Eine Regelung folgt \(y'=-10y\), sie soll also schnell auf 0 abklingen. Der Programmierer wählt h = 0,3, um Rechenzeit zu sparen. In der Simulation fliegt ihm alles um die Ohren. Warum?`, model: r`Ein Euler-Schritt macht aus y immer \(y-10\cdot 0{,}3\cdot y\).`, calc: { '1. Schritt ab 1': [r`1-10\cdot 0{,}3\cdot 1`, r`-2`], '2. Schritt': [r`-2-10\cdot 0{,}3\cdot(-2)`, r`4`], 'mit h = 0,05': [r`1-10\cdot 0{,}05\cdot 1`, r`0{,}5`] }, result: r`Aus 1 wird −2, dann 4, dann −8. Das Verfahren **schaukelt sich auf**, obwohl die echte Anlage völlig ruhig ist.`, insight: r`Hier hilft nur ein kleinerer Schritt: Er muss unter \(\frac{2}{10}=0{,}2\) liegen. Zeigt eine Simulation wildes Zappeln, prüf zuerst die Schrittweite, bevor du der Maschine die Schuld gibst.` }),
    life({ icon: '🚀', title: 'Rechenzeit sparen', situation: r`Eine Simulation über 10 Sekunden soll auf ein Tausendstel genau sein. Euler braucht dafür h = 0,0005, Runge-Kutta kommt mit h = 0,1 aus. Eine Steigung auszurechnen dauert 2 Millisekunden. Wie lange rechnet der Computer jeweils?`, model: r`Schritte mal Steigungen je Schritt mal Zeit je Steigung.`, calc: { 'Euler in s': [r`\frac{10}{0{,}0005}\cdot 1\cdot 0{,}002`, r`40`], 'Runge-Kutta in s': [r`\frac{10}{0{,}1}\cdot 4\cdot 0{,}002`, r`0{,}8`] }, result: r`**40 Sekunden** gegen **0,8 Sekunden**.`, insight: r`Bei einem Crashtest mit Millionen von Teilen wird aus diesem Faktor 50 der Unterschied zwischen einem Tag und zwei Monaten. Darum lohnt sich das klügere Verfahren.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Euler für \(y'=2y\) mit \(y(0)=3\), ein Schritt mit \(h=0{,}1\).`, 1, [r`3+0{,}1\cdot 2\cdot 3`, r`3+0{,}6`, r`3{,}6`]),
    faded('Zwei Zeilen fehlen', r`Heun für \(y'=x+y\) mit \(y(0)=2\) und \(h=1\). Die Steigungen sind 2 und \(1+4=5\).`, 2, [r`2+\frac{1}{2}\cdot(2+5)`, r`2+3{,}5`, r`5{,}5`]),
    faded('Zwei Zeilen fehlen', r`Runge-Kutta mit \(h=0{,}6\) ab \(y_0=1\), Steigungen 2, 3, 4 und 5. Wie groß ist der neue Wert?`, 2, [r`1+\frac{0{,}6}{6}\cdot(2+2\cdot 3+2\cdot 4+5)`, r`1+0{,}1\cdot 21`, r`3{,}1`]),
  ],
  quiz: quiz(
    [r`\(y=4\), Steigung 6, \(h=0{,}5\). Wo landet Euler?`, r`7`, r`4+0{,}5\cdot 6=7`, r`7`],
    [r`Heun mit \(h=1\) ab 0, Steigungen 2 und 6. Wie groß ist der neue Wert?`, r`4`, r`\frac{2+6}{2}=4`, r`4`],
    [r`Wie weit gehst du für \(k_2\) bei Runge-Kutta?`, r`\text{den halben Schritt}`, '', r`? den halben Schritt / den ganzen Schritt / gar nicht`],
    [r`Steigungen 1, 2, 2, 3. Wie groß ist das Runge-Kutta-Mittel?`, r`2`, r`\frac{1+4+4+3}{6}=2`, r`2`],
    [r`Halber Schritt: Um welchen Faktor schrumpft der Fehler bei Runge-Kutta?`, r`16`, r`2^4=16`, r`16`],
  ),
  summary: [
    box(r`\text{Euler: }y_1=y_0+h\,k_1`, r`\text{Heun: }y_1=y_0+\frac{h}{2}(k_1+k_2)`, r`\text{Runge-Kutta: }y_1=y_0+\frac{h}{6}(k_1+2k_2+2k_3+k_4)`),
    ol('Steigung am alten Punkt ausrechnen.', 'Mal h und zum alten Wert dazuzählen.', 'Genauer: mehrere Steigungen messen und mischen.', 'Mit halbem h noch einmal rechnen und vergleichen.'),
  ],
});
