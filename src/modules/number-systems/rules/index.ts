/**
 * Regeln für Zahlensysteme. Der Weg führt immer über den Stellenwert:
 *   Zahl in Basis b  →  Σ Ziffer·b^i  →  ausrechnen  →  Σ Ziffer·z^i  →  Zahl in Basis z.
 * Welche Basis Quelle und Ziel ist, steht in DomainSpec.params (from, to).
 */
import { applyEverywhere } from '@core/cas/rules/helpers';
import type { RewriteRule } from '@core/cas/types';
import { equals, isNum, isOp, numR } from '@core/math/ast';
import * as Q from '@core/math/rational';
import { asLatex, type DomainSpec, type ExprNode, type Rational } from '@core/math/types';
import { inBase, inBaseR, positional, positionalR, powersOfTwo, powersOfTwoR, readPositional, readPositionalR } from '../digits';
import { nsRule, nsSkill } from '../ids';

const meta = (slug: string, name: string, law: string, skills: string[]) => ({ id: nsRule(slug), name, law: asLatex(law), skills: skills.map(nsSkill) });

function numeric(e: ExprNode): Rational | undefined {
  if (isNum(e)) return e.value;
  if (isOp(e, 'Negate')) {
    const v = numeric(e.args[0]!);
    return v && Q.neg(v);
  }
  return undefined;
}

const EXPAND = meta('expand', 'Stellenwerte aufschreiben', '1011_2=1\\cdot 2^3+0\\cdot 2^2+1\\cdot 2^1+1\\cdot 2^0', ['place-value', 'bin-to-dec', 'hex', 'octal']);
const POWER = meta('power', 'Potenzen ausrechnen', '2^4=16', ['place-value']);
const TIMES = meta('multiply', 'Multiplizieren', '1\\cdot 8=8', ['place-value']);
const SUM = meta('add', 'Addieren', '8+2+1=11', ['place-value']);
const DECOMPOSE = meta('decompose', 'In Potenzen der Zielbasis zerlegen', '13=2^3+2^2+2^0', ['dec-to-bin', 'hex', 'octal']);
const FILL = meta('fill', 'Fehlende Stellen mit 0 ergänzen', '2^3+2^2+2^0=1\\cdot 2^3+1\\cdot 2^2+0\\cdot 2^1+1\\cdot 2^0', ['dec-to-bin']);
const COLLECT = meta('collect', 'Ziffern ablesen', '1\\cdot 2^3+1\\cdot 2^2+0\\cdot 2^1+1\\cdot 2^0=1101_2', ['dec-to-bin', 'hex', 'octal']);
const ADD_BASED = meta('add-based', 'Stellenweise addieren mit Übertrag', '11_2+1_2=100_2', ['binary-add']);
const MODEL = meta('model', 'Ansatz einsetzen', 'B=2^8-z', ['twos-complement']);

/** Zwei Zahlen derselben Basis schriftlich addieren. */
export const addBased: RewriteRule = {
  ...ADD_BASED,
  apply: (ast) =>
    applyEverywhere(ast, ADD_BASED.id, (n) => {
      if (!isOp(n, 'Add') || n.args.length < 2 || !n.args.every((a) => isOp(a, 'InBase') && isNum(a.args[0]!) && isNum(a.args[1]!))) return undefined;
      const xs = n.args.map((a) => (a as Extract<ExprNode, { kind: 'op' }>).args.map((q) => (q as Extract<ExprNode, { kind: 'num' }>).value)) as [Rational, Rational][];
      const base = xs[0]![1].num;
      if (base === 10 || xs.some((x) => x[1].num !== base)) return undefined;
      const [first, second, ...rest] = xs;
      const sum = inBaseR(Q.add(first![0], second![0]), base);
      return rest.length ? { ...n, args: [sum, ...n.args.slice(2)] } : sum;
    }),
};

/**
 * Alle Regeln ohne Aufgabenbezug – für Registry, „Welches Gesetz?“ und die Gesetzes-Chips
 * im Schmierblatt (sie erkennen den Schritt für jede Basis).
 */
export const NS_RULES: readonly RewriteRule[] = (() => {
  const byId = (rules: readonly RewriteRule[], id: string) => rules.find((r) => r.id === id)!;
  const variants = [2, 8, 16].map((to) => strategyFor({ variables: [], params: { from: 0, to } }));
  const generic = [2, 8, 16].map((from) => strategyFor({ variables: [], params: { from, to: 10 } }));
  const merge = (m: ReturnType<typeof meta>, sets: readonly (readonly RewriteRule[])[]): RewriteRule => ({ ...m, apply: (ast) => sets.flatMap((rs) => byId(rs, m.id).apply(ast)) });
  return [
    merge(EXPAND, generic),
    merge(POWER, [generic[0]!]),
    merge(TIMES, [generic[0]!]),
    merge(SUM, [generic[0]!]),
    merge(DECOMPOSE, variants),
    merge(FILL, [variants[0]!]),
    merge(COLLECT, variants),
    { ...MODEL, apply: () => [] },
    addBased,
  ];
})();

