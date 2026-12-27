/** Themenkarte Substitution: erst linear, dann allgemein. */
import { analogy, box, faded, h, law, life, ol, p, quiz, sec, sheet, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { IT, itLaw as L, itSkill as S } from '../ids';

const r = String.raw;

export const SUBSTITUTION_SHEET = sheet({
  id: 'it/substitution',
  moduleId: IT,
  title: 'Substitution: das Innere umbenennen',
  icon: '🎁',
  minutes: 14,
  skills: [S('linear'), S('substitution')],
  lead: r`Steckt eine Funktion in einer anderen, half beim Ableiten die Kettenregel. Jetzt brauchst du sie rückwärts. Im einfachsten Fall genügt es, durch eine Zahl zu teilen. Im allgemeinen Fall gibst du dem Inneren einen kurzen Namen, und aus einem schwierigen Integral wird ein leichtes.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Das Geschenk auspacken',
        r`Vor dir liegt ein verpacktes Geschenk mit Schleife. Du willst wissen, was drin ist. Mit Papier und Band darum lässt sich nichts anfangen, also nimmst du beides **zusammen** ab: Die Schleife hält das Papier, das eine geht nur mit dem anderen. Dann beschäftigst du dich mit dem Inhalt. Am Ende packst du alles wieder so ein, wie es war, damit niemand etwas merkt.`,
        [
          ['Geschenkpapier', r`das Innere \(g(x)\), kurz u`],
          ['Schleife', r`die innere Ableitung \(g'(x)\)`],
          ['beides zusammen abnehmen', r`\(g'(x)\,dx\) wird zu \(du\)`],
          ['wieder einpacken', r`u durch \(g(x)\) ersetzen`],
        ],
        r`Fehlt die Schleife, bekommst du das Papier nicht ab. Genauso ist es hier: Steht die innere Ableitung nicht als Faktor da, klappt die Substitution nicht.`,
      ),
      p(r`**Das musst du schon können:** die Kettenregel, siehe [[df/product-chain|Produkt- und Kettenregel]], und die Grundintegrale, siehe [[it/anti|Vom Zufluss zur Menge]].`),
    ]),
    sec('linear', 'Innen steht nur ax + b', [
      p(r`Wie integrierst du \((2x+1)^3\)? Ein erster Versuch: \((2x+1)^4\). Leite ihn ab: \(4(2x+1)^3\cdot 2\). Das ist achtmal zu viel. Vier kommt von der Hochzahl, zwei von der Klammer. Also teilst du durch beides.`),
      law(r`\int f(ax+b)\,dx=\frac{1}{a}\cdot F(ax+b)+C`, L('linear'), undefined, r`\int(2x+1)^3\,dx=\frac{(2x+1)^4}{8}+C`),
      steps(r`\((2x+1)^3\)`, [r`\int(2x+1)^3\,dx`, r`\frac{1}{2}\cdot\frac{(2x+1)^4}{4}+C # Klammer bleibt, durch 2 und durch 4`, r`\frac{(2x+1)^4}{8}+C`]),
      table(['Aufgabe', 'Ergebnis'], [r`\(e^{3x}\)`, r`\(\frac{1}{3}e^{3x}+C\)`], [r`\(\cos(5x-2)\)`, r`\(\frac{1}{5}\sin(5x-2)+C\)`], [r`\(\frac{1}{4x+1}\)`, r`\(\frac{1}{4}\ln|4x+1|+C\)`], [r`\(e^{-x}\)`, r`\(-e^{-x}+C\)`]),
      tip(r`Vorwärts mal, rückwärts durch. Beim Ableiten kommt die innere Zahl als Faktor dazu, beim Integrieren teilst du durch sie. Auch durch −1.`),
      warn(r`Das klappt nur, wenn innen \(ax+b\) steht. Bei \((x^2+1)^3\) darfst du nicht einfach durch \(2x\) teilen. Dort multiplizierst du aus oder brauchst den nächsten Abschnitt.`),
    ], S('linear')),
    sec('sub', 'Das Innere heißt u', [
      p(r`Schau dir \(\int 2x\cdot e^{x^2}\,dx\) an. Innen steht \(x^2\), und daneben steht seine Ableitung \(2x\). Das ist kein Zufall, sondern das Zeichen für eine Substitution.`),
      p(r`Nenne \(u=x^2\). Die Ableitung ist \(\frac{du}{dx}=2x\), und so umgestellt bekommst du \(du=2x\,dx\). Genau dieses Stück steht im Integral.`),
      steps(r`\(2x\cdot e^{x^2}\)`, [r`\int 2x\cdot e^{x^2}\,dx`, r`→ \int e^u\,du # u = x², du = 2x dx`, r`→ e^u+C # ganz einfach`, r`→ e^{x^2}+C # u wieder ersetzt`]),
      law(r`\int f(g(x))\cdot g'(x)\,dx=\int f(u)\,du`, L('substitution'), undefined, r`\int 2x\cdot e^{x^2}\,dx=e^{x^2}+C`),
      h('Wenn nur eine Zahl fehlt'),
      p(r`Bei \(\int x\cdot e^{x^2}\,dx\) steht nur \(x\,dx\) da, also die Hälfte von \(du\). Das ist nicht schlimm: Schreib \(x\,dx=\frac{1}{2}du\) und zieh das ½ vor das Integral. Heraus kommt \(\frac{1}{2}e^{x^2}+C\).`),
      warn(r`Eine fehlende **Zahl** kannst du ausgleichen, ein fehlendes **x** nicht. Bleibt nach dem Ersetzen ein x übrig, war es das falsche u oder die falsche Methode.`),
    ], S('substitution')),
    sec('bounds', 'Mit Grenzen: gleich mit umrechnen', [
      p(r`Die Grenzen gehören zu x. Rechnest du mit u, dann rechne auch sie um. Dafür musst du u am Ende nicht wieder ersetzen.`),
      steps(r`\(x\cdot(x^2+1)^2\) von 0 bis 2, mit \(u=x^2+1\)`, [r`\int_0^2x\cdot(x^2+1)^2\,dx`, r`\frac{1}{2}\cdot\int_1^5u^2\,du # unten 0² + 1 = 1, oben 2² + 1 = 5`, r`\frac{1}{2}\cdot\frac{5^3-1^3}{3}`, r`\frac{62}{3}`]),
    ], S('substitution')),
    sec('see', 'Woran erkennst du das richtige u?', [
      table(['Du siehst', 'u ist', 'du bringt'], [r`\(x\cdot\sqrt{x^2+4}\)`, r`\(x^2+4\)`, r`\(2x\,dx\)`], [r`\(\frac{x}{x^2+3}\)`, r`\(x^2+3\)`, r`\(2x\,dx\)`], [r`\(\sin^2 x\cdot\cos x\)`, r`\(\sin x\)`, r`\(\cos x\,dx\)`], [r`\(\frac{\ln x}{x}\)`, r`\(\ln x\)`, r`\(\frac{1}{x}\,dx\)`]),
      p(r`Steht im Zähler die Ableitung des Nenners, darfst du es sofort hinschreiben: Es wird ln vom Nenner. Aus \(\frac{2x}{x^2+3}\) wird \(\ln(x^2+3)+C\).`),
    ], S('substitution')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\int e^{2x}\,dx=2e^{2x}+C`, r`\int e^{2x}\,dx=2e^{2x}+C`, r`Malgenommen wird beim Ableiten. Beim Integrieren teilst du.`, r`\int e^{2x}\,dx=\frac{1}{2}e^{2x}+C`),
      wrong(r`\int x\cdot e^{x^2}\,dx=e^{x^2}+C`, r`\int x\cdot e^{x^2}\,dx=e^{x^2}+C`, r`Leite rechts ab: \(2x\cdot e^{x^2}\), doppelt so viel. Das ½ aus du fehlt.`, r`\int x\cdot e^{x^2}\,dx=\frac{1}{2}e^{x^2}+C`),
      ul(r`Die alten Grenzen stehen lassen, obwohl schon mit u gerechnet wird.`, r`Am Ende vergessen, u wieder zu ersetzen.`, r`\(dx\) einfach durch \(du\) ersetzen, ohne die Ableitung zu beachten.`),
    ]),
  ],
  everyday: [
    life({ icon: '🍵', title: 'Wie viel kühler ist der Tee?', situation: r`Frischer Tee verliert am Anfang schnell Wärme, dann immer langsamer: nach t Minuten noch \(7e^{-0{,}1t}\) Grad je Minute. Eingeschenkt wurde er mit 90 °C. Kannst du nach 5 Minuten trinken? Angenehm sind höchstens 60 °C.`, model: r`Der Verlust ist \(\int_0^57e^{-0{,}1t}\,dt\). Innen steht \(-0{,}1t\), also durch −0,1 teilen: Stammfunktion \(-70e^{-0{,}1t}\).`, calc: { 'Verlust': [r`\int_0^57e^{-0{,}1t}\,dt`, r`-70e^{-0{,}5}+70 # # 27.5`] }, numbers: [r`90-(70-70e^{-0.5}) # 62.5`], result: r`Der Tee hat **27,5 Grad** verloren und ist noch **62,5 °C** heiß. Eine Minute musst du noch warten.`, insight: r`Teilen durch 0,1 ist mal 10. Aus 7 Grad je Minute werden deshalb insgesamt höchstens 70 Grad Verlust. Dann hat der Tee 20 °C, also Zimmertemperatur. Prüf so immer, ob eine Formel zur Wirklichkeit passt.` }),
    life({ icon: '🎠', title: 'Wie hoch schwingt die Schaukel?', situation: r`Auf einer großen Schiffschaukel ist das Tempo \(3\cos(0{,}5t)\) Meter je Sekunde. Bei \(t=0\) saust sie unten durch, bei \(t=\pi\) steht sie kurz still. Welche Strecke hat sie bis dahin zurückgelegt?`, model: r`Weg ist das Integral des Tempos. Innen steht \(0{,}5t\), also durch 0,5 teilen, das ist mal 2.`, calc: [r`\int_0^{\pi}3\cos(0{,}5t)\,dt`, r`6\sin(\frac{\pi}{2})-6\sin(0)`, r`6`], result: r`Sie ist **6 Meter** auf ihrem Bogen gefahren.`, insight: r`Ohne das Teilen käme 1,5 oder 3 heraus. Die langsame Schwingung mit 0,5 dauert doppelt so lange, also kommt auch doppelt so viel Weg zusammen. So merkst du dir, in welche Richtung der Faktor geht.` }),
    life({ icon: '⛈️', title: 'Der kurze Schauer', situation: r`Ein Schauer schwillt schnell an und ist bald vorbei. Die Regenmenge ist \(10t\cdot e^{-t^2}\) Millimeter je Stunde, t in Stunden. Die Wetter-App zeigt, wie viel in den ersten 2 Stunden gefallen ist. Was muss dort stehen?`, model: r`\(u=t^2\), \(du=2t\,dt\), also \(10t\,dt=5\,du\). Neue Grenzen: 0 und 4.`, calc: [r`\int_0^210t\cdot e^{-t^2}\,dt`, r`5\cdot\int_0^4e^{-u}\,du`, r`5-5e^{-4} # # 4.91`], result: r`Etwa **4,9 Millimeter**, also knapp 5 Liter je Quadratmeter.`, insight: r`Mehr als 5 werden es auch in hundert Stunden nicht. In den ersten zwei Stunden ist praktisch alles gefallen. Ohne den Faktor t wäre das Integral übrigens gar nicht so einfach zu lösen, das ist die berühmte Glockenkurve.` }),
  ],
  engineering: [
    life({ icon: '☀️', title: 'Ertrag einer Solaranlage', situation: r`Eine kleine Balkonanlage liefert von Sonnenaufgang bis Sonnenuntergang \(600\sin(\frac{\pi t}{12})\) Watt, t von 0 bis 12 Stunden. Wie viele Wattstunden kommen am Tag zusammen?`, model: r`Innen steht \(\frac{\pi}{12}t\). Durch \(\frac{\pi}{12}\) teilen heißt mal \(\frac{12}{\pi}\).`, calc: [r`\int_0^{12}600\sin(\frac{\pi t}{12})\,dt`, r`600\cdot\frac{12}{\pi}\cdot(-\cos(\pi)+\cos(0))`, r`\frac{14400}{\pi} # # 4584`], result: r`Rund **4580 Wh**, also gut **4,5 kWh** am Tag.`, insight: r`Die volle Leistung mal 12 Stunden wären 7200 Wh. Der Sinusbogen schafft 64 % davon. Diese Zahl kennst du schon vom Mittelwert des Sinusbogens.` }),
    life({ icon: '⛵', title: 'Das Boot läuft aus', situation: r`Ein Motorboot stellt den Motor ab und gleitet weiter. Das Wasser bremst es, sein Tempo ist \(\frac{12}{3t+1}\) Meter je Sekunde. Der Steg ist 10 Meter entfernt. Erreicht das Boot ihn in 5 Sekunden?`, model: r`Weg ist das Integral. Innen im Nenner steht \(3t+1\), also ein Drittel von ln.`, calc: [r`\int_0^5\frac{12}{3t+1}\,dt`, r`4\ln(16)-4\ln(1)`, r`4\ln(16) # # 11.09`], result: r`Ja, es ist nach 5 Sekunden schon **11 Meter** weit.`, insight: r`Der Logarithmus wächst ohne Grenze. Nach dieser Formel käme das Boot also beliebig weit. In Wirklichkeit kommt bei ganz kleinem Tempo eine andere Bremskraft dazu. Jedes Modell gilt nur in seinem Bereich.` }),
    life({ icon: '🧲', title: 'Arbeit gegen einen Magneten', situation: r`Ein Schlitten wird 4 cm von einem Magneten weggezogen. Die Kraft in Zugrichtung ist \(\frac{100x}{x^2+9}\) Newton, x in Zentimetern. Der Antrieb soll passend gewählt werden. Wie viel Arbeit ist nötig?`, model: r`\(u=x^2+9\), \(du=2x\,dx\), also \(100x\,dx=50\,du\). Neue Grenzen: 9 und 25.`, calc: [r`\int_0^4\frac{100x}{x^2+9}\,dx`, r`50\cdot\int_9^{25}\frac{1}{u}\,du`, r`50\ln(25)-50\ln(9)`, r`50\ln(\frac{25}{9}) # # 51.1`], result: r`Rund **51 Ncm**, das ist etwa ein halbes Joule.`, insight: r`Sobald du siehst, dass der Zähler bis auf eine Zahl die Ableitung des Nenners ist, kannst du die Mittelzeilen weglassen. Die Zahl davor ist immer Zählerzahl durch 2.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Integriere \((3x-1)^4\).`, 1, [r`\int(3x-1)^4\,dx`, r`\frac{1}{3}\cdot\frac{(3x-1)^5}{5}+C`, r`\frac{(3x-1)^5}{15}+C`]),
    faded('Zwei Zeilen fehlen', r`\(3x^2\cdot(x^3+1)\) von 0 bis 2, mit \(u=x^3+1\).`, 2, [r`\int_0^23x^2\cdot(x^3+1)\,dx`, r`\int_1^9u\,du # neue Grenzen`, r`\frac{9^2-1^2}{2}`, r`40`]),
    faded('Zwei Zeilen fehlen, mit Vorzahl', r`\(\frac{6x}{x^2+1}\) von 0 bis 3, mit \(u=x^2+1\).`, 2, [r`\int_0^3\frac{6x}{x^2+1}\,dx`, r`3\cdot\int_1^{10}\frac{1}{u}\,du`, r`3\ln(10)`]),
  ],
  quiz: quiz(
    [r`Welche Zahl kommt bei \(\int e^{5x}\,dx\) vor die e-Funktion?`, r`\frac{1}{5}`, '', r`1/5`],
    [r`Was ist u bei \(\int 2x\cdot\cos(x^2)\,dx\)?`, r`x^2`, '', r`? x² / 2x / cos x`],
    [r`\(u=x^2+1\). Die obere Grenze für x ist 3. Wie heißt sie für u?`, r`10`, r`3^2+1=10`, r`10`],
    [r`\(\int_0^1 e^{2x}\,dx\) ist \(k\cdot(e^2-1)\). Wie groß ist k?`, r`\frac{1}{2}`, r`\int_0^1e^{2x}\,dx=\frac{1}{2}(e^2-1)`, r`1/2`],
    [r`Bei \(\int x^2\cdot e^{x^2}\,dx\) mit \(u=x^2\) bleibt ein x übrig. Was heißt das?`, r`\text{Die Substitution klappt so nicht}`, '', r`? Die Substitution klappt so nicht / x vor das Integral ziehen / x weglassen`],
  ),
  summary: [
    box(r`\int f(ax+b)\,dx=\frac{1}{a}F(ax+b)+C`, r`u=g(x),\quad du=g'(x)\,dx`, r`\text{Grenzen mit umrechnen}`),
    ol('Inneres suchen, dessen Ableitung daneben steht.', 'du aufschreiben, fehlende Zahl ausgleichen.', 'Integrieren, u ersetzen, Probe durch Ableiten.'),
  ],
});
