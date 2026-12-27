/** Zeile für Zeile: Stammfunktionen und bestimmte Integrale. */
import { itBug as B, itGen, itSkill } from '../ids';
import { IT_BASIC, IT_DEFINITE, IT_LINEAR, IT_PARTIAL, IT_PARTS, substitutionStrategy } from '../rules';
import { ALL, anti, definiteCore, lead, lines, nz, poly, signed, type Spec } from './common';

const pw = (n: number): string => (n === 1 ? 'x' : `x^${n}`);

export const powerAnti: Spec = {
  id: itGen('power-anti'), title: 'Potenzen integrieren', skills: [itSkill('powers')], difficulties: ALL, provokes: [B('derived'), B('not-divided')],
  ...lines(IT_BASIC),
  makeCore(rng, d) {
    if (d === 1) { const n = rng.int(1, 7); return anti(lead(rng.chance(0.3) ? 1 : rng.pick([n + 1, 2 * (n + 1), rng.int(2, 9)]), pw(n))); }
    if (d === 2) { const n = rng.int(2, 5); return anti(`${lead(rng.pick([1, n + 1, 2 * n + 2]), pw(n))}${signed(nz(rng, -9, 9), 'x')}`); }
    if (d === 3) return anti(poly([3 * rng.int(1, 4), 2 * nz(rng, -5, 5), nz(rng, -9, 9)]));
    if (d === 4) { const n = rng.int(2, 4); return anti(`\\frac{${rng.int(1, 9)}}{x^${n}}${signed(2 * nz(rng, -4, 4), rng.chance(0.5) ? 'x' : '')}`, 'R+'); }
    return anti(`${lead(3 * rng.int(1, 4), '\\sqrt{x}')}${signed(nz(rng, -6, 6), 'x^2')}${rng.chance(0.5) ? `-\\frac{${rng.int(1, 6)}}{x^2}` : signed(nz(rng, -9, 9))}`, 'R+');
  },
};
const F = ['e^x', '\\sin(x)', '\\cos(x)'] as const;
const term = (k: number, i: number): string => (i === 3 ? `${k < 0 ? '-' : ''}\\frac{${Math.abs(k)}}{x}` : lead(k, F[i]!));
const plus = (k: number, i: number): string => (i === 3 ? `${k < 0 ? '-' : '+'}\\frac{${Math.abs(k)}}{x}` : signed(k, F[i]!));
export const elementaryAnti: Spec = {
  id: itGen('elementary-anti'), title: 'eˣ, 1/x, sin x und cos x integrieren', skills: [itSkill('elementary')], difficulties: ALL, provokes: [B('sine-sign'), B('low-integrated')],
  ...lines(IT_BASIC),
  makeCore(rng, d) {
    const [i, j] = rng.shuffle([0, 1, 2, 3]) as [number, number];
    const set = 'R+';
    if (d === 1) return anti(term(rng.int(1, 9), i), set);
    if (d === 2) return anti(`${term(rng.int(1, 9), i)}${plus(nz(rng, -9, 9), j)}`, set);
    if (d === 3) return anti(`${term(rng.int(1, 9), i)}${plus(nz(rng, -9, 9), j)}${signed(2 * nz(rng, -5, 5), 'x')}`, set);
    if (d === 4) return anti(`\\frac{${rng.int(1, 9)}}{x}-\\frac{${rng.int(1, 9)}}{x^2}${plus(nz(rng, -6, 6), rng.int(0, 2))}`, set);
    return anti(`\\frac{${term(rng.int(1, 9), rng.int(0, 2))}}{${rng.int(2, 7)}}${plus(nz(rng, -9, 9), 3)}+${lead(3 * rng.int(1, 3), '\\sqrt{x}')}`, set);
  },
};
export const definiteLines: Spec = {
  id: itGen('definite-value'), title: 'Bestimmte Integrale ausrechnen', skills: [itSkill('definite')], difficulties: ALL, provokes: [B('bounds-swapped'), B('lower-forgotten')],
  ...lines(IT_DEFINITE),
  makeCore(rng, d) {
    const a = rng.int(1, 3);
    const b = a + rng.int(1, 3);
    if (d === 1) return definiteCore(lead(rng.int(1, 9), rng.pick(['x', 'x^2'])), rng.int(0, 1), rng.int(2, 4));
    if (d === 2) return definiteCore(poly([2 * rng.int(1, 4), nz(rng, -6, 9)]), a, b);
    if (d === 3) return definiteCore(poly([3 * rng.int(1, 2), 2 * nz(rng, -4, 4), nz(rng, -6, 6)]), rng.int(-2, 0), rng.int(1, 3));
    if (d === 4)
      return rng.pick([
        () => definiteCore(`\\frac{${2 * rng.int(1, 9)}}{x^2}`, a, b),
        () => definiteCore(lead(rng.int(1, 9), '\\sin(x)'), 0, rng.pick(['\\pi', '\\frac{\\pi}{2}'])),
        () => definiteCore(lead(rng.int(1, 9), '\\cos(x)'), 0, '\\frac{\\pi}{2}'),
        () => definiteCore(`${rng.int(2, 9)}e^x`, 0, rng.int(1, 3)),
      ])();
    return rng.pick([
      () => definiteCore(`\\frac{${rng.int(2, 9)}}{x}${signed(nz(rng, -5, 5))}`, 1, rng.pick(['e', '2', '3'])),
      () => definiteCore(`${rng.int(2, 9)}e^x${signed(2 * nz(rng, -4, 4), 'x')}`, 0, rng.int(1, 2)),
      () => definiteCore(`${lead(3 * rng.int(1, 3), '\\sqrt{x}')}${signed(nz(rng, -5, 5))}`, rng.int(0, 1), rng.pick([4, 9])),
    ])();
  },
};
/** Äußere Funktion um ax + b. */
export const linearAnti: Spec = {
  id: itGen('linear-anti'), title: 'Klammer ax + b integrieren', skills: [itSkill('linear')], difficulties: ALL, provokes: [B('inner-forgotten'), B('inner-multiplied')],
  ...lines(IT_LINEAR),
  makeCore(rng, d) {
    const [a, b] = [rng.int(2, 6), nz(rng, -9, 9)];
    const u = poly([a, b]);
    if (d === 1) return anti(rng.pick([`e^{${a}x}`, `\\sin(${a}x)`, `\\cos(${a}x)`, `(${u})^${rng.int(2, 4)}`]));
    if (d === 2) return anti(rng.pick([`(${u})^${rng.int(2, 6)}`, `e^{${u}}`, `\\cos(${u})`, `\\sin(${u})`]));
    if (d === 3) return anti(rng.pick([`${rng.int(2, 9)}(${u})^${rng.int(2, 5)}`, `${a * rng.int(1, 3)}e^{-${a}x}`, `\\frac{${rng.int(1, 9)}}{${poly([a, Math.abs(b)])}}`]), 'R+');
    if (d === 4) return anti(rng.pick([`\\frac{${rng.int(1, 9)}}{(${poly([a, Math.abs(b)])})^${rng.int(2, 3)}}`, `\\sqrt{${poly([a, Math.abs(b)])}}`, `${rng.int(2, 9)}\\sin(${a}x)${signed(nz(rng, -6, 6), 'e^{-x}')}`]), 'R+');
    return anti(rng.pick([`\\frac{${rng.int(1, 9)}}{\\sqrt{${poly([a, Math.abs(b)])}}}`, `${rng.int(2, 9)}e^{-\\frac{x}{${a}}}${signed(nz(rng, -6, 6), `\\cos(${rng.int(2, 5)}x)`)}`, `(${poly([-a, b])})^${rng.int(2, 5)}`]), 'R+');
  },
};
export const substitutionAnti: Spec = {
  id: itGen('substitution-anti'), title: 'Mit u = … integrieren', skills: [itSkill('substitution')], difficulties: ALL, provokes: [B('du-factor')],
  ...lines([]),
  strategyFor: substitutionStrategy,
  makeCore(rng, d) {
    const c = rng.int(1, 9);
    const sq = `x^2${signed(c)}`;
    const make = (t: string, by: string) => anti(t, 'R+', { by, ask: `Integriere mit der Substitution \\(u=${by}\\). Am Ende soll wieder x dastehen, mit + C.` });
    const k = rng.int(2, 9);
    if (d === 1) return rng.pick([() => make(`2x\\cdot(${sq})^${rng.int(2, 6)}`, sq), () => make(`2x\\cdot e^{${sq}}`, sq), () => make(`3x^2\\cdot e^{x^3${signed(c)}}`, `x^3${signed(c)}`)])();
    if (d === 2) return rng.pick([() => make(`${2 * k}x\\cdot e^{${sq}}`, sq), () => make(`${2 * k}x\\cdot(${sq})^${rng.int(2, 5)}`, sq), () => make(`\\frac{2x}{${sq}}`, sq)])();
    if (d === 3) return rng.pick([() => make(`x\\cdot(${sq})^${rng.int(2, 6)}`, sq), () => make(`x\\cdot e^{-x^2${signed(c)}}`, `-x^2${signed(c)}`), () => make(`\\frac{${k}x}{${sq}}`, sq)])();
    if (d === 4) return rng.pick([() => make(`${k}x\\cdot\\sqrt{${sq}}`, sq), () => make(`${lead(rng.int(1, 9), `\\sin^${rng.int(2, 5)}(x)`)}\\cdot\\cos(x)`, '\\sin(x)'), () => make(`${lead(rng.int(1, 9), 'x^2')}\\cdot\\cos(x^3${signed(c)})`, `x^3${signed(c)}`)])();
    return rng.pick([() => make(`\\frac{${lead(rng.int(1, 9), '\\ln(x)')}}{x}`, '\\ln(x)'), () => make(`\\frac{${k}x}{\\sqrt{${sq}}}`, sq), () => make(`\\frac{${k}x}{(${sq})^${rng.int(2, 4)}}`, sq), () => make(`\\frac{${k}e^x}{e^x${signed(c)}}`, `e^x${signed(c)}`)])();
  },
};
export const partsAnti: Spec = {
  id: itGen('parts-anti'), title: 'Produkte integrieren', skills: [itSkill('parts')], difficulties: ALL, provokes: [B('product-single'), B('parts-sign')],
  ...lines(IT_PARTS),
  makeCore(rng, d) {
    const f = rng.pick(F);
    const a = rng.int(2, 5);
    if (d === 1) return anti(`${lead(rng.int(1, 9), 'x')}\\cdot ${f}`);
    if (d === 2) return anti(`(${poly([rng.int(1, 5), nz(rng, -9, 9)])})\\cdot ${f}`);
    if (d === 3) return anti(`${lead(rng.int(1, 6), 'x')}\\cdot ${rng.pick([`e^{-${a}x}`, `e^{${a}x}`, `\\cos(${a}x)`, `\\sin(${a}x)`])}`);
    if (d === 4) return anti(rng.chance(0.4) ? `${lead(rng.int(1, 9), rng.pick(['\\ln(x)', 'x\\cdot\\ln(x)', 'x^2\\cdot\\ln(x)']))}` : `(${poly([rng.int(2, 5), nz(rng, -6, 6)])})\\cdot e^{-${rng.pick(['', '2'])}x}`, 'R+');
    return anti(rng.chance(0.7) ? `${rng.chance(0.4) ? lead(rng.int(1, 5), 'x^2') : `(x^2${signed(nz(rng, -6, 6))})`}\\cdot ${f}` : `${lead(rng.int(1, 6), `x^${rng.int(3, 5)}`)}\\cdot\\ln(x)`, 'R+');
  },
};
export const partialAnti: Spec = {
  id: itGen('partial-anti'), title: 'Mit Partialbrüchen integrieren', skills: [itSkill('partial')], difficulties: [2, 3, 4, 5], provokes: [B('whole-denominator')],
  ...lines(IT_PARTIAL),
  makeCore(rng, d) {
    let [r, s] = [nz(rng, -6, 6), nz(rng, -6, 6)];
    if (d === 2) s = 0;
    if (d === 3) s = -r;
    if (r === s) s = r + 1 || 2;
    const low = poly([1, -(r + s), r * s]);
    const w = r - s;
    if (d <= 3) return anti(`\\frac{${Math.abs(w) * rng.int(1, 6)}}{${low}}`, 'R+');
    if (d === 4) return anti(`\\frac{${Math.abs(w) * rng.int(1, 4)}}{${low}}`, 'R+');
    const [A, C] = [rng.int(1, 5), nz(rng, -5, 5)];
    return A + C === 0 ? partialAnti.makeCore(rng, d, 'scratchpad') : anti(`\\frac{${poly([A + C, -(A * s + C * r)])}}{${low}}`, 'R+');
  },
};
export const LINE_GENERATORS: readonly Spec[] = [powerAnti, elementaryAnti, definiteLines, linearAnti, substitutionAnti, partsAnti, partialAnti];
