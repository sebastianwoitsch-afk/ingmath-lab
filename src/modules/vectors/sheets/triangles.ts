/** Themenkarte: Pythagoras, Winkelfunktionen im Dreieck, Sinussatz und Kosinussatz. */
import { analogy, box, faded, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { VG, vgLaw as L, vgSkill as S } from '../ids';

const r = String.raw;

export const TRIANGLES_SHEET = sheet({
  id: 'vg/triangles', moduleId: VG, title: 'Dreiecke berechnen', icon: '📐', minutes: 15,
  skills: [S('pythagoras'), S('right-trig'), S('sine-cosine')],
  lead: r`Ein Kran, ein Dach, eine Leiter an der Wand: Überall stecken Dreiecke drin. Kennst du drei Stücke davon, kannst du alle anderen **ausrechnen**, ohne hinaufzuklettern und zu messen. Diese Karte führt dich vom rechten Winkel bis zum ganz schiefen Dreieck.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy('Die Abkürzung über die Wiese', r`Du willst von einer Ecke eines Parks zur gegenüberliegenden. Am Rand entlang gehst du erst 30 m nach rechts und dann 40 m nach oben, zusammen 70 m. Quer über die Wiese sind es nur 50 m. **Warum gerade 50?** Genau das beantwortet der Satz des Pythagoras. Und wenn du wissen willst, in welche Richtung du loslaufen musst, kommen Sinus, Kosinus und Tangens dazu.`, [['zwei Wege am Rand', 'die beiden kurzen Seiten'], ['der Trampelpfad quer', 'die längste Seite'], ['Blickrichtung beim Loslaufen', 'Winkel'], ['Ecke des Parks', 'rechter Winkel']], r`Die Abkürzung passt nur so einfach, wenn die Ecke des Parks wirklich rechtwinklig ist. Für schiefe Ecken gibt es den Kosinussatz weiter unten.`),
      p(r`**Das musst du schon können:** Quadrate und Wurzeln, siehe [[pr/roots|Wurzeln]].`),
    ]),
    sec('pythagoras', 'Der Satz des Pythagoras', [
      p(r`In jedem Dreieck mit einem **rechten Winkel** gilt: Die Quadrate der beiden kurzen Seiten ergeben zusammen das Quadrat der langen. Die lange Seite liegt dem rechten Winkel gegenüber.`),
      show(r`c^2=a^2+b^2`, L('pythagoras')),
      steps('Der Weg über die Wiese', [r`\sqrt{30^2+40^2} # Quadrate addieren`, r`\sqrt{2500} # dann die Wurzel`, r`50`]),
      p(r`Fehlt eine **kurze** Seite, ziehst du ab. Eine 5 m lange Leiter steht unten 1,4 m von der Wand weg:`),
      steps('Wie hoch reicht sie?', [r`\sqrt{5^2-1{,}4^2} # Leiter ist die längste Seite`, r`\sqrt{23{,}04}`, r`4{,}8`]),
      tip(r`Merk dir ein paar Dreiecke mit glatten Zahlen: 3, 4, 5 und 5, 12, 13 und 8, 15, 17. Auch jedes Vielfache passt, zum Beispiel 30, 40, 50.`),
    ], S('pythagoras')),
    sec('trig', 'Winkel ins Spiel bringen', [
      p(r`Stell dich in die Ecke mit dem Winkel α. Die Seite, die du **nicht berührst**, ist die Gegenkathete. Die kurze Seite, an der du stehst, ist die Ankathete. Die lange Seite heißt Hypotenuse.`),
      show(r`\sin\alpha=\frac{\text{Gegenkathete}}{\text{Hypotenuse}},\quad\cos\alpha=\frac{\text{Ankathete}}{\text{Hypotenuse}},\quad\tan\alpha=\frac{\text{Gegenkathete}}{\text{Ankathete}}`, L('ratios')),
      table(['Du kennst', 'Du suchst', 'Nimm'], ['lange Seite, Winkel', 'Seite gegenüber', 'sin'], ['lange Seite, Winkel', 'Seite am Winkel', 'cos'], ['beide kurzen Seiten', 'Winkel', 'tan und arctan'], ['Höhe, Winkel', 'lange Seite', 'durch sin teilen']),
      p(r`Eine Rampe soll 2 m hoch führen und mit 30° steigen. Die Höhe ist die Gegenkathete, die Fahrbahn die Hypotenuse:`),
      steps('Länge der Rampe', [r`\frac{2}{\sin 30^{\circ}} # Höhe durch Sinus`, r`\frac{2}{0{,}5}`, r`4`]),
      warn(r`Der Taschenrechner muss auf **Grad** stehen. Oben im Display steht dann ein kleines D. Probe: \(\sin 30^{\circ}\) muss 0,5 ergeben.`),
    ], S('right-trig')),
    sec('oblique', 'Wenn kein Winkel 90° hat', [
      p(r`Zwei Werkzeuge reichen für jedes schiefe Dreieck. Welches du brauchst, hängt davon ab, was du kennst.`),
      show(r`\frac{a}{\sin\alpha}=\frac{b}{\sin\beta}`, L('sine-rule')),
      show(r`c^2=a^2+b^2-2ab\cos\gamma`, L('cosine-rule')),
      ul(r`**Eine Seite und der Winkel gegenüber** sind bekannt, dazu noch irgendetwas: Sinussatz.`, r`**Zwei Seiten und der Winkel dazwischen**, oder alle **drei Seiten**: Kosinussatz.`),
      steps('Seiten 5 und 8, dazwischen 60°', [r`\sqrt{5^2+8^2-2\cdot 5\cdot 8\cdot\cos 60^{\circ}}`, r`\sqrt{89-40} # cos 60° ist 0,5`, r`7`]),
      p(r`Der Kosinussatz ist Pythagoras mit einer Korrektur. Bei 90° ist der Kosinus 0, und die Korrektur verschwindet.`),
    ], S('sine-cosine')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\sqrt{a^2+b^2}=a+b`, r`\sqrt{3^2+4^2}=3+4`, r`Links steht 5, rechts 7. Die Wurzel aus einer Summe darfst du nicht einzeln ziehen.`, r`\sqrt{3^2+4^2}=5`, undefined, r`\sqrt{a^2+b^2}\text{ bleibt so stehen}`),
      ul('Sinus und Kosinus vertauschen. Frag immer zuerst: Berührt die Seite den Winkel?', 'Im Kosinussatz plus statt minus schreiben.', 'Beim Sinussatz mit gesuchtem Winkel vergessen, dass auch ein stumpfer Winkel passen kann.'),
    ]),
  ],
  everyday: [
    life({ icon: '📺', title: 'Passt der Fernseher?', situation: r`Im Prospekt steht ein Fernseher mit 139 cm. Gemeint ist die Diagonale, quer von Ecke zu Ecke. In deinem Regal sind 125 cm Breite frei. Der Bildschirm ist 121 cm breit. Wie hoch ist er, und passt er unter das nächste Brett bei 75 cm?`, model: r`Breite und Höhe stehen im rechten Winkel, die Diagonale ist die lange Seite.`, calc: [r`\sqrt{139^2-121^2}`, r`\sqrt{4680} # # 68.41`], result: r`Rund **68,4 cm** hoch. Er passt in beide Richtungen.`, insight: r`Mit dem Maßband von Ecke zu Ecke kannst du auch prüfen, ob ein Regal gerade steht: Sind beide Diagonalen gleich lang, sind alle Ecken rechtwinklig.` }),
    life({ icon: '🪜', title: 'Sicher auf die Leiter', situation: r`Eine Leiter soll mit etwa 70° an der Wand stehen. Steiler kippt sie nach hinten, flacher rutscht sie weg. Deine Leiter ist 4 m lang. Wie weit muss sie unten von der Wand weg, und wie hoch kommst du?`, model: r`Die Leiter ist die lange Seite. Der Abstand am Boden liegt am Winkel an, die Höhe liegt gegenüber.`, calc: { 'Abstand am Boden': [r`4\cdot\cos 70^{\circ} # # 1.37`], 'Höhe': [r`4\cdot\sin 70^{\circ} # # 3.76`] }, result: r`Gut **1,35 m** von der Wand weg, oben rund **3,75 m**.`, insight: r`Faustregel der Handwerker: Abstand gleich ein Drittel der Leiterlänge. Das ergibt etwa 70°.` }),
    life({ icon: '🌳', title: 'Wie hoch ist der Baum?', situation: r`Der Baum im Garten soll gefällt werden. Fällt er in Richtung Haus, müssen es mehr als 20 m bis dorthin sein. Du stellst dich 15 m vom Stamm weg und peilst mit einer Winkel-App die Spitze an: 42° nach oben. Dein Auge ist 1,7 m über dem Boden.`, model: r`Die 15 m liegen am Winkel an, das Stück über deinem Auge liegt gegenüber. Also Tangens, und die Augenhöhe kommt dazu.`, calc: [r`15\cdot\tan 42^{\circ}+1{,}7 # # 15.21`], result: r`Der Baum ist gut **15 m** hoch. Die 20 m reichen.`, insight: r`Genau so messen Landvermesser Kirchtürme. Je weiter du weggehst, desto weniger macht ein ungenau abgelesener Winkel aus, solange du nicht zu flach schaust.` }),
  ],
  engineering: [
    life({ icon: '🏠', title: 'Der Dachbalken', situation: r`Ein Satteldach ist 9 m breit und soll 38° Neigung haben. Der Zimmermann will wissen, wie lang die Sparren vom First bis zur Traufe sind. Außen soll das Dach noch 50 cm überstehen.`, model: r`Die halbe Breite 4,5 m liegt am Winkel an, der Sparren ist die lange Seite.`, calc: [r`\frac{4{,}5}{\cos 38^{\circ}}+0{,}5 # # 6.21`], result: r`Rund **6,21 m** je Sparren.`, insight: r`Der Überstand wird hier entlang des Sparrens gemessen. Misst man ihn waagerecht, kommt etwas mehr heraus. So etwas muss auf dem Plan stehen.` }),
    life({ icon: '🏗️', title: 'Wie weit sind die Kranspitzen auseinander?', situation: r`Zwei Kräne auf einer Baustelle stehen am selben Fundament, ihre Ausleger sind 30 m und 40 m lang. Gerade liegt ein Winkel von 50° dazwischen. Der Sicherheitsabstand der Spitzen ist 15 m. Ist er eingehalten?`, model: r`Zwei Seiten und der Winkel dazwischen: Kosinussatz.`, calc: [r`\sqrt{30^2+40^2-2\cdot 30\cdot 40\cdot\cos 50^{\circ}} # # 30.94`], result: r`Rund **31 m** Abstand, das reicht gut.`, insight: r`Umgekehrt kannst du ausrechnen, ab welchem Winkel es eng wird. Die Kransteuerung macht genau das und bremst rechtzeitig.` }),
    life({ icon: '🛰️', title: 'Die Boje im Fluss', situation: r`Von zwei Messpunkten am Ufer, 100 m auseinander, peilst du dieselbe Boje an. Am ersten Punkt liest du 65° zur Uferlinie ab, am zweiten 75°. Wie weit ist die Boje vom ersten Punkt entfernt? Mit dem Maßband kommst du nicht hin.`, model: r`Der dritte Winkel ist 180° − 65° − 75° = 40°. Der Uferstrecke liegt er gegenüber, der gesuchten Strecke die 75°.`, calc: [r`100\cdot\frac{\sin 75^{\circ}}{\sin 40^{\circ}} # # 150.27`], result: r`Rund **150 m**.`, insight: r`So wurde früher ganz Europa vermessen: eine Strecke genau abgelaufen, alles andere nur mit Winkeln.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Ein Blech ist 60 cm breit und 80 cm hoch. Wie lang ist die Diagonale?`, 1, [r`\sqrt{60^2+80^2}`, r`\sqrt{10000}`, r`100`]),
    faded('Zwei Zeilen fehlen', r`Ein 13 m langes Spannseil ist 5 m neben dem Mast verankert. Wie hoch ist es befestigt?`, 2, [r`\sqrt{13^2-5^2}`, r`\sqrt{144}`, r`12`]),
    faded('Zwei Zeilen fehlen', r`Zwei Seiten sind 3 und 8 lang, dazwischen liegen 60°. Wie lang ist die dritte?`, 2, [r`\sqrt{3^2+8^2-2\cdot 3\cdot 8\cdot\cos 60^{\circ}}`, r`\sqrt{73-24}`, r`7`]),
  ],
  quiz: quiz(
    [r`Kurze Seiten 6 und 8. Wie lang ist die lange Seite?`, r`10`, r`\sqrt{6^2+8^2}=10`, r`10`],
    [r`Lange Seite 17, kurze Seite 8. Wie lang ist die dritte?`, r`15`, r`\sqrt{17^2-8^2}=15`, r`15`],
    [r`Die gesuchte Seite berührt den Winkel, die lange Seite ist bekannt. Was nimmst du?`, r`\cos`, '', r`? cos / sin / tan`],
    [r`Alle drei Seiten sind bekannt, ein Winkel ist gesucht. Was nimmst du?`, r`\text{Kosinussatz}`, '', r`? Kosinussatz / Sinussatz / Pythagoras`],
    [r`Eine Rampe steigt mit 30° und ist 6 m lang. Wie hoch führt sie?`, r`3`, r`6\cdot\sin 30^{\circ}=3`, r`3`],
  ),
  summary: [
    box(r`c^2=a^2+b^2`, r`\sin\alpha=\frac{\text{Gegenkathete}}{\text{Hypotenuse}}`, r`c^2=a^2+b^2-2ab\cos\gamma`),
    ol('Rechter Winkel da? Zwei Seiten: Pythagoras. Seite und Winkel: sin, cos oder tan.', 'Kein rechter Winkel, aber eine Seite mit ihrem Winkel gegenüber: Sinussatz.', 'Zwei Seiten mit Winkel dazwischen oder drei Seiten: Kosinussatz.', 'Am Ende prüfen: Liegt der größten Seite der größte Winkel gegenüber?'),
  ],
});
