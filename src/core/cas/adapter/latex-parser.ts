/**
 * Schlanker LaTeX-Parser für das von MathLive erzeugte Schul-/Ingenieur-LaTeX.
 * Liefert denselben AST wie der CortexJS-Pfad (siehe latex-parser.test.ts),
 * ohne die ~6 MB der Compute Engine laden zu müssen.
 *
 * Grammatik (vereinfacht):
 *   relation := sum (relop sum)?
 *   sum      := product (('+' | '-') product)*
 *   product  := unary (('\cdot' | '\times' | '/' | ε) unary)*     ε = implizites Mal
 *   unary    := ('-' | '+') unary | power
 *   power    := primary ('^' argument)?            (rechtsassoziativ über argument)
 *   power    := primary ('!' | '\%')* ('^' argument)?
 *   primary  := zahl | variable | konstante | '(' … ')' | \frac | \sqrt | \binom | |…| | funktion | P(Ereignis)
 *
 * Stochastik: „P(A\cap B)“, „P(\overline{A})“, „P(B\mid A)“ werden zu EINEM Symbol
 * mit kanonischem Namen (siehe prob/event-expr); „a \approx b“ wird zu Approx(a, b).
 */
import { add, div, isNum, mul, neg, num, numR, op, pow, root, sqrt, sym } from '../../math/ast';
import { fromDecimalString, rat } from '../../math/rational';
import { and as evAnd, ev, not as evNot, or as evOr, probName, rvName, type Bound, type EventExpr, type ProbExpr, type RvExpr } from '../prob/event-expr';
import { deriveVar } from '../../math/derive';
import { evalExact } from '../../math/evaluate';
import type { Rational } from '../../math/types';
import type { ExprNode, Operator } from '../../math/types';
import { FUNCTION_NAMES } from '../../math/types';

export class LatexParseError extends Error {}

type Tok =
  | { t: 'num'; v: string }
  | { t: 'based'; v: string; value: number; base: number; scale?: number }
  | { t: 'letter'; v: string }
  | { t: 'cmd'; v: string }
  | { t: 'ch'; v: string };

const IGNORED_CMDS = new Set(['\\,', '\\;', '\\:', '\\!', '\\quad', '\\qquad', '\\displaystyle', '\\textstyle', '\\left.', '\\right.']);
const GREEK = new Set(['alpha', 'beta', 'gamma', 'delta', 'epsilon', 'varepsilon', 'lambda', 'mu', 'omega', 'phi', 'varphi', 'rho', 'sigma', 'tau', 'theta', 'eta', 'xi', 'nu', 'kappa', 'psi', 'Delta', 'Omega', 'Phi', 'Sigma']);
const FUNCS: Readonly<Record<string, Operator>> = {
  '\\sin': 'Sin',
  '\\cos': 'Cos',
  '\\tan': 'Tan',
  '\\ln': 'Ln',
  '\\exp': 'Exp',
  '\\sinh': 'Sinh',
  '\\cosh': 'Cosh',
  '\\tanh': 'Tanh',
  '\\arcsin': 'Arcsin',
  '\\arccos': 'Arccos',
  '\\arctan': 'Arctan',
};
const RELOPS: Readonly<Record<string, Operator>> = { '=': 'Equal', '<': 'Less', '>': 'Greater', '\\lt': 'Less', '\\gt': 'Greater', '\\le': 'LessEqual', '\\leq': 'LessEqual', '\\ge': 'GreaterEqual', '\\geq': 'GreaterEqual', '\\ne': 'NotEqual', '\\neq': 'NotEqual', '\\approx': 'Approx' };
const OR_CMDS = new Set(['\\lor', '\\vee']);
const RV = new Set(['X', 'Y', 'Z', 'T']);

const constant = (e: ExprNode): Rational | undefined => {
  const v = evalExact(e, {});
  return typeof v === 'string' ? undefined : v;
};

