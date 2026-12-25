/** Strukturelle Zielformen: Brüche, Exponenten, Schreibweise, Zahlwert, Isolation. */
import { hasPlusMinus } from '../../math/plusminus';
import { isNum, isOp, isRelation, variables, walk } from '../../math/ast';
import type { ExprNode, SubtermPath } from '../../math/types';
import type { TargetFormChecker, TargetFormId, TargetFormViolation } from '../types';

export const violation = (formId: TargetFormId, message: string, at?: SubtermPath): TargetFormViolation =>
  at ? { formId, message, at } : { formId, message };

export const isNegativeExponent = (e: ExprNode): boolean => (isNum(e) && e.value.num < 0) || isOp(e, 'Negate');
export const isFractionalExponent = (e: ExprNode): boolean =>
  (isNum(e) && e.value.den !== 1) || isOp(e, 'Divide') || (isOp(e, 'Negate') && isFractionalExponent(e.args[0]!));

export const noNegativeExponents: TargetFormChecker = {
  id: 'no-negative-exponents',
  label: 'ohne negative Exponenten',
  check(ast) {
    const out: TargetFormViolation[] = [];
    for (const [n, p] of walk(ast)) {
      if (isOp(n, 'Power') && isNegativeExponent(n.args[1]!)) out.push(violation(this.id, 'Negativer Exponent – schreibe ihn als Bruch.', p));
    }
    return out;
  },
};

export const noNestedFractions: TargetFormChecker = {
  id: 'no-nested-fractions',
  label: 'ohne Doppelbruch',
  check(ast) {
    const out: TargetFormViolation[] = [];
    for (const [n, p] of walk(ast)) {
      if (!isOp(n, 'Divide')) continue;
      n.args.forEach((side, i) => {
        for (const [m] of walk(side)) if (isOp(m, 'Divide')) return void out.push(violation(this.id, 'Bruch im Bruch.', [...p, i]));
      });
    }
    return out;
  },
};

export const singleFraction: TargetFormChecker = {
  id: 'single-fraction',
  label: 'ein einziger Bruch',
  check(ast) {
    const fracs = [...walk(ast)].filter(([n]) => isOp(n, 'Divide'));
    if (fracs.length > 1) return [violation(this.id, `Noch ${fracs.length} Bruchstriche – fasse zu einem Bruch zusammen.`)];
    if (fracs.length === 1) {
      const [, path] = fracs[0]!;
      const insideSum = path.some((_, i) => isOp(getParent(ast, path.slice(0, i)), 'Add'));
      if (insideSum) return [violation(this.id, 'Der Bruch steht noch in einer Summe.', path)];
    }
    return [];
  },
};

function getParent(ast: ExprNode, path: SubtermPath): ExprNode {
  let cur = ast;
  for (const i of path) cur = cur.kind === 'op' ? cur.args[i]! : cur;
  return cur;
}

export const powerNotation: TargetFormChecker = {
  id: 'power-notation',
  label: 'in Potenzschreibweise',
  check(ast) {
    return [...walk(ast)]
      .filter(([n]) => isOp(n, 'Sqrt') || isOp(n, 'Root'))
      .map(([, p]) => violation(this.id, 'Wurzel noch als Potenz mit rationalem Exponenten schreiben.', p));
  },
};

export const rootNotation: TargetFormChecker = {
  id: 'root-notation',
  label: 'in Wurzelschreibweise',
  check(ast) {
    return [...walk(ast)]
      .filter(([n]) => isOp(n, 'Power') && isFractionalExponent(n.args[1]!))
      .map(([, p]) => violation(this.id, 'Rationalen Exponenten als Wurzel schreiben.', p));
  },
};

export const numericValue: TargetFormChecker = {
  id: 'numeric-value',
  label: 'als Zahl',
  check(ast) {
    if (variables(ast).size > 0) return [violation(this.id, 'Das Ergebnis enthält noch Variablen.')];
    // −5/2 wird als Minus vor dem Bruch gelesen
    const value = isOp(ast, 'Negate') ? ast.args[0]! : ast;
    return isNum(value) || (isOp(value, 'Divide') && value.args.every(isNum)) ? [] : [violation(this.id, 'Noch nicht vollständig ausgerechnet.')];
  },
};

/** Eine Relation, in der die Variable allein auf einer Seite steht und rechts nicht mehr vorkommt. */
function isolatedIn(ast: ExprNode, wanted: string | undefined): string | undefined {
  if (isOp(ast, 'Or') || isOp(ast, 'And')) {
    for (const a of ast.args) {
      const m = isolatedIn(a, wanted);
      if (m) return m;
    }
    return undefined;
  }
  if (!isRelation(ast)) return 'Erwartet wird eine Gleichung oder Ungleichung der Form x = … bzw. x < …';
  const [l, r] = ast.args as [ExprNode, ExprNode];
  const lone = l.kind === 'sym' && (wanted === undefined || l.name === wanted) ? l : r.kind === 'sym' && (wanted === undefined || r.name === wanted) ? r : undefined;
  const other = lone === l ? r : l;
  if (!lone) return `Die Variable ${wanted ? `${wanted} ` : ''}steht noch nicht allein auf einer Seite.`;
  return variables(other).has(lone.name) ? `${lone.name} kommt noch auf beiden Seiten vor.` : undefined;
}

export const isolatedVariable: TargetFormChecker = {
  id: 'isolated-variable',
  label: 'nach der Variablen aufgelöst',
  check(ast, spec) {
    const wanted = spec.params?.variable;
    if (hasPlusMinus(ast)) return [violation(this.id, 'Teile ± noch in zwei Lösungen auf: x = … ∨ x = …')];
    const msg = isolatedIn(ast, wanted === undefined ? undefined : String(wanted));
    return msg ? [violation(this.id, msg)] : [];
  },
};
