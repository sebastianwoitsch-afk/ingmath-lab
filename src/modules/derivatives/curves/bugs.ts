/** Fehlermuster beim Untersuchen von Kurven. Sie zeigen sich in Werten und Auswahl, nicht in Umformungszeilen. */
import type { BugPattern } from '@core/cas/types';
import { asLatex } from '@core/math/types';
import { dfBug, dfSkill } from '../ids';

const pattern = (slug: string, title: string, misconception: string, wrong: string, right: string, skill: string): BugPattern => ({
  id: dfBug(slug),
  title,
  category: 'functions',
  misconception,
  wrongLaw: asLatex(wrong),
  correctLaw: asLatex(right),
  applicableTo: ['expression'],
  remediationSkills: [dfSkill(skill)],
  mutate: () => [],
});

export const CURVE_BUG_PATTERNS: readonly BugPattern[] = [
  pattern('extremum-unchecked', 'Steigung 0 sofort als Extrempunkt gezählt', 'Steigung 0 heißt nur: Dort ist es waagerecht. Ein Gipfel oder Tal ist es erst, wenn die Steigung dort auch das Vorzeichen wechselt. Bei x³ geht es nach der flachen Stelle weiter bergauf.', "f'(0)=0\\Rightarrow\\text{Extrempunkt}", "f'(0)=0,\\ f'\\ \\text{wechselt das Vorzeichen}\\Rightarrow\\text{Extrempunkt}", 'extrema'),
  pattern('extremum-flipped', 'Hochpunkt und Tiefpunkt vertauscht', 'Zweite Ableitung plus heißt Schale, also Tiefpunkt. Minus heißt Kuppe, also Hochpunkt. Das Pluszeichen lächelt, und unten im Lächeln liegt das Tal.', "f''(a)>0\\Rightarrow\\text{Hochpunkt}", "f''(a)>0\\Rightarrow\\text{Tiefpunkt}", 'extrema'),
  pattern('extremum-height', 'Höhe aus f′ statt aus f', 'In f′ eingesetzt kommt am Extrempunkt immer 0 heraus, das ist die Steigung. Wie hoch der Punkt liegt, sagt nur f.', "y=f'(a)=0", 'y=f(a)', 'extrema'),
  pattern('inflection-first', 'f′ und f″ verwechselt', 'f′ = 0 gehört zu Gipfel und Tal, f″ = 0 zum Wendepunkt. Für die Krümmung zählt immer die zweite Ableitung.', "f'(a)=0\\Rightarrow\\text{Wendepunkt}", "f''(a)=0,\\ f''\\ \\text{wechselt das Vorzeichen}\\Rightarrow\\text{Wendepunkt}", 'curvature'),
  pattern('graph-height', 'Höhe mit Steigung verwechselt', 'Der Graph von f′ zeigt nicht, wie hoch f liegt, sondern wie steil f ist. Liegt f unter der x-Achse, kann es trotzdem steil bergauf gehen.', "f(a)>0\\Rightarrow f'(a)>0", "f\\ \\text{steigt}\\Rightarrow f'\\ge 0", 'match'),
  pattern('boundary-ignored', 'Ränder nicht geprüft', 'Darf x nur in einem Stück liegen, kann der größte Wert am Rand sitzen. Dort muss die Steigung nicht 0 sein. Vergleiche immer auch die Randwerte.', "\\text{Maximum}\\Rightarrow f'=0", "\\text{Maximum bei } f'=0\\ \\text{oder am Rand}", 'optimize'),
  pattern('peak-one-condition', 'Eine Bedingung vergessen', 'Ein Hochpunkt sagt dir zwei Dinge: Die Kurve geht durch den Punkt, und sie ist dort waagerecht. Jede Eigenschaft wird zu einer eigenen Gleichung.', '\\text{Hochpunkt }(0\\mid 4)\\Rightarrow f(0)=4', "\\text{Hochpunkt }(0\\mid 4)\\Rightarrow f(0)=4,\\ f'(0)=0", 'fitting'),
  pattern('taylor-factorial', 'Fakultät im Taylorpolynom vergessen', 'Leitest du x² zweimal ab, kommt 2 heraus, bei x³ dreimal 6. Damit die Ableitungen passen, teilst du vorher durch diese Zahl, die Fakultät.', "T(x)=f(0)+f'(0)x+f''(0)x^2", "T(x)=f(0)+f'(0)x+\\frac{f''(0)}{2!}x^2", 'taylor'),
  pattern('taylor-center', 'An der falschen Stelle entwickelt', 'Wird bei a entwickelt, setzt du a in alle Ableitungen ein, und die Potenzen heißen (x − a). Mit 0 rechnest du nur, wenn die Stelle wirklich 0 ist.', "T(x)=f(0)+f'(0)(x-a)", "T(x)=f(a)+f'(a)(x-a)", 'taylor'),
  pattern('taylor-last-term', 'Fehler am letzten benutzten Glied abgelesen', 'Der Fehler richtet sich nach dem ersten Glied, das du weglässt. Das letzte benutzte Glied ist ja schon eingerechnet.', '\\sin x\\approx x:\\ \\text{Fehler}\\approx x', '\\sin x\\approx x:\\ \\text{Fehler}\\le\\frac{x^3}{6}', 'taylor-error'),
  pattern('continuous-smooth', 'Stetig mit glatt verwechselt', 'Stetig heißt nur: kein Sprung. Ein Knick ist erlaubt. Eine Ableitung gibt es erst, wenn auch die Steigungen von links und rechts gleich sind.', '\\text{stetig}\\Rightarrow\\text{differenzierbar}', '\\text{differenzierbar}\\Rightarrow\\text{stetig}', 'smooth'),
];
