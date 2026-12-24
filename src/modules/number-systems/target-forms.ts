/** Zielform: Ergebnis als Zahl in einer bestimmten Basis. */
import type { TargetFormChecker } from '@core/cas/types';
import { isNum, isOp } from '@core/math/ast';
import { gcd } from '@core/math/rational';
import type { ExprNode } from '@core/math/types';
import { BASE_NAME } from './digits';

/** 5/8 zählt als fertige Zahl, 10/2 oder 6/8 noch nicht. */
const fractionReduced = (n: Extract<ExprNode, { kind: 'op' }>): boolean => {
  const [a, b] = n.args.map((x) => (isNum(x) ? x.value.num : 0)) as [number, number];
  return Math.abs(b) > 1 && gcd(a, b) === 1;
};

export const inBaseForm: TargetFormChecker = {
  id: 'ns/in-base',
  label: 'in der Zielbasis',
  check(ast, spec) {
    const base = Number(spec.params?.base ?? 10);
    const ok =
      base === 10
        ? isNum(ast) || (isOp(ast, 'Divide') && ast.args.every((a) => isNum(a) && a.value.den === 1) && fractionReduced(ast)) || (isOp(ast, 'InBase') && isNum(ast.args[1]!) && ast.args[1].value.num === 10)
        : isOp(ast, 'InBase') && isNum(ast.args[1]!) && ast.args[1].value.num === base;
    const example = base === 2 ? '1011_2' : base === 8 ? '17_8' : base === 16 ? '2F_{16}' : '47';
    return ok ? [] : [{ formId: 'ns/in-base', message: `Gib das Ergebnis im ${BASE_NAME[base] ?? `System zur Basis ${base}`} an, z. B. \\(${example}\\).` }];
  },
};

export const NS_TARGET_FORMS: readonly TargetFormChecker[] = [inBaseForm];
