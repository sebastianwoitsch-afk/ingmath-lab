/**
 * „Mit dem fx-87DE X prüfen“: Tastenfolge, mit der man das Ergebnis einer gelösten Aufgabe
 * auf dem IU-zugelassenen Casio fx-87DE X kontrolliert – mit den Zahlen der Aufgabe.
 *
 * Jedes Modul ordnet seinen Generatoren eine Rezeptart zu (`ModulePlugin.calculator`);
 * hier wird daraus die konkrete Anleitung gebaut. Der fx-87DE X hat keinen Gleichungslöser,
 * keine Matrizen und kein Integral – dort zeigt die App den Ersatzweg (einsetzen, Wertetabelle).
 */
import { bindValues } from '@core/cas/equivalence';
import { isOp, substitute, variables } from '@core/math/ast';
import { evalExact, evalFloat } from '@core/math/evaluate';
import { toLatex } from '@core/math/latex';
import type { CalculatorKind } from '@core/plugin/types';
import type { Exercise } from '@core/learning/types';
import type { ExprNode } from '@core/math/types';

export interface CalcStep {
  /** Tasten bzw. Handlung in Worten: „MENU 7 (Berechn. prüfen)“. */
  readonly keys: string;
  /** Einzugebender Ausdruck (LaTeX). */
  readonly input?: string;
  /** Erwartete Anzeige (LaTeX oder Text in \text{}). */
  readonly expect?: string;
}

export interface CalcRecipe {
  /** 'direct': Der Rechner liefert das Ergebnis. 'check': Er bestätigt dein Ergebnis. */
  readonly kind: 'direct' | 'check';
  readonly title: string;
  readonly steps: readonly CalcStep[];
  readonly note?: string;
}

export const IU_NOTE = 'In IU-Präsenzklausuren erlaubt, wenn die Hilfsmittelliste einen nicht programmierbaren Taschenrechner nennt; in Online-Klausuren nicht.';

const RELATIONAL = new Set(['Equal', 'NotEqual', 'Less', 'LessEqual', 'Greater', 'GreaterEqual', 'And', 'Or', 'Not']);
const MATHE: CalcStep = { keys: 'SHIFT MENU (SETUP) › Eingabe/Ausgabe › Mathe → Mathe (einmalig)' };
/** Variablen, die der fx-87DE X speichern kann. */
const STORABLE = new Set(['A', 'B', 'C', 'D', 'E', 'F', 'M', 'x', 'y']);

/** Rechner-Schreibweise: 0{,}5 → 0,5 bleibt; \left/\right weglassen. */
const plain = (latex: string): string => latex.replace(/\\left|\\right/g, '');

const finalTerm = (ex: Exercise): ExprNode | undefined => (ex.mode === 'scratchpad' || ex.mode === 'target-challenge' ? ex.reference.at(-1)?.term.ast : undefined);

/** Erste Zeile des Referenzwegs, die nur noch aus Zahlen besteht (der Ansatz mit eingesetzten Werten). */
function numericAnsatz(ex: Exercise): ExprNode | undefined {
  if (ex.mode !== 'scratchpad' && ex.mode !== 'target-challenge') return undefined;
  const raw = [ex.start.ast, ...ex.reference.map((r) => r.term.ast)];
  const numeric = (a: ExprNode): boolean => a.kind === 'op' && variables(a).size === 0 && !RELATIONAL.has(a.op);
  // erst der Weg, wie er dasteht (Ansatz mit Zahlen) – sonst mit eingesetzten Größen der Sachaufgabe
  return raw.find(numeric) ?? raw.map((a) => bindValues(a, ex.domain)).find(numeric);
}

/** Lösungen aus „x = a“, „x = a ∨ x = b“ oder „x = a ∧ y = b“. */
function assignments(ast: ExprNode): { name: string; value: ExprNode }[] | undefined {
  const parts = isOp(ast, 'Or') || isOp(ast, 'And') ? ast.args : [ast];
  const out: { name: string; value: ExprNode }[] = [];
  for (const p of parts) {
    if (!isOp(p, 'Equal')) return undefined;
    const [l, r] = p.args as [ExprNode, ExprNode];
    if (l.kind === 'sym' && variables(r).size === 0) out.push({ name: l.name, value: r });
    else if (r.kind === 'sym' && variables(l).size === 0) out.push({ name: r.name, value: l });
    else return undefined;
  }
  return out;
}

const isFraction = (n: ExprNode | undefined): boolean => !!n && isOp(n, 'Divide');

