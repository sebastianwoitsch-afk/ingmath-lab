/** Themenkarte: Laplace-Tafel, Dämpfungssatz, Rücktransformation. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { NU, nuLaw as L, nuSkill as S } from '../../numerics/ids';

const r = String.raw;

export const LAPLACE_SHEET = sheet({
  id: 'nu/laplace',
  moduleId: NU,
  title: 'Rechnen in der s-Welt',
  icon: '🗺️',
  minutes: 15,
  skills: [S('laplace-table'), S('laplace-back')],
  lead: r`Manche Aufgaben sind in der einen Sprache schwer und in der anderen leicht. Die **Laplace-Transformation** ist so eine Übersetzung: Aus einer Funktion der Zeit wird ein Bruch mit s. Dort rechnest du mit Plus und Mal, wo vorher Ableitungen standen. Übersetzt wird mit einer Tafel, ein Integral brauchst du nicht.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Römische Zahlen malnehmen',
        r`Rechne einmal XIV mal XXIII mit römischen Zahlen. Kaum zu schaffen. Du machst es anders: Du **übersetzt** in unsere Ziffern, 14 und 23, nimmst sie auf die gewohnte Art mal und schreibst das Ergebnis 322 wieder römisch hin: CCCXXII. Das Übersetzen kostet zwei kleine Schritte, dafür wird die Rechnung selbst leicht. Genauso machst du es mit Differenzialgleichungen: hinüber in die s-Welt, dort eine einfache Gleichung lösen, wieder zurück. Die Tafel ist dein Wörterbuch.`,
        [
          ['römische Zahl', r`Funktion der Zeit \(f(t)\)`],
          ['unsere Ziffern', r`Bild \(F(s)\)`],
          ['Wörterbuch', 'Laplace-Tafel'],
          ['schweres Malnehmen', 'Ableiten und Integrieren'],
        ],
        r`Anders als eine Ziffer hat s keine anschauliche Bedeutung im Alltag. Nimm es als Rechenbuchstaben. Seine Einheit ist „pro Sekunde“.`,
      ),
      p(r`**Das musst du schon können:** e-Funktionen, siehe [[fn/growth|Wachstum]], und Partialbrüche, siehe [[it/parts|Partielle Integration und Partialbrüche]].`),
    ]),
    sec('table', 'Das Wörterbuch', [
      p(r`Links steht, was über der Zeit passiert, rechts das Bild davon. Alles beginnt bei t = 0. In den Aufgaben kannst du die Tafel jederzeit aufklappen.`),
      table(['in der Zeit', 'Bild'], [r`\(1\)`, r`\(\frac{1}{s}\)`], [r`\(t\)`, r`\(\frac{1}{s^2}\)`], [r`\(t^2\)`, r`\(\frac{2}{s^3}\)`], [r`\(e^{at}\)`, r`\(\frac{1}{s-a}\)`], [r`\(\sin(\omega t)\)`, r`\(\frac{\omega}{s^2+\omega^2}\)`], [r`\(\cos(\omega t)\)`, r`\(\frac{s}{s^2+\omega^2}\)`]),
      p(r`Zwei Dinge darfst du immer: **Summen einzeln** übersetzen und **Zahlen davor stehen lassen**.`),
      steps(r`\(3+2e^{-t}\) übersetzen`, [r`\mathcal{L}\left\{3+2e^{-t}\right\}`, r`\mathcal{L}\left\{3\right\}+\mathcal{L}\left\{2e^{-t}\right\} # Summand für Summand`, r`\frac{3}{s}+\frac{2}{s+1} # zweimal nachschauen`], { s: 'R+' }),
      show(r`\mathcal{L}\left\{e^{at}\right\}=\frac{1}{s-a}`, L('laplace-table')),
      warn(r`Aus dem **Minus** in der Hochzahl wird ein **Plus** im Nenner. Probe: Setz die Zahl aus der Hochzahl für s ein. Bei \(e^{-2t}\) ist das −2, und \(s+2\) wird dann 0. Passt.`),
      h('Gedämpft: s verschieben'),
      p(r`Steht vor einer Funktion noch \(e^{at}\), übersetzt du sie erst einmal ohne. Danach ersetzt du **jedes** s durch \(s-a\). Bei \(t\cdot e^{-3t}\) wird aus \(\frac{1}{s^2}\) also \(\frac{1}{(s+3)^2}\).`),
      show(r`\mathcal{L}\left\{e^{at}\cdot f(t)\right\}=F(s-a)`, L('laplace-waves')),
    ], S('laplace-table')),
    sec('back', 'Und wieder zurück', [
      p(r`Steht ein Bruch in der Tafel, liest du sie einfach von rechts nach links. Meistens ist er aber zu groß dafür. Dann zerlegst du ihn in **Partialbrüche**, und jeder kleine Bruch steht drin.`),
      p(r`Die Zahlen oben findest du durch **Zuhalten**: Bei \(\frac{5}{s(s+5)}\) hältst du das s zu und setzt in den Rest 0 ein, das gibt \(\frac{5}{5}=1\). Dann hältst du \(s+5\) zu und setzt −5 ein, das gibt \(\frac{5}{-5}=-1\).`),
      steps(r`\(\frac{5}{s(s+5)}\) zurückübersetzen`, [r`\mathcal{L}^{-1}\left\{\frac{5}{s(s+5)}\right\}`, r`\mathcal{L}^{-1}\left\{\frac{1}{s}-\frac{1}{s+5}\right\} # in Partialbrüche zerlegt`, r`1-e^{-5t} # zweimal nachschauen`], { t: 'R+' }),
      show(r`\frac{5}{s(s+5)}=\frac{1}{s}-\frac{1}{s+5}`, L('laplace-partial')),
      h('Probe in zehn Sekunden'),
      p(r`Bei t = 0 ist \(1-e^0=0\), nach langer Zeit bleibt 1. Beides siehst du auch am Bild: Nimm es mit s mal, das gibt \(\frac{5}{s+5}\). Für s = 0 kommt das **Ende** heraus, nämlich 1. Für riesiges s kommt der **Anfang** heraus, nämlich 0.`),
      show(r`f(0)=\lim_{s\to\infty}s\cdot F(s),\quad f(\infty)=\lim_{s\to 0}s\cdot F(s)`, L('laplace-limits')),
      tip(r`Hat der Nenner keine reellen Nullstellen, ergänzt du quadratisch: \(s^2+4s+13=(s+2)^2+9\). Dazu gehört eine Schwingung mit \(\omega=3\), die mit \(e^{-2t}\) abklingt.`),
    ], S('laplace-back')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\mathcal{L}\left\{f\cdot g\right\}=F\cdot G`, r`\mathcal{L}\left\{t\cdot t\right\}=\frac{1}{s^2}\cdot\frac{1}{s^2}`, r`Links steht t², also \(\frac{2}{s^3}\), rechts \(\frac{1}{s^4}\). Einzeln übersetzen darf man nur Summen.`, r`\mathcal{L}\left\{t^2\right\}=\frac{2}{s^3}`, { s: 'R+' }),
      ul(r`Eine feste Zahl stehen lassen. Aus 3 wird \(\frac{3}{s}\).`, r`Bei \(\frac{1}{s^2+9}\) sofort \(\sin(3t)\) hinschreiben. Oben fehlt die 3, also kommt \(\frac{1}{3}\) davor.`, r`Bei \(t^3\) die Fakultät vergessen. Oben steht 6.`),
    ]),
  ],
  everyday: [
    life({ icon: '🥧', title: 'Der Kuchen kühlt ab', situation: r`Ein Kuchen kommt mit 180 °C aus dem Ofen, in der Küche sind es 20 °C. Du misst nach und findest das Bild \(\frac{20}{s}+\frac{160}{s+0{,}05}\), die Zeit läuft in Minuten. Wie warm ist er nach einer halben Stunde?`, model: r`Zurückübersetzt ist das \(20+160e^{-0{,}05t}\). Die 20 ist eine feste Zahl, dazu kommt eine abklingende e-Funktion.`, calc: [r`20+160e^{-0{,}05\cdot 30}`, r`20+160e^{-1{,}5} # # 55.7`], result: r`Noch rund **56 °C**. Zum Glasieren zu warm, zum Naschen genau richtig.`, insight: r`Die beiden Brüche haben klare Rollen: Der erste sagt, wohin es geht, nämlich auf 20 °C. Der zweite ist der Teil, der mit der Zeit verschwindet.` }),
    life({ icon: '🎸', title: 'Eine gezupfte Saite', situation: r`Du zupfst eine Gitarrensaite. Sie schwingt mit \(\omega=700\) und verliert dabei an Kraft, wie \(e^{-3t}\). Die Bewegung ist also \(e^{-3t}\cdot\sin(700t)\). Wie sieht der Nenner ihres Bildes ausmultipliziert aus?`, model: r`Erst der Sinus ohne Dämpfung: \(\frac{700}{s^2+700^2}\). Dann s durch \(s+3\) ersetzen.`, calc: { 'Zahl ohne s': [r`3^2+700^2`, r`490009`], 'Zahl vor s': [r`2\cdot 3`, r`6`] }, result: r`Unten steht \(s^2+6s+490009\).`, insight: r`Rückwärts liest ein Techniker daraus sofort ab: Die Hälfte der 6 sagt, wie schnell der Ton ausklingt. Die große Zahl sagt, wie hoch er ist.` }),
    life({ icon: '🚿', title: 'Bis das Wasser warm ist', situation: r`Du drehst die Dusche auf. Das Bild der Temperatur über der Raumtemperatur ist \(\frac{6}{s(s+0{,}2)}\), die Zeit läuft in Sekunden. Wie viel wärmer wird das Wasser am Ende?`, model: r`Zuhalten bei s = 0: Übrig bleibt 6 durch 0,2.`, calc: [r`\frac{6}{0{,}2}`, r`30`], result: r`Am Ende ist es **30 Grad** wärmer als am Anfang.`, insight: r`Der andere Bruch gehört zu \(-30e^{-0{,}2t}\). Nach 15 Sekunden sind davon nur noch 5 % übrig, dann kannst du drunter.` }),
  ],
  engineering: [
    life({ icon: '🔋', title: 'Ein Kondensator lädt sich auf', situation: r`An einem Kondensator misst du am Anfang 0 V. Das Bild seiner Spannung ist \(\frac{60}{s(s+5)}\). Welche Spannung hat er nach 0,2 Sekunden?`, model: r`Zuhalten liefert \(\frac{12}{s}-\frac{12}{s+5}\), also \(12-12e^{-5t}\).`, calc: { 'Endwert in V': [r`\frac{60}{5}`, r`12`], 'nach 0,2 s in V': [r`12-12e^{-5\cdot 0{,}2}`, r`12-12e^{-1} # # 7.585`] }, result: r`Rund **7,6 V** von 12 V.`, insight: r`Das sind 63 %. Diese Zahl begegnet dir überall in der Technik: So viel ist nach einer Zeitkonstante geschafft, hier nach einem Fünftel einer Sekunde.` }),
    life({ icon: '🏗️', title: 'Der Kran pendelt aus', situation: r`Eine Last am Kran bekommt einen Schubs. Das Bild ihrer Auslenkung ist \(\frac{6}{s^2+0{,}4s+4{,}04}\). Wie schnell pendelt sie, und wie schnell beruhigt sie sich?`, model: r`Quadratisch ergänzen: Die Hälfte von 0,4 ist 0,2.`, calc: { 'ω²': [r`4{,}04-0{,}2^2`, r`4`], 'Höhe': [r`\frac{6}{2}`, r`3`] }, result: r`\(\omega=2\), die Bewegung ist \(3e^{-0{,}2t}\cdot\sin(2t)\).`, insight: r`Nach 15 Sekunden ist die Höhe auf 5 % gefallen, denn \(e^{-0{,}2\cdot 15}\) ist rund 0,05. So lange wartet der Kranführer, oder er steuert gegen.` }),
    life({ icon: '🧪', title: 'Zwei Kessel hintereinander', situation: r`Farbstoff läuft durch zwei Rührkessel. Das Bild der Konzentration im zweiten Kessel ist \(\frac{6}{(s+1)(s+3)}\). Wann ist sie am größten?`, model: r`Zuhalten: Bei −1 bleibt 6 durch 2, bei −3 bleibt 6 durch −2. Also \(3e^{-t}-3e^{-3t}\). Am höchsten Punkt ist die Ableitung 0: \(3e^{-t}=9e^{-3t}\), also \(e^{2t}=3\).`, calc: { 'Zeit': [r`\frac{\ln 3}{2} # # 0.5493`], 'erste Zahl': [r`\frac{6}{-1+3}`, r`3`] }, result: r`Nach rund **0,55 Stunden**, also 33 Minuten.`, insight: r`Der erste Bruch steht für das langsame Auslaufen, der zweite für das schnelle Hineinlaufen. An den beiden Zahlen im Nenner siehst du, welcher Vorgang den Takt vorgibt: der mit der kleineren.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Übersetze \(5-2e^{-3t}\).`, 1, [r`\mathcal{L}\left\{5\right\}-\mathcal{L}\left\{2e^{-3t}\right\}`, r`\frac{5}{s}-\frac{2}{s+3}`], { s: 'R+' }),
    faded('Zwei Zeilen fehlen', r`Übersetze \(\frac{8}{s(s+4)}\) zurück.`, 2, [r`\mathcal{L}^{-1}\left\{\frac{8}{s(s+4)}\right\}`, r`\mathcal{L}^{-1}\left\{\frac{2}{s}-\frac{2}{s+4}\right\}`, r`2-2e^{-4t}`], { t: 'R+' }),
    faded('Zwei Zeilen fehlen', r`Übersetze \(\frac{6}{(s+1)(s+3)}\) zurück.`, 2, [r`\mathcal{L}^{-1}\left\{\frac{6}{(s+1)(s+3)}\right\}`, r`\mathcal{L}^{-1}\left\{\frac{3}{s+1}-\frac{3}{s+3}\right\}`, r`3e^{-t}-3e^{-3t}`], { t: 'R+' }),
  ],
  quiz: quiz(
    [r`Welches Bild hat \(e^{-7t}\)? Was wird im Nenner zu s dazugezählt?`, r`7`, '', r`7`],
    [r`Welche Zahl steht oben im Bild von \(t^3\)?`, r`6`, r`1\cdot 2\cdot 3=6`, r`6`],
    [r`\(\frac{A}{s}+\frac{B}{s+2}=\frac{10}{s(s+2)}\). Wie groß ist A?`, r`5`, r`\frac{10}{2}=5`, r`5`],
    [r`Wo landet die Funktion mit dem Bild \(\frac{12}{s(s+3)}\)?`, r`4`, r`\frac{12}{3}=4`, r`4`],
    [r`Zu welcher Funktion gehört \(\frac{s}{s^2+4}\)?`, r`\cos(2t)`, '', r`? cos(2t) / sin(2t) / cos(4t)`],
  ),
  summary: [
    box(r`1\to\frac{1}{s},\quad t^n\to\frac{n!}{s^{n+1}},\quad e^{at}\to\frac{1}{s-a}`, r`\sin(\omega t)\to\frac{\omega}{s^2+\omega^2},\quad\cos(\omega t)\to\frac{s}{s^2+\omega^2}`),
    ol('Hin: Summe zerlegen, Tafel lesen, Zahlen davor mitnehmen.', 'Mit e-Funktion davor: jedes s verschieben.', 'Zurück: Partialbrüche durch Zuhalten, dann Tafel rückwärts.', 'Probe: Anfang und Ende ansehen.'),
  ],
});
