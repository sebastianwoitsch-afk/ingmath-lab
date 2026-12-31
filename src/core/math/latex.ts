/**
 * AST → LaTeX mit minimaler, korrekter Klammerung.
 * Wird für Rechenwege, Fehlererklärungen und Hinweise genutzt.
 */
import { isNum, isOp, isSym, key, type OpNode } from './ast';

const lessish = (n: ExprNode): n is OpNode => n.kind === 'op' && (n.op === 'Less' || n.op === 'LessEqual');
import type { ExprNode, Operator } from './types';

const P = { rel: 0, add: 1, neg: 1.5, mul: 2, frac: 3, pow: 4, atom: 10 } as const;

const GREEK = new Set([
  'alpha', 'beta', 'gamma', 'delta', 'epsilon', 'varepsilon', 'lambda', 'mu', 'omega', 'phi', 'varphi',
  'rho', 'sigma', 'tau', 'theta', 'eta', 'xi', 'nu', 'kappa', 'psi', 'Delta', 'Omega', 'Phi', 'Sigma',
]);

const REL: Partial<Record<Operator, string>> = {
  Equal: '=',
  NotEqual: '\\neq ',
  Less: '<',
  LessEqual: '\\le ',
  Greater: '>',
  GreaterEqual: '\\ge ',
  Approx: '\\approx ',
};

const FN: Partial<Record<Operator, string>> = { Ln: '\\ln', Sin: '\\sin', Cos: '\\cos', Tan: '\\tan', Sinh: '\\sinh', Cosh: '\\cosh', Tanh: '\\tanh', Arcsin: '\\arcsin', Arccos: '\\arccos', Arctan: '\\arctan' };

interface Printed {
  readonly s: string;
  readonly prec: number;
}

const paren = (s: string): string => `\\left(${s}\\right)`;
const wrap = (p: Printed, min: number): string => (p.prec < min ? paren(p.s) : p.s);

function symbol(name: string): string {
  // Gebundene Größen der Stochastik („P(A\cap B)“) sind bereits LaTeX
  if (name.includes('(')) return name;
  if (GREEK.has(name)) return `\\${name}`;
  if (name.length > 1 && !name.includes('_')) return `\\mathrm{${name}}`;
  return name;
}

/** Ist der Faktor ein negatives Literal bzw. Negate? → Produkt wird als „−…“ gedruckt. */
function negativeLead(n: ExprNode): ExprNode | undefined {
  if (isNum(n) && n.value.num < 0) return { kind: 'num', value: { num: -n.value.num, den: n.value.den } };
  if (isOp(n, 'Negate')) return n.args[0];
  return undefined;
}

/** Darf zwischen l und r der Malpunkt entfallen? (2x, ab, 3\sqrt{2}, x(y+1)) */
function implicitOk(l: ExprNode, r: ExprNode): boolean {
  const leftOk = isNum(l) ? l.value.den === 1 && Math.abs(l.value.num) !== 1 : isSym(l) || l.kind === 'const' || (isOp(l, 'Power') && !isNum(l.args[0]!));
  const rightStartsWithLetter =
    isSym(r) || r.kind === 'const' || (isOp(r, 'Derive') && isSym(r.args[0]!)) || isOp(r, 'Sqrt') || isOp(r, 'Root') || (isOp(r, 'Power') && (isSym(r.args[0]!) || r.args[0]!.kind === 'const'));
  if (isSym(l) && isSym(r) && (l.name.length > 1 || r.name.length > 1)) return false;
  return leftOk && rightStartsWithLetter;
}

/**
 * Dezimalanzeige: In Sachaufgaben mit Dezimalangaben (0,9 · 0,8; Tafelwerte 0,6296)
 * werden endliche Dezimalbrüche als Dezimalzahl gedruckt statt als Bruch.
 */
let decimalDisplay = false;
export function withDecimalDisplay<T>(on: boolean, fn: () => T): T {
  const prev = decimalDisplay;
  decimalDisplay = on;
  try {
    return fn();
  } finally {
    decimalDisplay = prev;
  }
}

function decimalOf(num: number, den: number): string | undefined {
  for (let d = 1; d <= 6; d++) {
    if (10 ** d % den !== 0) continue;
    const scaled = Math.abs(num) * (10 ** d / den);
    const s = String(scaled).padStart(d + 1, '0');
    return `${num < 0 ? '-' : ''}${s.slice(0, -d)}{,}${s.slice(-d)}`;
  }
  return undefined;
}

