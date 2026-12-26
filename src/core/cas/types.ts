/**
 * Verträge der CAS-Schicht: Äquivalenzprüfung, Zielform-Prüfung,
 * Bug-Library, Zahlen-Gegenbeweis und Hinweis-Leiter.
 * Reine Typen – keine Abhängigkeit zu React oder Dexie.
 */
import type { BugPatternId, ModuleId, RuleId, SkillId } from '../ids';
import type {
  Assignment,
  DomainSpec,
  ExprNode,
  Latex,
  LineKind,
  MathTerm,
  ParseResult,
  Rational,
  SubtermPath,
} from '../math/types';
import type { IntervalSet } from './solve/intervals';

/* ───────────────────────── CAS-Port (Adapter zu CortexJS) ───────────────────────── */

export type ZeroProof = 'zero' | 'nonzero' | 'unknown';

/** Einziger Berührungspunkt zur Compute Engine. Austauschbar & mockbar in Tests. */
export interface CasAdapter {
  parse(latex: Latex): ParseResult;
  toLatex(ast: ExprNode): Latex;
  /** Kanonische Normalform (ausmultipliziert, zusammengefasst, sortiert). */
  canonical(ast: ExprNode): ExprNode;
  /** Symbolischer Versuch: ist `expr` auf dem Bereich identisch 0? */
  provesZero(expr: ExprNode, domain: DomainSpec): ZeroProof;
  /** Gleitkomma-Auswertung; undefined bei Polstelle / außerhalb Definitionsbereich. */
  evaluateFloat(ast: ExprNode, at: Readonly<Record<string, number>>): number | undefined;
}

/* ───────────────────────── Äquivalenz ───────────────────────── */

export type EquivalenceMethod = 'identical' | 'symbolic' | 'numeric' | 'symbolic+numeric';

export interface EquivalenceEvidence {
  readonly method: EquivalenceMethod;
  /** Anzahl geprüfter Stichproben bei numerischer Prüfung. */
  readonly samples: number;
  /** 1 = bewiesen; < 1 = numerisch gestützt. */
  readonly confidence: number;
}

export type StepVerdict =
  | 'equivalent' // korrekte Umformung
  | 'equivalent-restricted' // nur auf kleinerem Bereich gleich (x/x → 1)
  | 'implied' // nur Folgerung: neue Zeile hat zusätzliche Lösungen (Probe nötig)
  | 'lost-solutions' // neue Zeile hat weniger Lösungen
  | 'not-equivalent'
  | 'rounded' // Wertzeile: gerundeter Wert mit „=“ statt „≈“ (wird übernommen, mit Hinweis)
  | 'unchanged' // identisch zur Vorzeile
  | 'parse-error'
  | 'undecided';

export interface DomainChangeNote {
  /** Werte/Bedingungen, an denen alte und neue Zeile sich unterscheiden. */
  readonly lostPoints: readonly Assignment[];
  readonly message: string;
}

/* ───────────────────────── Zahlen-Gegenbeweis ───────────────────────── */

export interface EvaluationTrace {
  readonly expr: ExprNode;
  /** Term mit eingesetzten Zahlen, z. B. "(2+3)^2". */
  readonly substituted: Latex;
  /** Zwischenschritte bis zum Wert, z. B. ["5^2", "25"]. */
  readonly steps: readonly Latex[];
  readonly value: Rational | number;
}

export interface Counterexample {
  readonly assignment: Assignment;
  readonly before: EvaluationTrace;
  readonly after: EvaluationTrace;
  /** true = exakt rational gerechnet (kein Rundungsargument nötig). */
  readonly exact: boolean;
}

/** Strategie zur Wahl "sauberer" Testwerte. */
export interface CounterexamplePolicy {
  /** Bevorzugte Kandidaten in Reihenfolge, z. B. 2, 3, -1, 1/2, 4 … (0 und 1 bewusst spät). */
  readonly candidates: readonly Rational[];
  /** Maximaler Betrag von Zwischenergebnissen (Kopfrechen-Grenze). */
  readonly maxAbsIntermediate: number;
}

/* ───────────────────────── Zielformen ───────────────────────── */

