/** Schema „Formel schälen“ (p31): Formel einlesen und die gesuchte Größe von außen nach innen freilegen. */
import { line, show, sup, type Raw, type Scheme, type SchemeStep } from './scheme-kit';

export type Node =
  | { readonly k: 'num'; readonly v: number }
  | { readonly k: 'var'; readonly n: string }
  | { readonly k: 'add'; readonly ts: readonly { readonly minus: boolean; readonly n: Node }[] }
  | { readonly k: 'mul'; readonly up: readonly Node[]; readonly down: readonly Node[] }
  | { readonly k: 'pow'; readonly b: Node; readonly e: number }
  | { readonly k: 'root'; readonly b: Node; readonly e: number };

const isOne = (n: Node) => n.k === 'num' && n.v === 1;
/** Produkt und Quotient, flach und ohne überflüssige Einsen. */
export const mul = (up: readonly Node[], down: readonly Node[] = []): Node => {
  const [u, d]: [Node[], Node[]] = [[], []];
  const put = (n: Node, top: Node[], bottom: Node[]) => {
    if (n.k === 'mul') {
      n.up.forEach((x) => put(x, top, bottom));
      n.down.forEach((x) => put(x, bottom, top));
    } else if (!isOne(n)) top.push(n);
  };
  up.forEach((n) => put(n, u, d));
  down.forEach((n) => put(n, d, u));
  // Zahlen nach vorn
  const sort = (xs: Node[]) => [...xs.filter((x) => x.k === 'num'), ...xs.filter((x) => x.k !== 'num')];
  return d.length ? { k: 'mul', up: sort(u), down: sort(d) } : u.length === 1 ? u[0]! : u.length ? { k: 'mul', up: sort(u), down: [] } : { k: 'num', v: 1 };
};
const add = (...ts: { minus: boolean; n: Node }[]): Node => {
  const flat = ts.flatMap((t) => (t.n.k === 'add' ? t.n.ts.map((x) => ({ minus: x.minus !== t.minus, n: x.n })) : [t]));
  // Plus nach vorn, damit keine Seite mit Minus beginnt
  const i = flat.findIndex((t) => !t.minus);
  const s = i > 0 ? [flat[i]!, ...flat.slice(0, i), ...flat.slice(i + 1)] : flat;
  return s.length === 1 && !s[0]!.minus ? s[0]!.n : { k: 'add', ts: s };
};
const plus = (n: Node) => ({ minus: false, n });
const minus = (n: Node) => ({ minus: true, n });

export const has = (n: Node, x: string): number =>
  n.k === 'var' ? Number(n.n === x) : n.k === 'num' ? 0 : n.k === 'add' ? n.ts.reduce((s, t) => s + has(t.n, x), 0) : n.k === 'mul' ? [...n.up, ...n.down].reduce((s, t) => s + has(t, x), 0) : has(n.b, x);

