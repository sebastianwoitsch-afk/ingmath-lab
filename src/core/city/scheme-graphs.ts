/** Schemata „Umkehrfunktion“, „Definitionsbereich-Check“ und „Verwandlungs-Reihe“ (p31). */
import { N, line, near, par, plusTex, polyTex, polyText, show, signed, tex, type Raw, type Scheme, type SchemeStep } from './scheme-kit';

/* ---------- Umkehrfunktion ---------- */
const FORMS = ['x', 'x²', '√x', 'eˣ', 'ln x'] as const;
type Form = (typeof FORMS)[number];
const UNDO: Record<Form, string> = { x: '', 'x²': 'Wurzel ziehen', '√x': 'quadrieren', eˣ: 'ln nehmen', 'ln x': 'e hoch nehmen' };
const inv = (v: Raw) => ({ f: v.f as Form, a: N(v, 'a'), b: N(v, 'b'), c: N(v, 'c') });
const inside = (f: Form, b: number): string => {
  const u = polyText([1, b]);
  return f === 'x' ? (b ? `(${u})` : 'x') : f === 'x²' ? (b ? `(${u})²` : 'x²') : f === '√x' ? `√${b ? `(${u})` : 'x'}` : f === 'eˣ' ? `e hoch ${b ? `(${u})` : 'x'}` : `ln(${u})`;
};
const outer = (a: number, s: string, c: number): string => `${a === 1 ? '' : a === -1 ? '−' : `${show(a)} · `}${s}${c ? ` ${signed(c)}` : ''}`;
/** Innere Zahl für eine Probe ohne krumme Werte: Eingang, Ausgang. */
const TEST: Record<Form, readonly [number, number]> = { x: [2, 2], 'x²': [2, 4], '√x': [4, 2], eˣ: [0, 1], 'ln x': [1, 0] };
/** (x − c) : a als Formel. */
const quotient = (a: number, c: number): string => {
  if (a === 1) return polyTex([1, -c]);
  return Number.isInteger(a) ? `\\frac{${a < 0 ? polyTex([-1, c]) : polyTex([1, -c])}}{${Math.abs(a)}}`.replace(/^\\frac\{(.*)\}\{1\}$/, '$1') : polyTex([1 / a, -c / a]);
};

/* ---------- Definitionsbereich ---------- */
interface Edge {
  readonly at: number;
  readonly closed: boolean;
  /** Bereich liegt rechts von der Grenze. */
  readonly right: boolean;
}
const given = (v: Raw, k: string): boolean => (v[k] ?? '').trim() !== '';
const domain = (v: Raw) => {
  const hole = given(v, 'a') ? -N(v, 'b') / N(v, 'a') : undefined;
  const root: Edge | undefined = given(v, 'c') ? { at: -N(v, 'd') / N(v, 'c'), closed: true, right: N(v, 'c') > 0 } : undefined;
  const log: Edge | undefined = given(v, 'e') ? { at: -N(v, 'f') / N(v, 'e'), closed: false, right: N(v, 'e') > 0 } : undefined;
  const pick = (right: boolean): Edge | undefined =>
    [root, log].filter((e): e is Edge => !!e && e.right === right).sort((p, q) => (Math.abs(p.at - q.at) < 1e-12 ? Number(p.closed) - Number(q.closed) : right ? q.at - p.at : p.at - q.at))[0];
  const [lo, hi] = [pick(true), pick(false)];
  const empty = !!lo && !!hi && (lo.at > hi.at + 1e-12 || (Math.abs(lo.at - hi.at) < 1e-12 && !(lo.closed && hi.closed)));
  const holeIn = hole !== undefined && !empty && (!lo || (lo.closed ? hole >= lo.at - 1e-12 : hole > lo.at + 1e-12)) && (!hi || (hi.closed ? hole <= hi.at + 1e-12 : hole < hi.at - 1e-12));
  return { hole, root, log, lo, hi, empty, holeIn };
};
const says = (e: Edge): string => `x ${e.right ? (e.closed ? '≥' : '>') : e.closed ? '≤' : '<'} ${show(e.at)}`;

/* ---------- Verwandlungen ---------- */
const move = (v: Raw) => {
  const [a, b, c, d, x, y] = ['a', 'b', 'c', 'd', 'x', 'y'].map((k) => N(v, k)) as [number, number, number, number, number, number];
  return { a, b, c, d, x, y, X: x / b + c, Y: a * y + d };
};
const XAXIS = 'an der x-Achse';
const YAXIS = 'an der y-Achse';
const [YES, NO] = ['ja', 'nein'];