export type CoreTargetFormId =
  | 'fully-reduced' // Bruch vollständig gekürzt
  | 'single-fraction' // ein einziger Bruchstrich
  | 'no-nested-fractions'
  | 'factored' // Produkt auf oberster Ebene
  | 'fully-factored-z' // vollständig über Z faktorisiert
  | 'expanded' // Summe von Monomen
  | 'no-negative-exponents'
  | 'single-power' // genau eine Potenz pro Basis
  | 'power-notation' // Wurzeln als rationale Exponenten
  | 'root-notation' // rationale Exponenten als Wurzeln
  | 'rational-denominator' // keine Wurzel im Nenner
  | 'simplified-radical' // teilweises Wurzelziehen vollständig
  | 'isolated-variable' // x = …
  | 'numeric-value'; // reine Zahl

export type TargetFormId = CoreTargetFormId | `${string}/${string}`;

export interface TargetFormSpec {
  readonly id: TargetFormId;
  readonly params?: Readonly<Record<string, string | number>>;
}

export interface TargetFormViolation {
  readonly formId: TargetFormId;
  readonly message: string;
  readonly at?: SubtermPath;
}

export interface TargetFormChecker {
  readonly id: TargetFormId;
  readonly label: string;
  check(ast: ExprNode, spec: TargetFormSpec): readonly TargetFormViolation[];
}

export interface TargetFormReport {
  readonly satisfied: boolean;
  readonly results: readonly {
    readonly spec: TargetFormSpec;
    readonly violations: readonly TargetFormViolation[];
  }[];
}

/* ───────────────────────── Korrekte Umformungsregeln ───────────────────────── */

/** Eine korrekte Rewrite-Regel. Basis für Hinweise Stufe 1–3 und „Regel erkannt ✓“. */
export interface RewriteRule {
  readonly id: RuleId;
  readonly name: string; // „Potenzen mit gleicher Basis multiplizieren“
  readonly law: Latex; // a^m \cdot a^n = a^{m+n}
  readonly skills: readonly SkillId[];
  /** Alle Stellen, an denen die Regel greift, mit Ergebnis. */
  apply(ast: ExprNode): readonly RuleApplication[];
  /** Rechenhilfe zur Stelle `before`, steht im zweiten Hinweis: So findest du die Zahlen, ohne sie zu verraten. */
  aid?(before: ExprNode): string | undefined;
}

export interface RuleApplication {
  readonly ruleId: RuleId;
  readonly at: SubtermPath;
  readonly before: ExprNode; // Teilterm vorher
  readonly after: ExprNode; // Teilterm nachher
  readonly result: ExprNode; // Gesamtausdruck nachher
}

/* ───────────────────────── Semantische Bug-Library ───────────────────────── */

export type BugCategory =
  | 'cancellation'
  | 'sign'
  | 'distribution'
  | 'binomial'
  | 'power-laws'
  | 'roots'
  | 'fractions'
  | 'equation-solving'
  | 'order-of-operations'
  | 'probability'
  | 'counting'
  | 'functions';

/**
 * Generativer Ansatz: Ein Bug-Pattern ist eine *fehlerhafte* Rewrite-Regel.
 * Erkennung: Wende jede Mutation auf die Vorzeile an und prüfe, ob das
 * Ergebnis äquivalent zur Eingabe des Nutzers ist (Nutzer darf zusätzlich
 * korrekt vereinfachen). Dieselbe Funktion erzeugt Bug-Hunt-Aufgaben und
 * Blitz-Distraktoren.
 */
export interface BugPattern {
  readonly id: BugPatternId;
  readonly title: string; // „Kürzen aus Summen“
  readonly category: BugCategory;
  /** Lernenden-gerichtete Erklärung der Fehlvorstellung. */
  readonly misconception: string;
  /** Falsches „Gesetz“, wie es Lernende im Kopf haben: (a+b)^2 = a^2+b^2 */
  readonly wrongLaw: Latex;
  readonly correctLaw: Latex;
  readonly applicableTo: readonly LineKind[];
  readonly remediationSkills: readonly SkillId[];
  mutate(ast: ExprNode): readonly BugMutation[];
}

