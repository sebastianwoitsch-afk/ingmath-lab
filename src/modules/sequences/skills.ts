/** Micro-Skill-Graph „Folgen und Reihen“. */
import type { SkillNode } from '@core/learning/types';
import { SQ, sqBug as b, sqLab, sqSkill as s } from './ids';

const node = (n: Omit<SkillNode, 'moduleId' | 'tier'>): SkillNode => ({ moduleId: SQ, tier: 1, ...n });

export const SQ_SKILLS: readonly SkillNode[] = [
  node({ id: s('terms'), title: 'Folgen: direkt und rekursiv', canDo: 'aus \\(a_1=2\\) und \\(a_{n+1}=3a_n-1\\) das vierte Glied ausrechnen', prerequisites: [], typicalBugs: [b('recursion-index'), b('alternating-sign')] }),
  node({ id: s('arith-geo'), title: 'Arithmetische und geometrische Folgen', canDo: 'bei \\(5;\\ 8;\\ 11;\\ \\ldots\\) das 20. Glied finden', prerequisites: [s('terms')], typicalBugs: [b('index-shift'), b('ratio-as-difference')], labs: [sqLab('ball')] }),
  node({ id: s('limit'), title: 'Grenzwert einer Folge', canDo: 'sehen, wohin \\(\\frac{3n^2+n}{n^2+4}\\) läuft, wenn n immer größer wird', prerequisites: [s('terms')], typicalBugs: [b('limit-constant-term'), b('bounded-means-limit')] }),
  node({ id: s('monotone'), title: 'Monotonie und Beschränktheit', canDo: 'zeigen, dass \\(\\frac{n}{n+1}\\) steigt und unter 1 bleibt', prerequisites: [s('terms')], typicalBugs: [b('bounded-means-limit')] }),
  node({ id: s('sigma'), title: 'Summenzeichen und Summenformeln', canDo: '\\(\\sum_{k=1}^{100}k=5050\\) ohne Zusammenzählen', prerequisites: [s('terms')], typicalBugs: [b('sum-count')] }),
  node({ id: s('geometric'), title: 'Geometrische Reihe', canDo: '\\(1+\\frac{1}{2}+\\frac{1}{4}+\\ldots=2\\) ausrechnen', prerequisites: [s('arith-geo'), s('sigma')], typicalBugs: [b('geo-start-ignored'), b('index-shift')], labs: [sqLab('ball')] }),
  node({ id: s('ratio-test'), title: 'Nullfolge und Quotientenkriterium', canDo: 'entscheiden, ob \\(\\sum\\frac{n}{2^n}\\) einen festen Wert hat', prerequisites: [s('geometric'), s('limit')], typicalBugs: [b('null-means-sum'), b('ratio-flipped')] }),
  node({ id: s('leibniz'), title: 'Vergleich und Leibniz-Kriterium', canDo: '\\(1-\\frac{1}{2}+\\frac{1}{3}-\\frac{1}{4}+\\ldots\\) beurteilen und den Fehler abschätzen', prerequisites: [s('ratio-test')], typicalBugs: [b('null-means-sum'), b('alternating-sign')], track: 'engineering' }),
  node({ id: s('induction'), title: 'Vollständige Induktion', canDo: 'zeigen, warum eine Summenformel für jedes n gilt', prerequisites: [s('sigma')], typicalBugs: [b('induction-start'), b('sum-count')], track: 'engineering' }),
  node({ id: s('power-series'), title: 'Potenzreihen und Konvergenzradius', canDo: 'sagen, für welche x \\(\\sum\\frac{x^n}{3^n}\\) einen Wert hat', prerequisites: [s('ratio-test')], typicalBugs: [b('radius-inverted')], track: 'engineering' }),
];
