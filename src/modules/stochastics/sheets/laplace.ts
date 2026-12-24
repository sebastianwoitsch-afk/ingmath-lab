/** Themenkarte Grundbegriffe und Laplace. */
import { analogy, box, faded, h, life, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { ST, stLaw as L, stSkill as S } from '../ids';

const r = String.raw;

export const LAPLACE_SHEET = sheet({
  id: 'st/laplace',
  moduleId: ST,
  title: 'Grundbegriffe und Laplace',
  icon: '🎲',
  minutes: 12,
  skills: [S('events'), S('laplace'), S('addition')],
  lead: r`Wahrscheinlichkeit ist Zählen: Wie viele der möglichen Ergebnisse sind die, die du willst? Daraus wird ein Bruch zwischen 0 und 1.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'ein Glas mit bunten Kugeln',
        r`In einem Glas liegen 3 rote und 7 blaue Kugeln. Du greifst blind hinein. Jede Kugel hat dieselbe Chance. Von 10 Kugeln sind 3 rot, also ist die Wahrscheinlichkeit für Rot \(\frac{3}{10}\), das sind 30 %.`,
        [
          ['alle Kugeln im Glas', r`Ergebnismenge \(\Omega\) (Omega)`],
          ['eine einzelne Kugel', r`Ergebnis \(\omega\)`],
          ['„Ich ziehe eine rote“', r`Ereignis \(E\)`],
          ['Rot durch alle', r`\(P(E)=\frac{3}{10}\)`],
          ['doch keine rote', r`Gegenereignis \(\overline{E}\)`],
        ],
        r`Das Zählen klappt nur, wenn alles **gleich wahrscheinlich** ist. „Es klappt oder es klappt nicht, also 50 %“ ist deshalb falsch.`,
      ),
      p(r`**Was heißt 30 % praktisch?** Nicht, dass bei 10 Versuchen genau dreimal Rot kommt. Sondern: Wiederholst du es sehr oft, kommt Rot in etwa 30 % der Fälle.`),
    ]),
    sec('words', 'Die Zeichen und was sie heißen', [
      table(['Zeichen', 'Gesprochen', 'Bedeutung'], [r`\(\Omega\)`, 'Omega', 'alle möglichen Ergebnisse'], [r`\(\left|E\right|\)`, 'Mächtigkeit von E', 'Anzahl der Ergebnisse in E'], [r`\(\overline{A}\)`, 'nicht A', 'A tritt nicht ein'], [r`\(A\cap B\)`, 'A geschnitten B', 'A **und** B'], [r`\(A\cup B\)`, 'A vereinigt B', 'A **oder** B (oder beide)']),
      tip(r`Merkhilfe: \(\cup\) sieht aus wie ein Topf, in den beides hineinkommt (oder). \(\cap\) ist die Brücke, auf der sich beide treffen (und).`),
      p(r`**Beispiel Würfel:** \(\Omega=\{1;2;3;4;5;6\}\). A: „gerade“ \(=\{2;4;6\}\), B: „größer als 3“ \(=\{4;5;6\}\). Dann ist \(A\cap B=\{4;6\}\) und \(A\cup B=\{2;4;5;6\}\).`),
      show(r`0\le P(A)\le1,\quad P(\Omega)=1`, L('axioms')),
      p(r`0 heißt unmöglich, 1 heißt sicher. Kommt mehr als 1 oder etwas Negatives heraus, steckt ein Fehler drin.`),
    ], S('events')),
    sec('laplace', 'Die Laplace-Regel', [
      show(r`P(E)=\frac{\left|E\right|}{\left|\Omega\right|}=\frac{\text{günstige}}{\text{mögliche}}`, L('laplace')),
      p(r`Benannt nach dem Mathematiker Pierre-Simon Laplace. „Günstig“ heißt nur: gehört zum Ereignis, auch wenn es etwas Schlechtes ist.`),
      steps('Zwei Würfel: Augensumme 7', [r`\frac{6}{6\cdot 6} # 1+6, 2+5, 3+4, 4+3, 5+2, 6+1`, r`\frac{1}{6}`]),
      warn(r`Die Augensummen 2 bis 12 sind **nicht** gleich wahrscheinlich. Zähle immer die 36 Würfelpaare, nicht die 11 Summen.`),
      h('Umweg über das Gegenteil'),
      show(r`P(\overline{A})=1-P(A)`, L('complement')),
      p(r`Alles zusammen ist 1. Was nicht A ist, ist der Rest. Bei „nicht“, „mindestens“ und „höchstens“ ist dieser Umweg oft kürzer.`),
      steps('Zwei Würfel: keine Sechs-Sechs', [r`1-\frac{1}{36}`, r`\frac{35}{36}`]),
    ], S('laplace')),
    sec('addition', 'A oder B: nichts doppelt zählen', [
      p(r`Von 30 Leuten spielen 12 Fußball, 9 Tennis und 4 beides. Wie viele machen mindestens eines? \(12+9=21\) zählt die 4 doppelt, also einmal abziehen: \(17\).`),
      show(r`P(A\cup B)=P(A)+P(B)-P(A\cap B)`, L('addition')),
      steps('Die Sportgruppe als Wahrscheinlichkeit', [r`\frac{12}{30}+\frac{9}{30}-\frac{4}{30}`, r`\frac{17}{30}`]),
      p(r`Schließen sich A und B aus (eine Karte kann nicht zugleich Herz und Pik sein), gibt es nichts doppelt, und du darfst einfach addieren. Man sagt dann **unvereinbar**.`),
    ], S('addition')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`P(A\cup B)=P(A)+P(B)`, r`\frac{12}{30}+\frac{9}{30}=\frac{17}{30}`, r`Ergibt \(\frac{21}{30}\), weil die 4 mit beiden Sportarten doppelt gezählt wurden.`, r`\frac{12}{30}+\frac{9}{30}-\frac{4}{30}=\frac{17}{30}`, undefined, r`P(A)+P(B)-P(A\cap B)`),
      wrong(r`P(\text{Summe }7)=\frac{1}{11}`, r`\frac{6}{36}=\frac{1}{11}`, r`Es gibt zwar 11 Summen, aber sie sind nicht gleich wahrscheinlich.`, r`\frac{6}{36}=\frac{1}{6}`, undefined, r`P(\text{Summe }7)=\frac{6}{36}`),
      ul(r`**„Jetzt muss doch mal eine 6 kommen!“** Der Würfel hat kein Gedächtnis. Auch nach zehn Würfen ohne 6 bleibt es \(\frac16\).`, r`„Mindestens 3“ enthält die 3, „mehr als 3“ nicht.`),
    ]),
    sec('tricks', 'Kopfrechentricks', [
      ul(r`**Zwei Würfel, Augensumme s:** Anzahl der Paare ist \(6-\left|s-7\right|\). Bei 9 also \(6-2=4\).`, r`**Prozent überschlagen:** \(\frac16\approx17\,\%\), \(\frac1{36}\approx3\,\%\), \(\frac18=12{,}5\,\%\).`, r`**Weniger zählen:** Hat E mehr als die Hälfte aller Ergebnisse, zähle das Gegenteil.`),
    ]),
  ],
  everyday: [
    life({
      icon: '🧦',
      title: 'Sockenschublade im Dunkeln',
      situation: r`In der Schublade liegen einzelne Socken: 8 schwarze, 6 blaue und 2 rote. Du ziehst im Dunkeln eine heraus. Wie wahrscheinlich ist sie nicht schwarz?`,
      model: r`16 Socken, jede gleich wahrscheinlich. Entweder die blauen und roten zählen oder über das Gegenteil.`,
      calc: { 'Direkt': [r`\frac{6+2}{16}`, r`\frac{1}{2}`], 'Über das Gegenteil': [r`1-\frac{8}{16}`, r`\frac{1}{2}`] },
      result: r`**50 %**.`,
      insight: r`Zwei Wege, ein Ergebnis: Das ist die beste Probe, die du haben kannst.`,
    }),
    life({
      icon: '🎂',
      title: 'Wochentag: An welchem Tag hat jemand Geburtstag?',
      situation: r`Wie wahrscheinlich fällt der Geburtstag eines Freundes dieses Jahr auf ein Wochenende?`,
      model: r`7 Wochentage, fast genau gleich häufig. 2 davon sind günstig.`,
      calc: [r`\frac{2}{7} # # 0.286`],
      result: r`Rund **29 %**.`,
      insight: r`Laplace ist hier eine Annahme: Ein Jahr hat 52 Wochen und 1 oder 2 Tage, also stimmt „gleich wahrscheinlich“ nicht ganz, aber gut genug.`,
    }),
    life({
      icon: '🃏',
      title: 'Kartenspiel: Herz oder König',
      situation: r`Du ziehst aus 32 Skatkarten eine. Wie wahrscheinlich ist sie ein Herz oder ein König?`,
      model: r`8 Herzkarten, 4 Könige. Der Herzkönig ist beides, also einmal abziehen.`,
      calc: [r`\frac{8}{32}+\frac{4}{32}-\frac{1}{32}`, r`\frac{11}{32} # # 0.344`],
      result: r`\(\frac{11}{32}\), also gut **34 %**.`,
      insight: r`Beim „oder“ immer fragen: Gibt es etwas, das beides ist?`,
    }),
    life({
      icon: '🎰',
      title: 'Glücksrad auf dem Volksfest',
      situation: r`Ein Glücksrad hat 20 gleich große Felder: 1 Hauptgewinn, 4 Kleingewinne, der Rest Nieten. Wie wahrscheinlich gewinnst du irgendetwas?`,
      model: r`Haupt- und Kleingewinn schließen sich aus, also addieren.`,
      calc: [r`\frac{1}{20}+\frac{4}{20}`, r`\frac{1}{4}`],
      result: r`**25 %**.`,
      insight: r`Entscheidend ist „gleich große Felder“. Sind die Nietenfelder breiter, musst du mit Winkeln statt mit Anzahlen rechnen.`,
    }),
    life({
      icon: '☔',
      title: 'Regenwahrscheinlichkeit 30 %',
      situation: r`Die Wetter-App meldet 30 % Regen für deinen Grillabend. Wie wahrscheinlich bleibt es trocken, und was bedeutet die Zahl überhaupt?`,
      model: r`Gegenereignis: Alles zusammen ist 1.`,
      calc: [r`1-0{,}3`, r`0{,}7`],
      result: r`Zu **70 %** bleibt es trocken.`,
      insight: r`Gemeint ist: An 100 Tagen mit so einer Wetterlage regnet es an etwa 30. Es heißt nicht, dass es 30 % des Tages regnet.`,
    }),
  ],
  engineering: [
    life({
      icon: '🏭',
      title: 'Qualitätskontrolle: Ein Teil aus der Kiste',
      situation: r`In einer Kiste mit 200 Schrauben sind 6 zu kurz und 5 verkratzt. 1 Schraube ist beides. Wie wahrscheinlich ist eine zufällig gegriffene in Ordnung?`,
      model: r`Erst „fehlerhaft“ mit dem Additionssatz, dann das Gegenteil.`,
      calc: { 'Fehlerhaft': [r`\frac{6}{200}+\frac{5}{200}-\frac{1}{200}`, r`\frac{1}{20}`], 'In Ordnung': [r`1-\frac{1}{20}`, r`0{,}95`] },
      result: r`**95 %**.`,
      insight: r`Das „oder“ steckt oft versteckt im Text: „fehlerhaft“ heißt hier zu kurz oder verkratzt.`,
    }),
    life({
      icon: '🔢',
      title: 'Seriennummer endet auf 0 oder 5',
      situation: r`Jedes Gerät, dessen Nummer durch 5 teilbar ist, geht in den Dauertest. Wie viele von 1200 Geräten erwartest du dort?`,
      model: r`2 von 10 Endziffern sind günstig. Die Anzahl ist Wahrscheinlichkeit mal Menge.`,
      calc: [r`\frac{2}{10}\cdot 1200`, r`240`],
      result: r`**240 Geräte**.`,
      insight: r`Wahrscheinlichkeit mal Anzahl gibt den erwarteten Wert. Darauf baut später der Erwartungswert auf.`,
    }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Ein Würfel: Wie wahrscheinlich ist eine Zahl unter 5?`, 1, [r`\frac{4}{6} # günstig: 1, 2, 3, 4`, r`\frac{2}{3}`]),
    faded('Zwei Zeilen fehlen', r`\(P(A)=0{,}5\), \(P(B)=0{,}4\), \(P(A\cap B)=0{,}2\). Wie groß ist die Wahrscheinlichkeit für weder A noch B?`, 2, [r`1-(0{,}5+0{,}4-0{,}2) # Gegenteil von „A oder B“`, r`1-0{,}7`, r`0{,}3`]),
    faded('Drei Zeilen fehlen', r`Zwei Würfel: Wie wahrscheinlich ist die Augensumme mindestens 4?`, 3, [r`1-\frac{1+2}{36} # Gegenteil: Summe 2 oder 3`, r`1-\frac{3}{36}`, r`1-\frac{1}{12}`, r`\frac{11}{12}`]),
  ],
  quiz: quiz(
    [r`Münze: Wahrscheinlichkeit für Zahl?`, r`\frac12`, '', r`\frac{1}{2}`],
    [r`Würfel: \(P(\text{gerade})\)?`, r`\frac36=\frac12`, r`\frac{3}{6}=\frac{1}{2}`, r`\frac{1}{2}`],
    [r`\(P(A)=0{,}85\). \(P(\overline{A})\)?`, r`0{,}15`, r`1-0{,}85=0{,}15`, r`0{,}15`],
    [r`Zwei Würfel: Augensumme 12?`, r`\frac{1}{36}`, '', r`\frac{1}{36}`],
    [r`Zwei Würfel: Pasch (zwei gleiche)?`, r`\frac{6}{36}=\frac16`, r`\frac{6}{36}=\frac{1}{6}`, r`\frac{1}{6}`],
    [r`Was bedeutet \(A\cap B\)?`, r`A\text{ und }B`, '', r`? A und B treten beide ein / A oder B tritt ein / A tritt ein, B nicht`],
  ),
  summary: [
    box(r`P(E)=\frac{\text{günstige}}{\text{mögliche}}\quad(\text{alles gleich wahrscheinlich})`, r`0\le P\le1`, r`P(\overline{A})=1-P(A)`, r`P(A\cup B)=P(A)+P(B)-P(A\cap B)`),
    p(r`**Merksatz:** Erst alles zählen, dann das Gewünschte, dann teilen.`),
  ],
  facts: [r`6-\left|9-7\right|=4`],
  numbers: [r`\frac{1}{6} # 0.17`, r`\frac{1}{36} # 0.03`],
});