/** Relation mit genau einer Zufallsgröße → Bereich (X rechts wird gespiegelt). */
function rvFromRelation(rel: ExprNode): RvExpr | undefined {
  const flip: Partial<Record<Operator, Operator>> = { Less: 'Greater', LessEqual: 'GreaterEqual', Greater: 'Less', GreaterEqual: 'LessEqual', Equal: 'Equal' };
  const single = (o: ExprNode): { v: string; op: Operator; c: Rational } | undefined => {
    if (o.kind !== 'op' || !flip[o.op] || o.args.length !== 2) return undefined;
    const [l, r] = o.args as [ExprNode, ExprNode];
    if (l.kind === 'sym' && RV.has(l.name)) {
      const c = constant(r);
      return c ? { v: l.name, op: o.op, c } : undefined;
    }
    if (r.kind === 'sym' && RV.has(r.name)) {
      const c = constant(l);
      return c ? { v: r.name, op: flip[o.op]!, c } : undefined;
    }
    return undefined;
  };
  const toRv = (parts: { v: string; op: Operator; c: Rational }[]): RvExpr | undefined => {
    const v = parts[0]!.v;
    if (parts.some((p) => p.v !== v)) return undefined;
    let lo: Bound | undefined;
    let hi: Bound | undefined;
    let eq: Rational | undefined;
    for (const p of parts) {
      if (p.op === 'Equal') eq = p.c;
      else if (p.op === 'Less' || p.op === 'LessEqual') hi = { value: p.c, strict: p.op === 'Less' };
      else lo = { value: p.c, strict: p.op === 'Greater' };
    }
    if (eq && (lo || hi)) return undefined;
    return { v, ...(eq ? { eq } : {}), ...(lo ? { lo } : {}), ...(hi ? { hi } : {}) };
  };
  const s = single(rel);
  if (s) return toRv([s]);
  if (rel.kind === 'op' && rel.op === 'And' && rel.args.length === 2) {
    const a = single(rel.args[0]!);
    const b = single(rel.args[1]!);
    if (a && b && a.op !== 'Equal' && b.op !== 'Equal') return toRv([a, b]);
  }
  return undefined;
}
const BINOM = new Set(['\\binom', '\\dbinom', '\\tbinom']);
const AND_CMDS = new Set(['\\land', '\\wedge']);

function tokenize(raw: string): Tok[] {
  const src = raw.replace(/\\lbrace(?![a-zA-Z])/g, '\\{').replace(/\\rbrace(?![a-zA-Z])/g, '\\}');
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i]!;
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (c === '\\') {
      // Hexzahl in aufrechter Schrift: \mathrm{2F}_{16}
      const hexUpright = /^\\mathrm\{([0-9A-F]+)\}_(?:\{(2|8|10|16)\}|([28]))/.exec(src.slice(i));
      if (hexUpright) {
        const base = Number(hexUpright[2] ?? hexUpright[3]);
        const digits = hexUpright[1]!;
        if ([...digits].every((d) => parseInt(d, 16) < base)) {
          out.push({ t: 'based', v: hexUpright[0], value: parseInt(digits, base), base });
          i += hexUpright[0].length;
          continue;
        }
      }
      // \left( \right) \left| …, Steuerwörter, Steuerzeichen
      const m = /^\\(left|right)(\\\{|\\\}|\\\||[().[\]|])/.exec(src.slice(i)) ?? /^\\([a-zA-Z]+|.)/.exec(src.slice(i));
      if (!m) throw new LatexParseError('Unvollständiger Befehl');
      const word = m[0];
      i += word.length;
      if (word === '\\left.' || word === '\\right.' || IGNORED_CMDS.has(word)) continue;
      out.push({ t: 'cmd', v: word });
      continue;
    }
    // Zahl mit Basis: 1011_2, 2F_{16}, 17_8, 0010\,1111_2 (Ziffern müssen zur Basis passen)
    if (/[0-9A-F]/.test(c)) {
      // mit Komma: 0{,}101_2 = 0·1 + 1·½ + 0·¼ + 1·⅛
      const fr = /^([0-9A-F]+)(?:\{,\}|\.)([0-9A-F]+)_(?:\{(2|8|16)\}|([28]))/.exec(src.slice(i));
      if (fr) {
        const base = Number(fr[3] ?? fr[4]);
        const digits = fr[1]! + fr[2]!;
        if (![...digits].every((d) => parseInt(d, 16) < base)) throw new LatexParseError(`Eine Ziffer passt nicht zur Basis ${base}`);
        out.push({ t: 'based', v: fr[0], value: parseInt(digits, base), base, scale: base ** fr[2]!.length });
        i += fr[0].length;
        continue;
      }
      const m = /^((?:[0-9A-F]|\\[,;:]|\s)+?)_(?:\{(2|8|10|16)\}|([28]))/.exec(src.slice(i));
      if (m) {
        const digits = m[1]!.replace(/\\[,;:]|\s/g, '');
        const base = Number(m[2] ?? m[3]);
        if (digits.length > 0 && [...digits].every((d) => parseInt(d, 16) < base)) {
          out.push({ t: 'based', v: m[0], value: parseInt(digits, base), base });
          i += m[0].length;
          continue;
        }
        if (/^[0-9]+$/.test(digits)) throw new LatexParseError(`Eine Ziffer passt nicht zur Basis ${base}`);
      }
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] ?? ''))) {
      let j = i;
      while (j < src.length && /[0-9]/.test(src[j]!)) j++;
      // Dezimaltrenner: "." oder MathLive-Komma "{,}"
      if (src[j] === '.' && /[0-9]/.test(src[j + 1] ?? '')) {
        j++;
        while (j < src.length && /[0-9]/.test(src[j]!)) j++;
      } else if (src.startsWith('{,}', j) && /[0-9]/.test(src[j + 3] ?? '')) {
        const intPart = src.slice(i, j);
        j += 3;
        const k = j;
        while (j < src.length && /[0-9]/.test(src[j]!)) j++;
        out.push({ t: 'num', v: `${intPart}.${src.slice(k, j)}` });
        i = j;
        continue;
      }
      out.push({ t: 'num', v: src.slice(i, j) });
      i = j;
      continue;
    }
    if (/[a-zA-Z]/.test(c)) {
      out.push({ t: 'letter', v: c });
      i++;
      continue;
    }
    out.push({ t: 'ch', v: c });
    i++;
  }
  return out;
}

