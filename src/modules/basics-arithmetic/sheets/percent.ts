/** Themenkarte Bruch und Prozent, Prozentrechnung, Dreisatz. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { GR, grLaw as L, grSkill as S } from '../ids';

const r = String.raw;

export const PERCENT_SHEET = sheet({
  id: 'gr/percent',
  moduleId: GR,
  title: 'Prozent und Dreisatz',
  icon: '🏷️',
  minutes: 12,
  skills: [S('fraction-percent'), S('percent'), S('rule-of-three')],
  lead: r`Prozent und Dreisatz begegnen dir beim Einkaufen, im Betrieb und auf jeder Rechnung. Dahinter steckt immer dieselbe Frage: Wie groß ist ein Teil im Vergleich zum Ganzen?`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Die Tafel Schokolade mit 100 Stückchen',
        r`Stell dir jede Menge als eine Tafel Schokolade vor, die in genau **100 Stückchen** geteilt ist. Ein Stückchen ist ein Prozent. Isst du 25 davon, war das ein Viertel der Tafel. Wie groß die Tafel ist, spielt keine Rolle: 25 Stückchen sind immer ein Viertel. Aber ein Stückchen von einer Riesentafel wiegt natürlich mehr als eines von einer kleinen.`,
        [
          ['ganze Tafel', 'das Ganze, 100 %, Grundwert'],
          ['ein Stückchen', r`1 %, also \(\frac{1}{100}\)`],
          ['wie viele Stückchen', 'Prozentsatz'],
          ['was sie zusammen wiegen', 'Prozentwert'],
        ],
        r`Mehr als 100 Stückchen hat eine Tafel nicht. Prozentzahlen dürfen aber größer werden: 150 % sind eineinhalb Tafeln.`,
      ),
      p(r`**Das musst du schon können:** mit dem Komma umgehen, siehe [[gr/decimals|Dezimalzahlen und Runden]].`),
    ]),
    sec('convert', 'Bruch, Dezimalzahl, Prozent', [
      p(r`Das sind drei Schreibweisen für dieselbe Größe, so wie „halb acht“, „19:30“ und „half past seven“. Du wechselst mit zwei Handgriffen: Der **Bruchstrich** heißt geteilt, und zu **Prozent** wandert das Komma zwei Stellen.`),
      steps(r`\(\frac38\) umwandeln`, [r`\frac{3}{8}`, r`0{,}375 # 3 geteilt durch 8`, r`\frac{37{,}5}{100} # also 37,5 Prozent`]),
      show(r`p\,\%=\frac{p}{100}`, L('percent')),
      table(['Bruch', 'Dezimalzahl', 'Prozent'], [r`\(\frac12\)`, '0,5', '50 %'], [r`\(\frac14\)`, '0,25', '25 %'], [r`\(\frac15\)`, '0,2', '20 %'], [r`\(\frac18\)`, '0,125', '12,5 %'], [r`\(\frac1{10}\)`, '0,1', '10 %'], [r`\(\frac1{100}\)`, '0,01', '1 %']),
      tip(r`Diese sechs Zeilen lohnt es sich auswendig zu lernen. Alles andere setzt du daraus zusammen: \(\frac38\) ist dreimal 12,5 %.`),
    ], S('fraction-percent')),
    sec('percent', 'Mit Prozenten rechnen', [
      p(r`Es gibt nur drei Größen: das **Ganze** \(G\), den **Teil** \(W\) und den **Prozentsatz** \(p\). Zwei davon kennst du, die dritte suchst du.`),
      show(r`W=\frac{p}{100}\cdot G`, L('percent-formula')),
      table(['Gesucht', 'Frage', 'Rechnung'], ['Teil', '20 % von 60 €?', r`\(0{,}2\cdot 60=12\)`], ['Prozentsatz', '12 € von 60 €?', r`\(\frac{12}{60}=0{,}2\), also 20 %`], ['Ganzes', '12 € sind 20 %. Wovon?', r`\(\frac{12}{0{,}2}=60\)`]),
      h('Teurer und billiger: der Faktor'),
      p(r`Bei 15 % Rabatt bezahlst du noch 85 %. Statt den Rabatt auszurechnen und abzuziehen, nimmst du gleich mal \(0{,}85\). Bei 19 % Aufschlag nimmst du mal \(1{,}19\).`),
      steps('240 € mit 15 % Rabatt', [r`240\cdot 0{,}85`, r`204`]),
      p(r`Der Faktor hilft auch **rückwärts**. Kennst du nur den Preis nach dem Rabatt, teilst du durch ihn:`),
      steps('Was kostete es vorher?', [r`0{,}85\cdot G=204`, r`G=\frac{204}{0{,}85}`, r`G=240`]),
      warn(r`Mehrere Änderungen nacheinander: Nimm die **Faktoren** mal, zähl nie die Prozente zusammen. Erst plus 20 %, dann minus 20 % ergibt \(1{,}2\cdot 0{,}8=0{,}96\), also 4 % weniger als am Anfang.`),
    ], S('percent')),
    sec('three', 'Dreisatz: über die Eins', [
      p(r`Der Dreisatz hat drei Zeilen. Zuerst schreibst du hin, was du weißt. Dann rechnest du auf **eins**. Dann auf die gesuchte Zahl. Vorher stellst du aber die wichtigste Frage: Wird es mehr oder weniger?`),
      h('Je mehr, desto mehr'),
      table(['Kabel', 'Preis', ''], ['5 m', '12 €', 'bekannt'], ['1 m', '2,40 €', 'durch 5'], ['8 m', '19,20 €', 'mal 8']),
      show(r`\frac{y_1}{x_1}=\frac{y_2}{x_2}`, L('proportion')),
      h('Je mehr, desto weniger'),
      p(r`3 Maschinen brauchen für einen Auftrag 8 Stunden. Mehr Maschinen brauchen **weniger** Zeit. Eine allein bräuchte dreimal so lange, und vier teilen sich diese Arbeit:`),
      table(['Maschinen', 'Stunden', ''], ['3', '8', 'bekannt'], ['1', '24', 'mal 3'], ['4', '6', 'durch 4']),
      ol('Mehr oder weniger? Laut aussprechen.', 'Auf eins rechnen.', 'Auf die gesuchte Zahl rechnen.', 'Prüfen: Passt die Richtung?'),
      tip(r`Manchmal gilt keins von beiden. Wer mit 20 Jahren 1,80 m groß ist, ist mit 40 nicht 3,60 m groß.`),
    ], S('rule-of-three')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`85\cdot 1{,}15=100`, r`85\cdot 1{,}15=100`, r`Der Rabatt von 15 % bezog sich auf den alten Preis 100 €, nicht auf 85 €. Rückwärts musst du durch 0,85 teilen.`, r`\frac{85}{0{,}85}=100`),
      wrong(r`1{,}2\cdot 0{,}8=1`, r`1{,}2\cdot 0{,}8=1`, r`Plus 20 % und minus 20 % heben sich nicht auf, weil sich die zweite Änderung auf mehr bezieht.`, r`1{,}2\cdot 0{,}8=0{,}96`),
      ul(r`\(0{,}05\) als 50 % lesen. Es sind zwei Stellen: 5 %.`, r`Bei mehr Maschinen mehr Zeit ausrechnen. Die Frage „mehr oder weniger?“ hätte es verhindert.`),
    ]),
    sec('tricks', 'Kopfrechentricks', [
      ul(r`**Über 10 %:** Komma eine Stelle nach links. 5 % ist die Hälfte davon, 15 % beides zusammen.`, r`**Tauschen:** 16 % von 25 ist dasselbe wie 25 % von 16, also 4.`, r`**Bekannte Brüche:** 25 % ist durch 4, 20 % ist durch 5, 12,5 % ist durch 8.`),
    ]),
  ],
  everyday: [
    life({ icon: '👟', title: 'Schuhe im Schlussverkauf', situation: r`Im Schaufenster stehen Schuhe für 80 €, darüber hängt ein rotes Schild: 30 % Rabatt. An der Kasse bekommst du mit deiner Kundenkarte noch einmal 10 % auf den reduzierten Preis. Du denkst: zusammen also 40 %. Stimmt das?`, model: r`Zwei Faktoren: Erst bleiben 70 %, davon bleiben noch 90 %.`, calc: [r`80\cdot 0{,}7\cdot 0{,}9`, r`56\cdot 0{,}9`, r`50{,}4`], result: r`Du zahlst **50,40 €**. Mit 40 % Rabatt wären es 48 € gewesen.`, insight: r`Der zweite Rabatt gilt nur noch auf 56 €, nicht auf 80 €. Deshalb sind es zusammen 37 % und nicht 40 %.` }),
    life({ icon: '🥞', title: 'Pfannkuchen für alle', situation: r`Dein Rezept ist für 4 Personen und braucht 300 g Mehl, 500 ml Milch und 2 Eier. Heute kommen spontan Freunde vorbei, und ihr seid zu sechst. Wie viel Mehl musst du abwiegen?`, model: r`Mehr Leute, mehr Mehl. Erst für eine Person, dann für sechs.`, calc: [r`\frac{300}{4}\cdot 6`, r`75\cdot 6`, r`450`], result: r`Du brauchst **450 g Mehl**, dazu 750 ml Milch und 3 Eier.`, insight: r`Der Umweg über „eine Person“ klappt mit jeder Zutat. Du musst ihn nur einmal verstehen.` }),
    life({ icon: '🧳', title: 'Umzug mit Freunden', situation: r`Beim letzten Umzug haben 3 Leute 6 Stunden lang Kisten geschleppt. Diesmal haben sich 5 Helfer angekündigt, und es sind ungefähr gleich viele Kisten. Wie lange dauert es wohl, wenn alle gleich schnell tragen?`, model: r`Mehr Helfer, weniger Zeit. Einer allein hätte dreimal so lange gebraucht.`, calc: [r`\frac{3\cdot 6}{5}`, r`\frac{18}{5}`, r`3{,}6`], result: r`Rund **3,6 Stunden**, also gut dreieinhalb.`, insight: r`In Wirklichkeit steht man sich im Treppenhaus irgendwann im Weg. Mit 50 Helfern dauert es nicht 22 Minuten. Der Dreisatz nimmt an, dass alle ungestört arbeiten.` }),
    life({ icon: '🔋', title: 'Akku mit 15 Prozent', situation: r`Dein Handy zeigt noch 15 %. Du weißt, dass ein voller Akku bei dir ungefähr 20 Stunden hält. Es ist 18 Uhr, und du kommst erst um 22 Uhr nach Hause.`, model: r`15 % von 20 Stunden. Über 10 %: das sind 2 Stunden, 5 % sind 1 Stunde.`, calc: [r`\frac{15}{100}\cdot 20`, r`3`], result: r`Der Akku hält noch **3 Stunden**, also bis 21 Uhr. Das reicht nicht.`, insight: r`10 % und 5 % im Kopf zusammensetzen geht schneller als jede Formel.` }),
  ],
  engineering: [
    life({ icon: '⚡', title: 'Wirkungsgrad einer Kette', situation: r`Ein Motor gibt 90 % der aufgenommenen Leistung weiter, das Getriebe dahinter noch einmal 80 % davon. In den Motor fließen 500 W. Was kommt am Ende an der Welle an, und wie gut ist die ganze Kette?`, model: r`Zwei Anteile hintereinander, also Faktoren malnehmen.`, calc: { 'Gesamtwirkungsgrad': [r`0{,}9\cdot 0{,}8`, r`0{,}72`], 'Leistung': [r`0{,}72\cdot 500`, r`360`] }, result: r`Es kommen **360 W** an, das sind 72 %.`, insight: r`Jedes weitere Bauteil macht das Ergebnis kleiner. Der Gesamtwirkungsgrad ist immer schlechter als der schlechteste Teil.` }),
    life({ icon: '📦', title: 'Ausschuss einplanen', situation: r`Ein Kunde braucht 570 einwandfreie Teile. Aus Erfahrung sind 5 % der gefertigten Teile unbrauchbar. Ein Kollege schlägt vor, einfach 5 % auf 570 draufzuschlagen, das wären rund 599 Teile. Reicht das?`, model: r`Die 5 % beziehen sich auf die **gefertigten** Teile. Gut sind also 95 % der gesuchten Menge.`, calc: [r`0{,}95\cdot G=570`, r`G=\frac{570}{0{,}95}`, r`G=600`], result: r`Es müssen **600 Teile** gefertigt werden, der Vorschlag wäre knapp zu klein.`, insight: r`Frag immer: Wovon sind das Prozent? Bei 5 % ist der Unterschied klein, bei 30 % Ausschuss wäre er riesig.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Schreib \(\frac{7}{20}\) als Dezimalzahl.`, 1, [r`\frac{7}{20}`, r`\frac{35}{100}`, r`0{,}35`]),
    faded('Zwei Zeilen fehlen', r`Ein Pullover kostet nach 20 % Rabatt 36 €. Was kostete er vorher?`, 2, [r`0{,}8\cdot G=36`, r`G=\frac{36}{0{,}8}`, r`G=45`]),
    faded('Drei Zeilen fehlen', r`4 Pumpen brauchen 9 Stunden. Wie lange brauchen 6?`, 3, [r`6\cdot x=4\cdot 9`, r`6\cdot x=36`, r`x=\frac{36}{6}`, r`x=6`]),
  ],
  quiz: quiz(
    [r`Schreib \(\frac{3}{4}\) in Prozent.`, r`75\,\%`, '', r`75 @%`],
    [r`Schreib 4 % als Dezimalzahl.`, r`0{,}04`, '', r`0{,}04`],
    [r`Wie viel sind 15 % von 60?`, r`9`, r`\frac{15}{100}\cdot 60=9`, r`9`],
    [r`Mit welchem Faktor rechnest du bei 25 % Rabatt?`, r`0{,}75`, r`1-0{,}25=0{,}75`, r`0{,}75`],
    [r`6 Hefte kosten 9 €. Was kosten 10 Hefte (in €)?`, r`15`, r`\frac{9}{6}\cdot 10=15`, r`15`],
    [r`Doppelt so viele Arbeiter: Was passiert mit der Bauzeit?`, r`\text{Sie halbiert sich}`, '', r`? Sie halbiert sich / Sie verdoppelt sich / Sie bleibt gleich`],
  ),
  summary: [
    box(r`p\,\%=\frac{p}{100}\qquad W=\frac{p}{100}\cdot G`, r`\text{Rabatt 15 \%: Faktor } 0{,}85`, r`\text{Dreisatz: bekannt, eins, gesucht}`),
    p(r`**Merksatz:** Erst fragen „Wovon?“ und „Mehr oder weniger?“, dann rechnen.`),
  ],
});