/* ---------- Schreibweise ---------- */
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const name = (n: string): string => n.replace(/\d/g, (d) => SUB[Number(d)]!);
export function text(n: Node, tight = false): string {
  const wrap = (s: string) => (tight ? `(${s})` : s);
  if (n.k === 'num') return show(n.v);
  if (n.k === 'var') return name(n.n);
  if (n.k === 'add') return wrap(n.ts.map((t, i) => `${i ? (t.minus ? ' − ' : ' + ') : t.minus ? '−' : ''}${text(t.n, t.minus && t.n.k === 'add')}`).join(''));
  if (n.k === 'mul') {
    const side = (xs: readonly Node[]) => (xs.length ? xs.map((x) => text(x, true)).join(' · ') : '1');
    return wrap(n.down.length ? `${side(n.up)} : ${n.down.length > 1 ? `(${side(n.down)})` : side(n.down)}` : side(n.up));
  }
  const b = text(n.b, true);
  return n.k === 'pow' ? `${n.b.k === 'root' ? `(${b})` : b}${sup(n.e)}` : `${n.e === 2 ? '√' : `${sup(n.e)}√`}${n.b.k === 'var' || n.b.k === 'num' ? b : b.startsWith('(') ? b : `(${b})`}`;
}
const GREEK: Record<string, string> = { α: '\\alpha', β: '\\beta', γ: '\\gamma', δ: '\\delta', ε: '\\varepsilon', η: '\\eta', λ: '\\lambda', μ: '\\mu', µ: '\\mu', π: '\\pi', ρ: '\\rho', σ: '\\sigma', τ: '\\tau', φ: '\\varphi', ω: '\\omega', Δ: '\\Delta', Ω: '\\Omega' };
export function latex(n: Node, tight = false): string {
  const wrap = (s: string) => (tight ? `\\left(${s}\\right)` : s);
  if (n.k === 'num') return show(n.v).replace(',', '{,}').replace('−', '-');
  if (n.k === 'var') return n.n.replace(/^(.)(\d+)?$/, (_a, c: string, d: string | undefined) => `${GREEK[c] ?? c}${d ? `_{${d}}` : ''}`);
  if (n.k === 'add') return wrap(n.ts.map((t, i) => `${t.minus ? '-' : i ? '+' : ''}${latex(t.n, t.minus && t.n.k === 'add')}`).join(''));
  if (n.k === 'mul') {
    const side = (xs: readonly Node[]) => (xs.length ? xs.map((x) => latex(x, xs.length > 1 && x.k === 'add')).join('\\cdot ') : '1');
    return n.down.length ? `\\frac{${side(n.up)}}{${side(n.down)}}` : side(n.up);
  }
  return n.k === 'pow' ? `${n.b.k === 'var' || n.b.k === 'num' ? latex(n.b) : `\\left(${latex(n.b)}\\right)`}^{${n.e}}` : `\\sqrt${n.e === 2 ? '' : `[${n.e}]`}{${latex(n.b)}}`;
}
export function value(n: Node, at: Readonly<Record<string, number>>): number {
  if (n.k === 'num') return n.v;
  if (n.k === 'var') return at[n.n]!;
  if (n.k === 'add') return n.ts.reduce((s, t) => s + (t.minus ? -1 : 1) * value(t.n, at), 0);
  if (n.k === 'mul') return n.up.reduce((p, x) => p * value(x, at), 1) / n.down.reduce((p, x) => p * value(x, at), 1);
  return value(n.b, at) ** (n.k === 'pow' ? n.e : 1 / n.e);
}

/* ---------- Einlesen ---------- */
const clean = (s: string): string =>
  s
    .replace(/\s/g, '')
    .replace(/[−–]/g, '-')
    .replace(/[·×]/g, '*')
    .replace(/[:÷]/g, '/')
    .replace(/_\{?(\d+)\}?/g, '$1')
    .replace(/[₀-₉]/g, (c) => String(SUB.indexOf(c)))
    .replace(/[²³⁴]/g, (c) => `^${'²³⁴'.indexOf(c) + 2}`)
    .replace(/sqrt|wurzel/gi, '√');

