/** Quadratische Gleichungen und Fallstricke – rückwärts aus den Nullstellen gebaut. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { again, askCore, tx } from '@core/learning/generator/ask';
import { bugPatternId } from '@core/ids';
import { eqBug, eqGen, eqSkill } from '../ids';
import { EQ_STRATEGY } from '../rules';
import { frLaw } from '@modules/fractions-terms/ids';

/** pq-/abc-Formel erkennbar an Wurzelzeilen (x = −p/2 + √… ∨ x = −p/2 − √…). */
const usedFormula = (lines: readonly string[]): boolean => lines.some((l) => l.includes('\\pm') || l.includes('\\sqrt'));
import { ALL, coef, ineqOp, ISOLATED, nonZero, par, plus, shape, signed, X, type Spec } from './common';

const P = parseLatex;
const core = (s: string) => bugPatternId('core', s);

/** x² + p x + q als LaTeX aus Koeffizienten */
function quad(a: number, b: number, c: number): string {
  const head = a === 1 ? 'x^2' : a === -1 ? '-x^2' : `${a}x^2`;
  const mid = b === 0 ? '' : b === 1 ? '+x' : b === -1 ? '-x' : `${signed(b)}x`;
  return `${head}${mid}${c === 0 ? '' : signed(c)}`;
}

const distinct = (rng: Parameters<Spec['makeCore']>[0], lo: number, hi: number): [number, number] => {
  for (;;) {
    const r = rng.int(lo, hi);
    const s = rng.int(lo, hi);
    if (r !== s) return [Math.min(r, s), Math.max(r, s)];
  }
};

/** Linearfaktor zur Nullstelle r. */
const factor = (r: number): string => (r === 0 ? 'x' : `\\left(x${signed(-r)}\\right)`);

export const pureGen: Spec = {
  id: eqGen('pure'),
  title: 'Ohne Formel lösen',
  skills: [eqSkill('pure-quadratic')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('sqrt-one-root'), eqBug('divide-by-variable'), eqBug('zero-product-nonzero')],
  strategy: EQ_STRATEGY.pure,
  makeCore(rng, d, mode) {
    const kind = mode === 'bug-hunt' ? rng.pick([2, 3]) : d;
    let latex: string;
    if (kind <= 1) {
      latex = rng.chance(0.6) ? `x^2=${rng.int(2, 13) ** 2}` : `x^2-${rng.int(2, 13) ** 2}=0`;
    } else if (kind === 2) {
      const [k, a] = [rng.int(1, 6), rng.int(2, 5)];
      latex = rng.chance(0.5) ? `${a}x^2-${a * k * k}=0` : `${a}x^2+${k}=${a * k * k + k}`;
    } else if (kind === 3) {
      const b = nonZero(rng, -8, 8);
      latex = rng.chance(0.5) ? `${rng.int(2, 3)}x^2=${coef(b * 2)}` : `x^2=${coef(b)}`;
    } else {
      // Stufe 4: faktorisieren mit Vieta
      const [r, s] = distinct(rng, -7, 7);
      latex = `${quad(1, -(r + s), r * s)}=0`;
      if (r + s === 0 || r * s === 0) return pureGen.makeCore(rng, d, mode);
    }
    return { start: P(latex), instruction: 'Löse ohne Formel – alle Lösungen.', plain: 'Löse die Gleichung und gib alle Lösungen an.', targetForms: ISOLATED, domain: X, askSolutionSet: true };
  },
  asks: {
    5: again((rng) => {
      const [r, s] = distinct(rng, -7, 7);
      if (r * s === 0 || r + s === 0) return null;
      const eq = `x^2+p\\cdot x+q=${factor(r)}\\cdot ${factor(s)}`;
      return askCore({
        instruction: `Eine Gleichung ${tx('x^2+p\\cdot x+q=0')} hat die Lösungen ${tx(String(r))} und ${tx(String(s))}. Wie groß sind ${tx('p')} und ${tx('q')}?`,
        find: [
          { name: 'p', value: -(r + s), wrong: [[r + s, 'p ist die Summe der Lösungen mit umgekehrtem Vorzeichen.', eqBug('pq-sign')]] },
          { name: 'q', value: r * s, wrong: [[-r * s, 'q ist genau das Produkt der Lösungen, ohne Vorzeichenwechsel.', eqBug('pq-sign')]] },
        ],
        check: eq,
        hints: ['Baue die Gleichung aus ihren Nullstellen: ein Produkt aus zwei Klammern.', `${tx(`${factor(r)}\\cdot ${factor(s)}=0`)}. Multipliziere aus.`],
        solution: `${tx(`p=-\\left(${r}${signed(s)}\\right)=${-(r + s)}`)} und ${tx(`q=${r}\\cdot ${par(s)}=${r * s}`)}.`,
      });
    }),
  },
};

