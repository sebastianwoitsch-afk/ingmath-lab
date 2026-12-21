/**
 * Prüft eine Themenkarte maschinell: Formeln (Identitäten auf ihrem Bereich), vorgerechnete
 * Beispiele (jede Zeile folgt aus der vorigen), falsche Regeln (Instanz falsch, richtige Regel
 * richtig), Mini-Übungen und Zahlenaussagen.
 */
import { parseLatex } from '../cas/adapter/latex-parser';
import { checkEquivalence } from '../cas/equivalence';
import { evalFloat } from '../math/evaluate';
import { variables } from '../math/ast';
import type { DomainSpec, ExprNode } from '../math/types';
import { splitEquation } from './verify';
import type { SheetDomain, TopicSheet } from './sheet';

export interface SheetIssue {
  readonly sheet: string;
  readonly where: string;
  readonly message: string;
}

const domainOf = (nodes: readonly ExprNode[], d: SheetDomain = {}): DomainSpec => ({
  variables: [...new Set(nodes.flatMap((n) => [...variables(n)]))].map((name) => ({ name, set: d[name] ?? 'R', role: 'unknown' as const })),
});

/** Gilt die Zahlengleichung a = b (ohne Variablen) auf 9 Stellen? */
function numericEqual(latex: string): boolean | undefined {
  const s = splitEquation(latex);
  if (!s) return undefined;
  const a = evalFloat(s[0], {});
  const b = evalFloat(s[1], {});
  if (a === undefined || b === undefined) return undefined;
  return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
}

function holds(latex: string, d?: SheetDomain): 'yes' | 'no' | 'unreadable' {
  let s;
  try {
    s = splitEquation(latex);
  } catch {
    return 'unreadable';
  }
  if (!s) return 'unreadable';
  if (variables(s[0]).size + variables(s[1]).size === 0) {
    const n = numericEqual(latex);
    return n === undefined ? 'unreadable' : n ? 'yes' : 'no';
  }
  const rel = checkEquivalence(s[0], s[1], { domain: domainOf(s, d), samples: 30 }).relation;
  return rel === 'equivalent' ? 'yes' : 'no';
}

export function verifySheet(sheet: TopicSheet): SheetIssue[] {
  const issues: SheetIssue[] = [];
  const add = (where: string, message: string) => issues.push({ sheet: sheet.id, where, message });
  for (const sec of sheet.sections) {
    sec.blocks.forEach((b, i) => {
      const where = `${sec.title} / Block ${i + 1}`;
      if (b.kind === 'formula' && b.check === 'identity') {
        const r = holds(b.verifyAs ?? b.latex, b.domain);
        if (r !== 'yes') add(where, `Formel ${r === 'no' ? 'gilt nicht' : 'nicht lesbar'}: ${b.verifyAs ?? b.latex}`);
      }
      if (b.kind === 'steps') {
        const asts: ExprNode[] = [];
        for (const s of b.steps) {
          try {
            asts.push(parseLatex(s.latex));
          } catch {
            add(where, `Zeile nicht lesbar: ${s.latex}`);
            return;
          }
        }
        for (let k = 1; k < asts.length; k++) {
          const rel = b.steps[k]!.rel ?? 'eq';
          if (rel === 'skip') continue;
          const a = asts[k - 1]!;
          const c = asts[k]!;
          const vars = variables(a).size + variables(c).size;
          let ok: boolean;
          if (vars === 0) {
            const x = evalFloat(a, {});
            const y = evalFloat(c, {});
            ok = x !== undefined && y !== undefined && Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x));
          } else {
            const r = checkEquivalence(a, c, { domain: domainOf([a, c], b.domain), samples: 30 }).relation;
            ok = r === 'equivalent' || (rel === 'implies' && (r === 'implied' || r === 'equivalent-restricted'));
          }
          if (!ok) add(where, `${b.title}: Zeile ${k + 1} folgt nicht aus Zeile ${k} (${b.steps[k - 1]!.latex} → ${b.steps[k]!.latex})`);
        }
      }
      if (b.kind === 'wrong') {
        if (holds(b.instance) !== 'no') add(where, `falsche Regel ohne Gegenbeispiel: ${b.instance}`);
        if (holds(b.right, b.domain) !== 'yes') add(where, `richtige Regel gilt nicht: ${b.right}`);
      }
      if (b.kind === 'quiz') {
        for (const q of b.items) if (q.check && holds(q.check) !== 'yes') add(where, `Mini-Übung falsch: ${q.check}`);
      }
    });
  }
  for (const f of sheet.facts ?? []) if (holds(f) !== 'yes') add('Zahlenaussagen', `stimmt nicht: ${f}`);
  return issues;
}
