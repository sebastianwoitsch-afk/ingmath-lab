/** Themenkarte Rotationskörper, Bogenlänge, Mantelfläche. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { IT, itLaw as L, itSkill as S } from '../ids';

const r = String.raw;

export const SOLIDS_SHEET = sheet({
  id: 'it/solids',
  moduleId: IT,
  title: 'Drehkörper und Kurvenlänge',
  icon: '🏺',
  minutes: 13,
  skills: [S('rotation'), S('arc')],
  lead: r`Eine Kurve kreist um die x-Achse, und es entsteht eine Vase, ein Trichter oder ein Bolzen. Wie viel passt hinein? Und wie lang ist eigentlich ein Seil, das zwischen zwei Masten durchhängt? Beide Male zerlegst du in winzige Stücke, die du schon kennst: Kreisscheiben und kurze gerade Strecken.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Die Münzrolle',
        r`Stapelst du gleiche Münzen, entsteht ein Zylinder. Sein Volumen ist Kreisfläche mal Höhe. Jetzt nimm lauter **verschiedene** Münzen: unten große, nach oben immer kleinere. Der Stapel wird zum Kegel, mit kleinen Stufen am Rand. Sind die Münzen hauchdünn, siehst du die Stufen nicht mehr. Das Volumen ist immer noch: jede Münze für sich, Kreisfläche mal Dicke, und dann alles zusammenzählen.`,
        [
          ['eine Münze', 'eine dünne Scheibe'],
          ['ihr Radius', r`die Höhe der Kurve \(f(x)\)`],
          ['ihre Dicke', r`\(dx\)`],
          ['der ganze Stapel', r`\(\pi\int f(x)^2\,dx\)`],
        ],
        r`Der Stapel steht, unsere Drehkörper liegen auf der Seite, denn sie kreisen um die waagerechte x-Achse. Am Volumen ändert das nichts.`,
      ),
      p(r`**Das musst du schon können:** ein bestimmtes Integral ausrechnen, siehe [[it/definite|Integral mit Grenzen]], und die Kreisfläche \(\pi r^2\).`),
    ]),
    sec('volume', 'Volumen: Scheibe für Scheibe', [
      p(r`Die Kurve \(\sqrt{x}\) kreist zwischen 0 und 4 um die x-Achse. Es entsteht eine Schale. An der Stelle x ist die Scheibe \(\sqrt{x}\) hoch, ihre Fläche ist \(\pi\cdot(\sqrt{x})^2=\pi x\).`),
      steps('Volumen', [r`\pi\cdot\int_0^4(\sqrt{x})^2\,dx`, r`\pi\cdot\int_0^4x\,dx # die Wurzel fällt weg`, r`\pi\cdot\frac{4^2}{2}`, r`8\pi # # 25.13`]),
      show(r`V=\pi\cdot\int_a^b f(x)^2\,dx`, L('rotation')),
      warn(r`Erst quadrieren, dann integrieren. Und bei zwei Summanden an den Mischterm denken: \((x+2)^2=x^2+4x+4\).`),
      h('Probe am Kegel'),
      p(r`Die Gerade \(\frac{1}{2}x\) von 0 bis 6 ergibt einen Kegel mit Radius 3 und Höhe 6. Die Formel aus der Schule sagt \(\frac{1}{3}\pi\cdot 3^2\cdot 6=18\pi\).`),
      steps('Mit dem Integral', [r`\pi\cdot\int_0^6\frac{x^2}{4}\,dx`, r`\pi\cdot\frac{6^3}{12}`, r`18\pi`]),
      p(r`Woher das Drittel in der Kegelformel kommt, weißt du jetzt auch: Es ist das \(\frac{1}{3}\) aus der Stammfunktion von \(x^2\).`),
    ], S('rotation')),
    sec('arc', 'Länge: Pythagoras in kleinen Schritten', [
      p(r`Leg gedanklich einen Faden auf die Kurve. Ein winziges Stück davon ist fast gerade. Geht es 1 nach rechts, dann geht es \(f'(x)\) nach oben. Der Faden ist die lange Seite: \(\sqrt{1+f'(x)^2}\).`),
      show(r`L=\int_a^b\sqrt{1+f'(x)^2}\,dx`, L('arc')),
      steps(r`Gerade \(\frac{3}{4}x\) von 0 bis 8`, [r`\int_0^8\sqrt{1+(\frac{3}{4})^2}\,dx`, r`\int_0^8\frac{5}{4}\,dx`, r`10`]),
      p(r`Pythagoras direkt: 8 nach rechts, 6 nach oben, das gibt auch 10.`),
      h('Das durchhängende Seil'),
      p(r`Bei den meisten Kurven lässt sich die Wurzel nicht von Hand integrieren. Für ein flaches Seil mit der Breite w und dem Durchhang h gibt es aber eine einfache Näherung:`),
      show(r`L\approx w+\frac{8h^2}{3w}`, L('arc')),
      steps('100 m breit, 3 m Durchhang', [r`100+\frac{8\cdot 3^2}{3\cdot 100}`, r`100+0{,}24`, r`100{,}24`]),
      tip(r`Ganze 24 Zentimeter mehr Seil machen 3 Meter Durchhang. Umgekehrt heißt das: Dehnt sich ein Seil in der Sonne nur ein wenig, hängt es gleich deutlich tiefer.`),
    ], S('arc')),
    sec('surface', 'Mantelfläche: Ring für Ring', [
      p(r`Für die Außenfläche wickelst du schmale Bänder um den Körper. Jedes ist so lang wie der Umfang \(2\pi\cdot f(x)\) und so breit wie ein Stückchen Faden.`),
      show(r`M=2\pi\cdot\int_a^b f(x)\cdot\sqrt{1+f'(x)^2}\,dx`, L('surface')),
      steps(r`Trichter: \(\frac{3}{4}x\) von 0 bis 4`, [r`2\pi\cdot\int_0^4\frac{3}{4}x\cdot\frac{5}{4}\,dx`, r`2\pi\cdot\frac{15}{16}\cdot 8`, r`15\pi`]),
      table(['Gesucht', 'unter dem Integral', 'davor'], ['Fläche', r`\(f(x)\)`, 'nichts'], ['Volumen', r`\(f(x)^2\)`, r`\(\pi\)`], ['Länge', r`\(\sqrt{1+f'(x)^2}\)`, 'nichts'], ['Mantel', r`\(f(x)\cdot\sqrt{1+f'(x)^2}\)`, r`\(2\pi\)`]),
    ], S('arc')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`V=\pi\int_0^4\sqrt{x}\,dx`, r`\int_0^4\sqrt{x}\,dx=8`, r`Ohne Quadrat kommt \(\frac{16}{3}\) heraus. Die Kreisfläche braucht den Radius im Quadrat.`, r`\int_0^4(\sqrt{x})^2\,dx=8`),
      wrong(r`L=\int_0^8\sqrt{1+\frac{3}{4}}\,dx`, r`\int_0^8\sqrt{1+\frac{3}{4}}\,dx=10`, r`Die Steigung muss unter der Wurzel ins Quadrat, wie bei Pythagoras.`, r`\int_0^8\sqrt{1+(\frac{3}{4})^2}\,dx=10`),
      ul(r`\((x+2)^2\) als \(x^2+4\) schreiben. Der Mischterm \(4x\) fehlt.`, r`Das ganze Integral quadrieren statt der Funktion.`, r`Durchmesser statt Radius einsetzen. Dann ist das Volumen viermal zu groß.`),
    ]),
  ],
  everyday: [
    life({ icon: '🥂', title: 'Halb voll sieht nach mehr aus', situation: r`Ein Sektglas ist innen so geformt, dass sein Radius in der Höhe x genau \(\sqrt{x}\) Zentimeter ist. Es ist 9 cm hoch. Jemand schenkt bis zur halben Höhe ein und sagt: „Halb voll!“ Stimmt das?`, model: r`Volumen bis zur Höhe b: \(\pi\int_0^b x\,dx=\frac{\pi b^2}{2}\).`, calc: { 'Volles Glas': [r`\pi\cdot\frac{9^2}{2}`, r`\frac{81\pi}{2} # # 127.2`], 'Bis 4,5 cm': [r`\pi\cdot\frac{4{,}5^2}{2}`, r`10{,}125\pi # # 31.8`] }, result: r`Voll sind es **127 ml**, bis zur Hälfte nur **32 ml**. Das ist ein **Viertel**, nicht die Hälfte.`, insight: r`Wirklich halb voll ist es erst bei gut 6,3 cm Höhe. Gläser, die nach oben weiter werden, täuschen alle. Bei einem Martiniglas (Kegel) ist es bei halber Höhe sogar nur ein Achtel.` }),
    life({ icon: '🪣', title: 'Passen zehn Liter in den Eimer?', situation: r`Auf dem Eimer steht „10 Liter“. Du misst nach: unten 10 cm Radius, oben 15 cm, 20 cm hoch, die Wand ist gerade. Der Radius ist also \(10+\frac{x}{4}\). Stimmt die Angabe?`, model: r`Quadrieren: \((10+\frac{x}{4})^2=100+5x+\frac{x^2}{16}\). Dann von 0 bis 20 integrieren und mal π.`, calc: { 'Integral': [r`\int_0^{20}(100+5x+\frac{x^2}{16})\,dx`, r`2000+1000+\frac{500}{3}`, r`\frac{9500}{3} # # 3166.67`] }, numbers: [r`\pi\cdot\frac{9500}{3} # 9948`], result: r`Es sind rund 9950 cm³, also **9,95 Liter**. Die Angabe passt, wenn du ihn randvoll machst.`, insight: r`Mit dem mittleren Radius 12,5 cm gerechnet kämen 9,82 Liter heraus. Das ist etwas zu wenig, weil die größeren Kreise oben beim Quadrieren stärker zählen.` }),
    life({ icon: '👕', title: 'Wie viel Wäscheleine brauchst du?', situation: r`Zwischen zwei Bäumen sind es 10 Meter. Mit nasser Wäsche darf die Leine in der Mitte 30 cm durchhängen. Reichen 10,20 m Leine, wenn du für jeden Knoten noch 5 cm brauchst?`, model: r`Näherung für ein flaches Seil: \(w+\frac{8h^2}{3w}\) mit \(w=10\) und \(h=0{,}3\).`, calc: { 'Länge': [r`10+\frac{8\cdot 0{,}3^2}{3\cdot 10}`, r`10+0{,}024`, r`10{,}024`], 'Mit Knoten': [r`10{,}024+0{,}1`, r`10{,}124`] }, result: r`Du brauchst **10,12 m**. Die Leine reicht.`, insight: r`Der Durchhang kostet nur 2,4 cm Leine. Deshalb nützt es auch wenig, an der Leine zu zerren: Um den Durchhang zu halbieren, müsstest du sie nur 1,8 cm kürzen, aber doppelt so fest ziehen.` }),
  ],
  engineering: [
    life({ icon: '🔩', title: 'Gewicht eines Drehteils', situation: r`Auf der Drehbank entsteht ein Kegelstumpf aus Stahl, 4 cm lang, der Radius wächst von 1 cm auf 3 cm, also \(1+\frac{x}{2}\). Stahl wiegt 7,85 Gramm je Kubikzentimeter. Der Roboterarm darf höchstens 500 g heben.`, model: r`Quadrieren: \(1+x+\frac{x^2}{4}\). Von 0 bis 4 integrieren, mal π, mal Dichte.`, calc: { 'Integral': [r`\int_0^4(1+x+\frac{x^2}{4})\,dx`, r`4+8+\frac{16}{3}`, r`\frac{52}{3} # # 17.33`] }, numbers: [r`\pi\cdot\frac{52}{3} # 54.5`, r`7.85\cdot\pi\cdot\frac{52}{3} # 427`], result: r`54,5 cm³ Stahl wiegen **427 Gramm**. Der Roboter schafft das.`, insight: r`CAD-Programme rechnen das Gewicht genauso aus, nur mit Kurven aus vielen kleinen Stücken. Wer die Größenordnung selbst abschätzen kann, merkt sofort, wenn dort ein Maß in Millimetern statt Zentimetern steht.` }),
    life({ icon: '⚡', title: 'Kabel für eine Hochspannungsleitung', situation: r`Zwischen zwei Masten liegen 300 Meter. Das Leiterseil hängt im Sommer 9 Meter durch, im Winter nur 6. Um wie viel ändert sich seine Länge, und wie viel Seil muss je Feld bestellt werden?`, model: r`Zweimal die Näherung \(w+\frac{8h^2}{3w}\).`, calc: { 'Sommer': [r`300+\frac{8\cdot 9^2}{3\cdot 300}`, r`300{,}72`], 'Winter': [r`300+\frac{8\cdot 6^2}{3\cdot 300}`, r`300{,}32`], 'Unterschied': [r`300{,}72-300{,}32`, r`0{,}4`] }, result: r`Bestellt werden **300,72 m** je Feld. Zwischen Sommer und Winter ändert sich die Länge nur um **40 cm**.`, insight: r`40 cm Unterschied machen 3 Meter beim Durchhang aus. Deshalb berechnet man die Masthöhe für den heißesten Tag, sonst kommen die Seile Bäumen und Lastwagen zu nah.` }),
    life({ icon: '🛠️', title: 'Blech für einen Trichter', situation: r`Ein Trichter für eine Abfüllanlage folgt der Geraden \(\frac{3}{4}x\) von 0 bis 40 cm. Der Radius am Rand ist also 30 cm. Wie viel Blech braucht der Mantel, wenn 5 % Verschnitt dazukommen?`, model: r`Die Wurzel ist überall \(\frac{5}{4}\). Mantel: \(2\pi\int_0^{40}\frac{3}{4}x\cdot\frac{5}{4}\,dx\).`, calc: { 'Mantel': [r`2\pi\cdot\frac{15}{16}\cdot\frac{40^2}{2}`, r`1500\pi # # 4712`] }, numbers: [r`1.05\cdot 1500\pi # 4948`], result: r`Der Mantel hat **4712 cm²**, mit Verschnitt rund **4950 cm²**, also ein halber Quadratmeter.`, insight: r`Kürzer geht es mit \(\pi\cdot r\cdot s\): Radius 30 mal Schräge 50 ergibt auch 1500. Das Integral brauchst du erst, wenn der Trichter eine geschwungene Wand hat.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`\(f(x)=2x\) kreist von 0 bis 3 um die x-Achse.`, 1, [r`\pi\cdot\int_0^34x^2\,dx`, r`\pi\cdot\frac{4\cdot 3^3}{3}`, r`36\pi`]),
    faded('Zwei Zeilen fehlen', r`\(f(x)=x+1\) kreist von 0 bis 2 um die x-Achse.`, 2, [r`\pi\cdot\int_0^2(x+1)^2\,dx`, r`\pi\cdot\int_0^2(x^2+2x+1)\,dx`, r`\pi\cdot(\frac{8}{3}+4+2)`, r`\frac{26\pi}{3}`]),
    faded('Drei Zeilen fehlen', r`Wie lang ist die Gerade \(\frac{5}{12}x\) von 0 bis 24?`, 3, [r`\int_0^{24}\sqrt{1+(\frac{5}{12})^2}\,dx`, r`\int_0^{24}\sqrt{\frac{169}{144}}\,dx`, r`\frac{13}{12}\cdot 24`, r`26`]),
  ],
  quiz: quiz(
    [r`\(\sqrt{x}\) kreist von 0 bis 2 um die x-Achse. Das Volumen ist \(k\pi\). Wie groß ist k?`, r`2`, r`\int_0^2x\,dx=2`, r`2`],
    [r`Was steht beim Volumen unter dem Integral?`, r`f(x)^2`, '', r`? f(x)² / f(x) / 2·f(x)`],
    [r`Eine Kurve hat überall die Steigung 0. Wie lang ist sie von 1 bis 6?`, r`5`, r`\int_1^61\,dx=5`, r`5`],
    [r`Alle Radien eines Körpers werden verdoppelt. Wie viel mal so groß ist das Volumen?`, r`4`, r`2^2=4`, r`4`],
    [r`Ein Seil über 40 m hängt 3 m durch. Wie viele Meter ist es länger als 40 m? Dezimalzahl.`, r`0{,}6`, r`\frac{8\cdot 3^2}{3\cdot 40}=0{,}6`, r`0.6`],
  ),
  summary: [
    box(r`V=\pi\int_a^b f(x)^2\,dx`, r`L=\int_a^b\sqrt{1+f'(x)^2}\,dx`, r`M=2\pi\int_a^b f(x)\sqrt{1+f'(x)^2}\,dx`),
    ol('Volumen: Kreisscheiben, also Quadrat und π.', 'Länge: Pythagoras, also 1 plus Steigung im Quadrat.', 'Seil: Breite plus 8 mal Durchhang im Quadrat durch 3 mal Breite.'),
  ],
});