class Unreadable extends Error {}
/** Eine Seite der Formel lesen. Mal darf fehlen: mgh ist m · g · h. */
function read(src: string): Node {
  let i = 0;
  const sum = (): Node => {
    if (src[i] === '-') throw new Unreadable('Beginn eine Seite bitte nicht mit einem Minus. Schreib zum Beispiel b − a statt −a + b.');
    const ts = [plus(product())];
    while (src[i] === '+' || src[i] === '-') ts.push(src[i++] === '-' ? minus(product()) : plus(product()));
    return ts.length > 1 ? { k: 'add', ts } : ts[0]!.n;
  };
  const product = (): Node => {
    const [up, down]: [Node[], Node[]] = [[power()], []];
    for (;;) {
      if (src[i] === '*') i++, up.push(power());
      else if (src[i] === '/') i++, down.push(power());
      else if (i < src.length && /[^+\-*/^)=]/.test(src[i]!)) up.push(power());
      else return mul(up, down);
    }
  };
  const power = (): Node => {
    const b = atom();
    if (src[i] !== '^') return b;
    const m = /^\^\(?(\d+)\)?/.exec(src.slice(i));
    if (!m || Number(m[1]) < 2) throw new Unreadable('Als Hochzahl geht hier nur eine ganze Zahl ab 2.');
    i += m[0].length;
    return { k: 'pow', b, e: Number(m[1]) };
  };
  const atom = (): Node => {
    const c = src[i];
    if (c === undefined) throw new Unreadable('Am Ende einer Seite fehlt etwas.');
    if (c === '√') {
      i++;
      return { k: 'root', b: atom(), e: 2 };
    }
    if (c === '(') {
      i++;
      const n = sum();
      if (src[i++] !== ')') throw new Unreadable('Eine Klammer ist noch offen.');
      return n;
    }
    const m = /^\d+(?:[.,]\d+)?/.exec(src.slice(i));
    if (m) {
      i += m[0].length;
      return { k: 'num', v: Number(m[0].replace(',', '.')) };
    }
    const w = /^\p{L}\d*/u.exec(src.slice(i));
    if (!w) throw new Unreadable(`„${c}“ steht an einer Stelle, an der ein Buchstabe oder eine Zahl fehlt.`);
    i += w[0].length;
    return { k: 'var', n: w[0].replace('µ', 'μ') };
  };
  const n = sum();
  if (i < src.length) throw new Unreadable(src[i] === ')' ? 'Eine Klammer geht zu, die nie aufging.' : `Mit „${src[i]}“ kann das Schema nichts anfangen.`);
  return n;
}
export function readFormula(v: Raw): { left: Node; right: Node; x: string } | string {
  const x = clean(v.x ?? '').replace('µ', 'μ');
  if (!/^\p{L}\d*$/u.test(x)) return 'Trag als gesuchte Größe einen Buchstaben ein, zum Beispiel t oder U0.';
  const sides = clean(v.f ?? '').split('=');
  if (sides.length !== 2 || !sides[0] || !sides[1]) return 'Die Formel braucht genau ein Gleichheitszeichen und zwei Seiten.';
  try {
    const [left, right] = sides.map(read) as [Node, Node];
    const n = has(left, x) + has(right, x);
    if (!n) return `${name(x)} kommt in der Formel nicht vor. Achte auf Groß und Klein.`;
    if (n > 1) return `${name(x)} kommt mehrmals vor. Dann musst du erst zusammenfassen oder ausklammern.`;
    return (left.k === 'var' && left.n === x) || (right.k === 'var' && right.n === x) ? `${name(x)} steht schon allein.` : { left, right, x };
  } catch (e) {
    if (e instanceof Unreadable) return e.message;
    throw e;
  }
}