export const completeSquareGen: Spec = {
  id: eqGen('complete-square'),
  skills: [eqSkill('complete-square')],
  modes: ['scratchpad', 'blitz', 'gap-fill', 'target-challenge'],
  difficulties: ALL,
  provokes: [core('binomial-missing-cross-term'), eqBug('sqrt-one-root')],
  strategy: EQ_STRATEGY.completeSquare,
  makeCore(rng, d) {
    const h = nonZero(rng, -6, 6);
    const k = rng.int(1, 6);
    // Stufe 1: die Zahl steht schon rechts, Stufe 3: ungerade Zahl vor x (Brüche im Quadrat), Stufe 4: Vorzahl vor x²
    const a = d >= 4 ? rng.int(2, 3) : 1;
    const c = h * h - k * k;
    if (c === 0) return completeSquareGen.makeCore(rng, d, 'scratchpad');
    let latex = d <= 1 ? `${quad(1, 2 * h, 0)}=${-c}` : `${quad(a, a * 2 * h, a * c)}=0`;
    if (d === 3) {
      const [r, s] = distinct(rng, -7, 7);
      if ((r + s) % 2 === 0 || r * s === 0) return completeSquareGen.makeCore(rng, d, 'scratchpad');
      latex = `${quad(1, -(r + s), r * s)}=0`;
    }
    return {
      start: P(latex),
      instruction: 'Löse durch quadratische Ergänzung.',
      targetForms: ISOLATED,
      domain: X,
      targetShape: shape('\\left(x+d\\right)^2=e'),
      askSolutionSet: true,
    };
  },
  asks: {
    5(rng) {
      const [h, k] = [nonZero(rng, -8, 8), nonZero(rng, -9, 9)];
      const n = h * h + k;
      const eq = `${quad(1, 2 * h, n)}=\\left(x+d\\right)^2+c`;
      return askCore({
        instruction: `Schreib den Term als Quadrat plus Rest. Welche Zahlen gehören für ${tx('d')} und ${tx('c')} hin? ${tx(eq)}`,
        find: [
          { name: 'd', value: h, wrong: [[2 * h, 'd ist die Hälfte der Zahl vor x.', core('binomial-missing-cross-term')], [-h, 'Das Vorzeichen von d ist dasselbe wie vor x.']] },
          { name: 'c', value: k, wrong: [[n + h * h, 'Was du ergänzt, musst du wieder abziehen.'], [n, 'Das Quadrat von d steckt schon in der Klammer. Es muss noch abgezogen werden.']] },
        ],
        check: eq,
        hints: ['In der Klammer steht die Hälfte der Zahl vor x.', `${tx(`${par(h)}^2=${h * h}`)}. Wie viel fehlt bis ${n}?`],
        solution: `${tx(`d=${h}`)}, denn ${tx(`2\\cdot ${par(h)}=${2 * h}`)}. Dann ${tx(`c=${n}-${h * h}=${k}`)}.`,
      });
    },
  },
};

