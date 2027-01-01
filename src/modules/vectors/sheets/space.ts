/** Themenkarte: Schnittwinkel und Abstände. */
import { analogy, box, faded, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { VG, vgLaw as L, vgSkill as S } from '../ids';

const r = String.raw;

export const SPACE_SHEET = sheet({
  id: 'vg/space', moduleId: VG, title: 'Winkel und Abstände im Raum', icon: '📏', minutes: 14,
  skills: [S('angles'), S('distance'), S('skew')],
  lead: r`Passt das neue Rohr noch zwischen die alten? Rutscht der Bohrer auf der schrägen Fläche ab? Ausprobieren wäre teuer. Zum Glück stecken beide Antworten schon in den Vektoren, du musst sie nur herausholen.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy('Der Regentropfen auf dem Schirm', r`Ein Tropfen hängt über deinem schräg gehaltenen Regenschirm. Der **kürzeste Weg** zum Stoff geht nicht senkrecht nach unten, sondern senkrecht **auf den Stoff** zu, also in Richtung des Nagels aus der letzten Karte. Jeder andere Weg ist länger. Genauso ist es mit dem Winkel: Triffst du in Richtung des Nagels auf, sind es 90° zur Fläche. Je weiter du davon abweichst, desto flacher wird es.`, [['Tropfen', 'Punkt P'], ['Stoff', 'Ebene'], ['kürzester Weg', 'Lot, in Richtung des Normalenvektors'], ['flach auftreffen', 'kleiner Schnittwinkel']], r`Ein echter Tropfen fällt natürlich nach unten. Die Mathematik fragt nur nach der kürzesten Strecke.`),
      p(r`**Das musst du schon können:** Skalarprodukt und Normalenvektor, siehe [[vg/products|Wie viel zeigt in meine Richtung?]] und [[vg/planes|Ebenen und ihre Schnitte]].`),
    ]),
    sec('angle', 'Der Winkel, unter dem es sich trifft', [
      p(r`Alle drei Fälle laufen gleich: Skalarprodukt, **Betrag**, durch beide Längen teilen. Nur die letzte Taste ist verschieden.`),
      table(['Was?', 'Nimm', 'Taste'], ['zwei Geraden', 'beide Richtungen', 'arccos'], ['zwei Ebenen', 'beide Normalen', 'arccos'], ['**Gerade und Ebene**', 'Richtung und Normale', '**arcsin**']),
      show(r`\cos\alpha=\frac{|\vec{u}\cdot\vec{v}|}{|\vec{u}|\cdot|\vec{v}|},\quad\sin\alpha=\frac{|\vec{u}\cdot\vec{n}|}{|\vec{u}|\cdot|\vec{n}|}`, L('angles')),
      p(r`**Warum einmal Sinus?** Der Normalenvektor steht selbst schon senkrecht auf der Fläche. Sind es 30° zum Nagel, bleiben 60° zum Brett. Der Sinus erledigt dieses „90° minus“ gleich mit.`),
      p(r`Ein Bohrer läuft in Richtung (2 | 1 | 2) auf die Fläche \(x+2y+2z=5\) zu. Skalarprodukt 8, beide Längen sind 3:`),
      steps('Sinus des Bohrwinkels', [r`\frac{|2\cdot 1+1\cdot 2+2\cdot 2|}{\sqrt{2^2+1^2+2^2}\cdot\sqrt{1^2+2^2+2^2}}`, r`\frac{8}{9} # # 0.8889`]),
      p(r`arcsin macht daraus rund 62,7°. Das ist steil genug, der Bohrer rutscht nicht ab.`),
    ], S('angles')),
    sec('distance', 'Der kürzeste Weg', [
      p(r`**Punkt und Ebene:** Alles auf eine Seite bringen, den Punkt einsetzen, Betrag nehmen, durch die Länge des Normalenvektors teilen. Für P(1 | 2 | 3) und \(2x+2y+z=0\):`),
      steps('Abstand', [r`\frac{|2\cdot 1+2\cdot 2+3-0|}{\sqrt{2^2+2^2+1^2}}`, r`\frac{9}{3}`, r`3`]),
      show(r`d(P,E)=\frac{|n_1p_1+n_2p_2+n_3p_3-d|}{|\vec{n}|}`, L('distance')),
      p(r`**Punkt und Gerade:** Der Weg vom Startpunkt zu P und die Richtung spannen ein Parallelogramm auf. Seine Fläche ist Grundseite mal Höhe, und die Höhe ist der Abstand. Also Länge des Kreuzprodukts durch Länge der Richtung. Beispiel: Kreuzprodukt (4 | 4 | 2), Richtung (1 | −2 | 2):`),
      steps('Abstand', [r`\frac{\sqrt{4^2+4^2+2^2}}{\sqrt{1^2+(-2)^2+2^2}}`, r`\frac{6}{3}`, r`2`]),
      warn(r`**Teilen nicht vergessen!** Ohne das Teilen misst du mit einem gedehnten Maßband. Schreibst du die Ebene als \(4x+4y+2z=0\), käme ja plötzlich das Doppelte heraus, obwohl es dieselbe Ebene ist.`),
    ], S('distance')),
    sec('skew', 'Zwei Rohre, die aneinander vorbeilaufen', [
      p(r`Bei windschiefen Geraden gibt es genau eine Stelle, an der sie sich am nächsten sind. Die kürzeste Verbindung dort steht **auf beiden senkrecht**. So einen Vektor liefert das Kreuzprodukt der Richtungen. Dann brauchst du nur noch den Anteil des Wegs zwischen den Startpunkten in diese Richtung.`),
      show(r`d=\frac{|(\vec{b}-\vec{a})\cdot(\vec{u}\times\vec{v})|}{|\vec{u}\times\vec{v}|}`, L('skew')),
      p(r`Beispiel: Das Kreuzprodukt der Richtungen ist (2 | −1 | 2), der Weg zwischen den Startpunkten (3 | 4 | 5).`),
      steps('Abstand der Mittellinien', [r`\frac{|3\cdot 2+4\cdot(-1)+5\cdot 2|}{\sqrt{2^2+(-1)^2+2^2}}`, r`\frac{12}{3}`, r`4`]),
      tip(r`Rohre sind dick. Zieh noch **beide Radien** ab, dann weißt du, wie viel Platz bleibt. Kommt etwas Negatives heraus, stoßen sie zusammen.`),
    ], S('skew')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`d(P,E)=|2\cdot 1+2\cdot 2+3|`, r`|2\cdot 1+2\cdot 2+3|=3`, r`Links steht 9. Der Abstand ist aber 3, weil der Normalenvektor (2 | 2 | 1) selbst 3 lang ist.`, r`\frac{|2\cdot 1+2\cdot 2+3|}{3}=3`, undefined, r`d(P,E)=\frac{|2\cdot 1+2\cdot 2+3|}{3}`),
      ul('Bei Gerade und Ebene arccos drücken. Das ist der Winkel zum Nagel, nicht zum Brett.', 'Einen stumpfen Winkel als Schnittwinkel angeben. Gemeint ist immer der kleinere.', 'Den Abstand der Startpunkte für den Abstand der Geraden halten.'),
    ]),
  ],
  everyday: [
    life({ icon: '🌊', title: 'Der flache Stein', situation: r`Ein Stein springt am besten übers Wasser, wenn er mit etwa 20° auftrifft. Deiner fliegt mit 12 m/s nach vorn und 4 m/s nach unten. Stimmt der Winkel?`, model: r`Richtung (12 | 0 | −4), die Wasserfläche hat den Normalenvektor (0 | 0 | 1).`, calc: { 'Sinus des Winkels': [r`\frac{|-4|}{\sqrt{12^2+0^2+(-4)^2}} # # 0.316`] }, result: r`arcsin ergibt rund **18,4°**. Fast perfekt.`, insight: r`Hier hättest du auch den Tangens nehmen können: 4 durch 12. Bei einer waagerechten Fläche geht beides, bei einer schrägen nur noch der Weg mit dem Normalenvektor.` }),
    life({ icon: '💡', title: 'Lampe unter der Dachschräge', situation: r`Eine Dachschräge liegt in der Ebene \(3x+4z=20\), in Metern. Du hängst eine Lampe in (2 | 1 | 2) auf. Sie wird heiß und soll mindestens 1 m von der Schräge weg sein. Reicht das?`, model: r`Normalenvektor (3 | 0 | 4), Länge 5.`, calc: [r`\frac{|3\cdot 2+4\cdot 2-20|}{\sqrt{3^2+0^2+4^2}}`, r`\frac{6}{5}`, r`1{,}2`], result: r`Ja, es sind **1,2 m**.`, insight: r`Senkrecht nach oben gemessen wären es 1,5 m. Die Hitze nimmt aber den kürzesten Weg.` }),
    life({ icon: '🌉', title: 'Unter der Brücke durch', situation: r`Ein Weg verläuft am Boden in Richtung (1 | 0 | 0), eine Brücke darüber in Richtung (1 | 2 | 0), auf 4,2 m Höhe. Die Brücke ist unten 0,5 m dick. Kommt ein 3,6 m hoher Traktor durch?`, model: r`Kreuzprodukt der Richtungen: (0 | 0 | 2). Der Weg zwischen den Startpunkten geht 4,2 nach oben.`, calc: { 'Abstand in m': [r`\frac{|4{,}2\cdot 2|}{2}`, r`4{,}2`], 'freie Höhe in m': [r`4{,}2-0{,}5`, r`3{,}7`] }, result: r`Ja, mit **10 cm** Luft. Besser langsam fahren.`, insight: r`Das Kreuzprodukt zeigt genau nach oben, weil beide Wege waagerecht sind. Dass der Abstand dann die Höhe ist, hast du sicher schon vorher gewusst. Bei schrägen Rohren siehst du es nicht mehr so leicht.` }),
  ],
  engineering: [
    life({ icon: '🔧', title: 'Rohr an Rohr', situation: r`Eine Wasserleitung mit 0,3 m Radius und eine Gasleitung mit 0,2 m Radius laufen windschief durch einen Keller. Das Kreuzprodukt ihrer Richtungen ist (1 | 2 | 2), der Weg zwischen den Startpunkten (1 | 1 | −3). Vorgeschrieben sind 20 cm Luft.`, model: r`Abstand der Mittellinien, dann beide Radien abziehen.`, calc: { 'Abstand in m': [r`\frac{|1\cdot 1+1\cdot 2+(-3)\cdot 2|}{\sqrt{1^2+2^2+2^2}}`, r`\frac{3}{3}`, r`1`], 'Luft in m': [r`1-0{,}3-0{,}2`, r`0{,}5`] }, result: r`**50 cm** Luft. Passt.`, insight: r`In der Planungssoftware heißt das Kollisionsprüfung. Sie rechnet genau das für jedes Rohrpaar im Gebäude.` }),
    life({ icon: '☀️', title: 'Steht das Modul gut zur Sonne?', situation: r`Ein Solarmodul hat den Normalenvektor (1 | 2 | 2), die Sonnenstrahlen kommen in Richtung (−2 | −1 | −2). Die Leistung ist voll, wenn sie senkrecht auftreffen. Wie viel Prozent davon kommen an?`, model: r`Der Anteil ist genau der Sinus des Winkels zur Fläche.`, calc: [r`\frac{|(-2)\cdot 1+(-1)\cdot 2+(-2)\cdot 2|}{3\cdot 3}`, r`\frac{8}{9} # # 0.889`], result: r`Rund **89 %**.`, insight: r`Selbst 27° neben dem besten Winkel verlierst du nur 11 %. Darum lohnt es sich meist nicht, Module der Sonne nachzudrehen.` }),
    life({ icon: '📐', title: 'Messtaster in der Prüfung', situation: r`Eine gefräste Fläche soll in der Ebene \(2x+3y+6z=70\) liegen, in mm. Erlaubt sind 0,05 mm Abweichung. Der Taster misst den Punkt (5 | 4 | 8,1). Ist das Teil in Ordnung?`, model: r`Abstand des Messpunkts von der Sollebene, Länge des Normalenvektors 7.`, calc: [r`\frac{|2\cdot 5+3\cdot 4+6\cdot 8{,}1-70|}{\sqrt{2^2+3^2+6^2}}`, r`\frac{0{,}6}{7} # # 0.0857`], result: r`**0,086 mm** daneben. Das Teil ist Ausschuss.`, insight: r`Ohne Betrag bleibt das Vorzeichen stehen: 0,6 ist positiv, es ist also zu viel Material da. Zu viel kann man noch abfräsen.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Wie weit ist (4 | 0 | 0) von \(x+2y+2z=1\) entfernt?`, 1, [r`\frac{|4-1|}{\sqrt{1^2+2^2+2^2}}`, r`\frac{3}{3}`, r`1`]),
    faded('Zwei Zeilen fehlen', r`Die Ebenen \(2x+3y+6z=4\) und \(2x+3y+6z=25\) sind parallel. Wie weit liegen sie auseinander?`, 2, [r`\frac{|25-4|}{\sqrt{2^2+3^2+6^2}}`, r`\frac{21}{7}`, r`3`]),
    faded('Zwei Zeilen fehlen', r`Richtungen mit Kreuzprodukt (4 | 0 | 3), Weg zwischen den Startpunkten (1 | 9 | 2). Wie groß ist der Abstand der Geraden?`, 2, [r`\frac{|1\cdot 4+9\cdot 0+2\cdot 3|}{\sqrt{4^2+0^2+3^2}}`, r`\frac{10}{5}`, r`2`]),
  ],
  quiz: quiz(
    [r`Gerade und Ebene: Welche Taste am Schluss?`, r`\arcsin`, '', r`? arcsin / arccos / arctan`],
    [r`Zwischen Bohrer und Normalenvektor liegen 25°. Wie viel Grad zur Fläche?`, r`65`, r`90-25=65`, r`65`],
    [r`Einsetzen ergibt 14, der Normalenvektor ist 7 lang. Abstand?`, r`2`, r`\frac{14}{7}=2`, r`2`],
    [r`Zwei Richtungen bilden 130°. Wie groß ist der Schnittwinkel?`, r`50`, r`180-130=50`, r`50`],
    [r`Mittellinien 0,9 m auseinander, Radien 0,5 und 0,3. Wie viel cm Platz?`, r`10`, r`(0{,}9-0{,}5-0{,}3)\cdot 100=10`, r`10`],
  ),
  summary: [
    box(r`\sin\alpha=\frac{|\vec{u}\cdot\vec{n}|}{|\vec{u}|\cdot|\vec{n}|}`, r`d(P,E)=\frac{|n_1p_1+n_2p_2+n_3p_3-d|}{|\vec{n}|}`, r`d(P,g)=\frac{|\overrightarrow{AP}\times\vec{u}|}{|\vec{u}|}`),
    ol('Winkel: gleich und gleich arccos, Gerade und Ebene arcsin.', 'Punkt und Ebene: einsetzen, Betrag, durch die Länge.', 'Punkt und Gerade: Kreuzprodukt, Länge, durch die Länge der Richtung.', 'Windschief: Kreuzprodukt der Richtungen, Weg darauf projizieren.', 'Dicke Rohre: Radien abziehen.'),
  ],
});
