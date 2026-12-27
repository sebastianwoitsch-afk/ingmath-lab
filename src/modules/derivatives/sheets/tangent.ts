/** Themenkarte Tangente, Normale, de l’Hospital. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { DF, dfLaw as L, dfSkill as S } from '../ids';

const r = String.raw;

export const TANGENT_SHEET = sheet({
  id: 'df/tangent',
  moduleId: DF,
  title: 'Tangente, Normale und 0 durch 0',
  icon: '📐',
  minutes: 14,
  skills: [S('tangent'), S('hospital')],
  lead: r`Geht man nah genug an eine Kurve heran, sieht sie aus wie eine Gerade. Diese Gerade ist die Tangente. Mit ihr kannst du schwierige Kurven durch einfache Geraden ersetzen, und das löst sogar das Rätsel, was 0 durch 0 sein soll.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Die Erde sieht flach aus',
        r`Die Erde ist rund, das weißt du. Trotzdem legst du beim Hausbau eine gerade Wasserwaage an, und alles passt. Auf hundert Metern merkst du von der Krümmung nichts. Genauso ist es bei jeder glatten Kurve: Auf einem kleinen Stück darfst du so tun, als wäre sie gerade. Die Gerade, die dort am besten passt, ist die **Tangente**. Je weiter du dich entfernst, desto mehr läuft beides auseinander.`,
        [
          ['wo du stehst', r`Berührpunkt \((a\mid f(a))\)`],
          ['Neigung des Bodens unter dir', r`Steigung \(f'(a)\)`],
          ['die Wasserwaage', 'die Tangente'],
          ['Lot, senkrecht nach oben', 'die Normale'],
        ],
        r`An einer Spitze klappt das nicht: Eine Messerschneide sieht auch unter der Lupe nicht flach aus. Dort gibt es keine Ableitung.`,
      ),
      p(r`**Das musst du schon können:** Polynome ableiten, siehe [[df/rules|Ableiten mit Regeln]], und Geraden aufstellen, siehe [[fn/linear-quadratic|Geraden]].`),
    ]),
    sec('tangent', 'Die Tangente aufstellen', [
      p(r`Eine Gerade kennst du, wenn du einen **Punkt** und eine **Steigung** hast. Den Punkt liefert \(f\), die Steigung liefert \(f'\). Mehr steckt nicht dahinter.`),
      table(['Tangente an x² bei 3', 'Rechnung', 'Ergebnis'], ['Höhe', r`\(f(3)=3^2\)`, '9'], ['Steigung', r`\(f'(3)=2\cdot 3\)`, '6'], ['Abschnitt b', r`\(9-6\cdot 3\)`, '−9']),
      p(r`Also \(y=6x-9\). Für b gehst du vom Berührpunkt drei Schritte nach links zur y-Achse, und bei jedem Schritt geht es 6 hinunter.`),
      show(r`y=f'(a)\cdot(x-a)+f(a)`, L('tangent')),
      steps('In einem Zug', [r`6\cdot(x-3)+9`, r`6x-18+9`, r`6x-9`]),
      warn(r`Verwechsle nicht die 9 und die 6. Die Höhe kommt aus der Funktion, die Steigung aus der Ableitung.`),
      h('Mit der Tangente schätzen'),
      p(r`Nah am Berührpunkt darfst du statt der Kurve die Gerade nehmen. Wie viel ist \(\sqrt{26}\)? Du kennst \(\sqrt{25}=5\), und die Steigung dort ist \(\frac{1}{2\cdot 5}=0{,}1\). Ein Schritt weiter rechts sind es also ungefähr **5,1**. Der Taschenrechner sagt 5,099.`),
    ], S('tangent')),
    sec('normal', 'Die Normale', [
      p(r`Die **Normale** geht durch denselben Punkt, steht aber senkrecht auf der Tangente. Dreh ein Steigungsdreieck um 90°: Höhe und Weite tauschen, und statt hinauf geht es hinunter.`),
      show(r`m_n=-\frac{1}{f'(a)}`, L('normal')),
      p(r`Bei \(x^2\) an der Stelle 3 hat die Tangente die Steigung 6, die Normale also \(-\frac16\). Probe: Malgenommen ergibt es immer −1.`),
      ul(r`Steigung 2 wird zu \(-\frac12\).`, r`Steigung \(-\frac34\) wird zu \(\frac43\).`, r`Steigung 0 geht nicht: Dann steht die Normale senkrecht, das ist keine Funktion mehr.`),
    ], S('tangent')),
    sec('hospital', 'Was ist 0 durch 0?', [
      p(r`Setzt du in \(\frac{\sin x}{x}\) die 0 ein, steht da \(\frac00\). Das ist kein Ergebnis, sondern eine offene Frage: Zähler und Nenner laufen beide auf 0 zu, und es kommt darauf an, **wer schneller ist**. Das Tempo kennst du, es ist die Ableitung.`),
      p(r`Nah bei 0 sieht der Sinus aus wie seine Tangente \(y=x\). Oben steht dann x, unten auch, und der Bruch ist fast 1.`),
      table(['x', '1', '0,5', '0,1', '0,01'], [r`\(\frac{\sin x}{x}\)`, '0,841', '0,959', '0,998', '0,99998']),
      show(r`\lim_{x\to a}\frac{u}{v}=\lim_{x\to a}\frac{u'}{v'}`, L('hospital')),
      ol('**Einsetzen.** Kommt eine Zahl heraus, bist du fertig.', r`Kommt \(\frac00\) oder \(\frac{\infty}{\infty}\) heraus: **Zähler und Nenner getrennt ableiten.**`, '**Wieder einsetzen.** Steht noch einmal 0/0 da, leitest du noch einmal ab.'),
      p(r`Beispiel \(\frac{1-\cos x}{x^2}\) bei 0: Erstes Mal ableiten ergibt \(\frac{\sin x}{2x}\), immer noch 0/0. Zweites Mal ergibt \(\frac{\cos x}{2}\), und das ist **½**.`),
      warn(r`Nimm hier **nicht** die Quotientenregel. Und nimm de l’Hospital nur bei 0/0 oder ∞/∞. Bei \(\frac{x+2}{x+1}\) setzt du einfach 0 ein und bekommst 2.`),
      tip(r`Der Name spricht sich „lopital“.`),
    ], S('hospital')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`m=f(3)=9`, r`2\cdot 3=9`, r`9 ist die Höhe des Punkts. Die Steigung kommt aus der Ableitung 2x.`, r`2\cdot 3=6`, undefined, r`m=f'(3)=6`),
      wrong(r`m_n=-6`, r`6\cdot(-6)=-1`, r`Nur das Vorzeichen zu drehen reicht nicht. Die Probe muss −1 ergeben.`, r`6\cdot\left(-\frac16\right)=-1`, undefined, r`m_n=-\frac16`),
      ul(r`Bei de l’Hospital das Einsetzen am Anfang überspringen.`, r`Bei b das Vorzeichen verdrehen. Mach die Probe: Setz die Berührstelle in die Gerade ein, es muss die Höhe herauskommen.`),
    ]),
  ],
  everyday: [
    life({ icon: '🛷', title: 'Schlittenfahrt über die Kante', situation: r`Ein Hang hat die Form \(4-0{,}5x^2\), in Metern. Du sitzt auf dem Schlitten und fährst bei x = 2 über eine kleine Schanze, die genau in Richtung des Hangs zeigt. In welche Richtung fliegst du ab, und wo würdest du ohne Schwerkraft die Ebene (Höhe 0) erreichen?`, model: r`Du fliegst in Richtung der Tangente weiter. Höhe bei 2 ist \(4-0{,}5\cdot 4=2\), Steigung ist −x, also −2.`, calc: { 'Tangente': [r`-2\cdot(x-2)+2`, r`-2x+6`], 'Höhe null': [r`-2x+6=0`, r`x=3`] }, domain: { x: 'R' }, result: r`Es geht 2 Meter hinunter je Meter nach vorn, und die Linie trifft bei **x = 3** den Boden.`, insight: r`Alles, was plötzlich losgelassen wird, fliegt zuerst in Richtung der Tangente: der Matsch vom Fahrradreifen, der Hammer beim Hammerwurf, die Funken an der Schleifscheibe.` }),
    life({ icon: '🔦', title: 'Licht im Löffel', situation: r`Du schaust in einen Suppenlöffel. Sein Querschnitt ist ungefähr \(0{,}25x^2\), in Zentimetern. Ein Lichtstrahl trifft ihn bei x = 2. Um zu wissen, wohin er zurückgeworfen wird, brauchst du die Richtung senkrecht zur Oberfläche.`, model: r`Gesucht ist die Normale. Die Steigung der Tangente ist \(0{,}5x\), bei 2 also 1.`, calc: [r`0{,}5\cdot 2`, r`1`], result: r`Die Tangente steigt mit 1, die Normale fällt also mit **−1**, das sind genau 45 Grad.`, insight: r`Lichtstrahlen werden immer so zurückgeworfen, dass sie zur Normalen auf beiden Seiten den gleichen Winkel haben. Ohne Normale kein Spiegel, kein Scheinwerfer und keine Satellitenschüssel.` }),
    life({ icon: '🧮', title: 'Wurzeln im Kopf', situation: r`Du stehst im Baumarkt und brauchst die Seitenlänge eines quadratischen Beets mit 50 Quadratmetern, also \(\sqrt{50}\). Das Handy ist leer. Du weißt aber, dass 7 mal 7 genau 49 ist.`, model: r`Geh von 49 einen Schritt nach rechts. Die Steigung der Wurzel bei 49 ist \(\frac{1}{2\cdot 7}\).`, calc: [r`7+\frac{1}{2\cdot 7}\cdot 1`, r`7+\frac{1}{14}`, r`\frac{99}{14} # # 7.0714`], result: r`Rund **7,07 Meter**. Genau wären es 7,0711 m, also ein Fehler von weniger als einem halben Millimeter.`, insight: r`Je näher die bekannte Zahl, desto besser die Schätzung. Von 36 aus bis 50 zu springen, ginge deutlich daneben, denn dort hat sich die Kurve schon spürbar gekrümmt.` }),
  ],
  engineering: [
    life({ icon: '⚙️', title: 'Die Steuerkurve einer Nockenwelle', situation: r`Auf einer Nocke läuft eine Rolle ab. Das Profil ist im wichtigen Bereich \(0{,}1x^2+2\), in Millimetern. Bei x = 5 drückt die Nocke auf die Rolle. Ohne Reibung wirkt diese Kraft genau senkrecht zur Oberfläche. Der Konstrukteur braucht die Richtung, damit das Lager auf der richtigen Seite verstärkt wird.`, model: r`Steigung der Tangente ist \(0{,}2x\), bei 5 also 1. Die Kraft wirkt in Richtung der Normalen.`, calc: { 'Tangente': [r`0{,}2\cdot 5`, r`1`], 'Normale': [r`-\frac{1}{1}`, r`-1`] }, result: r`Die Kraft wirkt in einem Winkel von **45°** schräg nach oben links.`, insight: r`Ein Teil der Kraft hebt die Rolle, ein gleich großer Teil drückt sie zur Seite. Je steiler die Tangente, desto größer der Seitendruck. Deshalb begrenzt man bei Nocken die Steigung.` }),
    life({ icon: '📏', title: 'Wie genau muss ich messen?', situation: r`Ein Würfel aus Stahl soll 10 cm Kantenlänge haben. Dein Messschieber ist auf 0,02 cm genau. Aus der Kantenlänge berechnest du das Volumen. Wie weit kann es dadurch danebenliegen?`, model: r`Das Volumen ist \(x^3\), seine Steigung \(3x^2\). Der Fehler ist ungefähr Steigung mal Messfehler.`, calc: [r`3\cdot 10^2\cdot 0{,}02`, r`300\cdot 0{,}02`, r`6`], result: r`Das Volumen ist auf etwa **6 cm³** genau, bei 1000 cm³ sind das 0,6 %.`, insight: r`Der Messfehler war nur 0,2 %, im Volumen ist er dreimal so groß. Das ist die Tangente bei der Arbeit: Sie rechnet kleine Fehler am Eingang in Fehler am Ausgang um.` }),
    life({ icon: '🌊', title: 'Eine Formel mit Loch', situation: r`Für eine gedämpfte Schwingung liefert ein Programm die Auslenkung \(\frac{\sin(kt)}{k}\). Der Kunde fragt, was passiert, wenn k genau null ist, also im Grenzfall ohne Rückstellkraft. Das Programm bricht mit „Division durch 0“ ab.`, model: r`Für k gegen 0 steht da 0/0. Leite Zähler und Nenner nach **k** ab: oben \(t\cdot\cos(kt)\), unten 1.`, calc: [r`\frac{t\cdot\cos(0\cdot t)}{1}`, r`t`], domain: { t: 'R' }, result: r`Der Grenzwert ist **t**: Der Körper gleitet einfach gleichmäßig davon.`, insight: r`Das passt genau zur Physik: Ohne Feder gibt es keine Schwingung. In guten Programmen steht für diesen Fall eine eigene Zeile, und mit de l’Hospital weißt du, was hineingehört.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Tangente an \(x^2+1\) bei 2: Höhe 5, Steigung 4.`, 1, [r`4\cdot(x-2)+5`, r`4x-8+5`, r`4x-3`]),
    faded('Zwei Zeilen fehlen', r`Tangente an \(x^3\) bei 1: Höhe 1, Steigung 3.`, 2, [r`3\cdot(x-1)+1`, r`3x-3+1`, r`3x-2`]),
    faded('Drei Zeilen fehlen', r`Wo hat \(x^2-8x+3\) eine waagerechte Tangente? Die Ableitung ist \(2x-8\).`, 3, [r`2x-8=0`, r`2x=8`, r`x=\frac{8}{2}`, r`x=4`]),
  ],
  quiz: quiz(
    [r`Welche Steigung hat die Tangente an \(x^2\) bei 5?`, r`10`, r`2\cdot 5=10`, r`10`],
    [r`Tangente an \(x^2\) bei 1: \(y=2x+b\). Wie groß ist b?`, r`-1`, r`1-2\cdot 1=-1`, r`-1`],
    [r`Die Tangente hat die Steigung 4. Und die Normale?`, r`-\frac{1}{4}`, r`4\cdot\left(-\frac14\right)=-1`, r`-\frac{1}{4}`],
    [r`Welchen Grenzwert hat \(\frac{\sin(5x)}{x}\) für \(x\to 0\)?`, r`5`, '', r`5`],
    [r`Wann darfst du de l’Hospital benutzen?`, r`\text{bei 0/0 oder ∞/∞}`, '', r`? bei 0/0 oder ∞/∞ / bei jedem Bruch / nur bei Polynomen`],
  ),
  summary: [
    box(r`y=f'(a)\cdot(x-a)+f(a)\qquad m_n=-\frac{1}{f'(a)}`, r`\tfrac00\ \text{oder}\ \tfrac{\infty}{\infty}:\ \text{oben und unten getrennt ableiten}`),
    p(r`**Merksatz:** Höhe aus f, Richtung aus f′. Und bei Brüchen immer zuerst einsetzen.`),
  ],
});
