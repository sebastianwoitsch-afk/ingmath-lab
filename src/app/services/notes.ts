/**
 * Freies Schmierblatt: eigene Zeilen in beliebiger Reihenfolge, gespeichert je Aufgabe. Geprüft wird nur auf Wunsch,
 * und das Ergebnis zählt nirgends. Weil Nebenrechnungen erlaubt sind, heißt „falsch“ hier nur, was wirklich nicht stimmt:
 * eine falsche Zahlenrechnung, ein bekannter Denkfehler, ein Widerspruch zu einer anderen Zeile oder zur Aufgabe.
 */
import { detectBugs } from '@core/cas/bugs/detect';
import { checkEquivalence } from '@core/cas/equivalence';
import type { BugPattern } from '@core/cas/types';
import { normalizeDecimalComma } from '@core/cas/value-line';
import type { Exercise } from '@core/learning/types';
import { isOp, isStatement, num, numR, op, substitute, sym, variables } from '@core/math/ast';
import { cNear, compareComplex, evalComplex, showComplex } from '@core/math/complex';
import { evalExact, evalFloat } from '@core/math/evaluate';
import { toLatex } from '@core/math/latex';
import { odeText } from '@core/math/ode';
import { asLatex, type DomainSpec, type ExprNode } from '@core/math/types';
import { fromPoly, toPoly } from '@modules/equations/rules/poly';
import { adapter, registry } from '../registry';

export interface NoteLine {
  readonly kind: 'math' | 'text';
  readonly value: string;
}
export type NoteTone = 'ok' | 'bad' | 'warn' | 'muted';
export interface NoteCheck {
  readonly tone: NoteTone;
  /** Text mit Formeln in \( … \). */
  readonly text: string;
  /** Titel des Denkfehlers, wenn einer erkannt wurde. */
  readonly bug?: string;
}
export interface NoteContext {
  /** Ausgangsterm oder -gleichung der Aufgabe. */
  readonly start?: ExprNode;
  /** Weitere Formeln aus dem Aufgabentext. Sie bestätigen nur, sie widerlegen nichts. */
  readonly givens: readonly ExprNode[];
  readonly domain: DomainSpec;
  readonly bugs: readonly BugPattern[];
}

/* ── Speicher ── */
const KEY = 'ingmath.notes.v1';
const MAX_PADS = 30;
type Pads = Record<string, { readonly at: number; readonly lines: readonly NoteLine[] }>;
const read = (): Pads => {
  try {
    const v = JSON.parse(globalThis.localStorage?.getItem(KEY) ?? '{}') as unknown;
    return v && typeof v === 'object' ? (v as Pads) : {};
  } catch {
    return {};
  }
};
export const loadNotes = (id: string): readonly NoteLine[] => {
  const l = read()[id]?.lines;
  return Array.isArray(l) ? l.filter((x) => x && typeof x.value === 'string') : [];
};
const CHECK_KEY = 'ingmath.notes.check';
/** Prüfung an oder aus: gilt für alle Blätter auf diesem Gerät, am Anfang aus. */
export const checkWanted = (): boolean => {
  try {
    return globalThis.localStorage?.getItem(CHECK_KEY) === '1';
  } catch {
    return false;
  }
};
export const wantCheck = (on: boolean): void => {
  try {
    globalThis.localStorage?.setItem(CHECK_KEY, on ? '1' : '0');
  } catch {
    /* egal */
  }
};
export function saveNotes(id: string, lines: readonly NoteLine[], now = Date.now()): void {
  const all = read();
  if (lines.length) all[id] = { at: now, lines };
  else delete all[id];
  const keep = Object.entries(all).sort((a, b) => b[1].at - a[1].at).slice(0, MAX_PADS);
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(Object.fromEntries(keep)));
  } catch {
    /* Speicher voll oder gesperrt: Das Blatt lebt dann nur, solange es offen ist */
  }
}

/* ── Zusammenhang ── */
const parse = (latex: string, domain?: DomainSpec): ExprNode | undefined => {
  try {
    const r = adapter.parse(asLatex(normalizeDecimalComma(odeText(latex, domain?.ode))));
    return r.ok ? r.term.ast : undefined;
  } catch {
    return undefined;
  }
};
export const formulasIn = (text: string): string[] => [...text.matchAll(/\\\((.*?)\\\)/g)].map((m) => m[1]!);
/** Steht der Ausgangsterm in der Aufgabe? Bei Tabellen, Auswahl und eigenem Ansatz nicht: Er würde die Lösung verraten. */
export const startShown = (e: Exercise): boolean => (e.mode === 'scratchpad' ? !e.table && !e.choice && !e.guide?.setup : e.mode === 'target-challenge');
export function contextOf(e: Exercise): NoteContext {
  const own = startShown(e);
  const start = own ? (e as { start: { ast: ExprNode } }).start.ast : e.mode === 'bug-hunt' || e.mode === 'gap-fill' ? e.lines[0]!.ast : e.mode === 'blitz' && 'stem' in e.question ? e.question.stem.ast : undefined;
  return { ...(start ? { start } : {}), givens: formulasIn(e.instruction).flatMap((f) => parse(f) ?? []), domain: e.domain, bugs: registry.activeBugPatterns([e.moduleId]) };
}
export const freeContext = (...terms: readonly string[]): NoteContext => {
  const [first, ...rest] = terms.flatMap((t) => parse(t) ?? []);
  return { ...(first ? { start: first } : {}), givens: rest, domain: { variables: [] }, bugs: registry.activeBugPatterns(registry.modules().map((x) => x.manifest.id)) };
};
/** Rechenschema: die Form mit den eingetragenen Zahlen. Fehlt noch eine Zahl, gibt es keinen Bezug. */
export function schemeContext(form: string, values: Readonly<Record<string, string>>): { readonly ctx: NoteContext; readonly latex?: string } {
  const own = parse(formulasIn(form)[0] ?? '');
  const env = Object.fromEntries(Object.entries(values).flatMap(([k, v]) => { const n = parse(v.replace(/−/g, '-')); return n && !variables(n).size ? [[k, n]] : []; }));
  const start = own && Object.keys(env).length ? substitute(own, env) : undefined;
  const left = start && Object.keys(values).some((k) => !env[k] && variables(start).has(k));
  const free = freeContext();
  const ctx = own && variables(own).has('i') ? { ...free, domain: { ...free.domain, complex: {} } } : free;
  return start && !left ? { ctx: { ...ctx, start }, latex: toLatex(start) } : { ctx };
}

