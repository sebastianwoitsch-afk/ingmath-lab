/** Micro-Skill-Graph Matrizen. */
import type { SkillNode } from '@core/learning/types';
import { MX, mxBug as b, mxLab, mxSkill as s } from './ids';

const node = (n: Omit<SkillNode, 'moduleId' | 'tier'>): SkillNode => ({ moduleId: MX, tier: 1, ...n });
const LAB = mxLab('warp');

export const MX_SKILLS: readonly SkillNode[] = [
  node({ id: s('read'), title: 'Matrizen lesen, addieren, transponieren', canDo: 'sagen, welcher Eintrag \\(a_{23}\\) ist', prerequisites: [], typicalBugs: [b('row-col')] }),
  node({ id: s('mat-vec'), title: 'Matrix mal Vektor', canDo: 'aus einer Stückliste den Teilebedarf ausrechnen', prerequisites: [s('read')], typicalBugs: [b('column-first')], labs: [LAB] }),
  node({ id: s('mat-mul'), title: 'Matrix mal Matrix', canDo: 'zwei Matrizen malnehmen, Zeile mal Spalte', prerequisites: [s('mat-vec')], typicalBugs: [b('entrywise'), b('commutes')], labs: [LAB] }),
  node({ id: s('system'), title: 'Gleichungssystem als Matrix', canDo: 'ein Gleichungssystem in Zeilenstufenform bringen', prerequisites: [s('read')], typicalBugs: [b('rhs-forgotten')] }),
  node({ id: s('rank'), title: 'Lösbarkeit und Rang', canDo: 'sagen, für welches a es keine Lösung gibt', prerequisites: [s('system')], typicalBugs: [b('zero-row'), b('rank-rows')] }),
  node({ id: s('inverse2'), title: 'Spur und Inverse 2×2', canDo: 'eine 2×2-Matrix mit der Formel umkehren', prerequisites: [s('mat-mul')], typicalBugs: [b('inverse-entries'), b('inverse-no-det')] }),
  node({ id: s('inverse3'), title: 'Inverse mit Gauß-Jordan', canDo: 'eine 3×3-Matrix Schritt für Schritt umkehren', prerequisites: [s('inverse2'), s('system')], typicalBugs: [b('inverse-order')] }),
  node({ id: s('independent'), title: 'Linearkombination und Unabhängigkeit', canDo: 'prüfen, ob (5 | −1) eine Mischung aus (1 | 1) und (2 | −1) ist', prerequisites: [s('system')], typicalBugs: [b('pairwise')] }),
  node({ id: s('basis'), title: 'Basis, Dimension und lineare Hülle', canDo: 'sagen, ob Vektoren eine Gerade, eine Ebene oder den ganzen Raum aufspannen', prerequisites: [s('independent'), s('rank')], typicalBugs: [b('dimension-count')] }),
  node({ id: s('transform'), title: 'Drehen, spiegeln, verschieben', canDo: 'den Punkt (3 | 1) mit einer Matrix um 90° drehen', prerequisites: [s('mat-mul')], typicalBugs: [b('transform-order'), b('rotate-backwards')], labs: [LAB] }),
  node({ id: s('det'), title: 'Determinante 2×2 und 3×3', canDo: 'eine Determinante mit Kreuzregel und Sarrus ausrechnen', prerequisites: [s('read')], typicalBugs: [b('det-plus')], labs: [LAB] }),
  node({ id: s('det-rules'), title: 'Determinante entwickeln, Rechenregeln', canDo: 'vorhersagen, was ein Zeilentausch mit der Determinante macht', prerequisites: [s('det')], typicalBugs: [b('det-factor'), b('det-sum')] }),
  node({ id: s('kernel'), title: 'Kern und Bild', canDo: 'die Vektoren finden, die auf null abgebildet werden', prerequisites: [s('rank'), s('mat-vec')], typicalBugs: [b('kernel-trivial')] }),
  node({ id: s('gram-schmidt'), title: 'Orthonormalbasis nach Gram-Schmidt', canDo: 'aus schiefen Vektoren rechtwinklige der Länge 1 machen', prerequisites: [s('independent')], typicalBugs: [b('gs-undivided')] }),
  node({ id: s('eigenvalues'), title: 'Eigenwerte', canDo: 'die Eigenwerte einer 2×2-Matrix ausrechnen', prerequisites: [s('det')], typicalBugs: [b('eigen-diagonal')], labs: [LAB] }),
  node({ id: s('eigenvectors'), title: 'Eigenvektoren', canDo: 'zum Eigenwert 5 die Richtung finden', prerequisites: [s('eigenvalues'), s('kernel')], typicalBugs: [b('lambda-plus')], labs: [LAB] }),
  node({ id: s('diagonalize'), title: 'Diagonalisieren', canDo: '\\(A^5\\) ausrechnen, ohne fünfmal malzunehmen', prerequisites: [s('eigenvectors'), s('inverse2')], typicalBugs: [b('power-entries')] }),
  node({ id: s('definite'), title: 'Definitheit', canDo: 'am Hauptminor ablesen, ob eine Matrix positiv definit ist', prerequisites: [s('det'), s('eigenvalues')], typicalBugs: [b('positive-entries')] }),
  node({ id: s('cholesky'), title: 'Cholesky-Zerlegung', canDo: 'eine Matrix als \\(L\\cdot L^T\\) schreiben', prerequisites: [s('definite'), s('mat-mul')], typicalBugs: [b('chol-roots')] }),
  node({ id: s('svd'), title: 'Singulärwertzerlegung', canDo: 'die Singulärwerte einer Matrix bestimmen', prerequisites: [s('eigenvalues'), s('mat-mul')], typicalBugs: [b('sv-no-root'), b('sv-eigen')] }),
];
