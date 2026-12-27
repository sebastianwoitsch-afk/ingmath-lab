/** Themenkarte: Abkühlen, Bremsen, Laden. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { DG, dgLaw as L, dgSkill as S } from '../ids';

const r = String.raw;

export const COOLING_SHEET = sheet({
  id: 'dg/cooling',
  moduleId: DG,
  title: 'Abkühlen, Bremsen, Laden: immer dieselbe Kurve',
  icon: '🧊',
  minutes: 13,
  skills: [S('apply')],
  lead: r`Kaffee kühlt ab, ein Akku lädt, ein Boot rollt aus, ein Fühler stellt sich ein. Das klingt nach vier Themen, ist aber eins. Überall gilt: Je größer der Abstand zum Ziel, desto schneller geht es voran. Wer das einmal verstanden hat, rechnet alle diese Aufgaben mit derselben kurzen Überlegung.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Aufräumen vor dem Besuch',
        r`In einer Stunde kommen Gäste, und die Wohnung sieht wild aus. In den ersten Minuten geht es rasend voran, denn überall liegt etwas herum. Du musst dich nur bücken. Je ordentlicher es wird, desto länger suchst du nach dem nächsten Teil. In der ersten Viertelstunde verschwindet die Hälfte der Unordnung, in der nächsten **die Hälfte vom Rest**, dann wieder die Hälfte. Ganz fertig wirst du nie. Aber irgendwann sieht es keiner mehr.`,
        [
          ['Unordnung', 'Abstand zum Ziel'],
          ['aufgeräumte Wohnung', 'Endwert'],
          ['Tempo beim Aufräumen', r`\(y'\)`],
          ['die Viertelstunde für die Hälfte', 'Halbwertszeit'],
          ['„sieht keiner mehr“', 'nach fünf Zeitkonstanten'],
        ],
        r`Du kannst beim Aufräumen eine Pause machen. Die Natur macht keine, deshalb ist ihre Kurve ganz glatt.`,
      ),
      p(r`**Das musst du schon können:** trennen und den Anfangswert einsetzen, siehe [[dg/separate|Trennen]].`),
    ]),
    sec('model', 'Vom Satz zur Gleichung', [
      p(r`Der schwerste Schritt ist nicht das Rechnen, sondern das Hinschreiben. Frag dich zwei Dinge: **Was kommt dazu?** Und: **Was geht weg?** Die Änderung \(y'\) ist der Unterschied.`),
      table(['Satz', 'Gleichung'], ['Er kühlt umso schneller ab, je größer der Unterschied zum Raum ist.', r`\(T'=-k\cdot(T-20)\)`], ['8 Liter je Minute laufen hinein, 10 % des Inhalts heraus.', r`\(y'=8-0{,}1y\)`], ['Der Luftwiderstand bremst mit dem Quadrat des Tempos.', r`\(v'=-k\cdot v^2\)`], ['Es zerfällt immer derselbe Anteil.', r`\(y'=-k\cdot y\)`]),
      tip(r`Kontrolliere das Vorzeichen mit einem Beispiel: Ist der Kaffee wärmer als der Raum, muss \(T'\) negativ sein. Ist er kälter, positiv.`),
    ], S('apply')),
    sec('solve', 'Der Abstand klingt ab', [
      p(r`Kaffee mit 80 °C steht in einem Raum mit 20 °C. Jede Minute ändert er sich um ein Zehntel des Unterschieds.`),
      steps(r`Kaffee: T′ = −0,1 · (T − 20)`, [r`T'=-0{,}1(T-20)`, r`→ T(0)=80 # eingeschenkt`, r`\ln|T-20|=-0{,}1t+C # getrennt und integriert`, r`T=20+C\cdot e^{-0{,}1t}`, r`80=20+C\cdot e^{-0{,}1\cdot 0}`, r`C=60 # der Unterschied am Anfang`, r`T=20+60e^{-0{,}1t}`]),
      show(r`T=T_U+(T_0-T_U)\cdot e^{-kt}`, L('approach')),
      p(r`Lies es in Worten: **Endwert plus Unterschied am Anfang mal Abklingen.** Mehr musst du dir nicht merken. Beim Laden ist der Unterschied negativ, dann nähert sich die Kurve von unten.`),
      h('Wann ist er trinkbar?'),
      p(r`Trinkbar sind 60 °C, also 40 Grad Unterschied. Gesucht ist t mit \(60e^{-0{,}1t}=40\).`),
      steps('Nach t auflösen', [r`e^{-0{,}1t}=\frac{40}{60}`, r`-0{,}1t=\ln(\frac{2}{3})`, r`t=-10\cdot\ln(\frac{2}{3}) # rund 4 Minuten # 4.05`]),
    ], S('apply')),
    sec('halving', 'Ohne Taschenrechner: halbieren', [
      p(r`In gleichen Zeiten halbiert sich der Unterschied immer wieder. Kennst du diese Zeit, brauchst du keine e-Funktion.`),
      p(r`Tee mit 84 °C bei 20 °C, der Unterschied halbiert sich alle 5 Minuten:`),
      table(['Minuten', 'Unterschied', 'Temperatur'], ['0', '64', '84 °C'], ['5', '32', '52 °C'], ['10', '16', '36 °C'], ['15', '8', '28 °C']),
      show(r`e^{-kt}=\left(\frac{1}{2}\right)^{\frac{t}{h}}`, L('halving')),
      p(r`In der Technik nimmt man lieber die **Zeitkonstante** \(\tau\) („tau“). Das ist die Zeit \(\frac{1}{k}\), hier beim Kaffee 10 Minuten.`),
      table(['nach', 'noch übrig'], [r`1 Zeitkonstante`, 'rund 37 %'], ['2', 'rund 14 %'], ['3', 'rund 5 %'], ['5', 'unter 1 %, gilt als fertig']),
      warn(r`Halbiert wird der **Unterschied**, nicht die Temperatur. Aus 84 °C werden nicht 42 °C.`),
    ], S('apply')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`T=\frac{T_0}{2}`, r`20+\frac{84-20}{2}=\frac{84}{2}`, r`Halbiert man die Temperatur, kommt 42 heraus. Halbiert wird aber der Unterschied von 64 Grad, das ergibt 52.`, r`20+\frac{84-20}{2}=52`, undefined, r`T=T_U+\frac{T_0-T_U}{2}`),
      ul(r`Gleichmäßig weiterrechnen: „In 10 Minuten 30 Grad, also in 20 Minuten 60.“ Es wird immer langsamer.`, r`Das Vorzeichen: Beim Abkühlen muss \(y'\) negativ sein.`, r`Den Endwert vergessen und gegen 0 laufen lassen.`),
    ]),
  ],
  everyday: [
    life({ icon: '🥛', title: 'Milch sofort oder später?', situation: r`Dein Kaffee hat 80 °C, der Raum 20 °C. In 10 Minuten willst du ihn trinken, und zwar möglichst heiß. Die Milch senkt den Unterschied zum Raum immer auf drei Viertel. Gießt du sie sofort hinein oder erst kurz vor dem Trinken? Ohne Milch halbiert sich der Unterschied in 10 Minuten. Mit Milch ist mehr in der Tasse, da bleiben 55 % übrig.`, model: r`Unterschied am Anfang: 60 Grad. Rechne beide Reihenfolgen durch.`, calc: { 'Milch am Ende': [r`20+60\cdot 0{,}5\cdot 0{,}75`, r`42{,}5`], 'Milch sofort': [r`20+60\cdot 0{,}75\cdot 0{,}55`, r`44{,}75`] }, result: r`**Milch sofort** ist besser: 44,75 statt 42,5 °C.`, insight: r`Der heißere Kaffee verliert mehr Wärme, das ist die ganze Idee dieser Karte. Gießt du die Milch gleich hinein, ist der Unterschied zum Raum kleiner, und die Tasse kühlt langsamer ab.` }),
    life({ icon: '🧊', title: 'Wann ist die Limo kalt?', situation: r`Besuch kommt, die Limo hat noch 26 °C. Im Kühlschrank sind es 6 °C. Aus Erfahrung weißt du: Nach einer Stunde ist sie auf 16 °C. Trinken wollt ihr sie bei ungefähr 8 °C. Reichen drei Stunden?`, model: r`Unterschied am Anfang 20 Grad, nach einer Stunde 10. Halbwertszeit also eine Stunde. Nach drei Stunden dreimal halbieren.`, calc: [r`6+20\cdot(\frac{1}{2})^3`, r`6+\frac{20}{8}`, r`8{,}5`], result: r`Nach drei Stunden hat sie **8,5 °C**, das passt gerade so.`, insight: r`Im Gefrierfach bei −18 °C ist der Unterschied am Anfang 44 Grad. Dort geht es viel schneller, aber nur, wenn du sie nicht vergisst: Der Endwert liegt unter null, und dann platzt die Flasche.` }),
    life({ icon: '📱', title: 'Warum die letzten Prozent so lange dauern', situation: r`Dein Handy lädt die ersten 80 % flott und trödelt dann. Im letzten Abschnitt fehlt noch ein Fünftel, und alle 15 Minuten halbiert sich, was fehlt. Wie voll ist es nach 45 Minuten in dieser Phase?`, model: r`Fehlbetrag 20 %, dreimal halbieren.`, calc: [r`100-20\cdot(\frac{1}{2})^3`, r`100-2{,}5`, r`97{,}5`], result: r`**97,5 %**. Die Anzeige rundet irgendwann einfach auf 100.`, insight: r`Streng genommen wird der Akku nie ganz voll. Die Ladeelektronik bricht ab, wenn der Strom klein genug ist. Wer es eilig hat, zieht bei 80 % ab, dem Akku tut das sogar gut.` }),
  ],
  engineering: [
    life({ icon: '⚡', title: 'Einen Kondensator laden', situation: r`Ein Kondensator wird über einen Widerstand an 24 Volt gelegt. Die Zeitkonstante ist 2 Sekunden: \(U'=\frac{24-U}{2}\). Eine Schaltung soll anspringen, sobald 21 Volt erreicht sind. Wann ist das?`, model: r`Endwert 24, Unterschied am Anfang −24, also \(U=24-24e^{-\frac{t}{2}}\). Bei 21 Volt fehlt noch ein Achtel.`, calc: { 'Formel': [r`U'=\frac{24-U}{2}`, r`→ U(0)=0`, r`U=24+C\cdot e^{-\frac{t}{2}}`, r`C=-24`, r`U=24-24e^{-\frac{t}{2}}`], 'Zeit bis 21 Volt': [r`2\cdot\ln(8) # # 4.16`] }, result: r`Nach rund **4,2 Sekunden**.`, insight: r`So baut man Zeitschalter: Widerstand und Kondensator zusammen sind eine Uhr. Ein doppelt so großer Widerstand macht sie genau doppelt so langsam.` }),
    life({ icon: '🏭', title: 'Darf man den Motor schon anfassen?', situation: r`Ein Elektromotor hat nach dem Lauf 110 °C, in der Halle sind es 30 °C. Nach 20 Minuten Stillstand misst du 70 °C. Anfassen darf man ihn ab 40 °C. Wann kann die Wartung anfangen?`, model: r`Unterschied: erst 80, nach 20 Minuten 40 Grad. Die Halbwertszeit ist also 20 Minuten. Erlaubt sind 10 Grad Unterschied, das ist ein Achtel von 80.`, calc: { 'Wie oft halbieren?': [r`80\cdot(\frac{1}{2})^3`, r`10`], 'Zeit': [r`3\cdot 20`, r`60`] }, result: r`Nach **60 Minuten**, also 40 Minuten nach deiner Messung.`, insight: r`Mit zwei Messungen und der Hallentemperatur kennst du den ganzen Verlauf. Einen Lüfter danebenzustellen, ändert nicht den Endwert, aber die Halbwertszeit.` }),
    life({ icon: '⛵', title: 'Ein Boot rollt aus', situation: r`Ein Boot schaltet bei 5 m/s den Motor ab. Das Wasser bremst mit dem Quadrat des Tempos: \(v'=-0{,}1v^2\), t in Sekunden. Wie schnell ist es nach 8 Sekunden noch?`, model: r`Trennen ergibt \(-\frac{1}{v}=-0{,}1t+C\). Mit \(v(0)=5\) ist \(C=-0{,}2\).`, calc: { 'Formel': [r`v'=-0{,}1v^2`, r`→ v(0)=5`, r`-\frac{1}{v}=-0{,}1t+C`, r`C=-0{,}2`, r`v=\frac{1}{0{,}1t+0{,}2}`], 'Nach 8 Sekunden': [r`\frac{1}{0{,}1\cdot 8+0{,}2}`, r`1`] }, result: r`Nur noch **1 m/s**.`, insight: r`Hier halbiert sich nichts in gleichen Zeiten: Von 5 auf 2,5 m/s dauert es 2 Sekunden, von 2,5 auf 1,25 schon 4. Das Quadrat bremst schnelle Boote brutal und langsame kaum. Darum treibt ein Schiff im Hafen noch ewig weiter.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Suppe mit 90 °C bei 18 °C, der Unterschied halbiert sich in 12 Minuten. Wie warm ist sie nach 24 Minuten?`, 1, [r`18+72\cdot(\frac{1}{2})^2`, r`18+18`, r`36`]),
    faded('Zwei Zeilen fehlen', r`Bei welchem Stand pendelt sich \(y'=15-0{,}3y\) ein?`, 2, [r`15-0{,}3y=0`, r`0{,}3y=15`, r`y=50`]),
    faded('Vier Zeilen fehlen', r`Löse \(T'=-2(T-10)\) mit \(T(0)=70\).`, 4, [r`T'=-2(T-10)`, r`→ T(0)=70`, r`\ln|T-10|=-2t+C`, r`T=10+C\cdot e^{-2t}`, r`C=60`, r`T=10+60e^{-2t}`]),
  ],
  quiz: quiz(
    [r`Kaffee mit 68 °C bei 20 °C. Der Unterschied halbiert sich in 8 Minuten. Wie warm ist er nach 8 Minuten?`, r`44`, r`20+\frac{48}{2}=44`, r`44`],
    [r`Und nach 16 Minuten?`, r`32`, r`20+\frac{48}{4}=32`, r`32`],
    [r`\(y'=18-0{,}5y\). Auf welchen Wert läuft y zu?`, r`36`, r`\frac{18}{0{,}5}=36`, r`36`],
    [r`Wann kühlt der Kaffee am schnellsten ab?`, r`\text{am Anfang}`, '', r`? am Anfang / in der Mitte / am Ende`],
    [r`Der Raum hat 22 °C, der Tee 70 °C. Wie groß ist C in \(T=22+C\cdot e^{-kt}\)?`, r`48`, r`70-22=48`, r`48`],
  ),
  summary: [
    box(r`y'=\text{was dazukommt}-\text{was weggeht}`, r`T=T_U+(T_0-T_U)\cdot e^{-kt}`, r`\text{gleiche Zeit, halber Unterschied}`),
    ol(r`Endwert suchen: \(y'=0\).`, 'Unterschied am Anfang ausrechnen.', 'Diesen Unterschied abklingen lassen, am schnellsten durch Halbieren.'),
  ],
});
