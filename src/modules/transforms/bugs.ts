/** Fehlermuster Laplace und Fourier. Fehler beim Übersetzen erkennt die App auch in deinen eigenen Zeilen. */
import type { BugPattern } from '@core/cas/types';
import { mutateEverywhere } from '@core/cas/bugs/helpers';
import { add, isOp, key, mul, num, numR } from '@core/math/ast';
import { pieceOriginal, piecesOf, ratioOf, tableImage, tableTerm, type Piece, type TableTerm } from '@core/math/laplace';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode, type Rational } from '@core/math/types';
import { nuBug, nuSkill } from '../numerics/ids';
import { neat } from '../integrals/rules/neat';
import { damped } from './rules';

type Mutate = BugPattern['mutate'];
const sum = (xs: readonly ExprNode[]): ExprNode => (xs.length === 0 ? num(0) : xs.length === 1 ? xs[0]! : add(...xs));
const parts = (u: ExprNode): readonly ExprNode[] => (isOp(u, 'Add') ? u.args : [u]);
/** Beim Übersetzen einen Tafel-Eintrag falsch ablesen; undefined = dieser Summand bleibt richtig. */
const forward = (slug: string, f: (t: TableTerm) => ExprNode | undefined): Mutate => (ast) => mutateEverywhere(ast, nuBug(slug), (n) => {
  if (!isOp(n, 'Laplace')) return [];
  const ts = parts(n.args[0]!).map(tableTerm);
  if (ts.some((t) => !t)) return [];
  const bad = ts.map((t) => f(t!));
  if (bad.every((b) => !b)) return [];
  const correct = neat(sum(ts.map((t) => tableImage(t!))));
  const buggy = neat(sum(bad.map((b, i) => b ?? tableImage(ts[i]!))));
  return key(buggy) === key(correct) ? [] : [{ buggy, correct }];
});
/** Dasselbe auf dem Rückweg, Partialbruch für Partialbruch. */
const backward = (slug: string, f: (ps: readonly Piece[], U: ExprNode) => ExprNode | undefined): Mutate => (ast) => mutateEverywhere(ast, nuBug(slug), (n) => {
  if (!isOp(n, 'InvLaplace')) return [];
  const ps = piecesOf(n.args[0]!);
  const right = ps?.map(pieceOriginal);
  if (!ps || right!.some((x) => !x)) return [];
  const bad = f(ps, n.args[0]!);
  const correct = neat(sum(right!.flatMap((x) => x!)));
  return bad && key(neat(bad)) !== key(correct) ? [{ buggy: neat(bad), correct }] : [];
});
const both = (...ms: Mutate[]): Mutate => (ast, ...rest) => ms.flatMap((f) => f(ast, ...rest));
const flip = (r: Rational): Rational => Q.neg(r);

const pattern = (slug: string, skill: string, title: string, misconception: string, wrong: string, right: string, mutate: Mutate = () => []): BugPattern => ({
  id: nuBug(slug), title, category: 'functions', misconception, wrongLaw: asLatex(wrong), correctLaw: asLatex(right), applicableTo: ['expression'], remediationSkills: [nuSkill(skill)], mutate,
});

