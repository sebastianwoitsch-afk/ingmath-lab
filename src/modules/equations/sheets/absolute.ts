/** Themenkarte Betrag: Gleichungen, Ungleichungen, mehrere Beträge. */
import { analogy, box, faded, life, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { EQ, eqLaw as L, eqSkill as S } from '../ids';

const r = String.raw;

export const ABSOLUTE_SHEET = sheet({
  id: 'eq/absolute',
  moduleId: EQ,
  title: 'Betrag: Gleichungen und Ungleichungen',
  icon: '📏',
  minutes: 12,
  skills: [S('absolute'), S('ineq-absolute'), S('abs-multiple')],
  lead: r`Der Betrag ist eine **Entfernung**. Wer das im Kopf behält, löst fast alle Betragsaufgaben mit einem Zahlenstrahl.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'eine Entfernung auf der Landstraße',
        r`An einer Landstraße steht bei Kilometer 5 eine Tankstelle. Du bist 2 km von ihr entfernt. Wo bist du? Bei Kilometer 3 **oder** bei Kilometer 7. Die Entfernung sagt nicht, in welcher Richtung, und sie ist nie negativ. Genau das bedeutet \(\left|x-5\right|=2\).`,
        [
          ['Kilometerstein, an dem du bist', r`\(x\)`],
          ['Tankstelle bei Kilometer 5', r`die Zahl, die abgezogen wird`],
          ['Entfernung zur Tankstelle', r`\(\left|x-5\right|\)`],
          ['genau 2 km entfernt', r`\(\left|x-5\right|=2\): 3 oder 7`],
          ['höchstens 2 km entfernt', r`\(\left|x-5\right|\leq2\): von 3 bis 7`],
        ],
        r`Steht vor dem x eine Zahl, etwa \(\left|2x-6\right|\), musst du sie erst ausklammern: \(2\cdot\left|x-3\right|\). Erst dann ist es eine Entfernung.`,
      ),
    ]),
    sec('definition', 'Was macht der Betrag?', [
      p(r`Die senkrechten Striche nehmen einer Zahl das Minus weg: \(\left|-7\right|=7\) und \(\left|7\right|=7\).`),
      show(r`\left|x\right|=\begin{cases}x&x\ge0\\-x&x<0\end{cases}`, L('abs-def')),
      p(r`**Warum steht da \(-x\), wenn der Betrag doch positiv ist?** Weil x in diesem Fall selbst negativ ist: Für \(x=-7\) ist \(-x=-(-7)=7\).`),
      show(r`\left|x-a\right|=\text{Abstand }x\text{ zu }a`, L('abs-distance')),
      tip(r`Bei einem Plus erst umschreiben: \(\left|x+3\right|=\left|x-(-3)\right|\), also der Abstand zu **−3**.`),
    ]),
    sec('equation', 'Betragsgleichungen: zwei Fälle', [
      show(r`\left|x\right|=c\iff x=c\lor x=-c\quad(c\ge0)`, L('abs-equation')),
      steps(r`\(\left|x-5\right|=2\)`, [r`\left|x-5\right|=2`, r`x-5=2\lor x-5=-2`, r`x=7\lor x=3`]),
      steps(r`\(\left|2x+1\right|-3=4\): erst den Betrag allein stellen`, [r`\left|2x+1\right|-3=4`, r`\left|2x+1\right|=7 # +3`, r`2x+1=7\lor 2x+1=-7`, r`x=3\lor x=-4`]),
      ul(r`\(\left|\ldots\right|=0\): genau **eine** Lösung.`, r`\(\left|\ldots\right|=-2\): **keine**, eine Entfernung ist nie negativ.`),
      warn(r`Steht rechts auch ein x, etwa \(\left|x-1\right|=2x\), muss die rechte Seite \(\geq0\) sein. Darum am Ende **Probe**.`),
      steps(r`\(\left|x-1\right|=2x\)`, [r`\left|x-1\right|=2x`, r`⇒ x-1=2x\lor x-1=-2x`, r`x=-1\lor x=\frac{1}{3} # Probe: −1 fällt weg (2 ≠ −2)`]),
    ], S('absolute')),
    sec('inequality', 'Betragsungleichungen: innen oder außen', [
      show(r`\left|x-a\right|<r\iff a-r<x<a+r`, L('abs-inequality')),
      p(r`**Kleiner** heißt: nah dran, also **ein** Stück in der Mitte. **Größer** heißt: weit weg, also **zwei** Stücke außen.`),
      steps(r`\(\left|x-4\right|<3\): Mitte 4, Radius 3`, [r`\left|x-4\right|<3`, r`-3<x-4<3`, r`1<x<7 # +4 überall`]),
      steps(r`\(\left|x-4\right|\geq3\)`, [r`\left|x-4\right|\ge 3`, r`x-4\le -3\lor x-4\ge 3`, r`x\le 1\lor x\ge 7`]),
      steps(r`Mit Vorfaktor: \(\left|2x-6\right|<4\)`, [r`\left|2x-6\right|<4`, r`\left|x-3\right|<2 # :2, denn |2x − 6| = 2·|x − 3|`, r`1<x<5`]),
    ], S('ineq-absolute')),
    sec('multiple', 'Mehrere Beträge: die Straße abschreiten', [
      p(r`Bei \(\left|x-1\right|+\left|x-4\right|=5\) wechselt jeder Betrag an seiner Stelle das Verhalten. Teile den Zahlenstrahl an 1 und 4 in **drei Bereiche** und löse in jedem ohne Betragsstriche.`),
      show(r`\left|x-a\right|=\begin{cases}x-a&x\ge a\\-(x-a)&x<a\end{cases}`, L('abs-multiple')),
      table(['Bereich', 'ohne Striche', 'Lösung'], [r`\(x<1\)`, r`\(1-x+4-x=5\)`, r`\(x=0\) ✓`], [r`\(1\leq x<4\)`, r`\(x-1+4-x=5\)`, r`\(3=5\) ✗`], [r`\(x\geq4\)`, r`\(x-1+x-4=5\)`, r`\(x=5\) ✓`]),
      p(r`Jede Lösung muss in **ihrem** Bereich liegen, sonst streichen.`),
      steps('Alles auf einmal', [r`\left|x-1\right|+\left|x-4\right|=5`, r`x=0\lor x=5`]),
      tip(r`**Mit dem Bild geht es ohne Rechnen:** Gesucht ist ein Ort, dessen Entfernungen zu 1 und 4 zusammen 5 ergeben. Dazwischen sind es immer 3. Du musst also 1 weiter hinausgehen: 0 oder 5.`),
    ], S('abs-multiple')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\left|a+b\right|=\left|a\right|+\left|b\right|`, r`\left|5+(-3)\right|=\left|5\right|+\left|-3\right|`, r`\(2\), aber \(8\).`, r`\left|a\cdot b\right|=\left|a\right|\cdot\left|b\right|`),
      wrong(r`\left|x\right|=5\Rightarrow x=5`, r`-5=5`, r`Die zweite Lösung \(-5\) fehlt.`, r`\left|-5\right|=5`, undefined, r`x=5\lor x=-5`),
      wrong(r`\left|-x\right|=x`, r`\left|-(-2)\right|=-2`, r`Für \(x=-2\) wäre das Ergebnis negativ.`, r`\left|-x\right|=\left|x\right|`),
      ul(r`Bei \(\left|x-4\right|>3\) schreiben: \(7<x<1\). Das ist unmöglich, es sind zwei getrennte Stücke mit „oder“.`),
    ]),
    sec('tricks', 'Kopfrechentricks', [
      ul(r`**Mitte und Radius:** Aus \(2<x<10\) wird \(\left|x-6\right|<4\). Mitte ist der Mittelwert, Radius die halbe Breite.`, r`**Zwei gleich weit entfernte Punkte:** \(\left|x-2\right|=\left|x-8\right|\) → genau die Mitte, 5.`, r`**Wurzel und Betrag:** \(\sqrt{x^2}=\left|x\right|\), nicht x.`),
    ]),
  ],
  everyday: [
    life({
      icon: '🌡️',
      title: 'Backofen: Wie genau heizt er?',
      situation: r`Der Ofen ist auf 180 °C gestellt und schwankt um höchstens 8 °C. Welche Temperaturen kommen vor?`,
      model: r`Abstand zu 180 höchstens 8.`,
      calc: [r`\left|x-180\right|\le 8`, r`-8\le x-180\le 8`, r`172\le x\le 188`],
      result: r`Zwischen **172 °C und 188 °C**.`,
      insight: r`„Plus minus“ ist immer eine Betragsungleichung: Mitte und erlaubte Abweichung.`,
    }),
    life({
      icon: '📅',
      title: 'Treffpunkt: Eine Viertelstunde zu früh oder zu spät',
      situation: r`Verabredet seid ihr um 18:00. Dein Freund ist genau 15 Minuten daneben. Wann kommt er?`,
      model: r`Rechne in Minuten nach 17 Uhr: 18:00 ist 60.`,
      calc: [r`\left|x-60\right|=15`, r`x-60=15\lor x-60=-15`, r`x=75\lor x=45`],
      result: r`Um **18:15** oder um **17:45**.`,
      insight: r`Eine Abweichung hat immer zwei Richtungen. Das ist die zweite Lösung.`,
    }),
    life({
      icon: '🏠',
      title: 'Wohnung zwischen Arbeit und Freunden',
      situation: r`Die Arbeit liegt bei Kilometer 3, deine Freunde wohnen bei Kilometer 11 derselben Straße. Deine Wege zu beiden sollen zusammen höchstens 10 km sein. Wo darfst du wohnen?`,
      model: r`Zwei Entfernungen addiert. Zwischen 3 und 11 sind es immer genau 8 km.`,
      calc: [r`\left|x-3\right|+\left|x-11\right|\le 10`, r`2\le x\le 12 # 1 km über jedes Ende hinaus`],
      result: r`Zwischen **Kilometer 2 und 12**.`,
      insight: r`Pro Kilometer hinaus werden beide Wege länger, also zusammen 2 km. Von 8 auf 10 geht genau 1 km.`,
    }),
    life({
      icon: '🎯',
      title: 'Schätzspiel: Wer liegt näher?',
      situation: r`Im Glas sind 340 Bonbons. Anna schätzt 315, Ben 372. Wer gewinnt, und welche Schätzungen hätten Anna geschlagen?`,
      model: r`Abstand zu 340 vergleichen.`,
      calc: { 'Anna': [r`\left|315-340\right|`, r`25`], 'Ben': [r`\left|372-340\right|`, r`32`], 'Besser als Anna': [r`\left|x-340\right|<25`, r`315<x<365`] },
      result: r`**Anna gewinnt**. Alles zwischen 315 und 365 wäre besser gewesen.`,
      insight: r`Ohne Betrag käme bei Anna \(-25\) heraus, und die Zahlen ließen sich nicht vergleichen.`,
    }),
  ],
  engineering: [
    life({
      icon: '🔩',
      title: 'Toleranz auf der Zeichnung',
      situation: r`Auf der Zeichnung steht: Bohrung 12,03 bis 12,07 mm. Schreibe das als „Sollmaß ± Abweichung“ und als Betragsungleichung.`,
      model: r`Mitte ist der Mittelwert, Radius die halbe Breite.`,
      calc: { 'Mitte': [r`\frac{12{,}03+12{,}07}{2}`, r`12{,}05`], 'Abweichung': [r`\frac{12{,}07-12{,}03}{2}`, r`0{,}02`], 'Probe': [r`\left|x-12{,}05\right|\le 0{,}02`, r`12{,}03\le x\le 12{,}07`] },
      result: r`**12,05 ± 0,02 mm**.`,
      insight: r`Messsoftware prüft Bauteile genau mit dieser Betragsungleichung.`,
    }),
    life({
      icon: '🔋',
      title: 'Spannungswächter',
      situation: r`Eine Schaltung meldet Alarm, wenn die Spannung um mehr als 0,5 V von 24 V abweicht. Bei welchen Spannungen gibt es Alarm?`,
      model: r`„Mehr als“ heißt außen, also zwei Stücke.`,
      calc: [r`\left|u-24\right|>0{,}5`, r`u-24<-0{,}5\lor u-24>0{,}5`, r`u<23{,}5\lor u>24{,}5`],
      result: r`Unter **23,5 V** oder über **24,5 V**.`,
      insight: r`Eine einzige Bedingung deckt Unter- und Überspannung ab.`,
    }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`\(\left|x+2\right|=6\)`, 1, [r`\left|x+2\right|=6`, r`x+2=6\lor x+2=-6`, r`x=4\lor x=-8`]),
    faded('Zwei Zeilen fehlen', r`\(\left|3x-9\right|\leq6\)`, 2, [r`\left|3x-9\right|\le 6`, r`\left|x-3\right|\le 2 # :3`, r`-2\le x-3\le 2`, r`1\le x\le 5`]),
    faded('Drei Zeilen fehlen', r`\(2\cdot\left|x-1\right|+5=11\)`, 3, [r`2\cdot\left|x-1\right|+5=11`, r`\left|x-1\right|=3 # −5, :2`, r`x-1=3\lor x-1=-3`, r`x=4\lor x=-2`]),
  ],
  quiz: quiz(
    [r`\(\left|3-8\right|\)?`, r`5`, r`\left|3-8\right|=5`, r`5`],
    [r`\(\left|x\right|=-1\)?`, r`\text{keine Lösung}`, '', r`? keine Lösung / \(x=-1\) / \(x=1\) oder \(x=-1\)`],
    [r`\(\left|x-10\right|=4\)?`, r`x=6,\ x=14`, r`\left|6-10\right|=4`, r`x: 6 ; 14`],
    [r`\(\left|x\right|<2\) als Intervall?`, r`{]-2;2[}`, '', r`? \(]-2;2[\) / \([-2;2]\) / \(]0;2[\)`],
    [r`\(\left|x\right|>2\)?`, r`x<-2\ \text{oder}\ x>2`, '', r`? \(x<-2\) oder \(x>2\) / \(-2<x<2\) / \(x>2\)`],
    [r`Mitte und Radius von \([4;10]\)?`, r`\left|x-7\right|\leq3`, '', r`? \(\left|x-7\right|\leq3\) / \(\left|x-3\right|\leq7\) / \(\left|x-7\right|\leq6\)`],
  ),
  summary: [
    box(r`\left|x-a\right|=\text{Abstand zu }a`, r`\left|x-a\right|=r:\ x=a\pm r`, r`\left|x-a\right|<r:\ \text{innen}\qquad\left|x-a\right|>r:\ \text{außen}`, r`\text{mehrere Beträge: Bereiche bilden}`),
    p(r`**Merksatz:** Betrag ist Abstand. Kleiner heißt innen, größer heißt außen.`),
  ],
});
