/** Weitere Fehlermuster zu Funktionen (Nebelwesen, p15); sie entstehen in Auswahl- und Tabellenaufgaben. */
import { mutateEverywhere } from '@core/cas/bugs/helpers';
import type { BugPattern } from '@core/cas/types';
import { isOp, op } from '@core/math/ast';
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

export const compositionOrder: BugPattern = {
  id: fnBug('composition-order'),
  title: 'Verkettung in falscher Reihenfolge',
  category: 'functions',
  misconception: 'f(g(x)) heißt: erst g, dann f. Der ganze Term g(x) kommt an die Stelle von x in f. Meist ist g(f(x)) etwas anderes.',
  wrongLaw: asLatex('f(g(x))=g(f(x))'),
  correctLaw: asLatex('(f\\circ g)(x)=f\\left(g(x)\\right)'),
  applicableTo: ['expression'],
  remediationSkills: [fnSkill('composition')],
  mutate: (ast) =>
    mutateEverywhere(ast, fnBug('composition-order'), (n) => {
      if (!isOp(n, 'Apply') || !isOp(n.args[1]!, 'Apply')) return [];
      const inner = n.args[1];
      return [{ buggy: op('Apply', inner.args[0]!, op('Apply', n.args[0]!, inner.args[1]!)), correct: n }];
    }),
};

export const symmetrySwapped: BugPattern = {
  id: fnBug('symmetry-swapped'),
  title: 'Achsen- und Punktsymmetrie verwechselt',
  category: 'functions',
  misconception: 'Bleibt der Term bei −x gleich, spiegelt sich der Graph an der y-Achse. Dreht sich das Vorzeichen des ganzen Terms um, ist er punktsymmetrisch zum Ursprung.',
  wrongLaw: asLatex('f(-x)=-f(x)\\implies\\text{achsensymmetrisch}'),
  correctLaw: asLatex('f(-x)=-f(x)\\implies\\text{punktsymmetrisch}'),
  applicableTo: ['expression'],
  remediationSkills: [fnSkill('symmetry')],
  mutate: () => [],
};

export const FN_EXTRA_PATTERNS: readonly BugPattern[] = [zeroVsIntercept, secondAngleMissing, compositionOrder, symmetrySwapped];
