/** Laplace: übersetzen, zurückübersetzen, Differenzialgleichungen lösen. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { shuffle } from '@core/learning/generator/choice';
import type { Rng, TaskCore } from '@core/learning/types';
import { inverseLaplace, laplace } from '@core/math/laplace';
import { lead, LINES, signed } from '../../derivatives/generators/common';
import { nuBug as B, nuGen, nuSkill } from '../../numerics/ids';
import { ALL, ask, choose, de, m, nz, option, rd, type Spec, until, VALUES } from '../../numerics/generators/common';
import { TF_BACK, TF_FORWARD } from '../rules';

const S = (s: string) => [nuSkill(s)];
/** e^{at} */
export const ex = (a: number, v = 't'): string => `e^{${lead(a, v)}}`;
/** s + 3 für a = −3 */
export const sm = (a: number): string => (a === 0 ? 's' : `s${signed(-a)}`);
const forward = (f: string, ask_ = 'Übersetze mit der Laplace-Tafel in die s-Welt.'): TaskCore => ({ start: laplace(parseLatex(f)), instruction: ask_, targetForms: [{ id: 'nu/image' }], domain: { variables: [{ name: 's', set: 'R+', role: 'unknown' }] } });
const back = (F: string, ask_: string): TaskCore => ({ start: inverseLaplace(parseLatex(F)), instruction: ask_, targetForms: [{ id: 'nu/original' }], domain: { variables: [{ name: 't', set: 'R+', role: 'unknown' }] } });