function print(n: ExprNode): Printed {
  switch (n.kind) {
    case 'num': {
      const { num, den } = n.value;
      if (decimalDisplay && den !== 1) {
        const d = decimalOf(num, den);
        if (d) return { s: d, prec: num < 0 ? P.neg : P.atom };
      }
      if (den === 1) return { s: String(num), prec: num < 0 ? P.neg : P.atom };
      const f = `\\frac{${Math.abs(num)}}{${den}}`;
      return num < 0 ? { s: `-${f}`, prec: P.neg } : { s: f, prec: P.frac };
    }
    case 'sym':
      return { s: symbol(n.name), prec: P.atom };
    case 'const':
      return { s: n.name === 'Pi' ? '\\pi' : 'e', prec: P.atom };
    case 'op':
      return printOp(n.op, n.args);
  }
}

function printOp(o: Operator, args: readonly ExprNode[]): Printed {
  const [a, b] = args as [ExprNode, ExprNode];
  const rel = REL[o];
  if (rel) return { s: `${print(a).s}${rel}${print(b).s}`, prec: P.rel };
  if (o === 'Or') return { s: args.map((x) => print(x).s).join('\\lor '), prec: P.rel - 0.5 };
  if (o === 'And') {
    // Doppelungleichung a < x < b, wenn die mittleren Terme übereinstimmen
    if (args.length === 2 && lessish(a) && lessish(b) && key(a.args[1]!) === key(b.args[0]!)) {
      return { s: `${print(a).s}${REL[b.op]!}${print(b.args[1]!).s}`, prec: P.rel };
    }
    return { s: args.map((x) => print(x).s).join('\\land '), prec: P.rel - 0.25 };
  }
  const fn = FN[o];
  if (fn) return { s: `${fn}${paren(print(a).s)}`, prec: P.atom };

  switch (o) {
    case 'Add': {
      let s = '';
      args.forEach((t, i) => {
        if (i === 0) return void (s = wrap(print(t), P.add));
        if (isOp(t, 'PlusMinus') || isOp(t, 'MinusPlus')) return void (s += `${t.op === 'PlusMinus' ? '\\pm' : '\\mp'} ${wrap(print(t.args[0]!), P.mul)}`);
        const lead = negativeLead(t) ?? (isOp(t, 'Multiply') ? negativeLeadProduct(t.args) : undefined);
        s += lead ? `-${wrap(print(lead), P.mul)}` : `+${wrap(print(t), P.add + 0.1)}`;
      });
      return { s, prec: P.add };
    }
    case 'Negate':
      return { s: `-${wrap(print(a), P.mul)}`, prec: P.neg };
    case 'PlusMinus':
      return { s: `\\pm ${wrap(print(a), P.mul)}`, prec: P.neg };
    case 'MinusPlus':
      return { s: `\\mp ${wrap(print(a), P.mul)}`, prec: P.neg };
    case 'Multiply': {
      const lead = negativeLeadProduct(args);
      if (lead) return { s: `-${wrap(print(lead), P.mul)}`, prec: P.neg };
      let s = wrap(print(a), P.mul);
      for (let i = 1; i < args.length; i++) {
        const f = args[i]!;
        const pf = print(f);
        // Zahl mal negative Zahl: 6·(−3) mit Malpunkt, sonst liest es sich wie minus
        const sep = implicitOk(args[i - 1]!, f) ? '' : pf.prec < P.mul && !(isNum(f) && isNum(args[i - 1]!)) ? '' : '\\cdot ';
        s += sep + wrap(pf, P.mul + 0.1);
      }
      return { s, prec: P.mul };
    }
    case 'Divide':
      return { s: `\\frac{${print(a).s}}{${print(b).s}}`, prec: P.frac };
    case 'Power': {
      // (ln x)² und (log x)² in Klammern; sin²(x) ist die übliche Schreibweise
      if (a.kind === 'op' && (a.op === 'Ln' || a.op === 'Log' || a.op === 'Phi')) return { s: `${paren(print(a).s)}^{${print(b).s}}`, prec: P.pow };
      if (a.kind === 'op' && FN[a.op]) return { s: `${FN[a.op]}^{${print(b).s}}${paren(print(a.args[0]!).s)}`, prec: P.atom };
      const base = print(a);
      const baseStr = base.prec <= P.pow || (isNum(a) && (a.value.den !== 1 || a.value.num < 0)) ? paren(base.s) : base.s;
      return { s: `${baseStr}^{${print(b).s}}`, prec: P.pow };
    }
    case 'Derive': {
      // (u)'' statt ((u)')'
      let u = a;
      let primes = "'";
      while (isOp(u, 'Derive')) {
        u = u.args[0]!;
        primes += "'";
      }
      // y' ist die gesuchte Funktion, da stören Klammern
      return { s: u.kind === 'sym' && /^y(_|$)/.test(u.name) ? (u.name === 'y' ? `y${primes}` : `y${primes}_{${u.name.slice(2)}}`) : `${paren(print(u).s)}${primes}`, prec: P.pow };
    }
    case 'Integral':
    case 'DefInt': {
      const range = o === 'DefInt' ? `_{${print(args[2]!).s}}^{${print(args[3]!).s}}` : '';
      const body = isNum(a) && a.value.num === 1 && a.value.den === 1 ? '1' : wrap(print(a), P.neg);
      return { s: `\\int${range || ' '}${body}\\,d${wrap(print(b), P.atom)}`, prec: P.frac };
    }
    case 'EvalAt':
      return { s: `\\left[${print(a).s}\\right]_{${print(args[2]!).s}}^{${print(args[3]!).s}}`, prec: P.atom };
    case 'Laplace':
    case 'InvLaplace':
      return { s: `\\mathcal{L}${o === 'Laplace' ? '' : '^{-1}'}\\left\\{${print(a).s}\\right\\}`, prec: P.atom };
    case 'Sqrt':
      return { s: `\\sqrt{${print(a).s}}`, prec: P.atom };
    case 'Apply':
      return { s: `${print(a).s}${paren(print(b).s)}`, prec: P.atom };
    case 'ApplyInverse':
      return { s: `${print(a).s}^{-1}${paren(print(b).s)}`, prec: P.atom };
    case 'Root':
      return { s: `\\sqrt[${print(b).s}]{${print(a).s}}`, prec: P.atom };
    case 'Abs':
      return { s: `\\left|${print(a).s}\\right|`, prec: P.atom };
    case 'Exp':
      return { s: `e^{${print(a).s}}`, prec: P.pow };
    case 'Log': {
      const base = isNum(b) && b.value.den === 1 && b.value.num === 10 ? '\\lg' : `\\log_{${print(b).s}}`;
      return { s: `${base}${paren(print(a).s)}`, prec: P.atom };
    }
    case 'Factorial': {
      const inner = print(a);
      return { s: `${inner.prec < P.atom || (isNum(a) && a.value.den !== 1) ? paren(inner.s) : inner.s}!`, prec: P.pow };
    }
    case 'Phi':
      return { s: `\\Phi\\left(${print(a).s}\\right)`, prec: P.atom };
    case 'Binomial':
      return { s: `\\binom{${print(a).s}}{${print(b).s}}`, prec: P.atom };
    case 'InBase': {
      // 47 in Basis 16 → 2F_{16}; Nicht-Ganzzahlen bleiben als Operator sichtbar
      if (isNum(a) && isNum(b) && a.value.den > 1 && a.value.num > 0) {
        const places = fractionPlaces(a.value.den, b.value.num);
        if (places !== undefined) {
          const all = ((a.value.num * b.value.num ** places) / a.value.den).toString(b.value.num).toUpperCase().padStart(places + 1, '0');
          const text = `${all.slice(0, -places)}{,}${all.slice(-places)}`;
          return { s: `${/[A-F]/.test(all) ? `\\mathrm{${text}}` : text}_{${b.value.num}}`, prec: P.atom };
        }
      }
      if (isNum(a) && isNum(b) && a.value.den === 1 && b.value.den === 1 && a.value.num >= 0) {
        // Hex-Buchstaben aufrecht (\mathrm), damit 2F nicht wie das Produkt 2·F aussieht
        const digits = a.value.num.toString(b.value.num).toUpperCase();
        return { s: `${/[A-F]/.test(digits) ? `\\mathrm{${digits}}` : digits}_{${b.value.num}}`, prec: P.atom };
      }
      return { s: `\\operatorname{InBase}${paren(`${print(a).s},${print(b).s}`)}`, prec: P.atom };
    }
    default:
      return { s: `\\operatorname{${o}}${paren(args.map((x) => print(x).s).join(','))}`, prec: P.atom };
  }
}

/** −2·x·y → liefert 2·x·y (als Multiply) zum Drucken mit führendem Minus. */
function negativeLeadProduct(args: readonly ExprNode[]): ExprNode | undefined {
  const first = args[0];
  if (!first || args.length < 2) return undefined;
  // (−3)·(−6): beide Klammern bleiben stehen
  if (isNum(first) && isNum(args[1]!) && args[1].value.num < 0) return undefined;
  const lead = negativeLead(first);
  if (!lead) return undefined;
  const rest = args.slice(1);
  if (isNum(lead) && lead.value.num === 1 && lead.value.den === 1) {
    return rest.length === 1 ? rest[0] : { kind: 'op', op: 'Multiply', args: rest };
  }
  return { kind: 'op', op: 'Multiply', args: [lead, ...rest] };
}

export const toLatex = (n: ExprNode): string => print(n).s;

/** Wie viele Nachkommastellen braucht ein Bruch mit diesem Nenner in der Basis? undefined = endet nicht. */
export function fractionPlaces(den: number, base: number): number | undefined {
  for (let k = 0; k <= 12; k++) if (base ** k % den === 0) return k;
  return undefined;
}