export const pqGen: Spec = {
  id: eqGen('pq'),
  skills: [eqSkill('pq')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('pq-not-normalized'), eqBug('pq-sign')],
  strategy: EQ_STRATEGY.pq,
  shortcut: { rules: EQ_STRATEGY.pure, lawId: frLaw('vieta'), label: 'Vieta statt pq-Formel', longWay: usedFormula },
  makeCore(rng, d, mode) {
    if (d === 4) {
      // irrationale Lösungen m ± √D
      const m = nonZero(rng, -5, 5);
      const D = rng.pick([2, 3, 5, 6, 7, 8, 12]);
      const k = mode === 'gap-fill' ? nonZero(rng, -9, 9) : 0;
      return { start: P(`${quad(1, -2 * m, m * m - D + k)}=${k}`), instruction: 'Löse mit der pq-Formel (exakt, mit Wurzel).', plain: 'Löse die Gleichung exakt. Wurzeln dürfen stehen bleiben.', targetForms: ISOLATED, domain: X, askSolutionSet: true };
    }
    const [r, s] = distinct(rng, -7, 7);
    // Stufe 1: p gerade, also keine Brüche in der Formel; Stufe 2: p ungerade
    if (d <= 2 && (r + s) % 2 !== (d === 1 ? 0 : r + s > 0 ? 1 : -1)) return pqGen.makeCore(rng, d, mode);
    const a = d >= 3 ? rng.pick([2, 3, -1, -2]) : 1;
    let latex = `${quad(a, -a * (r + s), a * r * s)}=0`;
    if (d === 5 || (mode === 'gap-fill' && d < 3)) {
      const k = nonZero(rng, -9, 9);
      latex = `${quad(a, -a * (r + s), a * r * s + k)}=${k}`;
    }
    return { start: P(latex), instruction: 'Löse mit der pq-Formel.', plain: 'Löse die Gleichung und gib alle Lösungen an.', targetForms: ISOLATED, domain: X, askSolutionSet: true };
  },
  asks: {
    5: again((rng) => {
      const m = nonZero(rng, -7, 7);
      const p = 2 * m;
      if (rng.chance(0.5)) {
        return askCore({
          instruction: `Für welche Zahl ${tx('q')} hat ${tx(`${quad(1, p, 0)}+q=0`)} genau eine Lösung?`,
          find: [{ name: 'q', value: m * m, wrong: [[p * p, 'In der Formel steht die Hälfte von p, zum Quadrat.', eqBug('pq-sign')], [-m * m, 'Dann stünde unter der Wurzel etwas Positives, also gäbe es zwei Lösungen.']] }],
          check: `\\left(\\frac{${p}}{2}\\right)^2-q=0`,
          hints: ['Genau eine Lösung heißt: Unter der Wurzel steht 0.', `${tx(`\\left(\\frac{${p}}{2}\\right)^2-q=0`)}.`],
          solution: `${tx(`q=${par(m)}^2=${m * m}`)}. Die einzige Lösung ist dann ${tx(`x=${-m}`)}.`,
        });
      }
      const [x, s] = [nonZero(rng, -6, 6), nonZero(rng, -6, 6)];
      if (x + s === 0) return null;
      const b = -(x + s);
      return askCore({
        instruction: `Eine Lösung von ${tx(`${quad(1, b, 0)}+q=0`)} ist ${tx(`x_1=${x}`)}. Wie groß ist ${tx('q')}?`,
        find: [{ name: 'q', value: x * s, wrong: [[-x * s, 'Bring q am Ende noch mit umgekehrtem Vorzeichen auf die andere Seite.', eqBug('move-without-sign')]] }],
        check: `${par(x)}^2${signed(b)}\\cdot ${par(x)}+q=0`,
        hints: ['Setz die bekannte Lösung in die Gleichung ein.', `${tx(`${x * x}${plus(b * x)}+q=0`)}.`],
        solution: `${tx(`${x * x}${plus(b * x)}=${-x * s}`)}, also ${tx(`q=${x * s}`)}.`,
      });
    }),
  },
};

