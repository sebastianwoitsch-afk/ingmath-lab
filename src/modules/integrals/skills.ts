/** Micro-Skill-Graph „Integralrechnung“. */
import type { SkillNode } from '@core/learning/types';
import { IT, itBug as b, itLab, itSkill as s } from './ids';

const node = (n: Omit<SkillNode, 'moduleId' | 'tier'>): SkillNode => ({ moduleId: IT, tier: 1, ...n });
const STRIPS = itLab('strips');

export const IT_SKILLS: readonly SkillNode[] = [
  node({ id: s('powers'), title: 'Potenzen integrieren', canDo: '\\(6x^2-4x+1\\) integrieren', prerequisites: [], typicalBugs: [b('derived'), b('not-divided'), b('constant-missing')] }),
  node({ id: s('elementary'), title: 'eˣ, 1/x, sin x, cos x integrieren', canDo: '\\(\\frac{3}{x}+2\\sin x\\) integrieren', prerequisites: [s('powers')], typicalBugs: [b('sine-sign'), b('low-integrated')] }),
  node({ id: s('definite'), title: 'Bestimmtes Integral und Hauptsatz', canDo: '\\(x^2\\) von 0 bis 3 integrieren', prerequisites: [s('powers')], typicalBugs: [b('bounds-swapped'), b('lower-forgotten')], labs: [STRIPS] }),
  node({ id: s('area'), title: 'Fläche unter einer Kurve', canDo: 'bei \\(x^3\\) von −1 bis 1 Integral und Fläche unterscheiden', prerequisites: [s('definite')], typicalBugs: [b('area-signed')], labs: [STRIPS] }),
  node({ id: s('between'), title: 'Fläche zwischen zwei Kurven', canDo: 'die Fläche zwischen \\(x\\) und \\(x^2\\) ausrechnen', prerequisites: [s('area')], typicalBugs: [b('between-flipped')] }),
  node({ id: s('linear'), title: 'Lineare Substitution', canDo: '\\((2x+1)^3\\) integrieren', prerequisites: [s('elementary')], typicalBugs: [b('inner-forgotten'), b('inner-multiplied')] }),
  node({ id: s('substitution'), title: 'Substitution', canDo: '\\(2x\\cdot e^{x^2}\\) integrieren', prerequisites: [s('linear')], typicalBugs: [b('du-factor'), b('old-bounds')] }),
  node({ id: s('parts'), title: 'Partielle Integration', canDo: '\\(x\\cdot e^x\\) integrieren', prerequisites: [s('elementary')], typicalBugs: [b('product-single'), b('parts-sign')] }),
  node({ id: s('partial'), title: 'Integrieren mit Partialbrüchen', canDo: '\\(\\frac{1}{x^2-1}\\) integrieren', prerequisites: [s('linear')], typicalBugs: [b('whole-denominator')], track: 'engineering' }),
  node({ id: s('mean'), title: 'Mittelwert und Sachaufgaben', canDo: 'die Arbeit beim Spannen einer Feder ausrechnen', prerequisites: [s('definite')], typicalBugs: [b('mean-not-divided')] }),
  node({ id: s('rotation'), title: 'Rotationskörper', canDo: 'das Volumen ausrechnen, wenn \\(\\sqrt{x}\\) von 0 bis 4 um die x-Achse kreist', prerequisites: [s('definite')], typicalBugs: [b('rotation-square')] }),
  node({ id: s('arc'), title: 'Bogenlänge und Mantelfläche', canDo: 'sagen, wie lang ein durchhängendes Seil ist', prerequisites: [s('definite')], typicalBugs: [b('arc-square')] }),
  node({ id: s('improper'), title: 'Uneigentliche Integrale', canDo: '\\(\\frac{1}{x^2}\\) von 1 bis \\(\\infty\\) integrieren', prerequisites: [s('definite')], typicalBugs: [b('endless')], track: 'engineering' }),
  node({ id: s('odd-zero'), trick: true, title: 'Ungerades fällt weg', canDo: '\\(x^3+3x^2\\) von −2 bis 2 im Kopf integrieren', prerequisites: [s('definite')], typicalBugs: [] }),
  node({ id: s('trick-spot'), trick: true, title: 'Trick-Blick: höhere Mathematik', canDo: 'sehen, welcher Trick bei Gleichungen, Grenzwerten und Integralen passt', prerequisites: [s('substitution'), s('parts')], typicalBugs: [] }),
];
