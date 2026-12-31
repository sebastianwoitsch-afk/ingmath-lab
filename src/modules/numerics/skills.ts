/** Micro-Skill-Graph Numerik. */
import type { SkillNode } from '@core/learning/types';
import { NU, nuBug as b, nuLab, nuSkill as s } from './ids';

const node = (n: Omit<SkillNode, 'moduleId' | 'tier'>): SkillNode => ({ moduleId: NU, tier: 1, ...n });
const FIT = nuLab('best-line');

export const NU_SKILLS: readonly SkillNode[] = [
  node({ id: s('digits'), title: 'Zahlendarstellung und Rundungsfehler', canDo: 'erklären, warum 0,1 im Dualsystem nie genau ist', prerequisites: [], typicalBugs: [b('period-stop'), b('round-early'), b('cancellation')] }),
  node({ id: s('error'), title: 'Absoluter und relativer Fehler', canDo: 'für 49,8 mm statt 50 mm beide Fehler angeben', prerequisites: [], typicalBugs: [b('wrong-base'), b('errors-cancel'), b('power-once')] }),
  node({ id: s('newton-poly'), title: 'Interpolation mit dem Newton-Schema', canDo: 'eine Parabel durch drei Messpunkte legen', prerequisites: [], typicalBugs: [b('divided-gap'), b('newton-as-power')] }),
  node({ id: s('spline'), title: 'Splines', canDo: 'zwei Bögen ohne Knick verbinden', prerequisites: [s('newton-poly')], typicalBugs: [b('kink'), b('local-x')] }),
  node({ id: s('line-fit'), title: 'Ausgleichsgerade', canDo: 'die beste Gerade durch vier Messpunkte ausrechnen', prerequisites: [s('error')], typicalBugs: [b('through-ends'), b('mean-product')], labs: [FIT] }),
  node({ id: s('curve-fit'), title: 'Ausgleichskurven', canDo: 'Messwerte durch Logarithmieren gerade machen', prerequisites: [s('line-fit')], typicalBugs: [b('log-forgotten')], labs: [FIT] }),
  node({ id: s('num-diff'), title: 'Numerisch ableiten', canDo: 'eine Steigung mit der zentralen Differenz schätzen', prerequisites: [s('error')], typicalBugs: [b('single-h'), b('smaller-better')] }),
  node({ id: s('quadrature'), title: 'Trapez- und Simpsonregel', canDo: 'eine Fläche aus einer Messtabelle ausrechnen', prerequisites: [s('newton-poly')], typicalBugs: [b('ends-full'), b('simpson-weights')] }),
  node({ id: s('euler-heun'), title: 'Euler- und Heun-Verfahren', canDo: '\\(y\'=-y\\) in zwei Schritten mit \\(h=0{,}5\\) verfolgen', prerequisites: [s('num-diff')], typicalBugs: [b('step-forgotten'), b('heun-only-end')] }),
  node({ id: s('runge-kutta'), title: 'Runge-Kutta-Verfahren', canDo: 'einen Schritt mit vier Steigungen in einer Tabelle rechnen', prerequisites: [s('euler-heun')], typicalBugs: [b('rk-weights'), b('rk-full-step')] }),
];