export interface BugMutation {
  readonly patternId: BugPatternId;
  readonly at: SubtermPath;
  readonly before: ExprNode; // korrekter Teilterm
  readonly buggy: ExprNode; // fehlerhaft umgeformter Teilterm
  readonly correct?: ExprNode; // was richtig gewesen wäre (falls eindeutig)
  readonly result: ExprNode; // Gesamtausdruck mit Fehler
  /** Nur zählen, wenn die Zeile genau so dasteht (sonst träfe die Erklärung auch andere Fehler). */
  readonly exact?: boolean;
}

export interface BugMatch {
  readonly mutation: BugMutation;
  /** 1 = strukturell identisch, < 1 = nur äquivalent/numerisch gestützt. */
  readonly confidence: number;
  readonly explanation: BugExplanation;
}

export interface BugExplanation {
  readonly short: string; // „Du hast aus einer Summe gekürzt.“
  readonly wrong: Latex; // konkret an der Fundstelle
  readonly right: Latex;
}

/* ───────────────────────── Hinweis-Leiter ───────────────────────── */

export type HintLevel = 1 | 2 | 3;

export type Hint =
  | { readonly level: 1; readonly text: string; readonly ruleId?: RuleId } // Strategie/Gesetz
  | { readonly level: 2; readonly text: string; readonly focus: SubtermPath } // welcher Teilterm
  | { readonly level: 3; readonly text: string; readonly nextStep: MathTerm }; // nächster Schritt

/* ───────────────────────── Fortschritt & Gesamturteil ───────────────────────── */

export interface ProgressSignal {
  /** Komplexitätsmaß der Zeile (Knotenzahl, Bruchtiefe, neg. Exponenten …). */
  readonly complexity: number;
  readonly delta: number; // gegenüber Vorzeile; < 0 = einfacher
  readonly direction: 'closer' | 'neutral' | 'further';
}

export interface StepEvaluation {
  readonly lineIndex: number;
  readonly verdict: StepVerdict;
  readonly evidence?: EquivalenceEvidence;
  readonly domainNote?: DomainChangeNote;
  readonly appliedRules: readonly RuleId[];
  /** Nach confidence absteigend sortiert; leer, wenn korrekt oder unbekannter Fehler. */
  readonly bugMatches: readonly BugMatch[];
  /** Nur bei Term-Schritten mit Variablen; wird sofort berechnet, die UI zeigt ihn per Button „Mit Zahlen testen“. */
  readonly counterexample?: Counterexample;
  readonly targetForm: TargetFormReport;
  readonly progress: ProgressSignal;
  readonly elapsedMs: number;
  /** Kurze Erklärung, z. B. „Verloren: x = 0.“ oder „Neu hinzugekommen: x = −1 – Probe nötig.“ */
  readonly note?: string;
  /** Anmerkung zu einer richtigen Zeile, z. B. „Scheinlösung aussortiert“. */
  readonly remark?: string;
  /** Bei Aussagen: Lösungsmengen vorher/nachher (Zahlenstrahl). */
  readonly sets?: { readonly unknown: string; readonly before: IntervalSet; readonly after: IntervalSet };
  /** Die Zeile war eine Mengenangabe (L = … bzw. D = …). */
  readonly setLine?: 'L' | 'D' | 'W';
}

export interface StepEvaluationRequest {
  readonly previous: MathTerm;
  readonly current: Latex;
  readonly lineIndex: number;
  readonly domain: DomainSpec;
  readonly targetForms: readonly TargetFormSpec[];
  /** Bug-Patterns, die geprüft werden (Core + aktive Module). */
  readonly bugPatterns: readonly BugPattern[];
  readonly rules: readonly RewriteRule[];
  /** Ausgangsaussage der Aufgabe – Bezug für L = … und D = … */
  readonly origin?: MathTerm;
}

/** Öffentliche Fassade der CAS-Schicht. */
export interface StepEngine {
  evaluateStep(req: StepEvaluationRequest): StepEvaluation;
  findCounterexample(
    before: ExprNode,
    after: ExprNode,
    domain: DomainSpec,
    policy?: CounterexamplePolicy,
  ): Counterexample | undefined;
}

/** Modul-Herkunft für Registry-Diagnosen. */
export interface Owned {
  readonly owner: ModuleId | 'core';
}
