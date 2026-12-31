/** Bau, Traversierung und Pfad-Operationen auf dem AST. */
import { rat } from './rational';
import type { ExprNode, Operator, Rational, SubtermPath, VarName } from './types';

export type NumNode = Extract<ExprNode, { kind: 'num' }>;
export type SymNode = Extract<ExprNode, { kind: 'sym' }>;
export type OpNode = Extract<ExprNode, { kind: 'op' }>;

export const numR = (value: Rational): NumNode => ({ kind: 'num', value });
export const num = (n: number, d = 1): NumNode => numR(rat(n, d));
export const sym = (name: VarName): SymNode => ({ kind: 'sym', name });
export const op = (o: Operator, ...args: ExprNode[]): OpNode => ({ kind: 'op', op: o, args });

export const add = (...args: ExprNode[]): OpNode => op('Add', ...args);
export const mul = (...args: ExprNode[]): OpNode => op('Multiply', ...args);
export const div = (a: ExprNode, b: ExprNode): OpNode => op('Divide', a, b);
export const pow = (a: ExprNode, b: ExprNode): OpNode => op('Power', a, b);
export const neg = (a: ExprNode): OpNode => op('Negate', a);
export const sqrt = (a: ExprNode): OpNode => op('Sqrt', a);
export const root = (a: ExprNode, n: ExprNode): OpNode => op('Root', a, n);
export const equal = (a: ExprNode, b: ExprNode): OpNode => op('Equal', a, b);
export const sub = (a: ExprNode, b: ExprNode): OpNode => add(a, neg(b));

export const isNum = (n: ExprNode): n is NumNode => n.kind === 'num';
export const isSym = (n: ExprNode): n is SymNode => n.kind === 'sym';
export function isOp(n: ExprNode): n is OpNode;
export function isOp<O extends Operator>(n: ExprNode, o: O): n is OpNode & { readonly op: O };
export function isOp(n: ExprNode, o?: Operator): boolean {
  return n.kind === 'op' && (o === undefined || n.op === o);
}

export const RELATIONS: ReadonlySet<Operator> = new Set(['Equal', 'NotEqual', 'Less', 'LessEqual', 'Greater', 'GreaterEqual']);
export const LOGIC: ReadonlySet<Operator> = new Set(['Or', 'And']);
export const isRelation = (n: ExprNode): n is OpNode => n.kind === 'op' && RELATIONS.has(n.op);
/** Aussage = Relation oder Verknüpfung von Relationen (Gleichung, Ungleichung, „oder“, Doppelungleichung). */
export const isStatement = (n: ExprNode): n is OpNode => n.kind === 'op' && (RELATIONS.has(n.op) || LOGIC.has(n.op));
export const or = (...args: ExprNode[]): ExprNode => (args.length === 1 ? args[0]! : op('Or', ...args));
export const and = (...args: ExprNode[]): ExprNode => (args.length === 1 ? args[0]! : op('And', ...args));

/** Strukturelle Gleichheit (Reihenfolge zählt). */
export function equals(a: ExprNode, b: ExprNode): boolean {
  if (a.kind !== b.kind) return false;
  switch (a.kind) {
    case 'num':
      return a.value.num === (b as NumNode).value.num && a.value.den === (b as NumNode).value.den;
    case 'sym':
    case 'const':
      return a.name === (b as SymNode).name;
    case 'op': {
      const o = b as OpNode;
      return a.op === o.op && a.args.length === o.args.length && a.args.every((x, i) => equals(x, o.args[i]!));
    }
  }
}

export function getAt(n: ExprNode, path: SubtermPath): ExprNode | undefined {
  let cur: ExprNode | undefined = n;
  for (const i of path) cur = cur?.kind === 'op' ? cur.args[i] : undefined;
  return cur;
}

export function replaceAt(n: ExprNode, path: SubtermPath, repl: ExprNode): ExprNode {
  if (path.length === 0) return repl;
  if (n.kind !== 'op') throw new Error('Pfad zeigt in ein Blatt');
  const [i, ...rest] = path as [number, ...number[]];
  return { ...n, args: n.args.map((a, j) => (j === i ? replaceAt(a, rest, repl) : a)) };
}

/** Pre-Order-Traversierung mit Pfad. */
export function* walk(n: ExprNode, path: SubtermPath = []): Generator<readonly [ExprNode, SubtermPath]> {
  yield [n, path];
  if (n.kind === 'op') {
    for (let i = 0; i < n.args.length; i++) yield* walk(n.args[i]!, [...path, i]);
  }
}

const isApply = (n: ExprNode): boolean => n.kind === 'op' && (n.op === 'Apply' || n.op === 'ApplyInverse');

const binds = (n: OpNode): boolean => n.op === 'DefInt' || n.op === 'EvalAt';
const isTransform = (n: OpNode): boolean => n.op === 'Laplace' || n.op === 'InvLaplace';
const boundName = (n: OpNode): string => (n.args[1]?.kind === 'sym' ? n.args[1].name : '');

export function variables(n: ExprNode): Set<VarName> {
  const out = new Set<VarName>();
  const visit = (x: ExprNode) => {
    if (x.kind === 'sym') out.add(x.name);
    else if (x.kind === 'op' && binds(x)) {
      // Die Integrationsvariable ist gebunden: ∫₀³ x² dx hängt nicht von x ab
      const v = boundName(x);
      variables(x.args[0]!).forEach((name) => name !== v && out.add(name));
      x.args.slice(2).forEach(visit);
    } else if (x.kind === 'op' && isTransform(x)) {
      // ℒ{…t…} ist eine Funktion von s, ℒ⁻¹{…s…} eine von t
      const [from, to] = x.op === 'Laplace' ? ['t', 's'] : ['s', 't'];
      variables(x.args[0]!).forEach((name) => name !== from && out.add(name));
      out.add(to);
    } else if (x.kind === 'op') (isApply(x) ? x.args.slice(1) : x.args).forEach(visit);
  };
  visit(n);
  return out;
}

export function substitute(n: ExprNode, env: Readonly<Record<VarName, ExprNode>>): ExprNode {
  if (n.kind === 'sym') return env[n.name] ?? n;
  if (n.kind !== 'op') return n;
  if (isTransform(n)) return n;
  if (binds(n)) {
    const v = boundName(n);
    const inner = Object.fromEntries(Object.entries(env).filter(([name]) => name !== v));
    return { ...n, args: n.args.map((a, i) => (i === 0 ? substitute(a, inner) : i === 1 ? a : substitute(a, env))) };
  }
  // Funktionsname in f(a) bleibt stehen
  return { ...n, args: n.args.map((a, i) => (i === 0 && isApply(n) ? a : substitute(a, env))) };
}

export const size = (n: ExprNode): number => (n.kind === 'op' ? 1 + n.args.reduce((s, a) => s + size(a), 0) : 1);

/** Stabiler Textschlüssel (für Sortierung und Deduplikation). */
export function key(n: ExprNode): string {
  switch (n.kind) {
    case 'num':
      return `#${n.value.num}/${n.value.den}`;
    case 'sym':
      return `$${n.name}`;
    case 'const':
      return `!${n.name}`;
    case 'op':
      return `${n.op}(${n.args.map(key).join(',')})`;
  }
}