/** Ausführbare Strategie für eine Aufgabe von Basis `from` nach Basis `to`. */
export function strategyFor(domain: DomainSpec): readonly RewriteRule[] {
  const from = Number(domain.params?.from ?? 10);
  const to = Number(domain.params?.to ?? 10);
  const bindings = domain.bindings ?? {};
  const top = (m: ReturnType<typeof meta>, f: (ast: ExprNode) => ExprNode | undefined): RewriteRule => ({
    ...m,
    apply(ast) {
      const r = f(ast);
      return r ? [{ ruleId: m.id, at: [], before: ast, after: r, result: r }] : [];
    },
  });
  const local = (m: ReturnType<typeof meta>, f: (n: ExprNode) => ExprNode | undefined): RewriteRule => ({ ...m, apply: (ast) => applyEverywhere(ast, m.id, f) });
  /** Alle Stellen in einem Schritt (12 Bit = 12 Potenzen – sonst würde der Weg endlos lang). */
  const all = (m: ReturnType<typeof meta>, f: (n: ExprNode) => ExprNode | undefined): RewriteRule => {
    const go = (n: ExprNode): ExprNode => f(n) ?? (n.kind === 'op' ? { ...n, args: n.args.map(go) } : n);
    return {
      ...m,
      apply(ast) {
        const r = go(ast);
        return equals(r, ast) ? [] : [{ ruleId: m.id, at: [], before: ast, after: r, result: r }];
      },
    };
  };
  return [
    local(MODEL, (n) => (n.kind === 'sym' ? bindings[n.name]?.model : undefined)),
    local(EXPAND, (n) => {
      if (!isOp(n, 'InBase') || !isNum(n.args[1]!) || n.args[1].value.num !== from || from === to) return undefined;
      const v = n.args[0]!;
      return !isNum(v) ? undefined : v.value.den === 1 ? positional(v.value.num, from) : positionalR(v.value, from);
    }),
    all(POWER, (n) => {
      if (!isOp(n, 'Power')) return undefined;
      const [b, e] = n.args as [ExprNode, ExprNode];
      if (!isNum(b) || !isNum(e) || e.value.den !== 1 || (e.value.num < 0 && b.value.den !== 1) || (b.value.num === to && to !== 10)) return undefined;
      const r = e.value.num < 0 ? Q.rat(1, b.value.num ** -e.value.num) : Q.powInt(b.value, e.value.num);
      return r ? numR(r) : undefined;
    }),
    all(TIMES, (n) => {
      if (!isOp(n, 'Multiply')) return undefined;
      const vs = n.args.map(numeric);
      return vs.every((v) => v) ? numR((vs as Rational[]).reduce(Q.mul, Q.ONE)) : undefined;
    }),
    local(SUM, (n) => {
      if (!isOp(n, 'Add')) return undefined;
      const vs = n.args.map(numeric);
      return vs.every((v) => v) ? numR((vs as Rational[]).reduce(Q.add, Q.ZERO)) : undefined;
    }),
    top(DECOMPOSE, (ast) => {
      if (to === 10 || !isNum(ast) || ast.value.num < 0) return undefined;
      if (ast.value.den !== 1) return to === 2 ? powersOfTwoR(ast.value) : positionalR(ast.value, to);
      // Dual: erst die Zweierpotenzen (13 = 8 + 4 + 1), Oktal/Hex: gleich mit Ziffern
      return to === 2 ? powersOfTwo(ast.value.num) : positional(ast.value.num, to);
    }),
    top(FILL, (ast) => {
      if (to !== 2) return undefined;
      const terms = isOp(ast, 'Add') ? ast.args : [ast];
      // mit Nachkommastellen: 2⁻¹ + 2⁻³
      const neg = terms.map((t) => (isOp(t, 'Power') && isNum(t.args[0]!) && t.args[0].value.num === 2 && isNum(t.args[1]!) && t.args[1].value.den === 1 ? t.args[1].value.num : undefined));
      if (neg.every((e) => e !== undefined) && neg.some((e) => e! < 0) && new Set(neg).size === neg.length) return positionalR((neg as number[]).reduce((s, e) => Q.add(s, e < 0 ? Q.rat(1, 2 ** -e) : Q.rat(2 ** e)), Q.ZERO), 2);
      const exps = terms.map((t) => (isOp(t, 'Power') && isNum(t.args[0]!) && t.args[0].value.num === 2 && isNum(t.args[1]!) && t.args[1].value.den === 1 && t.args[1].value.num >= 0 ? t.args[1].value.num : undefined));
      if (exps.some((e) => e === undefined) || new Set(exps).size !== exps.length) return undefined;
      return positional((exps as number[]).reduce((s, e) => s + 2 ** e, 0), 2);
    }),
    top(COLLECT, (ast) => {
      if (to === 10) return undefined;
      const r = readPositional(ast);
      if (r) return r.base === to ? inBase(r.value, to) : undefined;
      const q = readPositionalR(ast);
      return q && q.base === to ? inBaseR(q.value, to) : undefined;
    }),
  ];
}