/* ── Prüfen ── */
const m = (s: string): string => `\\(${s}\\)`;
const near = (a: number, b: number, tol = 1e-9): boolean => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
const shown = (n: ExprNode): string => {
  const v = evalExact(n, {});
  if (typeof v !== 'string') return m(toLatex(numR(v)));
  const f = evalFloat(n, {});
  return f === undefined ? 'kein Wert' : `ungefähr ${m(String(Number(f.toFixed(3))).replace('.', '{,}'))}`;
};
const flat = (x: number): string => m(toLatex(numOfFloat(x)));
const numOfFloat = (x: number): ExprNode => { for (let d = 1; d <= 60; d++) if (Math.abs(x * d - Math.round(x * d)) < 1e-9) return numR({ num: Math.round(x * d), den: d }); return numR({ num: Math.round(x * 1000), den: 1000 }); };
/** a = b = c → [a, b, c] mit den Zeichen dazwischen. */
function chain(n: ExprNode): { readonly sides: readonly ExprNode[]; readonly ops: readonly string[] } | undefined {
  if (n.kind !== 'op') return undefined;
  const REL = ['Equal', 'Approx', 'Less', 'Greater', 'LessEqual', 'GreaterEqual', 'NotEqual'];
  if (REL.includes(n.op)) return { sides: n.args, ops: [n.op] };
  if (n.op !== 'And' || !n.args.every((a) => a.kind === 'op' && REL.includes(a.op))) return undefined;
  const rels = n.args as readonly Extract<ExprNode, { kind: 'op' }>[];
  if (rels.some((r, i) => i > 0 && JSON.stringify(rels[i - 1]!.args[1]) !== JSON.stringify(r.args[0]))) return undefined;
  return { sides: [rels[0]!.args[0]!, ...rels.map((r) => r.args[1]!)], ops: rels.map((r) => r.op) };
}
const holds = (o: string, a: number, b: number, digits: number): boolean => {
  switch (o) {
    case 'Equal': return near(a, b);
    case 'Approx': return Math.abs(a - b) <= 0.51 * 10 ** -digits + 1e-9;
    case 'NotEqual': return !near(a, b);
    case 'Less': return a < b && !near(a, b);
    case 'Greater': return a > b && !near(a, b);
    case 'LessEqual': return a < b || near(a, b);
    default: return a > b || near(a, b);
  }
};
const decimals = (latex: string): number => Math.max(0, ...[...latex.matchAll(/(?:\{,\}|[.,])(\d+)/g)].map((x) => x[1]!.length));
interface Given { readonly name: string; readonly value: ExprNode; readonly line: number }
/** x = 3, auch 3 = x und x = 2 ∨ x = 3 */
function givenIn(n: ExprNode, line: number): Given[] {
  if (isOp(n, 'Or')) { const xs = n.args.map((a) => givenIn(a, line)); return xs.every((x) => x.length === 1) ? xs.flat() : []; }
  if (!isOp(n, 'Equal')) return [];
  const [l, r] = n.args as [ExprNode, ExprNode];
  const pick = (s: ExprNode, v: ExprNode): Given[] => (s.kind === 'sym' && !variables(v).size && evalFloat(v, {}) !== undefined ? [{ name: s.name, value: v, line }] : []);
  return [...pick(l, r), ...pick(r, l)].slice(0, 1);
}
interface Quadratic { readonly x: string; readonly a: number; readonly b: number; readonly c: number; /** ausgeklammerte Potenz von x */ readonly k: number }
/** a·x² + b·x + c aus einem Term oder einer Gleichung mit genau einer Unbekannten. */
function quadraticOf(n: ExprNode | undefined): Quadratic | undefined {
  if (!n) return undefined;
  const t = isOp(n, 'Equal') ? op('Add', n.args[0]!, op('Negate', n.args[1]!)) : isStatement(n) ? undefined : n;
  const vs = t ? [...variables(t)] : [];
  const p = t && vs.length === 1 ? [...(toPoly(t, vs[0]!) ?? [])] : [];
  let k = 0;
  while (p.length > 3 && p[0]!.num === 0) { p.shift(); k++; }
  // Eine einzelne Potenz ist keine Aufgabe für zwei Klammern
  if (p.length !== 3 || (p[0]!.num === 0 && p[1]!.num === 0)) return undefined;
  const [c, b, a] = p.map((k) => k.num / k.den) as [number, number, number];
  return { x: vs[0]!, a, b, c, k };
}
/** Was vor den Klammern stehen bleibt, zum Beispiel 2x. */
const front = (q: Quadratic): string => `${near(q.a, 1) ? '' : near(q.a, -1) ? '-' : toLatex(numOfFloat(q.a))}${q.k === 0 ? '' : q.k === 1 ? q.x : `${q.x}^{${q.k}}`}`;
const isRoots = (u: string, v: string): boolean => /_/.test(u) && /_/.test(v);
/** Satz des Vieta: Passt die Summe oder das Produkt zweier eigener Buchstaben zur quadratischen Aufgabe? */
function vieta(n: ExprNode, qd: Quadratic): NoteCheck | undefined {
  if (!isOp(n, 'Equal')) return undefined;
  const [l, r] = variables(n.args[1]!).size ? [n.args[1]!, n.args[0]!] : [n.args[0]!, n.args[1]!];
  if (variables(r).size || l.kind !== 'op' || l.args.length !== 2 || !l.args.every((a) => a.kind === 'sym' && a.name !== qd.x)) return undefined;
  const [u, v] = l.args.map((a) => (a as { name: string }).name) as [string, string];
  const w = evalFloat(r, {});
  if (u === v || w === undefined) return undefined;
  const [b, c] = [qd.b / qd.a, qd.c / qd.a];
  const div = front(qd) ? ` (${qd.k ? `vorher ${m(front(qd))} ausgeklammert` : `vorher alles durch ${flat(qd.a)} geteilt`})` : '';
  const [U, V] = [toLatex(sym(u)), toLatex(sym(v))];
  if (l.op === 'Multiply') {
    if (near(w, c)) return { tone: 'ok', text: `Passt: Malgenommen ergeben sie die Zahl ohne ${m(qd.x)}, also ${flat(c)}${div}.` };
    return { tone: 'bad', bug: 'Produkt passt nicht zur Aufgabe', text: `Beim Satz des Vieta ist das Produkt die Zahl ohne ${m(qd.x)}, hier ${flat(c)}${div}. Bei dir steht ${flat(w)}.${near(w, -c) ? ' Nur das Vorzeichen stimmt nicht.' : near(w, b) || near(w, -b) ? ' Du hast Summe und Produkt vertauscht.' : ''}` };
  }
  if (l.op !== 'Add') return undefined;
  if (isRoots(u, v)) {
    if (near(w, -b)) return { tone: 'ok', text: `Passt: Die Lösungen ergeben zusammen ${flat(-b)}, die Zahl vor ${m(qd.x)} mit gedrehtem Vorzeichen${div}.` };
    return { tone: 'bad', bug: 'Summe passt nicht zur Aufgabe', text: `Die Summe der Lösungen ist die Zahl vor ${m(qd.x)} mit gedrehtem Vorzeichen, hier ${flat(-b)}${div}. Bei dir steht ${flat(w)}.` };
  }
  if (near(w, b)) return { tone: 'ok', text: `Passt: Zusammen ergeben sie die Zahl vor ${m(qd.x)}. Dann stehen beide so in den Klammern: ${m(`(${qd.x}+${U})(${qd.x}+${V})`)}.` };
  if (near(w, -b)) return { tone: 'ok', text: `Passt, wenn du die Lösungen suchst. In den Klammern drehen sich dann die Vorzeichen: ${m(`(${qd.x}-${U})(${qd.x}-${V})`)}.` };
  return { tone: 'bad', bug: 'Summe passt nicht zur Aufgabe', text: `Beim Satz des Vieta ist die Summe die Zahl vor ${m(qd.x)}, hier ${flat(b)}${div}. Suchst du gleich die Lösungen, ist es ${flat(-b)}. Bei dir steht ${flat(w)}.${near(w, c) ? ' Du hast Summe und Produkt vertauscht.' : ''}` };
}

