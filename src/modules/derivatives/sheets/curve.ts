/** Themenkarte Kurven lesen: f, f′, f″ zuordnen, Kurvendiskussion. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { DF, dfLaw as L, dfSkill as S } from '../ids';

const r = String.raw;

export const CURVE_SHEET = sheet({
  id: 'df/curve',
  moduleId: DF,
  title: 'Kurven lesen und skizzieren',
  icon: '🗺️',
  minutes: 14,
  skills: [S('match'), S('discussion')],
  lead: r`Hier lernst du zwei Dinge, die zusammengehören: aus dem Bild einer Kurve ihre Ableitung ablesen, und umgekehrt aus einer Formel das Bild zeichnen. Du brauchst dafür nur wenige Punkte, die aber an den richtigen Stellen.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Wanderkarte und Steigungsprofil',
        r`Vor einer Radtour schaust du dir zwei Streifen an. Der erste zeigt, wie hoch du an jeder Stelle bist. Der zweite zeigt, wie steil es dort ist, oft bunt eingefärbt: Rot heißt schwer bergauf, Grün heißt bergab. Beide Streifen beschreiben **dieselbe** Tour. Auf dem Gipfel ist der erste Streifen ganz oben, der zweite steht aber genau auf null. Wer das verwechselt, freut sich zur falschen Zeit.`,
        [
          ['Höhenprofil', 'Graph von f'],
          ['Steigungsprofil', 'Graph von f′'],
          ['Gipfel oder Talsohle', 'f′ schneidet die Achse'],
          ['steilste Stelle', 'f′ hat selbst einen Gipfel oder ein Tal'],
        ],
        r`Aus dem Steigungsprofil allein erfährst du nicht, auf welcher Höhe die Tour beginnt. Zwei Touren mit gleichem Profil können 500 Meter auseinanderliegen.`,
      ),
      p(r`**Das musst du schon können:** Hoch-, Tief- und Wendepunkte ausrechnen, siehe [[df/extrema|Gipfel, Tal und Wendepunkt]].`),
    ]),
    sec('match', 'Welche Kurve gehört zu welcher?', [
      p(r`Nimm \(f(x)=x^3-3x\). Der Hochpunkt liegt bei \((-1\mid 2)\), der Tiefpunkt bei \((1\mid -2)\). Dazu gehört \(f'(x)=3x^2-3\), eine Parabel mit den Nullstellen −1 und 1 und dem Scheitel bei \((0\mid -3)\).`),
      table(['Was f macht', 'Was f′ macht'], ['steigt', 'liegt über der x-Achse'], ['fällt', 'liegt unter der x-Achse'], ['ist waagerecht', 'ist 0'], ['ist am steilsten (Wendepunkt)', 'hat einen Gipfel oder ein Tal']),
      ol('Such im ersten Bild die **waagerechten Stellen**.', 'Dort muss das andere Bild die x-Achse schneiden.', 'Prüf in **einem** Stück das Vorzeichen: Geht es bergauf, liegt f′ oben.'),
      warn(r`Wie hoch f liegt, spielt keine Rolle. Eine Kurve kann tief unter der x-Achse sein und trotzdem steil ansteigen. Dann ist f′ dort positiv.`),
      show(r`f'>0\Rightarrow f\ \text{steigt}\qquad f'<0\Rightarrow f\ \text{fällt}`, L('monotone')),
      tip(r`Bei Polynomen hilft auch der Grad: Aus einer Kurve mit zwei Bögen wird eine Parabel, daraus eine Gerade.`),
    ], S('match')),
    sec('study', 'Eine Kurve vollständig untersuchen', [
      p(r`Wir nehmen \(f(x)=x^4-4x^2\) und gehen der Reihe nach vor. Jeder Schritt liefert ein Stück der Zeichnung.`),
      h('1. Symmetrie und Verlauf ganz außen'),
      p(r`Alle Hochzahlen sind gerade, also ist die linke Hälfte das Spiegelbild der rechten. Weit draußen gewinnt \(x^4\), und das ist links und rechts positiv: Beide Enden zeigen nach oben.`),
      show(r`f(-x)=f(x)\Rightarrow\text{Spiegelbild}`, L('symmetry')),
      h('2. Nullstellen'),
      steps('f = 0', [r`x^4-4x^2=0`, r`x^2(x^2-4)=0 # ausgeklammert`, r`x=0\lor x=2\lor x=-2`]),
      h('3. Hoch- und Tiefpunkte'),
      steps('f′ = 0', [r`4x^3-8x=0`, r`4x(x^2-2)=0`, r`x=0\lor x=\sqrt{2}\lor x=-\sqrt{2}`]),
      p(r`Die Höhe bei \(\sqrt{2}\), also ungefähr 1,41, ist \(4-8=-4\). Dort liegen links und rechts die beiden Tiefpunkte. Bei 0 liegt der Hochpunkt \((0\mid 0)\).`),
      h('4. Wendepunkte'),
      steps('f″ = 0', [r`12x^2-8=0`, r`12x^2=8`, r`x^2=\frac{2}{3}`]),
      p(r`Das ist bei ungefähr 0,82 und −0,82. Jetzt kannst du zeichnen: von links oben herunter durch −2, ins Tal, hinauf zu 0, wieder ins Tal, durch 2 und nach oben hinaus.`),
      tip(r`Leg vorher eine kleine Tabelle mit den Punkten an. Passt ein Punkt nicht zum Verlauf der anderen, hast du dich verrechnet.`),
    ], S('discussion')),
    sec('shortcut', 'Weniger rechnen', [
      p(r`Bei einem Polynom dritten Grades mit Hoch- und Tiefpunkt brauchst du für den Wendepunkt gar keine zweite Ableitung. Er liegt genau **in der Mitte**. Beispiel: Extremstellen bei 1 und 5, dann ist der Wendepunkt bei 3.`),
      show(r`x_W=\frac{x_H+x_T}{2}`, L('cubic-middle')),
      p(r`Bei Funktionen mit \(e^x\) klammerst du die e-Funktion aus. Sie wird nie 0, also zählt nur die Klammer davor.`),
    ], S('discussion')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`x^4-4x^2=0\Rightarrow x^2=4`, r`0^4-4\cdot 0^2=4`, r`Beim Teilen durch x² geht die Lösung 0 verloren. Klammere lieber aus.`, r`0^4-4\cdot 0^2=0`, undefined, r`x^2(x^2-4)=0`),
      wrong(r`f(5)<0\Rightarrow f'(5)<0`, r`2\cdot 5-7=-10`, r`Beispiel \(x^2-7x\): Bei 5 liegt die Kurve auf −10, steigt dort aber mit 3. Die Höhe sagt nichts über die Steigung.`, r`2\cdot 5-7=3`, undefined, r`f(5)=-10,\ f'(5)=3`),
      ul(r`f selbst zeichnen, nur verschoben, und das für f′ halten.`, r`Bei der Symmetrie die Zahl ohne x übersehen: \(x^3+1\) ist nicht punktsymmetrisch zum Ursprung, denn die 1 zählt als gerade.`),
    ]),
  ],
  everyday: [
    life({ icon: '🚴', title: 'Zwei Kurven einer Radtour', situation: r`Deine Uhr zeichnet zwei Kurven auf: die Höhe und das Steigen in Metern je Minute. Zu Hause sind die Beschriftungen verloren gegangen. Kurve A hat bei Minute 40 ihren höchsten Punkt. Kurve B geht bei Minute 40 durch null, vorher war sie 6, danach −9. Welche ist welche?`, model: r`Wo eine Kurve ihren Gipfel hat, muss ihre Ableitung 0 sein und von plus nach minus wechseln.`, calc: { 'Höhe je Minute vorher': [r`\frac{240}{40}`, r`6`], 'Gefälle danach, 180 m in 20 min': [r`-\frac{180}{20}`, r`-9`] }, result: r`**A ist die Höhe, B das Steigen.** Nach 40 Minuten warst du oben.`, insight: r`Beide Kurven erzählen dieselbe Tour. Auf vielen Sportuhren kannst du das nachprüfen: Der höchste Punkt der Höhenkurve liegt immer genau dort, wo die Steigrate das Vorzeichen wechselt.` }),
    life({ icon: '🎢', title: 'Wie sieht die Achterbahn aus?', situation: r`Ein Stück Achterbahn hat im Prospekt die Formel \(x^3-6x^2+9x\), in zehn Metern, für x von 0 bis 4. Ohne Bild willst du wissen: Wo geht es hinauf, wo hinunter, und berührt die Bahn den Boden?`, model: r`Nullstellen aus der Formel, Gipfel und Tal aus der Ableitung \(3x^2-12x+9\).`, calc: { 'Auf Bodenhöhe': [r`x^3-6x^2+9x=0`, r`x(x-3)^2=0`, r`x=0\lor x=3`], 'Waagerecht': [r`3x^2-12x+9=0`, r`x^2-4x+3=0`, r`x=1\lor x=3`], 'Höhe des Gipfels': [r`1^3-6\cdot 1^2+9\cdot 1`, r`4`] }, result: r`Bis x = 1 geht es auf **40 Meter** hinauf, dann hinunter. Bei x = 3 streift die Bahn den Boden, danach geht es wieder bergauf.`, insight: r`Die Nullstelle 3 kommt zweimal vor, weil dort \((x-3)^2\) steht. Genau dann berührt eine Kurve die Achse nur, statt sie zu durchqueren.` }),
    life({ icon: '📱', title: 'Wird das Gerücht noch größer?', situation: r`In der Schule verbreitet sich ein Gerücht. Nach t Stunden kennen es \(30t^2-2t^3\) Schüler, das passt für die ersten zehn Stunden. Die Schülerzeitung will wissen, wann es am schnellsten um sich greift und wann es alle kennen, die es je erfahren.`, model: r`Schnellste Ausbreitung ist der Wendepunkt: \(60-12t=0\). Ende der Ausbreitung ist der Hochpunkt: \(60t-6t^2=0\).`, calc: { 'Am schnellsten': [r`60-12t=0`, r`t=5`], 'Vorbei': [r`60t-6t^2=0`, r`6t(10-t)=0`, r`t=0\lor t=10`], 'Wissen es dann': [r`30\cdot 10^2-2\cdot 10^3`, r`1000`] }, domain: { t: 'R' }, result: r`Nach **5 Stunden** geht es am schnellsten, nach **10 Stunden** ist mit 1000 Schülern Schluss.`, insight: r`Der Wendepunkt liegt genau in der Mitte zwischen den beiden waagerechten Stellen 0 und 10. So eine S-förmige Kurve findest du bei fast jeder Ausbreitung.` }),
  ],
  engineering: [
    life({ icon: '🚗', title: 'Fahrtenschreiber auswerten', situation: r`Ein Lieferroboter fährt eine gerade Strecke. Sein Tempo in Metern je Sekunde ist \(t^2-6t+5\), t in Sekunden. Bei einem Test stieß er gegen ein Regal. Der Techniker will wissen, wann der Roboter seine Fahrtrichtung gewechselt hat, denn genau dann war die Sensorik blind.`, model: r`Das Tempo ist die Ableitung des Wegs. Die Richtung wechselt, wo das Tempo 0 ist und das Vorzeichen ändert.`, calc: { 'Tempo null': [r`t^2-6t+5=0`, r`(t-1)(t-5)=0`, r`t=1\lor t=5`], 'Tempo dazwischen, bei 3': [r`3^2-6\cdot 3+5`, r`-4`] }, domain: { t: 'R' }, result: r`Nach **1 Sekunde** und nach **5 Sekunden** dreht er um. Dazwischen fährt er rückwärts.`, insight: r`Im Wegdiagramm wären das der Hochpunkt und der Tiefpunkt. Am schnellsten rückwärts ist er in der Mitte, bei 3 Sekunden: der Wendepunkt der Wegkurve.` }),
    life({ icon: '🔊', title: 'Ein Filter wird geprüft', situation: r`Ein Lautsprecherfilter hat laut Datenblatt den Verlauf \(x^4-8x^2+10\) in Dezibel, x ist der Abstand zur Mittenfrequenz, von −3 bis 3. Das Messgerät zeigt eine Kurve mit nur einem Tal. Ist das Gerät kaputt oder das Datenblatt falsch gelesen?`, model: r`Untersuche, wie viele Täler die Formel hat: Ableitung \(4x^3-16x\).`, calc: { 'Waagerechte Stellen': [r`4x^3-16x=0`, r`4x(x^2-4)=0`, r`x=0\lor x=2\lor x=-2`], 'Tiefe bei 2': [r`2^4-8\cdot 2^2+10`, r`-6`] }, result: r`Es müssen **zwei Täler** mit −6 dB sein, bei −2 und bei 2, und dazwischen ein Gipfel mit 10 dB. Die Messung stimmt nicht.`, insight: r`Solche schnellen Skizzen im Kopf sind im Labor Gold wert. Oft liegt es nur daran, dass das Gerät auf einen zu kleinen Bereich eingestellt ist und das zweite Tal gar nicht zeigt.` }),
    life({ icon: '💊', title: 'Wirkstoff im Blut', situation: r`Nach einer Tablette ist die Menge im Blut ungefähr \(8t\cdot e^{-0{,}5t}\) Milligramm je Liter, t in Stunden. Für die Zulassung muss das Labor angeben, wann der höchste Wert erreicht ist und ab wann der Abbau langsamer wird.`, model: r`Ableiten und \(e^{-0{,}5t}\) ausklammern. Dann zählt nur die Klammer: beim ersten Mal \(8-4t\), beim zweiten Mal \(2t-8\).`, calc: { 'Höchster Wert': [r`8-4t=0`, r`t=2`], 'Abbau wird langsamer': [r`2t-8=0`, r`t=4`] }, domain: { t: 'R' }, result: r`Nach **2 Stunden** ist am meisten im Blut, nach **4 Stunden** ist der Abbau am schnellsten und lässt dann nach.`, insight: r`Der Wendepunkt ist hier kein Rechentrick, er hat eine echte Bedeutung. Solche Kurven mit einer Funktion mal e-Funktion kommen auch bei Stoßdämpfern und Schaltvorgängen vor.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Nullstellen von \(x^3-9x\).`, 1, [r`x^3-9x=0`, r`x(x^2-9)=0`, r`x=0\lor x=3\lor x=-3`]),
    faded('Zwei Zeilen fehlen', r`Extremstellen von \(x^3-6x^2\). Die Ableitung ist \(3x^2-12x\).`, 2, [r`3x^2-12x=0`, r`3x(x-4)=0`, r`x=0\lor x=4`]),
    faded('Drei Zeilen fehlen', r`Wo sind die Tiefpunkte von \(x^4-18x^2\)? Die Ableitung ist \(4x^3-36x\).`, 3, [r`4x^3-36x=0`, r`4x(x^2-9)=0`, r`x=0\lor x^2=9`, r`x=0\lor x=3\lor x=-3`]),
  ],
  quiz: quiz(
    [r`f hat bei 4 einen Hochpunkt. Welchen Wert hat \(f'(4)\)?`, r`0`, '', r`0`],
    [r`f′ liegt zwischen 1 und 3 unter der x-Achse. Was macht f dort?`, r`\text{f fällt}`, '', r`? f fällt / f steigt / f ist negativ`],
    [r`Welche Symmetrie hat \(x^4-2x^2+7\)?`, r`\text{Spiegelbild an der y-Achse}`, '', r`? Spiegelbild an der y-Achse / Drehung um den Ursprung / keine`],
    [r`Extremstellen einer Funktion dritten Grades: 2 und 8. Wo ist der Wendepunkt?`, r`5`, r`\frac{2+8}{2}=5`, r`5`],
    [r`Wie heißt die positive Nullstelle von \(x^3-16x\)?`, r`4`, r`4^3-16\cdot 4=0`, r`4`],
  ),
  summary: [
    box(r`f\ \text{waagerecht}\ \leftrightarrow\ f'=0`, r`f\ \text{am steilsten}\ \leftrightarrow\ f''=0`, r`\text{gerade spiegelt, ungerade dreht}`),
    p(r`**Merksatz:** Symmetrie, Nullstellen, Gipfel und Tal, Wende, dann zeichnen.`),
  ],
});