class Parser {
  private i = 0;
  /** Verschachtelungstiefe offener Integrale: Nur darin beendet dx einen Term. */
  private integrals = 0;
  constructor(private readonly toks: Tok[]) {}

  private peek(o = 0): Tok | undefined {
    return this.toks[this.i + o];
  }
  private is(t: Tok['t'], v?: string, o = 0): boolean {
    const k = this.peek(o);
    return !!k && k.t === t && (v === undefined || k.v === v);
  }
  private next(): Tok {
    const k = this.toks[this.i++];
    if (!k) throw new LatexParseError('Eingabe endet zu früh');
    return k;
  }
  private expect(t: Tok['t'], v: string): void {
    if (!this.is(t, v)) throw new LatexParseError(`„${v}“ erwartet`);
    this.i++;
  }

  atEnd(): boolean {
    return this.i >= this.toks.length;
  }

  parse(): ExprNode {
    if (this.toks.length === 0) throw new LatexParseError('Leere Eingabe');
    const e = this.statement();
    if (this.i < this.toks.length) throw new LatexParseError(`Unerwartetes Zeichen „${this.peek()!.v}“`);
    return e;
  }

  private relop(): Operator | undefined {
    const k = this.peek();
    if (!k) return undefined;
    return (k.t === 'ch' || k.t === 'cmd') ? RELOPS[k.v] : undefined;
  }

  /** statement := conj (\lor conj)* ; conj := relation (\land relation)* */
  private statement(): ExprNode {
    const parts = [this.conjunction()];
    while (this.peek()?.t === 'cmd' && OR_CMDS.has(this.peek()!.v)) {
      this.i++;
      parts.push(this.conjunction());
    }
    return parts.length === 1 ? parts[0]! : op('Or', ...parts);
  }

  private conjunction(): ExprNode {
    const parts = [this.relation()];
    while (this.peek()?.t === 'cmd' && AND_CMDS.has(this.peek()!.v)) {
      this.i++;
      parts.push(this.relation());
    }
    return parts.length === 1 ? parts[0]! : op('And', ...parts);
  }

  /** relation := sum (relop sum)* ; a < x < b wird zu And(a < x, x < b). */
  private relation(): ExprNode {
    const terms = [this.sum()];
    const ops: Operator[] = [];
    for (let r = this.relop(); r; r = this.relop()) {
      this.i++;
      ops.push(r);
      terms.push(this.sum());
    }
    if (ops.length === 0) return terms[0]!;
    if (ops.length === 1) return op(ops[0]!, terms[0]!, terms[1]!);
    return op('And', ...ops.map((o, i) => op(o, terms[i]!, terms[i + 1]!)));
  }

  private sum(): ExprNode {
    const terms = [this.product()];
    for (;;) {
      if (this.is('ch', '+')) {
        this.i++;
        terms.push(this.product());
      } else if (this.is('ch', '-')) {
        this.i++;
        terms.push(negate(this.product()));
      } else if (this.is('cmd', '\\pm') || this.is('cmd', '\\mp')) {
        const o = this.peek()!.v === '\\pm' ? 'PlusMinus' : 'MinusPlus';
        this.i++;
        terms.push(op(o, this.product()));
      } else break;
    }
    return terms.length === 1 ? terms[0]! : add(...terms);
  }