export const laplaceLines: Spec = {
  id: nuGen('laplace-lines'), title: 'In die s-Welt übersetzen', skills: S('laplace-table'), difficulties: ALL, provokes: [B('exp-sign')], modes: LINES, strategy: TF_FORWARD,
  makeCore(rng, l) {
    const [c, b] = [rng.int(1, 9), nz(rng, -9, 9)];
    const a = nz(rng, -6, 4);
    if (l === 1) return forward(lead(c, ex(a)));
    if (l === 2) return forward(`${c}${signed(b, ex(a))}`);
    if (l === 3) return forward(`${lead(c, rng.pick(['t', 't^2', 't^3']))}${signed(b, ex(a))}`);
    const w = rng.int(2, 6);
    const osc = rng.pick([`\\sin(${w}t)`, `\\cos(${w}t)`]);
    if (l === 4) return forward(`${lead(c, osc)}${signed(b, ex(a))}`);
    const k = -rng.int(1, 6);
    return forward(rng.chance(0.4) ? `${lead(c, rng.pick(['t', 't^2']))}\\cdot ${ex(k)}${signed(b)}` : `${lead(c, ex(k))}\\cdot ${osc}`);
  },
};
export const laplaceMatch: Spec = {
  id: nuGen('laplace-match'), title: 'Welches Bild gehört dazu?', skills: S('laplace-table'), difficulties: [1, 2, 3], provokes: [], ...VALUES,
  makeCore(rng, l) {
    if (l === 1) {
      const [n, c] = [rng.int(2, 5), rng.int(1, 6)]; const f = [1, 1, 2, 6, 24, 120][n]!;
      return choose({
        instruction: `Welches Bild hat ${m(`${lead(c, `t^${n}`)}`)}?`,
        options: shuffle(rng, [option(m(`\\frac{${c * f}}{s^${n + 1}}`), true, 'Fakultät oben, Hochzahl unten um 1 größer.'), option(m(`\\frac{${c}}{s^${n + 1}}`), false, `Oben fehlt die Fakultät ${n}! = ${f}.`, 'factorial'), option(m(`\\frac{${c * f}}{s^${n}}`), false, 'Die Hochzahl unten ist immer um 1 größer als oben beim t.'), option(m(`${c}s^${n}`), false, 'Das t wird nicht einfach durch s ersetzt.')]),
        explanation: `${m(`\\mathcal{L}\\{t^n\\}=\\frac{n!}{s^{n+1}}`)}, hier mit n = ${n} und der Zahl ${c} davor.`,
      });
    }
    const [w, c] = [rng.int(2, 9), rng.int(1, 6)];
    if (l === 2) {
      const sin = rng.chance(0.5); const right = sin ? `\\frac{${c * w}}{s^2+${w * w}}` : `\\frac{${lead(c, 's')}}{s^2+${w * w}}`;
      return choose({
        instruction: `Welches Bild hat ${m(`${lead(c, `\\${sin ? 'sin' : 'cos'}(${w}t)`)}`)}?`,
        options: shuffle(rng, [option(m(right), true, sin ? 'Beim Sinus steht ω oben.' : 'Beim Kosinus steht s oben.'), option(m(sin ? `\\frac{${lead(c, 's')}}{s^2+${w * w}}` : `\\frac{${c * w}}{s^2+${w * w}}`), false, sin ? 'Das gehört zum Kosinus.' : 'Das gehört zum Sinus.'), option(m(sin ? `\\frac{${c}}{s^2+${w * w}}` : `\\frac{${lead(c, 's')}}{s^2+${w}}`), false, sin ? 'Oben fehlt noch der Faktor aus dem Sinus.' : 'Unten steht ω im Quadrat.', sin ? 'sine-factor' : undefined), option(m(sin ? `\\frac{${c * w}}{s^2-${w * w}}` : `\\frac{${lead(c, 's')}}{s^2-${w * w}}`), false, 'Bei Schwingungen steht unten ein Plus.')]),
        explanation: 'Merkhilfe: Bei t = 0 ist der Kosinus schon da, er bekommt das s. Der Sinus startet bei 0, er bekommt nur eine Zahl.',
      });
    }
    const a = rng.int(1, 7);
    const t = rng.chance(0.4);
    const right = t ? `\\frac{${c}}{(s+${a})^2}` : `\\frac{${c * w}}{(s+${a})^2+${w * w}}`;
    return choose({
      instruction: `Welches Bild hat ${m(t ? `${lead(c, 't')}\\cdot ${ex(-a)}` : `${lead(c, ex(-a))}\\cdot\\sin(${w}t)`)}?`,
      options: shuffle(rng, [option(m(right), true, 'Erst das Bild ohne e-Funktion, dann jedes s durch s + a ersetzen.'), option(m(t ? `\\frac{${c}}{s^2(s+${a})}` : `\\frac{${c * w}}{(s+${a})(s^2+${w * w})}`), false, 'Hier wurden beide Faktoren einzeln übersetzt und malgenommen. Das geht nur bei Summen.', 'product-laplace'), option(m(t ? `\\frac{${c}}{(s-${a})^2}` : `\\frac{${c * w}}{(s-${a})^2+${w * w}}`), false, 'Das wäre eine wachsende e-Funktion.', 'exp-sign'), option(m(t ? `\\frac{${c}}{s^2+${a}}` : `\\frac{${c * w}}{s^2+${w * w}+${a}}`), false, 'Verschoben wird das s selbst, nicht der ganze Nenner.')]),
      explanation: `Dämpfungssatz: ${m(`\\mathcal{L}\\{${ex(-a)}\\cdot f(t)\\}=F(s+${a})`)}.`,
    });
  },
};
export const laplaceEnds: Spec = {
  id: nuGen('laplace-ends'), title: 'Anfang und Ende direkt ablesen', skills: S('laplace-table'), difficulties: [3, 4, 5], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const [a, b] = until(() => { const [x, y] = [rng.int(1, 6), rng.int(1, 6)]; return x < y ? [x, y] : null; });
    const both = `Den Anfang bekommst du mit ${m('s\\cdot F(s)')} für sehr große s, das Ende mit ${m('s\\cdot F(s)')} für s gegen 0.`;
    if (l === 5) {
      const [V, A] = [rng.int(2, 12), rng.int(1, 9)];
      return ask({
        instruction: `Zu ${m(`F(s)=\\frac{ps+q}{s(s+${a})}`)} gehört eine Funktion, die bei ${m(`f(0)=${A}`)} startet und nach langer Zeit bei ${V} landet. Wie groß sind p und q?`,
        find: [{ name: 'p', value: A, wrong: [[V, 'Für große s zählt nur die höchste Potenz: Übrig bleibt p. Das ist der Anfang.']] }, { name: 'q', value: V * a, wrong: [[V, `Für s gegen 0 bleibt ${m(`\\frac{q}{${a}}`)} übrig.`]] }],
        hints: [both, `${m('s\\cdot F(s)')} ist hier ${m(`\\frac{ps+q}{s+${a}}`)}.`], solution: `Großes s: p = ${A}. Bei s = 0: ${m(`\\frac{q}{${a}}=${V}`)}, also q = ${V * a}.`,
      });
    }
    const [p, V] = [rng.int(1, 9), rng.int(1, 9)];
    if (l === 3) return ask({
      instruction: `Zu welchem Anfangswert ${m('f(0)')} und zu welchem Endwert nach langer Zeit gehört ${m(`F(s)=\\frac{${lead(p, 's')}+${V * a}}{s(s+${a})}`)}? Du musst nicht zurückübersetzen.`,
      find: [{ name: 'f(0)', value: p, wrong: [[V, 'Das ist das Ende. Für den Anfang wird s riesig.']] }, { name: 'f(\\infty)', value: V, wrong: [[V * a, `Teil noch durch die ${a} im Nenner.`], [p, 'Das ist der Anfang. Für das Ende setzt du s = 0.']] }],
      hints: [both, `Nach dem Malnehmen mit s steht da ${m(`\\frac{${lead(p, 's')}+${V * a}}{s+${a}}`)}.`], solution: `Großes s: ${m(`\\frac{${lead(p, 's')}}{s}`)} gibt ${p}. Bei s = 0: ${m(`\\frac{${V * a}}{${a}}=${V}`)}.`,
    });
    return ask({
      instruction: `${m(`F(s)=\\frac{${V * a * b}}{s(s+${a})(s+${b})}`)}. Wo startet f(t), und wo landet es nach langer Zeit?`,
      find: [{ name: 'f(0)', value: 0, wrong: [[V, 'Das ist das Ende.'], [V * a * b, 'Für großes s steht unten s², oben nur eine Zahl. Was wird daraus?']] }, { name: 'f(\\infty)', value: V, wrong: [[V * a * b, `Teil noch durch ${m(`${a}\\cdot ${b}`)}.`], [0, 'Bei s = 0 bleibt oben die Zahl und unten das Produkt der beiden Zahlen.']] }],
      hints: [both, `${m('s\\cdot F(s)')} ist ${m(`\\frac{${V * a * b}}{(s+${a})(s+${b})}`)}.`], solution: `Großes s: Der Nenner wächst über alles, also 0. Bei s = 0: ${m(`\\frac{${V * a * b}}{${a}\\cdot ${b}}=${V}`)}.`,
    });
  },
};
const pair = (rng: Rng): [number, number] => until(() => { const [a, b] = [rng.int(1, 7), rng.int(1, 7)]; return a === b ? null : [a, b]; });
const sum2 = (p: number, q: number): string => (p ? `${lead(p, 's')}${signed(q)}` : String(q));
export const inverseLines: Spec = {
  id: nuGen('inverse-lines'), title: 'Zurück in die Zeit übersetzen', skills: S('laplace-back'), difficulties: ALL, provokes: [B('exp-sign')], modes: LINES, strategy: TF_BACK,
  makeCore(rng, l) {
    const [c, b, a] = [rng.int(1, 9), nz(rng, -9, 9), nz(rng, -7, 3)];
    if (l === 1) return back(`\\frac{${c}}{${sm(a)}}`, 'Übersetze zurück. Lies die Tafel dazu von rechts nach links.');
    if (l === 2) return back(`\\frac{${c}}{s}${b < 0 ? '-' : '+'}\\frac{${Math.abs(b)}}{${sm(a)}}`, 'Übersetze Summand für Summand zurück.');
    const [p, q] = pair(rng);
    if (l === 3) return back(`\\frac{${p * rng.int(1, 5)}}{s(s+${p})}`, 'Übersetze zurück. Zerleg den Bruch vorher in Partialbrüche.');
    if (l === 4) { const [A, C] = until(() => { const [x, y] = [nz(rng, -5, 6), nz(rng, -5, 6)]; return x + y === 0 ? null : [x, y]; }); return back(`\\frac{${sum2(A + C, A * q + C * p)}}{(s+${p})(s+${q})}`, 'Zerleg in Partialbrüche und übersetze zurück.'); }
    if (rng.chance(0.5)) return back(`\\frac{${p * q * Math.abs(p - q) * rng.int(1, 2)}}{s(s+${p})(s+${q})}`, 'Drei Faktoren, drei Partialbrüche. Übersetze zurück.');
    const w = rng.int(2, 5);
    return back(`\\frac{${rng.chance(0.5) ? w * rng.int(1, 4) : lead(rng.int(1, 6), 's')}}{s^2+${w * w}}${b < 0 ? '-' : '+'}\\frac{${Math.abs(b)}}{(s+${p})^2}`, 'Übersetze zurück. Hier stecken eine Schwingung und ein doppelter Pol.');
  },
};
export const inverseCover: Spec = {
  id: nuGen('inverse-cover'), title: 'Partialbrüche durch Zuhalten', skills: S('laplace-back'), difficulties: [2, 3, 4, 5], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const [a, b] = pair(rng);
    const how = 'Halt den passenden Faktor im Nenner zu und setz in den Rest die Zahl ein, die ihn zu 0 macht.';
    if (l === 2) { const k = a * nz(rng, -6, 9); return ask({
      instruction: `${m(`\\frac{${k}}{s(s+${a})}=\\frac{A}{s}+\\frac{B}{s+${a}}`)}. Wie groß sind A und B?`,
      find: [{ name: 'A', value: k / a, wrong: [[k, `Halt s zu und setz 0 ein. Unten bleibt noch ${a}.`]] }, { name: 'B', value: -k / a, wrong: [[k / a, `Eingesetzt wird ${m(`s=-${a}`)}, also wird durch eine negative Zahl geteilt.`]] }],
      hints: [how, `A: ${m(`\\frac{${k}}{0+${a}}`)}. B: ${m(`\\frac{${k}}{-${a}}`)}.`], solution: `A = ${de(k / a)} und B = ${de(-k / a)}. Probe: Ohne s im Zähler müssen sich A und B aufheben.`,
    }); }
    if (l === 3) { const [A, C] = [nz(rng, -6, 6), nz(rng, -6, 6)]; const [p, q] = [A + C, A * b + C * a]; return ask({
      instruction: `${m(`\\frac{${sum2(p, q)}}{(s+${a})(s+${b})}=\\frac{A}{s+${a}}+\\frac{B}{s+${b}}`)}. Wie groß sind A und B?`,
      find: [{ name: 'A', value: A, wrong: [[C, 'A und B sind vertauscht.'], [-A, 'Achte auf das Vorzeichen im Rest-Nenner.']] }, { name: 'B', value: C, wrong: [[A, 'A und B sind vertauscht.'], [-C, 'Achte auf das Vorzeichen im Rest-Nenner.']] }],
      hints: [how, `Für A setzt du ${m(`s=-${a}`)} ein: ${m(`\\frac{${-a * p + q}}{${b - a}}`)}.`], solution: `A = ${de(A)}, B = ${de(C)}. Zur Probe: ${m(`A+B=${p}`)}, das ist die Zahl vor s.`,
    }); }
    if (l === 4) { const k = a * b * (Math.abs(a - b)) * nz(rng, -3, 3); return ask({
      instruction: `${m(`\\frac{${k}}{s(s+${a})(s+${b})}=\\frac{A}{s}+\\frac{B}{s+${a}}+\\frac{C}{s+${b}}`)}. Wie groß sind A, B und C?`,
      find: [{ name: 'A', value: k / (a * b), wrong: [[k, `Unten bleibt ${m(`${a}\\cdot ${b}`)} stehen.`]] }, { name: 'B', value: k / (-a * (b - a)), wrong: [[k / (a * (b - a)), `Bei ${m(`s=-${a}`)} ist auch das zugehaltene Stück daneben, das s, negativ.`]] }, { name: 'C', value: k / (-b * (a - b)), wrong: [[k / (b * (a - b)), `Bei ${m(`s=-${b}`)} ist auch das s negativ.`]] }],
      hints: [how, `B: ${m(`\\frac{${k}}{(-${a})\\cdot(${b - a})}`)}.`], solution: `A = ${de(k / (a * b))}, B = ${de(k / (-a * (b - a)))}, C = ${de(k / (-b * (a - b)))}. Zusammen müssen sie 0 ergeben.`,
    }); }
    const [k, w] = [rng.int(1, 6), rng.int(1, 6)];
    return ask({
      instruction: `Der Nenner ${m(`s^2+${2 * k}s+${k * k + w * w}`)} hat keine reellen Nullstellen. Schreib ihn als ${m('(s+\\delta)^2+\\omega^2')}. Wie groß sind δ und ω?`,
      find: [{ name: '\\delta', value: k, wrong: [[2 * k, 'Nimm die Hälfte der Zahl vor s, wie bei der quadratischen Ergänzung.']] }, { name: '\\omega', value: w, wrong: [[w * w, 'Das ist ω². Zieh noch die Wurzel.'], [rd(Math.sqrt(k * k + w * w), 3), 'Zieh vorher noch δ² ab.']] }],
      hints: ['Quadratisch ergänzen: die Hälfte der Zahl vor s, dann ihr Quadrat abziehen.', `${m(`${k * k + w * w}-${k}^2=${w * w}`)}.`], solution: `${m(`(s+${k})^2+${w * w}`)}. Dazu gehört eine Schwingung mit ω = ${w}, die mit ${m(ex(-k))} abklingt.`,
    });
  },
};
export const laplaceDerivative: Spec = {
  id: nuGen('laplace-derivative'), title: 'Eine Ableitung übersetzen', skills: S('laplace-ode'), difficulties: [1, 3], provokes: [B('start-forgotten')], ...VALUES,
  makeCore(rng, l) {
    const [c, e] = [nz(rng, -9, 9), nz(rng, -9, 9)];
    const k = l === 1 ? rng.int(1, 5) : 1;
    if (l === 1) { const K = (x: string) => (k === 1 ? x : `${k}(${x})`); return choose({
      instruction: `Es ist ${m(`y(0)=${c}`)}, und Y ist das Bild von y. Was ist das Bild von ${m(lead(k, "y'"))}?`,
      options: shuffle(rng, [option(m(K(`sY${signed(-c)}`)), true, 'Mal s, dann den Anfangswert abziehen.'), option(m(lead(k, 'sY')), false, 'Der Anfangswert fehlt.', 'start-forgotten'), option(m(K(`sY${signed(c)}`)), false, 'Der Anfangswert wird abgezogen.', 'start-sign'), option(m(k === 1 ? '\\frac{Y}{s}' : `\\frac{${k}Y}{s}`), false, 'Durch s teilen gehört zum Integrieren.')]),
      explanation: `${m("\\mathcal{L}\\{y'\\}=sY-y(0)")}. Aus dem Ableiten wird ein Malnehmen, das ist der ganze Trick.`,
    }); }
    return choose({
      instruction: `Es ist ${m(`y(0)=${c}`)} und ${m(`y'(0)=${e}`)}. Was ist das Bild von ${m("y''")}?`,
      options: shuffle(rng, [option(m(`s^2Y${signed(-c, 's')}${signed(-e)}`), true, 'Der Anfangswert bekommt noch ein s, die Anfangssteigung nicht.'), option(m('s^2Y'), false, 'Beide Anfangswerte fehlen.', 'start-forgotten'), option(m(`s^2Y${signed(c, 's')}${signed(e)}`), false, 'Beide werden abgezogen.', 'start-sign'), ...(c === e ? [] : [option(m(`s^2Y${signed(-e, 's')}${signed(-c)}`), false, 'Das s gehört zum Anfangswert, nicht zur Steigung.')]), option(m(`s^2Y${signed(-c)}${signed(-e)}`), false, 'Beim Anfangswert fehlt ein s.')]),
      explanation: `Zweimal dieselbe Regel: ${m("s\\cdot(sY-y(0))-y'(0)")}.`,
    });
  },
};
export const odeImage: Spec = {
  id: nuGen('ode-image'), title: 'Gleichung übersetzen und nach Y auflösen', skills: S('laplace-ode'), difficulties: [2, 3, 4], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const [a, g, c] = [rng.int(1, 9), nz(rng, -12, 20), nz(rng, -6, 8)];
    if (l === 2) return ask({
      instruction: `Übersetze ${m(`y'${signed(a, 'y')}=${g}`)} mit ${m('y(0)=0')} und lös nach Y auf: ${m('Y=\\frac{q}{s(s+r)}')}. Wie groß sind q und r?`,
      find: [{ name: 'q', value: g, wrong: [[g * a, 'Rechts steht nur das Bild der Zahl: Zahl durch s.']] }, { name: 'r', value: a, wrong: [[-a, `Links steht ${m(`sY${signed(a, 'Y')}`)}. Klammer Y aus, das Vorzeichen bleibt.`]] }],
      hints: [`Links: ${m(`sY${signed(a, 'Y')}`)}, rechts: ${m(`\\frac{${g}}{s}`)}.`, `Ausklammern: ${m(`Y\\cdot(s+${a})=\\frac{${g}}{s}`)}.`], solution: `${m(`Y=\\frac{${g}}{s(s+${a})}`)}.`,
    });
    if (l === 3) return ask({
      instruction: `Übersetze ${m(`y'${signed(a, 'y')}=${g}`)} mit ${m(`y(0)=${c}`)} und lös nach Y auf: ${m(`Y=\\frac{ps+q}{s(s+${a})}`)}. Wie groß sind p und q?`,
      find: [{ name: 'p', value: c, wrong: [[0, 'Der Anfangswert gehört auch dazu.', B('start-forgotten')], [-c, 'Auf der rechten Seite bekommt der Anfangswert ein Plus.', B('start-sign')]] }, { name: 'q', value: g, wrong: [[g + c, 'Mal s genommen wird der Anfangswert zum Teil mit s. Er bleibt getrennt.']] }],
      hints: [`Links: ${m(`sY${signed(-c)}${signed(a, 'Y')}`)}, rechts: ${m(`\\frac{${g}}{s}`)}.`, `Nach Y: ${m(`Y\\cdot(s+${a})=\\frac{${g}}{s}${signed(c)}`)}. Dann rechts auf einen Bruchstrich.`], solution: `${m(`Y=\\frac{${sum2(c, g)}}{s(s+${a})}`)}.`,
    });
    const [u, v] = pair(rng); const [A, C, e] = [u + v, u * v, nz(rng, -6, 6)];
    return ask({
      instruction: `Übersetze ${m(`y''${signed(A, "y'")}${signed(C, 'y')}=0`)} mit ${m(`y(0)=${c}`)} und ${m(`y'(0)=${e}`)}: ${m(`Y=\\frac{ps+q}{s^2${signed(A, 's')}${signed(C)}}`)}. Wie groß sind p und q?`,
      find: [{ name: 'p', value: c, wrong: [[-c, 'Auf der rechten Seite bekommen die Anfangswerte ein Plus.', B('start-sign')], [0, 'Auch der Anfangswert zählt.', B('start-forgotten')]] }, { name: 'q', value: e + A * c, wrong: [[e, `Auch ${m(lead(A, "y'"))} bringt einen Anfangswert mit: ${m(`${A}\\cdot ${c < 0 ? `(${c})` : c}`)}.`, B('start-forgotten')]] }],
      hints: [`${m("y''")} wird zu ${m(`s^2Y${signed(-c, 's')}${signed(-e)}`)}, ${m(lead(A, "y'"))} zu ${m(`${A}(sY${signed(-c)})`)}.`, `Alles ohne Y nach rechts: ${m(`${lead(c, 's')}${signed(e)}${signed(A * c)}`)}.`], solution: `${m(`p=${c}`)} und ${m(`q=${e}${signed(A * c)}=${e + A * c}`)}.`,
    });
  },
};
export const odeLaplace: Spec = {
  id: nuGen('ode-laplace'), title: 'Mit Laplace bis zur Lösung', skills: S('laplace-ode'), difficulties: [2, 3, 4, 5], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const [a, V] = [rng.int(1, 8), nz(rng, -7, 9)];
    if (l === 2) return ask({
      instruction: `Lös ${m(`y'${signed(a, 'y')}=${a * V}`)} mit ${m('y(0)=0')} über die s-Welt. Die Lösung hat die Form ${m('y=A+B\\cdot e^{rt}')}. Wie groß sind A, B und r?`,
      find: [{ name: 'A', value: V, wrong: [[a * V, `Beim Zuhalten bleibt unten noch ${a}.`]] }, { name: 'B', value: -V, wrong: [[V, 'Bei t = 0 muss 0 herauskommen, also heben sich A und B auf.']] }, { name: 'r', value: -a, wrong: [[a, 'Der Nenner s + a gehört zu einer Hochzahl mit Minus.', B('exp-sign')]] }],
      hints: [`${m(`Y=\\frac{${a * V}}{s(s+${a})}`)}.`, `Zerlegt: ${m(`\\frac{${V}}{s}${signed(-V) ? (V > 0 ? '-' : '+') : ''}\\frac{${Math.abs(V)}}{s+${a}}`)}.`], solution: `${m(`y=${V}${signed(-V, ex(-a))}`)}. Probe: Bei t = 0 kommt 0 heraus, nach langer Zeit ${de(V)}.`,
    });
    const c = until(() => { const x = nz(rng, -8, 9); return x === V ? null : x; });
    if (l === 3) return ask({
      instruction: `Lös ${m(`y'${signed(a, 'y')}=${a * V}`)} mit ${m(`y(0)=${c}`)} über die s-Welt: ${m(`y=A+B\\cdot ${ex(-a)}`)}. Wie groß sind A und B?`,
      find: [{ name: 'A', value: V, wrong: [[a * V, `Beim Zuhalten bleibt unten noch ${a}.`]] }, { name: 'B', value: c - V, wrong: [[-V, 'Das wäre richtig, wenn der Anfangswert 0 wäre.', B('start-forgotten')], [-c - V, 'Der Anfangswert bekommt rechts ein Plus.', B('start-sign')]] }],
      hints: [`${m(`Y=\\frac{${sum2(c, a * V)}}{s(s+${a})}`)}.`, `Für B setzt du ${m(`s=-${a}`)} ein: ${m(`\\frac{${-a * c + a * V}}{-${a}}`)}.`], solution: `${m(`y=${V}${signed(c - V, ex(-a))}`)}. Bei t = 0 kommt ${de(c)} heraus.`,
    });
    const [p, q] = pair(rng);
    if (l === 4) { const A = nz(rng, -5, 5); const k = A * (p - q); return ask({
      instruction: `Lös ${m(`y'${signed(p, 'y')}=${lead(k, ex(-q))}`)} mit ${m('y(0)=0')}: ${m(`y=A\\cdot ${ex(-q)}+B\\cdot ${ex(-p)}`)}. Wie groß sind A und B?`,
      find: [{ name: 'A', value: A, wrong: [[k, `Beim Zuhalten bleibt unten ${m(`${p}-${q}`)} stehen.`], [-A, 'A und B sind vertauscht.']] }, { name: 'B', value: -A, wrong: [[A, 'Bei t = 0 muss 0 herauskommen.']] }],
      hints: [`${m(`Y=\\frac{${k}}{(s+${q})(s+${p})}`)}.`, `Für A setzt du ${m(`s=-${q}`)} ein.`], solution: `${m(`y=${lead(A, ex(-q))}${signed(-A, ex(-p))}`)}.`,
    }); }
    const k = rng.int(1, 3) * p * q * Math.abs(p - q); const [A, Bv, C] = [k / (p * q), k / (-p * (q - p)), k / (-q * (p - q))];
    return ask({
      instruction: `Lös ${m(`y''${signed(p + q, "y'")}${signed(p * q, 'y')}=${k}`)} mit ${m("y(0)=0")} und ${m("y'(0)=0")}: ${m(`y=A+B\\cdot ${ex(-p)}+C\\cdot ${ex(-q)}`)}. Wie groß sind A, B und C?`,
      find: [{ name: 'A', value: A, wrong: [[k, `Im Endzustand sind beide Ableitungen 0, übrig bleibt ${m(`${p * q}y=${k}`)}.`]] }, { name: 'B', value: Bv, wrong: [[-Bv, `Bei ${m(`s=-${p}`)} ist auch das s im Nenner negativ.`], [C, 'B und C sind vertauscht.']] }, { name: 'C', value: C, wrong: [[-C, `Bei ${m(`s=-${q}`)} ist auch das s im Nenner negativ.`], [Bv, 'B und C sind vertauscht.']] }],
      hints: [`${m(`Y=\\frac{${k}}{s(s+${p})(s+${q})}`)}.`, 'Dreimal zuhalten: bei 0, bei der ersten und bei der zweiten Nullstelle.'], solution: `${m(`y=${A}${signed(Bv, ex(-p))}${signed(C, ex(-q))}`)}. Probe: ${m(`${A}${signed(Bv)}${signed(C)}=0`)}.`,
    });
  },
};
export const LAPLACE_GENERATORS: readonly Spec[] = [laplaceLines, laplaceMatch, laplaceEnds, inverseLines, inverseCover, laplaceDerivative, odeImage, odeLaplace];
