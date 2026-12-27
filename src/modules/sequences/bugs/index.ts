/** Fehlermuster Folgen und Reihen. Erkannt werden sie an typischen Fehlwerten und Auswahlantworten, nicht an Umformungen. */
import type { BugPattern } from '@core/cas/types';
import { asLatex } from '@core/math/types';
import { sqBug, sqSkill } from '../ids';

const pattern = (slug: string, title: string, misconception: string, wrong: string, right: string, skill: string): BugPattern => ({
  id: sqBug(slug),
  title,
  category: 'counting',
  misconception,
  wrongLaw: asLatex(wrong),
  correctLaw: asLatex(right),
  applicableTo: ['expression'],
  remediationSkills: [sqSkill(skill)],
  mutate: () => [],
});

export const SQ_BUG_PATTERNS: readonly BugPattern[] = [
  pattern('recursion-index', 'Platznummer statt Vorgänger eingesetzt', 'Bei einer rekursiven Folge setzt du das Glied davor ein, nicht seine Platznummer. Du brauchst also immer den letzten Wert.', 'a_1=2,\\ a_{n+1}=3a_n:\\ a_3=3\\cdot 2', 'a_1=2,\\ a_{n+1}=3a_n:\\ a_3=3\\cdot 6', 'terms'),
  pattern('alternating-sign', 'Vorzeichenwechsel übersehen', 'Minus 1 hoch n ist bei geradem n plus 1 und bei ungeradem n minus 1. Das Vorzeichen springt also bei jedem Schritt um.', '(-1)^4=-1', '(-1)^4=1', 'terms'),
  pattern('index-shift', 'Einen Schritt zu viel gezählt', 'Vom ersten bis zum zehnten Glied sind es nur neun Schritte. Wie bei einem Zaun: Zehn Pfosten haben neun Zwischenräume.', 'a_{10}=a_1+10\\cdot d', 'a_{10}=a_1+9\\cdot d', 'arith-geo'),
  pattern('ratio-as-difference', 'Malnehmen und Dazuzählen verwechselt', 'Schau, wie man von einem Glied zum nächsten kommt. Bleibt der Abstand gleich, zählst du dazu. Bleibt der Faktor gleich, nimmst du mal.', '3;\\ 6;\\ 12;\\ 15', '3;\\ 6;\\ 12;\\ 24', 'arith-geo'),
  pattern('limit-constant-term', 'Beim Grenzwert auf die kleinen Zahlen geschaut', 'Wird n riesig, zählen nur die höchsten Potenzen oben und unten. Die Zahlen ohne n fallen dann nicht mehr ins Gewicht.', '\\frac{3n^2+1}{n^2+4}\\to\\frac{1}{4}', '\\frac{3n^2+1}{n^2+4}\\to 3', 'limit'),
  pattern('bounded-means-limit', 'Beschränkt mit „hat einen Grenzwert“ verwechselt', 'Eine Folge kann für immer hin und her springen, ohne irgendwo anzukommen. Sicher ist ein Grenzwert erst, wenn sie beschränkt ist und zugleich nur steigt oder nur fällt.', '-1\\le (-1)^n\\le 1\\Rightarrow (-1)^n\\to 0', '(-1)^n:\\ -1;\\ 1;\\ -1;\\ 1;\\ \\ldots', 'monotone'),
  pattern('sum-count', 'Anzahl der Summanden falsch gezählt', 'Beide Grenzen gehören dazu. Von 3 bis 7 sind es fünf Zahlen, also obere minus untere Grenze plus 1.', '\\sum_{k=3}^{7}2=4\\cdot 2', '\\sum_{k=3}^{7}2=5\\cdot 2', 'sigma'),
  pattern('geo-start-ignored', 'Startwert der geometrischen Reihe vergessen', 'Eins durch (1 minus q) gilt nur, wenn die Reihe mit 1 beginnt. Sonst nimmst du noch mit dem ersten Glied mal.', '6+3+\\frac{3}{2}+\\ldots=\\frac{1}{1-\\frac{1}{2}}', '6+3+\\frac{3}{2}+\\ldots=\\frac{6}{1-\\frac{1}{2}}', 'geometric'),
  pattern('null-means-sum', 'Aus kleinen Gliedern auf eine feste Summe geschlossen', 'Dass die Glieder gegen 0 gehen, ist nötig, reicht aber nicht. Bei 1 + 1/2 + 1/3 + … werden sie immer kleiner, und die Summe wächst trotzdem über jede Zahl.', '\\frac{1}{n}\\to 0\\Rightarrow\\sum\\frac{1}{n}=2', '\\sum_{n=1}^{\\infty}\\frac{1}{n}=\\infty', 'ratio-test'),
  pattern('ratio-flipped', 'Quotienten verkehrt herum gebildet', 'Oben steht das nächste Glied, unten das jetzige. Drehst du den Bruch um, bekommst du genau die umgekehrte Antwort.', '\\frac{a_n}{a_{n+1}}<1', '\\frac{a_{n+1}}{a_n}<1', 'ratio-test'),
  pattern('induction-start', 'Den Anfang der Induktion weggelassen', 'Der Schritt sagt nur: Fällt ein Stein, fällt auch der nächste. Ohne den Anfang fällt aber gar keiner, und auch falsche Formeln sehen dann bewiesen aus.', 'A(n)\\Rightarrow A(n+1)', 'A(1)\\land\\left(A(n)\\Rightarrow A(n+1)\\right)', 'induction'),
  pattern('radius-inverted', 'Konvergenzradius umgedreht', 'Der Radius ist der Kehrwert vom Faktor zwischen den Vorzahlen. Werden die Vorzahlen schnell größer, muss x umso kleiner sein.', '\\sum 3^n x^n:\\ R=3', '\\sum 3^n x^n:\\ R=\\frac{1}{3}', 'power-series'),
];