  /** Steht hier das Ende eines Integrals (dx, \\mathrm{d}x)? Liefert die Anzahl der Zeichen davor. */
  private differential(): number {
    if (!this.integrals) return 0;
    const letter = (o: number): boolean => this.peek(o)?.t === 'letter';
    if (this.is('letter', 'd') && letter(1)) return 1;
    if (this.is('cmd', '\\differentialD') && letter(1)) return 1;
    if ((this.is('cmd', '\\mathrm') || this.is('cmd', '\\operatorname')) && this.is('ch', '{', 1) && this.is('letter', 'd', 2) && this.is('ch', '}', 3) && letter(4)) return 4;
    return 0;
  }

  /** ∫ w dx, ∫ₐᵇ w dx */
  private integral(): ExprNode {
    let [lo, hi]: (ExprNode | undefined)[] = [];
    while (this.is('ch', '_') || this.is('ch', '^')) {
      const low = this.is('ch', '_');
      this.i++;
      if (low) lo = this.argument();
      else hi = this.argument();
    }
    if (!lo !== !hi) throw new LatexParseError('Dem Integral fehlt eine Grenze');
    this.integrals++;
    const w = this.differential() ? num(1) : this.sum();
    const skip = this.differential();
    this.integrals--;
    if (!skip) throw new LatexParseError('Am Ende des Integrals fehlt dx');
    this.i += skip;
    const v = sym(this.next().v);
    return lo && hi ? op('DefInt', w, v, lo, hi) : op('Integral', w, v);
  }

  /** ℒ{u} und ℒ⁻¹{U}; statt der geschweiften Klammer geht auch eine runde. */
  private transform(): ExprNode {
    const braced = this.is('ch', '{');
    if (braced) this.i++;
    if (this.next().v !== 'L') throw new LatexParseError('Dieses Zeichen kenne ich nicht');
    if (braced) this.expect('ch', '}');
    let inverse = false;
    if (this.is('ch', '^')) {
      this.i++;
      const e = constant(this.argument());
      if (!e || e.num !== -1 || e.den !== 1) throw new LatexParseError('Hinter dem ℒ steht höchstens eine −1');
      inverse = true;
    }
    const k = this.next();
    const close = ({ '\\left\\{': '\\right\\}', '\\{': '\\}', '\\left(': '\\right)', '(': ')', '\\left[': '\\right]' } as Record<string, string>)[k.v];
    if (!close) throw new LatexParseError('Nach ℒ gehört eine Klammer');
    return op(inverse ? 'InvLaplace' : 'Laplace', this.closeGroup(k.v, close));
  }

  /** Hinter einer eckigen Klammer mit Grenzen steht [F]ₐᵇ, sonst ist sie eine gewöhnliche Klammer. */
  private bracket(open: string, close: string): ExprNode {
    const f = this.closeGroup(open, close);
    if (!this.is('ch', '_')) return f;
    this.i++;
    const lo = this.argument();
    this.expect('ch', '^');
    return op('EvalAt', f, sym(deriveVar(f)), lo, this.argument());
  }

  private startsPrimary(): boolean {
    const k = this.peek();
    if (!k || this.differential()) return false;
    if (k.t === 'num' || k.t === 'letter' || k.t === 'based') return true;
    if (k.t === 'ch') return k.v === '(' || k.v === '{' || k.v === '[';
    return (
      k.v === '\\frac' || k.v === '\\dfrac' || k.v === '\\tfrac' || k.v === '\\sqrt' || k.v === '\\pi' || k.v.startsWith('\\left') || BINOM.has(k.v) || k.v === '\\int' || k.v === '\\mathcal' ||
      k.v in FUNCS || k.v === '\\lg' || k.v === '\\log' || GREEK.has(k.v.slice(1)) || k.v === '\\exponentialE' || k.v === '\\mathrm' || k.v === '\\operatorname'
    );
  }

  private product(): ExprNode {
    let acc = this.unary();
    const factors: ExprNode[] = [acc];
    for (;;) {
      if (this.is('cmd', '\\cdot') || this.is('cmd', '\\times') || this.is('ch', '*')) {
        this.i++;
        factors.push(this.unary());
      } else if (this.is('ch', '/') || this.is('ch', ':') || this.is('cmd', '\\div')) {
        this.i++;
        const d = this.unary();
        acc = div(factors.length === 1 ? factors[0]! : mul(...factors), d);
        factors.splice(0, factors.length, acc);
      } else if (this.startsPrimary()) {
        factors.push(this.power());
      } else break;
    }
    return factors.length === 1 ? factors[0]! : mul(...factors);
  }

