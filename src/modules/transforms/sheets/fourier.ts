/** Themenkarte: Fourier-Reihe und Symmetrie. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { NU, nuLaw as L, nuSkill as S } from '../../numerics/ids';

const r = String.raw;

export const FOURIER_SHEET = sheet({
  id: 'nu/fourier',
  moduleId: NU,
  title: 'Jeder Ton aus Sinuswellen',
  icon: '🎻',
  minutes: 15,
  skills: [S('fourier-series'), S('symmetry')],
  lead: r`Ein **Akkord** klingt wie ein einziger Klang, besteht aber aus mehreren Tönen. Joseph Fourier hat vor 200 Jahren gezeigt: Das gilt für **alles, was sich wiederholt**. Herzschlag, Motorgeräusch, Strom aus dem Wechselrichter, alles lässt sich aus einfachen Sinuswellen zusammensetzen. Diese Karte zeigt, wie viel du von jeder Welle brauchst.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Den Smoothie zurückrechnen',
        r`Jemand stellt dir einen Smoothie hin und fragt: Was ist drin? Du hast eine Reihe von Sieben. Das erste lässt nur Banane durch, das zweite nur Himbeere, das dritte nur Spinat. Du gießt den Smoothie nacheinander durch jedes Sieb und notierst, **wie viel** herauskommt. Am Ende steht das Rezept da: 200 ml Banane, 70 ml Himbeere, kein Spinat. Und mit dem Rezept kannst du ihn jederzeit neu mischen. Die Fourier-Reihe ist so ein Rezept. Die Zutaten sind Sinus- und Kosinuswellen, und die Siebe sind Integrale.`,
        [
          ['Smoothie', r`Schwingung \(f(t)\)`],
          ['Zutaten', r`\(\cos(n\omega t)\) und \(\sin(n\omega t)\)`],
          ['Mengen im Rezept', r`\(a_n\) und \(b_n\)`],
          ['Wasser als Grundlage', r`Mittelwert \(\frac{a_0}{2}\)`],
        ],
        r`Einen echten Smoothie kann man nicht zurückrechnen, Wellen schon. Sie vermischen sich, ohne sich gegenseitig zu verändern.`,
      ),
      p(r`**Das musst du schon können:** Sinus und Kosinus zeichnen, siehe [[fn/trigonometry|Trigonometrische Funktionen]], und bestimmte Integrale, siehe [[it/definite|Bestimmtes Integral]].`),
    ]),
    sec('series', 'Das Rezept', [
      p(r`Die Schwingung wiederholt sich nach der Zeit T. Die langsamste Welle, die hineinpasst, schwingt genau einmal in dieser Zeit. Das ist die **Grundwelle** mit \(\omega=\frac{2\pi}{T}\). Alle anderen schwingen doppelt, dreifach, vierfach so schnell, etwas dazwischen gibt es nicht.`),
      show(r`f(t)=\frac{a_0}{2}+\sum_{n=1}^{\infty}\left(a_n\cos(n\omega t)+b_n\sin(n\omega t)\right)`, L('fourier-series')),
      p(r`Wie viel von einer Welle drinsteckt, sagt ein Integral: Nimm f mal diese Welle, integriere über eine Periode und nimm es mal \(\frac{2}{T}\).`),
      h('Das Rechteck'),
      p(r`Ein Schalter, der ständig zwischen +1 und −1 springt. Über die erste Hälfte \(0\) bis \(\pi\) ist f gleich 1, und die zweite Hälfte bringt noch einmal dasselbe. Deshalb steht vorn \(\frac{2}{\pi}\).`),
      steps(r`Die Grundwelle \(b_1\)`, [r`\frac{2}{\pi}\cdot\int_0^{\pi}\sin(x)\,dx`, r`\frac{2}{\pi}\cdot(-\cos(\pi)+\cos(0)) # Stammfunktion −cos`, r`\frac{2}{\pi}\cdot 2 # minus mal −1 ist 1`, r`\frac{4}{\pi} # # 1.273`]),
      p(r`Mit \(n=2\) heben sich Berg und Tal in jeder Hälfte genau auf, also ist \(b_2=0\). Übrig bleiben nur 1, 3, 5, 7 und so weiter, jede schwächer als die vorige:`),
      table(['Welle', '1', '2', '3', '4', '5'], ['Stärke', '1,27', '0', '0,42', '0', '0,25']),
      tip(r`Mit zwei Wellen ist das Rechteck in der Mitte der Stufe 0,85 hoch, mit drei Wellen 1,1. Es pendelt sich ein. Bau es im Lab „Einen Ton aus Sinuswellen bauen“ nach und hör es dir an.`),
      warn(r`Vorn steht \(\frac{a_0}{2}\), nicht \(a_0\). Der **Mittelwert** ist also die Hälfte von \(a_0\).`),
    ], S('fourier-series')),
    sec('symmetry', 'Die halbe Arbeit sparen', [
      p(r`Schau dir die Schwingung an, bevor du rechnest. Ist sie links und rechts von 0 **gleich**, heißt sie gerade. Der Kosinus ist auch so, also reichen Kosinuswellen. Dreht sich links nur das **Vorzeichen** um, heißt sie ungerade, wie der Sinus.`),
      show(r`\text{gerade: }b_n=0,\quad\text{ungerade: }a_n=0`, L('symmetry')),
      table(['Beispiel', 'Symmetrie', 'es bleiben'], [r`\(x^2\)`, 'gerade', r`\(a_0,a_n\)`], [r`\(\cos(3x)\)`, 'gerade', r`\(a_n\)`], [r`\(x\)`, 'ungerade', r`\(b_n\)`], [r`\(x\cdot\cos(x)\)`, 'ungerade', r`\(b_n\)`], [r`\(4+x\)`, 'keine', r`\(a_0,b_n\)`]),
      p(r`Die letzte Zeile ist ein nützlicher Trick: Zieh die 4 ab, dann ist der Rest ungerade. Die 4 kommt einfach als Mittelwert wieder dazu.`),
      tip(r`Du entscheidest selbst, wo t = 0 ist. Schieb den Nullpunkt so, dass die Kurve symmetrisch wird, dann halbiert sich die Arbeit.`),
    ], S('symmetry')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\text{Mittelwert}=a_0`, r`\frac{6}{2}=6`, r`Ist \(a_0=6\), steht in der Reihe \(\frac{6}{2}\). Der Mittelwert ist 3.`, r`\frac{6}{2}=3`, undefined, r`\text{Mittelwert}=\frac{a_0}{2}`),
      ul('Beim Rechteck auch die geraden Oberwellen hinschreiben. Sie sind alle 0.', r`Sinus und Kosinus vertauschen: Gerade Funktionen haben **keine** \(b_n\).`, 'Beim Sägezahn die geraden Oberwellen weglassen. Dort gibt es sie.'),
    ]),
  ],
  everyday: [
    life({ icon: '🎹', title: 'Warum klingen Klavier und Geige verschieden?', situation: r`Beide spielen denselben Ton a mit 440 Hz, gleich laut. Trotzdem erkennst du sofort, was was ist. Welche Frequenz hat die dritte Welle, und warum macht sie den Unterschied?`, model: r`Beide haben dieselben Zutaten: 440 Hz und Vielfache davon. Nur die Mengen unterscheiden sich.`, calc: [r`3\cdot 440`, r`1320`], result: r`Die dritte Welle hat **1320 Hz**. Bei der Geige ist sie kräftig, beim Klavier schwächer.`, insight: r`Dein Ohr macht jeden Moment eine Fourier-Zerlegung. In der Schnecke im Innenohr sitzt für jede Frequenz eine eigene Stelle.` }),
    life({ icon: '💡', title: 'Die gedimmte LED', situation: r`Dein Dimmer schaltet eine LED sehr schnell an und aus: 3 ms an mit 12 V, 7 ms aus. Wie hell wirkt sie, und wie groß ist \(a_0\)?`, model: r`Dein Auge sieht nur den Mittelwert: Fläche einer Periode durch ihre Dauer.`, calc: { 'Mittelwert in V': [r`\frac{12\cdot 3}{10}`, r`3{,}6`], 'a₀': [r`2\cdot 3{,}6`, r`7{,}2`] }, result: r`Sie leuchtet wie mit **3,6 V**, also mit 30 % ihrer Kraft.`, insight: r`Die Wellen obendrauf haben 100 Hz und mehr, das siehst du nicht. Eine Handykamera schon: Im Video flackert dieselbe Lampe manchmal.` }),
    life({ icon: '🥁', title: 'Die Waschmaschine im Schleudergang', situation: r`Beim Schleudern mit 1200 Umdrehungen je Minute brummt der Boden. Du legst dein Handy darauf, und eine App zeigt Linien bei 20 Hz, 40 Hz und 60 Hz. Passt das zur Trommel?`, model: r`Umdrehungen je Sekunde ist die Grundfrequenz. Alles andere müssen Vielfache davon sein.`, calc: [r`\frac{1200}{60}`, r`20`], result: r`Ja, die Grundfrequenz ist **20 Hz**, die beiden anderen sind das Doppelte und Dreifache.`, insight: r`Stünde da zusätzlich eine Linie bei 50 Hz, käme sie nicht von der Trommel. 50 Hz deutet auf den Strom aus der Steckdose hin.` }),
  ],
  engineering: [
    life({ icon: '☀️', title: 'Der billige Wechselrichter', situation: r`Ein einfacher Wechselrichter im Camper macht aus 12 V Gleichstrom ein Rechteck zwischen +325 V und −325 V. Wie hoch ist die Grundwelle, und wie stark ist die dritte Welle?`, model: r`\(b_n=\frac{4A}{n\pi}\) für ungerade n.`, calc: { 'Grundwelle in V': [r`\frac{4\cdot 325}{\pi} # # 413.8`], 'dritte Welle in V': [r`\frac{4\cdot 325}{3\pi} # # 137.9`] }, result: r`**414 V** Grundwelle und dazu **138 V** bei 150 Hz.`, insight: r`Ein Drittel der Grundwelle schwingt also dreimal zu schnell. Motoren werden davon heiß und brummen. Gute Geräte haben deshalb „reiner Sinus“ auf der Packung stehen.` }),
    life({ icon: '⚙️', title: 'Vier Zylinder zittern', situation: r`Ein Vierzylindermotor läuft mit 3000 Umdrehungen je Minute und zündet zweimal je Umdrehung. Welche Grundfrequenz hat der Stoß im Lenkrad, und wo liegt die nächste Oberwelle?`, model: r`Die Schwingung wiederholt sich mit jeder Zündung.`, calc: { 'Umdrehungen je s': [r`\frac{3000}{60}`, r`50`], 'Zündungen je s': [r`2\cdot 50`, r`100`], 'nächste Welle in Hz': [r`2\cdot 100`, r`200`] }, result: r`Grundfrequenz **100 Hz**, danach 200 Hz.`, insight: r`Beim Entwickeln achtet man darauf, dass das Lenkrad bei keiner dieser Frequenzen von selbst schwingt. Sonst passt eine Drehzahl genau, und alles klappert.` }),
    life({ icon: '🎚️', title: 'Der Sägezahn im Synthesizer', situation: r`Ein Synthesizer erzeugt einen Sägezahn zwischen −1 und 1. Du drehst einen Filter zu, der alles über der dritten Welle wegnimmt. Welche Stärken bleiben?`, model: r`\(b_n=\frac{2}{n\pi}\), das Vorzeichen wechselt. Für den Klang zählt nur die Größe.`, calc: { 'erste': [r`\frac{2}{\pi} # # 0.637`], 'zweite': [r`\frac{2}{2\pi} # # 0.318`], 'dritte': [r`\frac{2}{3\pi} # # 0.212`] }, result: r`Rund **0,64**, **0,32** und **0,21**.`, insight: r`So entstehen seit den Siebzigern Klänge: mit etwas Obertonreichem anfangen und wegfiltern, was stört. Aus einem scharfen Sägezahn wird ein weiches Streicherkissen.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Rechteck zwischen +5 und −5. Wie groß ist \(b_1\)?`, 1, [r`\frac{4\cdot 5}{\pi}`, r`\frac{20}{\pi} # # 6.366`]),
    faded('Zwei Zeilen fehlen', r`8 V für 2 ms, dann 0 V für 6 ms. Wie groß ist \(a_0\)?`, 2, [r`2\cdot\frac{8\cdot 2}{2+6}`, r`2\cdot 2`, r`4`]),
    faded('Zwei Zeilen fehlen', r`Rechteck zwischen +3 und −3, gleich lang. Wie hoch ist die Summe der Wellen 1 und 3 in der Mitte der Stufe?`, 2, [r`\frac{4\cdot 3}{\pi}-\frac{4\cdot 3}{3\pi}`, r`\frac{12}{\pi}-\frac{4}{\pi}`, r`\frac{8}{\pi} # # 2.546`]),
  ],
  quiz: quiz(
    [r`\(a_0=14\). Wie groß ist der Mittelwert?`, r`7`, r`\frac{14}{2}=7`, r`7`],
    [r`Eine Schwingung wiederholt sich alle 20 ms. Wie groß ist die Grundfrequenz in Hertz?`, r`50`, r`\frac{1000}{20}=50`, r`50`],
    [r`Gleichmäßiges Rechteck. Wie groß ist \(b_4\)?`, r`0`, '', r`0`],
    [r`\(f(x)=x^2\) von \(-\pi\) bis \(\pi\). Welche Koeffizienten sind 0?`, r`b_n`, '', r`? die bₙ / die aₙ / alle`],
    [r`Die Grundwelle hat 110 Hz. Welche Frequenz hat die fünfte Welle?`, r`550`, r`5\cdot 110=550`, r`550`],
  ),
  summary: [
    box(r`f(t)=\frac{a_0}{2}+\sum_{n=1}^{\infty}\left(a_n\cos(n\omega t)+b_n\sin(n\omega t)\right)`, r`\text{Rechteck: }b_n=\frac{4A}{n\pi}\text{, nur ungerade }n`),
    ol('Periode suchen, Grundfrequenz ist 1 durch Periode.', 'Symmetrie prüfen: gerade nur Kosinus, ungerade nur Sinus.', 'Mittelwert: Fläche durch Dauer, das ist a₀ halbe.', 'Die übrigen Koeffizienten mit dem Integral ausrechnen.'),
  ],
});
