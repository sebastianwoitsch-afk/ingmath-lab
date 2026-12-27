/**
 * Schreibweisen für Lösungs- und Definitionsmengen.
 *
 * Eingabe (beides gilt als korrekt):
 *   L = \{-2; 4\}   L = \{\}   L = \emptyset   L = \mathbb{R}   D = \mathbb{R}\setminus\{2\}
 *   ]-3; \infty[   (-3, \infty)   [1; 5]   [1, 5)   … \cup …
 * Ausgabe wahlweise in Schul- (]a; b[) oder Hochschulschreibweise ((a, b)).
 */
import { solutionSet } from './solve';
import { numR } from '../../math/ast';
import { evaluate, evalFloat } from '../../math/evaluate';
import { toLatex } from '../../math/latex';
import * as Q from '../../math/rational';
import type { ExprNode } from '../../math/types';
import { LatexParseError, parseLatex } from '../adapter/latex-parser';
import { EMPTY, normalizeSet, point, REALS, subtract, type Bound, type Interval, type IntervalSet } from './intervals';

export type IntervalStyle = 'paren' | 'bracket';

export interface ParsedSet {
  /** 'L', 'D', 'W' (Wertemenge) oder undefined, wenn ohne Präfix eingegeben. */
  readonly label?: 'L' | 'D' | 'W';
  readonly set: IntervalSet;
}

export class SetNotationError extends Error {}

/**
 * Grobe Vorprüfung: sieht die Eingabe wie eine Mengenangabe aus?
 * Kommt L, D oder W in der Aufgabe selbst vor (Arbeit W, Federkonstante D), ist „W = …“ eine Gleichung.
 */
export function looksLikeSet(latex: string, names: readonly string[] = []): boolean {
  const s = clean(latex);
  // Eckige Klammer mit Grenzen: [F(x)]_a^b ist kein Intervall
  if (/\][_^]/.test(s)) return false;
  const label = /^(?:\\mathbb\{[LDW]\}|([LDW]))(?:_\{?\w+\}?)?=/.exec(s);
  return (!!label && !(label[1] && names.includes(label[1]))) || /^(\\\{|\\emptyset|\\varnothing|\\mathbb\{R\}|\]|\[)/.test(s) || /\\cup|\\infty/.test(s);
}

function clean(latex: string): string {
  return latex
    .replace(/\\left|\\right|\\mathrm\{([^}]*)\}/g, (_m, g1: string | undefined) => (g1 !== undefined ? g1 : ''))
    .replace(/\\lbrack/g, '[')
    .replace(/\\rbrack/g, ']')
    .replace(/\\lbrace/g, '\\{')
    .replace(/\\rbrace/g, '\\}')
    .replace(/\\R\b/g, '\\mathbb{R}')
    .replace(/\\,|\\;|\\!|\\:|\s+/g, '')
    .replace(/\\varnothing/g, '\\emptyset');
}

/** Top-Level-Aufteilung an einem Trenner (ignoriert Klammern/Klammern-Ebenen). */
function splitTop(s: string, sep: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i]!;
    if (c === '{') depth++;
    else if (c === '}') depth--;
    else if (depth === 0 && s.startsWith(sep, i)) {
      out.push(s.slice(start, i));
      start = i + sep.length;
      i += sep.length - 1;
    }
  }
  out.push(s.slice(start));
  return out;
}

function boundOf(src: string, closed: boolean): Bound {
  if (src === '\\infty' || src === '+\\infty') return { value: Infinity, closed: false };
  if (src === '-\\infty') return { value: -Infinity, closed: false };
  let ast: ExprNode;
  try {
    ast = parseLatex(src);
  } catch (e) {
    throw new SetNotationError(e instanceof LatexParseError ? `Grenze „${src}“: ${e.message}` : `Grenze „${src}“ nicht lesbar`);
  }
  const v = evaluate(ast, {});
  if (v?.exact) return { value: Q.toNumber(v.value), closed, exact: v.value };
  const f = evalFloat(ast, {});
  if (f === undefined) throw new SetNotationError(`„${src}“ ist keine Zahl`);
  return { value: f, closed, ast };
}

function elementsOf(inner: string): Bound[] {
  if (inner === '') return [];
  const parts = inner.includes(';') ? splitTop(inner, ';') : splitTop(inner, ',');
  return parts.filter((p) => p !== '').map((p) => boundOf(p, true));
}

