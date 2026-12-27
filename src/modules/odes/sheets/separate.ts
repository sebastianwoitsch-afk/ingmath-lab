/** Themenkarte: Trennung der Variablen, Anfangswert, homogene Gleichung. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { DG, dgLaw as L, dgSkill as S } from '../ids';

const r = String.raw;

export const SEPARATE_SHEET = sheet({
  id: 'dg/separate',
  moduleId: DG,
  title: 'Trennen: y zu y, x zu x',
  icon: '🧺',
  minutes: 15,
  skills: [S('separate'), S('initial'), S('homogeneous')],
  lead: r`Das wichtigste Verfahren ist zugleich das einfachste: Du sortierst. Alles mit y kommt auf die eine Seite, alles mit x auf die andere. Danach sind es zwei gewöhnliche Integrale. Am Ende suchst du dir mit dem Startwert die eine Kurve heraus, die zu deiner Aufgabe passt.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Wäsche sortieren, bevor sie in die Maschine kommt',
        r`Vor dir liegt ein Haufen bunter und weißer Wäsche. Steckst du alles zusammen in eine Maschine, kommt nichts Gutes heraus. Also **sortierst** du zuerst: Weißes links, Buntes rechts. Jetzt kannst du **jeden Haufen für sich** waschen, ganz normal, wie du es immer machst. Genau das ist die Trennung der Variablen. Das Waschen ist das Integrieren. Und wer vor dem Waschen nicht sortiert, bekommt rosa Unterhemden.`,
        [
          ['weiße Wäsche', r`alles mit \(y\), dazu \(dy\)`],
          ['bunte Wäsche', r`alles mit \(x\), dazu \(dx\)`],
          ['jeden Haufen für sich waschen', 'beide Seiten integrieren'],
          ['ein Hemd, das gestreift ist', r`\(x+y\): lässt sich nicht trennen`],
        ],
        r`Trennen klappt nur, wenn die rechte Seite ein **Produkt** aus einem x-Teil und einem y-Teil ist. Für \(y'=x+y\) brauchst du die nächste Karte.`,
      ),
      p(r`**Das musst du schon können:** Stammfunktionen, siehe [[it/anti|Vom Zufluss zur Menge]], und dass e hoch und ln sich aufheben, siehe [[pr/logarithm|Logarithmus]].`),
    ]),
    sec('separate', 'In vier Schritten', [
      p(r`Es sind immer dieselben vier Schritte. Schreib \(y'\) als \(\frac{dy}{dx}\). Dann kannst du mit \(dy\) und \(dx\) umgehen wie mit Zähler und Nenner.`),
      steps(r`\(y'=x\cdot y\)`, [r`y'=x\cdot y # y′ ist dy/dx`, r`\int\frac{1}{y}\,dy=\int x\,dx # durch y teilen, mal dx, ∫ davor`, r`\ln|y|=\frac{x^2}{2}+C # integrieren, sofort + C`, r`y=C\cdot e^{\frac{x^2}{2}} # e hoch beide Seiten`]),
      show(r`\int\frac{1}{h(y)}\,dy=\int g(x)\,dx`, L('separate')),
      h('Warum wird aus + C ein Faktor?'),
      steps('Die Hochzahl zerlegen', [r`e^{x+C}`, r`e^x\cdot e^C # Hochzahlen zusammengezählt heißt malgenommen`]),
      p(r`\(e^C\) ist einfach eine feste Zahl. Wir nennen sie wieder C, damit es kurz bleibt. Auch das Plusminus vom Betrag steckt darin, und mit \(C=0\) sogar die waagerechte Lösung \(y=0\).`),
      h('Nicht immer kommt ln heraus'),
      steps(r`\(y'=2x\cdot y^2\)`, [r`y'=2x\cdot y^2`, r`\int\frac{1}{y^2}\,dy=\int 2x\,dx`, r`-\frac{1}{y}=x^2+C`, r`y=-\frac{1}{x^2+C}`]),
      warn(r`Schreib das + C hin, **sobald** du integrierst. Hängst du es erst ganz am Ende an, steht es an der falschen Stelle.`),
    ], S('separate')),
    sec('initial', 'Der Anfangswert sucht die eine Kurve aus', [
      p(r`Mit C hast du eine ganze Familie von Kurven. Ein bekannter Punkt genügt, und du weißt, welche gemeint ist. Zum Beispiel \(y(0)=5\): „Bei 0 ist der Wert 5.“`),
      steps(r`\(y'=2y\) mit \(y(0)=5\)`, [r`y'=2y`, r`→ y(0)=5 # der Startpunkt`, r`y=C\cdot e^{2x} # allgemeine Lösung`, r`5=C\cdot e^{2\cdot 0} # x = 0 und y = 5 eingesetzt`, r`C=5`, r`y=5e^{2x} # die eine Kurve`]),
      show(r`y(x_0)=y_0\;\Rightarrow\;C`, L('initial')),
      p(r`Bei \(y=20+C\cdot e^{-x}\) mit \(y(0)=80\) steht nach dem Einsetzen \(80=20+C\), also ist \(C=60\) und **nicht** 80. C ist nur manchmal der Startwert.`),
      tip(r`Setz am Ende den Startpunkt noch einmal ein. Geht die Kurve hindurch, hast du dich nicht verrechnet.`),
    ], S('initial')),
    sec('homogeneous', 'Die Abkürzung für y′ + a · y = 0', [
      p(r`Diese Gleichung kommt so oft vor, dass du das Ergebnis auswendig lernen solltest.`),
      steps('Einmal ausführlich', [r`y'+2y=0`, r`y'=-2y # umgestellt, das Vorzeichen dreht sich`, r`\int\frac{1}{y}\,dy=\int -2\,dx`, r`\ln|y|=-2x+C`, r`y=C\cdot e^{-2x}`]),
      show(r`y'+a\cdot y=0\;\Rightarrow\;y=C\cdot e^{-ax}`, L('homogeneous')),
      table(['Gleichung', 'Lösung'], [r`\(y'+5y=0\)`, r`\(y=C\cdot e^{-5x}\)`], [r`\(y'-3y=0\)`, r`\(y=C\cdot e^{3x}\)`], [r`\(2y'+6y=0\)`, r`\(y=C\cdot e^{-3x}\), erst durch 2 teilen`], [r`\(y'+2x\cdot y=0\)`, r`\(y=C\cdot e^{-x^2}\), a hängt von x ab: integrieren`]),
      tip(r`Kontrolle ohne Rechnen: Bei \(y'=-2y\) ist die Steigung negativ, solange y positiv ist. Die Lösung muss also fallen.`),
    ], S('homogeneous')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`e^{x+C}=e^x+C`, r`e^{1+2}=e^1+2`, r`Links stehen rund 20, rechts nicht einmal 5. Zusammengezählte Hochzahlen gehören zu einem Mal.`, r`e^{1+2}=e^1\cdot e^2`),
      ul(r`\(\int x\cdot y\,dx\) rechnen, als wäre y eine Zahl. y ändert sich mit x, also erst trennen.`, r`Beim Umstellen von \(y'+2y=0\) das Minus vergessen.`, r`Den Startwert ohne Einsetzen gleich C nennen.`),
    ]),
  ],
  everyday: [
    life({ icon: '💶', title: 'Das Sparkonto, das jede Sekunde verzinst', situation: r`Oma legt 1000 € für dich an. Die Bank wirbt damit, dass die Zinsen „ständig“ gutgeschrieben werden: Das Geld wächst in jedem Augenblick mit 3 % seines Stands im Jahr. Was ist nach 10 Jahren daraus geworden?`, model: r`\(y'=0{,}03y\) mit \(y(0)=1000\). Trennen, integrieren, Startwert einsetzen.`, calc: { 'Formel': [r`y'=0{,}03y`, r`→ y(0)=1000`, r`\ln|y|=0{,}03x+C`, r`y=C\cdot e^{0{,}03x}`, r`y=1000e^{0{,}03x}`], 'Nach 10 Jahren': [r`1000\cdot e^{0{,}03\cdot 10} # # 1349.86`] }, result: r`Rund **1350 €**.`, insight: r`Mit einmal Zinsen im Jahr wären es 1344 €. Das „ständig“ klingt großartig, bringt aber in zehn Jahren nur 6 € mehr.` }),
    life({ icon: '🍺', title: 'Der Bierschaum fällt zusammen', situation: r`Frisch eingeschenkt steht der Schaum 8 cm hoch. Er fällt umso schneller zusammen, je mehr noch da ist. Für dieses Bier gilt \(y'=-\frac{y}{4}\), y in Zentimetern, die Zeit in Minuten. Wie hoch ist der Schaum nach 4 Minuten?`, model: r`Homogene Gleichung mit Zahl \(-\frac{1}{4}\) und Startwert 8.`, calc: { 'Formel': [r`y'=-\frac{y}{4}`, r`→ y(0)=8`, r`y=C\cdot e^{-\frac{x}{4}}`, r`y=8e^{-\frac{x}{4}}`], 'Nach 4 Minuten': [r`8\cdot e^{-1} # # 2.94`] }, result: r`Es sind noch rund **2,9 cm**.`, insight: r`Für genau diese Messung gab es einen scherzhaften Physikpreis, den Ig-Nobelpreis. Ein guter Schaum verrät sich daran, dass die Kurve sauber einer e-Funktion folgt.` }),
    life({ icon: '🚲', title: 'Ausrollen lassen', situation: r`Du hörst bei 6 m/s auf zu treten. Wind und Reifen bremsen umso stärker, je schneller du noch bist: \(v'=-0{,}1v\), die Zeit in Sekunden. Vor dir liegt eine rote Ampel. Wie schnell bist du nach 10 Sekunden noch, wenn du nicht bremst?`, model: r`Wieder eine homogene Gleichung. Der Startwert ist 6.`, calc: { 'Formel': [r`v'=-0{,}1v`, r`→ v(0)=6`, r`v=C\cdot e^{-0{,}1t}`, r`v=6e^{-0{,}1t}`], 'Nach 10 Sekunden': [r`6\cdot e^{-0{,}1\cdot 10} # # 2.21`] }, result: r`Noch rund **2,2 m/s**, das ist flottes Gehen.`, insight: r`Laut Formel stehst du nie ganz still. In Wirklichkeit gibt es noch eine Reibung, die nicht kleiner wird, und die hält dich am Ende an. Jede Gleichung ist nur so gut wie die Annahmen dahinter.` }),
  ],
  engineering: [
    life({ icon: '🚰', title: 'Wie schnell läuft der Tank leer?', situation: r`Ein Wassertank hat unten ein Loch. Das Wasser schießt umso schneller heraus, je höher es steht, aber nicht im gleichen Verhältnis, sondern mit der Wurzel. Für diesen Tank gilt \(h'=-0{,}2\sqrt{h}\), h in Metern, t in Minuten. Am Anfang steht das Wasser 4 m hoch. Wann ist der Tank leer?`, model: r`Trennen ergibt \(\int\frac{1}{\sqrt{h}}\,dh=\int-0{,}2\,dt\), integriert \(2\sqrt{h}=-0{,}2t+C\). Mit \(h(0)=4\) ist \(C=4\). Leer heißt \(h=0\).`, calc: { 'C bestimmen': [r`C=2\cdot\sqrt{4}+0{,}2\cdot 0`, r`C=4`], 'Leer': [r`0=-0{,}2t+4`, r`0{,}2t=4`, r`t=20`] }, result: r`Nach **20 Minuten** ist er leer.`, insight: r`Anders als beim Kaffee gibt es hier ein echtes Ende. Der Grund ist die Wurzel. Und rechne nicht mit dem Anfangstempo: Dann käme man auf 10 Minuten, genau die Hälfte.` }),
    life({ icon: '☢️', title: 'Wie alt ist der Holzbalken?', situation: r`In einem alten Dachstuhl steckt ein Balken. Lebendes Holz enthält eine feste Menge einer strahlenden Kohlenstoffsorte. Stirbt der Baum, zerfällt sie: \(y'=-ky\). Nach 5730 Jahren ist noch die Hälfte da. Im Balken misst das Labor noch 90 %.`, model: r`Die Lösung ist \(e^{-kt}\). Aus der Halbwertszeit folgt \(k=\frac{\ln 2}{5730}\). Gesucht ist t mit \(e^{-kt}=0{,}9\).`, calc: [r`-\frac{5730\cdot\ln(0{,}9)}{\ln(2)} # # 871`], result: r`Der Baum wurde vor rund **870 Jahren** gefällt.`, insight: r`Den Anfangswert hat niemand gemessen. Man nimmt an, dass Bäume damals ungefähr so viel davon enthielten wie heute. Jede Altersangabe dieser Art steht und fällt mit dem Startwert.` }),
    life({ icon: '⚡', title: 'Wann ist der Kondensator ungefährlich?', situation: r`In einem Schaltnetzteil stecken Kondensatoren mit 400 Volt. Nach dem Ausschalten entladen sie sich über einen Widerstand: \(U'=-\frac{U}{5}\), t in Sekunden. Als ungefährlich gelten 50 Volt. Wie lange musst du mit dem Schraubenzieher warten?`, model: r`Lösung \(U=400\cdot e^{-\frac{t}{5}}\). Gesucht ist t mit \(U=50\), also einem Achtel.`, calc: { 'Formel': [r`U'=-\frac{U}{5}`, r`→ U(0)=400`, r`U=C\cdot e^{-\frac{t}{5}}`, r`U=400e^{-\frac{t}{5}}`], 'Wartezeit': [r`5\cdot\ln(\frac{400}{50})`, r`5\cdot\ln(8) # # 10.4`] }, result: r`Mindestens **10,4 Sekunden**, in der Praxis wartet man ein Vielfaches davon.`, insight: r`Ein Achtel sind drei Halbierungen. Eine Halbierung dauert \(5\ln 2\), das sind rund 3,5 Sekunden. Dreimal 3,5 ergibt dasselbe, ganz ohne Hochzahl. Verlassen darf man sich darauf übrigens nie: Fällt der Widerstand aus, bleibt die Spannung stehen. Also immer nachmessen.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Löse \(y'=4y\).`, 1, [r`y'=4y`, r`\int\frac{1}{y}\,dy=\int 4\,dx`, r`\ln|y|=4x+C`, r`y=C\cdot e^{4x}`]),
    faded('Zwei Zeilen fehlen', r`Löse \(y'=3x^2\cdot y\).`, 2, [r`y'=3x^2\cdot y`, r`\int\frac{1}{y}\,dy=\int 3x^2\,dx`, r`\ln|y|=x^3+C`, r`y=C\cdot e^{x^3}`]),
    faded('Vier Zeilen fehlen', r`Löse \(y'+3y=0\) mit \(y(0)=7\).`, 4, [r`y'+3y=0`, r`→ y(0)=7`, r`y'=-3y`, r`y=C\cdot e^{-3x}`, r`C=7`, r`y=7e^{-3x}`]),
  ],
  quiz: quiz(
    [r`Lässt sich \(y'=x+y\) trennen?`, r`\text{nein}`, '', r`? nein / ja`],
    [r`\(y'+6y=0\) hat die Lösung \(C\cdot e^{kx}\). Wie groß ist k?`, r`-6`, '', r`-6`],
    [r`\(y=C\cdot e^{4x}+3\) und \(y(0)=10\). Wie groß ist C?`, r`7`, r`10-3=7`, r`7`],
    [r`Was wird aus \(e^{x+C}\)?`, r`C\cdot e^x`, '', r`? C mal eˣ / eˣ plus C / x mal eᶜ`],
    [r`\(y=C\cdot x^2\) geht durch (3 | 18). Wie groß ist C?`, r`2`, r`\frac{18}{3^2}=2`, r`2`],
  ),
  summary: [
    box(r`y'=g(x)\cdot h(y)\Rightarrow\int\frac{1}{h(y)}\,dy=\int g(x)\,dx`, r`y'+a\cdot y=0\Rightarrow y=C\cdot e^{-ax}`),
    ol('Sortieren: y zu dy, x zu dx.', 'Beide Seiten integrieren, sofort + C.', 'Nach y auflösen, C wird zum Faktor.', 'Startpunkt einsetzen, C ausrechnen.'),
  ],
});
