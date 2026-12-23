/** Weitere Fehlermuster zu Funktionen (Nebelwesen, p15); sie entstehen in Auswahl- und Tabellenaufgaben. */
import type { BugPattern } from '@core/cas/types';
import { asLatex } from '@core/math/types';
import { fnBug, fnSkill } from '../ids';

export const zeroVsIntercept: BugPattern = {
  id: fnBug('zero-vs-intercept'),
  title: 'Nullstelle und y-Achsenabschnitt verwechselt',
  category: 'functions',
  misconception: 'Nullstelle heißt: Welches x macht f(x) zu 0? Setzt du dagegen x = 0 ein, bekommst du den y-Achsenabschnitt.',
  wrongLaw: asLatex('\\text{Nullstelle}=f(0)'),
  correctLaw: asLatex('\\text{Nullstelle}:\\ f(x)=0'),
  applicableTo: ['expression'],
  remediationSkills: [fnSkill('linear')],
  mutate: () => [],
};

export const secondAngleMissing: BugPattern = {
  id: fnBug('second-angle-missing'),
  title: 'Zweiten Winkel vergessen',
  category: 'functions',
  misconception: 'Sinus und Kosinus nehmen jeden Wert zwischen −1 und 1 in einer Umdrehung zweimal an. Beim Sinus ist der Zwilling π − x, beim Kosinus 2π − x.',
  wrongLaw: asLatex('\\sin x=\\frac{1}{2}\\implies x=\\frac{\\pi}{6}'),
  correctLaw: asLatex('\\sin x=\\frac{1}{2}\\implies x=\\frac{\\pi}{6}\\ \\text{oder}\\ x=\\frac{5\\pi}{6}'),
  applicableTo: ['expression'],
  remediationSkills: [fnSkill('trig-basics')],
  mutate: () => [],
};

export const FN_EXTRA_PATTERNS: readonly BugPattern[] = [zeroVsIntercept, secondAngleMissing];
