/** Themenkarte: Erzwungene Schwingung, Resonanz, Systeme. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { CX, cxLaw as L, cxSkill as S } from '../ids';

const r = String.raw;

export const DRIVE_SHEET = sheet({
  id: 'cx/drive',
  moduleId: CX,
  title: 'Anschubsen: Resonanz und Systeme',
  icon: '🌉',
  minutes: 16,
  skills: [S('forced'), S('system')],
  lead: r`Bis jetzt war jede Schwingung sich selbst überlassen. Jetzt schubst jemand von außen, immer wieder, in seinem Takt. Meistens passiert wenig. Trifft er aber genau den richtigen Takt, schaukelt es sich auf, bis etwas bricht. Danach verbinden wir zwei Dinge miteinander und sehen, wie sie sich gegenseitig beeinflussen.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Ein Kind auf der Schaukel anschubsen',
        r`Du stehst hinter der Schaukel. Schubst du **irgendwann**, bremst du das Kind so oft, wie du es beschleunigst, und es wird nicht höher. Schubst du aber jedes Mal **genau dann**, wenn es umkehrt, genügt ein Finger. Jeder Schubs kommt oben drauf, und nach einer Minute quietscht das Kind vor Vergnügen. Du bist nicht stärker geworden, du hast nur den **Takt der Schaukel** getroffen. Das heißt Resonanz. Was auf dem Spielplatz Spaß macht, reißt Brücken ein und schüttelt Maschinen kaputt.`,
        [
          ['Takt der Schaukel', r`Eigentempo \(\omega_0\)`],
          ['Takt deiner Schubser', r`Tempo des Antriebs \(\omega\)`],
          ['du triffst den Takt', r`Resonanz, \(\omega=\omega_0\)`],
          ['Luft und quietschende Kette', 'Dämpfung'],
        ],
        r`Auf der echten Schaukel ist irgendwann Schluss, weil die Luft bremst. In der Rechnung ohne Dämpfung wächst der Ausschlag für immer.`,
      ),
      p(r`**Das musst du schon können:** den Störansatz, siehe [[dg/disturbed|Mit Antrieb von außen]], freie Schwingungen, siehe [[cx/swing|Schwingen und Abklingen]], und für den zweiten Teil Determinanten kleiner Matrizen.`),
    ]),
    sec('forced', 'Antrieb von außen', [
      p(r`Wie immer besteht die Lösung aus zwei Teilen: \(y=y_h+y_p\). Der erste ist die freie Schwingung. Der zweite schwingt **im Takt des Antriebs**. Beispiel \(y''+4y=3\cos x\):`),
      p(r`Freier Teil: \(\lambda=\pm 2i\), also \(C_1\cos(2x)+C_2\sin(2x)\). Antrieb: Der Ansatz sieht aus wie die rechte Seite, also \(y_p=A\cos x\). Zweimal ableiten dreht nur das Vorzeichen: \(y_p''=-A\cos x\). Einsetzen und die Zahlen vor \(\cos x\) vergleichen:`),
      steps('A bestimmen', [r`-A+4A=3`, r`3A=3`, r`A=1`]),
      p(r`Zusammen: \(y=C_1\cos(2x)+C_2\sin(2x)+\cos x\).`),
      show(r`y''+\omega_0^2\,y=s\cos(\omega t)\;\Rightarrow\;y_p=\frac{s}{\omega_0^2-\omega^2}\cos(\omega t)`, L('forced')),
      p(r`Schau auf den Nenner: Je näher der Antrieb am Eigentempo ist, desto kleiner wird er und desto größer der Ausschlag.`),
      table([r`Antrieb \(\omega\) bei \(\omega_0=2\), \(s=3\)`, 'Ausschlag'], ['0', '0,75'], ['1', '1'], ['1,9', 'rund 7,7'], ['2', 'wächst immer weiter'], ['4', '0,25, entgegen dem Antrieb']),
      h('Genau im Takt'),
      p(r`Bei \(y''+4y=3\cos(2x)\) hilft der alte Ansatz nicht, denn er steckt schon in der freien Lösung. Es kommt ein **x davor**: \(y_p=A\cdot x\cdot\sin(2x)\). Zweimal mit der Produktregel abgeleitet bleibt nach dem Einsetzen nur \(4A=3\), also \(A=\frac{3}{4}\).`),
      tip(r`Kommt auch \(y'\) vor, brauchst du immer beide: \(A\cos(\omega x)+B\sin(\omega x)\). Mit Dämpfung gibt es außerdem kein unendliches Wachsen, aber trotzdem einen gefährlichen Gipfel.`),
    ], S('forced')),
    sec('system', 'Zwei Dinge, die sich beeinflussen', [
      p(r`Zwei gleiche Wassertanks sind unten mit einem Rohr verbunden. Im ersten stehen \(x\) cm, im zweiten \(y\) cm. Je größer der Unterschied, desto schneller fließt es: \(x'=-0{,}1(x-y)\) und \(y'=0{,}1(x-y)\). Keine der Gleichungen lässt sich allein lösen, denn in jeder kommen beide vor.`),
      p(r`**Der Trick:** Schau nicht auf die Tanks, sondern auf **Summe** und **Unterschied**. Zähl die Gleichungen zusammen: \((x+y)'=0\), das Wasser wird nicht weniger. Zieh sie ab: \((x-y)'=-0{,}2(x-y)\), der Unterschied klingt ab. Das sind zwei einzelne Gleichungen, die du längst kannst. Stehen am Anfang 80 cm und 20 cm in den Tanks, treffen sie sich bei 50 cm.`),
      p(r`Genau das leisten die **Eigenwerte** für jedes System. Schreib die Vorzahlen in eine Matrix, hier \(-0{,}1\) und \(0{,}1\) in der ersten Zeile, \(0{,}1\) und \(-0{,}1\) in der zweiten:`),
      steps('Eigenwerte der Tanks', [r`(-0{,}1-\lambda)^2-0{,}1^2=0 # Determinante gleich 0`, r`\lambda^2+0{,}2\lambda=0`, r`\lambda=0\lor\lambda=-0{,}2`]),
      show(r`\vec{x}=C_1e^{\lambda_1t}\,\vec{v}_1+C_2e^{\lambda_2t}\,\vec{v}_2`, L('system')),
      table(['Eigenwerte', 'Was passiert'], ['alle negativ', 'alles klingt ab: stabil'], ['einer positiv', 'es läuft davon'], ['einer 0', 'etwas bleibt für immer gleich, hier die Wassermenge'], [r`\(a\pm bi\)`, 'es schwingt, und a sagt, ob es dabei schwächer wird']),
      tip(r`Schnelle Probe: Die Summe der Eigenwerte ist die Summe der Diagonale, das Produkt ist die Determinante.`),
    ], S('system')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\frac{s}{\omega_0^2+\omega^2}`, r`-\frac{3}{5}+4\cdot\frac{3}{5}=3`, r`Mit einem Plus im Nenner käme A = 3/5 heraus. Eingesetzt gibt das 9/5 statt 3. Zweimal ableiten bringt ein Minus.`, r`-1+4\cdot 1=3`, undefined, r`\frac{s}{\omega_0^2-\omega^2}`),
      warn(r`Beim zweiten Ableiten kommt die innere Zahl **zweimal** nach vorn: Aus \(\cos(3x)\) wird \(-9\cos(3x)\), nicht \(-3\cos(3x)\).`),
      ul(r`Bei Resonanz das x im Ansatz vergessen. Dann steht links 0 und die Gleichung geht nicht auf.`, 'Bei den Tanks nur eine Gleichung ansehen. Der Unterschied schrumpft doppelt so schnell.'),
    ]),
  ],
  everyday: [
    life({ icon: '🧺', title: 'Die wandernde Waschmaschine', situation: r`Deine Waschmaschine steht auf Gummifüßen. Mit Wäsche wiegt sie 80 kg, die Füße wirken zusammen wie eine Feder mit 320 000 N/m. Beim Anlaufen der Schleuder rumpelt sie kurz fürchterlich, danach läuft sie ruhig. Bei welcher Drehzahl passiert das?`, model: r`Eigentempo \(\omega_0=\sqrt{\frac{c}{m}}\). Umrechnen in Umdrehungen je Minute: mal 60, durch \(2\pi\).`, calc: { 'Eigentempo in 1/s': [r`\sqrt{\frac{320000}{80}}`, r`\sqrt{4000} # # 63.25`], 'Umdrehungen je Minute': [r`\frac{60\cdot\sqrt{4000}}{2\pi} # # 604`] }, result: r`Bei rund **600** Umdrehungen in der Minute.`, insight: r`Beim Schleudern mit 1400 ist sie weit darüber und deshalb ruhig. Gefährlich ist nur das Durchfahren. Darum beschleunigt eine gute Maschine an dieser Stelle zügig und bricht ab, wenn die Wäsche schlecht verteilt ist.` }),
    life({ icon: '🍷', title: 'Ein Glas zersingen', situation: r`Reibst du mit nassem Finger über ein Weinglas, singt es. Ein Tontechniker spielt ihm genau diesen Ton laut vor. Ohne Dämpfung wächst der Ausschlag nach \(y_p=\frac{s}{2\omega_0}\cdot t\cdot\sin(\omega_0t)\). Mit \(\omega_0=5000\) und \(s=100\) (in mm je Quadratsekunde): Wann sind die 0,5 mm erreicht, bei denen das Glas springt?`, model: r`Der Ausschlag nach t Sekunden ist \(\frac{100}{2\cdot 5000}\cdot t\).`, calc: [r`\frac{100}{2\cdot 5000}\cdot t=0{,}5`, r`0{,}01t=0{,}5`, r`t=50`], result: r`Nach **50 Sekunden**, wenn der Ton genau stimmt.`, insight: r`Liegt der Ton nur ein klein wenig daneben, passiert gar nichts, egal wie laut es ist. Darum klopfen Künstler das Glas zuerst an und hören hin.` }),
    life({ icon: '🏠', title: 'Zwei Zimmer mit offener Tür', situation: r`Im Wohnzimmer sind es 24 °C, im Schlafzimmer 16 °C. Du machst die Tür dazwischen auf. Beide Räume sind gleich groß, und nach außen geht nichts verloren. Der Unterschied halbiert sich in 20 Minuten. Wie warm ist es nach einer Stunde in beiden Zimmern?`, model: r`Zerlegen: Die Mitte bleibt bei 20 °C. Der Unterschied von 8 Grad halbiert sich dreimal.`, calc: { 'Unterschied': [r`8\cdot(\frac{1}{2})^3`, r`1`], 'Wohnzimmer': [r`20+\frac{1}{2}`, r`20{,}5`], 'Schlafzimmer': [r`20-\frac{1}{2}`, r`19{,}5`] }, result: r`**20,5 °C** und **19,5 °C**.`, insight: r`Mitte und Unterschied sind die beiden Eigenvektoren, auch wenn das hier niemand so nennt. Wer so zerlegt, braucht gar keine Matrix.` }),
  ],
  engineering: [
    life({ icon: '🌉', title: 'Soldaten auf der Brücke', situation: r`Für Marschkolonnen gilt: auf Brücken ohne Tritt gehen. Eine Fußgängerbrücke wiegt 40 000 kg, ihre Federhärte ist 5 800 000 N/m. Menschen setzen etwa zwei Schritte je Sekunde, also \(\omega=2\pi\cdot 2\). Ist der Rat hier berechtigt?`, model: r`Eigentempo der Brücke mit dem Schritttempo vergleichen.`, calc: { 'Brücke': [r`\sqrt{\frac{5800000}{40000}}`, r`\sqrt{145} # # 12.04`], 'Schritte': [r`2\pi\cdot 2 # # 12.57`] }, result: r`12,0 gegen 12,6: Das liegt **gefährlich nah** beieinander.`, insight: r`Im Jahr 2000 wurde in London eine neue Fußgängerbrücke nach zwei Tagen gesperrt, weil sie schwankte. Die Leute passten ihre Schritte unbewusst an und machten es damit schlimmer. Geholfen haben Dämpfer unter dem Deck.` }),
    life({ icon: '⚙️', title: 'Den Motor weicher lagern', situation: r`Ein Motor mit 50 kg läuft mit \(\omega=150\) und steht auf Füßen mit 1 125 000 N/m. Das ganze Gebäude brummt. Der Lieferant bietet weichere Füße mit 28 125 N/m an. Kann „weicher“ wirklich besser sein?`, model: r`Eigentempo vorher und nachher ausrechnen und mit 150 vergleichen.`, calc: { 'vorher': [r`\sqrt{\frac{1125000}{50}}`, r`150`], 'nachher': [r`\sqrt{\frac{28125}{50}} # # 23.7`] }, result: r`Vorher traf der Motor **genau** das Eigentempo. Nachher liegt es bei 24, weit darunter.`, insight: r`Läuft der Antrieb viel schneller als das Eigentempo, kommt die Masse gar nicht hinterher und bleibt fast stehen. Darum lagert man laute Maschinen weich. Beim Hochlaufen muss man allerdings einmal kurz durch die Resonanz.` }),
    life({ icon: '🛢️', title: 'Zwei Kessel mit Leitung', situation: r`Zwei Kessel tauschen Wärme aus, und beide verlieren etwas an die Halle: \(x'=-3x+y\) und \(y'=x-3y\), gemessen als Grad über Hallentemperatur, t in Stunden. Kühlt die Anlage sicher aus? Und was dauert am längsten?`, model: r`Diagonale −3 und −3, daneben 1 und 1. Die Eigenwerte lösen \((-3-\lambda)^2-1=0\).`, calc: [r`(-3-\lambda)^2-1=0`, r`\lambda^2+6\lambda+8=0`, r`\lambda=-2\lor\lambda=-4`], result: r`Beide Eigenwerte sind negativ: Die Anlage ist **stabil**. Am längsten dauert der Teil mit −2.`, insight: r`Der Unterschied zwischen den Kesseln verschwindet mit −4 schnell. Übrig bleibt, dass beide gleich warm sind und gemeinsam mit −2 auskühlen. Für die Wartezeit zählt immer der Eigenwert, der am nächsten an 0 liegt.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`\(y''+9y=16\cos x\) mit dem Ansatz \(A\cos x\). Wie groß ist A?`, 1, [r`-A+9A=16`, r`8A=16`, r`A=2`]),
    faded('Zwei Zeilen fehlen', r`\(y''+y=-24\sin(3x)\) mit dem Ansatz \(A\sin(3x)\). Wie groß ist A?`, 2, [r`-9A+A=-24`, r`-8A=-24`, r`A=3`]),
    faded('Drei Zeilen fehlen', r`Welche Eigenwerte hat \(x'=2x+3y\), \(y'=3x+2y\)?`, 3, [r`(2-\lambda)^2-9=0`, r`\lambda^2-4\lambda-5=0`, r`(\lambda-5)(\lambda+1)=0`, r`\lambda=5\lor\lambda=-1`]),
  ],
  quiz: quiz(
    [r`Bei welchem Antriebstempo hat \(y''+36y=\cos(\omega x)\) Resonanz?`, r`6`, r`\sqrt{36}=6`, r`6`],
    [r`\(y''+5y=8\cos x\), Ansatz \(A\cos x\). Wie groß ist A?`, r`2`, r`-2+5\cdot 2=8`, r`2`],
    [r`Der Antrieb trifft den Eigentakt. Was kommt in den Ansatz?`, r`x`, '', r`? ein x davor / eine 2 davor / nichts Besonderes`],
    [r`Eigenwerte −1 und −7. Was passiert auf Dauer?`, r`\text{es klingt ab}`, '', r`? es klingt ab / es wächst / es schwingt`],
    [r`Zwei Tanks mit 30 cm und 70 cm gleichen sich aus. Bei wie viel cm treffen sie sich?`, r`50`, r`\frac{30+70}{2}=50`, r`50`],
  ),
  summary: [
    box(r`y=y_h+y_p`, r`A=\frac{s}{\omega_0^2-\omega^2}`, r`\omega=\omega_0:\;\text{ein x davor}`, r`\det(A-\lambda E)=0`),
    ol('Freie Lösung bestimmen und das Eigentempo ablesen.', 'Antrieb mit dem Eigentempo vergleichen: gleich heißt x davor.', 'Ansatz zweimal ableiten, einsetzen, Zahlen vergleichen.', 'System: Eigenwerte bestimmen. Realteile sagen, ob es ruhig wird.'),
  ],
});
