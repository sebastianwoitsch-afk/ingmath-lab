/** Themenkarte Trigonometrie: Bogenmaß, Einheitskreis, Sinuskurve, Additionstheoreme. */
import { analogy, box, faded, h, law, p, quiz, sec, sheet, show, steps, table, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { FN, fnLaw as L, fnSkill as S } from '../ids';
import { TRIG_DAILY, TRIG_TECH } from './trigonometry-life';

const r = String.raw;

export const TRIGONOMETRY_SHEET = sheet({
  id: 'fn/trigonometry',
  moduleId: FN,
  title: 'Trigonometrie',
  icon: '🎡',
  minutes: 18,
  skills: [S('trig-basics'), S('sinusoid'), S('addition'), S('root-ladder')],
  lead: r`Sinus und Kosinus sagen dir, wo du auf einem Kreis gerade bist. Deshalb beschreiben sie alles, was sich dreht, schwingt oder regelmäßig wiederholt.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'eine Fahrt im Riesenrad',
        r`Stell dir ein Riesenrad mit 1 m Radius vor. Du steigst ganz **rechts auf halber Höhe** ein und fährst gegen den Uhrzeigersinn. Der Sinus sagt, wie hoch du über der Mitte bist. Der Kosinus sagt, wie weit rechts von der Mitte. Nach einer Runde ist alles wieder wie am Anfang.`,
        [
          ['wie weit du dich gedreht hast', r`Winkel \(x\)`],
          ['deine Höhe über der Mitte', r`\(\sin x\)`],
          ['dein Abstand rechts von der Mitte', r`\(\cos x\)`],
          ['ganz oben', r`\(\sin 90^{\circ}=1\)`],
          ['eine volle Runde', r`Periode \(2\pi=360^{\circ}\)`],
        ],
        r`Ein echtes Riesenrad startet unten, der Einheitskreis startet seitlich. Und der Tangens ist keine Höhe, sondern eine Steigung: \(\tan x=\frac{\sin x}{\cos x}\).`,
      ),
      p(r`Damit ist klar, warum beide nie größer als 1 und nie kleiner als \(-1\) werden: Weiter als der Radius kommst du nicht von der Mitte weg.`),
    ]),
    sec('radian', r`Was ist das Bogenmaß, und wozu π?`, [
      p(r`Ein Winkel in **Grad** teilt den Kreis in 360 Stücke, das ist nur eine Verabredung. Das **Bogenmaß** misst den Winkel mit dem Weg, den du auf dem Rand eines Kreises mit Radius 1 zurücklegst. Eine ganze Runde hat den Umfang \(2\pi\cdot1\), also gehört \(360^{\circ}\) zu \(2\pi\approx6{,}28\).`),
      show(r`x=\alpha\cdot\frac{\pi}{180^{\circ}}`, L('radian')),
      p(r`**Merke dir nur \(\pi=180^{\circ}\)**, der Rest ist Teilen: \(\frac\pi2=90^{\circ}\), \(\frac\pi3=60^{\circ}\), \(\frac\pi4=45^{\circ}\), \(\frac\pi6=30^{\circ}\).`),
      steps('150° ins Bogenmaß', [r`150\cdot\frac{\pi}{180}`, r`\frac{5\pi}{6} # mit 30 kürzen`]),
      warn(r`Sobald abgeleitet oder integriert wird, muss es das Bogenmaß sein. Stell auch den Taschenrechner darauf ein (RAD).`),
    ], S('trig-basics')),
    sec('values', 'Die wichtigen Werte ohne Taschenrechner', [
      p(r`Du brauchst nur eine Reihe, die **Wurzelleiter**: 0, 1, 2, 3, 4 unter die Wurzel, geteilt durch 2.`),
      show(r`\sin:\ \frac{\sqrt0}{2},\ \frac{\sqrt1}{2},\ \frac{\sqrt2}{2},\ \frac{\sqrt3}{2},\ \frac{\sqrt4}{2}`, L('root-ladder')),
      table(['Winkel', 'sin', 'cos'], [r`\(0^{\circ}=0\)`, r`\(0\)`, r`\(1\)`], [r`\(30^{\circ}=\frac\pi6\)`, r`\(\frac12\)`, r`\(\frac{\sqrt3}{2}\)`], [r`\(45^{\circ}=\frac\pi4\)`, r`\(\frac{\sqrt2}{2}\)`, r`\(\frac{\sqrt2}{2}\)`], [r`\(60^{\circ}=\frac\pi3\)`, r`\(\frac{\sqrt3}{2}\)`, r`\(\frac12\)`], [r`\(90^{\circ}=\frac\pi2\)`, r`\(1\)`, r`\(0\)`]),
      p(r`Der Kosinus ist dieselbe Leiter rückwärts. Der Tangens ergibt sich durch Teilen: \(\tan45^{\circ}=1\), \(\tan90^{\circ}\) gibt es nicht (Teilen durch 0).`),
      h('Größere Winkel'),
      p(r`Zeichne den Kreis: Gleiche Höhe wie bei 30° hast du auch bei 150°. Unterhalb der Mitte ist der Sinus negativ, links von der Mitte der Kosinus.`),
      steps(r`\(\sin210^{\circ}\): 30° unter der Mitte`, [r`\sin 210^{\circ}`, r`-\sin 30^{\circ} # gleiche Höhe, aber unten`, r`-\frac{1}{2}`]),
      h('Der Pythagoras im Kreis'),
      law(r`\sin^2 x+\cos^2 x=1`, L('unit-circle')),
      p(r`Höhe und Seitenabstand sind die beiden kurzen Seiten eines rechtwinkligen Dreiecks, der Radius 1 ist die lange. \(\sin^2x\) ist die Kurzform für \((\sin x)^2\).`),
      h('Im rechtwinkligen Dreieck'),
      p(r`Ist die lange Seite (Hypotenuse) nicht 1, sondern c, werden alle Längen mit c malgenommen: Gegenkathete \(=c\cdot\sin\alpha\), Ankathete \(=c\cdot\cos\alpha\).`),
    ], S('root-ladder')),
    sec('sinusoid', 'Schwingungen: die allgemeine Sinuskurve', [
      show(r`f(x)=a\cdot\sin\left(b(x-c)\right)+d`, L('sinusoid')),
      table(['Zahl', 'Im Bild', 'So liest du sie ab'], [r`\(d\)`, 'Mittellinie', r`(Max + Min) : 2`], [r`\(a\)`, 'Ausschlag nach oben', r`(Max − Min) : 2`], [r`\(b\)`, 'wie schnell', r`\(2\pi\) : Periodenlänge`], [r`\(c\)`, 'Start nach rechts', 'erster Durchgang aufwärts']),
      show(r`T=\frac{2\pi}{b}`, L('read-period')),
      p(r`**Warum teilt man?** Bei \(\sin(2x)\) läuft der Winkel doppelt so schnell, also ist die Runde schon nach der halben Strecke \(\pi\) fertig.`),
      steps(r`Eine Kurve schwankt zwischen 2 und 8. Ausschlag:`, [r`\frac{8-2}{2}`, r`3`]),
      steps('Mittellinie:', [r`\frac{8+2}{2}`, r`5`]),
      warn(r`Steht \(\sin(2x-\pi)\) da, erst ausklammern: \(\sin\left(2\left(x-\frac\pi2\right)\right)\). Verschoben ist um \(\frac\pi2\), nicht um \(\pi\).`),
    ], S('sinusoid')),
    sec('addition', 'Additionstheoreme: Winkel zusammensetzen', [
      p(r`Den Sinus einer Summe darf man **nicht** verteilen. Stattdessen mischen sich beide Winkel:`),
      law(r`\sin(a+b)=\sin a\cos b+\cos a\sin b`, L('addition')),
      law(r`\cos(a+b)=\cos a\cos b-\sin a\sin b`, undefined),
      p(r`**Merkhilfe:** Beim Sinus wird gemischt und das Zeichen bleibt. Beim Kosinus bleiben Gleiche zusammen und das Zeichen dreht sich.`),
      steps(r`\(\sin75^{\circ}\) genau berechnen`, [r`\sin(45^{\circ}+30^{\circ})`, r`\sin 45^{\circ}\cos 30^{\circ}+\cos 45^{\circ}\sin 30^{\circ}`, r`\frac{\sqrt{2}}{2}\cdot\frac{\sqrt{3}}{2}+\frac{\sqrt{2}}{2}\cdot\frac{1}{2} # Wurzelleiter`, r`\frac{\sqrt{6}+\sqrt{2}}{4} # # 0.966`]),
      h('Doppelter Winkel: einfach b = a setzen'),
      steps(r`Aus \(\sin(a+b)\) wird`, [r`\sin(x+x)`, r`\sin x\cos x+\cos x\sin x`, r`2\sin x\cos x`]),
      show(r`\sin 2x=2\sin x\cos x,\quad\cos 2x=\cos^2x-\sin^2x`, L('double-angle')),
    ], S('addition')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\sin(a+b)=\sin a+\sin b`, r`\sin(30^{\circ}+60^{\circ})=\sin 30^{\circ}+\sin 60^{\circ}`, r`Links steht 1, rechts etwa 1,37. Mehr als 1 kann der Sinus nie sein.`, r`\sin(a+b)=\sin a\cos b+\cos a\sin b`),
      wrong(r`\sin 2x=2\sin x`, r`\sin(2\cdot 90^{\circ})=2\sin 90^{\circ}`, r`Links 0, rechts 2.`, r`\sin(2x)=2\sin x\cos x`),
      wrong(r`\sin^{-1}x=\frac{1}{\sin x}`, r`\arcsin 1=\frac{1}{\sin 1}`, r`Die Taste \(\sin^{-1}\) ist die **Umkehrung** (Winkel gesucht), nicht der Kehrwert.`, r`\sin x\cdot\frac{1}{\sin x}=1`, undefined, r`\sin^{-1}x=\arcsin x`),
      ul(r`Taschenrechner auf Grad statt Bogenmaß: \(\sin30\) ergibt in RAD \(-0{,}988\) statt 0,5.`, r`Bei \(\sin x=\frac12\) die zweite Lösung vergessen: 30° **und** 150°.`),
    ]),
    sec('tricks', 'Kopfrechentricks', [
      ul(r`**Überschlag für kleine Winkel (Bogenmaß):** \(\sin x\approx x\). \(\sin0{,}1\approx0{,}1\).`, r`**Kosinus ist ein Sinus mit Vorsprung:** \(\cos x=\sin\left(x+90^{\circ}\right)\).`, r`**Vorzeichen:** Rechts oben ist alles plus, links oben nur der Sinus, links unten nur der Tangens, rechts unten nur der Kosinus.`),
    ]),
  ],
  everyday: TRIG_DAILY,
  engineering: TRIG_TECH,
  practice: [
    faded('Eine Zeile fehlt', r`Rechne \(\frac{3\pi}{4}\) in Grad um.`, 1, [r`\frac{3\cdot 180}{4} # π durch 180° ersetzen`, r`3\cdot 45 # 180 : 4`, r`135`]),
    faded('Zwei Zeilen fehlen', r`Berechne \(\cos15^{\circ}\) genau (45° − 30°).`, 2, [r`\cos(45^{\circ}-30^{\circ})`, r`\cos 45^{\circ}\cos 30^{\circ}+\sin 45^{\circ}\sin 30^{\circ} # Zeichen dreht sich`, r`\frac{\sqrt{6}+\sqrt{2}}{4}`]),
    faded('Drei Zeilen fehlen', r`Vereinfache \((\sin x+\cos x)^2\).`, 3, [r`(\sin x+\cos x)^2`, r`\sin^2 x+2\sin x\cos x+\cos^2 x # 1. Binom`, r`1+2\sin x\cos x # Pythagoras im Kreis`, r`1+\sin(2x) # doppelter Winkel`]),
  ],
  quiz: quiz(
    [r`Wie viel Grad sind \(\frac\pi3\)?`, r`\frac{180}{3}=60`, r`\frac{180}{3}=60`, r`60 @°`],
    [r`\(\cos60^{\circ}\)?`, r`\frac12`, r`\cos 60^{\circ}=\frac{1}{2}`, r`\frac{1}{2}`],
    [r`\(\sin150^{\circ}\)?`, r`\frac12`, r`\sin 150^{\circ}=\frac{1}{2}`, r`\frac{1}{2}`],
    [r`Periode von \(\sin(4x)\)?`, r`\frac{2\pi}{4}=\frac{\pi}{2}`, r`\frac{2\pi}{4}=\frac{\pi}{2}`, r`\frac{\pi}{2}`],
    [r`Größter Wert von \(3\sin x+2\)?`, r`5`, r`3\cdot 1+2=5`, r`5`],
    [r`\(\sin x=0{,}6\), x spitz. Wie groß ist \(\cos x\)?`, r`\sqrt{1-0{,}36}=0{,}8`, r`\sqrt{1-0{,}6^2}=0{,}8`, r`0{,}8`],
  ),
  summary: [
    box(r`\pi=180^{\circ}`, r`\sin=\text{Höhe},\ \cos=\text{Seite},\ \tan=\frac{\sin}{\cos}`, r`\sin^2x+\cos^2x=1`, r`f(x)=a\sin\left(b(x-c)\right)+d,\quad T=\frac{2\pi}{b}`, r`\sin(a+b)=\sin a\cos b+\cos a\sin b`, r`\sin2x=2\sin x\cos x`),
    p(r`**Merksatz:** Sinus ist, wie hoch du im Riesenrad sitzt.`),
  ],
  facts: [r`\sin 90^{\circ}=1`, r`\sin 60^{\circ}=\frac{\sqrt{3}}{2}`, r`\sin 45^{\circ}=\frac{\sqrt{2}}{2}`, r`\cos 30^{\circ}=\frac{\sqrt{3}}{2}`, r`\tan 45^{\circ}=1`, r`\frac{150\pi}{180}=\frac{5\pi}{6}`],
  numbers: [r`2\pi # 6.28`, r`\sin 30^{\circ}+\sin 60^{\circ} # 1.37`, r`\sin 30 # -0.988`, r`\sin 0{,}1 # 0.1`],
});
