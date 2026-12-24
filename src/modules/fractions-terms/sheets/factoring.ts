/** Themenkarte Faktorisieren: Binome rückwärts, Vieta, Differenz dritter Potenzen. */
import { analogy, box, faded, h, law, life, ol, p, quiz, sec, sheet, show, steps, table, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { FR, frLaw as L, frSkill as S } from '../ids';

const r = String.raw;

export const FACTORING_SHEET = sheet({
  id: 'fr/factoring',
  moduleId: FR,
  title: 'Faktorisieren',
  icon: '🧩',
  minutes: 12,
  skills: [S('factor-binomial'), S('factor-vieta')],
  lead: r`Faktorisieren macht aus einer Summe ein Produkt. Produkte sind viel nützlicher: Du siehst Nullstellen sofort und kannst kürzen.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'ein Puzzle zu einem Rechteck legen',
        r`Du hast lose Teppichstücke: ein großes Quadrat \(x^2\), fünf Streifen \(x\) und sechs kleine Quadrate. Kannst du daraus ein lückenloses Rechteck legen? Ja, mit den Seiten \(x+2\) und \(x+3\). **Faktorisieren heißt: Die Fläche kennst du, gesucht sind die Seiten.**`,
        [
          ['alle Stücke zusammen', r`\(x^2+5x+6\)`],
          ['das fertige Rechteck', r`\((x+2)(x+3)\)`],
          ['kleine Quadrate in der Ecke: 2 mal 3', r`Produkt 6`],
          ['Streifen an zwei Seiten: 2 plus 3', r`Summe 5`],
        ],
        r`Nicht jedes Puzzle geht auf: \(x^2+x+1\) lässt sich mit reellen Zahlen nicht zerlegen.`,
      ),
      p(r`**Warum lohnt sich das?**`),
      show(r`a\cdot b=0\iff a=0\lor b=0`, L('zero-product')),
      p(r`Ein Produkt ist nur dann 0, wenn ein Faktor 0 ist (Satz vom **Nullprodukt**). Aus \((x+2)(x+3)=0\) liest du sofort \(x=-2\) oder \(x=-3\) ab. Das Zeichen \(\lor\) heißt „oder“.`),
    ]),
    sec('order', 'Die Reihenfolge: vier Fragen', [
      ol(r`**Kann ich ausklammern?** Immer zuerst!`, r`**Zwei Teile mit Minus?** → 3. Binom \(a^2-b^2\).`, r`**Drei Teile, Anfang und Ende sind Quadrate?** → 1. oder 2. Binom prüfen.`, r`**Drei Teile \(x^2+px+q\)?** → Vieta: zwei Zahlen suchen.`),
      steps(r`Alles nacheinander: \(3x^2-12\)`, [r`3x^2-12`, r`3\cdot(x^2-4) # Frage 1`, r`3\cdot(x-2)(x+2) # Frage 2`]),
    ]),
    sec('binomials', 'Binome rückwärts erkennen', [
      p(r`**3. Binom:** zwei Quadrate mit einem Minus dazwischen.`),
      steps(r`\(25x^2-49\)`, [r`25x^2-49`, r`(5x)^2-7^2 # beide als Quadrat schreiben`, r`(5x-7)(5x+7)`]),
      p(r`**1. und 2. Binom:** Zieh aus dem ersten und letzten Teil die Wurzel und prüfe die Mitte: Ist sie das **Doppelte** vom Produkt?`),
      steps(r`\(4x^2-12x+9\): Wurzeln 2x und 3, Mitte \(2\cdot2x\cdot3=12x\) ✓`, [r`4x^2-12x+9`, r`(2x-3)^2 # Vorzeichen der Mitte übernehmen`]),
      p(r`**Gegenprobe, die scheitert:** \(x^2+5x+9\). Die Mitte müsste \(6x\) sein. Kein Binom!`),
      h('Differenz dritter Potenzen'),
      law(r`a^3-b^3=(a-b)(a^2+ab+b^2)`, L('cube-difference')),
      steps(r`\(x^3-8\)`, [r`x^3-8`, r`x^3-2^3`, r`(x-2)(x^2+2x+4)`]),
      p(r`Achtung: In der Mitte steht hier \(ab\), nicht \(2ab\). Die zweite Klammer ist also kein Binom und lässt sich nicht weiter zerlegen.`),
    ], S('factor-binomial')),
    sec('vieta', 'Vieta: zwei Zahlen suchen', [
      p(r`François Viète (lateinisch Vieta) bemerkte: Multipliziert man \((x-r)(x-s)\) aus, steht vorne die Summe, hinten das Produkt.`),
      law(r`x^2-(r+s)\cdot x+r\cdot s=(x-r)(x-s)`, L('vieta')),
      p(r`**So machst du es** bei \(x^2+px+q\): Suche zwei Zahlen mit **Produkt q** und **Summe p**. Diese kommen mit ihrem Vorzeichen in die Klammern.`),
      h('Fang immer mit dem Produkt an'),
      p(r`\(x^2+2x-15\): Produkt \(-15\), Summe \(+2\). Mögliche Paare: \(1\cdot15\), \(3\cdot5\). Eines ist negativ, weil das Produkt negativ ist. \(5+(-3)=2\) ✓`),
      steps('Zerlegt', [r`x^2+2x-15`, r`(x+5)(x-3)`]),
      table(['q', 'p', 'Die zwei Zahlen'], ['positiv', 'positiv', 'beide plus'], ['positiv', 'negativ', 'beide minus'], ['negativ', 'egal', 'eins plus, eins minus']),
      warn(r`In der Klammer steht das Vorzeichen der gesuchten Zahl, die **Nullstelle** hat das umgekehrte: \((x+5)\) wird bei \(x=-5\) null.`),
      h('Wenn vor x² etwas steht'),
      steps(r`Erst ausklammern: \(2x^2-14x+24\)`, [r`2x^2-14x+24`, r`2\cdot(x^2-7x+12)`, r`2\cdot(x-3)(x-4) # Produkt 12, Summe −7`]),
    ], S('factor-vieta')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`a^2+b^2=(a+b)(a-b)`, r`3^2+4^2=(3+4)(3-4)`, r`\(25\), aber \(-7\). Eine **Summe** von Quadraten lässt sich nicht zerlegen.`, r`a^2-b^2=(a+b)(a-b)`),
      wrong(r`x^2-5x+6=(x+2)(x+3)`, r`1-5+6=(1+2)(1+3)`, r`Für \(x=1\): 2, aber 12. Beide Zahlen müssen negativ sein.`, r`x^2-5x+6=(x-2)(x-3)`),
      ul(r`Nicht fertig zerlegen: \(x^4-16=(x^2-4)(x^2+4)\) geht noch weiter zu \((x-2)(x+2)(x^2+4)\).`),
    ]),
    sec('tricks', 'Kopfrechentricks', [
      ul(r`**Probe mit einer Zahl:** Setze \(x=1\) in beide Formen ein. Gleiches Ergebnis? Dann stimmt es fast sicher.`, r`**Teste \(x=1\) und \(x=-1\) zuerst:** Ist die Summe aller Zahlen 0, steckt \((x-1)\) drin.`, r`**Zahlen zerlegen:** \(91=100-9=(10-3)(10+3)=7\cdot13\). So entlarvt man falsche Primzahlen.`),
    ]),
  ],
  everyday: [
    life({
      icon: '🌱',
      title: 'Beet planen: Welche Seiten?',
      situation: r`Ein rechteckiges Beet soll 24 m² groß sein. Du hast 20 m Zaun. Wie lang sind die Seiten?`,
      model: r`Halber Zaun: Die Seiten ergeben zusammen 10. Ihr Produkt ist 24. Das ist genau Vieta.`,
      calc: [r`x^2-10x+24=0`, r`(x-4)(x-6)=0 # Produkt 24, Summe 10`, r`x=4\lor x=6`],
      result: r`**4 m und 6 m**.`,
      insight: r`Umfang und Fläche geben Summe und Produkt. Jede solche Aufgabe ist eine quadratische Gleichung.`,
    }),
    life({
      icon: '🎂',
      title: 'Alter raten',
      situation: r`Zwei Geschwister sind zusammen 15 Jahre alt, ihre Alter malgenommen ergeben 54. Wie alt sind sie?`,
      model: r`Zwei Zahlen mit Summe 15 und Produkt 54.`,
      calc: [r`x^2-15x+54=0`, r`(x-6)(x-9)=0`, r`x=6\lor x=9`],
      result: r`**6 und 9 Jahre**.`,
      insight: r`Fang mit dem Produkt an: 1·54, 2·27, 3·18, 6·9. Nur wenige Paare, und eines passt.`,
    }),
    life({
      icon: '🧮',
      title: 'Große Quadrate voneinander abziehen',
      situation: r`Wie viele Fliesen brauchst du für einen Hof von 27 × 27 Fliesen, wenn in der Mitte ein Beet von 23 × 23 frei bleibt?`,
      model: r`Differenz zweier Quadrate: 3. Binom.`,
      calc: [r`27^2-23^2`, r`(27-23)\cdot(27+23)`, r`4\cdot 50`, r`200`],
      result: r`**200 Fliesen**.`,
      insight: r`Statt \(729-529\) rechnest du \(4\cdot50\). Das geht im Kopf.`,
    }),
    life({
      icon: '🪑',
      title: 'Stuhlreihen aufstellen',
      situation: r`Für eine Aufführung stellst du 84 Stühle im Rechteck auf. In einer Reihe sollen 5 Stühle mehr stehen, als es Reihen gibt. Wie viele Reihen sind es?`,
      model: r`Reihen x, Stühle pro Reihe \(x+5\).`,
      calc: [r`x\cdot(x+5)=84`, r`x^2+5x-84=0`, r`(x+12)(x-7)=0 # Produkt −84, Summe 5`, r`x=-12\lor x=7`],
      result: r`**7 Reihen** mit je 12 Stühlen. Die \(-12\) ergibt keinen Sinn.`,
      insight: r`In Sachaufgaben fällt oft eine Lösung weg. Schreib immer dazu, warum.`,
    }),
  ],
  engineering: [
    life({
      icon: '🕳️',
      title: 'Querschnitt eines Rohrs',
      situation: r`Ein Rohr hat 52 mm Außen- und 48 mm Innendurchmesser. Wie groß ist die Metallfläche?`,
      model: r`Großer Kreis minus kleiner Kreis, \(\frac\pi4\) ausklammern, dann 3. Binom.`,
      calc: [r`\frac{\pi}{4}\cdot 52^2-\frac{\pi}{4}\cdot 48^2`, r`\frac{\pi}{4}\cdot(52-48)\cdot(52+48)`, r`\frac{\pi}{4}\cdot 400`, r`100\pi # # 314`],
      result: r`Rund **314 mm²**.`,
      insight: r`So rechnet jeder Konstrukteur Rohrquerschnitte: Differenz mal Summe der Durchmesser.`,
    }),
    life({
      icon: '🚀',
      title: 'Wann trifft das Projektil den Boden?',
      situation: r`Ein Körper wird aus 15 m Höhe mit 10 m/s nach oben geworfen. Seine Höhe ist \(-5t^2+10t+15\) (mit g ≈ 10). Wann landet er?`,
      model: r`Höhe 0 setzen, \(-5\) ausklammern, Vieta.`,
      calc: [r`-5t^2+10t+15=0`, r`t^2-2t-3=0 # :(−5)`, r`(t-3)(t+1)=0 # Produkt −3, Summe −2`, r`t=3\lor t=-1`],
      result: r`Nach **3 Sekunden**. Die \(-1\) liegt vor dem Abwurf.`,
      insight: r`Erst durch den Vorfaktor teilen, dann Vieta: So bleiben die Zahlen klein.`,
    }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Zerlege \(x^2-9x+20\).`, 1, [r`x^2-9x+20`, r`(x-4)(x-5) # Produkt 20, Summe −9`]),
    faded('Zwei Zeilen fehlen', r`Zerlege \(5x^2-45\) vollständig.`, 2, [r`5x^2-45`, r`5\cdot(x^2-9) # ausklammern`, r`5\cdot(x-3)(x+3) # 3. Binom`]),
    faded('Drei Zeilen fehlen', r`Löse \(x^3+x^2-6x=0\).`, 3, [r`x^3+x^2-6x=0`, r`x\cdot(x^2+x-6)=0 # x ausklammern`, r`x\cdot(x+3)(x-2)=0 # Vieta`, r`x=0\lor x=-3\lor x=2 # Nullprodukt`]),
  ],
  quiz: quiz(
    [r`\(x^2-36\)?`, r`(x-6)(x+6)`, r`x^2-36=(x-6)(x+6)`, r`(x-6)(x+6) @product`],
    [r`\(x^2+14x+49\)?`, r`(x+7)^2`, r`x^2+14x+49=(x+7)^2`, r`(x+7)^2 @product`],
    [r`\(x^2+7x+10\)?`, r`(x+2)(x+5)`, r`x^2+7x+10=(x+2)(x+5)`, r`(x+2)(x+5) @product`],
    [r`\(x^2-x-12\)?`, r`(x-4)(x+3)`, r`x^2-x-12=(x-4)(x+3)`, r`(x-4)(x+3) @product`],
    [r`\(7x^2+21x\)?`, r`7x(x+3)`, r`7x^2+21x=7x(x+3)`, r`7x(x+3) @product`],
    [r`Nullstellen von \((x-1)(x+4)\)?`, r`x=1,\ x=-4`, '', r`x: 1 ; -4`],
  ),
  summary: [
    box(r`\text{1. Ausklammern}`, r`\text{2. }a^2-b^2=(a-b)(a+b)`, r`\text{3. }a^2\pm2ab+b^2=(a\pm b)^2`, r`\text{4. }x^2+px+q:\ \text{Produkt }q,\ \text{Summe }p`),
    p(r`**Merksatz:** Fläche bekannt, Seiten gesucht. Fang mit dem Produkt an.`),
  ],
  facts: [r`91=7\cdot 13`],
});
