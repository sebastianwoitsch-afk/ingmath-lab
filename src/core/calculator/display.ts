/** Anzeige des Rechners: exakt (Bruch, Wurzel, π), dezimal, gemischt, Technik-Schreibweise, Grad-Minuten-Sekunden, Primfaktoren. */
import * as Q from '../math/rational';
import type { Rational } from '../math/types';
import { asInteger, asRational, type Num } from './exact';

export interface NumberFormat {
  readonly kind: 'norm' | 'fix' | 'sci';
  /** Norm 1/2, Nachkommastellen bei Fix, geltende Stellen bei Sci (0 = 10). */
  readonly n: number;
}
const comma = (s: string): string => s.replace('.', '{,}');
const power10 = (m: string, e: number): string => (e === 0 ? comma(m) : `${comma(m)}\\times10^{${e}}`);
const trim = (s: string): string => (s.includes('.') ? s.replace(/\.?0+$/, '') : s);

/** Höchstens zehn geltende Stellen. */
export function decimalLatex(v: number, f: NumberFormat): string {
  if (f.kind === 'sci') {
    const [m, e] = v.toExponential((f.n || 10) - 1).split('e') as [string, string];
    return `${comma(m)}\\times10^{${Number(e)}}`;
  }
  if (v === 0) return f.kind === 'fix' ? comma((0).toFixed(f.n)) : '0';
  const a = Math.abs(v);
  if (f.kind === 'fix' && a < 1e10) return comma(v.toFixed(Math.min(f.n, Math.max(0, 9 - Math.floor(Math.log10(Math.max(a, 1)))))));
  const r = Number(v.toPrecision(10));
  const small = f.kind === 'norm' && f.n === 1 ? 1e-2 : 1e-9;
  if (Math.abs(r) >= 1e10 || Math.abs(r) < small) {
    const [m, e] = v.toExponential(9).split('e') as [string, string];
    return power10(trim(m), Number(e));
  }
  // zehn geltende Stellen; bei Norm 2 höchstens zehn Nachkommastellen
  const places = 9 - Math.floor(Math.log10(Math.abs(r)));
  return comma(trim(r.toFixed(f.n === 2 ? Math.min(10, places) : places)));
}

const digits = (q: Rational): number => String(Math.abs(q.num)).length + (q.den > 1 ? String(q.den).length + 1 : 0);
const fraction = (n: number, d: number, tail = ''): string => {
  const a = Math.abs(n);
  const top = `${a === 1 && tail ? '' : a}${tail}`;
  return `${n < 0 ? '-' : ''}${d === 1 ? top : `\\frac{${top}}{${d}}`}`;
};
/** Exakte Form oder undefined, wenn sie nicht in die Anzeige passt (dann zeigt auch das Gerät dezimal). */
export function exactLatex(a: Num, mixed = false): string | undefined {
  if (!a.x) return undefined;
  const ks = Object.keys(a.x).sort((p, q) => (p === '1' ? -1 : q === '1' ? 1 : Number(p) - Number(q)));
  if (ks.length === 0) return '0';
  const q = asRational(a);
  if (q) {
    if (digits(q) > 10) return undefined;
    const whole = Math.floor(Math.abs(q.num) / q.den);
    if (mixed && q.den > 1 && whole) return `${q.num < 0 ? '-' : ''}${whole}\\,\\frac{${Math.abs(q.num) % q.den}}{${q.den}}`;
    return fraction(q.num, q.den);
  }
  if (ks.length === 1 && ks[0] === 'pi') {
    const p = a.x.pi!;
    if (digits(p) > 8) return undefined;
    return p.den === 1 ? fraction(p.num, 1, '\\pi') : `${p.num < 0 ? '-' : ''}\\frac{${Math.abs(p.num)}}{${p.den}}\\pi`;
  }
  if (ks.length > 2 || ks.includes('pi')) return undefined;
  const den = ks.reduce((d, k) => (d * a.x![k]!.den) / Q.gcd(d, a.x![k]!.den), 1);
  const parts = ks.map((k) => ({ k, n: (a.x![k]!.num * den) / a.x![k]!.den }));
  if (den >= 100 || parts.some((p) => Math.abs(p.n) >= 100 || (p.k !== '1' && Number(p.k) >= 1000))) return undefined;
  // positiver Teil zuerst: √6 − √2 statt −√2 + √6
  if (parts[0]!.n < 0 && parts[1] && parts[1].n > 0) parts.reverse();
  const top = parts.map((p, i) => { const s = fraction(p.n, 1, p.k === '1' ? '' : `\\sqrt{${p.k}}`); return i && p.n > 0 ? `+${s}` : s; }).join('');
  if (parts.length === 1) return fraction(parts[0]!.n, den, parts[0]!.k === '1' ? '' : `\\sqrt{${parts[0]!.k}}`);
  return den === 1 ? top : `\\frac{${top}}{${den}}`;
}
/** Gibt es außer der Dezimalzahl noch eine andere Form? */
export const hasExactForm = (a: Num): boolean => { const e = exactLatex(a); return e !== undefined && !/^-?\d+$/.test(e); };

/** Zehnerpotenz mit durch 3 teilbarer Hochzahl. */
export const engStart = (v: number): number => (v === 0 ? 0 : Math.floor(Math.floor(Math.log10(Math.abs(v)) + 1e-12) / 3) * 3);
export const engLatex = (v: number, e: number): string => `${comma(trim((v / 10 ** e).toPrecision(10)).replace(/\.$/, ''))}\\times10^{${e}}`;

export function dmsLatex(v: number): string {
  const t = Math.round(Math.abs(v) * 3600 * 100) / 100;
  const [g, m] = [Math.floor(t / 3600), Math.floor((t % 3600) / 60)];
  return `${v < 0 ? '-' : ''}${g}^{\\circ}${m}'${comma(String(Number((t - g * 3600 - m * 60).toFixed(2))))}''`;
}

/** Primfaktorzerlegung einer natürlichen Zahl mit höchstens zehn Stellen. */
export function factorLatex(a: Num): string | undefined {
  let n = asInteger(a);
  if (n === undefined || n < 1 || n >= 1e10) return undefined;
  if (n === 1) return '1';
  const out: string[] = [];
  for (let p = 2; p * p <= n; p++) {
    let e = 0;
    while (n % p === 0) { n /= p; e++; }
    if (e) out.push(e > 1 ? `${p}^{${e}}` : String(p));
  }
  if (n > 1) out.push(String(n));
  return out.join('\\times ');
}
