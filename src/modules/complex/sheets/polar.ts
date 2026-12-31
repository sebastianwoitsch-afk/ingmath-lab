/** Themenkarte: Polar- und Eulerform, Potenzen, Wurzeln. */
import { analogy, box, faded, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { CX, cxLaw as L, cxSkill as S } from '../ids';

const r = String.raw;

export const POLAR_SHEET = sheet({
  id: 'cx/polar',
  moduleId: CX,
  title: 'Länge und Winkel: einfach drehen',
  icon: '🎡',
  minutes: 16,
  skills: [S('polar'), S('polar-power'), S('roots')],
  lead: r`\((1+i)^8\) kannst du achtmal ausmultiplizieren. Oder du denkst an einen Zeiger: Er ist \(\sqrt{2}\) lang und steht auf 45°. Achtmal gedreht sind das 360°, also einmal ganz herum. Fertig: Das Ergebnis zeigt nach rechts und ist 16. Diese Karte zeigt dir die Schreibweise, mit der das immer so kurz geht.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Zwei Arten, einen Ort zu beschreiben',
        r`Du sollst einem Hubschrauber sagen, wo ein Wanderer steht. Du kannst sagen: „3 km nach Osten und 4 km nach Norden.“ Oder: „5 km in Richtung 53 Grad.“ Es ist derselbe Ort. Für den Kartenzeichner ist das Erste praktisch, denn er zählt Kästchen. Für den **Piloten** ist das Zweite viel besser, denn er dreht die Nase und fliegt los. Mit komplexen Zahlen ist es genauso: Zum Zusammenzählen nimmst du \(a+bi\), zum **Drehen und Malnehmen** nimmst du Länge und Winkel.`,
        [
          ['nach Osten und nach Norden', r`\(a+bi\)`],
          ['Entfernung', r`Länge \(r\)`],
          ['Flugrichtung', r`Winkel \(\varphi\)`],
          ['noch weiter drehen', 'Winkel dazuzählen'],
        ],
        r`Seeleute und Piloten messen ihren Winkel von Norden aus im Uhrzeigersinn. In der Mathematik fängt er rechts an und läuft andersherum.`,
      ),
      p(r`**Das musst du schon können:** Sinus und Kosinus am Kreis, siehe [[fn/trigonometry|Sinus und Kosinus]], und Bogenmaß: 180° sind \(\pi\).`),
    ]),
    sec('euler', 'Die Eulerform', [
      p(r`Ein Zeiger mit Länge \(r\) und Winkel \(\varphi\) reicht \(r\cdot\cos\varphi\) nach rechts und \(r\cdot\sin\varphi\) nach oben. Dafür gibt es eine kurze Schreibweise:`),
      show(r`r\cdot e^{i\varphi}=r\cos\varphi+i\,r\sin\varphi`, L('euler')),
      p(r`Lies \(e^{i\varphi}\) einfach als „**dreh um den Winkel φ**“. Warum ausgerechnet e? Weil beim Drehen dasselbe gilt wie bei Hochzahlen: Hintereinander heißt zusammenzählen.`),
      steps(r`\(2e^{i\frac{\pi}{3}}\) als \(a+bi\)`, [r`2\cdot e^{i\frac{\pi}{3}}`, r`2\cdot\cos(\frac{\pi}{3})+2\cdot\sin(\frac{\pi}{3})\cdot i # π/3 sind 60°`, r`1+\sqrt{3}\cdot i`]),
      table(['Winkel', 'Bogenmaß', 'Kosinus', 'Sinus'], ['30°', r`\(\frac{\pi}{6}\)`, r`\(\frac{\sqrt{3}}{2}\)`, r`\(\frac{1}{2}\)`], ['45°', r`\(\frac{\pi}{4}\)`, r`\(\frac{\sqrt{2}}{2}\)`, r`\(\frac{\sqrt{2}}{2}\)`], ['60°', r`\(\frac{\pi}{3}\)`, r`\(\frac{1}{2}\)`, r`\(\frac{\sqrt{3}}{2}\)`], ['90°', r`\(\frac{\pi}{2}\)`, '0', '1']),
      tip(r`Kontrolle mit den Augen: Bei 60° steht der Zeiger steil. Also muss der Teil mit i der größere sein.`),
    ], S('polar')),
    sec('power', 'Malnehmen und hochnehmen', [
      p(r`Zwei Zeiger malnehmen: **Längen malnehmen, Winkel zusammenzählen.** Beim Teilen: Längen teilen, Winkel abziehen. Und eine Hochzahl ist nur mehrfaches Malnehmen.`),
      show(r`\left(r\cdot e^{i\varphi}\right)^n=r^n\cdot e^{i\cdot n\varphi}`, L('polar-product')),
      steps(r`\((1+i)^8\)`, [r`(1+i)^8`, r`(\sqrt{2}\cdot e^{i\frac{\pi}{4}})^8 # Länge √2, Winkel 45°`, r`(\sqrt{2})^8\cdot e^{i\cdot 2\pi} # achtmal 45° sind 360°`, r`16`]),
      p(r`**Probe von Hand:** \((1+i)^2=2i\), noch einmal quadriert \(-4\), noch einmal \(16\). Stimmt.`),
      warn(r`Die Winkel werden **addiert**, nicht malgenommen. 20° und 30° hintereinander gedreht sind 50° und nicht 600°.`),
    ], S('polar-power')),
    sec('roots', 'Wurzeln: die Torte schneiden', [
      p(r`Gesucht sind alle Zahlen mit \(z^3=8\). Eine kennst du: 2. Es gibt aber drei. Denn welcher Winkel ergibt dreimal gedreht wieder 0°? 0° natürlich. Aber auch 120°, denn dreimal 120° sind 360°. Und 240°.`),
      steps(r`\(z^3=8\)`, [r`z^3=8`, r`(z-2)(z^2+2z+4)=0 # 2 ist eine Lösung`, r`z=2\lor z=-1+\sqrt{3}\cdot i\lor z=-1-\sqrt{3}\cdot i`]),
      show(r`z_k=\sqrt[n]{r}\cdot e^{i\cdot\frac{\varphi+k\cdot 360^{\circ}}{n}}`, L('roots')),
      ol('Rechte Seite als Länge und Winkel schreiben.', r`Länge wurzeln, Winkel durch \(n\) teilen: Das ist die erste Lösung.`, r`Immer \(360^{\circ}:n\) weiterdrehen, bis es \(n\) Zeiger sind.`),
      p(r`Bei \(z^4=-16\) hat die rechte Seite Länge 16 und Winkel 180°. Die erste Lösung hat also Länge 2 und Winkel 45°, danach geht es in Schritten von 90° weiter: 135°, 225°, 315°.`),
    ], S('roots')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`(a+b\,i)^n=a^n+b^n\,i`, r`(1+i)^4=1^4+1^4\cdot i`, r`Links kommt −4 heraus. Der Zeiger wird als Ganzes gedreht, nicht jeder Teil für sich.`, r`(1+i)^4=(\sqrt{2})^4\cdot e^{i\pi}`),
      ul('Sinus und Kosinus vertauschen. Der Kosinus liegt, der Sinus steht.', 'Den Taschenrechner auf Grad lassen und Bogenmaß eintippen.', r`Bei \(z^3=8\) nach der ersten Lösung aufhören.`),
    ]),
  ],
  everyday: [
    life({ icon: '🎡', title: 'Wo ist deine Gondel?', situation: r`Ein Riesenrad hat einen Radius von 20 m und braucht für eine Runde 6 Minuten. Du steigst ganz rechts auf Höhe der Mitte ein. Wo ist deine Gondel nach 2 Minuten, gemessen von der Mitte?`, model: r`2 von 6 Minuten sind ein Drittel der Runde, also 120° oder \(\frac{2\pi}{3}\). Der Zeiger ist 20 m lang.`, calc: [r`20\cdot e^{i\cdot\frac{2\pi}{3}}`, r`20\cdot\cos(\frac{2\pi}{3})+20\cdot\sin(\frac{2\pi}{3})\cdot i`, r`-10+10\sqrt{3}\cdot i`], numbers: [r`10\sqrt{3} # 17.3`], result: r`10 m **links** von der Mitte und gut **17 m** darüber.`, insight: r`Schau dir nur die Höhe an: Sie steigt, fällt, steigt. Der Zeiger dreht sich gleichmäßig, und seine Höhe schwingt. Das ist das Bild hinter diesem ganzen Bereich.` }),
    life({ icon: '🍕', title: 'Pizza in sieben Stücke', situation: r`Ihr seid zu siebt, und die Pizza soll gerecht geteilt werden. Acht Stücke sind leicht: viermal durch die Mitte. Sieben gehen so nicht. Wo setzt du den Schneider an, wenn der erste Schnitt nach rechts geht?`, model: r`Die Schnitte sind die Lösungen von \(z^7=1\): sieben Zeiger, gleichmäßig verteilt.`, calc: { 'Winkel je Stück in Grad': [r`\frac{360}{7} # # 51.43`], 'Dritter Schnitt in Grad': [r`2\cdot\frac{360}{7} # # 102.86`] }, result: r`Alle rund **51,4°** ein Schnitt. Der dritte liegt bei knapp 103°, also kurz hinter der Senkrechten.`, insight: r`Einen exakten Siebener-Schnitt kannst du mit Zirkel und Lineal nicht konstruieren, das ist bewiesen. Mit Winkelmesser und Rechnung ist es kein Problem.` }),
    life({ icon: '📷', title: 'Ein Bild drehen und vergrößern', situation: r`Du ziehst mit zwei Fingern an einem Foto: Es wird doppelt so groß und dreht sich dabei um 60° nach links. Eine Ecke lag vorher 3 cm rechts und 1 cm über der Mitte. Wo liegt sie jetzt?`, model: r`Doppelt so groß und um 60° gedreht ist **eine** Multiplikation, nämlich mit \(2e^{i\frac{\pi}{3}}=1+\sqrt{3}i\).`, calc: [r`(3+i)(1+\sqrt{3}\cdot i)`, r`3+3\sqrt{3}\cdot i+i+\sqrt{3}\cdot i^2`, r`(3-\sqrt{3})+(3\sqrt{3}+1)\cdot i`], numbers: [r`3-\sqrt{3} # 1.27`, r`3\sqrt{3}+1 # 6.20`], result: r`Rund **1,3 cm rechts** und **6,2 cm über** der Mitte.`, insight: r`Drehen und Strecken stecken zusammen in einer einzigen Zahl. Dein Handy rechnet beim Ziehen genau diese Multiplikation für jede Ecke, viele Male in der Sekunde.` }),
  ],
  engineering: [
    life({ icon: '🔩', title: 'Fünf Löcher auf einem Flansch', situation: r`Auf einem Flansch sollen fünf Schraubenlöcher auf einem Kreis mit 80 mm Radius sitzen, gleichmäßig verteilt. Die Fräse braucht Koordinaten in Millimetern. Das erste Loch liegt bei 0°, also bei (80 | 0). Wo liegt das zweite?`, model: r`Fünf Löcher sind fünf Lösungen von \(z^5=80^5\). Schrittweite \(360^{\circ}:5=72^{\circ}\), im Bogenmaß \(\frac{2\pi}{5}\).`, calc: { 'nach rechts': [r`80\cdot\cos(\frac{2\pi}{5}) # # 24.72`], 'nach oben': [r`80\cdot\sin(\frac{2\pi}{5}) # # 76.08`] }, result: r`Bei **(24,72 | 76,08)**.`, insight: r`Die weiteren Löcher bekommst du durch immer weitere 72°. Zur Kontrolle: Zählst du alle fünf Zeiger zusammen, kommt 0 heraus, weil sie sich gegenseitig aufheben. Tut es das nicht, sitzt ein Loch falsch.` }),
    life({ icon: '🔌', title: 'Warum Drehstrom drei Leiter hat', situation: r`Im Kabel für den Elektroherd laufen drei Spannungen, jede um 120° gegen die andere versetzt. Jede hat 230 V. Der Elektriker sagt, dass im Rückleiter bei gleicher Belastung **kein** Strom fließt. Stimmt das?`, model: r`Drei Zeiger mit Länge 1 bei 0°, 120° und 240°. Zusammengezählt müsste 0 herauskommen.`, calc: [r`1+(-\frac{1}{2}+\frac{\sqrt{3}}{2}\cdot i)+(-\frac{1}{2}-\frac{\sqrt{3}}{2}\cdot i)`, r`1-\frac{1}{2}-\frac{1}{2}`, r`0`], result: r`Ja. Die drei Zeiger **heben sich auf**.`, insight: r`Deshalb haben Überlandleitungen drei dicke Seile und keinen dicken Rückleiter. Das spart viel Metall. Zwischen zwei Leitern misst du übrigens \(230\cdot\sqrt{3}\), das sind rund 400 V.` }),
    life({ icon: '🛰️', title: 'Acht kleine Drehungen', situation: r`Ein Satellit dreht sich in jedem Rechenschritt um 15° weiter. Zugleich schrumpft durch Rundungsfehler die gespeicherte Länge auf 99 %. Ein Ingenieur will wissen, wie weit er nach 8 Schritten gedreht ist und wie falsch die Länge dann ist.`, model: r`Ein Schritt ist \(0{,}99\cdot e^{i\cdot 15^{\circ}}\). Acht Schritte sind die achte Potenz: Winkel mal 8, Länge hoch 8.`, calc: { 'Winkel in Grad': [r`8\cdot 15`, r`120`], 'Länge': [r`0{,}99^8 # # 0.923`] }, result: r`120° gedreht, aber die Länge ist nur noch **92 %**.`, insight: r`Ein einziges Prozent je Schritt klingt harmlos und wächst doch schnell. Darum bringt gute Software den Zeiger nach jedem Schritt wieder auf Länge 1.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Schreib \(4e^{i\frac{\pi}{6}}\) als \(a+bi\).`, 1, [r`4\cdot e^{i\frac{\pi}{6}}`, r`4\cdot\cos(\frac{\pi}{6})+4\cdot\sin(\frac{\pi}{6})\cdot i`, r`2\sqrt{3}+2i`]),
    faded('Zwei Zeilen fehlen', r`Rechne \((-1+i)^4\) über die Polarform aus.`, 2, [r`(-1+i)^4`, r`(\sqrt{2}\cdot e^{i\frac{3\pi}{4}})^4`, r`4\cdot e^{i\cdot 3\pi}`, r`-4`]),
    faded('Zwei Zeilen fehlen', r`Finde alle Lösungen von \(z^4=16\).`, 2, [r`z^4=16`, r`(z^2-4)(z^2+4)=0`, r`z^2=4\lor z^2=-4`, r`z=2\lor z=-2\lor z=2i\lor z=-2i`]),
  ],
  quiz: quiz(
    [r`Wie lang ist der Zeiger \(3e^{i\frac{\pi}{5}}\)?`, r`3`, r`|3e^{i\frac{\pi}{5}}|=3`, r`3`],
    [r`\(5e^{i\pi}\) ist …`, r`-5`, r`5e^{i\pi}=-5`, r`-5`],
    [r`Winkel 70° mal Winkel 50° ergibt den Winkel (in Grad) …`, r`120`, r`70+50=120`, r`120`],
    [r`Wie viele Lösungen hat \(z^6=5\)?`, r`6`, '', r`6`],
    [r`\((1+i)^2\) ist …`, r`2i`, r`(1+i)^2=2i`, r`2i`],
    [r`Der Realteil von \(6e^{i\frac{\pi}{3}}\) ist …`, r`3`, r`6\cdot\cos(\frac{\pi}{3})=3`, r`3`],
  ),
  summary: [
    box(r`r\cdot e^{i\varphi}=r\cos\varphi+i\,r\sin\varphi`, r`\text{Längen mal, Winkel plus}`, r`z^n=a:\;n\text{ Lösungen, alle }\frac{360^{\circ}}{n}`),
    ol('Skizze machen, Länge und Winkel bestimmen.', 'Potenz: Länge hoch n, Winkel mal n, volle Runden weglassen.', 'Wurzel: Länge wurzeln, Winkel teilen, dann weiterdrehen.'),
  ],
});
