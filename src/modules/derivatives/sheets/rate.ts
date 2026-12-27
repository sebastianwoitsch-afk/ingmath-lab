/** Themenkarte Änderungsrate: vom Durchschnitt zur Steigung in einem Punkt. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { DF, dfLaw as L, dfSkill as S } from '../ids';

const r = String.raw;

export const RATE_SHEET = sheet({
  id: 'df/rate',
  moduleId: DF,
  title: 'Wie schnell ändert sich etwas?',
  icon: '🚲',
  minutes: 12,
  skills: [S('rate')],
  lead: r`Der Kilometerzähler an deinem Rad zeigt, wie weit du gefahren bist. Der Tacho zeigt, wie schnell du gerade bist. Genau diese zweite Zahl ist die Ableitung. Auf dieser Karte lernst du, wie man von der ersten zur zweiten kommt. Noch ohne Regeln, nur mit Abziehen und Teilen.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Kilometerzähler und Tacho',
        r`Du fährst eine Stunde Rad. Der Kilometerzähler steht vorher auf 100 und nachher auf 118. Also bist du im **Mittel** 18 km/h gefahren. An der Ampel standest du aber, und bergab warst du bei 40. Der Durchschnitt verrät das nicht. Willst du wissen, wie schnell du **genau jetzt** bist, musst du auf eine sehr kurze Zeit schauen: Wie viele Meter kommen in der nächsten Sekunde dazu? Und in der nächsten Zehntelsekunde? Der Tacho macht genau das.`,
        [
          ['Kilometerzähler', r`die Funktion \(f\)`],
          ['Durchschnitt über eine Stunde', 'mittlere Änderungsrate'],
          ['Tacho', r`die Ableitung \(f'\), gesprochen „f Strich“`],
          ['Uhr läuft weiter, Zähler steht', r`Ableitung 0`],
        ],
        r`Ein Tacho kennt nur vorwärts. Eine Ableitung kann auch negativ sein, dann wird der Wert gerade kleiner.`,
      ),
      p(r`**Das musst du schon können:** Zahlen in eine Funktion einsetzen und die Steigung einer Geraden, siehe [[fn/linear-quadratic|Geraden]].`),
    ]),
    sec('average', 'Die mittlere Steigung', [
      p(r`Zwei Messungen genügen. Teile, was **dazugekommen** ist, durch die Strecke oder Zeit, die es **gebraucht** hat. Bei einer Kurve heißt das: Höhe durch Weite.`),
      show(r`m=\frac{f(b)-f(a)}{b-a}`, L('average-rate')),
      steps(r`\(f(x)=x^2\) zwischen 1 und 3`, [r`\frac{3^2-1^2}{3-1}`, r`\frac{9-1}{2}`, r`4`]),
      p(r`Im Mittel geht es also 4 hinauf für jeden Schritt nach rechts. Am Anfang weniger, am Ende mehr. Zeichnest du eine Gerade durch die beiden Punkte, hat sie genau diese Steigung. Sie heißt **Sekante**.`),
      warn(r`Bleib nicht beim Höhenunterschied 8 stehen. Er verteilt sich auf zwei Schritte.`),
    ], S('rate')),
    sec('limit', 'Näher heran: die Steigung in einem Punkt', [
      p(r`Jetzt soll es genau um die Stelle 1 gehen. Lass den zweiten Punkt Schritt für Schritt näher rücken:`),
      table(['von 1 bis', 'Höhe geteilt durch Weite', 'Steigung'], ['3', '8 : 2', '4'], ['2', '3 : 1', '3'], ['1,1', '0,21 : 0,1', '2,1'], ['1,01', '0,0201 : 0,01', '2,01']),
      p(r`Es läuft auf **2** zu. Das ist die Steigung genau bei 1. Der Trick: Du setzt den Abstand nie wirklich auf null, denn 0 : 0 geht nicht. Du schaust nur, wohin es läuft.`),
      h('Einmal für alle Stellen'),
      p(r`Mit Buchstaben musst du das nur einmal rechnen. Der zweite Punkt liegt bei \(a+h\), und \(h\) ist der kleine Abstand:`),
      steps(r`\(x^2\) an der Stelle \(a\)`, [r`\frac{(a+h)^2-a^2}{h} # Höhe durch Weite`, r`\frac{a^2+2ah+h^2-a^2}{h} # Klammer aufgelöst`, r`\frac{2ah+h^2}{h} # a² hebt sich weg`, r`2a+h # durch h geteilt`]),
      p(r`Wird \(h\) winzig, bleibt \(2a\). Bei 1 also 2, bei 3 also 6, bei 10 also 20.`),
      show(r`f'(a)=\lim_{h\to 0}\frac{f(a+h)-f(a)}{h}`, L('derivative')),
      tip(r`Im Lab „Aus der Sekante wird die Tangente“ schiebst du den zweiten Punkt selbst heran und siehst, wie die Gerade kippt.`),
    ], S('rate')),
    sec('read', 'Was sagen f und f′?', [
      p(r`Der Strich verändert die Frage. Ohne Strich: **Wie viel ist da?** Mit Strich: **Wie schnell ändert es sich gerade?** An der Einheit erkennst du es sofort.`),
      table(['', 'ohne Strich', 'mit Strich'], ['Wassertank', '80 Liter', '12 Liter je Minute'], ['Fahrt', '30 Kilometer', '18 Kilometer je Stunde'], ['Ofen', '160 °C', '5 °C je Minute'], ['Kurve', 'Höhe des Punkts', 'Steigung dort']),
      ol(r`\(f'>0\): Es wird gerade mehr, die Kurve steigt.`, r`\(f'<0\): Es wird gerade weniger, die Kurve fällt.`, r`\(f'=0\): Im Augenblick ändert sich nichts, etwa am höchsten Punkt eines Wurfs.`),
    ], S('rate')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\frac{9-1}{3-1}=8`, r`\frac{9-1}{3-1}=8`, r`8 ist nur der Höhenunterschied. Teile noch durch die Strecke 2.`, r`\frac{9-1}{3-1}=4`),
      ul(r`Höhe und Steigung verwechseln: \(x^2\) ist bei 3 zwar 9 hoch, aber nur 6 steil.`, r`Oben „hinten minus vorn“ rechnen und unten „vorn minus hinten“. Dann stimmt das Vorzeichen nicht.`, r`Gleich \(h=0\) einsetzen. Erst kürzen, dann klein werden lassen.`),
    ]),
  ],
  everyday: [
    life({ icon: '🛁', title: 'Badewanne einlassen', situation: r`Du lässt Wasser in die Wanne. Nach 2 Minuten sind 30 Liter drin, nach 7 Minuten sind es 90. Du willst wissen, wann die Wanne mit 150 Litern voll ist, damit du dich nicht danebenstellen musst.`, model: r`Erst die mittlere Änderungsrate zwischen den beiden Messungen, dann ausrechnen, wie lange der Rest bei diesem Tempo braucht.`, calc: { 'Liter je Minute': [r`\frac{90-30}{7-2}`, r`\frac{60}{5}`, r`12`], 'Rest in Minuten': [r`\frac{150-90}{12}`, r`5`] }, result: r`Es kommen **12 Liter je Minute** dazu. Nach weiteren 5 Minuten, also bei Minute 12, ist die Wanne voll.`, insight: r`Das klappt nur, wenn der Hahn gleich weit offen bleibt. Drehst du ihn zu, sagt der alte Durchschnitt nichts mehr über die Zukunft.` }),
    life({ icon: '🥾', title: 'Der steile Weg zur Hütte', situation: r`Auf der Wanderkarte steht: Parkplatz auf 800 m Höhe, Hütte auf 1250 m, dazwischen 3 km Weg. Am Verkehrsschild einer Straße stand neulich „12 % Steigung“, und du hast geschwitzt. Ist der Weg zur Hütte steiler?`, model: r`Prozent Steigung heißt: Höhenmeter je 100 m waagerechter Strecke. Rechne Höhe durch Weite, beides in Metern. (Weglänge und waagerechte Strecke sind hier fast gleich.)`, calc: [r`\frac{1250-800}{3000}`, r`\frac{450}{3000}`, r`0{,}15`], result: r`Im Mittel **15 %**, also steiler als die Straße.`, insight: r`„Im Mittel“ ist wichtig. Vielleicht ist der Weg zwei Kilometer lang fast flach, und das letzte Stück hat 35 %. Erst die Steigung an jeder einzelnen Stelle verrät, wo du ins Schwitzen kommst.` }),
    life({ icon: '📈', title: 'Wächst der Kanal noch?', situation: r`Eine Freundin betreibt einen Videokanal. Im März hatte sie 400 Abonnenten, im Juni 1000 und im September 1300. Sie freut sich, dass es immer mehr werden. Du sollst sagen, ob es wirklich gut läuft.`, model: r`Rechne für beide Zeiträume die Änderungsrate je Monat aus und vergleiche.`, calc: { 'März bis Juni': [r`\frac{1000-400}{3}`, r`200`], 'Juni bis September': [r`\frac{1300-1000}{3}`, r`100`] }, result: r`Zuerst kamen **200** je Monat dazu, dann nur noch **100**.`, insight: r`Die Zahl selbst steigt weiter, aber ihr Tempo hat sich halbiert. Oft ist die Änderungsrate die ehrlichere Nachricht als der Stand.` }),
  ],
  engineering: [
    life({ icon: '🔥', title: 'Ein Ofen heizt auf', situation: r`Ein Härteofen darf nicht schneller als 8 °C pro Minute aufheizen, sonst reißen die Werkstücke. Das Protokoll zeigt nach 10 Minuten 95 °C und nach 25 Minuten 200 °C. Wurde die Grenze eingehalten?`, model: r`Mittlere Aufheizrate: Temperaturunterschied durch Zeit.`, calc: [r`\frac{200-95}{25-10}`, r`\frac{105}{15}`, r`7`], result: r`Im Mittel waren es **7 °C je Minute**, also unter der Grenze.`, insight: r`Bewiesen ist damit noch nichts. Hat der Ofen am Anfang mit 10 °C je Minute geheizt und danach langsamer, stimmt der Mittelwert trotzdem. Für die Freigabe braucht man die Rate in jedem Augenblick, und dafür Messungen in kurzen Abständen.` }),
    life({ icon: '🚆', title: 'Bremsen vor dem Bahnhof', situation: r`Ein Zug bremst. Nach t Sekunden hat er seit Bremsbeginn \(s(t)=30t-0{,}5t^2\) Meter zurückgelegt. Der Lokführer will wissen, wie schnell er 10 Sekunden nach Bremsbeginn noch fährt. Einen Tacho gibt das Protokoll nicht her, nur die Wege.`, model: r`Schau auf ein kurzes Stück ab Sekunde 10: Wie weit kommt der Zug in einer Zehntelsekunde?`, calc: { 'Weg nach 10 s': [r`30\cdot 10-0{,}5\cdot 10^2`, r`250`], 'Weg nach 10,1 s': [r`30\cdot 10{,}1-0{,}5\cdot 10{,}1^2`, r`251{,}995`], 'Tempo': [r`\frac{251{,}995-250}{0{,}1}`, r`19{,}95`] }, result: r`Der Zug fährt noch rund **20 Meter je Sekunde**, das sind 72 km/h.`, insight: r`Mit noch kürzerer Zeit käme man immer näher an genau 20. Mit den Regeln der nächsten Karte geht es in einer Zeile: \(30-t\), bei 10 also 20.` }),
    life({ icon: '🧪', title: 'Ein Sensor mit Knick', situation: r`Ein Drucksensor liefert bei 2 bar 1,4 Volt und bei 6 bar 3,0 Volt. Der Regler braucht die Empfindlichkeit, also wie viel Volt je bar dazukommen. Bei 6 bar und 8 bar misst du 3,0 und 3,4 Volt. Darfst du überall mit derselben Zahl rechnen?`, model: r`Empfindlichkeit ist die Änderungsrate der Spannung. Rechne sie für beide Bereiche getrennt aus.`, calc: { '2 bis 6 bar': [r`\frac{3{,}0-1{,}4}{6-2}`, r`0{,}4`], '6 bis 8 bar': [r`\frac{3{,}4-3{,}0}{8-6}`, r`0{,}2`] }, result: r`Unten sind es **0,4 Volt je bar**, oben nur noch **0,2**.`, insight: r`Der Sensor wird oben träger. Ein Regler, der überall 0,4 annimmt, liest dort zu kleine Druckänderungen ab. In Datenblättern heißt genau das „Empfindlichkeit im Arbeitspunkt“, und es ist nichts anderes als eine Ableitung.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Wie groß ist die mittlere Steigung von \(x^2\) zwischen 2 und 5?`, 1, [r`\frac{5^2-2^2}{5-2}`, r`\frac{21}{3}`, r`7`]),
    faded('Zwei Zeilen fehlen', r`Kürze den Differenzenquotienten von \(3x^2\) an der Stelle 1.`, 2, [r`\frac{3(1+h)^2-3}{h}`, r`\frac{6h+3h^2}{h}`, r`6+3h`]),
    faded('Drei Zeilen fehlen', r`Dasselbe für \(x^2+4x\) an der Stelle \(a\).`, 3, [r`\frac{(a+h)^2+4(a+h)-a^2-4a}{h}`, r`\frac{a^2+2ah+h^2+4a+4h-a^2-4a}{h}`, r`\frac{2ah+h^2+4h}{h}`, r`2a+h+4`]),
  ],
  quiz: quiz(
    [r`Nach 3 Minuten 20 Liter, nach 8 Minuten 70 Liter. Wie viele Liter je Minute?`, r`10`, r`\frac{70-20}{8-3}=10`, r`10`],
    [r`Mittlere Steigung von \(x^2\) zwischen 0 und 4?`, r`4`, r`\frac{16-0}{4-0}=4`, r`4`],
    [r`Der Differenzenquotient ist \(8+h\). Wie groß ist die Steigung, wenn h gegen 0 geht?`, r`8`, '', r`8`],
    [r`\(f(t)\) ist die Füllhöhe in cm. Welche Einheit hat \(f'(t)\), wenn t in Stunden zählt?`, r`\text{cm je Stunde}`, '', r`? cm je Stunde / cm / Stunden je cm`],
    [r`\(f'(5)=-2\): Was passiert bei 5?`, r`\text{Der Wert wird gerade kleiner}`, '', r`? Der Wert wird gerade kleiner / Der Wert ist −2 / Der Wert ist 5`],
  ),
  summary: [
    box(r`\text{Mittel: } \frac{f(b)-f(a)}{b-a}`, r`\text{genau bei } a:\ \text{zweiten Punkt heranrücken lassen}`),
    p(r`**Merksatz:** Höhe durch Weite. Und f ist der Kilometerzähler, f′ der Tacho.`),
  ],
});
