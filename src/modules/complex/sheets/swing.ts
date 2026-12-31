/** Themenkarte: Differenzialgleichung 2. Ordnung, freie und gedämpfte Schwingung. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { CX, cxLaw as L, cxSkill as S } from '../ids';

const r = String.raw;

export const SWING_SHEET = sheet({
  id: 'cx/swing',
  moduleId: CX,
  title: 'Schwingen und Abklingen',
  icon: '🪀',
  minutes: 16,
  skills: [S('second-order'), S('vibration')],
  lead: r`Zupf eine Gitarrensaite, drück das Auto an der Ecke herunter, stoß eine Schwingtür an. Alles kommt nach einer Weile zur Ruhe, aber auf verschiedene Art. Dahinter steckt immer dieselbe Gleichung mit zwei Strichen. Und du kannst an einer **quadratischen Gleichung** ablesen, ob es schwingt oder kriecht.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Der drehende Zeiger und sein Schatten',
        r`Steck einen Stift an den Rand eines Plattenspielers und leuchte mit einer Lampe von der Seite. Die Platte dreht sich gleichmäßig, aber der **Schatten** des Stifts an der Wand läuft hin und her: in der Mitte schnell, an den Enden langsam. Genau so schwingt eine Feder. Jetzt stell dir vor, der Stift rutscht beim Drehen langsam zur Mitte. Der Schatten schwingt weiter im selben Takt, aber immer schwächer. Das ist eine **gedämpfte Schwingung**.`,
        [
          ['Drehtempo der Platte', r`\(\omega\), wie schnell es schwingt`],
          ['Abstand des Stifts von der Mitte', 'Ausschlag'],
          ['Stift rutscht nach innen', r`Dämpfung \(\delta\)`],
          ['der Schatten', r`die Lösung \(y\)`],
        ],
        r`Eine echte Feder dreht sich nicht, sie geht nur auf und ab. Der Zeiger ist ein Rechentrick, aber ein sehr guter.`,
      ),
      p(r`**Das musst du schon können:** \(y'+ay=0\) lösen, siehe [[dg/separate|Trennen]], und die pq-Formel mit i, siehe [[cx/quadratic|Wo es schwingt]].`),
    ]),
    sec('second', 'Aus Strichen werden Hochzahlen', [
      p(r`Bei \(y'=3y\) war die Lösung eine e-Funktion. Also probieren wir das hier auch: \(y=e^{\lambda x}\). Jeder Strich holt einmal \(\lambda\) nach vorn: \(y'=\lambda e^{\lambda x}\) und \(y''=\lambda^2e^{\lambda x}\). Setz das in \(y''-5y'+6y=0\) ein und klammere \(e^{\lambda x}\) aus. Übrig bleibt eine gewöhnliche quadratische Gleichung:`),
      steps(r`\(y''-5y'+6y=0\)`, [r`\lambda^2-5\lambda+6=0 # aus jedem Strich wird ein λ`, r`(\lambda-2)(\lambda-3)=0`, r`\lambda=2\lor\lambda=3`]),
      p(r`Zu jeder Zahl gehört eine e-Funktion, davor steht je eine Konstante: \(y=C_1e^{2x}+C_2e^{3x}\).`),
      show(r`y''+p\,y'+q\,y=0\;\Rightarrow\;\lambda^2+p\lambda+q=0`, L('characteristic')),
      table(['λ', 'Lösung'], ['zwei Zahlen: kein Schwingen', r`\(C_1e^{\lambda_1x}+C_2e^{\lambda_2x}\)`], ['zweimal dieselbe: Grenzfall', r`\((C_1+C_2x)\cdot e^{\lambda x}\)`], [r`\(a\pm bi\): es schwingt`, r`\(e^{ax}\cdot(C_1\cos(bx)+C_2\sin(bx))\)`]),
      h('Zwei Startwerte'),
      p(r`Zwei Konstanten brauchen zwei Angaben: **wo** es losgeht und **wie schnell**. Bei \(y=C_1e^{2x}+C_2e^{3x}\) mit \(y(0)=5\) und \(y'(0)=12\) setzt du beide Male \(x=0\) ein:`),
      steps(r`Aus \(C_1=5-C_2\) folgt`, [r`2\cdot(5-c)+3\cdot c=12 # c steht für C₂`, r`10+c=12`, r`c=2`]),
      p(r`Also \(C_2=2\) und \(C_1=3\).`),
    ], S('second-order')),
    sec('vibration', 'Dämpfung und Tempo ablesen', [
      p(r`Ein Stoßdämpfer mit \(y''+2y'+5y=0\). Der Buchstabe x heißt jetzt t, weil es um Zeit geht.`),
      steps(r`\(y''+2y'+5y=0\)`, [r`\lambda^2+2\lambda+5=0`, r`\lambda=-1\pm\sqrt{1-5}`, r`\lambda=-1\pm 2i # Realteil −1, vor dem i eine 2`]),
      show(r`y=e^{-\delta t}\cdot\left(C_1\cos(\omega t)+C_2\sin(\omega t)\right)`, L('damped')),
      p(r`**Realteil** in die e-Funktion: Es klingt mit \(e^{-t}\) ab. **Zahl vor dem i** in Kosinus und Sinus: Es schwingt mit \(\cos(2t)\). Eine ganze Schwingung dauert \(\frac{2\pi}{\omega}\), hier \(\pi\), also gut 3 Sekunden.`),
      h('Schwingt es oder kriecht es?'),
      p(r`Du musst nicht einmal fertig rechnen. Vergleich \(p^2\) mit \(4q\):`),
      table(['Vergleich', 'Was passiert', 'Beispiel'], [r`\(p=0\)`, 'schwingt ewig', 'ideales Pendel'], [r`\(p^2<4q\)`, 'schwingt und wird schwächer', 'Gitarrensaite'], [r`\(p^2=4q\)`, 'geht am schnellsten zurück, ohne zu schwingen', 'gut eingestellter Türschließer'], [r`\(p^2>4q\)`, 'kriecht langsam zurück', 'Tür mit zu starkem Dämpfer']),
      warn(r`Steht vor \(y''\) noch die Masse, teil zuerst die ganze Gleichung dadurch. Sonst sind p und q falsch.`),
    ], S('vibration')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`e^{(-1+2i)t}=e^{2t}\cos(-t)`, r`e^{-1+2i}=e^2\cdot(\cos(-1)+i\cdot\sin(-1))`, r`Vertauscht: Links steht ein kurzer Zeiger, rechts ein langer. Der Realteil bestimmt die Länge.`, r`e^{-1+2i}=e^{-1}\cdot(\cos(2)+i\cdot\sin(2))`, undefined, r`e^{(-1+2i)t}=e^{-t}\cdot\left(\cos(2t)+i\sin(2t)\right)`),
      ul(r`Bei doppeltem \(\lambda\) zweimal dieselbe e-Funktion hinschreiben. Die zweite braucht ein x davor.`, r`Aus \(y''+9y=0\) das Tempo 9 ablesen. Es ist \(\sqrt{9}=3\).`, r`Vor \(y'\) steht das **Doppelte** der Dämpfung, nicht die Dämpfung selbst.`),
    ]),
  ],
  everyday: [
    life({ icon: '🚪', title: 'Die Schwingtür im Saloon', situation: r`Die Tür der Eisdiele pendelt nach jedem Gast noch lange hin und her. Der Wirt baut einen Dämpfer ein. Die Tür folgt \(y''+d\cdot y'+16y=0\). Sie soll so schnell wie möglich zugehen und dabei gerade nicht mehr nachpendeln. Welches d stellt er ein?`, model: r`Grenzfall: \(d^2=4\cdot 16\).`, calc: [r`\sqrt{4\cdot 16}`, r`8`], result: r`Er dreht den Dämpfer auf **d = 8**.`, insight: r`Mehr ist nicht besser. Mit d = 10 kriecht die Tür: Ihre langsamste Hochzahl ist dann −2 statt −4, sie braucht am Ende also doppelt so lange. Zieht es im Laden, ist wahrscheinlich zu stark gedämpft und nicht zu schwach.` }),
    life({ icon: '🧒', title: 'Wie lange dauert einmal Schaukeln?', situation: r`Eine Schaukel hat 2,5 m lange Seile. Ihre Gleichung ist \(y''+\frac{g}{l}y=0\), mit \(g=10\) m/s² gerechnet. Deine Tochter fragt, ob ihr kleiner Bruder schneller schaukelt, weil er leichter ist.`, model: r`\(\frac{10}{2{,}5}=4\), also \(\omega=2\). Eine Schwingung dauert \(\frac{2\pi}{\omega}\).`, calc: [r`\frac{2\pi}{\sqrt{\frac{10}{2{,}5}}}`, r`\pi # # 3.14`], result: r`Einmal hin und zurück dauert gut **3 Sekunden**, für jedes Kind.`, insight: r`Das Gewicht kommt in der Gleichung gar nicht vor. Nur die Seillänge zählt: Vierfache Länge, doppelte Zeit. Darum haben alte Standuhren so lange Pendel.` }),
    life({ icon: '⚖️', title: 'Warum die Küchenwaage nicht zittert', situation: r`Du legst Mehl auf eine alte Zeigerwaage. Der Zeiger folgt \(y''+6y'+9y=0\) auf seinem Weg zur richtigen Anzeige. Eine billige Waage hat \(y''+y'+9y=0\). Welche ist angenehmer, und warum?`, model: r`Vergleich \(p^2\) mit \(4q\). Bei beiden ist \(4q=36\).`, calc: { 'gute Waage: p² − 4q': [r`6^2-4\cdot 9`, r`0`], 'billige Waage: p² − 4q': [r`1^2-4\cdot 9`, r`-35`] }, result: r`Die gute steht **genau am Grenzfall** und zeigt ohne Zittern an. Die billige pendelt lange nach.`, insight: r`Auch im Auto ist der Tacho so abgestimmt. Ein Zeiger, der überschwingt, würde bei Tempo 50 kurz 60 anzeigen.` }),
  ],
  engineering: [
    life({ icon: '🚗', title: 'Der Wipptest beim Stoßdämpfer', situation: r`In der Werkstatt drückt der Meister eine Ecke des Autos herunter und lässt los. Auf dem Rad lasten 300 kg, die Feder hat 30 000 N/m, der neue Dämpfer 3000 Ns/m. Schwingt das Auto nach, und wenn ja, wie schnell?`, model: r`\(300y''+3000y'+30000y=0\), geteilt durch 300: \(y''+10y'+100y=0\).`, calc: [r`\lambda^2+10\lambda+100=0`, r`\lambda=-5\pm\sqrt{25-100}`, r`\lambda=-5\pm\sqrt{75}\cdot i`], numbers: [r`\sqrt{75} # 8.66`, r`\frac{2\pi}{\sqrt{75}} # 0.73`], result: r`Dämpfung 5, Tempo rund 8,7. Eine Schwingung würde 0,73 s dauern, bis dahin ist fast alles **weggedämpft**.`, insight: r`Nach 0,73 Sekunden sind nur noch \(e^{-5\cdot 0{,}73}\), also rund 3 %, übrig. Das sieht aus wie einmal hoch und fertig. Ist der Dämpfer kaputt, wippt das Auto drei-, viermal, und dann verliert das Rad auf schlechter Straße den Kontakt zum Boden.` }),
    life({ icon: '🏢', title: 'Ein Hochhaus im Wind', situation: r`Ein Hochhaus bewegt sich bei Sturm wie ein sehr langes Pendel. Es wird nach dem Sturm mit \(y''+0{,}04y'+0{,}6404y=0\) beschrieben, t in Sekunden. Wie lange dauert ein Hin und Her, und wie lange merken es die Leute oben noch?`, model: r`\(\lambda=-0{,}02\pm\sqrt{0{,}0004-0{,}6404}\), also \(-0{,}02\pm 0{,}8i\).`, calc: { 'Unter der Wurzel': [r`0{,}02^2-0{,}6404`, r`-0{,}64`], 'eine Schwingung in Sekunden': [r`\frac{2\pi}{0{,}8} # # 7.85`], 'auf 37 % nach Sekunden': [r`\frac{1}{0{,}02}`, r`50`] }, result: r`Ein Hin und Her dauert knapp **8 Sekunden**. Erst nach 50 Sekunden ist die Bewegung auf gut ein Drittel gesunken.`, insight: r`So wenig Dämpfung macht Menschen seekrank. In manchen Türmen hängt deshalb eine tonnenschwere Kugel, die genau gegen die Schwingung läuft und ihr Energie entzieht.` }),
    life({ icon: '⚡', title: 'Ein Schwingkreis klingt aus', situation: r`Spule, Kondensator und Widerstand in einem Stromkreis folgen \(LQ''+RQ'+\frac{1}{C}Q=0\). Mit \(L=2\) H, \(R=8\) Ω und \(\frac{1}{C}=58\) geht es los. Schwingt die Ladung hin und her?`, model: r`Durch \(L=2\) teilen: \(Q''+4Q'+29Q=0\).`, calc: [r`\lambda^2+4\lambda+29=0`, r`\lambda=-2\pm\sqrt{4-29}`, r`\lambda=-2\pm 5i`], result: r`Ja, mit Tempo **5** und Dämpfung **2**.`, insight: r`Es ist Zeichen für Zeichen dieselbe Gleichung wie beim Auto: Die Spule ist die Masse, der Widerstand der Dämpfer, der Kondensator die Feder. Wer eine kann, kann beide.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Welche λ gehören zu \(y''-y'-12y=0\)?`, 1, [r`\lambda^2-\lambda-12=0`, r`(\lambda-4)(\lambda+3)=0`, r`\lambda=4\lor\lambda=-3`]),
    faded('Zwei Zeilen fehlen', r`Lies Dämpfung und Tempo aus \(y''+6y'+25y=0\) ab.`, 2, [r`\lambda^2+6\lambda+25=0`, r`\lambda=-3\pm\sqrt{9-25}`, r`\lambda=-3\pm 4i`]),
    faded('Drei Zeilen fehlen', r`Welche λ gehören zu \(3y''+12y'+15y=0\)?`, 3, [r`3\lambda^2+12\lambda+15=0`, r`\lambda^2+4\lambda+5=0`, r`\lambda=-2\pm\sqrt{4-5}`, r`\lambda=-2\pm i`]),
  ],
  quiz: quiz(
    [r`Welches Tempo hat \(y''+49y=0\)?`, r`7`, r`\sqrt{49}=7`, r`7`],
    [r`\(\lambda=-3\pm 8i\). Wie groß ist die Dämpfung?`, r`3`, '', r`3`],
    [r`\(y''+10y'+25y=0\): Was passiert?`, r`\text{Grenzfall}`, r`10^2=4\cdot 25`, r`? Grenzfall / es schwingt / es kriecht`],
    [r`Wie viele Startwerte braucht eine Gleichung mit \(y''\)?`, r`2`, '', r`2`],
    [r`\(\lambda\) ist zweimal 4. Was gehört zu \(C_2\)?`, r`x\cdot e^{4x}`, '', r`? x mal e hoch 4x / noch einmal e hoch 4x / e hoch −4x`],
  ),
  summary: [
    box(r`\lambda^2+p\lambda+q=0`, r`\lambda=-\delta\pm i\omega\;\Rightarrow\;y=e^{-\delta t}\left(C_1\cos\omega t+C_2\sin\omega t\right)`, r`p^2<4q:\;\text{es schwingt}`),
    ol('Durch die Zahl vor y″ teilen.', 'Aus jedem Strich wird ein λ, quadratische Gleichung lösen.', 'Ohne i: e-Funktionen. Mit i: Realteil dämpft, die Zahl vor i schwingt.', 'Zwei Startwerte einsetzen.'),
  ],
});
