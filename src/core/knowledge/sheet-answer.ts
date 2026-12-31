/**
 * Mini-Übungen der Themenkarten: erwartete Eingabe lesen und eine Antwort prüfen.
 * Kurzschreibweise von `ask`:
 *   '7x(x+3) @product'      ein Wert oder Term, dahinter die verlangte Form
 *   'x: 7 ; -7'             mehrere Lösungen derselben Größe, Reihenfolge egal
 *   'x: 7 ; y: 3'           mehrere Größen nacheinander
 *   '? richtig / falsch …'  Auswahl, die erste Möglichkeit ist richtig
 * Formen: @sum (ausmultipliziert), @product (vollständig faktorisiert), @fraction (ein Bruch), @lowest (gekürzt),
 * @rational (Nenner ohne Wurzel), @pow (Potenz als Ergebnis erlaubt), @2 / @8 / @16 (Zahl in dieser Basis),
 * @% und @° (Einheit). '~0.5' erlaubt eine Abweichung.
 */
import { parseLatex } from '../cas/adapter/latex-parser';
import { normalizeDecimalComma } from '../cas/value-line';
import { checkEquivalence } from '../cas/equivalence';
import { isOp, isStatement, variables } from '../math/ast';
import { compareComplex } from '../math/complex';
import { evalFloat } from '../math/evaluate';
import type { DomainSpec, ExprNode } from '../math/types';

export type AnswerForm = 'sum' | 'product' | 'fraction' | 'lowest' | 'rational' | 'pow';

export interface QuizPart {
  /** Größe vor dem Gleichheitszeichen (LaTeX). */
  readonly label?: string;
  readonly want: string;
}
export type QuizAsk =
  | { readonly kind: 'pick'; readonly options: readonly string[] }
  | { readonly kind: 'value'; readonly parts: readonly QuizPart[]; readonly anyOrder: boolean; readonly form?: AnswerForm; readonly base?: number; readonly unit?: '%' | '°'; readonly tol?: number };

export function parseAsk(src: string): QuizAsk {
  if (src.startsWith('? ')) return { kind: 'pick', options: src.slice(2).split(' / ') };
  const [body, ...marks] = src.split(/ (?=[@~])/);
  let label: string | undefined;
  let labels = 0;
  const parts = body!.split(' ; ').map((t): QuizPart => {
    const k = t.indexOf(': ');
    if (k >= 0) {
      label = t.slice(0, k);
      labels++;
    }
    return { ...(label ? { label } : {}), want: k >= 0 ? t.slice(k + 2) : t };
  });
  const mark = marks.filter((m) => m[0] === '@').map((m) => m.slice(1).trim())[0];
  const tol = marks.find((m) => m[0] === '~');
  return {
    kind: 'value',
    parts,
    anyOrder: parts.length > 1 && labels === 1,
    ...(mark === '%' || mark === '°' ? { unit: mark } : mark && /^\d+$/.test(mark) ? { base: Number(mark) } : mark ? { form: mark as AnswerForm } : {}),
    ...(tol ? { tol: Number(tol.slice(1)) } : {}),
  };
}

export type AnswerResult =
  | { readonly state: 'right'; readonly part: number; readonly note?: string }
  /** Der Wert stimmt, aber die verlangte Form fehlt noch: kein Fehlversuch. */
  | { readonly state: 'form'; readonly note: string }
  | { readonly state: 'wrong'; readonly note?: string }
  | { readonly state: 'unreadable'; readonly note: string };

const FORM_NOTE: Record<AnswerForm, string> = {
  sum: 'Der Wert stimmt. Löse noch alle Klammern auf und fasse zusammen.',
  product: 'Der Wert stimmt. Schreib ihn noch vollständig als Produkt.',
  fraction: 'Der Wert stimmt. Schreib ihn noch als einen einzigen Bruch.',
  lowest: 'Der Wert stimmt. Kürze noch so weit wie möglich.',
  rational: 'Der Wert stimmt. Im Nenner darf noch keine Wurzel stehen bleiben.',
  pow: 'Der Wert stimmt. Fass ihn noch zu einer Zahl oder einer einzigen Potenz zusammen.',
};
const FINISH = 'Der Wert stimmt. Rechne ihn noch ganz aus.';
const SIMPLER = 'Der Wert stimmt. Es geht noch einfacher.';

