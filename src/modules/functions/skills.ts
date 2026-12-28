/** Micro-Skill-Graph „Funktionen“ – F1–F21 (vollständig). F13, F14, F15, F18 und F19 sind Ingenieur-Ergänzungen. */
import type { SkillNode } from '@core/learning/types';
import { eqBug, eqSkill } from '../equations/ids';
import { frSkill } from '../fractions-terms/ids';
import { FN, fnBug as b, fnLab, fnSkill as s } from './ids';

const node = (n: Omit<SkillNode, 'moduleId' | 'tier'>): SkillNode => ({ moduleId: FN, tier: 2, ...n });
const TRANSFORM = fnLab('transform');
const INVERSE = fnLab('inverse');
const GROWTH = fnLab('growth');
const SINE = fnLab('sine');
const RATIONAL = fnLab('rational');
const EPS = fnLab('epsilon-delta');

export const FN_SKILLS: readonly SkillNode[] = [
  node({ id: s('function-concept'), title: 'Funktionsbegriff, D und W', canDo: 'Zuordnung erkennen, \\(f(a)\\) berechnen, D und W einfacher Funktionen angeben', prerequisites: [frSkill('distribute')], typicalBugs: [b('domain-forgotten')] }),
  node({ id: s('linear'), title: 'Lineare Funktionen', canDo: 'Steigung aus zwei Punkten, Gerade aufstellen, Schnittpunkt, Steigungswinkel \\(\\tan\\alpha=m\\)', prerequisites: [s('function-concept'), eqSkill('system')], typicalBugs: [b('slope-inverted'), b('zero-vs-intercept'), b('slope-first-number')] }),
  node({ id: s('quadratic'), title: 'Quadratische Funktionen', canDo: 'Scheitelpunktform ↔ allgemeine Form, Scheitel und Nullstellen ablesen', prerequisites: [s('function-concept'), eqSkill('pq')], typicalBugs: [b('vertex-sign'), b('square-no-balance')], labs: [TRANSFORM] }),
  node({ id: s('transformations'), title: 'Transformationen', canDo: '\\(a\\cdot f(b(x-c))+d\\) deuten: verschieben, strecken, spiegeln', prerequisites: [s('quadratic')], typicalBugs: [b('shift-direction'), b('stretch-x-confused'), b('mirror-axis'), b('phase-c-not-cb')], labs: [TRANSFORM] }),
  node({ id: s('polynomials'), title: 'Polynome und Vielfachheit', canDo: 'Grad, Verhalten für \\(x\\to\\pm\\infty\\), Nullstellen mit Vielfachheit, Vorzeichenwechsel', prerequisites: [s('quadratic'), eqSkill('poly-division')], typicalBugs: [b('multiplicity-ignored')] }),
  node({ id: s('inverse'), title: 'Umkehrfunktion', canDo: 'nach x auflösen und tauschen, D und W tauschen, Parabeln einschränken', prerequisites: [s('function-concept'), s('quadratic')], typicalBugs: [b('inverse-reciprocal'), b('inverse-not-swapped')], labs: [INVERSE] }),
  node({ id: s('exp'), title: 'e-Funktion und ln', canDo: 'Eigenschaften von \\(e^{x}\\) und \\(\\ln x\\) nennen, verschobene e-Funktionen deuten, \\(e^{ax+b}=c\\) exakt lösen', prerequisites: [s('transformations'), eqSkill('exp-equations')], typicalBugs: [b('domain-forgotten')], labs: [GROWTH] }),
  node({ id: s('growth'), title: 'Exponentielles Wachstum', canDo: '\\(f(t)=a\\cdot e^{kt}\\) und \\(a\\cdot q^{t}\\) aufstellen, Bestand berechnen, Verdopplungs- und Halbwertszeit \\(\\frac{\\ln 2}{k}\\)', prerequisites: [s('exp')], typicalBugs: [b('factor-k-confused'), b('half-life-inverted')], labs: [GROWTH] }),
  node({ id: s('bounded-growth'), title: 'Beschränktes und logistisches Wachstum', canDo: 'Schranke S, Anfangswert und k ablesen, Grenzverhalten deuten, passendes Modell wählen', prerequisites: [s('growth')], typicalBugs: [b('factor-k-confused')], labs: [GROWTH] }),
  node({ id: s('trig-basics'), title: 'Bogenmaß und Einheitskreis', canDo: 'Grad ↔ Bogenmaß, \\(\\sin\\), \\(\\cos\\), \\(\\tan\\) für Vielfache von \\(\\frac{\\pi}{6}\\) und \\(\\frac{\\pi}{4}\\), Gleichungen wie \\(\\sin x=\\frac{1}{2}\\)', prerequisites: [s('function-concept')], typicalBugs: [b('deg-rad-mixed'), b('second-angle-missing')], labs: [SINE] }),
  node({ id: s('sinusoid'), title: 'Allgemeine Sinusfunktion', canDo: 'Amplitude, Periode \\(\\frac{2\\pi}{b}\\), Verschiebung und Mittellinie von \\(a\\sin(b(x-c))+d\\) ablesen und aufstellen', prerequisites: [s('transformations'), s('trig-basics')], typicalBugs: [b('period-times-b'), b('phase-c-not-cb')], labs: [SINE] }),
  node({ id: s('hyperbolic'), title: 'Hyperbelfunktionen', canDo: '\\(\\sinh\\), \\(\\cosh\\) aus e-Termen berechnen, \\(\\cosh^{2}x-\\sinh^{2}x=1\\) anwenden', prerequisites: [s('exp')], typicalBugs: [b('cosh-trig-identity')], track: 'engineering' }),
  node({ id: s('addition'), title: 'Additionstheoreme', canDo: '\\(\\sin(\\alpha\\pm\\beta)\\), \\(\\cos(\\alpha\\pm\\beta)\\) und den doppelten Winkel anwenden, Werte wie \\(\\sin 75^{\\circ}\\) exakt', prerequisites: [s('trig-basics')], typicalBugs: [b('sin-additive'), b('angle-factor-out'), b('angle-cancelled')], track: 'engineering' }),
  node({ id: s('rational'), title: 'Rationale Funktionen', canDo: 'Definitionslücken als Pol oder hebbare Lücke einordnen, senkrechte, waagerechte und schiefe Asymptote bestimmen', prerequisites: [s('polynomials'), s('max-domain')], typicalBugs: [b('removable-as-pole'), b('horizontal-asymptote-degree')], labs: [RATIONAL] }),
  node({ id: s('bijective'), title: 'Injektiv, surjektiv, bijektiv', canDo: 'Eigenschaften einer Funktion mit Definitions- und Zielmenge prüfen und durch Einschränken herstellen', prerequisites: [s('inverse')], typicalBugs: [b('inverse-not-swapped')], track: 'engineering' }),
  node({ id: s('limits'), title: 'Einseitige Grenzwerte', canDo: 'Verhalten an Polstellen (\\(\\pm\\infty\\)) und für \\(x\\to\\pm\\infty\\) bestimmen, Pol mit und ohne Vorzeichenwechsel', prerequisites: [s('rational')], typicalBugs: [b('one-sided-sign')], labs: [RATIONAL] }),
  node({ id: s('continuity'), title: 'Stetigkeit', canDo: 'Stetigkeit an einer Stelle prüfen, Parameter für einen stetigen Übergang wählen, Lücken stetig schließen', prerequisites: [s('limits')], typicalBugs: [b('removable-as-pole')], labs: [RATIONAL], track: 'engineering' }),
  node({ id: s('epsilon-delta'), title: 'ε-δ-Definition', canDo: 'zu \\(\\varepsilon\\) ein passendes \\(\\delta\\) für lineare und einfache quadratische Funktionen finden und begründen', prerequisites: [s('continuity')], typicalBugs: [b('delta-epsilon-swapped')], labs: [EPS], track: 'engineering' }),
  node({ id: s('max-domain'), title: 'Maximaler Definitionsbereich', canDo: 'Bedingungen sammeln (Nenner ≠ 0, Radikand ≥ 0, ln-Argument > 0) und als Menge schreiben', prerequisites: [s('function-concept'), eqSkill('set-notation'), eqSkill('ineq-linear')], typicalBugs: [b('domain-forgotten'), eqBug('interval-bracket')] }),
  node({ id: s('composition'), title: 'Verkettung von Funktionen', canDo: '\\(f(g(x))\\) bilden und berechnen, \\(f\\circ g\\) lesen, innere und äußere Funktion finden', prerequisites: [s('function-concept'), frSkill('binomial')], typicalBugs: [b('composition-order')] }),
  node({ id: s('symmetry'), title: 'Symmetrie von Funktionen', canDo: '\\(f(-x)\\) berechnen und Achsen- oder Punktsymmetrie am Term und am Graphen erkennen', prerequisites: [s('function-concept'), frSkill('distribute')], typicalBugs: [b('symmetry-swapped')], labs: [TRANSFORM] }),
  node({ id: s('root-ladder'), trick: true, title: 'Wurzel-Leiter', canDo: '\\(\\sin 60^{\\circ}=\\frac{\\sqrt{3}}{2}\\) und \\(\\cos 60^{\\circ}=\\frac{1}{2}\\) sofort hinschreiben', prerequisites: [s('trig-basics')], typicalBugs: [] }),
];
