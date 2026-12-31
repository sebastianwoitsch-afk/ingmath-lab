/**
 * Prüft eine Themenkarte maschinell: Formeln (Identitäten auf ihrem Bereich), vorgerechnete
 * Beispiele (jede Zeile folgt aus der vorigen), falsche Regeln (Instanz falsch, richtige Regel
 * richtig), Mini-Übungen und Zahlenaussagen.
 */
import { parseLatex } from '../cas/adapter/latex-parser';
import { checkEquivalence } from '../cas/equivalence';
import { evalFloat } from '../math/evaluate';
import { add as add2, div, isOp, neg, num, substitute, sym, variables } from '../math/ast';
import { compareOde } from '../math/ode';
import type { DomainSpec, ExprNode } from '../math/types';
import { verifyPicture } from './picture/verify';
import { splitEquation } from './verify';
import type { SheetDomain, SheetNumber, SheetStep, TopicSheet } from './sheet';

export interface SheetIssue {
  readonly sheet: string;
  readonly where: string;
  readonly message: string;
}

/** Steht irgendwo ein ∫ ohne Grenzen, gilt die Zeile nur bis auf + C: seine Variable. */
const antiVar = (n: ExprNode): string | undefined => {
  if (n.kind !== 'op') return undefined;
  const v = n.op === 'Integral' ? n.args[1]! : undefined;
  return v?.kind === 'sym' ? v.name : n.args.map(antiVar).find(Boolean);
};
/** Themenkarten zu komplexen Zahlen: i ist dort die imaginäre Einheit, auch wenn sie in der Zeile noch nicht steht (√−9). */
let complex = false;
const domainOf = (nodes: readonly ExprNode[], d: SheetDomain = {}): DomainSpec => ({
  ...(complex ? { complex: ((v) => (v ? { unknown: v } : {}))(nodes.flatMap((n) => [...variables(n)]).find((v) => v !== 'i')) } : {}),
  ...((v) => (v ? { upTo: v } : {}))(nodes.map(antiVar).find(Boolean)),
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
  if (!complex && variables(s[0]).size + variables(s[1]).size === 0) {
    const n = numericEqual(latex);
    return n === undefined ? 'unreadable' : n ? 'yes' : 'no';
  }
  const rel = checkEquivalence(s[0], s[1], { domain: domainOf(s, d), samples: 30 }).relation;
  return rel === 'equivalent' || rel === 'equivalent-restricted' ? 'yes' : 'no'; // Kürzen: gleich auf der Definitionsmenge
}

/** Stimmt der angegebene Wert auf alle angegebenen Stellen (richtig gerundet)? */
function roundsTo(x: number | undefined, value: string): boolean {
  const digits = value.split('.')[1]?.length ?? 0;
  return x !== undefined && Math.abs(x - Number(value)) <= 0.5 * 10 ** -digits + 1e-9;
}

function checkNumber([expr, value]: SheetNumber, add: (m: string) => void): void {
  let x: number | undefined;
  try {
    x = evalFloat(parseLatex(expr), {});
  } catch {
    return add(`Zahl nicht lesbar: ${expr}`);
  }
  if (!roundsTo(x, value)) add(`${expr} ist ${x}, angegeben ist ${value}`);
}

/** y', T', v' …: Die Zeilen sind ein Lösungsweg einer Differenzialgleichung. */
const primeOf = (n: ExprNode): string | undefined => (n.kind !== 'op' ? undefined : n.op === 'Derive' && n.args[0]?.kind === 'sym' ? n.args[0].name : n.args.map(primeOf).find(Boolean));
const isPrimeLine = (n: ExprNode): boolean => !!primeOf(n);
function checkOdeSteps(title: string, steps: readonly SheetStep[], raw: readonly ExprNode[], add: (m: string) => void): void {
  const name = raw.map(primeOf).find(Boolean)!;
  const time = !raw.some((n) => variables(n).has('x'));
  const asts: ExprNode[] = raw.map((n) => substitute(n, { ...(name === 'y' ? {} : { [name]: sym('y') }), ...(time ? { t: sym('x') } : {}) }));
  const start = asts.find((n) => primeOf(n) && isOp(n, 'Equal'))! as unknown as { args: readonly [ExprNode, ExprNode] };
  const at = steps.map((s) => /^[a-zA-Z]\(([^()]+)\)=(.+)$/.exec(s.latex)).find(Boolean);
  // k·y' + r = 0 nach y' auflösen
  const F = (p: number): ExprNode => { const put = (n: ExprNode): ExprNode => (n.kind !== 'op' ? n : n.op === 'Derive' && n.args[0]!.kind === 'sym' ? num(p) : { ...n, args: n.args.map(put) }); return put(add2(start.args[0]!, neg(start.args[1]!))); };
  const ode = { rhs: div(neg(F(0)), add2(F(1), neg(F(0)))), ...(at ? { at: { x: parseLatex(at[1]!), y: parseLatex(at[2]!) } } : {}) };
  let prev: ExprNode | undefined;
  steps.forEach((s, k) => {
    if (s.rel === 'skip') return;
    if (prev) { const r = compareOde(prev, asts[k]!, ode).relation; if (r !== 'equivalent') add(`${title}: Zeile ${k + 1} folgt nicht (${r}): ${s.latex}`); }
    prev = asts[k];
  });
}

function checkSteps(title: string, steps: readonly SheetStep[], d: SheetDomain | undefined, add: (m: string) => void): void {
  const asts: ExprNode[] = [];
  for (const s of steps) {
    try {
      asts.push(parseLatex(s.latex));
    } catch {
      return add(`${title}: Zeile nicht lesbar: ${s.latex}`);
    }
  }
  if (asts.some(isPrimeLine)) return checkOdeSteps(title, steps, asts, add);
  steps.forEach((s, k) => {
    const node = asts[k]!;
    if (s.approx) {
      const x = evalFloat(isOp(node, 'Equal') ? node.args[1]! : node, {});
      if (!roundsTo(x, s.approx)) add(`${title}: ${s.latex} ist ${x}, angegeben ist ${s.approx}`);
    }
    const rel = s.rel ?? 'eq';
    if (k === 0 || rel === 'skip') return;
    const prev = asts[k - 1]!;
    let ok: boolean;
    if (!complex && variables(prev).size + variables(node).size === 0) {
      const x = evalFloat(prev, {});
      const y = evalFloat(node, {});
      ok = x !== undefined && y !== undefined && Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x));
    } else {
      const r = checkEquivalence(prev, node, { domain: domainOf([prev, node], d), samples: 30 }).relation;
      // Kürzen eines Bruchterms gilt auf der Definitionsmenge – bei Termen erlaubt, bei Aussagen nur als Folgerung
      const isStatement = node.kind === 'op' && /^(Equal|Less|Greater|LessEqual|GreaterEqual|NotEqual|And|Or)$/.test(node.op);
      ok = r === 'equivalent' || (r === 'equivalent-restricted' && (!isStatement || rel === 'implies')) || (rel === 'implies' && r === 'implied');
    }
    if (!ok) add(`${title}: Zeile ${k + 1} folgt nicht aus Zeile ${k} (${steps[k - 1]!.latex} → ${s.latex})`);
  });
}

