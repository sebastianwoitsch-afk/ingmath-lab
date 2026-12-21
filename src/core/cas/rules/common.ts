/** Modulübergreifende Regel-Bausteine. */
import { isNum, isOp, numR } from '../../math/ast';
import { evalExact } from '../../math/evaluate';
import { toLatex } from '../../math/latex';
import type { ExprNode, Latex } from '../../math/types';
import type { RewriteRule } from '../types';
import type { RuleId, SkillId } from '../../ids';

export interface EvaluateAllOptions {
  /** Brüche aus zwei Zahlen ausrechnen (18/12 → 3/2)? In der Bruchrechnung nein – dort ist Kürzen ein eigener Schritt. */
  readonly foldDivide: boolean;
}

function reduceInnermost(n: ExprNode, opts: EvaluateAllOptions): { node: ExprNode; changed: boolean } {
  if (n.kind !== 'op') return { node: n, changed: false };
  const foldable =
    n.args.every(isNum) &&
    (opts.foldDivide || n.op !== 'Divide') &&
    !(isOp(n, 'Power') && isNum(n.args[1]!) && n.args[1].value.den !== 1);
  if (foldable) {
    const v = evalExact(n, {});
    if (typeof v !== 'string') return { node: numR(v), changed: true };
  }
  let changed = false;
  const args = n.args.map((a) => {
    const r = reduceInnermost(a, opts);
    changed ||= r.changed;
    return r.node;
  });
  return { node: changed ? { ...n, args } : n, changed };
}

/** „Zahlen ausrechnen“ in EINEM Schritt: alle innersten rein numerischen Teilterme gleichzeitig. */
export function makeEvaluateAll(id: RuleId, law: Latex, skills: readonly SkillId[], opts: EvaluateAllOptions): RewriteRule {
  return {
    id,
    name: 'Zahlen ausrechnen',
    law,
    skills,
    apply(ast) {
      let r = reduceInnermost(ast, opts);
      // Schritte ohne sichtbaren Unterschied (−(1) → −1) überspringen, damit keine Zeile doppelt erscheint
      while (r.changed && toLatex(r.node) === toLatex(ast)) {
        const next = reduceInnermost(r.node, opts);
        if (!next.changed) return [];
        r = next;
      }
      return r.changed ? [{ ruleId: id, at: [], before: ast, after: r.node, result: r.node }] : [];
    },
  };
}

/**
 * Probe: streicht Kandidaten, die die Ausgangsaussage nicht erfüllen. Die Regel
 * selbst wendet nichts an (sie kennt die Ausgangsaussage nicht) – der Aufgaben-
 * bauer hängt den Schritt an, wenn eine Folgerungsumformung Scheinlösungen erzeugt hat.
 */
export const PROBE_RULE_ID = 'core/probe' as RuleId;
export const probeRule: RewriteRule = {
  id: PROBE_RULE_ID,
  name: 'Probe: Scheinlösungen streichen',
  law: 'a=b\\implies a^2=b^2' as Latex,
  skills: [],
  apply: () => [],
};
