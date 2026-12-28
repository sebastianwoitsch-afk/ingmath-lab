/** Themenkarte Bestimmtes Integral: Streifen, Hauptsatz, Fläche. */
import { analogy, box, faded, h, law, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { IT, itLaw as L, itSkill as S } from '../ids';

const r = String.raw;

export const DEFINITE_SHEET = sheet({
  id: 'it/definite',
  moduleId: IT,
  title: 'Integral mit Grenzen: Wie viel kommt zusammen?',
  icon: '📊',
  minutes: 14,
  skills: [S('definite'), S('area'), S('odd-zero')],
  lead: r`Wie viel Wasser ist zwischen der zweiten und der fünften Minute geflossen? Wie groß ist eine Fläche mit krummem Rand? Beides ist dieselbe Rechnung. Du zerlegst in schmale Streifen und zählst zusammen. Und dann lernst du die Abkürzung, die dir das Zusammenzählen erspart.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Der Stromzähler im Keller',
        r`Im Haus gehen den ganzen Tag Geräte an und aus. Du könntest jede Minute aufschreiben, wie viel Strom gerade fließt, und alles zusammenzählen. Das wäre mühsam. Der Zähler im Keller macht es für dich. Willst du wissen, was am Samstag verbraucht wurde, liest du ihn zweimal ab: Samstag früh und Sonntag früh. **Neuer Stand minus alter Stand**, fertig. Was der Zähler vorher zeigte, ist egal.`,
        [
          ['Strom, der gerade fließt', r`\(f(x)\)`],
          ['Verbrauch jeder Minute zusammenzählen', 'Summe der Streifen'],
          ['Zählerstand', r`Stammfunktion \(F\)`],
          ['neuer Stand minus alter Stand', r`\(F(b)-F(a)\)`],
        ],
        r`Ein Stromzähler läuft meist nur vorwärts. Ein Integral zählt auch rückwärts, wenn die Kurve unter der x-Achse liegt. Mit einer Solaranlage auf dem Dach macht der Zähler das übrigens auch.`,
      ),
      p(r`**Das musst du schon können:** Stammfunktionen bilden, siehe [[it/anti|Vom Zufluss zur Menge]].`),
    ]),
    sec('strips', 'Aus Streifen wird Fläche', [
      p(r`Unter der Kurve \(x^2\) von 0 bis 3 liegt eine Fläche mit krummem Rand. Schneide sie in gleich breite Streifen und tu so, als wäre jeder ein Rechteck. Die Höhe misst du in der Mitte des Streifens.`),
      steps('Drei Streifen, jeder 1 breit', [r`0{,}5^2\cdot 1+1{,}5^2\cdot 1+2{,}5^2\cdot 1`, r`0{,}25+2{,}25+6{,}25`, r`8{,}75`]),
      table(['Streifen', 'Summe'], ['3', '8,75'], ['6', '8,9375'], ['30', '8,9975'], ['300', '8,999975']),
      p(r`Es läuft auf **9** zu. Diese Zahl ist das Integral. Das Zeichen \(\int\) ist ein lang gezogenes S wie Summe, und \(dx\) ist die winzige Breite eines Streifens.`),
      show(r`\int_0^3 x^2\,dx=9`, L('strips')),
      tip(r`Im Lab „Fläche aus immer schmaleren Streifen“ stellst du die Zahl der Streifen selbst ein und siehst, wie die Ecken verschwinden.`),
    ], S('definite')),
    sec('main', 'Die Abkürzung: der Hauptsatz', [
      p(r`Statt tausend Streifen brauchst du nur eine Stammfunktion. Lies sie an der oberen und an der unteren Grenze ab und zieh ab.`),
      law(r`\int_a^b f(x)\,dx=\left[F(x)\right]_a^b=F(b)-F(a)`, L('main'), undefined, r`\int_0^3 x^2\,dx=\frac{3^3}{3}-\frac{0^3}{3}`),
      steps(r`\(x^2\) von 0 bis 3`, [r`\int_0^3x^2\,dx`, r`\left[\frac{x^3}{3}\right]_0^3 # Stammfunktion, Grenzen daran`, r`\frac{3^3}{3}-\frac{0^3}{3} # oben minus unten`, r`9`]),
      p(r`Das + C lässt du hier weg. Es käme zweimal vor und würde sich beim Abziehen wegheben.`),
      h('Bei mehreren Summanden: Klammern!'),
      steps(r`\(2x-3\) von 1 bis 4`, [r`\int_1^4(2x-3)\,dx`, r`\left[x^2-3x\right]_1^4`, r`(4^2-3\cdot 4)-(1^2-3\cdot 1) # beide Klammern hinschreiben`, r`4-(-2)`, r`6`]),
      warn(r`Die untere Grenze 0 ergibt nicht immer 0. Bei \(e^x\) steht dort \(e^0=1\), bei \(\cos x\) auch 1.`),
    ], S('definite')),
    sec('rules', 'Drei nützliche Regeln', [
      ul(r`**Stückeln:** Von 1 bis 5 ist dasselbe wie von 1 bis 3 und dann von 3 bis 5.`, r`**Umdrehen:** Vertauschst du die Grenzen, dreht sich das Vorzeichen.`, r`**Nichts:** Von 4 bis 4 kommt immer 0 heraus, der Streifen hat keine Breite.`),
      steps('Gestückelt', [r`\int_1^52x\,dx`, r`\int_1^32x\,dx+\int_3^52x\,dx`, r`8+16`, r`24`]),
    ], S('definite')),
    sec('area', 'Integral oder Fläche?', [
      p(r`Liegt die Kurve **unter** der x-Achse, ist die Höhe negativ. Dann zählt auch der Streifen negativ. Bei \(x^3\) von −1 bis 1 hebt sich deshalb alles auf:`),
      steps('Das Integral', [r`\int_{-1}^{1}x^3\,dx`, r`\frac{1^4}{4}-\frac{(-1)^4}{4}`, r`0`]),
      p(r`Eine Fläche mit Farbe ausmalen kannst du trotzdem. Willst du sie wissen, **teile an der Nullstelle** und nimm jedes Stück positiv. Links kommt \(-\frac{1}{4}\) heraus, rechts \(\frac{1}{4}\), die Fläche ist also \(\frac{1}{4}+\frac{1}{4}=\frac{1}{2}\).`),
      show(r`A=\left|\int_a^n f(x)\,dx\right|+\left|\int_n^b f(x)\,dx\right|`, L('area')),
      table(['Gefragt ist', 'Du nimmst'], ['Wie viel ist am Ende da?', 'das Integral'], ['Wie weit bin ich vom Start weg?', 'das Integral'], ['Wie viele Kilometer bin ich gefahren?', 'die Fläche'], ['Wie viel Farbe brauche ich?', 'die Fläche']),
      tip(r`Ist der Bereich symmetrisch um 0 und hat die Funktion nur ungerade Hochzahlen, darfst du sofort 0 hinschreiben.`),
    ], S('area')),
    sec('odd-zero', 'Gleiche Grenzen: Die Hälfte streichen', [
      p(r`Du gräbst links ein Loch und schüttest mit der Erde rechts einen gleich großen Haufen auf. Insgesamt hat sich nichts geändert. Genau das passiert bei \(x^3\) von −2 bis 2: Links liegt die Kurve genauso weit unten wie rechts oben.`),
      p(r`Das gilt für alle **ungeraden** Hochzahlen und für \(\sin x\). Bei **geraden** Hochzahlen und bei \(\cos x\) sind beide Hälften gleich, du rechnest eine und verdoppelst.`),
      show(r`\int_{-a}^{a}\text{ungerade}\,dx=0`, L('odd-zero')),
      steps(r`\(x^3+3x^2\) von −2 bis 2`, [r`\int_{-2}^{2}(x^3+3x^2)\,dx`, r`2\cdot\int_0^2 3x^2\,dx # x³ fällt weg`, r`2\cdot 8`, r`16`]),
      warn(r`Prüf immer beides: die Grenzen und die Funktion. Von 0 bis 2 fällt nichts weg.`),
    ], S('odd-zero')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\int_1^3 2x\,dx=3^2`, r`\int_1^32x\,dx=3^2`, r`Das wäre die Fläche ab 0. Das Stück von 0 bis 1 gehört nicht dazu.`, r`\int_1^32x\,dx=3^2-1^2`),
      wrong(r`A=\int_{-1}^{1}x^3\,dx`, r`0=\frac{1}{2}`, r`Das Integral ist 0, die Fläche nicht. Teile an der Nullstelle.`, r`\frac{1}{4}+\frac{1}{4}=\frac{1}{2}`),
      ul(r`Untere minus obere Grenze rechnen. Dann stimmt nur das Vorzeichen nicht.`, r`Die Grenzen in f einsetzen statt in F.`, r`Bei mehreren Summanden die Klammer um den zweiten Teil vergessen.`),
    ]),
  ],
  everyday: [
    life({ icon: '🚿', title: 'Wie viel Wasser braucht die Dusche?', situation: r`Du drehst die Dusche in den ersten 2 Minuten langsam auf, der Durchfluss steigt von 0 gleichmäßig auf 12 Liter je Minute, also \(6t\). Danach läuft sie 3 Minuten voll. Ein Vollbad braucht 140 Liter. Was ist sparsamer?`, model: r`Erstes Stück: \(\int_0^2 6t\,dt\). Zweites Stück: ein Rechteck, 12 mal 3.`, calc: { 'Aufdrehen': [r`\int_0^26t\,dt`, r`3\cdot 2^2-3\cdot 0^2`, r`12`], 'Zusammen': [r`12+12\cdot 3`, r`48`] }, result: r`Die Dusche braucht **48 Liter**, nur ein Drittel eines Vollbads.`, insight: r`Das erste Stück ist ein Dreieck, das zweite ein Rechteck. Das hättest du auch ohne Integral gekonnt. Aber die Rechnung geht genauso, wenn du den Hahn ungleichmäßig aufdrehst.` }),
    life({ icon: '🚪', title: 'Ein Tor mit rundem Bogen streichen', situation: r`Das alte Scheunentor hat oben einen Bogen. Es ist unten 4 Meter breit und in der Mitte 4 Meter hoch. Der Rand folgt der Kurve \(4-x^2\), wenn x von der Mitte aus gemessen wird. Eine Dose Farbe reicht für 6 Quadratmeter. Wie viele Dosen brauchst du für einen Anstrich?`, model: r`Fläche von −2 bis 2 unter \(4-x^2\). Stammfunktion \(4x-\frac{x^3}{3}\).`, calc: [r`\int_{-2}^{2}(4-x^2)\,dx`, r`(4\cdot 2-\frac{2^3}{3})-(4\cdot(-2)-\frac{(-2)^3}{3})`, r`\frac{32}{3} # # 10.67`], result: r`Rund **10,7 m²**, also **2 Dosen**.`, insight: r`Der Kasten um das Tor ist 4 mal 4, also 16 m². Das Tor hat genau zwei Drittel davon. Das gilt für jeden Parabelbogen und ist eine prima Kontrolle ohne Rechnen.` }),
    life({ icon: '🚴', title: 'E-Bike: bergab laden, bergauf verbrauchen', situation: r`Dein E-Bike kann bergab Strom zurückgewinnen. Auf einer zweistündigen Tour ist die Leistung \(60t^2-60\) Watt, t in Stunden: Minus heißt Laden, Plus heißt Verbrauchen. Wie viel fehlt am Ende im Akku? Und wie viel Energie ist insgesamt durch die Leitungen gegangen?`, model: r`Nullstelle bei \(t=1\). Bilanz: ganzes Integral. Umsatz: beide Stücke positiv. Stammfunktion \(20t^3-60t\).`, calc: { 'Erste Stunde (laden)': [r`\int_0^1(60t^2-60)\,dt`, r`20-60`, r`-40`], 'Zweite Stunde': [r`\int_1^2(60t^2-60)\,dt`, r`(160-120)-(20-60)`, r`80`], 'Bilanz': [r`-40+80`, r`40`], 'Umsatz': [r`40+80`, r`120`] }, result: r`Im Akku fehlen **40 Wh**. Durch die Leitungen gingen **120 Wh**.`, insight: r`Für die Reichweite zählt die Bilanz. Für die Lebensdauer des Akkus zählt der Umsatz, denn jede Ladung und Entladung nutzt ihn ab. Zwei Fragen, zwei Zahlen, eine Kurve.` }),
  ],
  engineering: [
    life({ icon: '⚙️', title: 'Was fördert ein Kolbenhub?', situation: r`Eine Kolbenpumpe drückt nicht gleichmäßig. Während eines Hubs ist der Durchfluss \(3\sin t\) Liter je Sekunde, von \(t=0\) bis \(t=\pi\). Der Konstrukteur braucht die Menge je Hub, um den Schlauch auszulegen.`, model: r`Integral von \(3\sin t\) von 0 bis π. Stammfunktion \(-3\cos t\).`, calc: [r`\int_0^{\pi}3\sin(t)\,dt`, r`-3\cos(\pi)-(-3\cos(0))`, r`3+3`, r`6`], result: r`Jeder Hub fördert **6 Liter**.`, insight: r`Unter einem Bogen von sin x liegt genau die Fläche 2. Das lohnt sich zu merken, denn es kommt bei jedem Wechselstrom wieder vor. Beachte auch die untere Grenze: Sie liefert hier die Hälfte des Ergebnisses.` }),
    life({ icon: '🔋', title: 'Ladung beim Entladen', situation: r`Ein Kondensator entlädt sich über ein Lämpchen. Der Strom ist am Anfang 2 Ampere und klingt mit \(2e^{-t}\) ab, t in Sekunden. Wie viel Ladung ist nach einer Sekunde abgeflossen?`, model: r`Stammfunktion \(-2e^{-t}\), zur Probe ableiten: Minus mal minus ergibt plus.`, calc: [r`\int_0^12e^{-t}\,dt`, r`-2e^{-1}-(-2e^0)`, r`2-\frac{2}{e} # # 1.26`], result: r`Ungefähr **1,26 Coulomb** von insgesamt 2.`, insight: r`Nach einer Sekunde sind schon 63 % weg. Diese 63 % tauchen bei jedem Abklingvorgang auf, sobald die Zeit gleich der sogenannten Zeitkonstante ist.` }),
    life({ icon: '✂️', title: 'Verschnitt bei einer Wellenkante', situation: r`Ein Laser schneidet die Zierkante eines Blechs entlang der Kurve \(x^3-4x\), in Dezimetern, von −2 bis 2. Links liegt der Schnitt über der Mittellinie, rechts darunter. Wie viel Blech liegt zwischen Schnitt und Mittellinie?`, model: r`Nullstellen −2, 0 und 2. Zwei Stücke, die Stammfunktion ist \(\frac{x^4}{4}-2x^2\).`, calc: { 'Links': [r`\int_{-2}^{0}(x^3-4x)\,dx`, r`0-(4-8)`, r`4`], 'Rechts': [r`\int_0^2(x^3-4x)\,dx`, r`4-8`, r`-4`], 'Fläche': [r`4+4`, r`8`] }, result: r`Es sind **8 dm²**. Das Integral über alles wäre 0.`, insight: r`Eine CNC-Software, die nur das Integral bildet, würde hier „kein Material“ melden. Genau solche Fehler findet man, wenn man das Ergebnis mit einer Skizze vergleicht.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`\(3x^2\) von 1 bis 2.`, 1, [r`\int_1^23x^2\,dx`, r`2^3-1^3`, r`7`]),
    faded('Zwei Zeilen fehlen', r`\(4x+1\) von 0 bis 3.`, 2, [r`\int_0^3(4x+1)\,dx`, r`\left[2x^2+x\right]_0^3`, r`(18+3)-0`, r`21`]),
    faded('Drei Zeilen fehlen', r`Welche Fläche schließt \(x^2-9\) mit der x-Achse ein? Die Nullstellen sind −3 und 3, die Kurve liegt dazwischen unter der Achse. Zuerst das Integral:`, 3, [r`\int_{-3}^{3}(x^2-9)\,dx`, r`\left[\frac{x^3}{3}-9x\right]_{-3}^{3}`, r`(9-27)-(-9+27)`, r`-36 # die Fläche ist 36`]),
  ],
  quiz: quiz(
    [r`Wie groß ist \(\int_0^2 2x\,dx\)?`, r`4`, r`\int_0^22x\,dx=4`, r`4`],
    [r`\(\int_1^4 f(x)\,dx=7\). Wie groß ist \(\int_4^1 f(x)\,dx\)?`, r`-7`, '', r`-7`],
    [r`Wie groß ist \(\int_{-5}^{5}x^3\,dx\)?`, r`0`, r`\int_{-5}^{5}x^3\,dx=0`, r`0`],
    [r`Du willst wissen, wie viele Meter ein Rasenmäher insgesamt gefahren ist, vor und zurück. Was nimmst du?`, r`\text{die Fläche}`, '', r`? die Fläche / das Integral / die Ableitung`],
    [r`F(2) = 3 und F(6) = 11. Wie groß ist das Integral von f zwischen 2 und 6?`, r`8`, r`11-3=8`, r`8`],
  ),
  summary: [
    box(r`\int_a^b f(x)\,dx=F(b)-F(a)`, r`\text{unter der Achse zählt negativ}`, r`\text{Fläche: an den Nullstellen teilen}`),
    ol('Stammfunktion in eckige Klammern.', 'Oben einsetzen, unten einsetzen, abziehen.', 'Fläche gefragt? Vorher Nullstellen suchen.'),
  ],
});