const args = (n: ExprNode): readonly ExprNode[] => (n.kind === 'op' ? n.args : []);
const leaves = (n: ExprNode): number => (n.kind === 'op' ? n.args.reduce((s, a) => s + leaves(a), 0) : 1);
const has = (n: ExprNode, f: (x: ExprNode) => boolean): boolean => f(n) || args(n).some((a) => has(a, f));
const strip = (n: ExprNode): ExprNode => (isOp(n, 'Negate') ? strip(n.args[0]!) : n);
const isSum = (n: ExprNode): boolean => isOp(n, 'Add');
const isRoot = (n: ExprNode): boolean => n.kind === 'op' && /Sqrt|Root/.test(n.op);
const wholeOf = (n: ExprNode): number | undefined => {
  const x = strip(n);
  return x.kind === 'num' && x.value.den === 1 ? Math.abs(x.value.num) : undefined;
};
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/** Zahl, Kommazahl oder ein Bruch aus zwei ganzen Zahlen. */
const literal = (n: ExprNode): boolean => {
  const x = strip(n);
  return x.kind === 'num' || (isOp(x, 'Divide') && x.args.every((a) => wholeOf(a) !== undefined));
};
const lowest = (n: ExprNode): boolean => {
  const x = strip(n);
  if (!isOp(x, 'Divide')) return true;
  const [a, b] = [wholeOf(x.args[0]!), wholeOf(x.args[1]!)];
  return a === undefined || b === undefined || (b !== 1 && gcd(a, b) === 1);
};
/** Faktoren eines Produkts, Potenzen als ihre Basis. */
const factors = (n: ExprNode): readonly ExprNode[] => {
  const x = strip(n);
  if (isOp(x, 'Multiply')) return x.args.flatMap(factors);
  return isOp(x, 'Power') ? factors(x.args[0]!) : [x];
};
/** Produkt, in dem keine Klammer mehr ein x² enthält. */
const factored = (n: ExprNode): boolean => !isSum(strip(n)) && factors(n).every((f) => !isSum(f) || !has(f, (x) => isOp(x, 'Power') && variables(x).size > 0));
const expanded = (n: ExprNode): boolean => !has(n, (x) => (isOp(x, 'Multiply') || isOp(x, 'Negate') || isOp(x, 'Power')) && args(x).some((a) => isSum(a)));

function formNote(n: ExprNode, want: ExprNode, form: AnswerForm | undefined): string | undefined {
  const statement: boolean = isStatement(n);
  if (statement) return undefined;
  const number = variables(want).size === 0 && literal(want);
  switch (form) {
    case 'sum':
      return expanded(n) && leaves(n) <= leaves(want) + 1 ? undefined : FORM_NOTE.sum;
    case 'product':
      return factored(n) ? undefined : FORM_NOTE.product;
    case 'fraction':
      return isOp(strip(n), 'Divide') ? undefined : FORM_NOTE.fraction;
    case 'lowest':
      return literal(n) ? (lowest(n) ? undefined : FORM_NOTE.lowest) : FINISH;
    case 'rational':
      return has(n, (x) => isOp(x, 'Divide') && has(x.args[1]!, isRoot)) ? FORM_NOTE.rational : undefined;
    case 'pow':
      return literal(n) || (n.kind === 'op' && n.op === 'Power' && n.args.every(literal)) ? undefined : FORM_NOTE.pow;
  }
  if (number) return literal(n) ? undefined : FINISH;
  return leaves(n) <= leaves(want) + 1 ? undefined : SIMPLER;
}

const squeeze = (latex: string): string => latex.replace(/\\left|\\right|\\[,;! ]|\s|\\cdot|[{}]/g, '');
/** Formeln aus dem Aufgabentext, ohne „= ?“ am Ende. */
const formulas = (text: string): readonly string[] => [...text.matchAll(/\\\((.*?)\\\)/g)].map((m) => squeeze(m[1]!).replace(/=\??$/, ''));
const domainOf = (...ns: readonly ExprNode[]): DomainSpec => ({ variables: [...new Set(ns.flatMap((n) => [...variables(n)]))].map((name) => ({ name, set: 'R', role: 'unknown' as const })) });