  private unary(): ExprNode {
    if (this.is('ch', '-')) {
      this.i++;
      return negate(this.unary());
    }
    if (this.is('ch', '+')) {
      this.i++;
      return this.unary();
    }
    if (this.is('cmd', '\\pm') || this.is('cmd', '\\mp')) {
      const o = this.peek()!.v === '\\pm' ? 'PlusMinus' : 'MinusPlus';
      this.i++;
      return op(o, this.unary());
    }
    return this.power();
  }

  /** Term mit Ableitungsstrichen dahinter: (x²)' , (x²)''. */
  private power(): ExprNode {
    let e = this.powerCore();
    while (this.is('ch', "'")) {
      this.i++;
      if (e.kind === 'sym' && FUNCTION_NAMES.has(e.name)) throw new LatexParseError('f′(x) steht nur links vom Gleichheitszeichen. Schreib rechts den Term selbst');
      e = op('Derive', e);
    }
    return e;
  }

  private powerCore(): ExprNode {
    let base = this.primary();
    for (;;) {
      if (this.is('ch', '!')) {
        this.i++;
        base = op('Factorial', base);
      } else if (this.is('cmd', '\\%') || this.is('ch', '%')) {
        this.i++;
        base = isNum(base) ? numR(rat(base.value.num, base.value.den * 100)) : div(base, num(100));
      } else break;
    }
    if (this.is('cmd', '\\degree') || this.is('cmd', '\\circ')) {
      this.i++;
      return mul(base, div({ kind: 'const', name: 'Pi' }, num(180)));
    }
    if (this.is('ch', '^')) {
      // 30^{\circ} = 30° = 30·π/180
      const save = this.i;
      this.i++;
      if (this.is('ch', '{') && this.toks[this.i + 1]?.v === '\\circ' && this.toks[this.i + 2]?.v === '}') {
        this.i += 3;
        return mul(base, div({ kind: 'const', name: 'Pi' }, num(180)));
      }
      if (this.is('cmd', '\\circ')) {
        this.i++;
        return mul(base, div({ kind: 'const', name: 'Pi' }, num(180)));
      }
      this.i = save + 1;
      return pow(base, this.argument());
    }
    return base;
  }

  /** Argument von ^, \frac, \sqrt: {…} oder ein einzelnes Zeichen/Befehl. */
  private argument(): ExprNode {
    if (this.is('ch', '{')) {
      this.i++;
      if (this.is('ch', '}')) throw new LatexParseError('Leerer Platzhalter');
      const e = this.relation();
      this.expect('ch', '}');
      return e;
    }
    const k = this.peek();
    if (k?.t === 'num') {
      // ^23 bedeutet ^{2}3 → nur die erste Ziffer
      this.i++;
      if (k.v.length > 1) this.toks.splice(this.i, 0, { t: 'num', v: k.v.slice(1) });
      return num(Number(k.v[0]));
    }
    if (this.is('ch', '-')) {
      this.i++;
      return negate(this.argument());
    }
    return this.primary();
  }

  /** f(…) bzw. f^{-1}(…) direkt hinter dem Funktionsnamen; sonst nichts verbraucht. */
  private tryApply(name: string): ExprNode | undefined {
    const save = this.i;
    let inverse = false;
    if (this.is('ch', '^')) {
      this.i++;
      const braced = this.is('ch', '{');
      if (braced) this.i++;
      const minus = this.is('ch', '-');
      if (minus) this.i++;
      const one = this.peek();
      if (minus && one?.t === 'num' && one.v === '1') {
        this.i++;
        if (braced && this.is('ch', '}')) this.i++;
        else if (braced) return void (this.i = save);
        inverse = true;
      } else return void (this.i = save);
    }
    const open = this.peek();
    if (!open || !((open.t === 'ch' && open.v === '(') || (open.t === 'cmd' && open.v === '\\left('))) return void (this.i = save);
    this.i++;
    const arg = this.closeGroup(open.v, open.t === 'cmd' ? '\\right)' : ')');
    return op(inverse ? 'ApplyInverse' : 'Apply', sym(name), arg);
  }

  private closeGroup(open: string, close: string): ExprNode {
    // Klammern dürfen auch Aussagen gruppieren: (a > 0 \land b > 0) \lor …
    const e = this.statement();
    this.expect(open.startsWith('\\') ? 'cmd' : 'ch', close);
    return e;
  }