export const GRAPHS: readonly Scheme[] = [
  {
    id: 'inverse',
    title: 'Umkehrfunktion',
    icon: '🔄',
    district: 'fn',
    price: 1100,
    works: 'Funktionen, in denen x genau einmal vorkommt',
    drawback: 'bei x² gilt die Umkehrung nur auf einer Seite des Scheitels',
    faster: 'Lies die Rechnung rückwärts: „mal 2, plus 5“ wird zu „minus 5, durch 2“.',
    skills: ['fn.inverse'],
    form: '\\(f(x)=a\\cdot g(x+b)+c\\), dabei ist \\(g\\) eine Grundfunktion',
    inputs: [
      { key: 'f', label: 'Grundfunktion \\(g\\)', example: 'x', options: FORMS },
      { key: 'a', label: '\\(a\\) (Zahl davor)', example: '2', empty: '1' },
      { key: 'b', label: '\\(b\\) (zu x dazugezählt)', example: '', empty: '0' },
      { key: 'c', label: '\\(c\\) (am Ende dazugezählt)', example: '5', empty: '0' },
    ],
    problem: (v) => (N(v, 'a') === 0 ? 'Mit a = 0 bleibt nur eine Zahl übrig, und die lässt sich nicht umkehren.' : undefined),
    next(v, done) {
      const { f, a, b, c } = inv(v);
      const steps: SchemeStep[] = [];
      const g = inside(f, b);
      if (c) steps.push({ ask: `y = ${outer(a, g, c)}. Welche Zahl zählst du auf beiden Seiten dazu, damit ${signed(c)} verschwindet?`, want: -c, tip: 'Das Gegenteil: Aus plus wird minus.' });
      if (a !== 1) steps.push({ ask: `Rechts bleibt ${outer(a, g, 0)}. Durch welche Zahl teilst du beide Seiten?`, want: a, tip: 'Das Vorzeichen gehört mit dazu.' });
      if (f !== 'x') steps.push({ ask: `Rechts steht jetzt ${g}. Wie kommst du an das Innere?`, want: UNDO[f], options: FORMS.slice(1).map((k) => UNDO[k]), tip: 'x² und √ heben sich auf, e hoch und ln auch.' });
      if (b) steps.push({ ask: `Rechts bleibt ${polyText([1, b])}. Welche Zahl zählst du auf beiden Seiten dazu?`, want: -b });
      steps.push({ ask: 'Jetzt steht x allein, auf der anderen Seite steht y. Was fehlt noch?', want: 'x und y tauschen', options: ['den Kehrwert nehmen', 'x und y tauschen', 'nichts mehr'], tip: 'Die Umkehrfunktion soll wieder von x abhängen.' });
      if (f === 'x²' || f === '√x') steps.push({ ask: `D und W tauschen die Plätze. ${a > 0 ? 'Kleinster' : 'Größter'} Wert, den f annimmt?`, want: c, tip: f === 'x²' ? 'Das ist der y-Wert des Scheitels.' : 'Die Wurzel ist mindestens 0.' });
      if (f === 'eˣ') steps.push({ ask: 'D und W tauschen die Plätze. Welchem Wert kommt f beliebig nahe, ohne ihn zu erreichen?', want: c, tip: 'e hoch x ist immer größer als 0, kann aber fast 0 werden.' });
      const [u, w] = TEST[f];
      steps.push({ ask: `Probe mit x = ${show(u - b)}: ${outer(a, inside(f, b), c)} ergibt`, want: a * w + c }, { ask: `Setz ${show(a * w + c)} in die Umkehrfunktion ein. Was muss herauskommen?`, want: u - b, tip: 'Hin und zurück landest du wieder am Anfang.' });
      return line(steps, done.length);
    },
    result(v) {
      const { f, a, b, c } = inv(v);
      const q = quotient(a, c);
      const tail = b ? plusTex(-b) : '';
      const at = tex(c);
      if (f === 'x') return `\\(f^{-1}(x)=${quotient(a, a * b + c)}\\)`;
      const body = f === 'x²' ? `\\sqrt{${q}}${tail}` : f === '√x' ? `${q === 'x' ? 'x^2' : `\\left(${q}\\right)^2`}${tail}` : f === 'eˣ' ? `\\ln\\left(${q}\\right)${tail}` : `e^{${q}}${tail}`;
      const where = f === 'ln x' ? '' : ` für \\(x${f === 'eˣ' ? (a > 0 ? '>' : '<') : a > 0 ? '\\ge ' : '\\le '}${at}\\)`;
      return `\\(f^{-1}(x)=${body}\\)${where}${f === 'x²' ? `. Das gilt, wenn f auf \\(x\\ge ${tex(-b)}\\) eingeschränkt ist.` : ''}`;
    },
  },
  {
    id: 'domain',
    title: 'Definitionsbereich-Check',
    icon: '🛂',
    district: 'fn',
    price: 1200,
    works: 'Funktionen mit Nenner, Wurzel und Logarithmus, in denen x nur einfach vorkommt',
    drawback: 'bei x² im Nenner oder unter der Wurzel brauchst du zuerst die Nullstellen',
    faster: 'Such nur nach den drei Warnzeichen: Bruchstrich, Wurzel, ln. Fehlen alle drei, ist D = ℝ.',
    skills: ['fn.max-domain', 'fn.function-concept'],
    form: 'Nenner \\(a\\,x+b\\), unter der Wurzel \\(c\\,x+d\\), im Logarithmus \\(e\\,x+f\\). Was nicht vorkommt, bleibt leer.',
    inputs: [
      { key: 'a', label: 'Nenner: Zahl vor x', example: '1', empty: '' },
      { key: 'b', label: 'Nenner: Zahl ohne x', example: '-5', empty: '0' },
      { key: 'c', label: 'Wurzel: Zahl vor x', example: '1', empty: '' },
      { key: 'd', label: 'Wurzel: Zahl ohne x', example: '-1', empty: '0' },
      { key: 'e', label: 'ln: Zahl vor x', example: '', empty: '' },
      { key: 'f', label: 'ln: Zahl ohne x', example: '', empty: '0' },
    ],
    problem(v) {
      const used = ['a', 'c', 'e'].filter((k) => given(v, k));
      if (['b', 'd', 'f'].some((k, i) => N(v, k) !== 0 && !given(v, ['a', 'c', 'e'][i]!))) return 'Zu einer Zahl ohne x fehlt die Zahl vor x. Bei x − 5 ist es die 1.';
      if (!used.length) return 'Ohne Nenner, Wurzel und Logarithmus darfst du alles einsetzen: D = ℝ.';
      return used.some((k) => N(v, k) === 0) ? 'Vor dem x darf keine 0 stehen. Kommt x dort nicht vor, lass die Felder leer.' : undefined;
    },
    next(v, done) {
      const { hole, root, log, lo, hi, empty } = domain(v);
      const steps: SchemeStep[] = [];
      if (hole !== undefined) steps.push({ ask: `Nenner ${polyText([N(v, 'a'), N(v, 'b')])}: Bei welchem x wird er 0?`, want: hole, tip: 'Diese Zahl ist verboten.' });
      const edge = (e: Edge, k: string, m: string, where: string) => {
        const t = polyText([N(v, k), N(v, m)]);
        const flip = { ...e, right: !e.right };
        steps.push(
          { ask: `${where} ${t}: Bei welchem x wird das 0?`, want: e.at },
          { ask: `Darf ${where === 'Unter der Wurzel steht' ? 'unter der Wurzel' : 'im Logarithmus'} genau 0 stehen?`, want: e.closed ? YES : NO, options: [YES, NO], tip: e.closed ? '√0 ist 0, das ist erlaubt.' : 'e hoch irgendwas ist nie 0. Darum gibt es ln 0 nicht.' },
          { ask: `${t} ${e.closed ? '≥' : '>'} 0 heißt also …`, want: says(e), options: e.right ? [says(e), says(flip)] : [says(flip), says(e)], tip: 'Teilst du durch eine negative Zahl, dreht sich das Zeichen um.' },
        );
      };
      if (root) edge(root, 'c', 'd', 'Unter der Wurzel steht');
      if (log) edge(log, 'e', 'f', 'Im Logarithmus steht');
      if (root && log && root.right === log.right && says(root) !== says(log)) steps.push({ ask: 'Beide Bedingungen müssen zugleich gelten. Welche ist strenger?', want: says((root.right ? lo : hi)!), options: [says(root), says(log)], tip: 'Die strengere erfüllt die andere automatisch mit.' });
      if (root && log && root.right !== log.right) steps.push({ ask: `Gibt es Zahlen mit ${says(root)} und zugleich ${says(log)}?`, want: empty ? NO : YES, options: [YES, NO] });
      if (hole !== undefined && (root || log) && !empty) steps.push({ ask: `Liegt die verbotene Zahl ${show(hole)} in dem Bereich ${[lo, hi].filter((e): e is Edge => !!e).map(says).join(' und ')}?`, want: domain(v).holeIn ? YES : NO, options: [YES, NO], tip: 'Liegt sie ohnehin draußen, musst du sie nicht extra ausschließen.' });
      return line(steps, done.length);
    },
    result(v) {
      const { hole, lo, hi, empty, holeIn } = domain(v);
      if (empty) return 'Keine Zahl erfüllt alle Bedingungen: \\(D=\\{\\}\\)';
      const at = (e: Edge | undefined): boolean => !!e && holeIn && Math.abs(e.at - hole!) < 1e-12;
      if (lo && hi && Math.abs(lo.at - hi.at) < 1e-12) return holeIn ? '\\(D=\\{\\}\\)' : `\\(D=\\{${near(lo.at)}\\}\\)`;
      const range = lo || hi ? `${lo ? `${lo.closed && !at(lo) ? '[' : ']'}${near(lo.at)}` : ']-\\infty'};${hi ? `${near(hi.at)}${hi.closed && !at(hi) ? ']' : '['}` : '\\infty['}` : '\\mathbb{R}';
      return `\\(D=${range}${holeIn && !at(lo) && !at(hi) ? `\\setminus\\{${near(hole!)}\\}` : ''}\\)`;
    },
  },
  {
    id: 'moves',
    title: 'Verwandlungs-Reihe',
    icon: '🪄',
    district: 'fn',
    price: 900,
    works: 'jedem Graphen, der gespiegelt, gestreckt und verschoben wird',
    drawback: 'du verfolgst nur einen Punkt, den ganzen Graphen zeichnest du selbst',
    faster: 'Bei Parabeln reicht der Scheitel: c und d sind schon seine Koordinaten.',
    skills: ['fn.transformations'],
    form: '\\(g(x)=a\\cdot f\\left(b\\,(x-c)\\right)+d\\) und ein Punkt auf dem Graphen von \\(f\\)',
    inputs: [
      { key: 'a', label: '\\(a\\) (vor f)', example: '-2', empty: '1' },
      { key: 'b', label: '\\(b\\) (vor der Klammer mit x)', example: '', empty: '1' },
      { key: 'c', label: '\\(c\\) (bei \\(x-3\\) ist es 3)', example: '3', empty: '0' },
      { key: 'd', label: '\\(d\\) (am Ende dazu)', example: '1', empty: '0' },
      { key: 'x', label: 'Punkt: \\(x\\)', example: '1' },
      { key: 'y', label: 'Punkt: \\(y\\)', example: '4' },
    ],
    problem(v) {
      const { a, b, c, d } = move(v);
      return a === 0 || b === 0 ? 'a und b dürfen nicht 0 sein.' : a === 1 && b === 1 && c === 0 && d === 0 ? 'So bleibt der Graph, wie er ist.' : undefined;
    },
    next(v, done) {
      const { a, b, c, d, x, y, X, Y } = move(v);
      const steps: SchemeStep[] = [];
      if (b < 0) steps.push({ ask: `Beim x steht ein Minus (b = ${show(b)}). Woran wird gespiegelt?`, want: YAXIS, options: [XAXIS, YAXIS], tip: 'Das Minus beim x tauscht links und rechts.' });
      if (b !== 1) steps.push({ ask: `Erst strecken und spiegeln, x-Wert: ${show(x)} : ${par(b)}`, want: x / b, tip: 'Beim x wirkt alles umgekehrt: Aus mal wird geteilt.' });
      if (c !== 0) steps.push({ ask: `Dann waagerecht schieben: ${show(x / b)} ${signed(c)}`, want: X, tip: c > 0 ? 'x minus eine Zahl schiebt nach rechts.' : 'x plus eine Zahl schiebt nach links.' });
      if (a < 0) steps.push({ ask: `Vor f steht ein Minus (a = ${show(a)}). Woran wird gespiegelt?`, want: XAXIS, options: [XAXIS, YAXIS], tip: 'Das Minus vor f tauscht oben und unten.' });
      if (a !== 1) steps.push({ ask: `Jetzt die Höhe, erst strecken und spiegeln: ${show(y)} · ${par(a)}`, want: a * y });
      if (d !== 0) steps.push({ ask: `Dann senkrecht schieben: ${show(a * y)} ${signed(d)}`, want: Y });
      return line(steps, done.length);
    },
    result(v) {
      const { a, b, c, d, x, y, X, Y } = move(v);
      const size = (k: number) => show(Math.abs(k));
      const parts = [
        b < 0 && `gespiegelt ${YAXIS}`,
        Math.abs(b) !== 1 && `waagerecht ${Math.abs(b) > 1 ? 'gestaucht' : 'gestreckt'} auf das ${size(1 / b)}-Fache`,
        a < 0 && `gespiegelt ${XAXIS}`,
        Math.abs(a) !== 1 && `senkrecht ${Math.abs(a) > 1 ? 'gestreckt' : 'gestaucht'} auf das ${size(a)}-Fache`,
        c !== 0 && `um ${size(c)} nach ${c > 0 ? 'rechts' : 'links'}`,
        d !== 0 && `um ${size(d)} nach ${d > 0 ? 'oben' : 'unten'}`,
      ].filter(Boolean);
      return `Aus \\((${tex(x)}\\mid ${tex(y)})\\) wird \\((${tex(X)}\\mid ${tex(Y)})\\): ${parts.join(', ')}.`;
    },
  },
];