/** ℝ⁺, ℝ⁻, ℝ₀⁺, ℝ_{\geq 0}, ℝ_{>0} … */
const HALF_LINES: readonly [RegExp, IntervalSet][] = [
  [/^\\mathbb\{R\}(\^\{?\+\}?_\{?0\}?|_\{?0\}?\^\{?\+\}?|_\{\\geq?0\})$/, [{ lo: { value: 0, closed: true, exact: Q.ZERO }, hi: { value: Infinity, closed: false } }]],
  [/^\\mathbb\{R\}(\^\{?\+\}?|_\{?\+\}?|_\{>0\})$/, [{ lo: { value: 0, closed: false, exact: Q.ZERO }, hi: { value: Infinity, closed: false } }]],
  [/^\\mathbb\{R\}(\^\{?-\}?_\{?0\}?|_\{?0\}?\^\{?-\}?|_\{\\leq?0\})$/, [{ lo: { value: -Infinity, closed: false }, hi: { value: 0, closed: true, exact: Q.ZERO } }]],
  [/^\\mathbb\{R\}(\^\{?-\}?|_\{?-\}?|_\{<0\})$/, [{ lo: { value: -Infinity, closed: false }, hi: { value: 0, closed: false, exact: Q.ZERO } }]],
];

/** {x | Bedingung} bzw. {x ∈ ℝ | Bedingung}: Lösungsmenge der Bedingung. */
function setBuilder(p: string): IntervalSet | undefined {
  const m = /^\\\{([a-z])(?:\\in\\mathbb\{R\})?(?:\\mid|\||:)(.*)\\\}$/.exec(p);
  if (!m) return undefined;
  let cond: ExprNode;
  try {
    cond = parseLatex(m[2]!);
  } catch {
    throw new SetNotationError('Bedingung in der Mengenklammer nicht lesbar');
  }
  return solutionSet(cond, m[1]!);
}

function parsePart(p: string): IntervalSet {
  if (p === '\\emptyset' || p === '\\{\\}') return EMPTY;
  for (const [re, set] of HALF_LINES) if (re.test(p)) return set;
  const built = setBuilder(p);
  if (built) return built;
  if (p.startsWith('\\mathbb{R}')) {
    const rest = p.slice('\\mathbb{R}'.length);
    if (rest === '') return REALS;
    const m = /^(\\setminus|\\backslash|\\)\\\{(.*)\\\}$/.exec(rest);
    if (!m) throw new SetNotationError('Nach ℝ wird „\\ {…}“ erwartet');
    return subtract(REALS, normalizeSet(elementsOf(m[2]!).map(point)));
  }
  if (p.startsWith('\\{') && p.endsWith('\\}')) return normalizeSet(elementsOf(p.slice(2, -2)).map(point));
  const open = p[0];
  const close = p.at(-1);
  if ((open === '(' || open === '[' || open === ']') && (close === ')' || close === ']' || close === '[')) {
    const inner = p.slice(1, -1);
    const parts = inner.includes(';') ? splitTop(inner, ';') : splitTop(inner, ',');
    if (parts.length !== 2) throw new SetNotationError('Ein Intervall braucht genau zwei Grenzen');
    const lo = boundOf(parts[0]!, open === '[');
    const hi = boundOf(parts[1]!, close === ']');
    if (lo.value > hi.value) throw new SetNotationError('Untere Grenze ist größer als die obere');
    return normalizeSet([{ lo, hi }]);
  }
  throw new SetNotationError(`„${p}“ ist keine Mengenangabe`);
}

export function parseSet(latex: string): ParsedSet {
  let s = clean(latex);
  let label: 'L' | 'D' | 'W' | undefined;
  const m = /^(?:\\mathbb\{([LDW])\}|([LDW]))(?:_\{?\w+\}?)?=/.exec(s);
  if (m) {
    label = (m[1] ?? m[2]) as 'L' | 'D' | 'W';
    s = s.slice(m[0].length);
  }
  if (s === '') throw new SetNotationError('Menge fehlt');
  const parts = splitTop(s, '\\cup');
  const set = normalizeSet(parts.flatMap((p) => [...parsePart(p)]));
  return label ? { label, set } : { set };
}

/* ───────────── Ausgabe ───────────── */

