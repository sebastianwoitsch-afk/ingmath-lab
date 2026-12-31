/** Micro-Skill-Graph Laplace und Fourier (Lieferung 12, im selben Bereich wie die Numerik). */
import type { SkillNode } from '@core/learning/types';
import { NU, nuBug as b, nuLab, nuSkill as s } from '../numerics/ids';

const node = (n: Omit<SkillNode, 'moduleId' | 'tier'>): SkillNode => ({ moduleId: NU, tier: 1, ...n });
const TONE = nuLab('tone-builder');

export const TF_SKILLS: readonly SkillNode[] = [
  node({ id: s('laplace-table'), title: 'Laplace-Tafel und Rechenregeln', canDo: '\\(3+2e^{-t}\\) in die s-Welt übersetzen', prerequisites: [], typicalBugs: [b('exp-sign'), b('constant-kept'), b('factorial'), b('product-laplace')] }),
  node({ id: s('laplace-back'), title: 'Rücktransformation mit Partialbrüchen', canDo: '\\(\\frac{5}{s(s+5)}\\) zurück in eine Funktion der Zeit verwandeln', prerequisites: [s('laplace-table')], typicalBugs: [b('sine-factor'), b('fraction-split'), b('exp-sign')] }),
  node({ id: s('laplace-ode'), title: 'Differenzialgleichung mit Laplace lösen', canDo: '\\(y\'+2y=4\\) mit \\(y(0)=0\\) ohne Integral lösen', prerequisites: [s('laplace-back')], typicalBugs: [b('start-forgotten'), b('start-sign')] }),
  node({ id: s('transfer'), title: 'Übertragungsfunktion', canDo: 'bei einem RC-Glied Ausgang durch Eingang angeben', prerequisites: [s('laplace-ode')], typicalBugs: [b('flipped-ratio'), b('pole-sign'), b('gains-added'), b('feedback-minus')] }),
  node({ id: s('fourier-series'), title: 'Fourier-Reihe, Koeffizienten berechnen', canDo: 'eine Rechteckschwingung in Sinuswellen zerlegen', prerequisites: [], typicalBugs: [b('mean-doubled'), b('even-harmonics')], labs: [TONE] }),
  node({ id: s('symmetry'), title: 'Symmetrie nutzen', canDo: 'sagen, welche Koeffizienten bei einer geraden Funktion wegfallen', prerequisites: [s('fourier-series')], typicalBugs: [b('even-odd-swapped')], labs: [TONE] }),
  node({ id: s('spectrum'), title: 'Spektrum lesen', canDo: 'die stärkste Frequenz und den Grundton finden', prerequisites: [s('fourier-series')], typicalBugs: [b('amplitudes-added'), b('loudest-first')], labs: [TONE] }),
  node({ id: s('fourier-transform'), title: 'Fourier-Transformation', canDo: 'das Spektrum eines Rechteckimpulses angeben', prerequisites: [s('spectrum')], typicalBugs: [b('shorter-narrower')] }),
  node({ id: s('dft'), title: 'Diskrete Fourier-Transformation', canDo: 'aus vier Messwerten 1, 0, −1, 0 die Frequenzen ausrechnen', prerequisites: [s('spectrum')], typicalBugs: [b('bin-is-hertz'), b('mirror-as-tone')] }),
];
