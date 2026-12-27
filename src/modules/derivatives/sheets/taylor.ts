/** Themenkarte Taylorpolynom, Taylorreihe, Restfehler. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { DF, dfLaw as L, dfSkill as S } from '../ids';

const r = String.raw;
const X = { x: 'R' as const };

export const TAYLOR_SHEET = sheet({
  id: 'df/taylor',
  moduleId: DF,
  title: 'Schwierige Funktionen einfach machen',
  icon: '🎯',
  minutes: 15,
  skills: [S('taylor'), S('taylor-error')],
  lead: r`Woher weiß ein Taschenrechner, wie groß cos 0,2 ist? Er kann eigentlich nur malnehmen und zusammenzählen. Der Trick heißt Taylorpolynom: Man ersetzt die schwierige Funktion durch ein Polynom, das sich ganz nah anschmiegt. Mit zwei, drei Gliedern schaffst du das sogar im Kopf.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Ein Phantombild zeichnen',
        r`Eine Zeugin beschreibt einen Mann. Zuerst nur die Größe: Das passt auf Tausende. Dann die Statur, dann die Haarfarbe, dann die Form der Nase. Mit jeder Angabe wird das Bild ähnlicher. Genauso baust du ein Polynom: Zuerst stimmt nur die **Höhe** an einer Stelle. Dann auch die **Steigung**, das ist die Tangente. Dann auch die **Krümmung**. Mit jeder weiteren Ableitung passt es auf einem längeren Stück.`,
        [
          ['nur die Größe', 'Höhe: Grad 0'],
          ['dazu die Statur', 'Steigung: Grad 1, die Tangente'],
          ['dazu die Haarfarbe', 'Krümmung: Grad 2'],
          ['Foto', 'die echte Funktion'],
        ],
        r`Ein Phantombild von vorn sagt wenig über den Hinterkopf. Weit weg von der gewählten Stelle kann das Polynom völlig danebenliegen.`,
      ),
      p(r`**Das musst du schon können:** die Tangente, siehe [[df/tangent|Tangente und Normale]], und mehrmals ableiten, siehe [[df/product-chain|Produkt, Bruch und Kette]].`),
    ]),
    sec('build', 'Das Polynom aufbauen', [
      p(r`Wir nähern \(\cos x\) nah bei 0 an. Dafür brauchst du nur die Ableitungen **an der Stelle 0**:`),
      table(['', 'Funktion', 'Wert bei 0'], ['Höhe', r`\(\cos x\)`, '1'], ['1. Ableitung', r`\(-\sin x\)`, '0'], ['2. Ableitung', r`\(-\cos x\)`, '−1'], ['3. Ableitung', r`\(\sin x\)`, '0'], ['4. Ableitung', r`\(\cos x\)`, '1']),
      p(r`Jetzt suchst du ein Polynom mit genau diesen Werten. Leitest du \(x^2\) zweimal ab, kommt aber 2 heraus, nicht 1. Bei \(x^4\) viermal abgeleitet sogar 24. Deshalb teilst du jeden Wert vorher durch diese Zahl. Sie heißt **Fakultät**: \(4!=4\cdot 3\cdot 2\cdot 1=24\).`),
      steps('Probe für das zweite Glied', [r`\left(-\frac{x^2}{2}\right)''`, r`\left(-x\right)'`, r`-1 # stimmt mit der Tabelle überein`], X),
      show(r`\cos x\approx 1-\frac{x^2}{2}+\frac{x^4}{24}`),
      p(r`Allgemein, für jede Stelle a:`),
      show(r`T(x)=f(a)+f'(a)(x-a)+\frac{f''(a)}{2!}(x-a)^2+\ldots`, L('taylor')),
      warn(r`Entwickelst du bei a, dann setzt du **a** in alle Ableitungen ein, und die Potenzen heißen \((x-a)\). Mit 0 rechnest du nur, wenn die Stelle wirklich 0 ist.`),
      tip(r`Im Lab „Näher heran mit Taylor“ erhöhst du den Grad und siehst, wie sich das Polynom Stück für Stück an die Kurve legt.`),
    ], S('taylor')),
    sec('known', 'Drei Reihen zum Merken', [
      p(r`Hörst du nie auf, entsteht die **Taylorreihe**. Für die wichtigsten Funktionen ist die Arbeit schon getan:`),
      table(['Funktion', 'Reihe', 'Merkhilfe'], [r`\(e^x\)`, r`\(1+x+\frac{x^2}{2!}+\frac{x^3}{3!}+\ldots\)`, 'alle Hochzahlen, alles plus'], [r`\(\sin x\)`, r`\(x-\frac{x^3}{3!}+\frac{x^5}{5!}-\ldots\)`, 'nur ungerade, im Wechsel'], [r`\(\cos x\)`, r`\(1-\frac{x^2}{2!}+\frac{x^4}{4!}-\ldots\)`, 'nur gerade, im Wechsel']),
      show(r`e^x=1+x+\frac{x^2}{2!}+\ldots`, L('taylor-known')),
      p(r`Neue Reihen bekommst du daraus geschenkt. Für \(e^{-2x}\) setzt du überall \(-2x\) statt x ein:`),
      steps(r`Das dritte Glied von \(e^{-2x}\)`, [r`\frac{(-2x)^2}{2}`, r`\frac{4x^2}{2}`, r`2x^2`], X),
      h('Im Kopf rechnen'),
      steps(r`\(\cos 0{,}2\) mit zwei Gliedern`, [r`1-\frac{0{,}2^2}{2}`, r`1-\frac{0{,}04}{2}`, r`0{,}98`]),
      p(r`Der genaue Wert ist 0,98007. Für zwei Glieder ist das erstaunlich gut.`),
    ], S('taylor')),
    sec('error', 'Wie falsch ist es höchstens?', [
      p(r`Eine Näherung ohne Fehlerangabe ist nur geraten. Zum Glück ist die Abschätzung leicht: Wechseln sich die Vorzeichen ab und werden die Glieder immer kleiner, dann ist der Fehler höchstens so groß wie **das erste Glied, das du weglässt**.`),
      p(r`Beispiel \(\sin x\approx x\) bei 0,1. Das nächste Glied wäre \(\frac{x^3}{6}\):`),
      steps('Fehler höchstens', [r`\frac{0{,}1^3}{6}`, r`\frac{0{,}001}{6}`, r`\frac{1}{6000} # weniger als 0,0002`]),
      p(r`Im Notfall gibt es die allgemeine Formel. M ist der größte Betrag, den die nächste Ableitung auf dem Stück annimmt:`),
      show(r`|f(x)-T(x)|\le\frac{M}{(n+1)!}\cdot|x-a|^{n+1}`, L('taylor-rest')),
      ol('Welches Glied kommt als Nächstes?', 'x einsetzen, das Vorzeichen weglassen.', 'Vergleichen: Reicht das für meinen Zweck?'),
      p(r`Direkt bei 0 ist der Fehler 0. Er wächst erst, wenn du dich entfernst, dafür dann immer schneller.`),
      warn(r`Nicht das letzte **benutzte** Glied nehmen. Das ist ja schon eingerechnet.`),
      p(r`Die Reihen von \(e^x\), \(\sin x\) und \(\cos x\) stimmen für jedes x. Andere gelten nur in der Nähe: \(\ln(1+x)\) nur für x zwischen −1 und 1. Das kennst du vom Konvergenzradius, siehe [[sq/convergence|Konvergenz]].`),
    ], S('taylor-error')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`e^x\approx 1+x+x^2`, r`1+1+1=2{,}5`, r`Die Fakultät fehlt. Bei x = 1 käme 3 heraus, mit der halben Quadratzahl 2,5. Genau sind es 2,718.`, r`1+1+\frac{1}{2}=2{,}5`, undefined, r`e^x\approx 1+x+\frac{x^2}{2}`),
      wrong(r`3!=3`, r`3\cdot 2\cdot 1=3`, r`Fakultät heißt: mit allen kleineren Zahlen malnehmen.`, r`3\cdot 2\cdot 1=6`, undefined, r`3!=6`),
      ul(r`In Grad statt im Bogenmaß rechnen. \(\sin x\approx x\) gilt nur im Bogenmaß.`, r`Das Polynom weit weg von der Entwicklungsstelle benutzen.`),
    ]),
  ],
  everyday: [
    life({ icon: '💶', title: 'Zinsen im Kopf', situation: r`Dein Sparkonto wächst mit 3 % im Jahr, und du möchtest wissen, was nach 5 Jahren herauskommt. Genau wäre es \(e^{0{,}15}\)-mal so viel (bei stetiger Verzinsung). Der Taschenrechner liegt zu Hause.`, model: r`Nimm \(e^x\approx 1+x+\frac{x^2}{2}\) mit x = 0,15.`, calc: [r`1+0{,}15+\frac{0{,}15^2}{2}`, r`1{,}15+0{,}01125`, r`1{,}16125`], result: r`Rund **16,1 % mehr**. Genau wären es 16,18 %.`, insight: r`Die ersten beiden Glieder sind die einfache Rechnung „5 mal 3 %“. Das dritte ist der Zinseszins. Jetzt siehst du, wie klein er bei kurzer Laufzeit ist und dass er mit dem Quadrat wächst.` }),
    life({ icon: '🌍', title: 'Wie weit reicht der Blick aufs Meer?', situation: r`Du schaust über einen See, 10 km bis zum anderen Ufer. Wegen der Erdkrümmung verschwindet dort der unterste Teil eines Turms. Wie viel ist das ungefähr? Die Erde hat 6400 km Radius, und du liegst mit den Augen genau auf Wasserhöhe.`, model: r`Der Winkel ist sehr klein, \(x=\frac{10}{6400}\). Verdeckt wird ungefähr der Radius mal \(1-\cos x\), und das ist nach Taylor \(\frac{x^2}{2}\). Zusammen: Entfernung zum Quadrat durch den doppelten Radius.`, calc: { 'in Kilometern': [r`\frac{10^2}{2\cdot 6400}`, r`\frac{100}{12800}`, r`\frac{1}{128}`] }, numbers: [r`\frac{1000}{128} # 7.8`], result: r`Rund **7,8 Meter** sind verdeckt.`, insight: r`Ohne Taylor müsstest du den Kosinus von 0,0016 auf acht Stellen genau kennen. Mit Taylor ist es eine kleine Rechnung. Bei doppelter Entfernung sind es viermal so viel, denn x steht im Quadrat.` }),
    life({ icon: '🎧', title: 'Lautstärke ein bisschen erhöhen', situation: r`Beim Mischen von Musik heißt „ein halbes Dezibel lauter“, dass das Signal mit \(e^{0{,}0576}\) malgenommen wird. Ein Kollege rechnet einfach mit 1,058. Du fragst dich, ob das genau genug ist. Hörbar sind erst Unterschiede ab etwa 5 %.`, model: r`Er hat nur \(1+x\) benutzt. Der Fehler ist ungefähr das nächste Glied, \(\frac{x^2}{2}\).`, calc: [r`\frac{0{,}0576^2}{2}`, r`0{,}00165888`], result: r`Der Fehler ist rund **0,0017**, also 0,2 %. Das hört niemand.`, insight: r`Genau so geht man in der Praxis vor: Zuerst fragen, wie genau es sein muss, dann die einfachste Näherung nehmen, die das schafft. Mehr Genauigkeit als nötig kostet nur Zeit.` }),
  ],
  engineering: [
    life({ icon: '🕰️', title: 'Das Pendel in der Standuhr', situation: r`Die genaue Gleichung für ein Pendel enthält den Sinus und lässt sich nicht einfach lösen. In jedem Physikbuch steht deshalb \(\sin x\approx x\). Ein Uhrmacher lässt sein Pendel bis 0,2 (im Bogenmaß, das sind gut 11 Grad) ausschlagen und will wissen, ob das noch in Ordnung ist.`, model: r`Fehler höchstens \(\frac{x^3}{6}\). Verglichen mit x selbst ist das ein Anteil von \(\frac{x^2}{6}\).`, calc: { 'Anteil des Fehlers': [r`\frac{0{,}2^2}{6}`, r`\frac{0{,}04}{6}`, r`\frac{1}{150}`] }, result: r`Der Fehler ist **höchstens ein Hundertfünfzigstel**, also unter 0,7 %.`, insight: r`Für eine Schulaufgabe reicht das locker, für eine Uhr nicht: Sie ginge dadurch jeden Tag um einige Minuten falsch. Deshalb schlagen Pendel in guten Uhren nur um 2 bis 3 Grad aus.` }),
    life({ icon: '🌡️', title: 'Sensor mit krummer Kennlinie', situation: r`Der Widerstand eines Temperaturfühlers folgt der Formel \(100\cdot e^{0{,}004x}\) Ohm, x ist die Temperatur über null. Der kleine Rechner im Gerät kann keine e-Funktion, nur malnehmen und zusammenzählen. Welche Formel programmierst du, und wie gut ist sie bei 50 Grad?`, model: r`Taylor bis zum Quadrat: \(100+0{,}4x+0{,}0008x^2\). Das erste weggelassene Glied ist \(100\cdot\frac{(0{,}004x)^3}{6}\).`, calc: { 'Wert bei 50 Grad': [r`100+0{,}4\cdot 50+0{,}0008\cdot 50^2`, r`100+20+2`, r`122`], 'Nächstes Glied': [r`100\cdot\frac{0{,}2^3}{6}`, r`\frac{0{,}8}{6}`, r`\frac{2}{15}`] }, result: r`Das Gerät rechnet **122 Ohm**, der Fehler ist rund **0,14 Ohm**, etwa ein Drittel Grad.`, insight: r`Solche Formeln mit x und x² stehen in fast jedem Datenblatt. Sie sind nichts anderes als Taylorpolynome. Hier haben alle Glieder dasselbe Vorzeichen, deshalb ist der Fehler etwas größer als das erste weggelassene Glied.` }),
    life({ icon: '🏎️', title: 'Schnell und doch langsam gegen Licht', situation: r`In der Relativitätstheorie steht der Ausdruck \(\frac{1}{\sqrt{1-x}}\), wobei x das Quadrat aus Geschwindigkeit durch Lichtgeschwindigkeit ist. Für einen Satelliten ist x etwa 0,000 000 000 17. Ein normaler Taschenrechner zeigt dafür einfach 1 an. Wie kommt man an den winzigen Unterschied, den das Navi braucht?`, model: r`Die Ableitung von \((1-x)^{-\frac12}\) ist bei 0 genau \(\frac12\). Also gilt \(\frac{1}{\sqrt{1-x}}\approx 1+\frac{x}{2}\). Zur Kontrolle rechnen wir mit einem größeren x = 0,19, da kennt man den genauen Wert.`, calc: { 'Näherung': [r`1+\frac{0{,}19}{2}`, r`1{,}095`], 'genau': [r`\frac{1}{\sqrt{1-0{,}19}}`, r`\frac{1}{0{,}9}`, r`\frac{10}{9}`] }, result: r`Näherung **1,095**, genau **1,111**. Beim winzigen x des Satelliten ist der Unterschied zwischen beiden bedeutungslos.`, insight: r`Der Satellit braucht nur den Zuwachs \(\frac{x}{2}\), und den liefert Taylor ohne Stellenverlust. Ohne diese Korrektur läge das Navi nach einem Tag um Kilometer daneben.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Schätz \(e^{0{,}2}\) mit drei Gliedern.`, 1, [r`1+0{,}2+\frac{0{,}2^2}{2}`, r`1{,}2+0{,}02`, r`1{,}22`]),
    faded('Zwei Zeilen fehlen', r`Das x³-Glied von \(\sin(2x)\): Setz \(2x\) in \(-\frac{x^3}{6}\) ein.`, 2, [r`-\frac{(2x)^3}{6}`, r`-\frac{8x^3}{6}`, r`-\frac{4}{3}x^3`], X),
    faded('Drei Zeilen fehlen', r`Wie groß ist der Fehler von \(\cos x\approx 1-\frac{x^2}{2}\) bei \(\frac12\) höchstens?`, 3, [r`\frac{\left(\frac{1}{2}\right)^4}{24}`, r`\frac{\frac{1}{16}}{24}`, r`\frac{1}{16\cdot 24}`, r`\frac{1}{384}`]),
  ],
  quiz: quiz(
    [r`\(f''(0)=10\). Welche Zahl steht vor \(x^2\) im Taylorpolynom?`, r`5`, r`\frac{10}{2}=5`, r`5`],
    [r`Wie viel ist \(4!\)?`, r`24`, r`4\cdot 3\cdot 2\cdot 1=24`, r`24`],
    [r`Schätz \(e^{0{,}1}\) mit \(1+x+\frac{x^2}{2}\).`, r`1{,}105`, r`1+0{,}1+\frac{0{,}01}{2}=1{,}105`, r`1{,}105`],
    [r`Welches Glied bestimmt den Fehler?`, r`\text{das erste weggelassene}`, '', r`? das erste weggelassene / das letzte benutzte / das größte`],
    [r`Welche Hochzahlen kommen in der Reihe von \(\sin x\) vor?`, r`\text{nur ungerade}`, '', r`? nur ungerade / nur gerade / alle`],
  ),
  summary: [
    box(r`T(x)=f(a)+f'(a)(x-a)+\tfrac{f''(a)}{2!}(x-a)^2+\ldots`, r`e^x\approx 1+x+\tfrac{x^2}{2}\quad\sin x\approx x\quad\cos x\approx 1-\tfrac{x^2}{2}`),
    p(r`**Merksatz:** Ableitung durch Fakultät. Und der Fehler ist so groß wie das Erste, was draußen bleibt.`),
  ],
});
