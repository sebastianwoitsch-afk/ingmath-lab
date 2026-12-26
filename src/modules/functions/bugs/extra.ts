/** Weitere Fehlermuster zu Funktionen (Nebelwesen, p15); sie entstehen in Auswahl- und Tabellenaufgaben. */
import { mutateEverywhere } from '@core/cas/bugs/helpers';
import type { BugPattern } from '@core/cas/types';
import { add, equals, isNum, isOp, mul, op, variables } from '@core/math/ast';
import { asLatex, type ExprNode } from '@core/math/types';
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
      // f(x + 3) als f(x) + 3: Der Summand rutscht aus der Klammer
      if (isOp(n, 'Apply') && isOp(n.args[1]!, 'Add') && variables(n.args[1]).size) {
        const ts = n.args[1].args;
        const x = ts.find((t) => variables(t).size)!;
        return [{ buggy: add(op('Apply', n.args[0]!, x), ...ts.filter((t) => t !== x)), correct: n }];
      }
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

/** Winkelfunktion mit einer Zahl vor dem Winkel: sin(2x). */
const multiple = (n: ExprNode): { f: 'Sin' | 'Cos' | 'Tan'; k: ExprNode; u: ExprNode } | undefined => {
  if (!(isOp(n, 'Sin') || isOp(n, 'Cos') || isOp(n, 'Tan')) || !isOp(n.args[0]!, 'Multiply')) return undefined;
  const fs = n.args[0].args;
  const k = fs.find((a) => isNum(a) && Math.abs(a.value.num) !== a.value.den);
  const rest = fs.filter((a) => a !== k);
  return k && rest.length && variables(n).size ? { f: n.op as 'Sin', k, u: rest.length === 1 ? rest[0]! : mul(...rest) } : undefined;
};

export const angleFactorOut: BugPattern = {
  id: fnBug('angle-factor-out'),
  title: 'Zahl vor dem Winkel nach vorn gezogen',
  category: 'functions',
  misconception: 'Die 2 in sin(2x) verdoppelt den Winkel, nicht die Höhe. Fahr in Gedanken Riesenrad: Doppelt so weit gedreht heißt nicht doppelt so hoch. Bei 90° bist du ganz oben, bei 180° schon wieder auf halber Höhe. Es gilt sin(2x) = 2 · sin x · cos x.',
  wrongLaw: asLatex('\\sin(2x)=2\\sin x'),
  correctLaw: asLatex('\\sin(2x)=2\\sin x\\cos x'),
  applicableTo: ['expression', 'equation'],
  remediationSkills: [fnSkill('addition')],
  mutate: (ast) => mutateEverywhere(ast, fnBug('angle-factor-out'), (n) => {
    const a = multiple(n);
    return a ? [{ buggy: mul(a.k, op(a.f, a.u)), correct: n }] : [];
  }),
};

export const angleCancelled: BugPattern = {
  id: fnBug('angle-cancelled'),
  title: 'Mit einer Zahl im Sinus gekürzt',
  category: 'functions',
  misconception: 'Kürzen kannst du nur Faktoren des ganzen Zählers. Die 2 steckt aber im Sinus wie ein Brief im Umschlag: Von außen kommst du nicht heran. Setz x = 90° ein: sin(180°) : 2 = 0, aber sin 90° = 1. Schreib erst sin(2x) = 2 · sin x · cos x, dann darfst du die 2 kürzen.',
  wrongLaw: asLatex('\\frac{\\sin(2x)}{2}=\\sin x'),
  correctLaw: asLatex('\\frac{\\sin(2x)}{2}=\\sin x\\cos x'),
  applicableTo: ['expression', 'equation'],
  remediationSkills: [fnSkill('addition')],
  mutate: (ast) => mutateEverywhere(ast, fnBug('angle-cancelled'), (n) => {
    const a = isOp(n, 'Divide') ? multiple(n.args[0]!) : undefined;
    return a && isOp(n, 'Divide') && equals(a.k, n.args[1]!) ? [{ buggy: op(a.f, a.u), correct: n }] : [];
  }),
};

const choice = (slug: string, title: string, skill: string, wrong: string, right: string, misconception: string): BugPattern => ({
  id: fnBug(slug), title, category: 'functions', misconception, wrongLaw: asLatex(wrong), correctLaw: asLatex(right), applicableTo: ['expression'], remediationSkills: [fnSkill(skill)], mutate: () => [],
});

export const mirrorAxis = choice('mirror-axis', 'Spiegelachse verwechselt', 'transformations', '-f(x)\\text{: Spiegelung an der }y\\text{-Achse}', '-f(x)\\text{: Spiegelung an der }x\\text{-Achse}',
  'Frag dich, was das Minus umdreht. Bei −f(x) dreht es die Höhe um: Aus 3 Meter über dem Wasser werden 3 Meter darunter, wie beim Spiegelbild eines Bergs im See. Das ist die Spiegelung an der x-Achse. Bei f(−x) dreht es links und rechts um, wie im Badezimmerspiegel. Das ist die y-Achse.');
export const slopeFirstNumber = choice('slope-first-number', 'Die erste Zahl für die Steigung gehalten', 'linear', 'f(x)=3+2x\\text{: Steigung }3', 'f(x)=3+2x\\text{: Steigung }2',
  'Die Steigung ist die Zahl vor dem x, egal wo sie steht. Bei einer Taxifahrt mit 3 € Grundpreis und 2 € je Kilometer wächst der Preis mit jedem Kilometer um 2 €. Die 3 € zahlst du nur einmal. Ob jemand 3 + 2x oder 2x + 3 schreibt, ändert daran nichts.');

export const FN_EXTRA_PATTERNS: readonly BugPattern[] = [angleFactorOut, angleCancelled, mirrorAxis, slopeFirstNumber, zeroVsIntercept, secondAngleMissing, compositionOrder, symmetrySwapped];
