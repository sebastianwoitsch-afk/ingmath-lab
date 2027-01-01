/** Themenkarte: Koordinatenform und Schnitte mit Ebenen. */
import { analogy, box, faded, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { VG, vgLaw as L, vgSkill as S } from '../ids';

const r = String.raw;

export const PLANES_SHEET = sheet({
  id: 'vg/planes', moduleId: VG, title: 'Ebenen und ihre Schnitte', icon: '🔪', minutes: 15,
  skills: [S('plane-normal'), S('line-plane'), S('plane-plane')],
  lead: r`Wo trifft der Bohrer auf die schräge Fläche? Wo stoßen zwei Dachflächen zusammen? Mit der richtigen Schreibweise ist das **nur noch Einsetzen**. Der Trick: Statt zwei Richtungen merkst du dir nur eine, nämlich die, die senkrecht aus der Fläche heraussteht.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy('Der Nagel im Brett', r`Schlag einen Nagel senkrecht in ein Brett und halte das Brett irgendwie schräg. Siehst du nur den Nagel, weißt du genau, wie das Brett **geneigt** ist. Wie groß es ist oder wo der Nagel sitzt, spielt dafür keine Rolle. Dieser Nagel ist der Normalenvektor. Jetzt fehlt nur noch, **wo** das Brett ist. Dafür reicht eine einzige Zahl. Alle Bretter mit gleich stehendem Nagel sind parallel, wie ein Stapel.`, [['Nagel', 'Normalenvektor n'], ['Brett', 'Ebene'], ['Stapel Bretter', 'parallele Ebenen mit demselben n'], ['welches Brett im Stapel', 'die Zahl auf der rechten Seite']], r`Ob der Nagel lang oder kurz ist oder nach hinten herausschaut, ist egal. Darum zählt jedes Vielfache der Gleichung.`),
      p(r`**Das musst du schon können:** das Kreuzprodukt, siehe [[vg/cross|Kreuzprodukt, Fläche, Volumen]], und die Parameterform, siehe [[vg/lines|Geraden und Ebenen aufstellen]].`),
    ]),
    sec('normal', 'Von zwei Richtungen zur Koordinatenform', [
      p(r`Eine Platte geht durch A(1 | 3 | 1) und hat die Richtungen (1 | 0 | 2) und (0 | 1 | 1). Drei Schritte:`),
      ol(r`**Normalenvektor** mit dem Kreuzprodukt: \((1\;|\;0\;|\;2)\times(0\;|\;1\;|\;1)\) ergibt (−2 | −1 | 1). Alle Vorzeichen umdrehen ist erlaubt und schöner: (2 | 1 | −1).`, r`Die drei Zahlen kommen **vor x, y und z**: \(2x+y-z\).`, r`**A einsetzen**, das ergibt die rechte Seite.`),
      steps('Rechte Seite', [r`2\cdot 1+3-1`, r`4`]),
      show(r`2x+y-z=4`, L('plane-normal')),
      tip(r`**Ablesen geht auch rückwärts:** Aus \(2x+y-z=4\) bekommst du sofort den Normalenvektor (2 | 1 | −1). Fehlt ein Buchstabe, steht dort eine 0.`),
      p(r`**Liegt ein Punkt in der Ebene?** Einsetzen. Für (2 | 2 | 2):`),
      steps('Punktprobe', [r`2\cdot 2+2-2`, r`4`]),
      p(r`Kommt dieselbe Zahl heraus wie rechts, liegt er drin.`),
    ], S('plane-normal')),
    sec('line-plane', 'Wo trifft der Bohrer?', [
      p(r`Der Bohrer startet in (1 | 1 | 5) und läuft in Richtung (1 | 0 | −1). Die Fläche ist \(2x+y-z=4\). Setz die drei Zeilen der Geraden für x, y und z ein. Aus drei Unbekannten wird **eine**:`),
      steps('Nach t auflösen', [r`2(1+t)+1-(5-t)=4`, r`3t-2=4 # zusammengefasst`, r`3t=6`, r`t=2`]),
      p(r`**Noch nicht fertig!** t ist nur die Uhrzeit. Setz sie in die Gerade ein:`),
      show(r`S=\begin{pmatrix}1\\1\\5\end{pmatrix}+2\cdot\begin{pmatrix}1\\0\\-1\end{pmatrix}=\begin{pmatrix}3\\1\\3\end{pmatrix}`, L('line-plane')),
      steps('Probe in der Ebene', [r`2\cdot 3+1-3`, r`4`]),
      table(['Beim Auflösen passiert', 'Bedeutung'], ['t hat einen Wert', 'genau ein Schnittpunkt'], ['t fällt weg, Rest falsch (1 = 4)', 'Gerade läuft parallel vorbei'], ['t fällt weg, Rest stimmt (4 = 4)', 'Gerade liegt in der Ebene']),
    ], S('line-plane')),
    sec('two-planes', 'Zwei Ebenen treffen sich in einer Kante', [
      p(r`Denk an Zimmerwände. Zwei treffen sich in einer **Kante**, also in einer Geraden. Erst die Decke als dritte macht daraus eine Ecke.`),
      p(r`Beispiel: \(x+y=3\) und \(z=1\). Setz eine Koordinate gleich t und drück die anderen aus: \(x=t\), dann \(y=3-t\), und \(z=1\).`),
      show(r`\vec{x}=\begin{pmatrix}0\\3\\1\end{pmatrix}+t\cdot\begin{pmatrix}1\\-1\\0\end{pmatrix}`, L('two-planes')),
      p(r`Die Zahlen ohne t sind der Startpunkt, die Zahlen vor t die Richtung. **Schneller zur Richtung:** Kreuzprodukt der beiden Normalenvektoren.`),
      warn(r`Sind die Normalenvektoren Vielfache voneinander, gibt es keine Kante. Die Ebenen sind dann parallel oder ein und dieselbe.`),
    ], S('plane-plane')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\vec{n}\text{ liegt in der Ebene }x+y+z=3`, r`1\cdot 1+1\cdot 1+1\cdot 1=0`, r`Eine Richtung in der Ebene ergibt mit dem Normalenvektor 0. Hier kommt 3 heraus, denn der Normalenvektor steht senkrecht auf der Ebene.`, r`1\cdot 1+1\cdot(-1)+1\cdot 0=0`, undefined, r`\begin{pmatrix}1\\-1\\0\end{pmatrix}\text{ liegt in der Ebene }x+y+z=3`),
      ul('Bei t aufhören und t für die Antwort halten.', 'Zwei Ebenen in einem Punkt schneiden wollen.', 'Den Punkt statt des Normalenvektors vor x, y, z schreiben.'),
    ]),
  ],
  everyday: [
    life({ icon: '🌞', title: 'Wo landet der Schatten?', situation: r`Die Spitze eines Sonnenschirms ist bei (2 | 3 | 2,5) m. Die Sonnenstrahlen laufen in Richtung (2 | 1 | −1). Wo auf dem Boden landet der Schatten der Spitze? Der Boden ist die Ebene \(z=0\).`, model: r`Untere Zeile: \(2{,}5-t=0\), also \(t=2{,}5\).`, calc: { 'x in m': [r`2+2{,}5\cdot 2`, r`7`], 'y in m': [r`3+2{,}5\cdot 1`, r`5{,}5`] }, result: r`Bei **(7 | 5,5)**, also über 5 m entfernt.`, insight: r`Die Sonne steht hier tief. Am Mittag ist die Richtung fast (0 | 0 | −1), und der Schatten bleibt unter dem Schirm.` }),
    life({ icon: '🍰', title: 'Der schräge Tortenschnitt', situation: r`Du schneidest eine 6 cm hohe Torte schräg an. Das Messer geht oben durch die Punkte mit \(x=2\) und unten durch die mit \(x=5\). Der Schnitt liegt in der Ebene \(2x+z=10\). Wie weit ist er auf halber Höhe?`, model: r`Halbe Höhe heißt \(z=3\). Einsetzen und nach x auflösen.`, calc: [r`2x+3=10`, r`2x=7`, r`x=3{,}5`], result: r`Genau bei **3,5 cm**, in der Mitte zwischen 2 und 5.`, insight: r`In der Gleichung fehlt y. Das heißt: Der Schnitt läuft in y-Richtung einfach gerade durch, so wie das Messer.` }),
    life({ icon: '🏕️', title: 'Die Firststange im Zelt', situation: r`Die beiden Zeltwände liegen in den Ebenen \(2x+z=4\) und \(-2x+z=0\), in Metern. Wo verläuft oben die Stange, und wie hoch ist das Zelt?`, model: r`Beide Gleichungen addieren: \(2z=4\).`, calc: { 'Höhe': [r`2z=4`, r`z=2`], 'Seite': [r`2x+2=4`, r`x=1`] }, result: r`Die Stange verläuft bei x = 1 in **2 m Höhe**, entlang der y-Richtung.`, insight: r`Über y sagt keine der beiden Gleichungen etwas. Darum ist die Schnittmenge eine ganze Gerade und kein Punkt.` }),
  ],
  engineering: [
    life({ icon: '🤖', title: 'Roboterarm auf schräger Fläche', situation: r`Ein Roboter soll ein Loch senkrecht in die Fläche \(x+2y+2z=12\) bohren, und zwar im Punkt (2 | 1 | 4). Er soll 3 cm darüber starten. Wo ist sein Startpunkt?`, model: r`Senkrecht heißt: entlang des Normalenvektors (1 | 2 | 2). Seine Länge ist 3, also genau einmal diesen Vektor weiter.`, calc: { 'Länge des Normalenvektors': [r`\sqrt{1^2+2^2+2^2}`, r`3`], 'Punkt liegt in der Fläche': [r`2+2\cdot 1+2\cdot 4`, r`12`] }, result: r`Start in **(3 | 3 | 6)**, Bohrrichtung (−1 | −2 | −2).`, insight: r`Der Normalenvektor ist für jeden Roboter die wichtigste Angabe: So richtet er sein Werkzeug aus.` }),
    life({ icon: '🏗️', title: 'Schweißnaht zwischen zwei Blechen', situation: r`Zwei Bleche liegen in den Ebenen \(x+y+z=6\) und \(x-y+z=2\). Wo verläuft die Naht?`, model: r`Die zweite Gleichung von der ersten abziehen: \(2y=4\).`, calc: { 'y': [r`2y=4`, r`y=2`], 'z mit x = t, hier t = 1': [r`6-1-2`, r`3`] }, result: r`y ist immer 2, und \(z=4-x\). Die Naht läuft durch (0 | 2 | 4) in Richtung **(1 | 0 | −1)**.`, insight: r`Der Schweißroboter bekommt genau diese Gerade als Bahn. Anfang und Ende liefern die nächsten Bauteilkanten.` }),
    life({ icon: '🎮', title: 'Was verdeckt was?', situation: r`Ein Computerspiel schickt für jeden Bildpunkt einen Strahl vom Auge (0 | 0 | 0) in Richtung (1 | 2 | 2). Vor dir stehen zwei Wände: \(x+y=6\) und \(z=3\). Welche siehst du?`, model: r`Strahl einsetzen und t vergleichen. Das kleinere t ist näher.`, calc: { 'erste Wand: 3t = 6': [r`\frac{6}{1+2}`, r`2`], 'zweite Wand: 2t = 3': [r`\frac{3}{2}`, r`1{,}5`] }, result: r`Die **zweite** Wand, sie kommt bei t = 1,5 zuerst.`, insight: r`Eine Grafikkarte rechnet das milliardenfach in der Sekunde. Raytracing heißt genau das: Gerade schneidet Ebene.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Ebene \(3x-y+2z=d\) durch (1 | 2 | 4). Wie groß ist d?`, 1, [r`3\cdot 1-2+2\cdot 4`, r`3-2+8`, r`9`]),
    faded('Zwei Zeilen fehlen', r`Gerade (0 | 1 | 2) + t · (1 | 1 | 1), Ebene \(x+y+z=9\). Wie groß ist t?`, 2, [r`t+1+t+2+t=9`, r`3t=6`, r`t=2`]),
    faded('Drei Zeilen fehlen', r`Gerade (4 | 0 | 1) + t · (−1 | 2 | 0), Ebene \(2x+3y+z=17\). Wie groß ist t?`, 3, [r`2(4-t)+3\cdot 2t+1=17`, r`4t+9=17`, r`4t=8`, r`t=2`]),
  ],
  quiz: quiz(
    [r`Wie heißt der mittlere Eintrag des Normalenvektors von \(3x-5y+z=2\)?`, r`-5`, '', r`-5`],
    [r`Liegt (1 | 1 | 1) in \(2x+y+z=4\)?`, r`\text{ja}`, r`2\cdot 1+1+1=4`, r`? ja / nein`],
    [r`Beim Einsetzen kommt \(t=3\) heraus. Bist du fertig?`, r`\text{nein}`, '', r`? nein / ja`],
    [r`Was haben zwei Ebenen gemeinsam, die nicht parallel sind?`, r`\text{eine Gerade}`, '', r`? eine Gerade / einen Punkt / nichts`],
    [r`Gerade (1 | 0 | 0) + t · (2 | 0 | 0), Ebene \(x=7\). Wie groß ist t?`, r`3`, r`\frac{7-1}{2}=3`, r`3`],
  ),
  summary: [
    box(r`n_1x+n_2y+n_3z=d`, r`S=\vec{a}+t\cdot\vec{u}`, r`\vec{u}=\vec{n}_1\times\vec{n}_2`),
    ol('Koordinatenform: Kreuzprodukt, vor x, y, z schreiben, Punkt einsetzen.', 'Gerade und Ebene: einsetzen, t ausrechnen, t in die Gerade.', 'Zwei Ebenen: eine Koordinate gleich t, Rest ausdrücken.', 'Probe: Punkte einsetzen kostet fast keine Zeit.'),
  ],
});
