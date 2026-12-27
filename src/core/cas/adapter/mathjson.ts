/**
 * Konvertierung MathJSON (nicht-kanonisch, wie von CortexJS geparst) ⇄ eigener AST.
 * Rein funktional, ohne Engine-Abhängigkeit → vollständig unit-testbar.
 */
import { add, isOp, isStatement, neg, num, numR, op, pow, sym } from '../../math/ast';
import { fromDecimalString, rat } from '../../math/rational';
import type { ExprNode, LineKind, Operator } from '../../math/types';

export class MathJsonConversionError extends Error {}

type Json = unknown;

const DIRECT: Readonly<Record<string, Operator>> = {
  Add: 'Add',
  Multiply: 'Multiply',
  InvisibleOperator: 'Multiply',
  Divide: 'Divide',
  // „a : b“ (Schulschreibweise für geteilt)
  Colon: 'Divide',
  Ratio: 'Divide',
  Power: 'Power',
  Negate: 'Negate',
  Sqrt: 'Sqrt',
  Root: 'Root',
  Abs: 'Abs',
  Exp: 'Exp',
  Ln: 'Ln',
  Log: 'Log',
  Sin: 'Sin',
  Cos: 'Cos',
  Tan: 'Tan',
  Sinh: 'Sinh',
  Cosh: 'Cosh',
  Tanh: 'Tanh',
  Arcsin: 'Arcsin',
  Arccos: 'Arccos',
  Arctan: 'Arctan',
  Equal: 'Equal',
  Less: 'Less',
  LessEqual: 'LessEqual',
  Greater: 'Greater',
  GreaterEqual: 'GreaterEqual',
  NotEqual: 'NotEqual',
  Or: 'Or',
  And: 'And',
};

function fromNumber(x: number): ExprNode {
  if (Number.isInteger(x)) return num(x);
  const r = fromDecimalString(String(x));
  if (!r) throw new MathJsonConversionError(`Zahl nicht darstellbar: ${x}`);
  return numR(r);
}

function fromSymbol(s: string): ExprNode {
  if (s === 'Pi') return { kind: 'const', name: 'Pi' };
  if (s === 'ExponentialE' || s === 'e') return { kind: 'const', name: 'ExponentialE' };
  if (s.startsWith("'")) throw new MathJsonConversionError(`Unerwarteter Text: ${s}`);
  if (s === 'Nothing' || s === 'Undefined' || s === 'NaN') throw new MathJsonConversionError('Unvollständige Eingabe');
  return sym(s);
}

export function fromMathJson(j: Json): ExprNode {
  if (typeof j === 'number') return fromNumber(j);
  if (typeof j === 'string') return fromSymbol(j);
  if (j !== null && typeof j === 'object' && !Array.isArray(j)) {
    const o = j as Record<string, unknown>;
    if (typeof o.num === 'string') {
      const r = fromDecimalString(o.num);
      if (!r) throw new MathJsonConversionError(`Zahl nicht darstellbar: ${o.num}`);
      return numR(r);
    }
    if (typeof o.sym === 'string') return fromSymbol(o.sym);
    if (o.fn !== undefined) return fromMathJson(o.fn);
    throw new MathJsonConversionError('Unbekanntes MathJSON-Objekt');
  }
  if (!Array.isArray(j) || j.length === 0 || typeof j[0] !== 'string') {
    throw new MathJsonConversionError('Ungültiger Ausdruck');
  }
  const [head, ...rest] = j as [string, ...Json[]];
  if (head === 'Error') throw new MathJsonConversionError('Eingabe unvollständig oder fehlerhaft');
  if (head === 'Delimiter' || head === 'Sequence') {
    const inner = rest.filter((x) => !(typeof x === 'string' && x.startsWith("'")));
    if (inner.length !== 1) throw new MathJsonConversionError('Klammer mit mehreren Ausdrücken');
    return fromMathJson(inner[0]);
  }
  const args = rest.map(fromMathJson);
  // CortexJS liefert Doppelungleichungen n-stellig: ["Less", a, x, b]
  const relHead = head as Operator;
  if (['Less', 'LessEqual', 'Greater', 'GreaterEqual', 'Equal'].includes(head) && args.length > 2) {
    return op('And', ...args.slice(1).map((r, i) => op(relHead, args[i]!, r)));
  }
  switch (head) {
    case 'Subtract': {
      const [first, ...others] = args;
      if (!first) throw new MathJsonConversionError('Leere Subtraktion');
      return others.length === 0 ? neg(first) : add(first, ...others.map((x) => neg(x)));
    }
    case 'Square':
      return pow(args[0]!, num(2));
    case 'Rational': {
      const [a, b] = args;
      if (a?.kind === 'num' && b?.kind === 'num' && a.value.den === 1 && b.value.den === 1) {
        return numR(rat(a.value.num, b.value.num));
      }
      return op('Divide', a!, b!);
    }
    case 'Derivative':
    case 'Prime': {
      const times = args[1]?.kind === 'num' ? args[1].value.num : 1;
      return Array.from({ length: times }).reduce<ExprNode>((e) => op('Derive', e), args[0]!);
    }
    case 'Half':
      return op('Divide', args[0]!, num(2));
    case 'PlusMinus':
    case 'MinusPlus': {
      const o = head as 'PlusMinus' | 'MinusPlus';
      return args.length === 1 ? op(o, args[0]!) : add(args[0]!, op(o, args[1]!));
    }
  }
  const only = args.length === 1 ? args[0] : undefined;
  if (head === 'Negate' && only?.kind === 'num') {
    const v = only.value;
    return numR(rat(-v.num, v.den)); // „-2“ ist eine Zahl, kein Operator
  }
  const o = DIRECT[head];
  if (!o) throw new MathJsonConversionError(`Funktion „${head}“ wird noch nicht unterstützt`);
  if ((o === 'Add' || o === 'Multiply') && args.length === 1) return args[0]!;
  return op(o, ...args);
}

export function toMathJson(n: ExprNode): Json {
  switch (n.kind) {
    case 'num':
      return n.value.den === 1 ? n.value.num : ['Rational', n.value.num, n.value.den];
    case 'sym':
      return n.name;
    case 'const':
      return n.name;
    case 'op':
      return [n.op, ...n.args.map(toMathJson)];
  }
}

export function lineKindOf(n: ExprNode): LineKind {
  if (!isStatement(n)) return 'expression';
  const eqOnly = (e: ExprNode): boolean => isOp(e, 'Equal') || (isOp(e, 'Or') && e.args.every(eqOnly));
  return eqOnly(n) ? 'equation' : 'inequality';
}