/** Exakte Schreibweise einzelner Lösungen (ln 3 / 2 statt 0,549) aus einer Zeile „x = … ∨ x = …“ übernehmen. */
export function withExactPoints(set: IntervalSet, line: ExprNode): IntervalSet {
  const found: { v: number; ast: ExprNode }[] = [];
  const walk = (e: ExprNode): void => {
    if (e.kind !== 'op') return;
    if (e.op === 'Or' || e.op === 'And') return e.args.forEach(walk);
    if (e.op !== 'Equal') return;
    const [l, r] = e.args as [ExprNode, ExprNode];
    const side = l.kind === 'sym' ? r : r.kind === 'sym' ? l : undefined;
    const v = side && evalFloat(side, {});
    if (side && v !== undefined) found.push({ v, ast: side });
  };
  walk(line);
  const named = (b: Bound): Bound => {
    const hit = b.exact || b.ast ? undefined : found.find((f) => Math.abs(f.v - b.value) < 1e-6 * Math.max(1, Math.abs(f.v)));
    return hit ? { ...b, ast: hit.ast } : b;
  };
  return set.map((i) => ({ lo: named(i.lo), hi: named(i.hi) }));
}

function boundLatex(b: Bound): string {
  if (b.value === Infinity) return '\\infty';
  if (b.value === -Infinity) return '-\\infty';
  if (b.exact) return toLatex(numR(b.exact));
  if (b.ast) return toLatex(b.ast);
  return niceIrrational(b.value) ?? String(Math.round(b.value * 1000) / 1000).replace('.', '{,}');
}

/** a ± b·√c mit kleinen Zahlen erkennen (z. B. 2 − √3), sonst undefined. */
export function niceIrrational(x: number): string | undefined {
  for (const d of [1, 2, 4]) {
    for (let c = 2; c <= 50; c++) {
      if (Number.isInteger(Math.sqrt(c))) continue;
      if ([4, 9, 16, 25, 36, 49].some((q) => c % q === 0)) continue;
      for (let b = 1; b <= 12; b++) {
        for (const sign of [1, -1]) {
          const a = (x * d - sign * b * Math.sqrt(c)) / 1;
          const ai = Math.round(a);
          if (Math.abs(a - ai) < 1e-9 && Math.abs(ai) <= 60) {
            const r = Q.rat(ai, d);
            const rad = `${b === 1 ? '' : b}\\sqrt{${c}}`;
            const radPart = d === 1 ? rad : `\\frac{${rad}}{${d}}`;
            const lead = r.num === 0 ? '' : toLatex(numR(r));
            if (d !== 1 && r.num !== 0) return `\\frac{${ai}${sign > 0 ? '+' : '-'}${rad}}{${d}}`;
            return r.num === 0 ? `${sign < 0 ? '-' : ''}${radPart}` : `${lead}${sign > 0 ? '+' : '-'}${radPart}`;
          }
        }
      }
    }
  }
  return undefined;
}

function intervalLatex(i: Interval, style: IntervalStyle): string {
  const lo = boundLatex(i.lo);
  const hi = boundLatex(i.hi);
  if (style === 'paren') return `${i.lo.closed ? '[' : '('}${lo}, ${hi}${i.hi.closed ? ']' : ')'}`;
  return `${i.lo.closed ? '[' : ']'}${lo}; ${hi}${i.hi.closed ? ']' : '['}`;
}

/** Menge als LaTeX: Punkte als {a; b}, sonst Intervalle mit ∪. */
export function setToLatex(set: IntervalSet, style: IntervalStyle = 'paren'): string {
  if (set.length === 0) return '\\{\\}';
  const sep = style === 'paren' ? ', ' : '; ';
  if (set.length === 1 && set[0]!.lo.value === -Infinity && set[0]!.hi.value === Infinity) return '\\mathbb{R}';
  const pts = set.filter((i) => i.lo.value === i.hi.value);
  if (pts.length === set.length) return `\\{${pts.map((p) => boundLatex(p.lo)).join(sep)}\\}`;
  // ℝ ohne endlich viele Punkte
  const gaps = set.length - 1;
  if (set[0]!.lo.value === -Infinity && set.at(-1)!.hi.value === Infinity && set.every((iv, k) => k === 0 || (!iv.lo.closed && !set[k - 1]!.hi.closed && iv.lo.value === set[k - 1]!.hi.value)) && gaps > 0) {
    return `\\mathbb{R}\\setminus\\{${set.slice(1).map((iv) => boundLatex(iv.lo)).join(sep)}\\}`;
  }
  return set.map((i) => (i.lo.value === i.hi.value ? `\\{${boundLatex(i.lo)}\\}` : intervalLatex(i, style))).join('\\cup ');
}