/** Ist die Eingabe eine auf mindestens zwei Stellen richtig gerundete Kommazahl? */
function rounded(latex: string, want: number): boolean {
  const m = /^-?\d+[.](\d{2,})$/.exec(latex.replace(/\{,\}|,/g, '.'));
  return !!m && Math.abs(Number(m[0]) - want) <= 0.5 * 10 ** -m[1]!.length + 1e-12;
}

function equal(a: ExprNode, b: ExprNode): boolean {
  if (variables(a).size + variables(b).size === 0 && !isStatement(a) && !isStatement(b)) {
    const [x, y] = [evalFloat(a, {}), evalFloat(b, {})];
    return x !== undefined && y !== undefined && Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(y));
  }
  if (isStatement(a) !== isStatement(b)) return false;
  // Zahlen mit i: 5 + i
  if (!isStatement(a) && [...variables(a), ...variables(b)].every((v) => v === 'i')) return compareComplex(b, a).relation === 'equivalent';
  const r = checkEquivalence(b, a, { domain: domainOf(a, b), samples: 30 }).relation;
  return r === 'equivalent' || r === 'equivalent-restricted';
}

/**
 * Prüft eine Eingabe gegen die noch offenen Teile. `question` ist der Aufgabentext: Wer nur die
 * Aufgabe abschreibt, bekommt einen Hinweis statt eines Punkts.
 */
export function checkAnswer(ask: Extract<QuizAsk, { kind: 'value' }>, open: readonly number[], input: string, question = ''): AnswerResult {
  let text = input.trim().replace(/^\\approx/, '').replace(/^=/, '').trim();
  const tryParts = ask.anyOrder ? open : open.slice(0, 1);
  const first = ask.parts[tryParts[0]!]!;
  if (first.label) {
    // „x = 7“ zählt wie „7“
    const m = /^(.*?)=(.*)$/.exec(text);
    if (m && squeeze(m[1]!) === squeeze(first.label)) text = m[2]!.trim();
  }
  if (!text) return { state: 'unreadable', note: 'Gib erst eine Antwort ein.' };
  if (ask.base) {
    const digits = text.replace(/\{,\}/g, ',').replace(new RegExp(`_(${ask.base}|\\{${ask.base}\\})$`), '').replace(/\\mathrm|\\text|[{}\s]/g, '').toUpperCase();
    if (!/^-?[0-9A-F]+(,[0-9A-F]+)?$/.test(digits)) return { state: 'unreadable', note: `Gib nur die Ziffern der Zahl zur Basis ${ask.base} ein.` };
    const bare = (s: string) => s.replace(/\{,\}/g, ',').replace(/^0+(?=[0-9A-F])/, '');
    return bare(digits) === bare(first.want) ? { state: 'right', part: tryParts[0]! } : { state: 'wrong' };
  }
  if (ask.unit) text = text.replace(/\\?%$|\^\{?\\circ\}?$|°$/, '').trim();
  let node: ExprNode;
  try {
    node = parseLatex(normalizeDecimalComma(text));
  } catch {
    return { state: 'unreadable', note: 'Das kann ich so nicht lesen. Prüf Klammern und Rechenzeichen.' };
  }
  for (const i of tryParts) {
    const want = parseLatex(ask.parts[i]!.want);
    const number = variables(want).size === 0 && !isStatement(want) ? evalFloat(want, {}) : undefined;
    if (equal(node, want)) {
      const copied = !literal(node) && formulas(question).includes(squeeze(text));
      const note = copied ? 'Das ist noch die Aufgabe selbst. Rechne sie aus.' : formNote(node, want, ask.form);
      return note ? { state: 'form', note } : { state: 'right', part: i };
    }
    if (number !== undefined && variables(node).size === 0 && !isStatement(node)) {
      const x = evalFloat(node, {});
      if (x !== undefined && ask.tol !== undefined && Math.abs(x - number) <= ask.tol) return { state: 'right', part: i };
      if (rounded(text, number)) return { state: 'right', part: i, note: 'Richtig gerundet.' };
    }
  }
  return { state: 'wrong' };
}