/** x⁴ − (z₁ + z₂)x² + z₁z₂ = 0 */
const biquad = (z1: number, z2: number): string => {
  const b = -(z1 + z2);
  return `x^4${b === 0 ? '' : b === 1 ? '+x^2' : b === -1 ? '-x^2' : `${signed(b)}x^2`}${signed(z1 * z2)}=0`;
};

export const substitutionGen: Spec = {
  id: eqGen('substitution'),
  title: 'Mit z = x² lösen',
  skills: [eqSkill('substitution')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: [1, 2, 3, 5],
  provokes: [eqBug('sqrt-one-root')],
  strategy: EQ_STRATEGY.substitution,
  makeCore(rng, d) {
    const pos = [1, 4, 9, 16, 25, 36];
    const z1 = rng.pick(pos);
    // Stufe 2: ein z ist negativ und liefert keine Lösung; Stufe 3: ein z ist keine Quadratzahl
    const z2 = d <= 1 ? rng.pick(pos) : d === 2 ? -rng.int(1, 9) : rng.pick([2, 3, 5, 6, 7]);
    if (z2 === z1 || z1 + z2 === 0 || z1 * z2 > 200) return substitutionGen.makeCore(rng, d, 'scratchpad');
    return {
      start: P(biquad(z1, z2)),
      instruction: 'Löse mit der Substitution z = x².', plain: 'Löse die Gleichung und gib alle Lösungen an.',
      targetForms: ISOLATED,
      domain: X,
      askSolutionSet: true,
    };
  },
  asks: {
    5: again((rng) => {
      const [u, v] = [rng.int(1, 5), rng.int(1, 5)];
      if (u === v) return null;
      const [z1, z2] = [u * u, rng.chance(0.3) ? -v : v * v];
      if (z1 + z2 === 0) return null;
      const known = rng.chance(0.5) ? u : -u;
      const mid = z1 + z2;
      return askCore({
        instruction: `${tx(`x=${known}`)} ist eine Lösung von ${tx(`x^4-a\\cdot x^2${signed(z1 * z2)}=0`)}. Wie groß ist ${tx('a')}, und wie viele verschiedene Lösungen gibt es insgesamt?`,
        find: [
          { name: 'a', value: mid, wrong: [[-mid, 'Vor a steht schon ein Minus.', eqBug('pq-sign')]] },
          { name: '\\text{Anzahl}', value: z2 > 0 ? 4 : 2, wrong: [[z2 > 0 ? 2 : 4, z2 > 0 ? 'Jedes positive z liefert zwei Werte für x.' : 'Ein negatives z liefert kein x, denn x² ist nie negativ.', eqBug('sqrt-one-root')], [1, 'Auch die Zahl mit dem anderen Vorzeichen ist eine Lösung.', eqBug('sqrt-one-root')]] },
        ],
        hints: [`Setz ein: ${tx(`x^2=${z1}`)} und ${tx(`x^4=${z1 * z1}`)}.`, `${tx(`${z1 * z1}-${coef(z1, 'a')}${signed(z1 * z2)}=0`)}. Suche danach mit z = x² das zweite z.`],
        solution: `${tx(`a=${mid}`)}. Mit z = x² sind die Werte ${tx(`z=${z1}`)} und ${tx(`z=${z2}`)}. Das ergibt ${z2 > 0 ? 4 : 2} Lösungen.`,
      });
    }),
  },
};

export const rationalGen: Spec = {
  id: eqGen('rational'),
  title: 'Bruchgleichungen lösen',
  skills: [eqSkill('rational')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [core('domain-ignored'), core('extraneous-kept')],
  strategy: EQ_STRATEGY.rational,
  makeCore(rng, d, mode) {
    const den = (r: number) => (r === 0 ? 'x' : `x${signed(-r)}`);
    const full = { instruction: 'Bestimme zuerst D, dann die Lösungsmenge.', targetForms: ISOLATED, domain: X, requireDomain: true, askSolutionSet: true };
    if (d <= 1) {
      // a/(x − p) = k
      const [p, k, t] = [rng.int(-6, 6), nonZero(rng, -6, 6), nonZero(rng, -6, 6)];
      return { ...full, start: P(`\\frac{${k * t}}{${den(p)}}=${k}`), instruction: 'Multipliziere mit dem Nenner und löse.', plain: 'Löse die Gleichung und gib die Lösungsmenge an.', requireDomain: false };
    }
    if (d === 3) {
      // Scheinlösung: x = p löst die umgeformte Gleichung, liegt aber nicht in D
      const [p, k] = [nonZero(rng, -6, 6), nonZero(rng, -5, 5)];
      if (rng.chance(0.5)) return { ...full, start: P(`\\frac{x^2}{${den(p)}}=\\frac{${p * p}}{${den(p)}}`) };
      // x² − (k + p)x + kp = (x − k)(x − p)
      if (k === p || k + p === 0) return rationalGen.makeCore(rng, d, mode);
      return { ...full, start: P(`\\frac{x^2}{${den(p)}}=\\frac{${coef(k + p)}${signed(-k * p)}}{${den(p)}}`) };
    }
    for (;;) {
      const p = rng.int(-5, 5);
      const q = rng.int(-5, 5);
      if (d >= 4) {
        // Stufe 4: x/(x − p) = b/(x − q) führt auf eine quadratische Gleichung
        const [r, s] = [nonZero(rng, -6, 6), nonZero(rng, -6, 6)];
        const b = nonZero(rng, -6, 6);
        // x(x − q) = b(x − p) ⇒ r + s = q + b und r·s = b·p
        if (r * s !== b * p || r + s !== q + b || p === q || r === s || [r, s].some((x) => x === p || x === q)) continue;
        return { ...full, start: P(`\\frac{x}{${den(p)}}=\\frac{${b}}{${den(q)}}`) };
      }
      // Stufe 2: a/(x−p) = b/(x−q)  ⇒  x = (a q − b p)/(a − b)
      const a = nonZero(rng, 1, 6);
      const b = nonZero(rng, 1, 6);
      if (p === q || a === b) continue;
      const num = a * q - b * p;
      if (num % (a - b) !== 0) continue;
      const x = num / (a - b);
      if (x === p || x === q) continue;
      return { ...full, start: P(`\\frac{${a}}{${den(p)}}=\\frac{${b}}{${den(q)}}`) };
    }
  },
  asks: {
    5: again((rng) => {
      const [p, q, x, k] = [rng.int(-5, 5), rng.int(-5, 5), rng.int(-6, 6), nonZero(rng, -4, 4)];
      if (p === q || x === p || x === q) return null;
      // b/(x − q) = k bekannt: b = k·(x − q); dann a = k·(x − p)
      const bb = k * (x - q);
      const a = k * (x - p);
      if (Math.abs(bb) > 20 || Math.abs(a) > 20) return null;
      const den = (r: number) => (r === 0 ? 'x' : `x${signed(-r)}`);
      return askCore({
        instruction: `Die Gleichung ${tx(`\\frac{a}{${den(p)}}=\\frac{${bb}}{${den(q)}}`)} hat die Lösung ${tx(`x=${x}`)}. Wie groß ist ${tx('a')}, und welche Zahl ${tx('p')} musst du links für x ausschließen?`,
        find: [
          { name: 'a', value: a, wrong: [[k, 'Das ist der Wert beider Brüche. Nimm ihn noch mal den linken Nenner.']] },
          { name: 'p', value: p, wrong: [[-p, 'Der Nenner muss 0 werden. Achte auf das Vorzeichen.', core('domain-ignored')]] },
        ],
        hints: [`Setz ${x} ein. Der rechte Bruch ist dann ${tx(`\\frac{${bb}}{${x - q}}=${k}`)}.`, `Links steht ${tx(`\\frac{a}{${x - p}}`)}, das muss auch ${k} sein.`],
        solution: `${tx(`a=${k}\\cdot ${par(x - p)}=${a}`)}. Der linke Nenner wird 0 für ${tx(`x=${p}`)}.`,
      });
    }),
  },
};

export const radicalGen: Spec = {
  id: eqGen('radical'),
  skills: [eqSkill('radical')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('square-termwise'), core('extraneous-kept')],
  strategy: EQ_STRATEGY.radical,
  makeCore(rng, level, mode) {
    const d = mode === 'bug-hunt' ? Math.max(2, level) : level;
    for (;;) {
      const base = { targetForms: ISOLATED, domain: X, askSolutionSet: true };
      if (d <= 1) {
        // Rechts steht nur eine Zahl
        const [a, x, w] = [rng.int(1, 5), nonZero(rng, -8, 9), rng.int(1, 9)];
        const b = w * w - a * x;
        if (b === 0 || Math.abs(b) > 60) continue;
        return { ...base, start: P(`\\sqrt{${coef(a)}${signed(b)}}=${w}`), instruction: 'Quadriere, löse und mach die Probe.', plain: 'Löse die Gleichung und gib die Lösungsmenge an.' };
      }
      const c = d === 2 ? 0 : nonZero(rng, -4, 3);
      const r1 = rng.int(Math.max(-c, -6), 8); // gültig: r1 + c ≥ 0
      const r2 = rng.int(-9, -c - 1); // Scheinlösung (r2 + c < 0)
      const a = 2 * c + r1 + r2;
      const b = c * c - r1 * r2;
      if (a === 0 || Math.abs(a) > 12 || Math.abs(b) > 60) continue;
      const rad = `${coef(a)}${plus(b)}`;
      // Stufe 4: die Wurzel steht nicht allein
      const k = d >= 4 ? nonZero(rng, -5, 5) : 0;
      const latex = k ? `\\sqrt{${rad}}${signed(k)}=x${plus(c + k)}` : `\\sqrt{${rad}}=x${plus(c)}`;
      return { ...base, start: P(latex), instruction: 'Isolieren, quadrieren, Probe – gib die Lösungsmenge an.', plain: 'Löse die Gleichung und gib die Lösungsmenge an.', requireDomain: true };
    }
  },
  asks: {
    5: again((rng) => {
      const [k, x, w] = [nonZero(rng, -4, 5), nonZero(rng, -6, 8), rng.int(1, 8)];
      const b = w * w - k * x;
      const inside = rng.chance(0.5);
      if (b === 0 || Math.abs(b) > 60 || Math.abs(k) === 1) return null;
      const c = rng.int(-6, 6);
      return askCore({
        instruction: `Die Gleichung ${tx(inside ? `\\sqrt{${coef(k)}+a}=${w}` : `\\sqrt{${coef(k)}${signed(b)}}+a=${w + c}`)} hat die Lösung ${tx(`x=${x}`)}. Wie groß ist ${tx('a')}?`,
        find: [{ name: 'a', value: inside ? b : c, wrong: inside ? [[w - k * x, `Rechts muss noch quadriert werden: ${tx(`${w}^2`)}.`, eqBug('square-termwise')]] : [[w + c - (k * x + b), 'Du hast die Wurzel vergessen.'], [-c, 'Ein Vorzeichen ist verrutscht.']] }],
        check: inside ? `\\sqrt{${k}\\cdot ${par(x)}+a}=${w}` : `\\sqrt{${k}\\cdot ${par(x)}${signed(b)}}+a=${w + c}`,
        hints: [`Setz ${x} für x ein.`, inside ? `Quadriere beide Seiten: ${tx(`${k * x}+a=${w * w}`)}.` : `Unter der Wurzel steht dann ${w * w}, die Wurzel ist ${w}.`],
        solution: inside ? `${tx(`a=${w * w}-${par(k * x)}=${b}`)}.` : `${tx(`${w}+a=${w + c}`)}, also ${tx(`a=${c}`)}.`,
      });
    }),
  },
};

export const absoluteGen: Spec = {
  id: eqGen('absolute'),
  title: 'Betragsgleichungen lösen',
  skills: [eqSkill('absolute')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('abs-one-case')],
  strategy: EQ_STRATEGY.absolute,
  makeCore(rng, d) {
    const a = rng.int(-6, 6);
    const r = rng.int(1, 8);
    const k = d === 2 || d >= 4 ? rng.pick([2, 3]) : 1;
    // Stufe 4: die Lösungen sind keine ganzen Zahlen
    const m = k * a + (d >= 4 ? 1 : 0);
    const abs = `\\left|${coef(k)}${plus(-m)}\\right|`;
    const [f, c] = [rng.int(2, 4), nonZero(rng, -9, 9)];
    // Stufe 3: den Betrag erst freistellen
    return { start: P(d === 3 ? `${f}\\cdot ${abs}${signed(c)}=${f * r + c}` : `${abs}=${k * r}`), instruction: 'Löse – denke an beide Fälle.', targetForms: ISOLATED, domain: X, askSolutionSet: true };
  },
  asks: {
    5(rng) {
      const [m, r] = [nonZero(rng, -6, 6), rng.int(1, 7)];
      return askCore({
        instruction: `Die Gleichung ${tx('|x-a|=r')} hat die Lösungen ${tx(String(m - r))} und ${tx(String(m + r))}. Wie groß sind ${tx('a')} und ${tx('r')}?`,
        find: [
          { name: 'a', value: m, wrong: [[-m, 'In der Gleichung steht x − a. a ist die Mitte selbst.'], [2 * m, 'Teile die Summe noch durch 2.']] },
          { name: 'r', value: r, wrong: [[2 * r, 'Das ist der Abstand der beiden Lösungen. r geht nur bis zur Mitte.'], [-r, 'Ein Abstand ist nie negativ.', eqBug('abs-one-case')]] },
        ],
        hints: ['Der Betrag misst einen Abstand: Beide Lösungen liegen gleich weit von a entfernt.', `Die Mitte ist ${tx(`\\frac{${m - r}${plus(m + r)}}{2}`)}.`],
        solution: `Mitte: ${tx(`a=${m}`)}. Abstand bis zur Mitte: ${tx(`r=${r}`)}.`,
      });
    },
  },
};

export const ineqQuadGen: Spec = {
  id: eqGen('ineq-quadratic'),
  title: 'Quadratische Ungleichungen lösen',
  skills: [eqSkill('ineq-quadratic')],
  modes: ['scratchpad', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('ineq-square-root')],
  strategy: EQ_STRATEGY.quadIneq,
  makeCore(rng, d) {
    const [r, s] = distinct(rng, -7, 7);
    const op = ineqOp(rng);
    const base = { instruction: 'Löse die Ungleichung und gib die Lösungsmenge an.', targetForms: ISOLATED, domain: X, askSolutionSet: true };
    if (d <= 1) return { ...base, start: P(`x^2-${rng.int(1, 12) ** 2}${op}0`) };
    if (r + s === 0 || r * s === 0) return ineqQuadGen.makeCore(rng, d, 'scratchpad');
    if (d === 2) return { ...base, start: P(`${quad(1, -(r + s), r * s)}${op}0`) };
    if (d === 3) return { ...base, start: P(`${quad(1, -(r + s), 0)}${op}${-r * s}`) };
    // Stufe 4: auf beiden Seiten steht x
    const [k, c] = [nonZero(rng, -5, 5), nonZero(rng, -9, 9)];
    return { ...base, start: P(`${quad(1, -(r + s) + k, r * s + c)}${op}${coef(k)}${signed(c)}`) };
  },
  asks: {
    5: again((rng) => {
      const [r, s] = distinct(rng, -7, 7);
      if (r * s === 0 || r + s === 0) return null;
      const less = rng.chance(0.5);
      const sol = less ? `${r}<x<${s}` : `x<${r}\\ \\text{oder}\\ x>${s}`;
      return askCore({
        instruction: `Die Ungleichung ${tx(`x^2+p\\cdot x+q${less ? '<' : '>'}0`)} hat die Lösung ${tx(sol)}. Wie groß sind ${tx('p')} und ${tx('q')}?`,
        find: [
          { name: 'p', value: -(r + s), wrong: [[r + s, 'p ist die Summe der Grenzen mit umgekehrtem Vorzeichen.', eqBug('pq-sign')]] },
          { name: 'q', value: r * s, wrong: [[-r * s, 'q ist genau das Produkt der Grenzen.', eqBug('pq-sign')]] },
        ],
        check: `x^2+p\\cdot x+q=${factor(r)}\\cdot ${factor(s)}`,
        hints: ['Die Grenzen sind die Nullstellen der Parabel.', `Links steht also ${tx(`${factor(r)}\\cdot ${factor(s)}`)}. Multipliziere aus.`],
        solution: `${tx(`p=-\\left(${r}${signed(s)}\\right)=${-(r + s)}`)} und ${tx(`q=${r}\\cdot ${par(s)}=${r * s}`)}.`,
      });
    }),
  },
};

export const ineqAbsGen: Spec = {
  id: eqGen('ineq-absolute'),
  title: 'Betragsungleichungen lösen',
  skills: [eqSkill('ineq-absolute')],
  modes: ['scratchpad', 'bug-hunt', 'blitz', 'gap-fill'],
  difficulties: ALL,
  provokes: [eqBug('abs-one-case')],
  strategy: EQ_STRATEGY.absIneq,
  makeCore(rng, d) {
    const a = rng.int(-6, 6);
    const r = rng.int(1, 8);
    const k = d >= 3 ? rng.pick([2, 3]) : 1;
    // Stufe 1: kleiner (ein Intervall), Stufe 2: größer (zwei Bereiche)
    const op = d <= 1 ? rng.pick(['<', '\\le '] as const) : d === 2 ? rng.pick(['>', '\\ge '] as const) : ineqOp(rng);
    // Stufe 4: die Grenzen sind Brüche
    const m = k * a + (d >= 4 ? 1 : 0);
    return { start: P(`\\left|${coef(k)}${plus(-m)}\\right|${op}${k * r}`), instruction: 'Löse als Abstand und gib die Lösungsmenge als Intervall an.', targetForms: ISOLATED, domain: X, askSolutionSet: true };
  },
  asks: {
    5(rng) {
      const [m, r] = [nonZero(rng, -6, 6), rng.int(1, 7)];
      const inside = rng.chance(0.6);
      const sol = inside ? `${m - r}<x<${m + r}` : `x<${m - r}\\ \\text{oder}\\ x>${m + r}`;
      return askCore({
        instruction: `Die Ungleichung ${tx(`|x-a|${inside ? '<' : '>'}r`)} hat die Lösung ${tx(sol)}. Wie groß sind ${tx('a')} und ${tx('r')}?`,
        find: [
          { name: 'a', value: m, wrong: [[-m, 'In der Ungleichung steht x − a. a ist die Mitte selbst.'], [2 * m, 'Teile die Summe noch durch 2.']] },
          { name: 'r', value: r, wrong: [[2 * r, 'Das ist die ganze Breite. r geht nur bis zur Mitte.']] },
        ],
        hints: [inside ? 'Gesucht sind alle Zahlen, die höchstens r von a entfernt sind.' : 'Gesucht sind alle Zahlen, die mehr als r von a entfernt sind.', `a liegt genau in der Mitte zwischen ${m - r} und ${m + r}.`],
        solution: `Mitte: ${tx(`a=${m}`)}. Abstand bis zum Rand: ${tx(`r=${r}`)}.`,
      });
    },
  },
};
