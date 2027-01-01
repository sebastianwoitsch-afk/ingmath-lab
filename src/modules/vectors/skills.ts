/** Micro-Skill-Graph Vektoren und Geometrie. */
import type { SkillNode } from '@core/learning/types';
import { VG, vgBug as b, vgLab, vgSkill as s } from './ids';

const node = (n: Omit<SkillNode, 'moduleId' | 'tier'>): SkillNode => ({ moduleId: VG, tier: 1, ...n });
const [HOOK, SPACE] = [vgLab('hook'), vgLab('space')];

export const VG_SKILLS: readonly SkillNode[] = [
  node({ id: s('pythagoras'), title: 'Satz des Pythagoras', canDo: 'die Diagonale eines Blechs mit 60 × 80 cm ausrechnen', prerequisites: [], typicalBugs: [b('pythag-added'), b('leg-as-hyp')] }),
  node({ id: s('right-trig'), title: 'sin, cos, tan im rechtwinkligen Dreieck', canDo: 'die Länge einer Rampe aus Höhe und Winkel bestimmen', prerequisites: [s('pythagoras')], typicalBugs: [b('opp-adj-swapped')] }),
  node({ id: s('sine-cosine'), title: 'Sinussatz und Kosinussatz', canDo: 'in jedem Dreieck fehlende Seiten und Winkel finden', prerequisites: [s('right-trig')], typicalBugs: [b('sine-rule-flipped'), b('cosine-sign')] }),
  node({ id: s('points'), title: 'Punkte und Verbindungsvektor', canDo: 'den Weg von A nach B als Vektor angeben', prerequisites: [], typicalBugs: [b('start-minus-end')] }),
  node({ id: s('combine'), title: 'Vektoren addieren und strecken', canDo: 'zwei Seilkräfte zu einer zusammenfassen', prerequisites: [s('points')], typicalBugs: [b('scalar-one-entry')], labs: [HOOK] }),
  node({ id: s('length'), title: 'Betrag und Einheitsvektor', canDo: 'sagen, wie lang der Vektor (2 | 3 | 6) ist', prerequisites: [s('points')], typicalBugs: [b('length-added'), b('ones-unit')], labs: [HOOK] }),
  node({ id: s('dot'), title: 'Skalarprodukt und Winkel', canDo: 'prüfen, ob zwei Richtungen senkrecht aufeinander stehen', prerequisites: [s('length')], typicalBugs: [b('dot-as-vector')] }),
  node({ id: s('project'), title: 'Projektion, Kraft in Komponenten zerlegen', canDo: 'eine schräge Kraft in zwei Richtungen aufteilen', prerequisites: [s('dot'), s('right-trig')], typicalBugs: [b('proj-square'), b('force-sin-cos')], labs: [HOOK] }),
  node({ id: s('cross'), title: 'Kreuzprodukt und Flächen', canDo: 'einen Vektor finden, der auf zwei anderen senkrecht steht', prerequisites: [s('length')], typicalBugs: [b('cross-middle-sign'), b('cross-commutes'), b('triangle-half')] }),
  node({ id: s('triple'), title: 'Spatprodukt und Volumen', canDo: 'das Volumen eines schiefen Kastens ausrechnen', prerequisites: [s('cross'), s('dot')], typicalBugs: [b('tetra-third')] }),
  node({ id: s('line-param'), title: 'Gerade in Parameterform', canDo: 'eine Gerade durch zwei Punkte aufstellen', prerequisites: [s('combine')], typicalBugs: [b('points-as-direction')], labs: [SPACE] }),
  node({ id: s('line-line'), title: 'Lage zweier Geraden', canDo: 'entscheiden: Schnittpunkt, parallel oder windschief', prerequisites: [s('line-param')], typicalBugs: [b('same-parameter'), b('parallel-same')] }),
  node({ id: s('plane-param'), title: 'Ebene in Parameterform', canDo: 'eine Ebene durch drei Punkte aufstellen', prerequisites: [s('line-param')], typicalBugs: [b('points-as-direction')], labs: [SPACE] }),
  node({ id: s('plane-normal'), title: 'Normalen- und Koordinatenform', canDo: 'aus der Parameterform \\(2x+y-z=4\\) machen', prerequisites: [s('plane-param'), s('cross')], typicalBugs: [b('normal-as-direction')], labs: [SPACE] }),
  node({ id: s('line-plane'), title: 'Gerade schneidet Ebene', canDo: 'sagen, wo der Bohrer die Fläche trifft', prerequisites: [s('plane-normal')], typicalBugs: [b('t-as-answer'), b('normal-as-direction')], labs: [SPACE] }),
  node({ id: s('plane-plane'), title: 'Ebene schneidet Ebene', canDo: 'die Schnittgerade von \\(x+y=3\\) und \\(z=1\\) angeben', prerequisites: [s('plane-normal')], typicalBugs: [b('planes-point')] }),
  node({ id: s('angles'), title: 'Schnittwinkel', canDo: 'den Winkel zwischen Bohrer und Fläche ausrechnen', prerequisites: [s('dot'), s('plane-normal')], typicalBugs: [b('angle-complement'), b('angle-obtuse')] }),
  node({ id: s('distance'), title: 'Abstand eines Punkts von Gerade und Ebene', canDo: 'den kürzesten Weg zu einer Ebene ausrechnen', prerequisites: [s('plane-normal')], typicalBugs: [b('distance-not-normed')] }),
  node({ id: s('skew'), title: 'Abstand windschiefer Geraden', canDo: 'sagen, wie nah sich zwei Rohre kommen', prerequisites: [s('distance'), s('line-line')], typicalBugs: [b('skew-parallel'), b('distance-not-normed')] }),
];
