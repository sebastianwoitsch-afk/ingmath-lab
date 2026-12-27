/** Skills „Kurven untersuchen“ (Lieferung 7): eine Bergtour mit Gipfel, Tal und der steilsten Stelle dazwischen. */
import type { SkillNode } from '@core/learning/types';
import { DF, dfBug as b, dfLab, dfSkill as s } from '../ids';

const node = (n: Omit<SkillNode, 'moduleId' | 'tier'>): SkillNode => ({ moduleId: DF, tier: 1, ...n });

export const CURVE_SKILLS: readonly SkillNode[] = [
  node({ id: s('extrema'), title: 'Monotonie und Extrempunkte', canDo: 'Hoch- und Tiefpunkt von \\(x^3-3x\\) finden', prerequisites: [s('sum')], typicalBugs: [b('extremum-unchecked'), b('extremum-flipped'), b('extremum-height')] }),
  node({ id: s('curvature'), title: 'Krümmung und Wendepunkte', canDo: 'den Wendepunkt von \\(x^3-6x^2\\) finden', prerequisites: [s('extrema')], typicalBugs: [b('inflection-first')] }),
  node({ id: s('match'), title: 'f, f′ und f″ einander zuordnen', canDo: 'zu einem Graphen den passenden Graphen der Ableitung finden', prerequisites: [s('curvature')], typicalBugs: [b('graph-height')] }),
  node({ id: s('discussion'), title: 'Kurvendiskussion', canDo: '\\(x^4-4x^2\\) vollständig untersuchen', prerequisites: [s('curvature')], typicalBugs: [b('extremum-height')] }),
  node({ id: s('optimize'), title: 'Extremwertaufgaben', canDo: 'eine Dose mit 1 Liter aus möglichst wenig Blech planen', prerequisites: [s('extrema')], typicalBugs: [b('boundary-ignored')], track: 'engineering' }),
  node({ id: s('fitting'), title: 'Steckbriefaufgaben', canDo: 'die Parabel mit Hochpunkt \\((0\\mid 4)\\) und Nullstelle 2 aufstellen', prerequisites: [s('curvature')], typicalBugs: [b('peak-one-condition')], track: 'engineering' }),
  node({ id: s('taylor'), title: 'Taylorpolynom', canDo: '\\(\\cos x\\) durch ein Polynom vierten Grades ersetzen', prerequisites: [s('tangent'), s('combined')], typicalBugs: [b('taylor-factorial'), b('taylor-center')], labs: [dfLab('taylor')] }),
  node({ id: s('taylor-error'), title: 'Taylorreihe und Restfehler', canDo: 'sagen, wie genau \\(\\sin x\\approx x\\) bis \\(x=0{,}1\\) ist', prerequisites: [s('taylor')], typicalBugs: [b('taylor-last-term')], labs: [dfLab('taylor')] }),
  node({ id: s('smooth'), title: 'Differenzierbar oder nicht', canDo: 'erklären, warum der Betrag von x bei 0 keine Ableitung hat', prerequisites: [s('tangent')], typicalBugs: [b('continuous-smooth')], track: 'engineering' }),
];