  private primary(): ExprNode {
    const k = this.next();
    switch (k.t) {
      case 'based':
        return op('InBase', numR(rat(k.value, k.scale ?? 1)), num(k.base));
      case 'num': {
        if (!k.v.includes('.')) return num(Number(k.v));
        const r = fromDecimalString(k.v);
        if (!r) throw new LatexParseError(`Zahl „${k.v}“ zu genau`);
        return numR(r);
      }
      case 'letter': {
        if (k.v === 'P' && (this.is('ch', '(') || this.is('cmd', '\\left('))) {
          const save = this.i;
          const rv = this.tryRandomVariable();
          if (rv) return sym(rvName(rv));
          this.i = save;
          const p = this.tryProbability();
          if (p) return sym(probName(p));
        }
        // Erwartungswert und Varianz: E(X), V(X)
        if ((k.v === 'E' || k.v === 'V') && (this.is('ch', '(') || this.is('cmd', '\\left('))) {
          const save = this.i;
          const open = this.next();
          const x = this.peek();
          if (x?.t === 'letter' && RV.has(x.v)) {
            this.i++;
            if (this.is(open.t === 'cmd' ? 'cmd' : 'ch', open.t === 'cmd' ? '\\right)' : ')')) {
              this.i++;
              return sym(`${k.v}(${x.v})`);
            }
          }
          this.i = save;
        }
        // Funktionen als Objekte: f(3), g\left(x-2\right), f^{-1}(x)
        if (FUNCTION_NAMES.has(k.v)) {
          const app = this.tryApply(k.v);
          if (app) return app;
        }
        let name = k.v;
        if (this.is('ch', '_')) {
          this.i++;
          name += `_${this.subscript()}`;
        }
        return name === 'e' ? { kind: 'const', name: 'ExponentialE' } : sym(name);
      }
      case 'ch':
        if (k.v === '(') return this.closeGroup('(', ')');
        if (k.v === '[') return this.bracket('[', ']');
        if (k.v === '{') return this.closeGroup('{', '}');
        if (k.v === '|') {
          const e = this.relation();
          this.expect('ch', '|');
          return op('Abs', e);
        }
        throw new LatexParseError(`Unerwartetes Zeichen „${k.v}“`);
      case 'cmd':
        return this.command(k.v);
    }
  }

  /**
   * P( Ereignis ) bzw. P( Ereignis | Bedingung ). Passt der Inhalt nicht zur
   * Ereignis-Grammatik (z. B. „P(x+1)“), wird zurückgesetzt und normal gelesen.
   */
  /** P(X=2), P(X\le 3), P(2<X\le 5) – X, Y, Z sind Zufallsgrößen, die Grenzen Zahlen. */
  tryRandomVariable(): RvExpr | undefined {
    const save = this.i;
    try {
      const open = this.next();
      const close = open.t === 'cmd' ? '\\right)' : ')';
      const rel = this.relation();
      if (!this.is(open.t === 'cmd' ? 'cmd' : 'ch', close)) throw new LatexParseError('kein Bereich');
      this.i++;
      const r = rvFromRelation(rel);
      if (!r) throw new LatexParseError('kein Bereich');
      return r;
    } catch {
      this.i = save;
      return undefined;
    }
  }

  tryProbability(): ProbExpr | undefined {
    const save = this.i;
    try {
      const open = this.next();
      const close = open.t === 'cmd' ? '\\right)' : ')';
      const event = this.eventUnion();
      let given: EventExpr | undefined;
      if (this.isMid()) {
        this.skipMid();
        given = this.eventUnion();
      }
      if (!this.is(open.t === 'cmd' ? 'cmd' : 'ch', close)) throw new LatexParseError('kein Ereignis');
      this.i++;
      return given ? { event, given } : { event };
    } catch {
      this.i = save;
      return undefined;
    }
  }

  private isMid(): boolean {
    return this.is('ch', '|') || this.is('cmd', '\\mid') || this.is('cmd', '\\vert') || this.is('cmd', '\\middle');
  }
  private skipMid(): void {
    if (this.is('cmd', '\\middle')) {
      this.i++;
      if (this.is('ch', '|') || this.is('cmd', '\\vert')) this.i++;
      return;
    }
    this.i++;
  }

  private eventUnion(): EventExpr {
    const parts = [this.eventIntersection()];
    while (this.is('cmd', '\\cup')) {
      this.i++;
      parts.push(this.eventIntersection());
    }
    return parts.length === 1 ? parts[0]! : evOr(...parts);
  }

  private eventIntersection(): EventExpr {
    const parts = [this.eventAtom()];
    while (this.is('cmd', '\\cap')) {
      this.i++;
      parts.push(this.eventAtom());
    }
    return parts.length === 1 ? parts[0]! : evAnd(...parts);
  }

