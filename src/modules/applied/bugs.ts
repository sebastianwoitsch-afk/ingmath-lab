/** Denkfehler beim Übersetzen und beim Wählen. Die App erkennt sie an typischen falschen Ansätzen und Antworten. */
import type { BugPattern } from '@core/cas/types';
import type { BugPatternId, SkillId } from '@core/ids';
import { asLatex } from '@core/math/types';
import { B, CHOOSE, WORD } from './ids';

const pattern = (id: BugPatternId, title: string, category: BugPattern['category'], misconception: string, wrong: string, right: string, skill: SkillId): BugPattern => ({
  id,
  title,
  category,
  misconception,
  wrongLaw: asLatex(wrong),
  correctLaw: asLatex(right),
  applicableTo: ['equation'],
  remediationSkills: [skill],
  mutate: () => [],
});

export const FR_EXTRA_BUGS: readonly BugPattern[] = [
  pattern(B.wrongWhole, 'Anteil vom falschen Ganzen genommen', 'counting', 'Ein Bruch oder Prozentsatz gehört immer zu einem bestimmten Ganzen. Frag bei jedem Anteil: wovon?', '\\frac{3}{4}\\text{ voll sind }30\\,\\text{l}:\\ x=\\frac{3}{4}\\cdot 30', '\\frac{3}{4}\\cdot x=30', WORD.fractions),
  pattern(B.restOrPart, 'Teil und Rest verwechselt', 'counting', 'Wenn ein Viertel weg ist, sind drei Viertel da. Lies genau, ob die Zahl im Text das Fehlende oder das Übrige meint.', '\\frac{1}{4}\\text{ weg, Rest }60:\\ \\frac{1}{4}x=60', '\\frac{3}{4}x=60', WORD.fractions),
];
export const EQ_EXTRA_BUGS: readonly BugPattern[] = [
  pattern(B.flipped, 'Vergleich umgedreht', 'equation-solving', '„Lea hat 5 mehr als Tom“ heißt: Zu Toms Zahl kommen 5 dazu. Setz zur Probe einfache Zahlen ein, dann fällt die falsche Richtung auf.', '\\text{Lea}=\\text{Tom}-5', '\\text{Lea}=\\text{Tom}+5', WORD.linear),
  pattern(B.edgeOnce, 'Rand nur einmal gezählt', 'equation-solving', 'Ein Rand liegt auf beiden Seiten. Wird links und rechts je x abgeschnitten, fehlen zusammen 2x.', '60-x', '60-2x', WORD.quadratic),
  pattern(B.impossible, 'Unmögliche Lösung stehen gelassen', 'equation-solving', 'Die Gleichung kennt die Geschichte nicht. Sie liefert auch negative Längen oder Ecken, die größer sind als das Blech. Prüfen musst du selbst.', 'x^2=25:\\ x=-5\\,\\text{cm}', 'x^2=25:\\ x=5\\,\\text{cm}', WORD.quadratic),
  pattern(B.countsAsValues, 'Anzahl und Wert vermischt', 'equation-solving', 'x zählt Karten, 8x ist Geld. Auf beiden Seiten einer Gleichung muss dasselbe stehen: Stück oder Euro, nicht beides.', 'x+y=360\\,\\text{€}', '8x+5y=360\\,\\text{€}', WORD.system),
  pattern(B.rootOrLog, 'Wurzel und Logarithmus verwechselt', 'power-laws', 'Steht x unten, hilft die Wurzel. Steht x oben in der Hochzahl, hilft der Logarithmus.', '2^x=8:\\ x=\\sqrt{8}', '2^x=8:\\ x=3', CHOOSE.equation),
];
export const PR_EXTRA_BUGS: readonly BugPattern[] = [
  pattern(B.growthAdded, 'Wachstum addiert statt malgenommen', 'power-laws', 'Verdoppeln heißt jedes Mal mal 2. Der Zuwachs wird dabei immer größer, er bleibt nicht gleich.', '100+2\\cdot x', '100\\cdot 2^x', WORD.growth),
];