const decimal = (v: number): string => String(Number(v.toPrecision(6))).replace('.', '{,}');

/** Erwartete Anzeige: exakt, wie der Rechner sie in Mathe → Mathe zeigt; Näherungs- und Tafelwerte dezimal. */
function display(ex: Exercise, result: ExprNode): string {
  const e = evalExact(result, {});
  if (typeof e === 'string') {
    const f = evalFloat(result, {});
    return f === undefined ? toLatex(result) : `\\approx ${decimal(f)}`;
  }
  if (ex.domain.params?.decimals !== undefined || ex.domain.params?.table === 'phi') return decimal(e.num / e.den);
  return toLatex(result);
}

function valueRecipe(ex: Exercise, input: ExprNode | undefined, title: string): CalcRecipe | undefined {
  const result = finalTerm(ex);
  if (!input || !result || variables(input).size > 0) return undefined;
  const exact = typeof evalExact(result, {}) !== 'string';
  return {
    kind: 'direct',
    title,
    steps: [MATHE, { keys: 'MENU 1 (Berechnungen), eintippen, =', input: plain(toLatex(input)), expect: display(ex, result) }, ...(isFraction(result) || !exact ? [{ keys: 'S⇔D wechselt zwischen exakt und Dezimal' }] : [])],
  };
}

function termRecipe(ex: Exercise): CalcRecipe | undefined {
  if (ex.mode !== 'scratchpad' && ex.mode !== 'target-challenge') return undefined;
  const result = finalTerm(ex);
  if (!result) return undefined;
  const vars = [...new Set([...variables(ex.start.ast), ...variables(result)])];
  if (vars.length === 0) return valueRecipe(ex, ex.start.ast, 'Ergebnis nachrechnen');
  if (vars.length === 1) {
    const v = vars[0]!;
    const rename = v === 'x' ? '' : ` (${v} als x eingeben)`;
    return {
      kind: 'check',
      title: 'Umformung mit der Wertetabelle prüfen',
      steps: [
        { keys: `MENU 6 (Tabellen), f(x) = Ausgangsterm${rename}`, input: plain(toLatex(ex.start.ast)) },
        { keys: 'g(x) = dein Ergebnis', input: plain(toLatex(result)) },
        { keys: 'Start −3, Ende 3, Schrittweite 1, =', expect: '\\text{f- und g-Spalte gleich}' },
      ],
      note: '„ERROR“ in einer Zeile heißt: dort ist der Term nicht definiert (z. B. Nenner 0) – diese Zeile überspringen.',
    };
  }
  if (vars.every((v) => STORABLE.has(v))) {
    return {
      kind: 'check',
      title: 'Umformung mit Testwerten prüfen',
      steps: [
        { keys: `Testwerte speichern: z. B. 2 STO ${vars[0]}, 3 STO ${vars[1]}${vars[2] ? `, 5 STO ${vars[2]}` : ''}` },
        { keys: 'MENU 7 (Berechn. prüfen): Ausgangsterm = Ergebnis eintippen, =', input: `${plain(toLatex(ex.start.ast))}=${plain(toLatex(result))}`, expect: '\\text{Wahr}' },
      ],
      note: 'Mit einem zweiten Satz Testwerte wiederholen – ein Zufallstreffer ist dann sehr unwahrscheinlich.',
    };
  }
  return undefined;
}

function equationRecipe(ex: Exercise): CalcRecipe | undefined {
  if (ex.mode !== 'scratchpad') return undefined;
  const result = finalTerm(ex);
  const sols = result && assignments(result);
  if (!sols || sols.length === 0) return undefined;
  const system = sols.length > 1 && new Set(sols.map((s) => s.name)).size > 1;
  const store = (name: string): string => (STORABLE.has(name) ? name : name === 'z' ? 'A' : '');
  if (sols.some((s) => !store(s.name))) return undefined;
  const statement = (ast: ExprNode): string => plain(toLatex(ast)).replace(/(^|[^a-zA-Z\\])z(?![a-zA-Z])/g, '$1A');
  const parts = isOp(ex.start.ast, 'And') ? ex.start.ast.args : [ex.start.ast];
  if (system) {
    return {
      kind: 'check',
      title: 'Lösung des Gleichungssystems einsetzen',
      steps: [
        { keys: sols.map((s) => `${toLatex(s.value)} STO ${store(s.name)}${s.name === 'z' ? ' (A steht für z)' : ''}`).join(', ') },
        ...parts.map((p, i) => ({ keys: `MENU 7 (Berechn. prüfen): Gleichung ${i + 1} eintippen, =`, input: statement(p), expect: '\\text{Wahr}' })),
      ],
      note: 'Der fx-87DE X löst keine Gleichungssysteme – er bestätigt deine Lösung.',
    };
  }
  return {
    kind: 'check',
    title: sols.length > 1 ? 'Jede Lösung einsetzen' : 'Lösung einsetzen',
    steps: sols.flatMap((s) => [
      { keys: `${toLatex(s.value)} STO ${store(s.name)}`, input: plain(toLatex(s.value)) },
      { keys: 'MENU 7 (Berechn. prüfen): Ausgangsgleichung eintippen, =', input: statement(ex.start.ast), expect: '\\text{Wahr}' },
    ]),
    note: 'Wurzeln und Brüche wie gewohnt eingeben; „Falsch“ bei einer Lösung heißt Rechenfehler oder Scheinlösung.',
  };
}

