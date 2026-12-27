/** Themenkarte: Variation der Konstanten und Störansatz. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { DG, dgLaw as L, dgSkill as S } from '../ids';

const r = String.raw;

export const DISTURBED_SHEET = sheet({
  id: 'dg/disturbed',
  moduleId: DG,
  title: 'Wenn von außen etwas dazukommt',
  icon: '🔥',
  minutes: 16,
  skills: [S('variation'), S('ansatz')],
  lead: r`Bis jetzt war alles sich selbst überlassen und klang einfach ab. Jetzt kommt von außen etwas dazu: eine Heizung, ein Motor, eine Spannungsquelle. In der Gleichung steht dann ein Summand ohne y, das Störglied. Trennen klappt nicht mehr, aber es gibt zwei gute Wege. Der eine geht immer, der andere ist schneller.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Das Zimmer und die Heizung',
        r`Es ist Winter. Ohne Heizung kühlt dein Zimmer aus, erst schnell, dann langsam. Das tut es **von selbst**, dafür kann die Heizung nichts. Jetzt läuft die Heizung. Sie drückt Wärme hinein und hält das Zimmer nach einer Weile auf 21 °C. Was du am Thermometer siehst, sind **zwei Vorgänge gleichzeitig**: das alte Auskühlen, das langsam verschwindet, und das, was die Heizung auf Dauer schafft. Du rechnest beide getrennt aus und zählst sie zusammen.`,
        [
          ['Auskühlen ohne Heizung', r`homogene Lösung \(y_h\)`],
          ['die Heizung', 'Störglied'],
          ['was sich auf Dauer einstellt', r`spezielle Lösung \(y_p\)`],
          ['das Thermometer', r`\(y=y_h+y_p\)`],
          ['wie warm es beim Einschalten war', r`bestimmt das \(C\)`],
        ],
        r`Das Zusammenzählen klappt nur bei **linearen** Gleichungen. Kommt \(y^2\) vor, mischen sich beide Vorgänge.`,
      ),
      p(r`**Das musst du schon können:** \(y'+a\cdot y=0\) lösen, siehe [[dg/separate|Trennen]]. Für die Variation der Konstanten brauchst du manchmal die partielle Integration, siehe [[it/parts|Produkte integrieren]].`),
    ]),
    sec('ansatz', 'Der schnelle Weg: Störansatz', [
      p(r`Wie man in den Wald hineinruft, so schallt es heraus. Steht rechts eine Zahl, gibt es eine Lösung, die eine **Zahl** ist. Steht rechts eine e-Funktion, gibt es eine passende **e-Funktion**. Du probierst also eine Lösung von derselben Art und bestimmst nur noch ihre Zahlen.`),
      steps(r`\(y'+2y=6\)`, [r`y'+2y=6`, r`y_h=C\cdot e^{-2x} # ohne die 6, das kennst du schon`, r`y_p=3 # feste Zahl A: Ihre Ableitung ist 0, also 2A = 6`, r`y=3+C\cdot e^{-2x} # zusammengezählt`]),
      show(r`y=y_h+y_p`, L('superposition')),
      table(['Störglied', 'Ansatz'], ['Zahl', r`\(A\)`], [r`\(4x\) oder \(4x+1\)`, r`\(Ax+B\), immer mit B`], [r`\(x^2\)`, r`\(Ax^2+Bx+D\)`], [r`\(5e^{3x}\)`, r`\(A\cdot e^{3x}\)`], [r`\(\sin(2x)\)`, r`\(A\sin(2x)+B\cos(2x)\), immer beide`]),
      h('Ein Beispiel mit x'),
      p(r`Für \(y'+2y=4x\) ist der Ansatz \(y_p=Ax+B\), seine Ableitung ist A. Eingesetzt steht da \(A+2Ax+2B=4x\). Vor dem x: \(2A=4\), also \(A=2\). Ohne x: \(A+2B=0\), also \(B=-1\).`),
      steps(r`\(y'+2y=4x\)`, [r`y'+2y=4x`, r`y_h=C\cdot e^{-2x}`, r`y_p=2x-1`, r`y=2x-1+C\cdot e^{-2x}`]),
      show(r`y'+a\cdot y=k\cdot e^{bx}\;\Rightarrow\;y_p=\frac{k}{a+b}\cdot e^{bx}`, L('ansatz')),
      h('Der Sonderfall: Der Ansatz ist schon verbraucht'),
      p(r`Bei \(y'+2y=e^{-2x}\) wäre der Ansatz \(A\cdot e^{-2x}\). Das ist aber schon die homogene Lösung, links käme 0 heraus. Dann nimmst du den Ansatz **mal x**.`),
      steps(r`\(y'+2y=e^{-2x}\)`, [r`y'+2y=e^{-2x}`, r`y_h=C\cdot e^{-2x}`, r`y_p=x\cdot e^{-2x} # mal x, und A = 1`, r`y=x\cdot e^{-2x}+C\cdot e^{-2x}`]),
    ], S('ansatz')),
    sec('variation', 'Der Weg, der immer geht: Variation der Konstanten', [
      p(r`Du nimmst die homogene Lösung und lässt das C nicht mehr fest: Es darf mit x mitlaufen, aus C wird \(C(x)\). Eingesetzt hebt sich fast alles weg, und übrig bleibt eine Gleichung nur für \(C'(x)\).`),
      steps(r`\(y'+y=x\)`, [r`y'+y=x`, r`→ y=C(x)\cdot e^{-x} # homogene Lösung, C darf sich ändern`, r`→ C'(x)\cdot e^{-x}=x # eingesetzt, der Rest hebt sich weg`, r`(y\cdot e^x)'=x\cdot e^x # mal eˣ; C(x) ist ja y · eˣ`, r`y\cdot e^x=\int x\cdot e^x\,dx`, r`y\cdot e^x=x\cdot e^x-e^x+C # partiell integriert`, r`y=x-1+C\cdot e^{-x} # alles durch eˣ, auch das C`]),
      show(r`y=C(x)\cdot y_h\;\Rightarrow\;C'(x)\cdot y_h=s(x)`, L('variation')),
      h('Warum hebt sich so viel weg?'),
      p(r`Beim Ableiten von \(C(x)\cdot e^{-x}\) gibt die Produktregel zwei Summanden: einen mit \(C'(x)\) und einen mit \(-C(x)\cdot e^{-x}\). Der zweite ist genau \(-y\). Er hebt sich mit dem \(+y\) aus der Gleichung auf. Das klappt immer, denn dafür war die homogene Lösung da.`),
      h('Auch wenn a von x abhängt'),
      steps(r`\(y'+\frac{y}{x}=3x\)`, [r`y'+\frac{y}{x}=3x`, r`(y\cdot x)'=3x^2 # homogene Lösung C/x, also mal x`, r`y\cdot x=x^3+C`, r`y=x^2+\frac{C}{x}`]),
      warn(r`Übrig bleibt \(C'(x)\), nicht \(C(x)\). Du musst also noch integrieren.`),
    ], S('variation')),
    sec('which', 'Welchen Weg nehme ich?', [
      table(['Rechts steht', 'Nimm'], ['Zahl, Polynom, e-Funktion, sin oder cos, und a ist eine Zahl', 'Störansatz'], [r`etwas anderes, etwa \(\frac{1}{x}\) oder \(\ln x\)`, 'Variation der Konstanten'], ['a hängt von x ab', 'Variation der Konstanten'], ['Die Aufgabe nennt ein Verfahren', 'genau dieses']),
      tip(r`Der Anfangswert kommt ganz zum Schluss, in die **ganze** Lösung aus beiden Teilen. Setzt du ihn schon in die homogene Lösung ein, stimmt C nicht.`),
    ]),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`y'+2y=6\Rightarrow y_p=6`.replace(r`\Rightarrow`, r`\;\Rightarrow\;`), r`0+2\cdot 6=6`, r`Setz die 6 zur Probe ein: Links kommt 12 heraus.`, r`0+2\cdot 3=6`),
      ul(r`Bei \(4x\) nur \(Ax\) ansetzen. Beim Ableiten entsteht eine Zahl, dafür brauchst du das B.`, r`Bei \(\sin x\) den cos vergessen.`, r`Bei der Variation das C am Ende nicht mitteilen.`),
    ]),
  ],
  everyday: [
    life({ icon: '🌡️', title: 'Wie warm wird die Ferienhütte?', situation: r`Ihr kommt abends in einer eiskalten Hütte an, drinnen sind 0 °C. Der Ofen heizt, die Wände lassen Wärme hinaus. Für diese Hütte gilt \(y'+0{,}5y=10\), y in Grad, die Zeit in Stunden. Wie warm wird es auf Dauer? Und wie warm ist es nach zwei Stunden, wenn die Kinder ins Bett sollen?`, model: r`Feste Zahl als Ansatz: \(0{,}5A=10\), also \(A=20\). Dazu die homogene Lösung. Mit \(y(0)=0\) ist \(C=-20\).`, calc: { 'Formel': [r`y'+0{,}5y=10`, r`→ y(0)=0`, r`y=20+C\cdot e^{-0{,}5x}`, r`C=-20`, r`y=20-20e^{-0{,}5x}`], 'Nach zwei Stunden': [r`20-20e^{-0{,}5\cdot 2} # # 12.64`] }, result: r`Auf Dauer **20 °C**, nach zwei Stunden erst rund **12,6 °C**. Zieht den Kindern noch einen Pulli an.`, insight: r`Den Endwert siehst du sofort, wenn du \(y'=0\) setzt. Mehr Holz verschiebt den Endwert nach oben, bessere Dämmung macht die Zahl vor y kleiner. Beides hilft, aber auf verschiedene Weise.` }),
    life({ icon: '💊', title: 'Tropf im Krankenhaus', situation: r`Über einen Tropf bekommt jemand 6 mg eines Wirkstoffs je Stunde. Der Körper baut in jeder Stunde 20 % von dem ab, was gerade da ist: \(y'+0{,}2y=6\). Am Anfang ist nichts im Blut. Die Pflegerin sagt, nach einem halben Tag sei der volle Spiegel „praktisch erreicht“. Stimmt das?`, model: r`Dauerwert \(\frac{6}{0{,}2}=30\) mg. Mit \(y(0)=0\) ist \(C=-30\).`, calc: { 'Formel': [r`y'+0{,}2y=6`, r`→ y(0)=0`, r`y=30+C\cdot e^{-0{,}2x}`, r`y=30-30e^{-0{,}2x}`], 'Nach 12 Stunden': [r`30-30e^{-0{,}2\cdot 12} # # 27.28`], 'Anteil in Prozent': [r`100-100e^{-0{,}2\cdot 12} # # 90.9`] }, result: r`Nach 12 Stunden sind es rund 27 von 30 mg, also **91 %**. Sie hat recht.`, insight: r`Darum bekommt man bei manchen Mitteln zuerst eine größere Anfangsmenge: Sie setzt den Startwert gleich auf den Dauerwert, dann ist C null und es gibt nichts abzuwarten.` }),
    life({ icon: '🏦', title: 'Ansparen mit Zinsen', situation: r`Du legst laufend 1200 € im Jahr zurück, das sind 100 € im Monat. Das Geld wächst ständig mit 4 % seines Stands: \(y'=0{,}04y+1200\). Angefangen hast du bei null. Wie viel ist nach 20 Jahren da, und wie viel davon hast du selbst eingezahlt?`, model: r`Feste Zahl als Ansatz: \(0=0{,}04A+1200\), also \(A=-30000\). Mit \(y(0)=0\) ist \(C=30000\).`, calc: { 'Formel': [r`y'=0{,}04y+1200`, r`→ y(0)=0`, r`y=-30000+C\cdot e^{0{,}04x}`, r`y=30000e^{0{,}04x}-30000`], 'Nach 20 Jahren': [r`30000\cdot e^{0{,}04\cdot 20}-30000 # # 36766`], 'Selbst eingezahlt': [r`1200\cdot 20`, r`24000`] }, result: r`Rund **36 800 €**, davon 24 000 € selbst eingezahlt.`, insight: r`Die spezielle Lösung ist hier minus 30 000 €, also Schulden, deren Zinsen genau deine Einzahlung auffressen würden. So ein Konto hast du nicht, aber zum Rechnen taugt es. Eine spezielle Lösung muss nicht sinnvoll sein, nur richtig.` }),
  ],
  engineering: [
    life({ icon: '🔌', title: 'Strom in der Spule', situation: r`Du legst eine Spule an 12 Volt. Der Strom springt nicht sofort hoch, die Spule wehrt sich dagegen. Für diese Spule gilt \(y'+4y=8\), y in Ampere, die Zeit in Sekunden. Beim Einschalten ist der Strom 0. Wie groß wird er, und wie viel fließt nach einer halben Sekunde?`, model: r`Dauerwert \(\frac{8}{4}=2\) Ampere. Mit \(y(0)=0\) ist \(C=-2\).`, calc: { 'Formel': [r`y'+4y=8`, r`→ y(0)=0`, r`y=2+C\cdot e^{-4x}`, r`y=2-2e^{-4x}`], 'Nach ½ Sekunde': [r`2-2e^{-4\cdot 0{,}5} # # 1.73`] }, result: r`Auf Dauer **2 Ampere**, nach einer halben Sekunde schon rund **1,73**.`, insight: r`Der Teil mit C heißt in der Elektrotechnik Einschwingvorgang. Nach fünf Zeitkonstanten, hier also gut einer Sekunde, ist davon nichts mehr zu sehen. Dann bleibt nur die spezielle Lösung.` }),
    life({ icon: '🌊', title: 'Der Fühler hinkt hinterher', situation: r`Ein Ofen heizt gleichmäßig auf, jede Minute 3 Grad mehr. Dein Temperaturfühler ist träge: \(y'+0{,}5y=1{,}5x\), y ist die angezeigte Erwärmung, x die Zeit in Minuten. Wie weit liegt die Anzeige nach längerer Zeit daneben?`, model: r`Ansatz \(Ax+B\): Vor dem x steht \(0{,}5A=1{,}5\), also \(A=3\). Ohne x: \(3+0{,}5B=0\), also \(B=-6\).`, calc: { 'Formel': [r`y'+0{,}5y=1{,}5x`, r`y_p=3x-6`, r`y=3x-6+C\cdot e^{-0{,}5x}`], 'Fehler auf Dauer': [r`3x-(3x-6)`, r`6`] }, result: r`Er zeigt dauerhaft **6 Grad zu wenig** an.`, insight: r`Die Anzeige steigt genauso schnell wie der Ofen, aber sie läuft 2 Minuten hinterher. Zwei Minuten sind genau die Zeitkonstante des Fühlers. So bestimmt man in der Messtechnik, wie träge ein Fühler ist.` }),
    life({ icon: '🏭', title: 'Salz im Rührkessel', situation: r`In einem Kessel wird Lösung gerührt. Er läuft ständig voll und gleichzeitig ab, dabei nimmt der Inhalt zu. Für die Salzmenge gilt \(y'+\frac{y}{x}=6x\), die Zeit x in Stunden ab dem Ansetzen. Nach einer Stunde sind 5 kg Salz im Kessel. Wie viel sind es nach 3 Stunden?`, model: r`Die Zahl vor y hängt von x ab, also Variation der Konstanten. Homogene Lösung \(\frac{C}{x}\), deshalb mal x.`, calc: { 'Formel': [r`y'+\frac{y}{x}=6x`, r`→ y(1)=5`, r`(y\cdot x)'=6x^2`, r`y\cdot x=2x^3+C`, r`y=2x^2+\frac{C}{x}`, r`5=2\cdot 1^2+\frac{C}{1}`, r`C=3`, r`y=2x^2+\frac{3}{x}`], 'Nach 3 Stunden': [r`2\cdot 3^2+\frac{3}{3}`, r`19`] }, result: r`Nach 3 Stunden sind es **19 kg**.`, insight: r`Der Störansatz hätte hier nicht geholfen, weil \(\frac{1}{x}\) vor dem y steht. Mal x genommen ist die linke Seite aber sofort eine fertige Ableitung. Nach diesem Faktor suchst du bei der Variation immer.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Löse \(y'+5y=20\) mit dem Störansatz.`, 1, [r`y'+5y=20`, r`y_h=C\cdot e^{-5x}`, r`y_p=4`, r`y=4+C\cdot e^{-5x}`]),
    faded('Zwei Zeilen fehlen', r`Löse \(y'+y=6e^{2x}\) mit dem Störansatz.`, 2, [r`y'+y=6e^{2x}`, r`y_h=C\cdot e^{-x}`, r`y_p=2e^{2x} # 2A + A = 6`, r`y=2e^{2x}+C\cdot e^{-x}`]),
    faded('Drei Zeilen fehlen', r`Löse \(y'+3y=e^{-x}\) mit der Variation der Konstanten.`, 3, [r`y'+3y=e^{-x}`, r`(y\cdot e^{3x})'=e^{2x} # mal e³ˣ`, r`y\cdot e^{3x}=\frac{e^{2x}}{2}+C`, r`y=\frac{e^{-x}}{2}+C\cdot e^{-3x}`]),
  ],
  quiz: quiz(
    [r`Welche feste Zahl löst \(y'+4y=28\)?`, r`7`, r`\frac{28}{4}=7`, r`7`],
    [r`\(y'+3y=10e^{2x}\), Ansatz \(A\cdot e^{2x}\). Wie groß ist A?`, r`2`, r`\frac{10}{3+2}=2`, r`2`],
    [r`Welcher Ansatz passt zum Störglied \(\cos(5x)\)?`, r`A\sin(5x)+B\cos(5x)`, '', r`? sin und cos zusammen / nur cos / eine e-Funktion`],
    [r`Bei der Variation kommt \(C'(x)=6x^2\) heraus. Wie groß ist die Zahl vor \(x^3\) in \(C(x)\)?`, r`2`, r`\frac{6}{3}=2`, r`2`],
    [r`Wann setzt du den Anfangswert ein?`, r`\text{ganz am Ende}`, '', r`? in die ganze Lösung / in die homogene Lösung / in den Ansatz`],
  ),
  summary: [
    box(r`y=y_h+y_p`, r`y_p\text{ sieht aus wie das Störglied}`, r`C'(x)\cdot y_h=s(x)`),
    ol('Homogene Lösung mit C.', 'Spezielle Lösung: Störansatz oder Variation.', 'Zusammenzählen.', 'Erst jetzt den Anfangswert einsetzen.'),
  ],
});