export function verifySheet(sheet: TopicSheet): SheetIssue[] {
  const issues: SheetIssue[] = [];
  complex = sheet.moduleId === 'cx';
  const add = (where: string, message: string) => issues.push({ sheet: sheet.id, where, message });
  for (const sec of sheet.sections) {
    sec.blocks.forEach((b, i) => {
      const where = `${sec.title} / Block ${i + 1}`;
      if (b.kind === 'formula' && b.check === 'identity') {
        const r = holds(b.verifyAs ?? b.latex, b.domain);
        if (r !== 'yes') add(where, `Formel ${r === 'no' ? 'gilt nicht' : 'nicht lesbar'}: ${b.verifyAs ?? b.latex}`);
      }
      if (b.kind === 'steps') checkSteps(b.title, b.steps, b.domain, (m) => add(where, m));
      if (b.kind === 'faded') {
        checkSteps(b.title, b.steps, b.domain, (m) => add(where, m));
        if (b.hide < 1 || b.hide >= b.steps.length) add(where, `${b.title}: mindestens eine Zeile muss sichtbar und eine verdeckt sein`);
      }
      if (b.kind === 'life') {
        for (const c of b.calc) checkSteps(b.title, c.steps, b.domain, (m) => add(where, m));
        for (const n of b.numbers ?? []) checkNumber(n, (m) => add(where, `${b.title}: ${m}`));
      }
      if (b.kind === 'picture') for (const m of verifyPicture(b.picture)) add(where, m);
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
  for (const n of sheet.numbers ?? []) checkNumber(n, (m) => add('Gerundete Zahlen', m));
  return issues;
}