  private eventAtom(): EventExpr {
    const k = this.next();
    if (k.t === 'letter' && /[A-Z]/.test(k.v)) {
      let name = k.v;
      if (this.is('ch', '_')) {
        this.i++;
        name += `_${this.subscript()}`;
      }
      return ev(name);
    }
    if (k.t === 'cmd' && (k.v === '\\overline' || k.v === '\\bar')) {
      if (this.is('ch', '{')) {
        this.i++;
        const e = this.eventUnion();
        this.expect('ch', '}');
        return evNot(e);
      }
      return evNot(this.eventAtom());
    }
    if (k.t === 'cmd' && (k.v === '\\Omega' || k.v === '\\emptyset' || k.v === '\\varnothing')) return ev(k.v === '\\Omega' ? '\\Omega' : '\\emptyset');
    if ((k.t === 'ch' && k.v === '(') || (k.t === 'cmd' && k.v === '\\left(')) {
      const e = this.eventUnion();
      this.expect(k.t, k.t === 'ch' ? ')' : '\\right)');
      return e;
    }
    throw new LatexParseError('kein Ereignis');
  }

  private subscript(): string {
    if (this.is('ch', '{')) {
      this.i++;
      let s = '';
      while (!this.is('ch', '}')) s += this.next().v;
      this.i++;
      return s;
    }
    return this.next().v;
  }

  private isGroup(): boolean {
    return this.is('ch', '(') || this.is('cmd', '\\left(');
  }

  /**
   * Argument einer Funktion. Steht es in Klammern, gehört eine Hochzahl dahinter zum Funktionswert:
   * sin(x)² = (sin x)², aber sin x² = sin(x²). Grad bleiben beim Winkel: sin(30)°.
   */
  private applied(make: (arg: ExprNode) => ExprNode): ExprNode {
    if (!this.isGroup()) return make(this.power());
    const start = this.i;
    const value = make(this.primary());
    if (!this.is('ch', '^')) return value;
    const degree = this.is('cmd', '\\circ', 1) || (this.is('ch', '{', 1) && this.is('cmd', '\\circ', 2));
    if (degree) {
      this.i = start;
      return make(this.power());
    }
    this.i++;
    return pow(value, this.argument());
  }

  /** log x, log(x)² = (log x)² und log²(x). */
  private logarithm(base: ExprNode): ExprNode {
    if (!this.is('ch', '^')) return this.applied((a) => op('Log', a, base));
    this.i++;
    const e = this.argument();
    return pow(op('Log', this.power(), base), e);
  }

  private command(c: string): ExprNode {
    if (c === '\\left(') return this.closeGroup(c, '\\right)');
    if (c === '\\left[') return this.bracket(c, '\\right]');
    if (c === '\\int') return this.integral();
    if (c === '\\mathcal') return this.transform();
    if (c === '\\left\\{') return this.closeGroup(c, '\\right\\}');
    if (c === '\\left|' || c === '\\left\\|') {
      const e = this.relation();
      if (!this.is('cmd', '\\right|') && !this.is('cmd', '\\right\\|')) throw new LatexParseError('Betragsstrich fehlt');
      this.i++;
      return op('Abs', e);
    }
    if (c === '\\frac' || c === '\\dfrac' || c === '\\tfrac') {
      const a = this.argument();
      return div(a, this.argument());
    }
    if (c === '\\sqrt') {
      if (this.is('ch', '[')) {
        this.i++;
        const n = this.relation();
        this.expect('ch', ']');
        return root(this.argument(), n);
      }
      return sqrt(this.argument());
    }
    if (BINOM.has(c)) {
      const n = this.argument();
      return op('Binomial', n, this.argument());
    }
    // Φ(z) ist die Normalverteilung, nur ohne Argument der griechische Buchstabe
    if (c === '\\Phi' && this.isGroup()) return this.applied((a) => op('Phi', a));
    // Logarithmen: \lg und \log ohne Basis = Basis 10, \log_b mit Basis
    if (c === '\\lg') return this.logarithm(num(10));
    if (c === '\\log') {
      let base: ExprNode = num(10);
      if (this.is('ch', '_')) {
        this.i++;
        base = this.argument();
      }
      return this.logarithm(base);
    }
    if (c === '\\pi') return { kind: 'const', name: 'Pi' };
    if (c === '\\exponentialE') return { kind: 'const', name: 'ExponentialE' };
    if (c === '\\placeholder') throw new LatexParseError('Platzhalter noch leer');
    if (c === '\\mathrm' || c === '\\operatorname') {
      this.expect('ch', '{');
      let name = '';
      while (!this.is('ch', '}')) name += this.next().v;
      this.i++;
      if (name === 'e') return { kind: 'const', name: 'ExponentialE' };
      if (name === 'lg' || name === 'log') return this.command(`\\${name}`);
      const fn = FUNCS[`\\${name}`];
      if (fn) return this.applied((a) => op(fn, a));
      return sym(name);
    }
    const fn = FUNCS[c];
    if (fn) {
      // \sin^{2}x = (sin x)²; \sin^{-1} bleibt unlesbar (Verwechslung mit arcsin)
      if (this.is('ch', '^')) {
        this.i++;
        const e = this.argument();
        if (isNum(e) && e.value.num < 0) throw new LatexParseError('sin⁻¹ ist mehrdeutig – schreibe arcsin');
        return pow(op(fn, this.power()), e);
      }
      return this.applied((a) => op(fn, a));
    }
    if (GREEK.has(c.slice(1))) return sym(c.slice(1));
    throw new LatexParseError(`Befehl „${c}“ wird nicht unterstützt`);
  }
}

