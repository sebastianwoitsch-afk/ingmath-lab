/** Themenkarte Stammfunktion: Ableiten im Rückwärtsgang. */
import { analogy, box, faded, h, law, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { IT, itLaw as L, itSkill as S } from '../ids';

const r = String.raw;

export const ANTI_SHEET = sheet({
  id: 'it/anti',
  moduleId: IT,
  title: 'Vom Zufluss zur Menge',
  icon: '🚰',
  minutes: 13,
  skills: [S('powers'), S('elementary')],
  lead: r`Beim Ableiten hast du aus der Menge ihr Tempo gemacht. Jetzt gehst du zurück: Du kennst, wie schnell das Wasser läuft, und willst wissen, wie viel im Tank ist. Das heißt Integrieren. Du brauchst dafür keine neue Mathematik, nur die Ableitungsregeln rückwärts.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Wasser läuft in einen Tank',
        r`Am Schlauch hängt eine Durchflussuhr. Sie zeigt in jedem Augenblick, wie viele Liter **je Minute** gerade laufen. Drehst du den Hahn langsam auf, steigt die Anzeige. In den Tank kannst du nicht hineinsehen. Trotzdem weißt du nach einer Weile, wie viel **dazugekommen** ist, wenn du die Anzeige die ganze Zeit mitgeschrieben hast. Eins weißt du aber nicht: ob vorher schon Wasser drin war.`,
        [
          ['Anzeige der Durchflussuhr', r`die Funktion \(f\)`],
          ['Wasser im Tank', r`eine Stammfunktion \(F\)`],
          ['Wasser, das vorher schon da war', r`die Zahl \(C\)`],
          ['Aus dem Tank wieder den Zufluss bestimmen', r`ableiten: \(F'=f\)`],
        ],
        r`Ein Tank kann nicht unter leer fallen. Eine Stammfunktion darf dagegen auch negative Werte haben.`,
      ),
      p(r`**Das musst du schon können:** Potenzen, e-Funktion, sin und cos ableiten, siehe [[df/rules|Die Ableitungsregeln]].`),
    ]),
    sec('power', 'Potenzen: eins drauf, dann durch', [
      p(r`Welche Funktion ergibt abgeleitet \(x^3\)? Versuch es mit \(x^4\): Abgeleitet kommt \(4x^3\) heraus, viermal zu viel. Also teilst du vorher durch 4.`),
      law(r`\int x^n\,dx=\frac{x^{n+1}}{n+1}+C`, L('power'), undefined, r`\int x^3\,dx=\frac{x^4}{4}+C`),
      p(r`Das lang gezogene S und das \(dx\) sind wie zwei Klammern: Was dazwischensteht, wird integriert, und zwar nach x. Summen gehst du Summand für Summand durch, die Zahlen davor bleiben stehen.`),
      steps(r`\(6x^2-4x+1\)`, [r`\int(6x^2-4x+1)\,dx`, r`6\cdot\frac{x^3}{3}-4\cdot\frac{x^2}{2}+x+C # jeder Teil einzeln`, r`2x^3-2x^2+x+C # Zahlen gekürzt`]),
      p(r`Aus der 1 ist ein x geworden. Das ist logisch: Läuft jede Minute genau ein Liter, sind es nach x Minuten x Liter.`),
      h('Brüche und Wurzeln'),
      p(r`Schreib sie zuerst als Potenz. Bei \(\frac{1}{x^2}\) ist die Hochzahl −2. Eins mehr ist −1.`),
      steps(r`\(\frac{6}{x^2}+3\sqrt{x}\)`, [r`\int(6x^{-2}+3x^{\frac{1}{2}})\,dx # als Potenz`, r`6\cdot\frac{x^{-1}}{-1}+3\cdot\frac{2}{3}x^{\frac{3}{2}}+C # eins drauf, dann durch`, r`-\frac{6}{x}+2x\sqrt{x}+C # zurückgeschrieben`], { x: 'R+' }),
    ], S('powers')),
    sec('constant', 'Was soll das + C?', [
      p(r`\(x^2\), \(x^2+5\) und \(x^2-100\) haben alle dieselbe Ableitung \(2x\). Zum Beispiel sind an der Stelle 1 alle gleich steil. Sie liegen nur verschieden hoch. Rückwärts kannst du nicht wissen, welche gemeint war. Deshalb schreibst du + C.`),
      p(r`Sobald du **einen** Wert kennst, ist C festgelegt. Beispiel: Der Zufluss ist \(2t\) Liter je Minute, und am Anfang waren 5 Liter im Tank.`),
      steps('Menge nach 4 Minuten', [r`4^2+5 # F(t) = t² + 5`, r`21`]),
      warn(r`Das + C ist keine Formsache. Wer es weglässt, tut so, als wäre der Tank am Anfang leer gewesen.`),
      show(r`\int f(x)\,dx=F(x)+C\qquad F'(x)=f(x)`, L('anti')),
    ], S('powers')),
    sec('table', 'Die vier besonderen Funktionen', [
      p(r`Für \(\frac{1}{x}\) versagt die Potenzregel: Du müsstest durch null teilen. Genau hier springt der Logarithmus ein.`),
      table(['Funktion', 'Stammfunktion', 'Probe'], [r`\(e^x\)`, r`\(e^x+C\)`, 'bleibt gleich'], [r`\(\frac{1}{x}\)`, r`\(\ln|x|+C\)`, r`ln abgeleitet ist \(\frac{1}{x}\)`], [r`\(\cos x\)`, r`\(\sin x+C\)`, 'sin abgeleitet ist cos'], [r`\(\sin x\)`, r`\(-\cos x+C\)`, 'minus cos abgeleitet ist sin']),
      steps(r`\(\frac{3}{x}+2\sin x\)`, [r`\int(\frac{3}{x}+2\sin(x))\,dx`, r`3\ln|x|-2\cos(x)+C`], { x: 'R+' }),
      tip(r`Beim Ableiten sitzt das Minus beim cos, beim Integrieren beim sin. Unsicher? Leite in Gedanken ab. Das dauert zwei Sekunden und beantwortet jede Vorzeichenfrage.`),
      p(r`Die Betragsstriche bei \(\ln|x|\) sind da, weil es \(\frac{1}{x}\) auch links von der Null gibt, ln aber nur positive Zahlen mag. Weißt du, dass x positiv ist, darfst du sie weglassen.`),
    ], S('elementary')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\int x^3\,dx=x^4+C`, r`\int x^3\,dx=x^4+C`, r`Leite \(x^4\) ab: \(4x^3\). Das Teilen durch 4 fehlt.`, r`\int x^3\,dx=\frac{x^4}{4}+C`),
      wrong(r`\int x^3\,dx=3x^2+C`, r`\int x^3\,dx=3x^2+C`, r`Hier wurde abgeleitet statt integriert. Die Hochzahl muss größer werden.`, r`\int x^3\,dx=\frac{x^4}{4}+C`),
      ul(r`\(\int\sin x\,dx=\cos x\): Das Minus fehlt.`, r`Den Nenner allein integrieren: \(\frac{1}{x^2}\) ist nicht „1 durch Stammfunktion von x²“. Erst als Potenz schreiben.`, r`Ein Produkt Faktor für Faktor integrieren. Das geht nicht. Multiplizier aus, wenn du kannst.`),
    ]),
  ],
  everyday: [
    life({ icon: '🌧️', title: 'Die Regentonne im Gewitter', situation: r`Ein Gewitter zieht auf. Zuerst tröpfelt es nur, dann schüttet es. Vom Dach laufen nach t Minuten ungefähr \(2t\) Liter je Minute in die Regentonne. 15 Liter waren vom letzten Mal noch drin. Die Tonne fasst 200 Liter. Reicht das für 10 Minuten Gewitter?`, model: r`Die Menge ist eine Stammfunktion des Zuflusses: \(F(t)=t^2+C\). Der Rest vom letzten Mal ist das C, also 15.`, calc: { 'Nach 10 Minuten': [r`10^2+15`, r`115`], 'Wann voll?': [r`t^2+15=200`, r`t^2=185`] }, domain: { t: 'R+' }, numbers: [r`\sqrt{185} # 13.6`], result: r`Nach 10 Minuten sind **115 Liter** drin, voll ist sie nach gut **13 Minuten**.`, insight: r`Nach 5 Minuten waren erst 25 Liter dazugekommen, nach 10 schon 100. Wächst der Zufluss gleichmäßig, wächst die Menge mit dem Quadrat. Deshalb laufen Keller im Gewitter so plötzlich voll.` }),
    life({ icon: '🛷', title: 'Wie weit ist der Schlitten gerutscht?', situation: r`Am Schlittenhang wirst du immer schneller, nach t Sekunden bist du bei \(1{,}5t\) Metern je Sekunde. Deine Freunde wollen wissen, wie lang der Hang ist. Ein Maßband habt ihr nicht, aber die Stoppuhr zeigt 8 Sekunden.`, model: r`Weg ist die Stammfunktion des Tempos: \(1{,}5\cdot\frac{t^2}{2}=0{,}75t^2\). Am Start ist der Weg null, also \(C=0\).`, calc: { 'Länge des Hangs': [r`0{,}75\cdot 8^2`, r`48`], 'Tempo unten': [r`1{,}5\cdot 8`, r`12`] }, result: r`Der Hang ist etwa **48 Meter** lang, unten hattest du 12 m/s, das sind 43 km/h.`, insight: r`Wer mit dem Endtempo rechnet, kommt auf 96 Meter, genau das Doppelte. So schnell warst du aber erst ganz am Schluss. Der Faktor ½ aus der Potenzregel ist nichts anderes als „im Mittel halb so schnell“.` }),
    life({ icon: '📖', title: 'Vokabeln lernen wird zäher', situation: r`Am Anfang lernst du schnell, dann immer langsamer. Nach t Stunden schaffst du noch \(\frac{12}{t}\) Vokabeln je Stunde. Nach der ersten Stunde konntest du 20. Wie viele sind es nach 5 Stunden?`, model: r`Stammfunktion von \(\frac{12}{t}\) ist \(12\ln t+C\). Bei \(t=1\) ist \(\ln 1=0\), also ist \(C=20\).`, calc: [r`12\cdot\ln(5)+20 # # 39.3`], result: r`Ungefähr **39 Vokabeln**. Vier weitere Stunden haben kaum so viel gebracht wie die erste.`, insight: r`Der Logarithmus wächst immer weiter, aber quälend langsam. Für die nächsten 20 Vokabeln bräuchtest du schon mehr als 20 weitere Stunden. Lieber eine Pause machen und morgen wieder mit einer ersten Stunde beginnen.` }),
  ],
  engineering: [
    life({ icon: '🔨', title: 'Der Fallhammer', situation: r`Ein Fallhammer rammt Pfähle in den Boden. Er fällt aus der Ruhe, die Beschleunigung ist rund 10 m/s². Er braucht 0,8 Sekunden bis zum Pfahl. Der Bauleiter will die Fallhöhe und die Aufprallgeschwindigkeit wissen.`, model: r`Zweimal integrieren: Aus 10 wird das Tempo \(10t\), daraus der Weg \(5t^2\). Beide Male ist C gleich 0, weil der Hammer in Ruhe startet.`, calc: { 'Tempo beim Aufprall': [r`10\cdot 0{,}8`, r`8`], 'Fallhöhe': [r`5\cdot 0{,}8^2`, r`3{,}2`] }, result: r`Er fällt **3,2 Meter** und trifft mit **8 m/s** auf.`, insight: r`Die bekannte Formel \(\frac{1}{2}gt^2\) ist einfach zweimal die Potenzregel. Du musst sie dir nicht merken, wenn du integrieren kannst.` }),
    life({ icon: '🏗️', title: 'Wie weit biegt sich der Träger?', situation: r`Ein Balkonträger steckt links in der Wand und ragt 2 Meter heraus. Das Statikprogramm liefert nur seine Neigung an jeder Stelle: \(0{,}6x^2-2{,}4x\) in Millimetern je Meter. Gebraucht wird, wie tief das Ende hängt.`, model: r`Neigung ist die Ableitung der Durchbiegung. Stammfunktion: \(0{,}2x^3-1{,}2x^2+C\). In der Wand bewegt sich nichts, also ist \(C=0\).`, calc: { 'Absenkung am Ende': [r`0{,}2\cdot 2^3-1{,}2\cdot 2^2`, r`1{,}6-4{,}8`, r`-3{,}2`] }, result: r`Das Ende hängt **3,2 Millimeter** tiefer.`, insight: r`In der Festigkeitslehre integriert man sogar viermal: aus der Last die Querkraft, dann das Biegemoment, die Neigung und die Durchbiegung. Jedes C bekommt man daraus, wie der Träger gelagert ist.` }),
    life({ icon: '🔌', title: 'Ladung aus dem Strom', situation: r`Durch ein Bauteil fließt ein Wechselstrom von \(2\cos t\) Ampere, t in Sekunden. Ein Speicher in der Schaltung ist am Anfang leer. Wie viel Ladung enthält er höchstens?`, model: r`Ladung ist die Stammfunktion des Stroms: \(2\sin t+C\). Leer bei \(t=0\) heißt \(C=0\).`, calc: { 'Nach π/6 Sekunden': [r`2\cdot\sin(\frac{\pi}{6})`, r`1`], 'Höchstens, bei π/2': [r`2\cdot\sin(\frac{\pi}{2})`, r`2`] }, result: r`Höchstens **2 Coulomb**, und zwar nach etwa 1,6 Sekunden.`, insight: r`Am vollsten ist der Speicher genau dann, wenn der Strom 0 ist. Danach kehrt er um und fließt wieder hinaus. Das kennst du: Wo die Ableitung 0 ist, liegt der Gipfel.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Integriere \(8x^3\).`, 1, [r`\int 8x^3\,dx`, r`8\cdot\frac{x^4}{4}+C`, r`2x^4+C`]),
    faded('Zwei Zeilen fehlen', r`Integriere \(9x^2+6x-5\).`, 2, [r`\int(9x^2+6x-5)\,dx`, r`9\cdot\frac{x^3}{3}+6\cdot\frac{x^2}{2}-5x+C`, r`3x^3+3x^2-5x+C`]),
    faded('Zwei Zeilen fehlen, mit Bruch', r`Integriere \(\frac{4}{x}-\frac{10}{x^3}\) für \(x>0\).`, 2, [r`\int(\frac{4}{x}-10x^{-3})\,dx`, r`4\ln|x|-10\cdot\frac{x^{-2}}{-2}+C`, r`4\ln|x|+\frac{5}{x^2}+C`], { x: 'R+' }),
  ],
  quiz: quiz(
    [r`Durch welche Zahl teilst du beim Integrieren von \(x^6\)?`, r`7`, r`6+1=7`, r`7`],
    [r`Eine Stammfunktion von \(\sin x\) ist …`, r`-\cos x`, '', r`? −cos x / cos x / −sin x`],
    [r`\(F'(x)=2x\) und \(F(0)=3\). Wie groß ist \(F(5)\)?`, r`28`, r`5^2+3=28`, r`28`],
    [r`Welche Funktion hat die Stammfunktion \(\ln|x|\)?`, r`\frac{1}{x}`, '', r`? 1/x / 1/x² / eˣ`],
    [r`Zufluss \(6t\) Liter je Minute, leerer Tank. Wie viele Liter sind es nach 3 Minuten?`, r`27`, r`3\cdot 3^2=27`, r`27`],
  ),
  summary: [
    box(r`\int x^n\,dx=\frac{x^{n+1}}{n+1}+C`, r`\int\frac{1}{x}\,dx=\ln|x|+C\quad\int e^x\,dx=e^x+C`, r`\int\cos x\,dx=\sin x+C\quad\int\sin x\,dx=-\cos x+C`),
    ol('Als Potenz schreiben.', 'Eins drauf, dann durch die neue Hochzahl.', '+ C anhängen und zur Probe ableiten.'),
  ],
});
