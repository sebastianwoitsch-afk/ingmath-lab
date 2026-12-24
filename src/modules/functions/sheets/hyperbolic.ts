/** Themenkarte Hyperbelfunktionen. */
import { analogy, box, faded, h, law, life, p, quiz, sec, sheet, show, steps, table, ul, wrong } from '@core/knowledge/sheet-build';
import { FN, fnLaw as L, fnSkill as S } from '../ids';

const r = String.raw;

export const HYPERBOLIC_SHEET = sheet({
  id: 'fn/hyperbolic',
  moduleId: FN,
  title: 'Hyperbelfunktionen',
  icon: '⛓️',
  minutes: 10,
  skills: [S('hyperbolic')],
  lead: r`cosh und sinh klingen fremd, sind aber nur zwei Mischungen aus \(e^x\) und \(e^{-x}\). Der cosh ist die Form, die jede hängende Kette von selbst annimmt.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'eine hängende Kette',
        r`Nimm eine Halskette an beiden Enden und lass sie durchhängen. Die Form sieht aus wie eine Parabel, ist aber keine. Es ist der **cosh** (gesprochen „Kosinus hyperbolicus“). Oberleitungen, Absperrketten und Spinnfäden hängen genauso.`,
        [
          ['der tiefste Punkt der Kette', r`\(\cosh 0=1\)`],
          ['beide Seiten sind gleich hoch', r`\(\cosh(-x)=\cosh x\)`],
          ['außen wird die Kette immer steiler', r`\(\cosh x\approx\frac12e^x\) für große x`],
          ['wie steil die Kette an der Stelle x ist', r`\(\sinh x\)`],
        ],
        r`Die Kette hat keinen Winkel. Trotz des Namens geht es **nicht** um Dreiecke, und die Werte werden viel größer als 1.`,
      ),
    ], S('hyperbolic')),
    sec('prereq', 'Was du schon kennen musst', [
      ul(r`**Die Zahl e:** \(e\approx2{,}718\), die Grundzahl für stetiges Wachstum (Karte [[fn/growth|Exponentialfunktion]]).`, r`**Negativer Exponent:** \(e^{-x}=\frac{1}{e^x}\).`, r`**Potenzen malnehmen:** \(e^x\cdot e^{-x}=e^0=1\). Daraus folgt gleich alles.`),
    ]),
    sec('definition', 'Definition: Mittelwert und halbe Differenz', [
      show(r`\cosh x=\frac{e^x+e^{-x}}{2},\quad\sinh x=\frac{e^x-e^{-x}}{2}`, L('hyperbolic')),
      p(r`**cosh** ist der Mittelwert von \(e^x\) und \(e^{-x}\), **sinh** (gesprochen „Sinus hyperbolicus“) die halbe Differenz. Dazu kommt \(\tanh x=\frac{\sinh x}{\cosh x}\).`),
      steps(r`\(\cosh0\)`, [r`\frac{e^0+e^{-0}}{2}`, r`\frac{1+1}{2}`, r`1`]),
      steps(r`\(\sinh0\)`, [r`\frac{e^0-e^{-0}}{2}`, r`0`]),
      table(['Funktion', 'Symmetrie', 'Werte'], [r`\(\cosh\)`, 'wie eine Schüssel, achsensymmetrisch', r`\(\geq1\)`], [r`\(\sinh\)`, 'punktsymmetrisch, steigt immer', 'alle Zahlen'], [r`\(\tanh\)`, 'punktsymmetrisch, S-Form', r`zwischen \(-1\) und 1`]),
      h('Schöne Werte mit ln'),
      p(r`Setzt man \(\ln2\) ein, heben sich e und ln auf: \(e^{\ln2}=2\) und \(e^{-\ln2}=\frac12\).`),
      steps(r`\(\cosh(\ln2)\)`, [r`\frac{e^{\ln 2}+e^{-\ln 2}}{2}`, r`\frac{2+\frac{1}{2}}{2}`, r`\frac{5}{4}`]),
    ]),
    sec('rules', 'Rechenregeln und ihre Herleitung', [
      h('Der hyperbolische Pythagoras'),
      law(r`\cosh^2 x-\sinh^2 x=1`, L('hyperbolic'), { u: 'R+' }, r`\left(\frac{u+\frac{1}{u}}{2}\right)^2-\left(\frac{u-\frac{1}{u}}{2}\right)^2=1`),
      p(r`Bei sin und cos steht ein Plus, hier ein **Minus**. Der Beweis ist das 3. Binom rückwärts, \(a^2-b^2=(a+b)(a-b)\):`),
      steps(r`Erst Summe und Differenz: \(\cosh x+\sinh x\)`, [r`\frac{e^x+e^{-x}}{2}+\frac{e^x-e^{-x}}{2}`, r`\frac{2e^x}{2} # e⁻ˣ hebt sich weg`, r`e^x`]),
      steps(r`Genauso \(\cosh x-\sinh x\)`, [r`\frac{e^x+e^{-x}}{2}-\frac{e^x-e^{-x}}{2}`, r`e^{-x}`]),
      steps('Beides malnehmen', [r`e^x\cdot e^{-x}`, r`e^0`, r`1`]),
      h('Rückwärts: Wann ist sinh x = 3/4?'),
      p(r`Setze \(u=e^x\) und löse eine quadratische Gleichung:`),
      steps(r`\(\frac{1}{2}\left(u-\frac1u\right)=\frac34\) mit \(u>0\)`, [r`u-\frac{1}{u}=\frac{3}{2} # ·2`, r`u^2-1=\frac{3}{2}u # ·u`, r`u^2-\frac{3}{2}u-1=0`, r`u=2 # pq-Formel, −½ fällt weg`], { u: 'R+' }),
      p(r`Also \(e^x=2\) und damit \(x=\ln2\).`),
    ]),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\cosh^2x+\sinh^2x=1`, r`\left(\frac{5}{4}\right)^2+\left(\frac{3}{4}\right)^2=1`, r`Für \(x=\ln2\) ist die Summe \(\frac{34}{16}\). Mit Minus stimmt es: \(\frac{25}{16}-\frac{9}{16}=1\).`, r`\left(\frac{5}{4}\right)^2-\left(\frac{3}{4}\right)^2=1`),
      wrong(r`\cosh(2x)=2\cosh x`, r`\cosh(2\cdot 0)=2\cosh 0`, r`\(\cosh0=1\), nicht 2.`, r`\frac{e^{2x}+e^{-2x}}{2}=2\left(\frac{e^x+e^{-x}}{2}\right)^2-1`),
      ul(r`cosh mit cos verwechseln: \(\cos x\) schwingt zwischen \(-1\) und 1, \(\cosh x\) wächst ohne Ende.`, r`\(\cosh x=\frac12\) lösen wollen: geht nicht, der kleinste Wert ist 1.`),
    ]),
    sec('tricks', 'Kopfrechentricks', [
      ul(r`**Große x:** \(e^{-x}\) ist winzig, also \(\cosh x\approx\sinh x\approx\frac{e^x}{2}\).`, r`**Kleine x:** \(\sinh x\approx x\) und \(\cosh x\approx1+\frac{x^2}{2}\). Deshalb sieht die Kette unten wie eine Parabel aus.`, r`**Werte bei ln a:** \(\cosh(\ln a)\) ist der Mittelwert von \(a\) und \(\frac1a\).`),
    ]),
  ],
  everyday: [
    life({
      icon: '📿',
      title: 'Halskette: Wie tief hängt sie?',
      situation: r`Du hältst eine Kette an beiden Enden im Abstand von 20 cm. Ihre Form ist \(10\cdot\cosh\frac{x}{10}\) (in cm, gemessen von der Mitte). Wie tief hängt sie durch?`,
      model: r`Der tiefste Punkt liegt bei \(x=0\), die Enden bei \(x=\pm10\). Gesucht ist der Höhenunterschied.`,
      calc: [r`10\cdot\cosh\frac{10}{10}-10\cdot\cosh 0`, r`10\cdot\cosh 1-10 # # 5.43`],
      result: r`Etwa **5,4 cm**.`,
      insight: r`Der Faktor 10 kommt zweimal vor: Er vergrößert die Form in beide Richtungen, wie ein Zoom.`,
      numbers: [r`\cosh 1 # 1.543`],
    }),
    life({
      icon: '🧺',
      title: 'Wäscheleine: Parabel oder cosh?',
      situation: r`Eine fast straffe Wäscheleine wird bei \(x=0{,}2\) (im Verhältnis zu ihrer Größe) verglichen: einmal mit cosh, einmal mit der Parabel \(1+\frac{x^2}{2}\). Wie groß ist der Unterschied?`,
      model: r`Beide Werte ausrechnen und abziehen.`,
      calc: { 'Parabel': [r`1+\frac{0{,}2^2}{2}`, r`1{,}02`], 'cosh': [r`\cosh 0{,}2 # # 1.02007`] },
      result: r`Der Unterschied beträgt etwa **0,00007**, mit bloßem Auge unsichtbar.`,
      insight: r`Galileo hielt die Kettenform noch für eine Parabel. Bei straffen Seilen darf man auch heute so rechnen.`,
    }),
    life({
      icon: '🌉',
      title: 'Bogen: Die umgedrehte Kette',
      situation: r`Ein Torbogen ist als umgedrehte Kette gebaut: \(h(x)=8-3\cosh\frac{x}{3}\) in Metern. Wie hoch ist er in der Mitte, und wie hoch bei \(x=3\)?`,
      model: r`Einsetzen. In der Mitte ist \(\cosh0=1\).`,
      calc: { 'Mitte': [r`8-3\cdot\cosh 0`, r`5`], '3 m daneben': [r`8-3\cdot\cosh\frac{3}{3}`, r`8-3\cosh 1 # # 3.37`] },
      result: r`**5 m** in der Mitte und rund **3,4 m** bei \(x=3\).`,
      insight: r`Eine Kette kennt nur Zug. Umgedreht wird daraus ein Bogen, der nur Druck kennt: ideal für Stein. Gaudí plante Gebäude mit hängenden Ketten.`,
    }),
    life({
      icon: '🪂',
      title: 'Fallschirmsprung: Warum man nicht immer schneller wird',
      situation: r`Mit Luftwiderstand gilt für die Fallgeschwindigkeit etwa \(v(t)=50\cdot\tanh\frac{t}{5}\) in m/s. Wie schnell bist du nach 5 Sekunden und nach sehr langer Zeit?`,
      model: r`Einsetzen. tanh nähert sich für große Werte der 1.`,
      calc: { 'Nach 5 s': [r`50\cdot\tanh\frac{5}{5}`, r`50\cdot\tanh 1 # # 38`] },
      result: r`Nach 5 Sekunden rund **38 m/s**, schließlich knapp **50 m/s** (180 km/h).`,
      insight: r`tanh beschreibt einen Vorgang, der steil beginnt und dann in eine Obergrenze einschwenkt.`,
      numbers: [r`\tanh 1 # 0.76`],
    }),
  ],
  engineering: [
    life({
      icon: '⚡',
      title: 'Freileitung: Durchhang eines Seils',
      situation: r`Zwischen zwei Masten im Abstand von 200 m hängt ein Leiterseil mit der Form \(y=1000\cosh\frac{x}{1000}\) (in m). Wie groß ist der Durchhang?`,
      model: r`Mast bei \(x=100\), Mitte bei 0. Weil \(\frac{100}{1000}=0{,}1\) klein ist, reicht zum Vergleich die Parabelnäherung.`,
      calc: { 'Genau': [r`1000\cdot\cosh 0{,}1-1000 # # 5.004`], 'Mit Näherung': [r`1000\cdot\frac{0{,}1^2}{2}`, r`5`] },
      result: r`Rund **5 m** Durchhang.`,
      insight: r`Die Näherung weicht nur um 4 mm ab. Im Sommer dehnt sich das Seil und hängt tiefer, darum bleibt Abstand zu Bäumen.`,
    }),
    life({
      icon: '🧠',
      title: 'Neuronale Netze: Signale begrenzen',
      situation: r`In künstlichen Neuronen wird die Summe der Eingänge oft durch tanh geschickt. Was kommt bei \(\ln3\) heraus?`,
      model: r`\(e^{\ln3}=3\) und \(e^{-\ln3}=\frac13\). Die Zweien im Nenner kürzen sich.`,
      calc: [r`\frac{3-\frac{1}{3}}{3+\frac{1}{3}}`, r`\frac{8}{10} # mit 3 erweitern`, r`0{,}8`],
      result: r`**0,8**.`,
      insight: r`Egal wie groß der Eingang ist, der Ausgang bleibt zwischen \(-1\) und 1. So kann kein Signal „explodieren“.`,
    }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Berechne \(\sinh(\ln3)\).`, 1, [r`\frac{e^{\ln 3}-e^{-\ln 3}}{2}`, r`\frac{3-\frac{1}{3}}{2} # e und ln heben sich auf`, r`\frac{4}{3}`]),
    faded('Zwei Zeilen fehlen', r`Berechne \(\cosh(\ln4)\).`, 2, [r`\frac{e^{\ln 4}+e^{-\ln 4}}{2}`, r`\frac{4+\frac{1}{4}}{2} # ln einsetzen`, r`\frac{17}{8}`]),
    faded('Drei Zeilen fehlen', r`Zeige: \(2\sinh x\cosh x=\sinh2x\). Starte mit den Definitionen.`, 3, [r`2\cdot\frac{e^x-e^{-x}}{2}\cdot\frac{e^x+e^{-x}}{2}`, r`\frac{(e^x-e^{-x})(e^x+e^{-x})}{2} # eine 2 kürzen`, r`\frac{(e^x)^2-(e^{-x})^2}{2} # 3. Binom`, r`\frac{e^{2x}-e^{-2x}}{2} # das ist sinh 2x`]),
  ],
  quiz: quiz(
    [r`\(\cosh0\)?`, r`1`, r`\cosh 0=1`, r`1`],
    [r`\(\sinh0\)?`, r`0`, r`\sinh 0=0`, r`0`],
    [r`Kleinster Wert von cosh?`, r`1`, '', r`1`],
    [r`\(\cosh x=\frac{5}{3}\), \(x>0\). Wie groß ist \(\sinh x\)?`, r`\sqrt{\frac{25}{9}-1}=\frac43`, r`\sqrt{\left(\frac{5}{3}\right)^2-1}=\frac{4}{3}`, r`\frac{4}{3}`],
    [r`\(\cosh x+\sinh x\)?`, r`e^x`, '', r`e^x`],
    [r`Wohin läuft \(\tanh x\) für \(x\to\infty\)?`, r`1`, '', r`1`],
  ),
  summary: [
    box(r`\cosh x=\frac{e^x+e^{-x}}{2}\qquad\sinh x=\frac{e^x-e^{-x}}{2}`, r`\tanh x=\frac{\sinh x}{\cosh x}`, r`\cosh^2x-\sinh^2x=1`, r`\cosh x\geq1,\ \sinh\text{ steigt immer}`),
    p(r`**Merksatz:** cosh ist der Mittelwert, sinh die halbe Differenz von \(e^x\) und \(e^{-x}\).`),
  ],
});
