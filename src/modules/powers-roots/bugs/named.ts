/** Denkfehler aus Lieferung 1 „Grundlagen“ (p29): Potenzen, Wurzeln, Logarithmen. */
import { mutateEverywhere, type LocalMutation } from '@core/cas/bugs/helpers';
import type { BugCategory, BugPattern } from '@core/cas/types';
import { add, div, equals, isNum, isOp, mul, neg, num, numR, op, pow, variables } from '@core/math/ast';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode } from '@core/math/types';
import { prBug, prSkill } from '../ids';
import { factorsOf, isOne, productOf } from '../rules/util';

const pattern = (slug: string, title: string, category: BugCategory, skill: string, wrong: string, right: string, misconception: string, local: (n: ExprNode) => readonly LocalMutation[]): BugPattern => ({
  id: prBug(slug),
  title,
  category,
  misconception,
  wrongLaw: asLatex(wrong),
  correctLaw: asLatex(right),
  applicableTo: ['expression', 'equation'],
  remediationSkills: [prSkill(skill)],
  mutate: (ast) => mutateEverywhere(ast, prBug(slug), local),
});

const E: ExprNode = { kind: 'const', name: 'ExponentialE' };
const isE = (n: ExprNode): boolean => n.kind === 'const' && n.name === 'ExponentialE';
const whole = (n: ExprNode, min: number): boolean => isNum(n) && n.value.den === 1 && n.value.num >= min;
const abs = (n: ExprNode): { neg: boolean; body: ExprNode } => (isOp(n, 'Negate') ? { neg: true, body: n.args[0]! } : isNum(n) && n.value.num < 0 ? { neg: true, body: numR(Q.neg(n.value)) } : { neg: false, body: n });
const times = (a: ExprNode, b: ExprNode): ExprNode => (isNum(a) && isNum(b) ? numR(Q.mul(a.value, b.value)) : mul(a, b));
const plus = (a: ExprNode, b: ExprNode): ExprNode => (isNum(a) && isNum(b) ? numR(Q.add(a.value, b.value)) : add(a, b));

/** Zahl vor einer Potenz: 2·3² oder 3·2ˣ. */
const numberTimesPower = (n: ExprNode): { k: ExprNode; base: ExprNode; exp: ExprNode; rest: ExprNode[] } | undefined => {
  if (!isOp(n, 'Multiply')) return undefined;
  const k = n.args.find((a) => isNum(a) && Math.abs(a.value.num / a.value.den) !== 1);
  const p = n.args.find((a) => isOp(a, 'Power'));
  if (!k || !p || !isOp(p, 'Power')) return undefined;
  return { k, base: p.args[0]!, exp: p.args[1]!, rest: n.args.filter((a) => a !== k && a !== p) };
};

interface RootTerm { readonly c: ExprNode; readonly in: ExprNode; readonly index: ExprNode; readonly neg: boolean }
const asRoot = (t: ExprNode): RootTerm | undefined => {
  const a = abs(t);
  const fs = factorsOf(a.body);
  const r = fs.find((f) => isOp(f, 'Sqrt') || isOp(f, 'Root'));
  if (!r || r.kind !== 'op') return undefined;
  const rest = fs.filter((f) => f !== r).map(abs);
  if (rest.some((f) => !isNum(f.body))) return undefined;
  return { c: productOf(rest.map((f) => f.body)), in: r.args[0]!, index: r.op === 'Root' ? r.args[1]! : num(2), neg: a.neg !== rest.some((f) => f.neg) };
};
const rootOf = (x: ExprNode, index: ExprNode): ExprNode => (isNum(index) && index.value.num === 2 ? op('Sqrt', x) : op('Root', x, index));
const signed = (minus: boolean, x: ExprNode): ExprNode => (minus ? (isNum(x) ? numR(Q.neg(x.value)) : neg(x)) : x);

/** Zwei verschiedene Wurzeln in einer Summe. */
const rootPairs = (n: ExprNode): { a: RootTerm; b: RootTerm; rest: ExprNode[] }[] => {
  if (!isOp(n, 'Add')) return [];
  const rs = n.args.map(asRoot);
  const out: { a: RootTerm; b: RootTerm; rest: ExprNode[] }[] = [];
  for (let i = 0; i < rs.length; i++)
    for (let j = i + 1; j < rs.length; j++) {
      const [a, b] = [rs[i], rs[j]];
      if (a && b && equals(a.index, b.index) && !equals(a.in, b.in)) out.push({ a, b, rest: n.args.filter((_, k) => k !== i && k !== j) });
    }
  return out;
};
const withRest = (x: ExprNode, rest: readonly ExprNode[]): ExprNode => (rest.length ? add(x, ...rest) : x);

