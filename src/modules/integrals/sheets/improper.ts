/** Themenkarte Uneigentliche Integrale. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { IT, itLaw as L, itSkill as S } from '../ids';

const r = String.raw;

export const IMPROPER_SHEET = sheet({
  id: 'it/improper',
  moduleId: IT,
  title: 'Unendlich lang, aber nicht unendlich groß',
  icon: '♾️',
  minutes: 10,
  skills: [S('improper')],
  lead: r`Ein Streifen reicht nach rechts bis ins Unendliche. Muss seine Fläche dann nicht auch unendlich sein? Nein, nicht wenn er schnell genug schmaler wird. Das klingt nach Philosophie, ist aber ganz praktisch: Jeder Akku, der sich entlädt, und jedes Pendel, das ausschwingt, rechnet genau so.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Die Tafel Schokolade, die nie ausgeht',
        r`Du isst heute eine halbe Tafel. Morgen die Hälfte vom Rest, übermorgen wieder die Hälfte vom Rest, und so weiter. Du kannst **jeden Tag bis in alle Ewigkeit** ein Stück essen. Trotzdem hast du am Ende nie mehr als **eine** Tafel gegessen. Unendlich viele Tage, aber eine feste Menge. Isst du dagegen jeden Tag ein kleines Stück, das immer gleich groß ist, brauchst du unendlich viel Schokolade.`,
        [
          ['die Stücke werden schnell kleiner', 'die Fläche bleibt endlich'],
          ['alle Tage zusammen', r`\(\int_a^{\infty}\)`],
          ['eine Tafel', 'der Grenzwert'],
          ['jeden Tag gleich viel', 'die Fläche wächst über jede Grenze'],
        ],
        r`Bei der Schokolade sind es einzelne Tage, also eine Reihe. Beim Integral geht es ohne Sprünge weiter. Das Ergebnis verhält sich aber gleich.`,
      ),
      p(r`**Das musst du schon können:** ein bestimmtes Integral ausrechnen, siehe [[it/definite|Integral mit Grenzen]], und was „läuft gegen“ heißt, siehe [[sq/limits|Grenzwerte]].`),
    ]),
    sec('infinite', 'Die obere Grenze ist unendlich', [
      p(r`Unendlich kannst du nicht einsetzen. Also nimmst du eine gewöhnliche Grenze b, rechnest wie immer und schaust dann, was passiert, wenn b **immer größer** wird.`),
      steps(r`\(\frac{1}{x^2}\) von 1 bis b`, [r`\int_1^b\frac{1}{x^2}\,dx`, r`-\frac{1}{b}-(-\frac{1}{1}) # Stammfunktion −1/x`, r`1-\frac{1}{b}`], { b: 'R+' }),
      table(['b', 'Fläche von 1 bis b'], ['10', '0,9'], ['100', '0,99'], ['1000', '0,999']),
      p(r`Die Fläche nähert sich der 1 und kommt nie darüber. Also schreibt man \(\int_1^{\infty}\frac{1}{x^2}\,dx=1\).`),
      show(r`\int_a^{\infty}f(x)\,dx=\lim_{b\to\infty}\int_a^b f(x)\,dx`, L('improper')),
    ], S('improper')),
    sec('which', 'Endlich oder nicht?', [
      p(r`Mach dasselbe mit \(\frac{1}{x}\). Die Stammfunktion ist \(\ln x\), die Fläche bis b ist also \(\ln b\). Der Logarithmus wächst langsam, aber er hört nie auf. Diese Fläche ist unendlich groß.`),
      table(['Funktion', 'ab 1 bis unendlich', 'warum'], [r`\(\frac{1}{x^3}\)`, r`\(\frac{1}{2}\)`, 'fällt schnell'], [r`\(\frac{1}{x^2}\)`, '1', 'fällt schnell genug'], [r`\(\frac{1}{x}\)`, 'unendlich', 'gerade zu langsam'], [r`\(\frac{1}{\sqrt{x}}\)`, 'unendlich', 'viel zu langsam']),
      p(r`Bei \(\frac{1}{x^n}\) ist die Grenze genau **n = 1**: Ist die Hochzahl größer als 1, bleibt die Fläche endlich. Die e-Funktion \(e^{-x}\) fällt schneller als jede Potenz, da klappt es immer.`),
      warn(r`Dass die Kurve gegen 0 geht, genügt nicht. Auch \(\frac{1}{x}\) geht gegen 0, und trotzdem ist die Fläche unendlich.`),
    ], S('improper')),
    sec('exp', 'Der wichtigste Fall: die e-Funktion', [
      steps(r`\(6e^{-2x}\) von 0 bis b`, [r`\int_0^b6e^{-2x}\,dx`, r`-3e^{-2b}-(-3e^0)`, r`3-3e^{-2b}`], { b: 'R+' }),
      p(r`Für großes b verschwindet \(e^{-2b}\), es bleibt 3. Das geht auch ohne Rechnung: **Zahl vorn durch Zahl im Exponenten**, hier 6 durch 2.`),
      show(r`\int_0^{\infty}k\cdot e^{-ax}\,dx=\frac{k}{a}`, L('improper')),
      h('Wenn die Kurve nach oben schießt'),
      p(r`Auch das gibt es: \(\frac{1}{\sqrt{x}}\) wird bei 0 unendlich **hoch**. Du beginnst dann bei einer kleinen Zahl a statt bei 0 und lässt a gegen 0 gehen.`),
      steps(r`\(\frac{1}{\sqrt{x}}\) von a bis 9`, [r`\int_a^9\frac{1}{\sqrt{x}}\,dx`, r`2\sqrt{9}-2\sqrt{a}`, r`6-2\sqrt{a} # für a gegen 0 bleibt 6`], { a: 'R+' }),
    ], S('improper')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\int_1^{\infty}\frac{1}{x^2}\,dx=\infty`, r`1-\frac{1}{1000}=1000`, r`Bis 1000 sind es erst 0,999. Unendlich lang heißt nicht unendlich groß.`, r`1-\frac{1}{1000}=\frac{999}{1000}`, undefined, r`\int_1^{\infty}\frac{1}{x^2}\,dx=1`),
      ul(r`∞ wie eine Zahl einsetzen und damit rechnen. Nimm b und lass es wachsen.`, r`Aus „geht gegen 0“ schließen, dass die Fläche endlich ist.`, r`Über eine Stelle hinwegintegrieren, an der die Kurve ins Unendliche schießt, etwa \(\frac{1}{x^2}\) von −1 bis 1. Da kommt Unsinn heraus.`),
    ]),
  ],
  everyday: [
    life({ icon: '🚰', title: 'Der nachtropfende Schlauch', situation: r`Du drehst den Gartenschlauch zu, aber er tropft nach: Am Anfang sind es 6 Milliliter je Minute, dann immer weniger, \(6e^{-0{,}5t}\). Passt alles in einen kleinen Becher mit 20 ml, auch wenn du ihn über Nacht stehen lässt?`, model: r`Alles, was je kommt: \(\int_0^{\infty}6e^{-0{,}5t}\,dt\). Bis zur Zeit b sind es \(12-12e^{-0{,}5b}\).`, calc: { 'Insgesamt': [r`\frac{6}{0{,}5}`, r`12`], 'Nach 6 Minuten schon': [r`12-12e^{-3} # # 11.4`] }, result: r`Mehr als **12 ml** werden es nie. Der Becher reicht.`, insight: r`Nach 6 Minuten sind schon 95 % heraus. „Unendlich lange“ bedeutet in der Praxis oft nur: ein paar Minuten warten, der Rest ist nicht mehr messbar.` }),
    life({ icon: '📞', title: 'Wie lange hängst du in der Warteschleife?', situation: r`Eine Hotline gibt an, dass man im Mittel 5 Minuten wartet. Die Wartezeit hat dann die Dichte \(0{,}2e^{-0{,}2t}\). Du hast 10 Minuten bis zum Bus. Wie groß ist die Wahrscheinlichkeit, dass du dann noch in der Schleife bist?`, model: r`Die Fläche ab 10 ist \(\int_{10}^{\infty}0{,}2e^{-0{,}2t}\,dt=e^{-0{,}2\cdot 10}\).`, calc: { 'Alle Möglichkeiten zusammen': [r`\frac{0{,}2}{0{,}2}`, r`1`], 'Länger als 10 Minuten': [r`e^{-0{,}2\cdot 10}`, r`e^{-2} # # 0.135`] }, result: r`Mit **13,5 %** verpasst du den Bus.`, insight: r`Zusammen ergeben alle Wahrscheinlichkeiten 1, obwohl die Wartezeit theoretisch beliebig lang sein kann. Bei der Normalverteilung ist es genauso: Auch die Glockenkurve läuft nach beiden Seiten bis ins Unendliche.` }),
    life({ icon: '🎨', title: 'Ein Zaun ohne Ende', situation: r`Ein Künstler plant einen Zaun, der nie aufhört. In x Metern Entfernung ist er \(\frac{2}{x^2}\) Meter hoch, los geht es bei \(x=1\). Sein Kollege schlägt \(\frac{2}{x}\) vor, das sieht fast gleich aus. Für wen reicht eine Dose Farbe für 5 m²?`, model: r`Flächen bis zur Stelle b: \(2-\frac{2}{b}\) beim ersten, \(2\ln b\) beim zweiten.`, calc: { 'Erster Zaun bis 1000 m': [r`2-\frac{2}{1000}`, r`1{,}998`], 'Zweiter Zaun bis 1000 m': [r`2\ln(1000) # # 13.8`] }, result: r`Der erste Zaun hat insgesamt nur **2 m²**. Für den zweiten reicht keine Farbe der Welt.`, insight: r`Am Anfang sieht man kaum einen Unterschied, bei 2 Metern ist der eine 50 cm und der andere 1 m hoch. Es kommt nicht auf den Anfang an, sondern darauf, wie es weit draußen weitergeht.` }),
  ],
  engineering: [
    life({ icon: '🔋', title: 'Wie viel Ladung steckt im Kondensator?', situation: r`Beim Entladen eines Kondensators misst du den Strom: am Anfang 0,02 Ampere, dann \(0{,}02e^{-4t}\), t in Sekunden. Daraus sollst du bestimmen, wie viel Ladung er hatte, ohne ihn aufzuschrauben.`, model: r`Alles, was je herausfließt, war vorher drin: \(\int_0^{\infty}0{,}02e^{-4t}\,dt\).`, calc: [r`\frac{0{,}02}{4}`, r`0{,}005`], result: r`Er enthielt **0,005 Coulomb**, das sind 5 Millicoulomb.`, insight: r`Praktisch genügt es, 1 bis 2 Sekunden zu messen, dann sind über 98 % erfasst. Teilst du die Ladung durch die Spannung, hast du die Kapazität. So arbeiten einfache Messgeräte dafür.` }),
    life({ icon: '🚀', title: 'Einmal ganz weg von der Erde', situation: r`Je weiter eine Sonde weg ist, desto schwächer zieht die Erde. Misst du die Entfernung r in Erdradien, braucht man je Kilogramm \(\frac{62{,}6}{r^2}\) Megajoule je Erdradius. Wie viel Energie kostet es, ein Kilogramm vom Boden (\(r=1\)) beliebig weit weg zu bringen?`, model: r`\(\int_1^{\infty}\frac{62{,}6}{r^2}\,dr\). Bis zur Entfernung b sind es \(62{,}6-\frac{62{,}6}{b}\).`, calc: { 'Bis 10 Erdradien': [r`62{,}6-\frac{62{,}6}{10}`, r`56{,}34`], 'Bis 1000 Erdradien': [r`62{,}6-\frac{62{,}6}{1000}`, r`62{,}5374`] }, numbers: [r`\sqrt{2\cdot 62600000} # 11189`], result: r`Nie mehr als **62,6 Megajoule** je Kilogramm. Das entspricht einem Start mit rund 11,2 km/s.`, insight: r`Weil die Fläche endlich ist, kann man der Erde überhaupt entkommen. Würde die Anziehung nur mit \(\frac{1}{r}\) nachlassen, käme keine Rakete je davon.` }),
    life({ icon: '☢️', title: 'Gesamtdosis nach einem Zwischenfall', situation: r`Eine schwach strahlende Probe gibt am ersten Tag etwa 8 Mikrosievert ab, die Rate fällt mit \(8e^{-0{,}1t}\) je Tag. Der Strahlenschutz fragt: Wie viel bekäme jemand insgesamt ab, der immer danebensteht, und wie viel davon in den ersten 10 Tagen?`, model: r`Insgesamt \(\frac{8}{0{,}1}\). In 10 Tagen \(80-80e^{-1}\).`, calc: { 'Insgesamt': [r`\frac{8}{0{,}1}`, r`80`], 'In 10 Tagen': [r`\int_0^{10}8e^{-0{,}1t}\,dt`, r`80-80e^{-1} # # 50.6`] }, result: r`Insgesamt **80 Mikrosievert**, davon **51** in den ersten zehn Tagen.`, insight: r`Es lohnt sich also, die ersten Tage Abstand zu halten. Zum Vergleich: Ein Flug von Frankfurt nach New York bringt etwa 50 Mikrosievert.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`\(\frac{8}{x^2}\) von 2 bis b.`, 1, [r`\int_2^b\frac{8}{x^2}\,dx`, r`-\frac{8}{b}+\frac{8}{2}`, r`4-\frac{8}{b} # für großes b bleibt 4`], { b: 'R+' }),
    faded('Zwei Zeilen fehlen', r`\(e^{-3x}\) von 0 bis b.`, 2, [r`\int_0^be^{-3x}\,dx`, r`-\frac{1}{3}e^{-3b}+\frac{1}{3}e^0`, r`\frac{1}{3}-\frac{1}{3}e^{-3b} # für großes b bleibt 1/3`], { b: 'R+' }),
    faded('Zwei Zeilen fehlen, Rand bei 0', r`\(\frac{3}{\sqrt{x}}\) von a bis 4.`, 2, [r`\int_a^4\frac{3}{\sqrt{x}}\,dx`, r`6\sqrt{4}-6\sqrt{a}`, r`12-6\sqrt{a} # für a gegen 0 bleibt 12`], { a: 'R+' }),
  ],
  quiz: quiz(
    [r`Wie groß ist \(\int_0^{\infty}10e^{-5x}\,dx\)?`, r`2`, r`\frac{10}{5}=2`, r`2`],
    [r`Welche Fläche ab 1 ist unendlich groß?`, r`\text{die unter 1/x}`, '', r`? die unter 1/x / die unter 1/x² / die unter 1/x³`],
    [r`Wie groß ist \(\int_3^{\infty}\frac{12}{x^2}\,dx\)?`, r`4`, r`\frac{12}{3}=4`, r`4`],
    [r`Alle Wahrscheinlichkeiten zusammen, also die ganze Fläche unter einer Dichte, sind …`, r`1`, '', r`1`],
    [r`Ab welcher Hochzahl n bleibt die Fläche unter \(\frac{1}{x^n}\) endlich?`, r`n>1`, '', r`? n > 1 / n > 0 / n > 2`],
  ),
  summary: [
    box(r`\int_1^{\infty}\frac{1}{x^n}\,dx=\frac{1}{n-1}\ (n>1)`, r`\int_0^{\infty}k\cdot e^{-ax}\,dx=\frac{k}{a}`, r`\frac{1}{x}:\ \text{gerade nicht mehr endlich}`),
    ol('Feste Grenze b statt ∞.', 'Ausrechnen wie immer.', 'b wachsen lassen: Was bleibt übrig?'),
  ],
});
