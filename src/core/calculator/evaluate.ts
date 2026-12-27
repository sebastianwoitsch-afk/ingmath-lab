/**
 * Wertet eine Eingabezeile aus, in der Rangfolge des fx-87DE X:
 * Klammern, Funktionen → Hochzahl, !, % → Vorzeichen → weggelassenes Mal → nPr, nCr → ×, ÷ → +, −.
 * Deshalb ist 6 ÷ 2(1 + 2) hier 1 und nicht 9, wie auf dem Gerät.
 */
import { fromDecimalString } from '../math/rational';
import { CalcError, PI, abs, add, arc, choose, div, factorial, float, hyper, int, log, mul, neg, pow, rational, root, trig, asInteger, type AngleUnit, type Num, type TrigName } from './exact';

export const MEMORIES = ['A', 'B', 'C', 'D', 'E', 'F', 'M', 'x', 'y'] as const;
export type MemoryName = (typeof MEMORIES)[number];
export interface CalcEnv {
  readonly unit: AngleUnit;
  readonly ans: Num;
  readonly memory: Partial<Readonly<Record<MemoryName, Num>>>;
}

/** Schreibweisen von MathLive vereinheitlichen. Das kleine „·10^“ der Taste ×10ˣ bekommt ein eigenes Zeichen. */
const tidy = (latex: string): string =>
  latex
    .replace(/\\(?:left|right|displaystyle|,|;|!|:|quad|limits)(?![a-zA-Z])/g, '')
    .replace(/\\operatorname\{\\mathrm\{([A-Za-z]+)\}\}/g, '\\operatorname{$1}')
    .replace(/\\(?:mathrm|operatorname|text)\{Ans\}/g, '@')
    .replace(/\\(?:mathbf|operatorname)\{([PC])\}/g, (_, c: string) => (c === 'P' ? '§' : '$'))
    .replace(/\\(?:lvert|rvert|vert|mid)(?![a-zA-Z])/g, '|')
    .replace(/\\exponentialE(?![a-zA-Z])/g, 'e')
    .replace(/\\lparen/g, '(').replace(/\\rparen/g, ')')
    .replace(/\\cdot\s*10\s*\^/g, '~')
    .replace(/\\arcsin/g, '\\sin^{-1}').replace(/\\arccos/g, '\\cos^{-1}').replace(/\\arctan/g, '\\tan^{-1}')
    .replace(/\\dfrac|\\tfrac/g, '\\frac')
    .replace(/\{,\}/g, '.').replace(/,/g, '.')
    .replace(/\s+(?![a-zA-Z])/g, '');

/** Speicher, die in der Eingabe vorkommen (für CALC). */
export function memoriesIn(latex: string): MemoryName[] {
  const rest = tidy(latex).replace(/\\[a-zA-Z]+/g, ' ');
  return MEMORIES.filter((m) => rest.includes(m));
}

