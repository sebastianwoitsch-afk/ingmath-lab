/**
 * Micro-Skill-Graph „Stochastik“ – Stränge A (Grundlagen), B (Baumdiagramme),
 * C (Kombinatorik), D (bedingte Wahrscheinlichkeit), E (diskrete Verteilungen): S1–S22,
 * F (Normalverteilung): S23–S26, G (Testen): S27–S31, dazu S32 Exponentialverteilung.
 * S7, S22 und S32 sind Ingenieur-Ergänzungen (track 'engineering', in den Einstellungen ausblendbar).
 * F und G laufen parallel: Die Tests brauchen nur S19, S20 und die Binomialtafel.
 */
import type { SkillNode } from '@core/learning/types';
import { eqSkill } from '../equations/ids';
import { frSkill } from '../fractions-terms/ids';
import { prSkill } from '../powers-roots/ids';
import { ST, stBug as b, stLab, stSkill as s } from './ids';

const node = (n: Omit<SkillNode, 'moduleId' | 'tier'>): SkillNode => ({ moduleId: ST, tier: 2, ...n });
const TREE = stLab('tree');
const FOURFOLD = stLab('fourfold');
const GALTON = stLab('galton');
const BELL = stLab('bell');
const TEST = stLab('test');

export const ST_SKILLS: readonly SkillNode[] = [
  // Strang A – Grundlagen
  node({
    id: s('events'),
    title: 'Ereignisse und Gegenereignis',
    canDo: 'Ereignisse als Mengen lesen, \\(\\overline{A}\\), \\(A\\cap B\\) und \\(A\\cup B\\) abzählen',
    prerequisites: [frSkill('fraction-reduce')],
    typicalBugs: [b('complement-missing')],
  }),
  node({
    id: s('laplace'),
    title: 'Laplace-Wahrscheinlichkeit',
    canDo: 'P = günstige durch mögliche bei Würfel, Münze und Urne',
    prerequisites: [s('events')],
    typicalBugs: [b('false-laplace')],
  }),
  node({
    id: s('addition'),
    title: 'Additionssatz',
    canDo: '\\(P(A\\cup B)=P(A)+P(B)-P(A\\cap B)\\) vorwärts und rückwärts',
    prerequisites: [s('laplace'), frSkill('fraction-add')],
    typicalBugs: [b('addition-no-intersection')],
  }),
  // Strang B – Baumdiagramme
  node({
    id: s('tree'),
    title: 'Baumdiagramm und Pfadregeln',
    canDo: 'entlang der Pfade multiplizieren, verschiedene Pfade addieren',
    prerequisites: [s('laplace'), frSkill('fraction-multiply'), frSkill('fraction-add')],
    typicalBugs: [b('path-add'), b('paths-multiply')],
    labs: [TREE],
  }),
  node({
    id: s('no-replacement'),
    title: 'Mit und ohne Zurücklegen',
    canDo: 'Zähler und Nenner der zweiten Stufe richtig anpassen',
    prerequisites: [s('tree')],
    typicalBugs: [b('no-replacement-ignored'), b('path-add')],
    labs: [TREE],
  }),
  node({
    id: s('at-least-once'),
    title: '„Mindestens einmal“',
    canDo: 'über das Gegenereignis: \\(1-q^n\\)',
    prerequisites: [s('tree'), prSkill('power-definition')],
    typicalBugs: [b('at-least-direct'), b('complement-missing')],
  }),
  node({
    id: s('reliability'),
    title: 'Zuverlässigkeit von Systemen',
    canDo: 'Reihen- und Parallelschaltung von Bauteilen berechnen',
    prerequisites: [s('at-least-once')],
    typicalBugs: [b('complement-missing'), b('path-add')],
    track: 'engineering',
  }),
  // Strang C – Kombinatorik
  node({
    id: s('product-rule'),
    title: 'Produktregel',
    canDo: 'Möglichkeiten mehrstufig zählen, \\(n^k\\) beim Zahlenschloss',
    prerequisites: [s('laplace'), prSkill('power-definition')],
    typicalBugs: [b('repetition-confusion')],
  }),
  node({
    id: s('permutation'),
    title: 'Permutation und Variation',
    canDo: '\\(n!\\) Anordnungen und \\(\\frac{n!}{(n-k)!}\\) für Plätze mit Reihenfolge',
    prerequisites: [s('product-rule')],
    typicalBugs: [b('repetition-confusion'), b('order-confusion'), b('zero-factorial')],
  }),
  node({
    id: s('combination'),
    title: 'Kombination',
    canDo: '\\(\\binom{n}{k}\\) für Auswahlen ohne Reihenfolge, Lotto-Prinzip',
    prerequisites: [s('permutation')],
    typicalBugs: [b('order-confusion')],
  }),
  node({
    id: s('laplace-combin'),
    title: 'Laplace mit Kombinatorik',
    canDo: '„genau 2 Rote beim Ziehen von 4“ als Quotient von Binomialkoeffizienten',
    prerequisites: [s('combination'), s('no-replacement')],
    typicalBugs: [b('order-confusion'), b('no-replacement-ignored')],
  }),
  // Strang D – bedingte Wahrscheinlichkeit
  node({
    id: s('fourfold'),
    title: 'Vierfeldertafel',
    canDo: 'Tafel aus Angaben vervollständigen, absolut und relativ; totale Wahrscheinlichkeit',
    prerequisites: [s('addition')],
    typicalBugs: [b('paths-multiply')],
    labs: [FOURFOLD],
  }),
  node({
    id: s('conditional'),
    title: 'Bedingte Wahrscheinlichkeit',
    canDo: '\\(P(B\\mid A)=\\frac{P(A\\cap B)}{P(A)}\\) aus Tafel und Baum',
    prerequisites: [s('fourfold'), s('tree')],
    typicalBugs: [b('conditional-as-joint'), b('condition-swapped')],
    labs: [FOURFOLD],
  }),
  node({
    id: s('bayes'),
    title: 'Satz von Bayes',
    canDo: 'Test positiv – wie wahrscheinlich ist die Ursache? Mit natürlichen Häufigkeiten',
    prerequisites: [s('conditional')],
    typicalBugs: [b('condition-swapped'), b('conditional-as-joint')],
    labs: [FOURFOLD],
  }),
  node({
    id: s('independence'),
    title: 'Unabhängigkeit',
    canDo: '\\(P(A\\cap B)=P(A)\\cdot P(B)\\) nutzen; nicht mit „unvereinbar“ verwechseln',
    prerequisites: [s('conditional')],
    typicalBugs: [b('independent-vs-disjoint'), b('addition-no-intersection')],
  }),
  // Strang E – diskrete Verteilungen
  node({
    id: s('distribution'),
    title: 'Zufallsgröße und Verteilung',
    canDo: 'Verteilungstabelle ergänzen, \\(F(x)=P(X\\le x)\\) und Bereiche ablesen',
    prerequisites: [s('tree')],
    typicalBugs: [b('complement-off-by-one')],
  }),
  node({
    id: s('expectation'),
    title: 'Erwartungswert, Varianz, σ',
    canDo: 'E(X), V(X) und σ berechnen; fairer Einsatz',
    prerequisites: [s('distribution')],
    typicalBugs: [b('expectation-unweighted'), b('sigma-vs-variance'), b('variance-factor')],
  }),
  node({
    id: s('bernoulli'),
    title: 'Bernoulli-Formel',
    canDo: '\\(P(X=k)=\\binom{n}{k}p^k(1-p)^{n-k}\\)',
    prerequisites: [s('combination'), s('expectation')],
    typicalBugs: [b('binom-coefficient-missing'), b('path-add')],
    labs: [GALTON],
  }),
  node({
    id: s('cumulative'),
    title: 'Kumulierte Wahrscheinlichkeiten',
    canDo: '„höchstens, mindestens, mehr als, weniger als“ übersetzen; Binomialtafel',
    prerequisites: [s('bernoulli'), eqSkill('ineq-linear')],
    typicalBugs: [b('complement-off-by-one'), b('complement-missing')],
    labs: [GALTON],
  }),
  node({
    id: s('sigma-rules'),
    title: 'μ, σ und σ-Regeln',
    canDo: '\\(\\mu=np\\), \\(\\sigma=\\sqrt{np(1-p)}\\), Bereiche \\(\\mu\\pm k\\sigma\\)',
    prerequisites: [s('cumulative')],
    typicalBugs: [b('sigma-vs-variance')],
    labs: [GALTON],
  }),
  node({
    id: s('hypergeometric'),
    title: 'Hypergeometrische Verteilung',
    canDo: 'Stichprobe ohne Zurücklegen aus Gut und Schlecht',
    prerequisites: [s('laplace-combin'), s('distribution')],
    typicalBugs: [b('order-confusion'), b('complement-missing')],
  }),
  node({
    id: s('poisson'),
    title: 'Poisson-Verteilung',
    canDo: 'seltene Ereignisse mit Mittelwert λ, Ergebnis als Term mit e',
    prerequisites: [s('bernoulli')],
    typicalBugs: [b('complement-missing')],
    track: 'engineering',
  }),
  // Strang F – Normalverteilung
  node({
    id: s('normal'),
    title: 'Normalverteilung und Standardisieren',
    canDo: 'Glockenkurve lesen (Maximum bei \\(\\mu\\), Wendestellen bei \\(\\mu\\pm\\sigma\\)), \\(z=\\frac{x-\\mu}{\\sigma}\\)',
    prerequisites: [s('sigma-rules')],
    typicalBugs: [b('z-sign'), b('z-variance')],
    labs: [BELL],
  }),
  node({
    id: s('normal-phi'),
    title: 'Wahrscheinlichkeiten mit Φ',
    canDo: '\\(P(X\\le b)=\\Phi(z)\\), Intervalle als Differenz, \\(\\Phi(-z)=1-\\Phi(z)\\)',
    prerequisites: [s('normal')],
    typicalBugs: [b('phi-negative'), b('phi-interval-add'), b('complement-missing')],
    labs: [BELL],
  }),
  node({
    id: s('normal-quantile'),
    title: 'Rückwärts: Grenze, μ oder σ',
    canDo: 'z aus der Tafel ablesen, dann \\(x=\\mu+z\\sigma\\) nach der gesuchten Größe umstellen',
    prerequisites: [s('normal-phi'), eqSkill('linear')],
    typicalBugs: [b('z-sign')],
    labs: [BELL],
  }),
  node({
    id: s('normal-approx'),
    title: 'Binomialverteilung durch Normalverteilung nähern',
    canDo: 'Laplace-Bedingung \\(\\sigma>3\\), Stetigkeitskorrektur \\(\\pm 0{,}5\\)',
    prerequisites: [s('normal-phi'), s('cumulative')],
    typicalBugs: [b('continuity-missing'), b('point-zero')],
    labs: [BELL, GALTON],
  }),
  // Strang G – Testen
  node({
    id: s('hypotheses'),
    title: 'Hypothesen aufstellen',
    canDo: '\\(H_0\\) und \\(H_1\\) aus dem Text, links-, rechts- oder zweiseitig',
    prerequisites: [s('cumulative')],
    typicalBugs: [b('hypotheses-swapped')],
    labs: [TEST],
  }),
  node({
    id: s('test-sigma'),
    title: 'Test mit σ-Regeln',
    canDo: 'Annahmebereich \\(\\mu\\pm 1{,}96\\sigma\\) bzw. \\(\\mu+1{,}64\\sigma\\), Grenzen zur sicheren Seite runden',
    prerequisites: [s('hypotheses'), s('sigma-rules')],
    typicalBugs: [b('alpha-not-halved'), b('sigma-vs-variance')],
    labs: [TEST],
  }),
  node({
    id: s('test-table'),
    title: 'Test mit der Binomialtafel',
    canDo: 'Ablehnungsbereich so wählen, dass \\(P(X\\ge k)\\le\\alpha\\)',
    prerequisites: [s('hypotheses')],
    typicalBugs: [b('alpha-point'), b('complement-off-by-one')],
    labs: [TEST],
  }),
  node({
    id: s('test-errors'),
    title: 'Fehler 1. und 2. Art, Alternativtest',
    canDo: '\\(\\alpha\\) und \\(\\beta\\) mit der Tafel berechnen und im Sachkontext deuten',
    prerequisites: [s('test-table')],
    typicalBugs: [b('error-types-swapped'), b('complement-missing')],
    labs: [TEST],
  }),
  node({
    id: s('sample-size'),
    title: 'Mindeststichprobenumfang',
    canDo: '\\(1-(1-p)^n\\ge P\\) durch Probieren; \\(n\\) aus der Breite \\(2\\sigma\\)',
    prerequisites: [s('test-sigma'), s('at-least-once')],
    typicalBugs: [b('inequality-direction')],
  }),
  node({
    id: s('exponential'),
    title: 'Exponentialverteilung',
    canDo: '\\(P(T\\le t)=1-e^{-\\lambda t}\\), \\(E(T)=\\frac{1}{\\lambda}\\), Gedächtnislosigkeit',
    prerequisites: [s('poisson')],
    typicalBugs: [b('complement-missing')],
    track: 'engineering',
  }),
];
