/** Rechenhilfe „Mitte und Abstand“ für quadratische Terme, geteilt von den Vieta-Regeln der Module. */
import * as Q from '../../math/rational';
import type { Rational } from '../../math/types';

const dec = (q: Rational): string => String(q.num / q.den).replace('.', ',').replace('-', '−');
/** Mitte und Abstand für x² + px + q: die zwei Zahlen ausrechnen statt raten. */
export function middleAid(p: Rational, q: Rational): string {
  const m = Q.div(Q.neg(p), Q.rat(2))!;
  return `Ohne Raten: Die Mitte der beiden Nullstellen ist ${dec(m)}. Für ihren Abstand d zur Mitte gilt d² = ${m.num < 0 ? `(${dec(m)})` : dec(m)}² ${q.num < 0 ? `+ ${dec(Q.neg(q))}` : `− ${dec(q)}`}.`;
}