/** Zwei Klammern geraten: ausmultiplizieren und mit der Aufgabe vergleichen. */
function factorTry(n: ExprNode, qd: Quadratic): NoteCheck | undefined {
  const t = isOp(n, 'Equal') && n.args[1]!.kind === 'num' && evalFloat(n.args[1]!, {}) === 0 ? n.args[0]! : n;
  if (!isOp(t, 'Multiply') && !isOp(t, 'Power')) return undefined;
  const mine = quadraticOf(t);
  if (!mine || mine.x !== qd.x) return undefined;
  const norm = (z: Quadratic): Quadratic => ({ ...z, a: 1, b: z.b / z.a, c: z.c / z.a, k: 0 });
  const whole = near(mine.a, qd.a) && mine.k === qd.k;
  const [u, w] = whole ? [mine, qd] : [norm(mine), norm(qd)];
  const [b, cc] = [near(u.b, w.b), near(u.c, w.c)];
  const before = front({ ...qd, a: qd.a / mine.a, k: Math.max(0, qd.k - mine.k) });
  if (b && cc) return whole ? undefined : { tone: 'ok', text: `Die Klammern stimmen.${before ? ` Der Faktor ${m(before)} gehört noch davor.` : ' Nur der Faktor davor ist anders als in der Aufgabe.'}` };
  const p = (z: Quadratic): string => m(toLatex(fromPoly([...Array.from({ length: z.k }, () => 0), z.c, z.b, z.a].map((v) => { const e = evalExact(numOfFloat(v), {}); return typeof e === 'string' ? { num: 0, den: 1 } : e; }), z.x)));
  const why = cc && near(u.b, -w.b) ? 'Nur das Vorzeichen in der Mitte ist falsch: Dreh in beiden Klammern das Vorzeichen um.' : cc ? 'Das Produkt der beiden Zahlen passt, aber die Summe nicht.' : b ? 'Die Summe der beiden Zahlen passt, aber das Produkt nicht.' : 'Weder die Summe noch das Produkt der beiden Zahlen passt.';
  return { tone: 'bad', bug: 'Klammern passen nicht', text: `Ausmultipliziert ergibt das ${p(u)}, gebraucht wird ${p(w)}. ${why}` };
}