export const TF_BUG_PATTERNS: readonly BugPattern[] = [
  pattern('exp-sign', 'laplace-table', 'Vorzeichen in der Hochzahl nicht gedreht', 'Im Nenner steht s minus die Zahl aus der Hochzahl. Bei \\(e^{-2t}\\) wird daraus s + 2. Merkhilfe: Der Nenner ist genau dann 0, wenn s die Zahl aus der Hochzahl ist.', '\\mathcal{L}\\left\\{e^{-2t}\\right\\}=\\frac{1}{s-2}', '\\mathcal{L}\\left\\{e^{-2t}\\right\\}=\\frac{1}{s+2}',
    both(forward('exp-sign', (t) => (Q.isZero(t.a) ? undefined : tableImage({ ...t, a: flip(t.a) }))), backward('exp-sign', (ps) => (ps.every((p) => Q.isZero(p.r)) ? undefined : sum(ps.flatMap((p) => pieceOriginal({ ...p, r: flip(p.r) }) ?? [])))))),
  pattern('constant-kept', 'laplace-table', 'Zahl stehen gelassen', 'Auch eine Zahl ist eine Funktion der Zeit: Sie ist ab 0 immer gleich hoch. Ihr Bild ist die Zahl geteilt durch s.', '\\mathcal{L}\\left\\{3\\right\\}=3', '\\mathcal{L}\\left\\{3\\right\\}=\\frac{3}{s}',
    forward('constant-kept', (t) => (t.n === 0 && Q.isZero(t.a) && !t.wave ? numR(t.c) : undefined))),
  pattern('factorial', 'laplace-table', 'Fakultät im Zähler vergessen', 'Bei \\(t^2\\) steht oben 2, bei \\(t^3\\) schon 6. Jedes weitere t bringt einen Faktor mit: 1, 1 · 2, 1 · 2 · 3.', '\\mathcal{L}\\left\\{t^3\\right\\}=\\frac{1}{s^4}', '\\mathcal{L}\\left\\{t^3\\right\\}=\\frac{6}{s^4}',
    forward('factorial', (t) => (t.n > 1 && !t.wave ? tableImage({ ...t, c: Q.div(t.c, Q.rat(Array.from({ length: t.n }, (_, i) => i + 1).reduce((a, b) => a * b, 1)))! }) : undefined))),
  pattern('product-laplace', 'laplace-table', 'Produkt Faktor für Faktor übersetzt', 'Nur Summen darf man einzeln übersetzen. Bei einem Produkt mit einer e-Funktion verschiebst du stattdessen s.', '\\mathcal{L}\\left\\{t\\cdot e^{-2t}\\right\\}=\\frac{1}{s^2}\\cdot\\frac{1}{s+2}', '\\mathcal{L}\\left\\{t\\cdot e^{-2t}\\right\\}=\\frac{1}{(s+2)^2}',
    forward('product-laplace', (t) => (damped(t) ? mul(tableImage({ ...t, a: Q.ZERO }), tableImage({ c: Q.ONE, n: 0, a: t.a })) : undefined))),
  pattern('sine-factor', 'laplace-back', 'Beim Sinus den Faktor vergessen', 'Zu \\(\\sin(3t)\\) gehört oben eine 3. Steht dort nur eine 1, fehlt dir der Faktor 3, und du teilst zum Ausgleich durch 3.', '\\mathcal{L}^{-1}\\left\\{\\frac{1}{s^2+9}\\right\\}=\\sin(3t)', '\\mathcal{L}^{-1}\\left\\{\\frac{1}{s^2+9}\\right\\}=\\frac{1}{3}\\sin(3t)',
    both(backward('sine-factor', (ps) => {
      if (ps.every((p) => !p.wave || Q.isZero(p.wave.B) || Q.eq(p.wave.w2, Q.ONE))) return undefined;
      return sum(ps.flatMap((p) => (p.wave ? pieceOriginal({ ...p, wave: { ...p.wave, B: Q.mul(p.wave.B, Q.rat(Math.sqrt(p.wave.w2.num), Math.sqrt(p.wave.w2.den))) } }) : pieceOriginal(p)) ?? []));
    }), forward('sine-factor', (t) => (t.wave?.kind === 'Sin' && !Q.eq(t.wave.w, Q.ONE) ? tableImage({ ...t, c: Q.div(t.c, t.wave.w)! }) : undefined)))),
  pattern('fraction-split', 'laplace-back', 'Faktoren im Nenner einzeln zurückübersetzt', 'Ein Produkt darf man nicht Faktor für Faktor übersetzen, auch nicht im Nenner. Zerleg den Bruch zuerst in eine Summe.', '\\mathcal{L}^{-1}\\left\\{\\frac{5}{s(s+5)}\\right\\}=5\\cdot 1\\cdot e^{-5t}', '\\mathcal{L}^{-1}\\left\\{\\frac{5}{s(s+5)}\\right\\}=1-e^{-5t}',
    backward('fraction-split', (ps, U) => {
      const f = ratioOf(U, 's');
      if (!f || f.top.length !== 1 || ps.length < 2 || ps.some((p) => p.wave || p.m > 1)) return undefined;
      return mul(numR(Q.div(f.top[0]!, f.low.at(-1)!)!), ...ps.map((p) => pieceOriginal({ r: p.r, m: 1, A: Q.ONE })![0]!));
    })),
  pattern('start-forgotten', 'laplace-ode', 'Anfangswert weggelassen', 'Beim Übersetzen von y′ wird der Anfangswert abgezogen. Nur wenn er 0 ist, bleibt s · Y allein stehen.', "\\mathcal{L}\\left\\{y'\\right\\}=s\\cdot Y", "\\mathcal{L}\\left\\{y'\\right\\}=s\\cdot Y-y(0)"),
  pattern('start-sign', 'laplace-ode', 'Anfangswert addiert', 'Der Anfangswert wird abgezogen. Erst wenn du ihn auf die andere Seite bringst, bekommt er ein Plus.', "\\mathcal{L}\\left\\{y'\\right\\}=s\\cdot Y+y(0)", "\\mathcal{L}\\left\\{y'\\right\\}=s\\cdot Y-y(0)"),
  pattern('flipped-ratio', 'transfer', 'Eingang durch Ausgang geteilt', 'Die Übertragungsfunktion sagt, was am Ausgang ankommt, wenn du am Eingang etwas hineingibst. Der Ausgang steht deshalb oben.', 'G=\\frac{\\text{Eingang}}{\\text{Ausgang}}', 'G=\\frac{\\text{Ausgang}}{\\text{Eingang}}'),
  pattern('pole-sign', 'transfer', 'Pol mit falschem Vorzeichen', 'Der Pol ist die Zahl, die den Nenner zu 0 macht. Bei \\(1+2s\\) ist das \\(-\\frac{1}{2}\\). Links von 0 heißt: klingt ab.', '1+2s=0:\\;s=\\frac{1}{2}', '1+2s=0:\\;s=-\\frac{1}{2}'),
  pattern('gains-added', 'transfer', 'Verstärkungen addiert', 'Der zweite Baustein verstärkt das, was der erste schon verstärkt hat. Hintereinander heißt also malnehmen.', 'G=G_1+G_2', 'G=G_1\\cdot G_2'),
  pattern('feedback-minus', 'transfer', 'Beim Regelkreis unten Minus geschrieben', 'Beim Regelkreis wird der Ausgang vom Sollwert abgezogen. Nach dem Umstellen wird daraus ein Plus im Nenner.', 'G_w=\\frac{G}{1-G}', 'G_w=\\frac{G}{1+G}'),
  pattern('mean-doubled', 'fourier-series', 'a₀ für den Mittelwert gehalten', 'In der Reihe steht a₀ halbe. Der Mittelwert ist also die Hälfte von a₀.', '\\text{Mittelwert}=a_0', '\\text{Mittelwert}=\\frac{a_0}{2}'),
  pattern('even-harmonics', 'fourier-series', 'Rechteck mit allen Oberwellen', 'Beim gleichmäßigen Rechteck heben sich die geraden Oberwellen genau weg. Es bleiben nur 1, 3, 5, 7 und so weiter.', 'b_2=\\frac{4}{2\\pi}', 'b_2=0'),
  pattern('even-odd-swapped', 'symmetry', 'Sinus und Kosinus vertauscht', 'Der Kosinus ist links und rechts gleich, also gerade. Eine gerade Funktion besteht deshalb nur aus Kosinuswellen, und die \\(b_n\\) fallen weg.', 'f\\text{ gerade}\\Rightarrow a_n=0', 'f\\text{ gerade}\\Rightarrow b_n=0'),
  pattern('amplitudes-added', 'spectrum', 'Sinus- und Kosinusanteil addiert', 'Die beiden Wellen haben ihre Höhepunkte nicht gleichzeitig. Zusammen gelten sie wie zwei Seiten im rechtwinkligen Dreieck.', 'A=a+b', 'A=\\sqrt{a^2+b^2}'),
  pattern('loudest-first', 'spectrum', 'Stärkste Frequenz für den Grundton gehalten', 'Der Grundton ist die Zahl, von der alle anderen ein Vielfaches sind. Bei vielen Instrumenten ist ein Oberton lauter.', 'f_0=\\text{lauteste Frequenz}', 'f_0=\\text{größte Zahl, die in alle passt}'),
  pattern('shorter-narrower', 'fourier-transform', 'Kurzer Impuls, schmales Spektrum', 'Es ist umgekehrt: Je kürzer etwas dauert, desto mehr Frequenzen braucht es. Ein Knall enthält alle, ein langer Ton nur eine.', 'T\\text{ halb}\\Rightarrow\\text{Breite halb}', 'T\\text{ halb}\\Rightarrow\\text{Breite doppelt}'),
  pattern('bin-is-hertz', 'dft', 'Platznummer für Hertz gehalten', 'k zählt nur, wie viele ganze Schwingungen in die Aufnahme passen. Erst mal \\(\\frac{f_s}{N}\\) wird daraus eine Frequenz.', 'k=3:\\;f=3\\text{ Hz}', 'k=3:\\;f=3\\cdot\\frac{f_s}{N}'),
  pattern('mirror-as-tone', 'dft', 'Spiegelbild für einen echten Ton gehalten', 'Oberhalb der halben Abtastrate wiederholt sich das Spektrum gespiegelt. Ein zu hoher Ton taucht weiter unten auf.', 'f>\\frac{f_s}{2}\\text{ wird richtig erkannt}', 'f>\\frac{f_s}{2}\\text{ erscheint bei }f_s-f'),
];
