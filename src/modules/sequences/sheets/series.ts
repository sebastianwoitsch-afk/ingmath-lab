/** Themenkarte Summenzeichen, geometrische Reihe, Induktion. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { SQ, sqLaw as L, sqSkill as S } from '../ids';

const r = String.raw;

export const SERIES_SHEET = sheet({
  id: 'sq/series',
  moduleId: SQ,
  title: 'Summen, auch unendlich lange',
  icon: '➕',
  minutes: 15,
  skills: [S('sigma'), S('geometric'), S('induction')],
  lead: r`Unendlich viele Zahlen zusammenzählen und trotzdem ein ganz normales Ergebnis bekommen: Das klingt unmöglich, geht aber oft. Der springende Ball macht es vor. Vorher lernst du das Summenzeichen kennen, das am Anfang schlimmer aussieht, als es ist.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Die Tafel Schokolade, die nie ausgeht',
        r`Du hast eine Tafel Schokolade und isst heute die Hälfte. Morgen isst du die Hälfte vom Rest, übermorgen wieder die Hälfte vom Rest. Du hast jeden Tag etwas, die Tafel wird nie ganz leer, und trotzdem isst du insgesamt nie mehr als **eine Tafel**. Unendlich viele Portionen, aber eine feste Obergrenze.`,
        [
          ['die einzelnen Portionen', r`die Summanden \(\frac12,\frac14,\frac18,\ldots\)`],
          ['was du bis Tag n gegessen hast', 'die Teilsumme'],
          ['die ganze Tafel', 'der Wert der unendlichen Reihe'],
          ['immer die Hälfte vom Rest', r`der Faktor \(q=\frac12\)`],
        ],
        r`Das klappt nur, weil die Portionen schnell genug kleiner werden. Isst du jeden Tag ein gleich großes Stück, reicht keine Tafel.`,
      ),
      p(r`Am Tag 1 isst du \(\frac{1}{2}\) Tafel, am Tag 2 noch \(\frac{1}{4}\), am Tag 3 noch \(\frac{1}{8}\).`),
      p(r`**Das musst du schon können:** geometrische Folgen, siehe [[sq/sequences|Folgen]].`),
    ]),
    sec('sigma', 'Das Summenzeichen lesen', [
      p(r`Das große \(\sum\) ist ein griechisches S und heißt einfach „zähl zusammen“. Unten steht, wo es losgeht, oben, wo es aufhört, dahinter, was zusammengezählt wird.`),
      show(r`\sum_{k=1}^{4}2k=2+4+6+8=20`, L('sigma')),
      p(r`Du setzt für k der Reihe nach 1, 2, 3 und 4 ein. Mehr steckt nicht dahinter.`),
      warn(r`Beide Enden zählen mit. Von k = 3 bis k = 7 sind es **fünf** Summanden, nicht vier: 3, 4, 5, 6, 7. Also oben minus unten plus 1.`),
      h('Der Trick mit den Paaren'),
      p(r`Klein anfangen: 1 + 2 + 3 + 4 = 10. Legst du dieselbe Treppe noch einmal umgedreht dazu, entsteht ein Rechteck, 4 hoch und 5 breit.`),
      p(r`Alle Zahlen von 1 bis 100 zusammenzählen? Schreib sie in Gedanken hin und fass außen an: 1 + 100 = 101, 2 + 99 = 101, 3 + 98 = 101. Das geht **50-mal**.`),
      steps('1 bis 100', [r`\frac{100\cdot 101}{2}`, r`50\cdot 101`, r`5050`]),
      show(r`\sum_{k=1}^{n}k=\frac{n(n+1)}{2}`, L('gauss-sum')),
      p(r`Derselbe Trick klappt bei jeder Summe mit gleichen Abständen: Anzahl mal Mittelwert aus erstem und letztem Glied.`),
    ], S('sigma')),
    sec('geometric', 'Immer mal derselbe Faktor', [
      p(r`Zähl 1 + 2 + 4 + 8 zusammen: 15. Das ist **einer weniger** als die nächste Zahl 16. Das ist kein Zufall, und für andere Faktoren gibt es dazu eine Formel:`),
      show(r`a+aq+aq^2+\ldots\ (n\ \text{Summanden})=a\cdot\frac{q^n-1}{q-1}`, L('geometric-partial')),
      steps('1 + 3 + 9 + 27 + 81', [r`\frac{3^5-1}{3-1}`, r`\frac{242}{2}`, r`121`]),
      h('Und unendlich viele?'),
      p(r`Nenn die Summe 1 + ½ + ¼ + ⅛ + … einfach S. Nach der 1 kommt dieselbe Reihe noch einmal, nur halb so groß. Also muss gelten:`),
      steps('Die Reihe steckt in sich selbst', [r`S=1+\frac{1}{2}\cdot S`, r`\frac{1}{2}\cdot S=1`, r`S=2`]),
      show(r`a+aq+aq^2+\ldots=\frac{a}{1-q}`, L('geometric-series')),
      p(r`In Worten: **erstes Glied durch (1 minus Faktor)**. Das gilt nur, wenn der Faktor zwischen −1 und 1 liegt. Bei 1 + 2 + 4 + 8 + … wird die Summe größer als jede Zahl.`),
      tip(r`Probier im Bereich Labs „Der springende Ball“: Stell den Rücksprung auf 0,9 und schau, wie viele Sprünge es braucht.`),
    ], S('geometric')),
    sec('induction', 'Warum stimmt das für jedes n?', [
      p(r`Die Formel \(\frac{n(n+1)}{2}\) stimmt für n = 100. Aber auch für n = 7 319? Alle Zahlen durchprobieren geht nicht. Dafür gibt es die **vollständige Induktion**, und sie funktioniert wie eine Reihe Dominosteine.`),
      ol(r`**Anfang:** Der erste Stein fällt. Rechne nach: Für n = 1 steht links 1 und rechts \(\frac{1\cdot 2}{2}=1\). Passt.`, r`**Schritt:** Jeder Stein wirft den nächsten um. Du nimmst an, die Formel stimmt für irgendein n, und zeigst, dass sie dann auch für n + 1 stimmt.`, r`**Fertig:** Stein 1 wirft Stein 2 um, der wirft Stein 3 um, und so fallen alle.`),
      p(r`Beim Schritt kommt links genau ein Summand dazu, nämlich n + 1. Den zählst du zur Formel und hoffst, dass die Formel mit n + 1 statt n herauskommt:`),
      steps('Der Schritt', [r`\frac{n(n+1)}{2}+(n+1) # Annahme plus neuer Summand`, r`(n+1)\cdot\left(\frac{n}{2}+1\right) # ausklammern`, r`\frac{(n+1)(n+2)}{2} # genau die Formel für n + 1`]),
      show(r`A(1)\ \text{und}\ \left(A(n)\Rightarrow A(n+1)\right)`, L('induction')),
      warn(r`Lass den Anfang nie weg. Bei der falschen Formel \(\frac{n(n+1)}{2}+5\) geht der Schritt genauso auf. Nur der Anfang verrät, dass sie nicht stimmt.`),
    ], S('induction')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`6+3+\frac{3}{2}+\ldots=2`, r`\frac{6}{1-\frac{1}{2}}=2`, r`Schon der erste Summand ist 6, die Summe kann nicht 2 sein. Oben im Bruch gehört das erste Glied hin, nicht immer die 1.`, r`\frac{6}{1-\frac{1}{2}}=12`),
      wrong(r`\sum_{k=3}^{7}2=8`, r`(7-3)\cdot 2=10`, r`Von 3 bis 7 sind es fünf Zahlen. Beide Enden zählen mit.`, r`(7-3+1)\cdot 2=10`),
      ul(r`Die Formel für unendlich viele Summanden bei einem Faktor über 1 verwenden. Für 1 + 2 + 4 + … käme −1 heraus, und das ist Unsinn.`),
    ]),
  ],
  everyday: [
    life({ icon: '🏀', title: 'Wie weit fliegt der Ball?', situation: r`Du lässt einen Basketball aus 4 m Höhe von der Tribüne fallen. Nach jedem Aufprall springt er halb so hoch wie vorher: 2 m, 1 m, ½ m und so weiter. In Gedanken hüpft er unendlich oft. Wie weit ist er insgesamt unterwegs, hinauf und hinunter zusammengezählt?`, model: r`Der erste Fall sind 4 m, nur abwärts. Danach geht jede Höhe hinauf **und** hinunter, zählt also doppelt. Die Höhen 2, 1, ½ … sind eine geometrische Reihe mit dem Anfang 2 und dem Faktor ½.`, calc: { 'alle Sprunghöhen': [r`\frac{2}{1-\frac{1}{2}}`, r`4`], 'ganzer Weg': [r`4+2\cdot 4`, r`12`] }, result: r`Der Ball legt insgesamt **12 m** zurück, obwohl er in Gedanken unendlich oft aufprallt.`, insight: r`Der erste Fall zählt nur einmal, das vergisst man leicht. In Wirklichkeit bleibt der Ball nach vielleicht zehn Sprüngen liegen. Bis dahin sind die 12 m aber schon fast erreicht.` }),
    life({ icon: '💊', title: 'Tabletten jeden Tag', situation: r`Du nimmst eine Woche lang jeden Morgen eine Tablette mit 60 mg Wirkstoff. Dein Körper baut in 24 Stunden zwei Drittel ab, ein Drittel ist am nächsten Morgen noch da. Dann kommt die nächste Tablette dazu. Sammelt sich der Wirkstoff immer weiter an, oder gibt es einen Höchstwert?`, model: r`Gleich nach der Einnahme sind im Körper: 60 von heute, ein Drittel davon von gestern, ein Neuntel von vorgestern und so weiter. Anfang 60, Faktor ⅓.`, calc: [r`\frac{60}{1-\frac{1}{3}}`, r`\frac{60}{\frac{2}{3}}`, r`90`], result: r`Die Menge nähert sich **90 mg** und geht nicht darüber hinaus.`, insight: r`Schon am dritten Tag sind es 60 + 20 + 6,7, also knapp 87 mg. Der Höchstwert ist nach wenigen Tagen praktisch erreicht. Mit solchen Rechnungen legt man Dosis und Abstand fest. Für dich gilt aber immer, was auf der Packung und vom Arzt steht.` }),
    life({ icon: '🪵', title: 'Holzstapel zählen', situation: r`Im Wald liegt ein Stapel Baumstämme: unten 12, in der Reihe darüber 11, dann 10 und so weiter bis zu einem einzigen Stamm ganz oben. Der Förster möchte wissen, wie viele es sind, und hat keine Lust, um den Stapel zu laufen.`, model: r`Das ist die Summe 1 + 2 + … + 12. Paare außen anfassen: Jedes ergibt 13, und es gibt 6 Paare.`, calc: [r`\frac{12\cdot 13}{2}`, r`6\cdot 13`, r`78`], result: r`Es sind **78 Stämme**.`, insight: r`Es genügt, die unterste Reihe zu zählen. Hört der Stapel oben schon bei 4 Stämmen auf, ziehst du die fehlenden 1 + 2 + 3 = 6 wieder ab.` }),
  ],
  engineering: [
    life({ icon: '🏦', title: 'Sparplan für eine Maschine', situation: r`Eine kleine Werkstatt legt am Ende jedes Jahres 10 000 € zurück, um in 3 Jahren eine neue Fräse zu kaufen. Die Bank zahlt 10 % Zinsen im Jahr (das ist hoch, rechnet sich aber leicht). Die erste Rate bekommt zweimal Zinsen, die zweite einmal, die dritte gar nicht. Wie viel Geld ist nach der dritten Rate da?`, model: r`Drei Summanden mit dem Faktor 1,1: 10 000 + 11 000 + 12 100. Das ist eine geometrische Summe mit n = 3.`, calc: [r`10000\cdot\frac{1{,}1^3-1}{1{,}1-1}`, r`10000\cdot\frac{0{,}331}{0{,}1}`, r`33100`], result: r`Nach drei Jahren sind **33 100 €** da, davon 3 100 € Zinsen.`, insight: r`Bei drei Raten kannst du auch einfach zusammenzählen. Bei 20 Jahren spart die Formel viel Arbeit. Kreditraten rechnet man genauso aus, nur andersherum.` }),
    life({ icon: '🔩', title: 'Schrauben im Lochkreis', situation: r`Ein großer runder Deckel wird mit Schrauben befestigt. Sie sitzen auf fünf Ringen, die ineinanderliegen: Im innersten Ring sind es 6 Schrauben, im nächsten 12, dann 18, und so geht es weiter bis zum fünften Ring. Du sollst die Schrauben bestellen und willst nicht in der Zeichnung zählen, denn dabei verliert man schnell den Überblick.`, model: r`Die Summe ist \(\sum_{k=1}^{5}6k\). Die 6 kommt vor die Summe, dahinter bleibt 1 + 2 + 3 + 4 + 5.`, calc: [r`6\cdot\frac{5\cdot 6}{2}`, r`6\cdot 15`, r`90`], result: r`Du brauchst **90 Schrauben**.`, insight: r`Einen festen Faktor vorzuziehen, macht fast jede Summe einfacher. Kommt ein sechster Ring dazu, zählst du nur 36 dazu und fängst nicht von vorn an.` }),
    life({ icon: '🎚️', title: 'Ein Zeiger pendelt sich ein', situation: r`Der Zeiger eines Messgeräts schlägt nach dem Einschalten aus und pendelt hin und her: erst 10 mm nach rechts, dann von dort 8 mm zurück, dann 6,4 mm nach rechts. Jeder Weg ist 80 % so lang wie der vorige, nur in die andere Richtung. Wo bleibt der Zeiger stehen, und welchen Weg reibt sein Lager dabei ab?`, model: r`Für die **Endstellung** wechselt das Vorzeichen, der Faktor ist −0,8. Für den **ganzen Weg** zählst du alles positiv, der Faktor ist 0,8.`, calc: { 'ganzer Weg': [r`\frac{10}{1-0{,}8}`, r`50`], 'Endstellung': [r`\frac{10}{1+0{,}8}`, r`\frac{50}{9} # # 5.56`] }, result: r`Der Zeiger bleibt bei etwa **5,6 mm** stehen und hat dabei **50 mm** zurückgelegt.`, insight: r`Derselbe Vorgang, zwei Fragen, zwei Vorzeichen. Überleg vorher, ob dich die Stellung oder der Weg interessiert.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Zähl alle Zahlen von 1 bis 40 zusammen.`, 1, [r`\frac{40\cdot 41}{2}`, r`20\cdot 41`, r`820`]),
    faded('Zwei Zeilen fehlen', r`Welchen Wert hat 9 + 3 + 1 + ⅓ + …?`, 2, [r`\frac{9}{1-\frac{1}{3}}`, r`\frac{9}{\frac{2}{3}}`, r`\frac{27}{2}`]),
    faded('Drei Zeilen fehlen', r`Schreib 0,777… als Bruch. Die Summanden sind 0,7 und 0,07 und 0,007 …`, 3, [r`S=0{,}7+0{,}1\cdot S`, r`0{,}9\cdot S=0{,}7`, r`S=\frac{0{,}7}{0{,}9}`, r`S=\frac{7}{9}`]),
  ],
  quiz: quiz(
    [r`Wie viele Summanden hat \(\sum_{k=2}^{9}k\)?`, r`8`, r`9-2+1=8`, r`8`],
    [r`Berechne \(\sum_{k=1}^{3}k^2\).`, r`14`, r`1+4+9=14`, r`14`],
    [r`Zähl alle Zahlen von 1 bis 20 zusammen.`, r`210`, r`\frac{20\cdot 21}{2}=210`, r`210`],
    [r`Welchen Wert hat 8 + 4 + 2 + 1 + …?`, r`16`, r`\frac{8}{1-\frac{1}{2}}=16`, r`16`],
    [r`Wie viel ist 1 + 2 + 4 + 8 + 16 + 32?`, r`63`, r`2^6-1=63`, r`63`],
    [r`Was muss bei der Induktion immer dabei sein?`, r`\text{Anfang und Schritt}`, '', r`? Anfang und Schritt / nur der Schritt / nur der Anfang`],
  ),
  summary: [
    box(r`1+2+\ldots+n=\frac{n(n+1)}{2}`, r`a+aq+aq^2+\ldots=\frac{a}{1-q}\quad(-1<q<1)`),
    p(r`**Merksatz:** Erstes Glied durch (1 minus Faktor). Und beim Zählen gehören beide Enden dazu.`),
  ],
});