const same = (a: ExprNode, b: ExprNode, domain: DomainSpec): string | undefined => { try { return checkEquivalence(a, b, { domain, samples: 16 }).relation; } catch { return undefined; } };
const bugOf = (from: ExprNode, to: ExprNode, c: NoteContext): NoteCheck | undefined => {
  try {
    const b = detectBugs(from, to, isStatement(to) ? 'equation' : 'expression', c.bugs, c.domain)[0];
    const p = b && registry.bugPattern(b.mutation.patternId);
    return p ? { tone: 'bad', bug: p.title, text: p.misconception } : undefined;
  } catch {
    return undefined;
  }
};
/** Zeilen mit i: Zahlen ausrechnen, Lösungen einsetzen, Umformungen vergleichen. `undefined` heißt: ganz normale Zeile. */
function complexNote(n: ExprNode, c: NoteContext, before: readonly { readonly n: ExprNode; readonly k?: number }[]): NoteCheck | undefined {
  const start = c.start;
  const z = start && [...variables(start)].find((v) => v !== 'i');
  const mine = [...variables(n)].filter((v) => v !== 'i');
  const text = (v: ExprNode): string => { const w = evalComplex(v); return w ? showComplex(w) : 'kein Wert'; };
  const ch = chain(n);
  if (ch && !mine.length) {
    const v = ch.sides.map((x) => evalComplex(x));
    const k = ch.ops.findIndex((o, j) => o !== 'Equal' || !v[j] || !v[j + 1] || !cNear(v[j]!, v[j + 1]!));
    if (k < 0) return { tone: 'ok', text: 'Richtig gerechnet.' };
    if (ch.ops[k] !== 'Equal') return { tone: 'muted', text: 'Größer und kleiner gibt es bei Zahlen mit i nicht. Vergleichen kannst du nur die Beträge.' };
    const bug = bugOf(ch.sides[k]!, ch.sides[k + 1]!, c);
    return { ...(bug ?? { tone: 'bad' as const }), text: `Links kommt ${text(ch.sides[k]!)} heraus, rechts ${text(ch.sides[k + 1]!)}.${bug ? ` ${bug.text}` : ''}` };
  }
  if (!isStatement(n)) {
    if (mine.length) return { tone: 'muted', text: 'Nebenrechnung ohne Gleichheitszeichen, dazu kann ich nichts sagen.' };
    const own = before.filter((a) => !isStatement(a.n) && ![...variables(a.n)].some((v) => v !== 'i'));
    const hit = [...own].reverse().find((a) => compareComplex(a.n, n).relation === 'equivalent');
    if (hit) return { tone: 'ok', text: `Gleich viel wie ${hit.k === undefined ? 'der Term in der Aufgabe' : `Zeile ${hit.k + 1}`}.` };
    const last = own.at(-1);
    if (!last) return { tone: 'muted', text: `Das ist ${text(n)}.` };
    const bug = bugOf(last.n, n, c);
    return bug ?? { tone: 'warn', text: `Das ist ${text(n)}, ${last.k === undefined ? 'in der Aufgabe' : `in Zeile ${last.k + 1}`} kommt ${text(last.n)} heraus. Ist es eine eigene Nebenrechnung, ist das in Ordnung.` };
  }
  if (!z || mine.some((v) => v !== z && !v.startsWith(`${z}_`))) return { tone: 'muted', text: 'Notiert. Mit diesen Buchstaben kann ich die Zeile nicht prüfen.' };
  const line = substitute(n, Object.fromEntries(mine.map((v) => [v, sym(z)])));
  const own = before.filter((a) => isStatement(a.n) && variables(a.n).has(z));
  for (const a of [...own].reverse()) if (compareComplex(a.n, line, z).relation === 'equivalent') return { tone: 'ok', text: `Gleichwertig ${WHERE(a.k)}.` };
  if (isOp(line, 'Equal') && line.args[0]!.kind === 'sym' && !variables(line.args[1]!).has(z) && start && isOp(start, 'Equal')) {
    const v = evalComplex(line.args[1]!);
    const [a, b] = v ? start.args.map((x) => evalComplex(x, { [z]: v })) : [];
    if (v && a && b) return cNear(a, b, 1e-7) ? { tone: 'ok', text: 'Die Probe geht auf: Das ist eine Lösung. Denk an die zweite.' } : { tone: 'bad', text: `Probe mit ${z} = ${showComplex(v)}: Links kommt ${showComplex(a)} heraus, rechts ${showComplex(b)}.` };
  }
  const last = own.at(-1);
  if (!last) return { tone: 'muted', text: 'Eigene Gleichung, dazu kann ich nichts sagen.' };
  const r = compareComplex(last.n, line, z);
  return bugOf(last.n, line, c) ?? { tone: 'warn', text: `Nicht gleichwertig ${WHERE(last.k)}. ${r.note ?? ''}`.trim() };
}

