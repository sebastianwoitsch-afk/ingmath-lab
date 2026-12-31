/** Themenkarte: Differenzialgleichungen mit Laplace, Übertragungsfunktion, Regelkreis. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { NU, nuLaw as L, nuSkill as S } from '../../numerics/ids';

const r = String.raw;

export const SYSTEMS_SHEET = sheet({
  id: 'nu/systems',
  moduleId: NU,
  title: 'Vom Eingang zum Ausgang',
  icon: '🎛️',
  minutes: 15,
  skills: [S('laplace-ode'), S('transfer')],
  lead: r`Du drehst am Thermostat, und irgendwann wird es warm. Du trittst aufs Gas, und das Auto wird schneller, aber nicht sofort. Fast jede Maschine lässt sich so beschreiben: **Was kommt heraus, wenn ich etwas hineingebe?** In der s-Welt wird daraus ein einziger Bruch.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Der träge Kellner',
        r`Im Gasthaus sitzt ein gutmütiger, etwas träger Kellner. Rufst du „zehn Semmeln!“, bringt er sie nicht auf einmal. Zuerst kommt ein großer Schwung, dann immer weniger, bis zehn auf dem Tisch liegen. Bei einem anderen Tisch ist er genauso träge, egal ob dort zwei oder fünfzig bestellt werden: Nach fünf Minuten sind immer rund zwei Drittel da. Du musst also gar nicht jede Bestellung einzeln beobachten. Zwei Zahlen beschreiben den Kellner vollständig: **wie viel** er am Ende bringt und **wie lange** er dafür braucht. Genau diese zwei Zahlen stehen in der Übertragungsfunktion.`,
        [
          ['Bestellung', 'Eingang'],
          ['Semmeln auf dem Tisch', 'Ausgang'],
          ['wie viel er bringt', r`Verstärkung \(K\)`],
          ['wie träge er ist', r`Zeitkonstante \(T\)`],
        ],
        r`Ein echter Kellner wird bei hundert Semmeln müde. Die Rechnung hier gilt nur, solange doppelter Eingang auch doppelten Ausgang bringt.`,
      ),
      p(r`**Das musst du schon können:** die Tafel aus [[nu/laplace|Rechnen in der s-Welt]] und was \(y'\) bedeutet, siehe [[dg/idea|Differenzialgleichungen lesen]].`),
    ]),
    sec('ode', 'Eine Differenzialgleichung ohne Integral', [
      p(r`Der ganze Trick steckt in einer Zeile: Aus dem Strich an y wird ein **Mal s**, und der Anfangswert wird abgezogen.`),
      show(r`y'\to sY-y(0),\quad y''\to s^2Y-s\,y(0)-y'(0)`, L('laplace-derivative')),
      p(r`Wir lösen \(y'+2y=4\) mit \(y(0)=0\). Übersetzt heißt das \(sY-0+2Y=\frac{4}{s}\). Y ausklammern und teilen, schon steht Y da. Der Rest ist Zurückübersetzen.`),
      steps(r`Von Y zurück zu y`, [r`\mathcal{L}^{-1}\left\{\frac{4}{s(s+2)}\right\} # Y = 4/s geteilt durch (s + 2)`, r`\mathcal{L}^{-1}\left\{\frac{2}{s}-\frac{2}{s+2}\right\} # Partialbrüche durch Zuhalten`, r`2-2e^{-2t} # Tafel rückwärts`], { t: 'R+' }),
      tip(r`Mach die Probe: Bei t = 0 kommt 0 heraus, wie verlangt. Nach langer Zeit bleibt 2, und \(2\cdot 2=4\) stimmt auch.`),
      warn(r`Startet y nicht bei 0, sondern zum Beispiel bei 5, steht links \(sY-5\). Auf die andere Seite gebracht bekommt die 5 ein **Plus**.`),
    ], S('laplace-ode')),
    sec('transfer', 'Ausgang durch Eingang', [
      p(r`Setz jetzt alle Anfangswerte auf 0 und lass den Eingang offen, nenn ihn U. Aus \(T\cdot y'+y=K\cdot u\) wird \((Ts+1)\cdot Y=K\cdot U\). Teilst du Y durch U, bleibt ein Bruch übrig, der **nur noch vom Gerät abhängt**.`),
      show(r`G(s)=\frac{\text{Ausgang}}{\text{Eingang}}=\frac{K}{1+Ts}`, L('transfer')),
      table(['nach', 'so viel ist geschafft'], [r`\(T\)`, '63 %'], [r`\(2T\)`, '86 %'], [r`\(3T\)`, '95 %'], [r`\(5T\)`, '99 %']),
      p(r`Der **Pol** ist die Zahl, die den Nenner zu 0 macht. Hier ist das \(-\frac{1}{T}\). Er verrät dir auf einen Blick, wie die Sache ausgeht.`),
      table(['Pole', 'nach einem Stoß'], ['negativ, ohne i', 'klingt ruhig ab'], ['negativ, mit i', 'schwingt und klingt ab'], ['nur i', 'schwingt ewig'], ['positiv', 'schaukelt sich auf']),
    ], S('transfer')),
    sec('blocks', 'Kästchen zusammensetzen', [
      p(r`Speist ein Gerät das nächste, werden die Brüche **malgenommen**. Wird der Ausgang gemessen und vom Sollwert abgezogen, ist das ein **Regelkreis**. Dann steht unten \(1+G\).`),
      show(r`G_w=\frac{G}{1+G}`, L('blocks')),
      p(r`Ein Beispiel: Heizung mit Regler, \(K=9\) und \(T=100\) Minuten. Im Regelkreis werden beide Zahlen durch \(1+9=10\) geteilt.`),
      steps('Verstärkung im Regelkreis', [r`\frac{9}{1+9}`, r`0{,}9 # 90 % vom Sollwert`]),
      steps('Zeitkonstante im Regelkreis', [r`\frac{100}{1+9}`, r`10 # zehnmal so schnell`]),
      h('Der Haken'),
      p(r`Es fehlen 10 % zum Sollwert. Mit größerem K wird die Lücke kleiner, aber irgendwann fängt der Kreis zu schwingen an. Deshalb haben echte Regler noch einen zweiten Teil, der die Abweichung über die Zeit aufsummiert.`),
    ], S('transfer')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`G=G_1+G_2`, r`3\cdot 4=3+4`, r`Links steht 12, rechts 7. Der zweite Verstärker bekommt schon das Dreifache und macht daraus noch einmal das Vierfache.`, r`3\cdot 4=12`, undefined, r`G=G_1\cdot G_2`),
      ul('Beim Übersetzen von y′ den Anfangswert vergessen.', r`Den Pol von \(1+2s\) mit Plus angeben. Er liegt bei \(-\frac{1}{2}\).`, r`Beim Regelkreis unten \(1-G\) schreiben.`),
    ]),
  ],
  everyday: [
    life({ icon: '🌡️', title: 'Das Fieberthermometer', situation: r`Ein altes Thermometer liegt bei 20 °C auf dem Tisch. Du steckst es dir unter den Arm, dort sind es 38 °C. Seine Zeitkonstante beträgt 40 Sekunden. Was zeigt es nach 2 Minuten?`, model: r`120 Sekunden sind drei Zeitkonstanten. Es fehlt noch \(e^{-3}\) vom Sprung.`, calc: { 'Sprung': [r`38-20`, r`18`], 'fehlt noch in Grad': [r`18\cdot e^{-\frac{120}{40}}`, r`18\cdot e^{-3} # # 0.896`] }, result: r`Rund **37,1 °C**, also 0,9 Grad zu wenig.`, insight: r`Darum steht in der Anleitung „fünf Minuten warten“. Digitale Thermometer schauen sich nur den Anfang der Kurve an und rechnen den Endwert aus. Sie kennen ihr T.` }),
    life({ icon: '🔊', title: 'Handy, Verstärker, Box', situation: r`Dein Handy gibt 0,3 V aus. Ein Vorverstärker macht daraus das 4-Fache, die Endstufe noch einmal das 20-Fache. Welche Spannung kommt an der Box an?`, model: r`Bausteine hintereinander: Verstärkungen malnehmen, dann mal Eingang.`, calc: { 'zusammen': [r`4\cdot 20`, r`80`], 'an der Box in V': [r`80\cdot 0{,}3`, r`24`] }, result: r`**24 V**.`, insight: r`Mit 4 + 20 = 24 wären es nur 7,2 V. Übrigens verstärkt die Kette auch das Rauschen aus dem Handy um das 80-Fache. Deshalb dreht man die Lautstärke lieber am Anfang der Kette auf.` }),
    life({ icon: '🚗', title: 'Der Tempomat am Berg', situation: r`Dein Tempomat ist ein einfacher Regler mit K = 24. Du stellst 130 km/h ein. Wie schnell fährst du wirklich?`, model: r`Im Regelkreis bleibt der Anteil \(\frac{1}{1+K}\) als Abweichung stehen.`, calc: { 'fehlt in km/h': [r`\frac{130}{1+24}`, r`5{,}2`], 'Tempo in km/h': [r`130\cdot\frac{24}{25}`, r`124{,}8`] }, result: r`Rund **125 km/h**.`, insight: r`Ein echter Tempomat hält 130, weil er zusätzlich aufsummiert, wie lange er schon zu langsam ist. Diese Summe gibt so lange mehr Gas, bis nichts mehr fehlt.` }),
  ],
  engineering: [
    life({ icon: '⚡', title: 'Brummen wegfiltern', situation: r`In deinem Messsignal steckt ein Störton mit \(\omega=314\) (das sind die 50 Hz aus der Steckdose). Du baust ein RC-Glied mit 10 kΩ und 1 µF ein. Wie viel vom Störton kommt noch durch?`, model: r`T ist 10 ms, also 0,01 s. Der Betrag ist \(\frac{1}{\sqrt{1+(\omega T)^2}}\).`, calc: { 'ωT': [r`314\cdot 0{,}01`, r`3{,}14`], 'Anteil': [r`\frac{1}{\sqrt{1+3{,}14^2}} # # 0.3035`] }, result: r`Noch **30 %**.`, insight: r`Reicht das nicht, nimmst du ein zweites RC-Glied dahinter. Grob gerechnet bleiben dann 30 % von 30 %, also 9 %. Der Preis: Dein Signal wird noch einmal träger.` }),
    life({ icon: '🏭', title: 'Der Ofen und sein Regler', situation: r`Ein Industrieofen braucht ohne Regler T = 120 Minuten. Du willst höchstens 4 % Abweichung vom Sollwert. Welches K stellst du ein, und wie schnell ist der Ofen dann?`, model: r`\(\frac{1}{1+K}=0{,}04\). Also ist \(1+K=25\).`, calc: { 'K': [r`\frac{1}{0{,}04}-1`, r`24`], 'neue Zeit in Minuten': [r`\frac{120}{25}`, r`4{,}8`] }, result: r`**K = 24**, und die Zeitkonstante sinkt auf rund 5 Minuten.`, insight: r`Auf dem Papier. In Wirklichkeit kann die Heizung nicht 24-mal so viel leisten. Sie läuft am Anfang einfach mit voller Kraft, und so lange stimmt die Formel nicht.` }),
    life({ icon: '🛞', title: 'Federbein auf dem Prüfstand', situation: r`Der Nenner der Übertragungsfunktion eines Federbeins ist \(s^2+4s+40\). Schwingt es nach einem Schlagloch nach, und wie schnell beruhigt es sich?`, model: r`Pole mit quadratischer Ergänzung: \((s+2)^2+36\), also \(s=-2\pm 6i\).`, calc: { 'ω²': [r`40-2^2`, r`36`], 'nach 1 s noch da': [r`e^{-2\cdot 1} # # 0.1353`] }, result: r`Es schwingt mit \(\omega=6\), und nach einer Sekunde sind noch **14 %** übrig.`, insight: r`Mit einem härteren Dämpfer wird die Zahl vor s größer. Bei \(2\cdot\sqrt{40}\), rund 12,6, hört das Schwingen ganz auf. Das wäre der aperiodische Grenzfall.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`\(y'+5y=10\) mit \(y(0)=0\) führt auf \(Y=\frac{10}{s(s+5)}\). Wie heißt y?`, 1, [r`\mathcal{L}^{-1}\left\{\frac{2}{s}-\frac{2}{s+5}\right\}`, r`2-2e^{-5t}`], { t: 'R+' }),
    faded('Zwei Zeilen fehlen', r`\(y'+3y=6\) mit \(y(0)=5\) führt auf \(Y=\frac{5s+6}{s(s+3)}\). Wie heißt y?`, 2, [r`\mathcal{L}^{-1}\left\{\frac{5s+6}{s(s+3)}\right\}`, r`\mathcal{L}^{-1}\left\{\frac{2}{s}+\frac{3}{s+3}\right\}`, r`2+3e^{-3t}`], { t: 'R+' }),
    faded('Zwei Zeilen fehlen', r`Eine Strecke mit \(K=19\) und \(T=60\) s kommt in einen Regelkreis. Wie groß ist die neue Zeitkonstante?`, 2, [r`\frac{60}{1+19}`, r`\frac{60}{20}`, r`3`]),
  ],
  quiz: quiz(
    [r`\(y(0)=6\). Welche Zahl wird beim Übersetzen von \(y'\) abgezogen?`, r`6`, '', r`6`],
    [r`\(G=\frac{8}{1+5s}\). Wie groß ist die Zeitkonstante?`, r`5`, '', r`5`],
    [r`\(G=\frac{8}{1+5s}\), der Eingang ist dauerhaft 3. Wo landet der Ausgang?`, r`24`, r`8\cdot 3=24`, r`24`],
    [r`Zwei Bausteine mit den Verstärkungen 6 und 7 hintereinander. Wie groß ist die gesamte Verstärkung?`, r`42`, r`6\cdot 7=42`, r`42`],
    [r`Die Pole liegen bei \(-1\pm 5i\). Was passiert nach einem Stoß?`, r`\text{schwingt und klingt ab}`, '', r`? schwingt und klingt ab / klingt ohne Schwingen ab / schaukelt sich auf`],
  ),
  summary: [
    box(r`y'\to sY-y(0)`, r`G(s)=\frac{K}{1+Ts}`, r`G_w=\frac{G}{1+G}`),
    ol('Übersetzen, Y ausrechnen, zerlegen, zurückübersetzen.', 'K sagt, wohin es geht, T sagt, wie lange es dauert.', 'Alle Pole links von 0: Es beruhigt sich.', 'Kette: malnehmen. Regelkreis: durch 1 plus G.'),
  ],
});