function inequalityRecipe(ex: Exercise): CalcRecipe | undefined {
  if (ex.mode !== 'scratchpad') return undefined;
  const v = [...variables(ex.start.ast)];
  if (v.length !== 1 || !STORABLE.has(v[0]!)) return undefined;
  return {
    kind: 'check',
    title: 'Lösungsmenge mit Testwerten prüfen',
    steps: [
      { keys: `Einen Wert aus deiner Lösungsmenge wählen, STO ${v[0]}` },
      { keys: 'MENU 7 (Berechn. prüfen): Ungleichung eintippen, =', input: plain(toLatex(ex.start.ast)), expect: '\\text{Wahr}' },
      { keys: 'Dasselbe mit einem Wert außerhalb und mit den Randwerten', expect: '\\text{Falsch außerhalb}' },
    ],
  };
}

function phiRecipe(ex: Exercise): CalcRecipe | undefined {
  const result = finalTerm(ex);
  if (!result) return undefined;
  return {
    kind: 'direct',
    title: 'Φ-Wert ohne Tafel',
    steps: [
      { keys: 'MENU 4 (Verteilungsfkt.) › kumulierte Normal-V.' },
      { keys: 'Untere Grenze −100, obere Grenze z (dein standardisierter Wert), σ = 1, μ = 0, =', expect: display(ex, result) },
    ],
    note: 'Ohne Standardisieren geht es auch direkt: obere Grenze x, σ und μ aus der Aufgabe. Der Rechner rundet auf etwa 6 Stellen, die Tafel auf 4.',
  };
}

function binomialTableRecipe(ex: Exercise): CalcRecipe | undefined {
  const p = ex.domain.params;
  if (p?.table !== 'binomial') return valueRecipe(ex, numericAnsatz(ex), 'Ansatz nachrechnen');
  return {
    kind: 'direct',
    title: 'Tafelwert ohne Tafel',
    steps: [
      { keys: 'MENU 4 (Verteilungsfkt.) › kumulierte Binomial-V. (P(X ≤ k))' },
      { keys: `x = k aus deinem Ansatz, N = ${p.n}, p = ${String(p.p).replace('.', ',')}, =` },
    ],
    note: '„mindestens k“ bleibt 1 − P(X ≤ k − 1): den Ansatz schreibst du, den Wert liefert der Rechner.',
  };
}

function baseNRecipe(ex: Exercise): CalcRecipe | undefined {
  if (ex.mode !== 'scratchpad') return undefined;
  const result = finalTerm(ex);
  const from = Number(ex.domain.params?.from ?? 10);
  const to = Number(ex.domain.params?.to ?? 10);
  const key = (b: number): string => ({ 2: 'BIN', 8: 'OCT', 10: 'DEC', 16: 'HEX' })[b] ?? 'DEC';
  if (!result) return undefined;
  return {
    kind: 'direct',
    title: 'Mit Basis-N umrechnen',
    steps: [
      { keys: `MENU 2 (Basis-N), Taste ${key(from)}, Zahl eingeben, =`, input: plain(toLatex(ex.start.ast)).replace(/_\{?\d+\}?/, '').replace(/\\mathrm\{([^}]*)\}/, '$1') },
      { keys: `Taste ${key(to)}`, expect: toLatex(result) },
    ],
    note: 'Basis-N rechnet mit 32 Bit und nur mit ganzen Zahlen; negative Zahlen zeigt er im Zweierkomplement (Neg).',
  };
}