const logOf = (n: ExprNode): { arg: ExprNode; base: ExprNode } | undefined => (isOp(n, 'Ln') ? { arg: n.args[0]!, base: E } : isOp(n, 'Log') ? { arg: n.args[0]!, base: n.args[1]! } : undefined);
const mkLog = (arg: ExprNode, base: ExprNode): ExprNode => (isE(base) ? op('Ln', arg) : op('Log', arg, base));

export const PR_NAMED_PATTERNS: readonly BugPattern[] = [
  pattern('number-joins-power', 'Vorzahl mit in die Potenz genommen', 'order-of-operations', 'power-definition', '2\\cdot a^2=(2a)^2', '2\\cdot a^2=2\\cdot a\\cdot a',
    'Die Hochzahl gehört nur zu dem, was direkt vor ihr steht. Zwei quadratische Fliesen mit 3 dm Kante haben zusammen 2 · 3² = 18 dm². Eine einzige Fliese mit 6 dm Kante hätte 6² = 36 dm², das ist doppelt so viel. Also erst hoch, dann mal.', (n) => {
      const p = numberTimesPower(n);
      if (!p || !whole(p.exp, 2)) return [];
      return [{ buggy: productOf([pow(times(p.k, p.base), p.exp), ...p.rest]), correct: n }];
    }),
  pattern('factor-into-base', 'Vorfaktor in die Basis gezogen', 'power-laws', 'same-exponent', '3\\cdot 2^x=6^x', '3\\cdot 2^x=3\\cdot\\left(2^x\\right)',
    'Drei Hefezellen, die sich jede Stunde verdoppeln, sind nach zwei Stunden 3 · 2² = 12 Zellen. Mit 6² kämst du auf 36, also hätte sich jede Stunde die Zahl versechsfacht. Die 3 ist nur der Start, sie nimmt an der Potenz nicht teil.', (n) => {
      const p = numberTimesPower(n);
      if (!p || isNum(p.exp) || !variables(p.exp).size) return [];
      return [{ buggy: productOf([pow(times(p.k, p.base), p.exp), ...p.rest]), correct: n }];
    }),
  pattern('sqrt-sum-merge', 'Zwei Wurzeln zu einer zusammengezogen', 'power-laws', 'root-laws', '\\sqrt{a}+\\sqrt{b}=\\sqrt{a+b}', '\\sqrt{a}\\cdot\\sqrt{b}=\\sqrt{a\\cdot b}',
    'Eine Wurzel ist die Kante eines Quadrats. Legst du ein Quadrat mit 9 cm² und eins mit 16 cm² nebeneinander, sind die Kanten zusammen 3 + 4 = 7 cm lang. Ein Quadrat mit 25 cm² hat aber nur 5 cm Kante. Wurzeln fasst du nur bei Mal zusammen, nie bei Plus.', (n) =>
      rootPairs(n).filter(({ a, b }) => isOne(a.c) && isOne(b.c) && !a.neg).map(({ a, b, rest }) => ({ buggy: withRest(rootOf(plus(a.in, signed(b.neg, b.in)), a.index), rest), correct: n }))),
  pattern('unlike-roots', 'Verschiedene Wurzeln zusammengezählt', 'power-laws', 'root-laws', '3\\sqrt{a}+2\\sqrt{b}=5\\sqrt{a+b}', '3\\sqrt{a}+2\\sqrt{a}=5\\sqrt{a}',
    '3 Äpfel und 2 Birnen sind keine 5 Apfelbirnen. √2 und √3 sind genauso verschiedene Sorten. Zusammenzählen darfst du nur gleiche Wurzeln. Oft lohnt es sich, vorher teilweise zu ziehen: √8 = 2√2 passt dann zu √2.', (n) =>
      rootPairs(n).filter(({ a, b }) => !(isOne(a.c) && isOne(b.c))).flatMap(({ a, b, rest }) => {
        const c = plus(signed(a.neg, a.c), signed(b.neg, b.c));
        return [plus(a.in, b.in), a.in, b.in].map((x) => ({ buggy: withRest(mul(c, rootOf(x, a.index)), rest), correct: n }));
      })),
  pattern('exponent-sum-split', 'Hochzahl mit Plus in eine Summe zerlegt', 'power-laws', 'product-same-base', 'a^{x+2}=a^x+a^2', 'a^{x+2}=a^x\\cdot a^2',
    'Plus in der Hochzahl heißt mal bei den Potenzen. Ein Blatt Papier verdoppelt mit jedem Falten seine Lagen: Nach 3 Mal sind es 8, nach 2 weiteren Malen 8 · 4 = 32 und nicht 8 + 4 = 12.', (n) => {
      if (!isOp(n, 'Power') || !isOp(n.args[1]!, 'Add')) return [];
      const base = n.args[0]!;
      const ts = n.args[1].args.map(abs);
      return [
        { buggy: add(...ts.map((t) => signed(t.neg, pow(base, t.body)))), correct: productOf(n.args[1].args.map((t) => pow(base, t))) },
        ...(ts.some((t) => t.neg) ? [{ buggy: add(...n.args[1].args.map((t) => pow(base, t))), correct: productOf(n.args[1].args.map((t) => pow(base, t))) }] : []),
      ];
    }),
  pattern('log-difference-split', 'Logarithmus einer Differenz zerlegt', 'power-laws', 'log-laws', '\\ln(a-b)=\\ln a-\\ln b', '\\ln\\frac{a}{b}=\\ln a-\\ln b',
    'Minus zwischen zwei Logarithmen gehört zu einem Bruch, nicht zu einer Differenz. Probier es mit Zehnerpotenzen: lg 1000 − lg 10 = 3 − 1 = 2. Das ist lg 100, also lg(1000 : 10). lg(1000 − 10) wäre lg 990, fast 3. Für ln(x − 2) gibt es kein Gesetz, der Term bleibt stehen.', (n) => {
      const l = logOf(n);
      if (l && isOp(l.arg, 'Add') && l.arg.args.length === 2) {
        const [a, b] = l.arg.args.map(abs) as [ReturnType<typeof abs>, ReturnType<typeof abs>];
        return !a.neg && b.neg ? [{ buggy: add(mkLog(a.body, l.base), neg(mkLog(b.body, l.base))), correct: n }] : [];
      }
      if (!isOp(n, 'Add') || n.args.length !== 2 || !isOp(n.args[1]!, 'Negate')) return [];
      const [a, b] = [logOf(n.args[0]!), logOf(n.args[1].args[0]!)];
      if (!a || !b || !equals(a.base, b.base)) return [];
      return [{ buggy: mkLog(plus(a.arg, signed(true, b.arg)), a.base), correct: mkLog(div(a.arg, b.arg), a.base) }];
    }),
  pattern('power-numerator-only', 'Nur der Zähler bekommt die Hochzahl', 'power-laws', 'same-exponent', '\\left(\\frac{a}{b}\\right)^2=\\frac{a^2}{b}', '\\left(\\frac{a}{b}\\right)^2=\\frac{a^2}{b^2}',
    'Hoch 2 heißt: der ganze Bruch zweimal als Faktor, also oben und unten. Verkleinerst du einen Plan auf ein Drittel, schrumpfen Länge und Breite. Die Fläche ist dann nicht ein Drittel, sondern ein Neuntel.', (n) => {
      if (!isOp(n, 'Power') || !whole(n.args[1]!, 2)) return [];
      const [b, e] = n.args as [ExprNode, ExprNode];
      const f = isOp(b, 'Divide') ? b.args : isNum(b) && b.value.den !== 1 ? [num(b.value.num), num(b.value.den)] : undefined;
      return f ? [{ buggy: div(pow(f[0]!, e), f[1]!), correct: div(pow(f[0]!, e), pow(f[1]!, e)) }] : [];
    }),
  pattern('log-quotient-cancel', 'Logarithmen wie Faktoren gekürzt', 'cancellation', 'log-laws', '\\frac{\\ln a}{\\ln b}=\\frac{a}{b}', '\\frac{\\ln a}{\\ln b}=\\log_b a',
    'ln ist kein Faktor, den man wegkürzen kann, sondern ein Befehl wie die Wurzeltaste. ln 8 : ln 2 fragt: Wie oft musst du verdoppeln, bis aus 1 eine 8 wird? Dreimal, denn 2³ = 8. Mit 8 : 2 = 4 hättest du ausgerechnet, wie viele Zweierpäckchen in 8 stecken.', (n) => {
      if (!isOp(n, 'Divide')) return [];
      const [a, b] = [logOf(n.args[0]!), logOf(n.args[1]!)];
      return a && b && equals(a.base, b.base) ? [{ buggy: div(a.arg, b.arg), correct: mkLog(a.arg, b.arg) }] : [];
    }),
  pattern('inverse-cancel-early', 'e und ln trotz Faktor dazwischen aufgehoben', 'power-laws', 'log-laws', '\\ln\\left(2e^x\\right)=2x', '\\ln\\left(2e^x\\right)=\\ln 2+x',
    'e und ln heben sich nur auf, wenn sie direkt aufeinandertreffen. Es ist wie bei Handschuh und Ring: Steckst du erst den Handschuh an und dann den Ring darüber, bekommst du den Handschuh nicht einfach herunter. Bei ln(2eˣ) steht die 2 dazwischen: Zerleg erst in ln 2 + ln eˣ. Bei e^(2 ln x) wandert die 2 zuerst in den Logarithmus: e^(ln x²) = x².', (n) => {
      const l = logOf(n);
      if (l && isOp(l.arg, 'Multiply')) {
        const p = l.arg.args.find((f) => isOp(f, 'Power') && equals(f.args[0]!, l.base));
        if (!p || !isOp(p, 'Power')) return [];
        const rest = l.arg.args.filter((f) => f !== p);
        return [{ buggy: productOf([...rest, p.args[1]!]), correct: add(mkLog(productOf(rest), l.base), p.args[1]!) }];
      }
      if (!isOp(n, 'Power') || !isOp(n.args[1]!, 'Multiply')) return [];
      const inner = n.args[1].args.find((f) => { const g = logOf(f); return g && equals(g.base, n.args[0]!); });
      const g = inner && logOf(inner);
      if (!g) return [];
      const rest = n.args[1].args.filter((f) => f !== inner);
      return [{ buggy: productOf([...rest, g.arg]), correct: pow(g.arg, productOf(rest)) }];
    }),
  pattern('root-of-negative', 'Wurzel aus einer negativen Zahl gezogen', 'roots', 'root-definition', '(-3)^2=-9', '(-3)^2=9',
    'Gesucht ist eine Zahl, die mit sich selbst malgenommen −9 ergibt. (−3) · (−3) ist aber +9, und 3 · 3 auch. Kein quadratisches Grundstück hat eine negative Fläche. Bei der dritten Wurzel geht es: (−2) · (−2) · (−2) = −8.', (n) => {
      if (!isOp(n, 'Sqrt') && !(isOp(n, 'Root') && isNum(n.args[1]!) && n.args[1].value.num % 2 === 0)) return [];
      const x = n.args[0]!;
      return isNum(x) && x.value.num < 0 ? [{ buggy: neg(n.op === 'Sqrt' ? op('Sqrt', numR(Q.neg(x.value))) : op('Root', numR(Q.neg(x.value)), n.args[1]!)) }] : [];
    }),
  pattern('root-number-only', 'Wurzel nur aus der Zahl gezogen', 'power-laws', 'root-laws', '\\sqrt{4a}=2a', '\\sqrt{4a}=2\\sqrt{a}',
    'Die Wurzel gilt für jeden Faktor darunter, auch für das x. Mach die Probe rückwärts: (2x)² = 4x² und nicht 4x. Aus der 4 wird eine 2, vom x bleibt √x stehen.', (n) => {
      if (!isOp(n, 'Sqrt') && !isOp(n, 'Root')) return [];
      const index = n.op === 'Root' ? n.args[1]! : num(2);
      if (!isNum(index) || index.value.den !== 1 || !isOp(n.args[0]!, 'Multiply')) return [];
      const fs = n.args[0].args;
      const k = fs.find((f) => isNum(f));
      if (!k || !isNum(k) || fs.length < 2) return [];
      const r = Q.nthRoot(k.value, index.value.num);
      const rest = fs.filter((f) => f !== k);
      return r.kind === 'exact' ? [{ buggy: productOf([numR(r.value), ...rest]), correct: mul(numR(r.value), rootOf(productOf(rest), index)) }] : [];
    }),
  pattern('odd-power-sign', 'Minus bei ungerader Hochzahl verschluckt', 'sign', 'power-definition', '(-a)^3=a^3', '(-a)^3=-a^3',
    'Jedes Minus dreht das Vorzeichen einmal um. Es ist wie ein Lichtschalter: Zweimal drücken und alles ist wie vorher, beim dritten Mal ist es wieder umgeschaltet. (−2) · (−2) · (−2) = 4 · (−2) = −8. Gerade Hochzahl gibt plus, ungerade gibt minus.', (n) => {
      if (!isOp(n, 'Power') || !whole(n.args[1]!, 3) || (n.args[1] as { value: { num: number } }).value.num % 2 === 0) return [];
      const b = abs(n.args[0]!);
      return b.neg ? [{ buggy: pow(b.body, n.args[1]!), correct: neg(pow(b.body, n.args[1]!)) }] : [];
    }),
];