const WHERE = (k: number | undefined): string => (k === undefined ? 'zur Aufgabe' : `zu Zeile ${k + 1}`);

export function checkNotes(lines: readonly NoteLine[], given0: NoteContext): readonly (NoteCheck | undefined)[] {
  // i zählt nur dann als imaginäre Einheit, wenn die Aufgabe aus den komplexen Zahlen kommt
  const { complex, ...plain } = given0.domain;
  const withI = !!complex;
  const c: NoteContext = withI ? { ...given0, domain: plain } : given0;
  const cc: NoteContext = { ...given0, domain: { ...plain, complex: {} } };
  const asts = lines.map((l) => (l.kind === 'math' ? parse(l.value, c.domain) : undefined));
  const given = asts.flatMap((a, i) => (a ? givenIn(a, i) : []));
  const quads = [c.start, ...c.givens].flatMap((g) => quadraticOf(g) ?? []);
  const quad = quads[0] && quads.every((x) => x.x === quads[0]!.x && near(x.b * quads[0]!.a, quads[0]!.b * x.a) && near(x.c * quads[0]!.a, quads[0]!.c * x.a)) ? quads[0] : undefined;
  const unknown = quad?.x ?? (c.start && variables(c.start).size === 1 ? [...variables(c.start)][0] : undefined);
  const out: (NoteCheck | undefined)[] = [];
  const base = (name: string): string => (unknown && name.startsWith(`${unknown}_`) ? unknown : name);
  type Anchor = { readonly n: ExprNode; readonly k?: number };
  /** Zeilen, auf die man sich beziehen kann: die Aufgabe und alles, was stimmt. Eingesetzte Werte und Formeln, die immer gelten, sagen nichts über die Aufgabe. */
  const earlier = (i: number, good: boolean): Anchor[] =>
    asts.slice(0, i).flatMap((n, k) => (n && !givenIn(n, k).length && !always.has(k) && good === (out[k]?.tone === 'ok' || out[k]?.tone === 'muted') ? [{ n, k }] : []));
  const anchors = (i: number): Anchor[] => [...(c.start ? [{ n: c.start }] : []), ...earlier(i, true)];
  const always = new Set<number>();
  /** Zeilen, die aus der Aufgabe folgen, aber mehr Lösungen haben können (Quadrieren, mit einem Nenner malnehmen). */
  const wider = new Set<number>();
  /** Löst der Wert so eine Zeile, aber nicht die Aufgabe, ist er eine Scheinlösung und kein Rechenfehler. */
  const phantom = (x: Given): NoteCheck | undefined => {
    const k = [...wider].find((j) => { const l = asts[j]!; return isOp(l, 'Equal') && ((a, b) => a !== undefined && b !== undefined && near(a, b, 1e-7))(...(l.args.map((s) => evalFloat(substitute(s, { [x.name]: x.value }), {})) as [number | undefined, number | undefined])); });
    return k === undefined ? undefined : { tone: 'warn', bug: 'Scheinlösung', text: `${m(`${x.name}=${toLatex(x.value)}`)} löst Zeile ${k + 1}, aber nicht die Aufgabe. Diese Lösung musst du am Ende streichen.` };
  };
  /** Aus einer falschen Zeile richtig weitergerechnet. */
  const follows = (n: ExprNode, i: number): NoteCheck | undefined => {
    const a = earlier(i, false).reverse().find((x) => isStatement(x.n) === isStatement(n) && same(x.n, n, c.domain) === 'equivalent');
    if (a && wider.has(a.k!)) {
      wider.add(i);
      return { tone: 'ok', text: `Gleichwertig zu Zeile ${a.k! + 1}. Die Probe mit der Aufgabe bleibt am Ende nötig.` };
    }
    return a && { tone: 'warn', text: `Folgt richtig aus Zeile ${a.k! + 1}. Aber schon dort stimmt es nicht mit der Aufgabe überein.` };
  };

  asts.forEach((n, i) => {
    out[i] = lines[i]!.kind === 'text' ? undefined : !n ? { tone: 'muted', text: 'Diese Zeile kann ich nicht lesen, also auch nicht prüfen. Für Worte gibt es die Textzeile.' } : one(n, i);
  });
  return out;

  function one(n: ExprNode, i: number): NoteCheck {
    const latex = lines[i]!.value;
    const ch = chain(n);
    if (withI && (variables(n).has('i') || (ch && !variables(n).size && ch.sides.some((x) => evalFloat(x, {}) === undefined)))) { const v = complexNote(n, cc, anchors(i)); if (v) return v; }
    if (ch && !variables(n).size) return numeric(ch, latex);
    if (quad) { const v = vieta(n, quad); if (v) return v; }
    const mine = givenIn(n, i).map((g) => ({ ...g, name: base(g.name) }));
    if (mine.length) return assignment(mine, i);
    if (!isStatement(n)) return expression(n, i);
    const known = withKnown(n, i);
    if (known) return known;
    // a = b = c mit Buchstaben: Sind die Seiten überall gleich?
    if (ch && ch.ops.every((o) => o === 'Equal')) {
      const rel = ch.sides.slice(1).map((s, k) => same(ch.sides[k]!, s, c.domain.ode ? { variables: [] } : c.domain));
      if (rel.every((x) => x === 'equivalent' || x === 'equivalent-restricted')) { always.add(i); return { tone: 'ok', text: 'Stimmt: Beide Seiten sind für jede Zahl gleich.' }; }
      if (ch.sides.length > 2) { const k = rel.findIndex((x) => x !== 'equivalent' && x !== 'equivalent-restricted'); return bugOf(ch.sides[k]!, ch.sides[k + 1]!, c) ?? { tone: 'bad', text: `${m(toLatex(ch.sides[k]!))} und ${m(toLatex(ch.sides[k + 1]!))} sind nicht gleich.` }; }
    }
    return statement(n, i, ch);
  }

  function numeric(ch: NonNullable<ReturnType<typeof chain>>, latex: string): NoteCheck {
    const v = ch.sides.map((s) => evalFloat(s, {}));
    const bad = v.findIndex((x) => x === undefined || !Number.isFinite(x));
    if (bad >= 0) return { tone: 'bad', text: `${m(toLatex(ch.sides[bad]!))} hat keinen Wert. Steht da eine 0 im Nenner oder eine negative Zahl unter der Wurzel?` };
    const d = decimals(latex);
    const k = ch.ops.findIndex((o, j) => !holds(o, v[j]!, v[j + 1]!, d));
    if (k < 0) return { tone: 'ok', text: 'Richtig gerechnet.' };
    const [a, b] = [ch.sides[k]!, ch.sides[k + 1]!];
    if (ch.ops[k] === 'Equal' && d > 0 && holds('Approx', v[k]!, v[k + 1]!, d)) return { tone: 'warn', text: `Fast: Das ist gerundet. Schreib ${m('\\approx')} statt ${m('=')}.` };
    const bug = ch.ops[k] === 'Equal' ? bugOf(a, b, c) : undefined;
    const values = `Links kommt ${shown(a)} heraus, rechts ${shown(b)}.`;
    return bug ? { ...bug, text: `${values} ${bug.text}` } : { tone: 'bad', text: values };
  }

  /** Setzt bekannte Werte aus anderen Zeilen ein: p = 2, q = 3 und p + q = 6. */
  function withKnown(n: ExprNode, i: number): NoteCheck | undefined {
    const vs = [...variables(n)];
    const opts = vs.map((v) => given.filter((g) => g.name === v && g.line !== i));
    if (!vs.length || vs.length > 3 || (unknown && c.start && vs.includes(unknown)) || opts.some((o) => !o.length || o.length > 4)) return undefined;
    const combos = opts.reduce<Given[][]>((acc, o) => acc.flatMap((x) => o.map((g) => [...x, g])), [[]]);
    const ch = chain(n);
    if (!ch) return undefined;
    const env = (gs: readonly Given[]): Record<string, number> => Object.fromEntries(gs.map((g) => [g.name, evalFloat(g.value, {})!]));
    const check = (gs: readonly Given[]) => { const v = ch.sides.map((s) => evalFloat(s, env(gs))); return v.some((x) => x === undefined) ? undefined : { v: v as number[], ok: ch.ops.every((o, k) => holds(o, v[k]!, v[k + 1]!, decimals(lines[i]!.value))) }; };
    const results = combos.map((gs) => ({ gs, r: check(gs) })).filter((x) => x.r);
    if (!results.length) return undefined;
    const say = (gs: readonly Given[]): string => gs.map((g) => m(`${toLatex(sym(g.name))}=${toLatex(g.value)}`)).join(' und ');
    const good = results.find((x) => x.r!.ok);
    if (good) return { tone: 'ok', text: `Passt zu ${say(good.gs)}.` };
    // Bei der Unbekannten der Aufgabe darf eine Zwischenzeile auch einfach eine andere Rechnung sein
    const { gs, r } = results[0]!;
    return { tone: 'bad', text: `Widerspruch: Mit ${say(gs)} kommt links ${flat(r!.v[0]!)} heraus, rechts ${flat(r!.v[1]!)}. Eine der Zeilen stimmt nicht.` };
  }

  function assignment(mine: readonly Given[], i: number): NoteCheck {
    const g = mine[0]!;
    if (g.name === unknown) {
      const eq = c.start && isStatement(c.start) ? c.start : undefined;
      for (const x of mine) {
        const env = { [x.name]: x.value };
        if (eq && isOp(eq, 'Equal')) {
          const [a, b] = eq.args.map((s) => substitute(s, env)) as [ExprNode, ExprNode];
          const [p, q] = [evalFloat(a, {}), evalFloat(b, {})];
          if ((p === undefined || q === undefined || !near(p, q, 1e-7)) && phantom(x)) return phantom(x)!;
          if (p === undefined || q === undefined) return { tone: 'bad', text: `${m(`${x.name}=${toLatex(x.value)}`)} darf nicht sein: In der Aufgabe hätte dann eine Seite keinen Wert.` };
          if (!near(p, q, 1e-7)) return { tone: 'bad', text: `Probe mit ${m(`${x.name}=${toLatex(x.value)}`)}: Links kommt ${shown(a)} heraus, rechts ${shown(b)}.` };
        } else if (quad) {
          const v = evalFloat(x.value, {})!;
          const at = quad.k && near(v, 0) ? 0 : (quad.a * v * v + quad.b * v + quad.c) * v ** quad.k;
          if (!near(at, 0, 1e-7)) return { tone: 'warn', text: `Eine Nullstelle ist das nicht: Eingesetzt kommt ${flat(at)} heraus, nicht 0. Als Einsetzprobe ist die Zeile in Ordnung.` };
        } else return { tone: 'muted', text: 'Eingesetzter Wert, da gibt es nichts zu prüfen.' };
      }
      return { tone: 'ok', text: eq ? 'Die Probe geht auf.' : 'Das ist eine Nullstelle.' };
    }
    if (quad) {
      const [b, cc] = [quad.b / quad.a, quad.c / quad.a];
      const only = (name: string): number | undefined => { const xs = given.filter((x) => x.name === name); return xs.length === 1 ? evalFloat(xs[0]!.value, {}) : undefined; };
      const [P, Q] = [only('p'), only('q')];
      const formula = asts.some((a) => a && isStatement(a) && variables(a).size > 2 && variables(a).has('p') && variables(a).has('q'));
      // p und q der pq-Formel sind die Zahlen aus der Gleichung, nicht die gesuchten
      if (g.name === 'p' || g.name === 'q') {
        const meaning = g.name === 'p' ? `${m('p')} ist die Zahl vor ${m(quad.x)}` : `${m('q')} ist die Zahl ohne ${m(quad.x)}`;
        if ((P === undefined || near(P, b)) && (Q === undefined || near(Q, cc)) && (P ?? Q) !== undefined) return { tone: 'ok', text: `Passt zur pq-Formel: ${meaning}.` };
        if (formula && (g.name === 'p' ? P : Q) !== undefined) return near(g.name === 'p' ? P! : Q!, g.name === 'p' ? b : cc) ? { tone: 'ok', text: `Passt: ${meaning}.` } : { tone: 'bad', text: `In der pq-Formel gilt: ${meaning}, mit Vorzeichen. Hier ist das ${flat(g.name === 'p' ? b : cc)}.` };
      }
      // Zwei gesuchte Zahlen: p und q, u und v, m und n, oder was du selbst so benannt hast
      const named = asts.flatMap((a) => (a && isOp(a, 'Equal') && a.args[0]!.kind === 'op' && a.args[0]!.args.length === 2 && a.args[0]!.args.every((z) => z.kind === 'sym') && vieta(a, quad) ? [a.args[0]!.args.map((z) => (z as { name: string }).name)] : []));
      const mate = [['p', 'q'], ['u', 'v'], ['m', 'n'], ...named].flatMap(([u, v]) => (u === g.name ? [v!] : v === g.name ? [u!] : []))[0];
      const [me, other] = [only(g.name), mate === undefined ? undefined : only(mate)];
      if (me !== undefined && other !== undefined && given.some((x) => x.name === mate && x.line < i)) {
        const calc = `Malgenommen ${flat(me * other)}, zusammengezählt ${flat(me + other)}.`;
        if (near(me * other, cc) && (near(me + other, b) || near(me + other, -b))) return { tone: 'ok', text: `${calc} Das Paar passt zur Aufgabe.${near(me + other, -b) && !near(b, 0) ? ' Es sind die Lösungen, in den Klammern drehen sich die Vorzeichen.' : ''}` };
        return { tone: 'bad', bug: 'Das Paar passt nicht', text: `${calc} Gebraucht wird das Produkt ${flat(cc)} und die Summe ${flat(b)} (für die Lösungen ${flat(-b)}).${mate === 'p' || mate === 'q' ? ` Meinst du die pq-Formel, dann ist ${m(`p=${toLatex(numOfFloat(b))}`)} und ${m(`q=${toLatex(numOfFloat(cc))}`)}.` : ''}` };
      }
    }
    return { tone: 'muted', text: 'Notiert.' };
  }

  function expression(n: ExprNode, i: number): NoteCheck {
    if (c.domain.ode) return { tone: 'muted', text: 'Nebenrechnung ohne Gleichheitszeichen, dazu kann ich nichts sagen.' };
    const refs = [...anchors(i), ...c.givens.map((g) => ({ n: g, k: undefined }))].filter((a) => !isStatement(a.n));
    for (const a of [...refs].reverse()) { const r = same(a.n, n, c.domain); if (r === 'equivalent' || r === 'equivalent-restricted') return { tone: 'ok', text: `Gleich viel wie ${a.k === undefined ? 'der Term in der Aufgabe' : `Zeile ${a.k + 1}`}${r === 'equivalent' ? '' : ', solange kein Nenner 0 wird'}.` }; }
    const off = follows(n, i) ?? (quad && factorTry(n, quad));
    if (off) return off;
    const own = refs.filter((a) => a.k !== undefined || a.n === c.start);
    for (const a of [...own].reverse()) { const b = bugOf(a.n, n, c); if (b) return { ...b, text: `Verglichen mit ${a.k === undefined ? 'der Aufgabe' : `Zeile ${a.k + 1}`}: ${b.text}` }; }
    const last = own.at(-1);
    const vs = variables(n);
    if (last && [...vs].every((v) => variables(last.n).has(v)) && (vs.size > 0 || !variables(last.n).size)) return { tone: 'warn', text: `Das hat einen anderen Wert als ${last.k === undefined ? 'der Term in der Aufgabe' : `Zeile ${last.k + 1}`}. Ist es eine eigene Nebenrechnung, ist das in Ordnung. Soll es eine Umformung sein, steckt darin ein Fehler.` };
    return { tone: 'muted', text: 'Nebenrechnung ohne Gleichheitszeichen. Schreib „= …“ dahinter, dann kann ich sie prüfen.' };
  }

  function statement(n0: ExprNode, i: number, ch: ReturnType<typeof chain>): NoteCheck {
    // Bekannte Zahlen für eigene Buchstaben einsetzen, zum Beispiel p und q der pq-Formel
    const single = given.filter((g, _k, all) => g.name !== unknown && all.filter((x) => x.name === g.name).length === 1);
    const n = c.domain.ode ? n0 : substitute(n0, Object.fromEntries(single.map((g) => [g.name, g.value])));
    const zero = c.start && !isStatement(c.start) && variables(c.start).size ? [{ n: op('Equal', c.start, num(0)) as ExprNode, k: undefined }] : [];
    const refs = [...zero, ...anchors(i)].filter((a) => isStatement(a.n));
    const givens = c.givens.filter(isStatement);
    let note: { text: string; tone: NoteTone } | undefined;
    for (const a of [...refs].reverse()) {
      const r = same(a.n, n, c.domain);
      if (r === 'equivalent' || r === 'equivalent-restricted') return { tone: 'ok', text: `Gleichwertig ${WHERE(a.k)}.` };
      if (r === 'implied' && a.k === undefined) wider.add(i);
      if (r === 'implied') note ??= { tone: 'warn', text: `Folgt ${WHERE(a.k).replace('zu ', 'aus ').replace('zur ', 'aus der ')}, kann aber zusätzliche Lösungen haben. Mach am Ende die Probe.` };
      if (r === 'lost-solutions') note ??= { tone: 'warn', text: `Hier fehlt etwas gegenüber ${a.k === undefined ? 'der Aufgabe' : `Zeile ${a.k + 1}`}: Mindestens eine Lösung ist verloren gegangen.` };
    }
    for (const g of givens) { const r = same(g, n, c.domain); if (r === 'equivalent' || r === 'equivalent-restricted') return { tone: 'ok', text: 'Gleichwertig zu einer Angabe in der Aufgabe.' }; }
    const off = follows(n, i) ?? (quad && factorTry(n, quad));
    if (off) return off;
    // Term = Umformung: links steht die Aufgabe oder ein eigener Term, rechts etwas anderes
    const equation = !!c.start && isStatement(c.start);
    if (ch?.ops[0] === 'Equal') {
      const [l, r] = [ch.sides[0]!, ch.sides[1]!];
      const terms = [...anchors(i).filter((a) => !isStatement(a.n)).map((a) => a.n), ...c.givens.filter((g) => !isStatement(g))];
      if (terms.some((t) => variables(t).size > 0 && same(t, l, c.domain) === 'equivalent')) return (quad && factorTry(r, quad)) ?? bugOf(l, r, c) ?? { tone: 'bad', text: 'Links steht der Term aus der Aufgabe, rechts etwas mit einem anderen Wert. Setz zum Beispiel eine Zahl ein und vergleiche.' };
      const b = !equation && variables(l).size ? bugOf(l, r, c) : undefined;
      if (b) return { ...b, text: `Links und rechts sind nicht gleich. ${b.text}` };
    }
    for (const a of [...refs].reverse()) { const b = bugOf(a.n, n, c); if (b) return { ...b, text: `Verglichen mit ${a.k === undefined ? 'der Aufgabe' : `Zeile ${a.k + 1}`}: ${b.text}` }; }
    if (note) return note;
    const last = refs.at(-1);
    if (last && [...variables(n)].every((v) => variables(last.n).has(v))) return { tone: 'warn', text: `Nicht gleichwertig ${WHERE(last.k)}. Ist es eine eigene Nebenrechnung, ist das in Ordnung. Soll es eine Umformung sein, steckt darin ein Fehler.` };
    return { tone: 'muted', text: 'Eigene Gleichung. Sobald du Werte für die Buchstaben notierst, prüfe ich, ob sie passen.' };
  }
}