/** −Zahl ist eine Zahl, sonst Negate-Knoten (wie beim CortexJS-Konverter). */
function negate(e: ExprNode): ExprNode {
  if (isNum(e)) return numR(rat(-e.value.num, e.value.den));
  return neg(e);
}

/** „P(A\\cap B)“ → Ereignisausdruck; undefined, wenn kein vollständiger Wahrscheinlichkeitsausdruck. */
export function parseProbExpr(src: string): ProbExpr | undefined {
  try {
    const toks = tokenize(src);
    if (toks[0]?.t !== 'letter' || toks[0].v !== 'P') return undefined;
    const p = new Parser(toks.slice(1));
    const r = p.tryProbability();
    return r && p.atEnd() ? r : undefined;
  } catch {
    return undefined;
  }
}

/** „P(X\\le 3)“ → Bereich der Zufallsgröße; undefined, wenn kein solcher Ausdruck. */
export function parseRvExpr(src: string): RvExpr | undefined {
  try {
    const toks = tokenize(src);
    if (toks[0]?.t !== 'letter' || toks[0].v !== 'P') return undefined;
    const p = new Parser(toks.slice(1));
    const r = p.tryRandomVariable();
    return r && p.atEnd() ? r : undefined;
  } catch {
    return undefined;
  }
}

/** Ableitungsstriche vereinheitlichen: Die Tastatur schreibt ^{\\prime} oder zieht den Strich in die Hochzahl (x^{2\\prime}). */
export const plainPrimes = (src: string): string =>
  src
    .replace(/\\doubleprime/g, "''")
    .replace(/\\prime/g, "'")
    .replace(/\^\{([^{}']*)('+)\s*\}/g, (_, e: string, p: string) => (e.trim() ? `^{${e}}${p}` : p))
    .replace(/\^'/g, "'");

const D = String.raw`(?:\\mathrm\{d\}|\\operatorname\{d\}|\\differentialD|d)\s*`;
const DY_DX = new RegExp(String.raw`\\[dt]?frac\{\s*${D}y\s*\}\{\s*${D}x\s*\}`, 'g');
/** dy/N und g dy/N (mit einfachem Zähler) */
const OVER = new RegExp(String.raw`\\[dt]?frac\{([^{}]*?)${D}([xy])\s*\}(\{(?:[^{}]|\{[^{}]*\})*\})`, 'g');
const SPLIT = new RegExp(String.raw`^(.*)(?<!\\[a-zA-Z]*)${D}([xy])\s*=\s*(.*)(?<!\\[a-zA-Z]*)${D}([xy])\s*$`);
/**
 * Differenziale: dy/dx heißt y'. Eine Zeile „1/y dy = x dx“ sagt dasselbe wie die mit Integralzeichen davor.
 */
export function plainDifferentials(src: string): string {
  if (!/d/.test(src) || !/[xy]/.test(src)) return src;
  const s = src.replace(DY_DX, "y'");
  if (!/=/.test(s) && !/\\int/.test(s)) return s;
  const flat = s.replace(OVER, (_, up: string, v: string, low: string) => `\\frac{${up.trim() || 1}}${low}\\,d${v}`);
  if (/\\int/.test(flat)) return flat;
  const m = SPLIT.exec(flat);
  return m && m[2] !== m[4] ? `\\int ${m[1]!.trim() || 1}\\,d${m[2]}=\\int ${m[3]!.trim() || 1}\\,d${m[4]}` : flat;
}

export function parseLatex(src: string): ExprNode {
  return new Parser(tokenize(plainDifferentials(plainPrimes(src)))).parse();
}