export function evaluateLine(latex: string, env: CalcEnv): Num {
  const s = tidy(latex);
  let i = 0;
  const syntax = (): never => { throw new CalcError('Syntax ERROR'); };
  const skip = (): void => { while (s[i] === ' ') i++; };
  const at = (t: string): boolean => { skip(); return s.startsWith(t, i); };
  const eat = (t: string): boolean => (at(t) ? ((i += t.length), true) : false);
  const cmd = (t: string): boolean => at(t) && !/[a-zA-Z]/.test(s[i + t.length] ?? '');
  const eatCmd = (t: string): boolean => (cmd(t) ? ((i += t.length), true) : false);

  /** {…} oder ein einzelnes Zeichen, wie in \frac12. */
  function group(): Num {
    if (eat('{')) {
      const v = sum();
      return eat('}') ? v : syntax();
    }
    skip();
    if (/\d/.test(s[i] ?? '')) return int(Number(s[i++]));
    return atom();
  }
  function sum(): Num {
    let v = product();
    for (;;) {
      if (eat('+')) v = add(v, product());
      else if (eat('-')) v = add(v, neg(product()));
      else return v;
    }
  }
  function product(): Num {
    let v = combi();
    for (;;) {
      if (eatCmd('\\times') || eatCmd('\\cdot') || eat('*')) v = mul(v, combi());
      else if (eatCmd('\\div') || eat('/') || eat(':')) v = div(v, combi());
      else return v;
    }
  }
  function combi(): Num {
    let v = implied();
    for (;;) {
      if (eat('§')) v = choose(v, implied(), true);
      else if (eat('$')) v = choose(v, implied(), false);
      else return v;
    }
  }
  const starts = (): boolean => { skip(); return /[\d.(|@A-FMxyeπ\\{]/.test(s[i] ?? '') && !cmd('\\times') && !cmd('\\cdot') && !cmd('\\div') && !at('\\%') && !(bars > 0 && at('|')); };
  function implied(): Num {
    let v = signed();
    while (starts()) v = mul(v, power());
    return v;
  }
  function signed(): Num {
    if (eat('-')) return neg(signed());
    if (eat('+')) return signed();
    return power();
  }
  function power(): Num {
    let v = atom();
    for (;;) {
      if (eat('^')) v = pow(v, group());
      else if (eat('!')) v = factorial(v);
      else if (eat('\\%') || eat('%')) v = div(v, int(100));
      else if (eat('~')) v = mul(v, pow(int(10), group()));
      else return v;
    }
  }
  let bars = 0;
  /** Argument in Klammern; die letzte schließende Klammer darf am Zeilenende fehlen. */
  function inParens(): Num {
    if (!eat('(')) return syntax();
    const outer = bars;
    bars = 0;
    const v = sum();
    bars = outer;
    skip();
    if (!eat(')') && i < s.length) syntax();
    return v;
  }
  function fn(names: readonly string[]): string | undefined {
    return names.find((n) => eatCmd(`\\${n}`));
  }
  function inverse(): boolean {
    for (const p of ['^{-1}', '^{\\-1}']) if (eat(p)) return true;
    return false;
  }
  function atom(): Num {
    skip();
    const number = /^(?:\d+\.?\d*|\.\d+)/.exec(s.slice(i))?.[0];
    if (number) {
      i += number.length;
      try {
        const q = fromDecimalString(number.replace(/\.$/, '').replace(/^\./, '0.'));
        if (q) return rational(q);
      } catch { /* zu viele Stellen für exakt */ }
      return float(Number(number));
    }
    if (at('(')) return inParens();
    if (at('{')) return group();
    if (at('|')) {
      i++;
      bars++;
      const v = sum();
      bars--;
      return eat('|') ? abs(v) : syntax();
    }
    if (eat('@')) return env.ans;
    if (eatCmd('\\pi')) return PI;
    if (eatCmd('\\frac')) {
      const a = group();
      return div(a, group());
    }
    if (eatCmd('\\sqrt')) {
      if (!eat('[')) return root(group());
      const k = sum();
      if (!eat(']')) syntax();
      const a = group();
      const n = asInteger(k);
      return n !== undefined ? root(a, n) : k.v === 0 ? syntax() : pow(a, div(int(1), k));
    }
    const h = fn(['sinh', 'cosh', 'tanh']);
    if (h) return inverse() ? hyper(`a${h}` as 'asinh', inParens()) : hyper(h as 'sinh', inParens());
    const t = fn(['sin', 'cos', 'tan']) as TrigName | undefined;
    if (t) return inverse() ? arc(t, inParens(), env.unit) : trig(t, inParens(), env.unit);
    if (eatCmd('\\ln')) return log(inParens());
    if (eatCmd('\\log')) {
      // Leere Basis gilt als 10
      const base = eat('_') ? (eat('{\\placeholder{}}') || eat('{}') ? int(10) : group()) : int(10);
      return log(inParens(), base);
    }
    const c = s[i];
    if (c === 'e') {
      i++;
      return float(Math.E);
    }
    if (c && (MEMORIES as readonly string[]).includes(c)) {
      i++;
      return env.memory[c as MemoryName] ?? int(0);
    }
    return syntax();
  }

  const v = sum();
  skip();
  return i === s.length ? v : syntax();
}
