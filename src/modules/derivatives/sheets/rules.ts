/** Themenkarte Grundregeln: Potenz-, Faktor-, Summenregel, Grundableitungen. */
import { analogy, box, faded, h, life, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { DF, dfLaw as L, dfSkill as S } from '../ids';

const r = String.raw;
const X = { x: 'R+' as const };

export const RULES_SHEET = sheet({
  id: 'df/rules',
  moduleId: DF,
  title: 'Ableiten mit Regeln',
  icon: '🧰',
  minutes: 14,
  skills: [S('power'), S('sum'), S('elementary')],
  lead: r`Den kleinen Abstand h brauchst du ab jetzt nicht mehr. Andere haben die Arbeit einmal gemacht, und übrig geblieben sind ein paar kurze Regeln. Mit den dreien auf dieser Karte leitest du schon die meisten Funktionen in einer Zeile ab.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Der Werkzeugkasten',
        r`Eine Schraube kannst du mit den Fingern hineindrehen. Es geht, aber es dauert. Mit dem passenden Schraubendreher ist es eine Sache von Sekunden. Die Rechnung mit dem kleinen h sind die Finger: Sie klappt immer und zeigt, was wirklich passiert. Die Ableitungsregeln sind der Schraubendreher. Wichtig ist nur, das passende Werkzeug zu greifen.`,
        [
          ['mit den Fingern', 'Differenzenquotient mit h'],
          ['Schlitz, Kreuz, Sechskant', r`\(x^n\), Summe, \(e^x\)`],
          ['auf den Schraubenkopf schauen', 'erst die Bauart des Terms erkennen'],
          ['falscher Schraubendreher', r`Potenzregel bei \(e^x\)`],
        ],
        r`Ein falscher Schraubendreher rutscht ab, das merkst du. Eine falsche Regel liefert trotzdem ein Ergebnis. Deshalb lohnt ein kurzer Blick auf die Bauart.`,
      ),
      p(r`**So schreibt man es:** Ein Strich hinter der Klammer heißt „Ableitung von“, also \((x^2)'=2x\). In der App darfst du den Strich an jeder Klammer stehen lassen, die du noch nicht abgeleitet hast.`),
      p(r`**Das musst du schon können:** Brüche und Wurzeln als Potenz schreiben, siehe [[pr/powers|Potenzen]], und was eine Ableitung bedeutet, siehe [[df/rate|Änderungsrate]].`),
    ]),
    sec('power', 'Die Potenzregel', [
      p(r`Schau dir an, was herauskommt, wenn man es ausrechnet:`),
      table(['Funktion', r`\(x^2\)`, r`\(x^3\)`, r`\(x^4\)`, r`\(x^5\)`], ['Ableitung', r`\(2x\)`, r`\(3x^2\)`, r`\(4x^3\)`, r`\(5x^4\)`]),
      p(r`Das Muster: Die **Hochzahl kommt nach vorn**, und oben bleibt **eine weniger** stehen. Das gilt für jede Hochzahl.`),
      show(r`(x^n)'=n\cdot x^{n-1}`, L('power')),
      p(r`Zwei Sonderfälle merkst du dir einfach: \(x\) allein hat die Steigung **1** (es geht immer eins hinauf je Schritt), und eine Zahl allein hat die Steigung **0** (die Linie ist waagerecht).`),
      h('Brüche und Wurzeln'),
      p(r`Die Regel kennt nur Potenzen. Also schreibst du \(\frac{1}{x^2}\) und \(\sqrt{x}\) vorher um. Danach geht es wie immer.`),
      steps(r`\(\frac{1}{x^2}\) ableiten`, [r`\left(\frac{1}{x^2}\right)'`, r`\left(x^{-2}\right)' # als Potenz`, r`-2x^{-3} # Hochzahl nach vorn, −2 − 1 = −3`, r`-\frac{2}{x^3} # zurück als Bruch`], X),
      steps(r`\(\sqrt{x}\) ableiten`, [r`\left(\sqrt{x}\right)'`, r`\left(x^{\frac{1}{2}}\right)' # Wurzel ist hoch ½`, r`\frac{1}{2}x^{-\frac{1}{2}} # ½ − 1 = −½`, r`\frac{1}{2\sqrt{x}} # zurück als Wurzel`], X),
      warn(r`Bei negativen Hochzahlen heißt „eins weniger“: weiter weg von der Null. Aus −2 wird −3, nicht −1.`),
    ], S('power')),
    sec('sum', 'Faktoren und Summen', [
      p(r`Zwei Dinge machen das Leben leicht. Eine **Zahl als Faktor** bleibt einfach stehen: Ist alles dreimal so hoch, ist es auch dreimal so steil. Und bei einer **Summe** leitest du jeden Teil für sich ab.`),
      steps(r`\(3x^4-5x+7\) ableiten`, [r`\left(3x^4-5x+7\right)'`, r`3\cdot 4x^3-5\cdot 1+0 # jeden Teil einzeln`, r`12x^3-5`], X),
      show(r`(c\cdot u+v)'=c\cdot u'+v'`, L('sum')),
      p(r`Warum fällt die 7 weg? Sie schiebt die ganze Kurve um 7 nach oben. Steiler oder flacher wird sie dadurch an keiner Stelle.`),
    ], S('sum')),
    sec('table', 'Vier zum Merken', [
      p(r`Ein paar Funktionen sind keine Potenzen. Ihre Ableitungen lernst du auswendig, es sind nur vier.`),
      table(['Funktion', 'Ableitung', 'Merkhilfe'], [r`\(e^x\)`, r`\(e^x\)`, 'bleibt, wie sie ist'], [r`\(\ln x\)`, r`\(\frac{1}{x}\)`, 'wird immer flacher'], [r`\(\sin x\)`, r`\(\cos x\)`, 'startet steil bergauf'], [r`\(\cos x\)`, r`\(-\sin x\)`, 'startet oben und fällt']),
      show(r`(e^x)'=e^x\qquad(\ln x)'=\frac{1}{x}`, L('exponential')),
      show(r`(\sin x)'=\cos x\qquad(\cos x)'=-\sin x`, L('trig')),
      steps(r`\(2e^x-3\cos x\) ableiten`, [r`\left(2e^x-3\cos(x)\right)'`, r`2e^x-3\cdot(-\sin(x))`, r`2e^x+3\sin(x)`], X),
      p(r`Sinus und Kosinus passen zusammen: Dort, wo der Sinus oben oder unten umkehrt, ist seine Steigung 0. Und genau dort ist der Kosinus 0.`),
      tip(r`Steht das x **unten**, wie bei \(x^2\), nimmst du die Potenzregel. Steht es **oben**, wie bei \(e^x\), nimmst du sie nicht.`),
    ], S('elementary')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`(x^5)'=5x^5`, r`(x^5)'=5x^5`, r`Die Hochzahl ist nach vorn gekommen, aber nicht kleiner geworden.`, r`(x^5)'=5x^4`),
      wrong(r`(x^2+7)'=2x+7`, r`(x^2+7)'=2x+7`, r`Eine Zahl ohne x ändert sich nie. Ihre Ableitung ist 0.`, r`(x^2+7)'=2x`),
      wrong(r`(e^x)'=x\cdot e^{x-1}`, r`(e^x)'=x\cdot e^{x-1}`, r`Bei 0 käme die Steigung 0 heraus. Dort ist die Kurve aber schon deutlich steil.`, r`(e^x)'=e^x`),
      ul(r`Bei \(\cos x\) das Minus vergessen. Der Kosinus beginnt oben und kann nur fallen.`, r`\(\frac{3}{x}\) als \(3x\) lesen. Es ist \(3x^{-1}\).`),
    ]),
    sec('tricks', 'Kopfrechentricks', [
      ul(r`**Vorzahl mal Hochzahl** sofort ausrechnen: \(4x^5\) wird \(20x^4\).`, r`**Merkwert Wurzel:** \(\sqrt{x}\) wird \(\frac{1}{2\sqrt{x}}\). Den brauchst du oft.`, r`**Merkwert Kehrwert:** \(\frac{1}{x}\) wird \(-\frac{1}{x^2}\).`, r`**Probe:** Der Grad sinkt immer genau um 1. Aus einer Parabel wird eine Gerade.`),
    ]),
  ],
  everyday: [
    life({ icon: '🍎', title: 'Der Apfel fällt', situation: r`Ein Apfel löst sich vom Baum. Nach t Sekunden ist er ungefähr \(5t^2\) Meter gefallen. Deine kleine Schwester will wissen, wie schnell er ist, wenn er nach 0,8 Sekunden unten ankommt. Den Weg kennst du, das Tempo nicht.`, model: r`Tempo ist die Ableitung des Wegs. Aus \(5t^2\) wird mit der Potenzregel \(10t\).`, calc: { 'Tempo als Formel': [r`\left(5t^2\right)'`, r`10t`], 'nach 0,8 Sekunden': [r`10\cdot 0{,}8`, r`8`] }, domain: { t: 'R' }, result: r`Er kommt mit **8 Metern je Sekunde** unten an, das sind fast 29 km/h.`, insight: r`Der Weg wächst mit dem Quadrat der Zeit, das Tempo nur gleichmäßig. Jede Sekunde wird der Apfel um 10 Meter je Sekunde schneller, und das ist nichts anderes als die Erdbeschleunigung.` }),
    life({ icon: '🍕', title: 'Einen Zentimeter größer', situation: r`Eine Pizza hat 15 cm Radius. Der Bäcker überlegt, sie etwas größer zu machen, nur einen Zentimeter mehr Rand. Wie viel mehr Teig ist das ungefähr? Die Fläche ist \(\pi r^2\).`, model: r`Die Ableitung sagt, um wie viel die Fläche je Zentimeter Radius wächst. Sie ist \(2\pi r\), also genau der Umfang.`, calc: [r`2\cdot\pi\cdot 15`, r`30\cdot\pi`], numbers: [r`30\cdot\pi # 94.2`], result: r`Rund **94 cm² mehr**, das sind gut 13 % mehr Teig.`, insight: r`Dass der Umfang herauskommt, ist kein Zufall: Die Pizza bekommt außen einen schmalen Ring dazu, und der ist so lang wie der Rand. So kannst du dir die Ableitung von \(r^2\) bildlich merken.` }),
    life({ icon: '🎡', title: 'Auf dem Riesenrad', situation: r`Du sitzt im Riesenrad. Deine Höhe über der Mitte ist \(20\sin(x)\) Meter, und x wächst gleichmäßig mit der Zeit. Wann geht es am schnellsten nach oben: unten, auf halber Höhe oder ganz oben?`, model: r`Die Ableitung \(20\cos(x)\) sagt, wie schnell du steigst. Schau, wo der Kosinus am größten ist: bei x = 0, und dort ist der Sinus 0.`, calc: { 'auf halber Höhe': [r`20\cdot\cos(0)`, r`20`], 'ganz oben': [r`20\cdot\cos\left(\frac{\pi}{2}\right)`, r`0`] }, result: r`Am schnellsten steigst du **auf halber Höhe**. Ganz oben steht die Höhe für einen Augenblick still.`, insight: r`Höhe und Tempo sind versetzt: Ist das eine am größten, ist das andere null. Genau das sagt die Regel „aus Sinus wird Kosinus“.` }),
  ],
  engineering: [
    life({ icon: '🏗️', title: 'Wie schief steht der Balken?', situation: r`Ein Brett liegt an beiden Enden auf und biegt sich unter einer Last durch. Ein Programm liefert für die Durchbiegung in Millimetern die Formel \(0{,}5x^2-2x\), x zählt in Metern vom linken Auflager. Am linken Ende soll ein Rohr angeschraubt werden. Dafür musst du wissen, wie schief das Brett dort steht.`, model: r`Die Neigung ist die Ableitung der Biegelinie: \(x-2\). Am linken Ende ist x = 0.`, calc: { 'Neigung als Formel': [r`\left(0{,}5x^2-2x\right)'`, r`x-2`], 'am linken Ende': [r`0-2`, r`-2`] }, domain: { x: 'R' }, result: r`Dort fällt das Brett um **2 mm je Meter** ab.`, insight: r`Setzt du die Neigung gleich 0, findest du x = 2. Genau in der Mitte ist das Brett waagerecht und hängt am tiefsten durch. Mit derselben Rechnung findet man bei jedem Träger die Stelle der größten Durchbiegung.` }),
    life({ icon: '🔋', title: 'Ein Kondensator wird geladen', situation: r`Beim Laden steigt die Ladung eines Kondensators nach \(q(t)=4t-0{,}5t^2\), t in Sekunden, q in Millicoulomb. Der Strom ist, wie viel Ladung je Sekunde ankommt. Die Leiterbahn verträgt höchstens 5 Milliampere. Wie groß ist der Strom am Anfang, und wann ist er null?`, model: r`Strom ist die Ableitung der Ladung: \(4-t\).`, calc: { 'Strom als Formel': [r`\left(4t-0{,}5t^2\right)'`, r`4-t`], 'Strom ist null': [r`4-t=0`, r`t=4`] }, domain: { t: 'R' }, result: r`Am Anfang fließen **4 mA**, das hält die Leiterbahn aus. Nach **4 Sekunden** ist der Strom null.`, insight: r`Fast jede Formel in der Elektrotechnik mit „je Sekunde“ ist eine Ableitung: Strom aus Ladung, Leistung aus Energie, Spannung an der Spule aus dem Strom.` }),
    life({ icon: '🌬️', title: 'Leistung am Windrad', situation: r`Die Leistung eines Windrads wächst mit der dritten Potenz der Windgeschwindigkeit. Für ein kleines Rad gilt ungefähr \(P(v)=2v^3\) Watt, v in Metern je Sekunde. Heute weht der Wind mit 5 m/s, schwankt aber um 0,2 m/s. Wie stark schwankt dadurch die Leistung?`, model: r`Die Ableitung \(6v^2\) sagt, um wie viel Watt die Leistung je m/s mehr Wind steigt. Mal 0,2 ergibt die Schwankung.`, calc: { 'Watt je m/s': [r`6\cdot 5^2`, r`150`], 'Schwankung': [r`150\cdot 0{,}2`, r`30`] }, result: r`Die Leistung schwankt um rund **30 Watt** nach oben und unten, bei 250 Watt insgesamt.`, insight: r`Der Wind schwankt nur um 4 %, die Leistung aber um 12 %, also dreimal so stark. Das kommt von der Hochzahl 3. Bei jeder Potenz verrät die Hochzahl, wie sehr sich kleine Schwankungen verstärken.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Leite \(2x^3+6x\) ab.`, 1, [r`\left(2x^3+6x\right)'`, r`2\cdot 3x^2+6\cdot 1`, r`6x^2+6`], X),
    faded('Zwei Zeilen fehlen', r`Leite \(\frac{4}{x}\) ab.`, 2, [r`\left(\frac{4}{x}\right)'`, r`\left(4x^{-1}\right)'`, r`-4x^{-2}`, r`-\frac{4}{x^2}`], X),
    faded('Drei Zeilen fehlen', r`Leite \(5\sin(x)-2\ln(x)+9\) ab.`, 3, [r`\left(5\sin(x)-2\ln(x)+9\right)'`, r`5\cdot(\sin(x))'-2\cdot(\ln(x))'+(9)'`, r`5\cos(x)-2\cdot\frac{1}{x}+0`, r`5\cos(x)-\frac{2}{x}`], X),
  ],
  quiz: quiz(
    [r`Leite \(x^7\) ab.`, r`7x^6`, '', r`7x^6`],
    [r`Leite \(4x^3\) ab.`, r`12x^2`, '', r`12x^2`],
    [r`Leite \(x^2-9x+5\) ab.`, r`2x-9`, '', r`2x-9`],
    [r`Leite \(3e^x+8\) ab.`, r`3e^x`, '', r`3e^x`],
    [r`Leite \(\cos x\) ab.`, r`-\sin x`, '', r`? −sin x / sin x / −cos x`],
    [r`Wie steil ist \(x^3\) bei 2?`, r`12`, r`3\cdot 2^2=12`, r`12`],
  ),
  summary: [
    box(r`(x^n)'=n\cdot x^{n-1}\qquad(c\cdot u+v)'=c\cdot u'+v'`, r`(e^x)'=e^x\quad(\ln x)'=\tfrac1x\quad(\sin x)'=\cos x\quad(\cos x)'=-\sin x`),
    p(r`**Merksatz:** Hochzahl nach vorn, eins weniger. Faktoren bleiben, einsame Zahlen verschwinden.`),
  ],
});