/* ---------- Schälen ---------- */
interface Layer {
  /** Was außen um die gesuchte Größe steht. */
  readonly label: string;
  /** Die Seite mit der gesuchten Größe vor dem Schritt. */
  readonly side: Node;
  readonly inner: Node;
  readonly other: Node;
  readonly wrong: readonly Node[];
  readonly tip: string;
}
export function peel(v: Raw): { layers: Layer[]; x: string; end: Node } {
  const f = readFormula(v) as { left: Node; right: Node; x: string };
  const { x } = f;
  let [side, other] = has(f.left, x) ? [f.left, f.right] : [f.right, f.left];
  const layers: Layer[] = [];
  while (side.k !== 'var') {
    const before = side;
    let next: Omit<Layer, 'side'>;
    if (side.k === 'add') {
      const i = side.ts.findIndex((t) => has(t.n, x));
      const mine = side.ts[i]!;
      const rest = add(...side.ts.filter((_, j) => j !== i));
      const lone = side.ts.length === 2 ? side.ts[1 - i]! : undefined;
      if (mine.minus) next = { label: `${text(rest)} − …`, inner: mine.n, other: add(plus(rest), minus(other)), wrong: [add(plus(other), minus(rest)), add(plus(other), plus(rest))], tip: `Von ${text(rest)} wird etwas abgezogen. Bring den abgezogenen Teil auf die andere Seite, dann bleibt er positiv.` };
      else if (lone?.minus) next = { label: `− ${text(lone.n, true)}`, inner: mine.n, other: add(plus(other), plus(lone.n)), wrong: [add(plus(other), minus(lone.n)), mul([other, lone.n])], tip: 'Minus nimmst du mit Plus zurück.' };
      else next = { label: `+ ${text(rest, side.ts.length > 2)}`, inner: mine.n, other: add(plus(other), minus(rest)), wrong: [add(plus(other), plus(rest)), mul([other], [rest])], tip: 'Plus nimmst du mit Minus zurück.' };
    } else if (side.k === 'mul') {
      const above = side.up.some((n) => has(n, x));
      const mine = (above ? side.up : side.down).find((n) => has(n, x))!;
      const [up, down] = [side.up.filter((n) => n !== mine), side.down.filter((n) => n !== mine)];
      if (above) {
        const k = mul(up, down);
        const label = [up.length ? `· ${up.map((n) => text(n, true)).join(' · ')}` : '', down.length ? `: ${down.length > 1 ? `(${text(mul(down))})` : text(down[0]!, true)}` : ''].filter(Boolean).join(' ');
        next = { label, inner: mine, other: mul([other, ...down], up), wrong: [mul([other, ...up], down), add(plus(other), minus(k))], tip: down.length ? 'Mal nimmst du mit Geteilt zurück, Geteilt mit Mal.' : 'Mal nimmst du mit Geteilt zurück.' };
      } else {
        const top = mul(up);
        next = { label: `${text(top, true)} : …`, inner: mine, other: mul([top], [other, ...down]), wrong: [mul([other], [top, ...down]), mul([other, top], down)], tip: 'Die gesuchte Größe steht im Nenner. Nimm beide Seiten mit ihr mal und teil dann durch die andere Seite.' };
      }
    } else if (side.k === 'pow') next = { label: `hoch ${side.e}`, inner: side.b, other: { k: 'root', b: other, e: side.e }, wrong: [mul([other], [{ k: 'num', v: side.e }]), { k: 'pow', b: other, e: side.e }], tip: 'Eine Potenz nimmst du mit der Wurzel zurück.' };
    else if (side.k === 'root') next = { label: 'die Wurzel', inner: side.b, other: { k: 'pow', b: other, e: side.e }, wrong: [{ k: 'root', b: other, e: side.e }, mul([{ k: 'num', v: 2 }, other])], tip: 'Eine Wurzel nimmst du mit Quadrieren zurück, und zwar für die ganze Seite.' };
    else throw new Error('unlesbar');
    layers.push({ ...next, side: before });
    [side, other] = [next.inner, next.other];
  }
  return { layers, x, end: other };
}
/** Feste, aber nicht erratbare Reihenfolge der Antworten. */
const mix = (xs: readonly string[]): string[] => [...new Set(xs)].sort((a, b) => a.length - b.length || (a < b ? -1 : 1));

export const FORMULA: readonly Scheme[] = [
  {
    id: 'peel',
    title: 'Formel schälen',
    icon: '🧅',
    district: 'eq',
    price: 800,
    works: 'Formeln, in denen die gesuchte Größe nur einmal vorkommt',
    drawback: 'kommt sie zweimal vor, musst du erst ausklammern',
    faster: 'Bei reinen Produkten wie U = R · I teilst du in einem Schritt durch alles, was stört.',
    skills: ['eq.formulas'],
    form: 'Eine Formel mit Buchstaben, zum Beispiel v = v0 + a·t. Alle Größen sind positiv.',
    inputs: [
      { key: 'f', label: 'Formel (Hochzahl als ^2, Wurzel als √ oder wurzel)', example: 'v = v0 + a·t', text: true, letters: true },
      { key: 'x', label: 'gesucht', example: 't', text: true, letters: true },
    ],
    problem(v) {
      const f = readFormula(v);
      return typeof f === 'string' ? f : peel(v).layers.length > 8 ? 'Diese Formel ist zu verschachtelt für das Schema.' : undefined;
    },
    next(v, done) {
      const { layers, x } = peel(v);
      const steps = layers.flatMap((l, i): SchemeStep[] => {
        const open = layers.slice(i).map((y) => y.label);
        const want = text(l.other);
        const wrong = l.wrong.map((n) => text(n)).filter((t) => t !== want);
        return [
          ...(new Set(open).size > 1 ? [{ ask: `${text(l.side)}: Was steht ganz außen um ${name(x)}?`, want: l.label, options: mix(open), tip: 'Setz in Gedanken eine Zahl für die gesuchte Größe ein. Außen steht, was du zuletzt rechnest.' }] : []),
          { ask: `Nimm „${l.label}“ weg. Dann bleibt ${text(l.inner)} = …`, want, options: mix([want, ...wrong]), tip: l.tip },
        ];
      });
      return line(steps, done.length);
    },
    result(v) {
      const { x, end } = peel(v);
      return `\\(${latex({ k: 'var', n: x })}=${latex(end)}\\)`;
    },
  },
];
