/** Themenkarte Gipfel, Tal und Kurven: Monotonie, Extrempunkte, Krümmung, Wendepunkte. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { DF, dfLaw as L, dfSkill as S } from '../ids';

const r = String.raw;
const X = { x: 'R' as const };

export const EXTREMA_SHEET = sheet({
  id: 'df/extrema',
  moduleId: DF,
  title: 'Gipfel, Tal und Wendepunkt',
  icon: '🏔️',
  minutes: 14,
  skills: [S('extrema'), S('curvature')],
  lead: r`Ableiten kannst du schon. Jetzt erfährst du, wozu es gut ist: Die Ableitung verrät dir, wo eine Kurve ihren höchsten und ihren tiefsten Punkt hat und wo sie am steilsten ist. Dafür musst du die Kurve nicht einmal zeichnen.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Eine Bergtour im Nebel',
        r`Du wanderst im dichten Nebel und siehst nur den Boden unter deinen Füßen. Trotzdem weißt du immer, was los ist. Geht es bergauf, liegt der Gipfel noch vor dir. Geht es bergab, bist du schon drüber. Und wenn der Boden **genau waagerecht** wird, stehst du auf dem Gipfel, in der Talsohle oder auf einem flachen Absatz. Welches davon es ist, merkst du nach dem nächsten Schritt.`,
        [
          ['Höhe über dem Meer', r`\(f(x)\)`],
          ['wie steil der Weg gerade ist', r`\(f'(x)\)`],
          ['waagerechter Boden', r`\(f'(x)=0\)`],
          ['Weg wird steiler oder flacher', r`\(f''(x)\)`],
        ],
        r`Im Gebirge gibt es auch Kanten und Felsspitzen. Unsere Kurven hier sind überall glatt, deshalb ist jeder Gipfel oben kurz waagerecht.`,
      ),
      p(r`**Das musst du schon können:** Polynome ableiten, siehe [[df/rules|Ableiten mit Regeln]], und einfache quadratische Gleichungen lösen, siehe [[eq/quadratic|Quadratische Gleichungen]].`),
    ]),
    sec('monotone', 'Bergauf oder bergab?', [
      p(r`Das Vorzeichen der Ableitung genügt: **plus** heißt bergauf, **minus** heißt bergab. Nimm \(f(x)=x^3-3x\). Die Ableitung ist \(3x^2-3\).`),
      steps('Wo ist der Boden waagerecht?', [r`3x^2-3=0`, r`3x^2=3`, r`x^2=1`, r`x=1\lor x=-1 # zwei Stellen`]),
      p(r`Diese beiden Stellen teilen die x-Achse in drei Stücke. In jedem Stück probierst du **eine** Zahl aus. Das reicht, denn innerhalb eines Stücks kann sich das Vorzeichen nicht ändern.`),
      table(['Stück', 'Probezahl', 'Steigung dort', 'also'], ['links von −1', '−2', '9', 'bergauf'], ['zwischen −1 und 1', '0', '−3', 'bergab'], ['rechts von 1', '2', '9', 'bergauf']),
      show(r`f'>0\Rightarrow f\ \text{steigt}\qquad f'<0\Rightarrow f\ \text{fällt}`, L('monotone')),
    ], S('extrema')),
    sec('extrema', 'Gipfel und Tal finden', [
      p(r`Aus der Tabelle siehst du es sofort: Bei −1 geht es erst hinauf, dann hinunter. Das ist ein **Hochpunkt**. Bei 1 ist es umgekehrt, also ein **Tiefpunkt**.`),
      p(r`Oft geht es schneller mit der **zweiten Ableitung**, hier \(6x\). Sie sagt, wie die Kurve gebogen ist. Ist sie **negativ**, sieht die Kurve aus wie eine Kuppe, und du stehst oben. Ist sie **positiv**, sieht sie aus wie eine Schale, und du stehst unten.`),
      ol(r`\(f'(x)=0\) lösen: −1 und 1.`, r`In \(f''(x)=6x\) einsetzen: Bei −1 kommt −6 heraus, also Kuppe. Bei 1 kommt 6 heraus, also Schale.`, r`Höhe aus **f**: \(f(-1)=2\) und \(f(1)=-2\).`),
      show(r`f'(a)=0,\ f''(a)<0\Rightarrow\text{Hochpunkt}\qquad f'(a)=0,\ f''(a)>0\Rightarrow\text{Tiefpunkt}`, L('extremum')),
      warn(r`Waagerecht heißt noch nicht Gipfel oder Tal. Bei \(x^3\) ist der Boden an der Stelle 0 auch waagerecht, danach geht es aber weiter bergauf. So ein flacher Absatz heißt **Sattelpunkt**.`),
      tip(r`Merkbild: Ein Pluszeichen lächelt. Ein lächelnder Mund ist eine Schale, und unten in der Schale liegt das Tal.`),
    ], S('extrema')),
    sec('curvature', 'Links lenken, rechts lenken', [
      p(r`Stell dir vor, du fährst die Kurve mit dem Rad ab, von links nach rechts und von oben gesehen. In einer Schale lenkst du nach **links**, auf einer Kuppe nach **rechts**. Dazwischen gibt es einen Augenblick, in dem der Lenker gerade steht. Das ist der **Wendepunkt**.`),
      p(r`An dieser Stelle ist die zweite Ableitung 0. Beispiel \(x^3-6x^2\):`),
      steps('Zweimal ableiten', [r`\left(x^3-6x^2\right)''`, r`\left(3x^2-12x\right)'`, r`6x-12`], X),
      p(r`\(6x-12\) ist 0 bei \(x=2\). Links davon ist es negativ (Kuppe), rechts positiv (Schale). Die Höhe kommt wieder aus f: \(2^3-6\cdot 2^2=-16\). Der Wendepunkt ist \((2\mid -16)\).`),
      show(r`f''(a)=0\ \text{mit Vorzeichenwechsel}\Rightarrow\text{Wendepunkt}`, L('inflection')),
      h('Was ist dort besonders?'),
      p(r`Am Wendepunkt ist die Kurve am steilsten oder am flachsten. Wächst zum Beispiel eine Pflanze erst langsam, dann schnell, dann wieder langsam, dann wächst sie am Wendepunkt am schnellsten.`),
    ], S('curvature')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`y_T=f'(1)=0`, r`3\cdot 1^2-3=-2`, r`In f′ eingesetzt kommt dort immer 0 heraus, das ist die Steigung. Die Höhe liefert f.`, r`1^3-3\cdot 1=-2`, undefined, r`y_T=f(1)=-2`),
      wrong(r`f''(1)=6>0\Rightarrow\text{Hochpunkt}`, r`1^3-3\cdot 1=2`, r`Gleich daneben, bei 2, liegt die Kurve auf der Höhe 2, also höher als bei 1. Ein Gipfel ist das nicht. Plus ist eine Schale, und unten in der Schale liegt das Tal.`, r`1^3-3\cdot 1=-2`, undefined, r`f''(1)=6>0\Rightarrow\text{Tiefpunkt}`),
      ul(r`Für den Wendepunkt f′ = 0 setzen. Damit findest du Gipfel und Tal, nicht die Wende.`, r`Bei \(x^2=9\) nur die 3 aufschreiben. Auch −3 ist eine Stelle.`),
    ]),
    sec('tricks', 'Kopfrechentricks', [
      ul(r`**Parabel:** Bei \(ax^2+bx+c\) liegt der Scheitel bei \(-\frac{b}{2a}\). Ableiten ist dasselbe in Grün.`, r`**Dritter Grad:** Der Wendepunkt liegt genau in der Mitte zwischen Hoch- und Tiefpunkt. Bei \(x^3-3x\) also bei 0.`, r`**Ausklammern:** Bei \(3x^2-12x=0\) hol \(3x\) heraus, dann siehst du 0 und 4 sofort.`),
      show(r`x_W=\frac{x_H+x_T}{2}`, L('cubic-middle')),
    ]),
  ],
  everyday: [
    life({ icon: '🏀', title: 'Der höchste Punkt beim Wurf', situation: r`Du wirfst einen Ball zu einem Freund auf dem Balkon. Nach t Sekunden ist er \(1+10t-5t^2\) Meter hoch. Dein Freund steht mit den Händen auf 5,5 Metern. Kommt der Ball überhaupt so hoch, und wann?`, model: r`Ganz oben steht der Ball einen Augenblick still, sein Tempo ist 0. Das Tempo ist die Ableitung \(10-10t\).`, calc: { 'Wann ist er oben?': [r`10-10t=0`, r`10t=10`, r`t=1`], 'Wie hoch ist er dann?': [r`1+10\cdot 1-5\cdot 1^2`, r`6`] }, domain: { t: 'R' }, result: r`Nach **1 Sekunde** ist er **6 Meter** hoch. Dein Freund kann ihn fangen.`, insight: r`Ein geschickter Fänger greift genau in diesem Augenblick zu: Oben bewegt sich der Ball kaum. Deshalb fangen auch Jongleure immer am höchsten Punkt.` }),
    life({ icon: '🌡️', title: 'Fieberkurve', situation: r`Während einer Grippe wird die Temperatur \(37+2{,}4t-0{,}6t^2\) Grad gemessen, t zählt die Tage seit Beginn. Am ersten Abend steigt sie schnell. Die Familie fragt sich, wann das Schlimmste überstanden ist.`, model: r`Solange die Ableitung \(2{,}4-1{,}2t\) positiv ist, steigt das Fieber noch. Gesucht ist die Stelle, an der sie 0 wird.`, calc: { 'Höhepunkt der Krankheit': [r`2{,}4-1{,}2t=0`, r`1{,}2t=2{,}4`, r`t=2`], 'Höchste Temperatur': [r`37+2{,}4\cdot 2-0{,}6\cdot 2^2`, r`39{,}4`] }, domain: { t: 'R' }, result: r`Nach **2 Tagen** ist mit **39,4 °C** der Höhepunkt erreicht, danach sinkt das Fieber.`, insight: r`Schon am ersten Tag konnte man etwas ahnen: Die Temperatur stieg zwar noch, aber jeden Tag weniger. Eine Rechnung wie diese ersetzt aber keinen Arzt.` }),
    life({ icon: '🌻', title: 'Wann wächst die Sonnenblume am schnellsten?', situation: r`Eine Sonnenblume ist nach t Wochen \(6t^2-0{,}4t^3\) Zentimeter hoch, das passt für die ersten zehn Wochen. Du willst sie genau dann düngen, wenn sie am meisten braucht, also wenn sie am schnellsten wächst.`, model: r`Das Wachstumstempo ist die erste Ableitung \(12t-1{,}2t^2\). Am größten ist es, wo **seine** Ableitung 0 ist, also die zweite Ableitung der Höhe: \(12-2{,}4t\).`, calc: { 'Schnellstes Wachstum': [r`12-2{,}4t=0`, r`2{,}4t=12`, r`t=5`], 'Tempo dann': [r`12\cdot 5-1{,}2\cdot 5^2`, r`30`] }, domain: { t: 'R' }, result: r`In der **5. Woche** wächst sie am schnellsten, rund **30 cm in der Woche**.`, insight: r`Das ist der Wendepunkt der Höhenkurve. Bis dahin wird das Wachstum immer schneller, danach immer langsamer. Bei Bevölkerungen, Verkaufszahlen und Epidemien sieht es genauso aus.` }),
  ],
  engineering: [
    life({ icon: '🏗️', title: 'Wo hängt das Regalbrett am tiefsten?', situation: r`Ein Brett ist links fest an der Wand verschraubt und liegt rechts nur auf. Ein Programm liefert für die Durchbiegung in Millimetern die Formel \(x^3-3x^2\), wobei x in Metern von der Wand zählt und nur von 0 bis 3 läuft. Genau unter der tiefsten Stelle soll eine Stütze hin.`, model: r`An der tiefsten Stelle ist das Brett waagerecht. Ableitung: \(3x^2-6x\).`, calc: { 'Waagerechte Stellen': [r`3x^2-6x=0`, r`3x(x-2)=0`, r`x=0\lor x=2`], 'Tiefe bei 2': [r`2^3-3\cdot 2^2`, r`-4`] }, result: r`Bei **2 Metern** hängt es **4 mm** durch.`, insight: r`Auch bei 0 ist das Brett waagerecht, dort ist es ja festgeschraubt. Die Gleichung liefert immer alle waagerechten Stellen. Welche gemeint ist, sagt dir die Situation.` }),
    life({ icon: '🔧', title: 'Wo wechselt die Zugseite?', situation: r`Beim selben Brett soll eine Bewehrung aus Metallstreifen aufgeklebt werden, und zwar immer auf der Seite, auf der das Holz auseinandergezogen wird. Nahe der Wand ist das oben, weiter draußen unten. An welcher Stelle muss der Streifen die Seite wechseln?`, model: r`Die Krümmung entscheidet. Sie ist die zweite Ableitung von \(x^3-3x^2\), also \(6x-6\). Gesucht ist, wo sie 0 wird.`, calc: [r`6x-6=0`, r`6x=6`, r`x=1`], result: r`Bei **1 Meter** wechselt die Seite.`, insight: r`Das ist der Wendepunkt der Biegelinie. In der Statik heißt er Momentennullpunkt. Dort wird das Brett gar nicht gebogen, deshalb setzt man an solche Stellen gern Gelenke oder Stöße.` }),
    life({ icon: '⚙️', title: 'Drehmoment eines Motors', situation: r`Das Drehmoment eines Motors folgt im Bereich von 1 bis 7 der Formel \(M(x)=-5x^2+40x+100\) Newtonmeter, x ist die Drehzahl in tausend Umdrehungen pro Minute. Fürs Anfahren am Berg will der Fahrer im Bereich des größten Drehmoments bleiben.`, model: r`Ableitung \(-10x+40\) gleich 0 setzen, dann einsetzen.`, calc: { 'Beste Drehzahl': [r`-10x+40=0`, r`10x=40`, r`x=4`], 'Drehmoment dort': [r`-5\cdot 4^2+40\cdot 4+100`, r`180`] }, result: r`Bei **4000 Umdrehungen** liefert er **180 Newtonmeter**.`, insight: r`Rund um den Gipfel ist die Kurve flach. Bei 3500 oder 4500 Umdrehungen sind es noch fast 179. Kleine Abweichungen vom besten Punkt kosten fast nichts, und das gilt bei jedem glatten Maximum.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Wo ist \(x^2-6x+1\) waagerecht? Die Ableitung ist \(2x-6\).`, 1, [r`2x-6=0`, r`2x=6`, r`x=3`]),
    faded('Zwei Zeilen fehlen', r`Wo hat \(2x^3-24x\) seine Extrempunkte? Die Ableitung ist \(6x^2-24\).`, 2, [r`6x^2-24=0`, r`6x^2=24`, r`x^2=4`, r`x=2\lor x=-2`]),
    faded('Drei Zeilen fehlen', r`Leite \(x^3+9x^2-4x\) zweimal ab. Danach siehst du den Wendepunkt bei −3.`, 3, [r`\left(x^3+9x^2-4x\right)''`, r`\left(3x^2+18x-4\right)'`, r`3\cdot 2x+18`, r`6x+18`], X),
  ],
  quiz: quiz(
    [r`Bei welchem x liegt der Tiefpunkt von \(x^2-8x\)?`, r`4`, r`2\cdot 4-8=0`, r`4`],
    [r`Wie hoch liegt der Tiefpunkt von \(x^2-8x\)?`, r`-16`, r`4^2-8\cdot 4=-16`, r`-16`],
    [r`\(f'(2)=0\) und \(f''(2)=-5\): Was liegt bei 2?`, r`\text{Hochpunkt}`, '', r`? Hochpunkt / Tiefpunkt / Wendepunkt`],
    [r`Bei welchem x liegt der Wendepunkt von \(x^3-12x^2\)?`, r`4`, r`6\cdot 4-24=0`, r`4`],
    [r`\(f'(3)=-4\): Was macht die Kurve bei 3?`, r`\text{Sie fällt}`, '', r`? Sie fällt / Sie steigt / Sie liegt bei −4`],
  ),
  summary: [
    box(r`f'(a)=0,\ f''(a)<0:\ \text{Gipfel}`, r`f'(a)=0,\ f''(a)>0:\ \text{Tal}`, r`f''(a)=0:\ \text{Wendepunkt möglich}`),
    p(r`**Merksatz:** Wo aus f′, was aus f″, wie hoch aus f.`),
  ],
});
