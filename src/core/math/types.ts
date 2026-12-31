/**
 * Framework-unabhängiges Mathe-Datenmodell.
 *
 * CortexJS/MathJSON wird ausschließlich im CAS-Adapter (core/cas/adapter) verwendet.
 * Bug-Regeln, Generatoren, Zielform-Prüfer und Zahlen-Gegenbeweise arbeiten auf
 * diesem eigenen, kleinen AST – dadurch sind sie ohne Engine testbar und die
 * Engine bleibt austauschbar.
 */
import type { Brand } from '../ids';

export type Latex = Brand<string, 'Latex'>;
export const asLatex = (s: string): Latex => s as Latex;

/** Exakte rationale Zahl: immer gekürzt, den > 0, beide safe integers. */
export interface Rational {
  readonly num: number;
  readonly den: number;
}

export type VarName = string;

export type NaryOp = 'Add' | 'Multiply';
/** Root(x, n) = n-te Wurzel, Binomial(n, k) = n über k, InBase(z, b) = Zahl z in Basis b geschrieben (1011_2), Log(x, b) = Logarithmus von x zur Basis b. */
export type BinaryOp = 'Divide' | 'Power' | 'Root' | 'Binomial' | 'InBase' | 'Log' | 'Apply' | 'ApplyInverse';
/** Integral(w, v) = ∫ w dv, DefInt(w, v, a, b) = ∫ₐᵇ w dv, EvalAt(F, v, a, b) = [F]ₐᵇ (core/math/integrate.ts). */
export type IntegralOp = 'Integral' | 'DefInt' | 'EvalAt';
/** Laplace(u) = ℒ{u}, eine Funktion von s; InvLaplace(U) = ℒ⁻¹{U}, eine Funktion von t (core/math/laplace.ts). */
export type TransformOp = 'Laplace' | 'InvLaplace';
/** Funktion als Objekt: Apply(f, a) = f(a), ApplyInverse(f, a) = f⁻¹(a); args[0] ist der Funktionsname (kein Variablenname). */
export const FUNCTION_NAMES: ReadonlySet<string> = new Set(['f', 'g', 'h']);
/**
 * Derive(u) = (u)', die Ableitung; zum Vergleichen wird sie ausgerechnet (core/math/derive.ts).
 * Phi = Verteilungsfunktion der Standardnormalverteilung (Tafelwerte, 4 Stellen).
 * PlusMinus(b) = „± b“, MinusPlus(b) = „∓ b“ (als Summand: a ± b = Add(a, PlusMinus(b))).
 * Eine Zeile mit ± steht für zwei Zeilen; alle ± nehmen dasselbe Vorzeichen, ∓ das andere (core/math/plusminus.ts).
 */
export type UnaryOp = 'Negate' | 'Sqrt' | 'Abs' | 'Ln' | 'Exp' | 'Sin' | 'Cos' | 'Tan' | 'Factorial' | 'Phi' | 'PlusMinus' | 'MinusPlus' | 'Sinh' | 'Cosh' | 'Tanh' | 'Arcsin' | 'Arccos' | 'Arctan' | 'Derive';
export type RelationOp = 'Equal' | 'NotEqual' | 'Less' | 'LessEqual' | 'Greater' | 'GreaterEqual';
/** Aussagenverknüpfung: „x = 2 oder x = −3“, „−1 < x < 4“ (als And zweier Relationen). */
export type LogicOp = 'Or' | 'And';
/**
 * „a ≈ b“: Rundungszeile (Stochastik mit Tabellen). Bewusst KEINE Relation –
 * sie hat keine Lösungsmenge; ausgewertet wird sie nur von der Wertzeilen-Prüfung.
 */
export type ApproxOp = 'Approx';
export type Operator = NaryOp | BinaryOp | UnaryOp | IntegralOp | TransformOp | RelationOp | LogicOp | ApproxOp;

export type NamedConstant = 'Pi' | 'ExponentialE';

/**
 * Ausdrucksbaum. Subtraktion wird als Add(a, Negate(b)) dargestellt, damit
 * Vorzeichen-Bugs strukturell eindeutig adressierbar sind.
 */
export type ExprNode =
  | { readonly kind: 'num'; readonly value: Rational }
  | { readonly kind: 'sym'; readonly name: VarName }
  | { readonly kind: 'const'; readonly name: NamedConstant }
  | { readonly kind: 'op'; readonly op: Operator; readonly args: readonly ExprNode[] };

/** Pfad zu einem Teilterm (Indizes in `args` ab der Wurzel). [] = ganzer Ausdruck. */
export type SubtermPath = readonly number[];

/** Art einer Schmierblatt-Zeile. */
export type LineKind = 'expression' | 'equation' | 'inequality';

