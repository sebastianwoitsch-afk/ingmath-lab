/** Algebraische Zielformen: ausmultipliziert, faktorisiert, eine Potenz je Basis, gekürzt. */
import { equals, isNum, isOp, key, walk } from '../../math/ast';
import { gcd } from '../../math/rational';
import type { ExprNode } from '../../math/types';
import type { TargetFormChecker, TargetFormViolation } from '../types';
import { violation } from './structure';

const stripNegate = (n: ExprNode): ExprNode => (isOp(n, 'Negate') ? stripNegate(n.args[0]!) : n);

export const expanded: TargetFormChecker = {
  id: 'expanded',
  label: 'ausmultipliziert',
  check(ast) {
    const out: TargetFormViolation[] = [];
    for (const [n, p] of walk(ast)) {
      if (isOp(n, 'Multiply') && n.args.some((a) => isOp(stripNegate(a), 'Add'))) {
        out.push(violation(this.id, 'Klammer noch ausmultiplizieren.', p));
      }
      if (isOp(n, 'Power') && isOp(n.args[0]!, 'Add') && isNum(n.args[1]!) && n.args[1].value.den === 1 && n.args[1].value.num > 1) {
        out.push(violation(this.id, 'Potenz einer Summe noch ausmultiplizieren.', p));
      }
      if (isOp(n, 'Negate') && isOp(n.args[0]!, 'Add')) out.push(violation(this.id, 'Minusklammer noch auflösen.', p));
    }
    return out;
  },
};

export const factored: TargetFormChecker = {
  id: 'factored',
  label: 'faktorisiert',
  check(ast) {
    const top = stripNegate(ast);
    if (isOp(top, 'Multiply') && top.args.filter((a) => !isNum(a)).length >= 1 && top.args.length >= 2) return [];
    if (isOp(top, 'Power') && !isNum(top.args[0]!)) return [];
    return [violation(this.id, 'Auf oberster Ebene steht noch keine Produktform.')];
  },
};

/** Basis eines Faktors: x → x, x^n → x, (a+b)^n → (a+b) */
const baseOf = (f: ExprNode): ExprNode => (isOp(f, 'Power') ? f.args[0]! : f);

export const singlePower: TargetFormChecker = {
  id: 'single-power',
  label: 'jede Basis nur einmal',
  check(ast) {
    const out: TargetFormViolation[] = [];
    for (const [n, p] of walk(ast)) {
      if (isOp(n, 'Power') && isOp(n.args[0]!, 'Power')) out.push(violation(this.id, 'Potenz einer Potenz zusammenfassen.', p));
      if (isOp(n, 'Multiply')) {
        const seen = new Set<string>();
        for (const f of n.args) {
          if (isNum(f)) continue;
          const k = key(baseOf(f));
          if (seen.has(k)) out.push(violation(this.id, 'Gleiche Basis kommt mehrfach vor.', p));
          seen.add(k);
        }
      }
      if (isOp(n, 'Divide')) {
        const top = factorsOf(n.args[0]!).map((f) => baseOf(f));
        const bottom = factorsOf(n.args[1]!).map((f) => baseOf(f));
        if (top.some((t) => !isNum(t) && bottom.some((b) => equals(t, b)))) {
          out.push(violation(this.id, 'Gleiche Basis in Zähler und Nenner.', p));
        }
      }
    }
    return out;
  },
};

const factorsOf = (n: ExprNode): readonly ExprNode[] => {
  const s = stripNegate(n);
  return isOp(s, 'Multiply') ? s.args : [s];
};

/** Ganzzahliger Inhalt (ggT der Koeffizienten) einer Summe oder eines Produkts. */
function integerContent(n: ExprNode): number {
  const s = stripNegate(n);
  if (isNum(s)) return s.value.den === 1 ? Math.abs(s.value.num) : 1;
  if (isOp(s, 'Multiply')) return s.args.filter(isNum).reduce((g, a) => g * (a.value.den === 1 ? Math.abs(a.value.num) : 1), 1);
  if (isOp(s, 'Add')) return s.args.map(integerContent).reduce((g, c) => gcd(g, c));
  return 1;
}

export const fullyReduced: TargetFormChecker = {
  id: 'fully-reduced',
  label: 'vollständig gekürzt',
  check(ast) {
    const out: TargetFormViolation[] = [];
    for (const [n, p] of walk(ast)) {
      if (!isOp(n, 'Divide')) continue;
      const [top, bottom] = n.args as [ExprNode, ExprNode];
      const g = gcd(integerContent(top), integerContent(bottom));
      if (g > 1) out.push(violation(this.id, `Zähler und Nenner sind noch durch ${g} teilbar.`, p));
      const shared = factorsOf(top).some((t) => !isNum(t) && factorsOf(bottom).some((b) => equals(baseOf(t), baseOf(b))));
      if (shared) out.push(violation(this.id, 'Gemeinsamer Faktor in Zähler und Nenner.', p));
      if (isNum(bottom) && bottom.value.num === 1 && bottom.value.den === 1) out.push(violation(this.id, 'Nenner 1 weglassen.', p));
    }
    return out;
  },
};
