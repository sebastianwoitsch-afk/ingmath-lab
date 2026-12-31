/** Fehlermuster Numerik. Hier wird mit Werten gerechnet, nicht umgeformt: Die Muster hängen an den Antworten der Aufgaben. */
import type { BugPattern } from '@core/cas/types';
import { asLatex } from '@core/math/types';
import { nuBug, nuSkill } from '../ids';

const pattern = (slug: string, skill: string, title: string, misconception: string, wrong: string, right: string): BugPattern => ({
  id: nuBug(slug), title, category: 'functions', misconception, wrongLaw: asLatex(wrong), correctLaw: asLatex(right), applicableTo: ['expression'], remediationSkills: [nuSkill(skill)], mutate: () => [],
});

export const NU_BUG_PATTERNS: readonly BugPattern[] = [
  pattern('period-stop', 'digits', 'Kurzer Dezimalbruch, also kurzer Dualbruch', 'Ein Bruch ist im Dualsystem nur dann endlich, wenn sein gekürzter Nenner eine Zweierpotenz ist. In 0,1 steckt ein Zehntel, und in der 10 steckt eine 5.', '0{,}1=0{,}0001_2', '0{,}1=0{,}000110011\\ldots_2'),
  pattern('round-early', 'digits', 'Zu früh gerundet', 'Jede Rundung macht einen kleinen Fehler. Rechnest du damit weiter, wächst er mit. Runde erst ganz am Ende.', '\\frac{10}{3}\\cdot 60\\approx 3{,}3\\cdot 60=198', '\\frac{10}{3}\\cdot 60=200'),
  pattern('cancellation', 'digits', 'Fast gleiche Zahlen abgezogen', 'Beim Abziehen fallen die gleichen Ziffern vorn weg. Übrig bleiben die hinteren, und genau die sind gerundet.', '12{,}3456-12{,}3412\\approx 12{,}35-12{,}34=0{,}01', '12{,}3456-12{,}3412=0{,}0044'),
  pattern('wrong-base', 'error', 'Durch den falschen Wert geteilt', 'Der relative Fehler vergleicht mit dem wahren Wert. Durch den Messwert zu teilen gibt eine etwas andere Zahl.', '\\frac{|49-50|}{49}', '\\frac{|49-50|}{50}'),
  pattern('errors-cancel', 'error', 'Fehler voneinander abgezogen', 'Im schlimmsten Fall wirken die Fehler in dieselbe Richtung. Darum werden sie immer zusammengezählt, auch wenn du die Größen abziehst.', '(20\\pm 0{,}3)-(12\\pm 0{,}2)=8\\pm 0{,}1', '(20\\pm 0{,}3)-(12\\pm 0{,}2)=8\\pm 0{,}5'),
  pattern('power-once', 'error', 'Hochzahl beim Fehler vergessen', 'Eine Zahl hoch 3 ist dreimal dieselbe Zahl als Faktor. Ihr Fehler zählt also dreimal.', 'V=a^3:\\;\\frac{\\Delta V}{V}=\\frac{\\Delta a}{a}', 'V=a^3:\\;\\frac{\\Delta V}{V}=3\\cdot\\frac{\\Delta a}{a}'),
  pattern('divided-gap', 'newton-poly', 'Durch den falschen Abstand geteilt', 'In der dritten Spalte geht es um den ganzen Abstand vom ersten bis zum letzten beteiligten Punkt, nicht um den Abstand der Nachbarn.', 'c_2=\\frac{d_2-d_1}{x_2-x_1}', 'c_2=\\frac{d_2-d_1}{x_2-x_0}'),
  pattern('newton-as-power', 'newton-poly', 'Newton-Zahlen vor x und x² geschrieben', 'Die Zahlen aus dem Schema gehören vor die Klammern \\((x-x_0)\\) und \\((x-x_0)(x-x_1)\\). Erst nach dem Ausmultiplizieren stehen sie vor x und x².', 'p(x)=c_0+c_1x+c_2x^2', 'p(x)=c_0+c_1(x-x_0)+c_2(x-x_0)(x-x_1)'),
  pattern('kink', 'spline', 'Nur auf die Höhe geachtet', 'Treffen sich zwei Bögen auf gleicher Höhe, kann trotzdem ein Knick entstehen. Auch die Steigung muss gleich sein.', "s_1(1)=s_2(1)\\;\\text{reicht}", "s_1(1)=s_2(1)\\;\\text{und}\\;s_1'(1)=s_2'(1)"),
  pattern('local-x', 'spline', 'x statt Abstand eingesetzt', 'Jeder Bogen zählt von seinem eigenen Anfang an. In der Klammer steht deshalb der Abstand \\(x-x_1\\), nicht x.', 's_2(3)=a+b\\cdot 3', 's_2(3)=a+b\\cdot(3-2)'),
  pattern('through-ends', 'line-fit', 'Gerade durch den ersten und letzten Punkt gelegt', 'So zählen nur zwei Messungen, alle anderen sind umsonst gemacht. Die Ausgleichsgerade benutzt alle Punkte.', 'm=\\frac{y_4-y_1}{x_4-x_1}', 'm=\\frac{\\overline{xy}-\\bar{x}\\cdot\\bar{y}}{\\overline{x^2}-\\bar{x}^2}'),
  pattern('mean-product', 'line-fit', 'Mittel der Quadrate mit Quadrat des Mittels verwechselt', 'Erst quadrieren und dann mitteln ist etwas anderes als erst mitteln und dann quadrieren. Auf dem Unterschied beruht die ganze Formel.', '\\overline{x^2}=\\bar{x}^2', '\\overline{x^2}-\\bar{x}^2=\\text{Streuung von }x'),
  pattern('log-forgotten', 'curve-fit', 'Achsenabschnitt nicht zurückgerechnet', 'Die Gerade gehört zu ln y. Ihr Achsenabschnitt ist also ln a. Für a selbst brauchst du noch e hoch.', '\\ln y=0{,}7+2x:\\;a=0{,}7', '\\ln y=0{,}7+2x:\\;a=e^{0{,}7}'),
  pattern('single-h', 'num-diff', 'Durch h statt durch 2h geteilt', 'Von \\(x-h\\) bis \\(x+h\\) sind es zwei Schritte. Die Strecke unten im Bruch ist also 2h.', "f'(x)\\approx\\frac{f(x+h)-f(x-h)}{h}", "f'(x)\\approx\\frac{f(x+h)-f(x-h)}{2h}"),
  pattern('smaller-better', 'num-diff', 'h so klein wie möglich gewählt', 'Bei winzigem h ziehst du fast gleiche Zahlen ab. Dann bleibt nur noch Rundungsfehler übrig, und du teilst ihn durch eine winzige Zahl.', 'h\\to 0:\\;\\text{immer genauer}', 'h\\text{ zu klein}:\\;\\text{Rundungsfehler gewinnt}'),
  pattern('ends-full', 'quadrature', 'Randwerte voll gezählt', 'Die Werte innen gehören zu zwei Streifen, die am Rand nur zu einem. Darum zählen die Randwerte halb.', 'h\\cdot(f_0+f_1+f_2)', 'h\\cdot\\left(\\frac{f_0}{2}+f_1+\\frac{f_2}{2}\\right)'),
  pattern('simpson-weights', 'quadrature', 'Vier und zwei vertauscht', 'Die 4 gehört zu den Werten mit ungerader Nummer, das sind die Mitten der Doppelstreifen. Die 2 gehört zu den Nahtstellen dazwischen.', '1,\\;2,\\;4,\\;2,\\;1', '1,\\;4,\\;2,\\;4,\\;1'),
  pattern('step-forgotten', 'euler-heun', 'Schrittweite nicht malgenommen', 'Die Steigung sagt, wie viel es auf einer ganzen Einheit hinaufgeht. Du gehst aber nur h weit.', 'y_1=y_0+f(x_0,y_0)', 'y_1=y_0+h\\cdot f(x_0,y_0)'),
  pattern('heun-only-end', 'euler-heun', 'Nur die Steigung am Ende benutzt', 'Heun nimmt die Mitte aus der Steigung am Anfang und der am Ende. Eine allein liegt zu hoch oder zu tief.', 'y_1=y_0+h\\cdot k_2', 'y_1=y_0+\\frac{h}{2}\\cdot(k_1+k_2)'),
  pattern('rk-weights', 'runge-kutta', 'Alle vier Steigungen gleich gezählt', 'Die beiden Steigungen aus der Mitte sind die besten und zählen doppelt. Zusammen sind es sechs Anteile, nicht vier.', '\\frac{h}{4}(k_1+k_2+k_3+k_4)', '\\frac{h}{6}(k_1+2k_2+2k_3+k_4)'),
  pattern('rk-full-step', 'runge-kutta', 'Für die Mitte den ganzen Schritt gegangen', 'k₂ und k₃ werden in der Mitte des Schritts gemessen. Bis dorthin gehst du nur h halbe.', 'k_2=f\\left(x_0+\\frac{h}{2},\\,y_0+h\\,k_1\\right)', 'k_2=f\\left(x_0+\\frac{h}{2},\\,y_0+\\frac{h}{2}k_1\\right)'),
];
