/** Themenkarte: Gauß-Verfahren als Matrix, Rang und Lösbarkeit. */
import { analogy, box, faded, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, wrong } from '@core/knowledge/sheet-build';
import { MX, mxLaw as L, mxSkill as S } from '../ids';

const r = String.raw;

export const GAUSS_SHEET = sheet({
  id: 'mx/gauss', moduleId: MX, title: 'Nullen schaffen, Zeile für Zeile', icon: '🪜', minutes: 16,
  skills: [S('system'), S('rank')],
  lead: r`Drei Unbekannte, drei Gleichungen, und überall stehen x, y und z herum. Lass die Buchstaben einfach weg und schreib nur die Zahlen auf. Dann räumst du Zeile für Zeile auf, bis eine **Treppe aus Nullen** dasteht. Den Rest liest du fast nur noch ab.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy('Drei Kassenzettel', r`Auf dem ersten Zettel stehen ein Kaffee und zwei Brezen für 8 €, auf dem zweiten drei Kaffee und eine Breze für 9 €. Nimm den ersten Zettel dreimal: drei Kaffee, sechs Brezen, 24 €. Zieh das vom zweiten ab, und der Kaffee ist verschwunden. Übrig bleiben nur noch Brezen, also kannst du ihren Preis ausrechnen.`, [['Zettel', 'Zeile der Matrix'], ['Ware', 'Spalte'], ['Preis unten auf dem Zettel', 'Zahl rechts vom Strich'], ['Zettel voneinander abziehen', 'Zeilenumformung']], r`Echte Zettel haben keine negativen Mengen. Beim Umformen entstehen sie ständig, und das ist völlig in Ordnung.`),
      p(r`**Das musst du schon können:** ein Gleichungssystem mit zwei Unbekannten lösen, siehe [[eq/systems|Gleichungssysteme]].`),
    ]),
    sec('matrix', 'Vom System zur Matrix', [
      p(r`Nur die Zahlen zählen. Links vom Strich stehen die Zahlen vor den Unbekannten, rechts das Ergebnis.`),
      show(r`\begin{aligned}x+2y&=8\\3x+y&=9\end{aligned}\;\rightarrow\;\left(\begin{array}{cc|c}1&2&8\\3&1&9\end{array}\right)`, L('gauss')),
      tip(r`Kommt eine Unbekannte in einer Gleichung nicht vor, steht dort eine **0**. Eine Lücke gibt es nicht.`),
      p(r`Erlaubt sind drei Dinge, und immer für die **ganze Zeile samt der Zahl rechts**:`),
      ul('zwei Zeilen tauschen', 'eine Zeile mal eine Zahl nehmen, nur nicht mal 0', 'zu einer Zeile ein Vielfaches einer anderen dazuzählen oder abziehen'),
      p(r`Hier soll unten links eine 0 hin. Dort steht 3, darüber 1. Also: **zweite Zeile minus 3-mal die erste**.`),
      steps('in der Spalte von y', [r`1-3\cdot 2`, r`-5`]),
      steps('rechts vom Strich', [r`9-3\cdot 8`, r`-15`]),
      show(r`\left(\begin{array}{cc|c}1&2&8\\0&-5&-15\end{array}\right)`),
      steps('Zweite Zeile lesen: −5y = −15', [r`(-15):(-5)`, r`3`]),
      steps('In die erste einsetzen: x = 8 − 2y', [r`8-2\cdot 3`, r`2`]),
      p(r`Der Kaffee kostet 2 €, die Breze 3 €.`),
    ], S('system')),
    sec('sheet', 'So hilft dir das Gauß-Blatt', [
      p(r`In den Aufgaben liegt über den Antwortfeldern ein **Gauß-Blatt**. Tipp eine Zeile an und schreib die neue hin. Die App rechnet nach, **welche Umformung** das war, und schreibt sie daneben. Passt eine Zahl nicht, sagt sie dir, in welcher Spalte.`),
      p(r`Auf dem Blatt kannst du nichts falsch machen. Gezählt wird nur, was du am Ende in die Felder schreibst.`),
    ]),
    sec('rank', 'Lösbarkeit und Rang', [
      p(r`Manchmal verschwindet beim Umformen eine ganze Zeile. Dann hat sie **nichts Neues** gesagt.`),
      p(r`Der **Rang** zählt die Zeilen, die übrig bleiben. Er sagt, wie viele Gleichungen wirklich etwas wert sind.`),
      table(['letzte Zeile', 'gelesen', 'Lösungen'], ['0 0 4 | 8', '4z = 8', 'genau eine'], ['0 0 0 | 0', '0 = 0', 'unendlich viele'], ['0 0 0 | 5', '0 = 5', '**keine**']),
      show(r`\operatorname{rg}(A)<\operatorname{rg}(A|\vec{b})\;\Rightarrow\;\text{keine Lösung}`, L('rank')),
      p(r`**Was bringt das?** Du siehst vor dem Rechnen, ob sich die Mühe lohnt. Und du siehst bei einer Messreihe, ob du genug unabhängige Messungen hast.`),
    ], S('rank')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\left(\begin{array}{cc|c}1&2&8\\0&-5&9\end{array}\right)`, r`9-3\cdot 8=9`, r`Die Zahl rechts vom Strich wurde vergessen. Sie gehört zur Zeile und macht jede Umformung mit.`, r`9-3\cdot 8=-15`, undefined, r`\left(\begin{array}{cc|c}1&2&8\\0&-5&-15\end{array}\right)`),
      ul('Eine Zeile 0 = 0 für „keine Lösung“ halten. Sie ist immer wahr und verbietet nichts.', 'Den Rang an den Zeilen der Ausgangsmatrix abzählen, ohne umzuformen.', 'Zwei Umformungen auf einmal machen und dabei eine alte Zeile verwenden.'),
    ]),
  ],
  everyday: [
    life({ icon: '🎟️', title: 'Kinder und Erwachsene', situation: r`Im Kino waren 200 Leute. Kinder zahlen 6 €, Erwachsene 10 €. In der Kasse liegen 1560 €. Wie viele Kinder waren es?`, model: r`Zeilen (1 | 1 | 200) und (6 | 10 | 1560). Zweite minus 6-mal die erste macht vorn eine 0.`, calc: { 'rechts bleibt': [r`1560-6\cdot 200`, r`360`], 'Erwachsene': [r`360:(10-6)`, r`90`], 'Kinder': [r`200-90`, r`110`] }, result: r`**110 Kinder** und 90 Erwachsene.`, insight: r`Der Gauß-Schritt hat auch eine Bedeutung: Wären alle Kinder gewesen, lägen 1200 € in der Kasse. Die 360 € mehr kommen von den Erwachsenen, 4 € von jedem.` }),
    life({ icon: '🥜', title: 'Studentenfutter mischen', situation: r`Nüsse kosten 12 € je Kilo, Rosinen 6 €. Du willst 3 kg Mischung, die zusammen 30 € kostet. Wie viel Nüsse brauchst du?`, model: r`Zeilen (1 | 1 | 3) und (12 | 6 | 30). Zweite minus 12-mal die erste.`, calc: { 'rechts bleibt': [r`30-12\cdot 3`, r`-6`], 'Rosinen in kg': [r`(-6):(6-12)`, r`1`], 'Nüsse in kg': [r`3-1`, r`2`] }, result: r`**2 kg Nüsse und 1 kg Rosinen**.`, insight: r`Verlangst du einen Preis über 36 €, kommt eine negative Menge Rosinen heraus. Die Mathematik findet das lösbar, der Laden nicht. Darum prüfst du am Ende immer, ob das Ergebnis Sinn hat.` }),
    life({ icon: '🔋', title: 'Zweimal dasselbe gemessen', situation: r`Ein Freund rät dir: „Zwei Batterien und eine Lampe wiegen 90 g. Vier Batterien und zwei Lampen wiegen 180 g.“ Kannst du daraus das Gewicht der Batterie ausrechnen?`, model: r`Zweite Zeile minus 2-mal die erste.`, calc: { 'Batterien': [r`4-2\cdot 2`, r`0`], 'Lampen': [r`2-2\cdot 1`, r`0`], 'rechts': [r`180-2\cdot 90`, r`0`] }, result: r`**Nein.** Es bleibt 0 = 0, der Rang ist 1.`, insight: r`Die zweite Messung war nur die erste in doppelt. Du brauchst eine, die anders gemischt ist, zum Beispiel eine Batterie und eine Lampe.` }),
  ],
  engineering: [
    life({ icon: '🔌', title: 'Ströme in zwei Maschen', situation: r`In einer Schaltung gelten für zwei Maschenströme die Gleichungen 5x − 2y = 8 und −2x + 4y = 0, in Ampere. Wie groß ist x?`, model: r`Zweite Zeile durch 2 und nach oben tauschen, dann vorn eine 0 schaffen. Kürzer: Aus der zweiten folgt x = 2y.`, calc: { 'y in A': [r`8:(5\cdot 2-2)`, r`1`], 'x in A': [r`2\cdot 1`, r`2`] }, result: r`**2 A** in der ersten Masche, 1 A in der zweiten.`, insight: r`Simulationsprogramme für Schaltungen tun genau das, nur mit tausenden Zeilen. Dort stehen fast überall Nullen, und die lassen sie geschickt aus.` }),
    life({ icon: '🏗️', title: 'Die Last auf drei Stützen', situation: r`Ein Träger liegt auf drei Stützen. Aus dem Gleichgewicht bekommst du nur zwei Gleichungen: Kräfte nach oben gleich Last, und Drehmomente gleich null. Gesucht sind drei Kräfte.`, model: r`Zahl der Unbekannten minus Rang ergibt, wie viele frei bleiben.`, calc: [r`3-2`, r`1`], result: r`**Eine Kraft bleibt frei.** Das System hat unendlich viele Lösungen.`, insight: r`In der Statik heißt das „einfach statisch unbestimmt“. Die fehlende Gleichung liefert die Verformung: Wie stark biegt sich der Träger? Ein Tisch mit vier Beinen wackelt aus demselben Grund.` }),
    life({ icon: '🧪', title: 'Legierung aus drei Resten', situation: r`Du schmelzst drei Reste mit 10 %, 20 % und 40 % Kupfer zusammen. Heraus kommen sollen 10 kg mit 25 % Kupfer, und vom ersten und zweiten Rest willst du gleich viel nehmen.`, model: r`Gleich viel heißt: x und y zusammen haben im Schnitt 15 % Kupfer. Nenn ihre Summe s und den dritten Rest z.`, calc: { 'z in kg': [r`\frac{0{,}25\cdot 10-0{,}15\cdot 10}{0{,}4-0{,}15}`, r`4`], 'x und y je in kg': [r`(10-4):2`, r`3`] }, result: r`**3 kg, 3 kg und 4 kg**.`, insight: r`Ohne die dritte Bedingung „gleich viel“ gäbe es unendlich viele Mischungen. In der Praxis nimmt man dann die billigste, und das ist schon die Grundidee der Optimierung.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Zeile II ist (2 | 7 | 20), Zeile I ist (1 | 3 | 8). Was steht nach II minus 2 mal I rechts vom Strich?`, 1, [r`20-2\cdot 8`, r`20-16`, r`4`]),
    faded('Zwei Zeilen fehlen', r`Dieselben Zeilen. In der Mitte steht danach 1, rechts 4. Also ist y = 4. Wie groß ist x aus x + 3y = 8?`, 2, [r`8-3\cdot 4`, r`8-12`, r`-4`]),
    faded('Zwei Zeilen fehlen', r`Für welches a verschwindet in Zeile II (3 | a) nach „II minus 3 mal (1 | 4)“ auch die zweite Zahl?`, 2, [r`0+3\cdot 4`, r`0+12`, r`12`]),
  ],
  quiz: quiz(
    [r`Die letzte Zeile heißt 0 0 0 | 3. Wie viele Lösungen?`, r`\text{keine}`, '', r`? keine / genau eine / unendlich viele`],
    [r`Zeile II ist (4 | 1), Zeile I ist (2 | 3). Mit wie viel mal I, abgezogen, wird vorn 0?`, r`2`, r`4-2\cdot 2=0`, r`2`],
    [r`Und was steht dann an der zweiten Stelle?`, r`-5`, r`1-2\cdot 3=-5`, r`-5`],
    [r`Zwei Zeilen, die zweite ist das Dreifache der ersten. Welcher Rang?`, r`1`, '', r`1`],
    [r`Was ist **nicht** erlaubt?`, r`\text{eine Zeile mal 0}`, '', r`? eine Zeile mal 0 / Zeilen tauschen / eine Zeile mal −1`],
  ),
  summary: [
    box(r`(A\,|\,\vec{b})\;\rightarrow\;\text{Treppe aus Nullen}`, r`\text{dann von unten auflösen}`),
    ol('Nur die Zahlen aufschreiben, fehlende Unbekannte als 0.', 'Spalte für Spalte Nullen unter die Diagonale.', 'Die Zahl rechts macht immer mit.', 'Übrige Zeilen zählen: Das ist der Rang.', '0 = 0 heißt frei, 0 = 5 heißt unlösbar.'),
  ],
});
