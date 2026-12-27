/** Zeile für Zeile: trennen, Anfangswert, homogene Gleichung, Variation der Konstanten, Störansatz. */
import { dgBug as B, dgGen, dgSkill } from '../ids';
import { ansatzStrategy } from '../rules';
import { ALL, ex, frac, lead, lines, m, nz, odeCore, poly, signed, type Spec } from './common';

/** Rechte Seiten g(x)·y, bei denen die Stammfunktion glatt bleibt. */
const G = (g: string): string => (/[+-]/.test(g.slice(1)) ? `(${g})` : g);

export const separateLines: Spec = {
  id: dgGen('separate-lines'), title: 'Variablen trennen und lösen', skills: [dgSkill('separate')], difficulties: ALL, provokes: [B('constant-late'), B('not-separated')], ...lines,
  makeCore(rng, d) {
    const go = (g: string, h = 'y') => { const r = `${G(g)}\\cdot ${h}`; return odeCore({ start: `y'=${r}`, rhs: r }); };
    if (d === 1) return go(rng.chance(0.5) ? lead(2 * nz(rng, -5, 6), 'x') : lead(3 * nz(rng, -4, 5), 'x^2'));
    if (d === 2) return go(poly([2 * nz(rng, -4, 4), nz(rng, -7, 7)]));
    if (d === 3) { if (rng.chance(0.5)) { const k = rng.int(2, 6); return odeCore({ start: `y'=\\frac{${k}y}{x}`, rhs: `\\frac{${k}y}{x}` }); } return go(lead(nz(rng, -7, 7), rng.chance(0.5) ? '\\cos(x)' : '\\sin(x)')); }
    if (d === 4) { const a = rng.int(2, 5); return rng.chance(0.5) ? go(poly([3 * nz(rng, -2, 2), 2 * nz(rng, -3, 3), nz(rng, -5, 5)])) : go(lead(a * rng.int(1, 4), ex(a))); }
    return go(rng.chance(0.5) ? lead(2 * nz(rng, -5, 5), 'x') : lead(3 * nz(rng, -3, 3), 'x^2'), 'y^2');
  },
};
export const initialLines: Spec = {
  id: dgGen('initial-lines'), title: 'Die eine Kurve durch den Startpunkt', skills: [dgSkill('initial')], difficulties: ALL, provokes: [B('start-is-c')], ...lines,
  makeCore(rng, d) {
    const go = (rhs: string, x: number, y: string | number) => odeCore({ start: `y'=${rhs}`, rhs, at: [x, y] });
    if (d === 1) return go(lead(nz(rng, -6, 6), 'y'), 0, nz(rng, -9, 12));
    if (d === 2) return go(`${lead(2 * nz(rng, -5, 5), 'x')}\\cdot y`, 0, nz(rng, -9, 12));
    if (d === 3) { const [k, x, c] = [rng.int(2, 3), rng.int(2, 3), nz(rng, -5, 6)]; return go(`\\frac{${k}y}{x}`, x, c * x ** k); }
    if (d === 4) { const [k, T] = [rng.int(1, 6), rng.int(2, 30)]; return go(`${lead(-k, `(y-${T})`)}`, 0, T + nz(rng, -20, 60)); }
    const n = rng.int(2, 6); return go(`${lead(rng.chance(0.5) ? 2 * nz(rng, -4, 4) : -2 * rng.int(1, 6), 'x')}\\cdot y^2`, 0, frac(1, n));
  },
};
export const homogeneousLines: Spec = {
  id: dgGen('homogeneous-lines'), title: 'Homogene Gleichung lösen', skills: [dgSkill('homogeneous')], difficulties: ALL, provokes: [B('sign-lost'), B('constant-late')], ...lines,
  makeCore(rng, d) {
    if (d === 1) { const k = nz(rng, -9, 9); return odeCore({ start: `y'${signed(k, 'y')}=0`, rhs: lead(-k, 'y') }); }
    if (d === 2) { const [a, b] = [rng.int(2, 6), nz(rng, -9, 9)]; return odeCore({ start: `${a}y'${signed(b, 'y')}=0`, rhs: `${frac(-b, a)}\\cdot y` }); }
    if (d === 3) { const k = 2 * nz(rng, -6, 6); return odeCore({ start: `y'${signed(k, 'x')}\\cdot y=0`, rhs: `${lead(-k, 'x')}\\cdot y` }); }
    if (d === 4) { const [a, k] = [rng.int(1, 3), nz(rng, -5, 5)]; return odeCore({ start: `${lead(a, 'x')}\\cdot y'${signed(a * k, 'y')}=0`, rhs: `\\frac{${-k}y}{x}` }); }
    const [a, p, r] = [rng.int(2, 4), 2 * nz(rng, -3, 3), nz(rng, -5, 5)];
    return odeCore({ start: `${a}y'+(${poly([a * p, a * r])})\\cdot y=0`, rhs: `-(${poly([p, r])})\\cdot y` });
  },
};
/** Störglied zu y' + a·y = s mit glatter Lösung. */
function disturbance(rng: Parameters<Spec['makeCore']>[0], a: number, kind: 'const' | 'line' | 'exp' | 'same' | 'square'): string {
  const u = nz(rng, -4, 5);
  if (kind === 'const') return String(a * u);
  if (kind === 'line') return poly([a * a * u, a * nz(rng, -3, 3)]);
  if (kind === 'exp') { let b = nz(rng, -3, 4); while (b === -a) b = nz(rng, -3, 4); return lead((a + b) * u, ex(b)); }
  if (kind === 'same') return lead(u, ex(-a));
  return poly([a * a * a * rng.pick([1, -1, 2]), 0, 0]).replace(/^(-?)8x/, '$14x');
}
const linear = (a: number, s: string) => ({ start: `y'${signed(a, 'y')}=${s}`, rhs: `${s}${signed(-a, 'y')}`, vary: ex(a) });
export const variationLines: Spec = {
  id: dgGen('variation-lines'), title: 'Variation der Konstanten Schritt für Schritt', skills: [dgSkill('variation')], difficulties: ALL, provokes: [B('variation-stop'), B('c-not-divided')], ...lines,
  makeCore(rng, d) {
    const make = (a: number, s: string) => odeCore({ ...linear(a, s), ask: `Löse mit der Variation der Konstanten. ${m(`C(x)=y\\cdot ${ex(a)}`)} darfst du in deinen Zeilen benutzen.` });
    const a = nz(rng, -3, 4);
    if (d === 1) return make(a, disturbance(rng, a, 'exp'));
    if (d === 2) { const [n, k, p] = [rng.int(1, 3), rng.int(1, 5), rng.int(1, 2)]; const s = lead(k * (n + p + 1), p === 1 ? 'x' : 'x^2'); return odeCore({ start: `y'+\\frac{${n === 1 ? 'y' : `${n}y`}}{x}=${s}`, rhs: `${s}-\\frac{${n}y}{x}`, vary: n === 1 ? 'x' : `x^${n}`, ask: `Löse mit der Variation der Konstanten. ${m(`C(x)=y\\cdot ${n === 1 ? 'x' : `x^${n}`}`)} darfst du in deinen Zeilen benutzen.` }); }
    if (d === 3) { const b = rng.pick([1, 2, -1, -2, 3]); return make(b, disturbance(rng, b, 'line')); }
    if (d === 4) return make(a, disturbance(rng, a, 'same'));
    const b = rng.pick([1, 2, -1, -2]);
    return make(b, rng.chance(0.5) ? disturbance(rng, b, 'square') : `${lead(b * b * nz(rng, -3, 3), 'x')}${signed(nz(rng, -5, 5), ex(-b))}`);
  },
};
export const ansatzLines: Spec = {
  id: dgGen('ansatz-lines'), title: 'Mit dem Störansatz lösen', skills: [dgSkill('ansatz')], difficulties: ALL, provokes: [B('stationary')],
  modes: ['scratchpad', 'gap-fill', 'blitz'], strategy: lines.strategy, strategyFor: ansatzStrategy,
  makeCore(rng, d) {
    const make = (a: number, s: string) => odeCore({ ...linear(a, s), ask: `Löse mit dem Störansatz. Du darfst ${m('y_h=\\ldots')} und ${m('y_p=\\ldots')} als eigene Zeilen schreiben, am Ende steht ${m('y=\\ldots')} mit C.` });
    const a = nz(rng, -5, 7);
    const b = rng.pick([1, 2, 3, -1, -2, 4]);
    if (d === 1) return make(a === 1 ? 2 : a, disturbance(rng, a === 1 ? 2 : a, 'const'));
    if (d === 2) return make(b, disturbance(rng, b, 'line'));
    if (d === 3) return make(a, disturbance(rng, a, 'exp'));
    if (d === 4) return make(a, disturbance(rng, a, 'same'));
    const c = rng.pick([1, 2, -1, -2]);
    return make(c, rng.chance(0.4) ? disturbance(rng, c, 'square') : ((e) => `${disturbance(rng, c, 'const')}${e.startsWith('-') ? e : `+${e}`}`)(disturbance(rng, c, 'exp')));
  },
};
export const LINE_GENERATORS: readonly Spec[] = [separateLines, initialLines, homogeneousLines, variationLines, ansatzLines];