function spreadsheetRecipe(ex: Exercise): CalcRecipe | undefined {
  const ansatz = numericAnsatz(ex);
  const base = valueRecipe(ex, ansatz, 'Ansatz nachrechnen');
  return {
    kind: base ? 'direct' : 'check',
    title: base ? base.title : 'Tafel in der Tabellenkalkulation',
    steps: [
      ...(base ? base.steps : []),
      { keys: 'Für ganze Tafeln: MENU 5 (Tabellenkalk.), Werte in A1 bis C3, Summen mit =Sum(A1:A2), Anteile mit =A1/C3' },
    ],
  };
}

/** Funktion der Aufgabe in die Wertetabelle (MENU 6): Werte, Nullstellen, Punkte eines Graphen prüfen. */
function functionRecipe(ex: Exercise): CalcRecipe | undefined {
  const def = ex.domain.functions?.f ?? Object.values(ex.domain.functions ?? {})[0];
  const body = def ? substitute(def.body, { [def.param]: { kind: 'sym', name: 'x' } }) : ex.plot ? undefined : undefined;
  const latex = body ? toLatex(body) : ex.plot?.curves.find((c) => c.tone !== 'ghost')?.latex;
  if (!latex) return undefined;
  const trig = /\\(sin|cos|tan)/.test(latex);
  const hyper = /\\(sinh|cosh|tanh)/.test(latex);
  const [lo, hi] = ex.plot?.x ?? [-3, 3];
  const start = Math.ceil(lo);
  const end = Math.floor(hi);
  const step = Math.max(1, Math.round((end - start) / 12));
  return {
    kind: 'check',
    title: 'Funktion in der Wertetabelle',
    steps: [
      ...(trig ? [{ keys: 'SHIFT MENU (SETUP) › Winkeleinheit › Bogenmaß' }] : []),
      { keys: `MENU 6 (Tabellen), f(x) eintippen${hyper ? ' – sinh, cosh, tanh unter OPTN › Hyperbol. Fkt.' : ''}`, input: plain(latex) },
      { keys: `Start ${start}, Ende ${end}, Schrittweite ${step}, =`, expect: '\\text{Werte mit deinem Ergebnis vergleichen}' },
    ],
    note: 'Nullstellen: dort wechselt f(x) das Vorzeichen – mit kleinerer Schrittweite eingrenzen. Grenzwerte: Schrittweite 0,001 nahe der Stelle. Eine Ableitung hat der fx-87DE X nicht.',
  };
}

/** Rechenweg-Rezept für eine gelöste Aufgabe, oder undefined, wenn es keinen sinnvollen gibt. */
export function calculatorRecipe(ex: Exercise, kind: CalculatorKind | undefined): CalcRecipe | undefined {
  if (!kind || kind === 'none') return undefined;
  if (ex.mode === 'scratchpad' && (ex.table || ex.choice) && kind !== 'spreadsheet' && kind !== 'function') return undefined;
  switch (kind) {
    case 'value':
      return valueRecipe(ex, ex.mode === 'scratchpad' || ex.mode === 'target-challenge' ? bindValues(ex.start.ast, ex.domain) : undefined, 'Ergebnis nachrechnen') ?? valueRecipe(ex, numericAnsatz(ex), 'Ansatz nachrechnen');
    case 'ansatz':
      return valueRecipe(ex, numericAnsatz(ex), 'Ansatz nachrechnen');
    case 'fraction': {
      const r = valueRecipe(ex, ex.mode === 'scratchpad' || ex.mode === 'target-challenge' ? ex.start.ast : undefined, 'Bruch nachrechnen');
      const s = ex.mode === 'scratchpad' ? ex.start.ast : undefined;
      if (r && s && isOp(s, 'Divide') && s.args.every((a) => a.kind === 'num')) {
        return { ...r, steps: [...r.steps, { keys: 'Gemeinsamen Teiler sehen: GCD( (Zweitbelegung), beide Zahlen mit Semikolon, =', input: `\\mathrm{GCD}(${toLatex(s.args[0]!)};${toLatex(s.args[1]!)})` }] };
      }
      return r ?? termRecipe(ex);
    }
    case 'term':
      return termRecipe(ex);
    case 'equation':
      return equationRecipe(ex);
    case 'inequality':
      return inequalityRecipe(ex);
    case 'phi':
      return phiRecipe(ex);
    case 'binomial':
      return binomialTableRecipe(ex);
    case 'base-n':
      return baseNRecipe(ex);
    case 'spreadsheet':
      return spreadsheetRecipe(ex);
    case 'function':
      return functionRecipe(ex);
  }
}
