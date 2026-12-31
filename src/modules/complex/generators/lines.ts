/** Zeile für Zeile: Rechnen mit i, Teilen, quadratische Gleichungen. */
import { cxBug as B, cxGen, cxSkill } from '../ids';
import { ALL, equationCore, equationLines, flip, nz, signed, type Spec, termCore, termLines, until, z, zp } from './common';

export const arithLines: Spec = {
  id: cxGen('arith-lines'), title: 'Mit i ausmultiplizieren', skills: [cxSkill('arith')], difficulties: ALL, provokes: [B('i-squared'), B('square-split')], ...termLines,
  makeCore(rng, d) {
    const n = (r: number) => nz(rng, -r, r);
    if (d === 1) return termCore(rng.chance(0.4) ? `${rng.int(2, 6)}i\\cdot ${zp(n(6), n(6))}` : `${zp(rng.int(1, 5), n(4))}\\cdot ${zp(rng.int(1, 5), n(4))}`);
    if (d === 2) { const [a, b] = [rng.int(1, 6), n(6)]; return termCore(rng.chance(0.6) ? `${zp(a, b)}^2` : `${zp(a, b)}\\cdot ${zp(a, -b)}`); }
    if (d === 3) return termCore(`${zp(n(6), n(5))}\\cdot ${zp(rng.int(1, 6), n(5))}${rng.chance(0.5) ? '+' : '-'}${zp(rng.int(1, 9), n(6))}`);
    if (d === 4) { const [p, r] = [rng.int(5, 40), rng.int(2, 6)]; return termCore(rng.chance(0.5) ? `${r}i^{${p}}${signed(n(9))}${signed(n(6), 'i')}` : `i^{${p}}\\cdot ${zp(rng.int(1, 6), n(6))}`); }
    return termCore(rng.chance(0.5) ? `${zp(rng.int(1, 3), n(3))}^3` : `${zp(rng.int(1, 4), n(3))}^2\\cdot ${zp(rng.int(1, 3), n(3))}`);
  },
};
export const divideLines: Spec = {
  id: cxGen('divide-lines'), title: 'Durch eine komplexe Zahl teilen', skills: [cxSkill('divide')], difficulties: ALL, provokes: [B('conj-below-only'), B('i-squared')], ...termLines,
  makeCore(rng, d) {
    const n = (r: number) => nz(rng, -r, r);
    const from = (c: number, e: number, a: number, b: number) => termCore(`\\frac{${z(a * c - b * e, a * e + b * c)}}{${z(c, e)}}`);
    if (d === 1) return until(() => { const [a, b, e] = [n(7), n(7), rng.pick([1, 2, 3])]; return b * e === 0 ? null : from(0, e, a, b); });
    if (d === 2) return until(() => { const [a, b] = [n(5), n(5)]; const [c, e] = [rng.int(1, 3), flip(rng) * rng.int(1, 3)]; return a * c - b * e === 0 || a * e + b * c === 0 ? null : from(c, e, a, b); });
    if (d === 3) return until(() => { const [c, e] = [rng.int(1, 4), flip(rng) * rng.int(1, 4)]; const r = rng.int(1, 12); return r % (c * c + e * e) === 0 ? null : termCore(`\\frac{${r}}{${z(c, e)}}`); });
    if (d === 4) return until(() => { const [c, e, a, b] = [rng.int(1, 4), n(4), n(9), n(9)]; const k = c * c + e * e; return (a * c + b * e) % k === 0 && (b * c - a * e) % k === 0 ? null : a * c + b * e === 0 || b * c - a * e === 0 ? null : termCore(`\\frac{${z(a, b)}}{${z(c, e)}}`); });
    return until(() => { const [c, e] = [rng.int(1, 3), n(3)]; const t = [n(3), n(3), rng.int(1, 3), n(3)] as const; return termCore(`\\frac{${zp(t[0], t[1])}\\cdot ${zp(t[2], t[3])}}{${z(c, e)}}`); });
  },
};
export const quadraticLines: Spec = {
  id: cxGen('quadratic-lines'), title: 'Quadratische Gleichung mit komplexen Lösungen', skills: [cxSkill('quadratic')], difficulties: ALL, provokes: [B('minus-lost')], ...equationLines,
  makeCore(rng, d) {
    const [h, w] = [nz(rng, -6, 6), rng.int(1, 9)];
    const norm = (a: number) => `${a === 1 ? '' : a}z^2${signed(-2 * h * a, 'z')}${signed((h * h + w * w) * a)}`;
    if (d === 1) { const v = rng.int(1, 15); const k = rng.chance(0.4) ? rng.int(2, 5) : 1; return equationCore(rng.chance(0.5) ? `${k === 1 ? '' : k}z^2+${k * v * v}=0` : `${k === 1 ? '' : k}z^2=-${k * v * v}`); }
    if (d === 2) return equationCore(`${norm(1)}=0`);
    if (d === 3) return equationCore(`${norm(rng.int(2, 4))}=0`);
    if (d === 4) return equationCore(`z^2=${2 * h}z-${h * h + w * w}`);
    // halbe Zahlen: (2z − u)² = −v²
    const [u, v] = [2 * nz(rng, -4, 4) + 1, 2 * rng.int(0, 4) + 1];
    return equationCore(`2z^2${signed(-2 * u, 'z')}${signed((u * u + v * v) / 2)}=0`);
  },
};
export const LINE_GENERATORS: readonly Spec[] = [arithLines, divideLines, quadraticLines];