/** Eine geparste Zeile: Originaleingabe + AST. */
export interface MathTerm {
  readonly latex: Latex;
  readonly ast: ExprNode;
  readonly kind: LineKind;
}

export interface ParseError {
  readonly message: string;
  /** Zeichenposition im LaTeX, falls bekannt (für Cursor-Markierung). */
  readonly offset?: number;
}

export type ParseResult =
  | { readonly ok: true; readonly term: MathTerm }
  | { readonly ok: false; readonly latex: Latex; readonly error: ParseError };

/* ───────────────────────── Definitionsbereich ───────────────────────── */

export type NumberSet =
  | 'R' // reelle Zahlen
  | 'R+' // > 0
  | 'R0+' // ≥ 0
  | 'R*' // ≠ 0
  | 'Z'
  | 'N' // inkl. 0
  | 'N+'; // ab 1

export interface VariableSpec {
  readonly name: VarName;
  readonly set: NumberSet;
  /** Zusätzlich ausgeschlossene Einzelwerte (z. B. Nennernullstellen). */
  readonly excluded?: readonly Rational[];
  /** 'parameter' = Formvariable (a, b, n), 'unknown' = gesuchte Größe (x). */
  readonly role: 'unknown' | 'parameter';
}

/**
 * Bereich, auf dem Äquivalenz geprüft wird. Entscheidend z. B. für
 * √(x²) = x (nur auf R0+) oder x/x = 1 (nur auf R*).
 */
export interface DomainSpec {
  readonly variables: readonly VariableSpec[];
  /** Weitere Bedingungen als Relationen, z. B. a ≠ b. */
  readonly conditions?: readonly ExprNode[];
  /**
   * Gebundene Größen einer Sachaufgabe (Stochastik): „P(E)“, „P(A\cap B)“ …
   * haben einen festen Wert und optional ein Modell (Rechenansatz), aus dem
   * Referenzweg, Hinweise und Fehlerdiagnose entstehen.
   * Ist das Feld gesetzt, prüft die Engine Wertzeilen statt Umformungen.
   */
  readonly bindings?: Readonly<Record<VarName, BoundQuantity>>;
  /** Erlaubte Abweichung bei ≈-Zeilen (Tabellenaufgaben); fehlt → nur Rundung der Eingabe. */
  readonly approx?: { readonly abs: number };
  /** Art der gesuchten Größe – für Plausibilitätswarnungen (Wahrscheinlichkeit ∈ [0; 1]). */
  readonly quantity?: 'probability' | 'count' | 'number';
  /** Aufgabenparameter für modulspezifische Strategien (z. B. Ziel-Basis beim Umrechnen). */
  readonly params?: Readonly<Record<string, number | string>>;
  /** Stammfunktionen: Zeilen gelten als gleich, wenn ihre Ableitungen nach dieser Variablen gleich sind. */
  readonly upTo?: VarName;
  /** Substitution der Aufgabe, z. B. u = x². */
  readonly sub?: { readonly name: VarName; readonly by: ExprNode };
  /** Differenzialgleichung: Zeilen gelten als gleich, wenn ihre Richtungsfelder übereinstimmen (core/math/ode.ts). */
  readonly ode?: import('./ode').OdeSpec;
  /** Komplexe Zahlen: i ist die imaginäre Einheit, Gleichungen haben auch komplexe Lösungen (core/math/complex.ts). */
  readonly complex?: { readonly unknown?: VarName };
  /** Funktionen der Aufgabe: f(x) = Term. f(3), f(x − 2), f⁻¹(x) werden vor der Prüfung eingesetzt. */
  readonly functions?: Readonly<Record<string, FunctionDef>>;
}

export interface BoundQuantity {
  readonly value: Rational;
  /** Rechenansatz, z. B. \frac{3}{5}\cdot\frac{2}{4}; darf selbst gebundene Größen enthalten. */
  readonly model?: ExprNode;
  /** Kurzbegründung des Ansatzes für Hinweise („Pfadregel“, „Gegenereignis“ …). */
  readonly why?: string;
  /** Regel, die den Ansatz einsetzt – für Gesetzes-Chip und Warum-Frage beim ersten Schritt. */
  readonly ruleId?: string;
  /**
   * Nicht rationaler Wert (z. B. e^{-2}\cdot 2^3/3!): Beim Auswerten wird dieser Term eingesetzt,
   * `value` ist dann nur eine Näherung für Anzeige und Plausibilität.
   */
  readonly term?: ExprNode;
}

/** Belegung von Variablen mit exakten Werten (Gegenbeweis, Numerik). */
export type Assignment = Readonly<Record<VarName, Rational>>;

/** f(x) = body; optional die Umkehrfunktion f⁻¹(y) = inverse.body. */
export interface FunctionDef {
  readonly param: VarName;
  readonly body: ExprNode;
  readonly inverse?: { readonly param: VarName; readonly body: ExprNode };
}
