import type { TopicSheet } from '../knowledge/sheet';
import type { GlossaryEntry } from '../knowledge/glossary';
/**
 * Plugin-Vertrag für Themenmodule.
 *
 * Ein Modul ist ein reines Daten-+Funktions-Bündel. Es kennt den Core,
 * der Core kennt kein Modul. Die App registriert Module beim Start;
 * die Registry validiert IDs, den Skill-Graphen (azyklisch, keine
 * hängenden Referenzen) und die Keypad-Geometrie.
 */
import type { BugPatternId, GeneratorId, LabId, LawId, ModuleId, RuleId, SkillId } from '../ids';
import type { Law } from '../knowledge/types';
import type { BugPattern, RewriteRule, TargetFormChecker, TargetFormId } from '../cas/types';
import type { SolverRecipe } from '../cas/solve/custom';
import type { ExerciseGenerator, SkillNode, SkillTier, TrainingMode } from '../learning/types';
import type { NumberPolicy } from '../learning/types';
import type { KeypadSpec } from './keypad';
import type { LabModel } from './lab';

export interface ModuleManifest {
  readonly id: ModuleId;
  readonly version: string; // semver; relevant für Backup-Kompatibilität
  readonly title: string; // „Potenz- & Wurzelgesetze“
  readonly shortTitle: string; // „Potenzen“
  readonly tier: SkillTier;
  readonly description: string;
  /** Module, deren Skills/Bugs/Regeln referenziert werden. */
  readonly dependsOn: readonly ModuleId[];
  readonly modes: readonly TrainingMode[];
}

/**
 * Art des Rechnerwegs für „Mit dem fx-87DE X prüfen“ (app/services/calculator.ts):
 * value = Ausdruck eintippen · ansatz = Ansatz mit eingesetzten Werten · fraction = Bruch + GCD ·
 * term = Wertetabelle f/g · equation = Lösung einsetzen (MENU 7) · inequality = Testwerte ·
 * phi / binomial = Verteilungsfunktionen · base-n = Zahlensysteme · spreadsheet = Tafeln ·
 * function = Funktion in der Wertetabelle (Werte, Nullstellen, Punkte eines Graphen) · none = kein Rechnerweg.
 */
export type CalculatorKind = 'value' | 'ansatz' | 'fraction' | 'term' | 'equation' | 'inequality' | 'phi' | 'binomial' | 'base-n' | 'spreadsheet' | 'function' | 'none';

export interface ModulePlugin {
  readonly manifest: ModuleManifest;
  readonly skills: readonly SkillNode[];
  readonly generators: readonly ExerciseGenerator[];
  /** Jagdaufgaben zu einzelnen Fehlermustern: nur für die Nebelwesen, nie im normalen Lernplan. */
  readonly traps?: readonly ExerciseGenerator[];
  readonly rules: readonly RewriteRule[];
  readonly bugPatterns: readonly BugPattern[];
  /** Zusätzliche, modulspezifische Zielformen (`<modul>/<slug>`). */
  readonly targetForms: readonly TargetFormChecker[];
  readonly keypad: KeypadSpec;
  readonly labs: readonly LabModel[];
  /** Wissenskarten: Definitionen, Gesetze, Folgerungen. */
  readonly laws: readonly Law[];
  /** Modulspezifische Kopfrechen-Grenzen je Schwierigkeitsstufe. */
  readonly numberPolicy: (difficulty: 1 | 2 | 3 | 4 | 5) => NumberPolicy;
  /** Rezepte für „Eigene Aufgabe lösen“ (geordnete Regelfolgen mit Zielform). */
  readonly solvers?: readonly SolverRecipe[];
  /** Lexikon: Symbole und Begriffe des Moduls. */
  readonly glossary?: readonly GlossaryEntry[];
  /** Rechnerweg je Generator-ID für „Mit dem fx-87DE X prüfen“. */
  readonly calculator?: Readonly<Record<string, CalculatorKind>>;
  /** Wissenskarte zu einem Denkfehler, wenn sie nicht (oder nicht als erste) aus den `pitfalls` der Karten hervorgeht. */
  readonly bugLaws?: Readonly<Record<string, string>>;
  /** „Wofür brauchst du das?“ je Skill-ID – Bezug zu Maschinenbau und Studium. */
  readonly uses?: Readonly<Record<string, string>>;
  /** „Warum dieser Schritt?“ je Regel-ID – ein Satz, wozu der Schritt dient. */
  readonly why?: Readonly<Record<string, string>>;
  /** Themenkarten: vollständige Infoblätter je Thema (vor dem ersten Üben, jederzeit aufrufbar). */
  readonly sheets?: readonly TopicSheet[];
}

export type RegistryIssueCode =
  | 'duplicate-id'
  | 'foreign-namespace'
  | 'missing-reference'
  | 'cyclic-prerequisites'
  | 'skill-without-generator'
  | 'invalid-keypad'
  | 'cyclic-derivation'
  | 'missing-dependency';

export interface RegistryIssue {
  readonly code: RegistryIssueCode;
  readonly moduleId: ModuleId | 'core';
  readonly message: string;
}

/** Lesender Zugriff für Engine, Planner und UI. */
export interface ModuleRegistry {
  register(plugin: ModulePlugin): void;
  validate(): readonly RegistryIssue[];

  modules(): readonly ModulePlugin[];
  module(id: ModuleId): ModulePlugin | undefined;

  skill(id: SkillId): SkillNode | undefined;
  allSkills(): readonly SkillNode[];
  /** Direkt abhängige Skills (inverse Kanten). */
  dependentsOf(id: SkillId): readonly SkillId[];
  /** Topologisch sortiert (Voraussetzungen zuerst). */
  topologicalSkills(): readonly SkillId[];

  generator(id: GeneratorId): ExerciseGenerator | undefined;
  /** Jagdaufgabe zu einem Fehlermuster, falls es eine eigene gibt. */
  trapFor(bug: BugPatternId): ExerciseGenerator | undefined;
  generatorsFor(skill: SkillId, mode?: TrainingMode): readonly ExerciseGenerator[];

  bugPattern(id: BugPatternId): BugPattern | undefined;
  /** Core-Bugs + Bugs aller aktiven Module. */
  activeBugPatterns(modules: readonly ModuleId[]): readonly BugPattern[];

  rule(id: RuleId): RewriteRule | undefined;
  rulesFor(modules: readonly ModuleId[]): readonly RewriteRule[];

  targetForm(id: TargetFormId): TargetFormChecker | undefined;
  lab(id: LabId): LabModel | undefined;

  law(id: LawId): Law | undefined;
  allLaws(): readonly Law[];
  /** Gesetze, die eine Regel anwendet (Regel-Chip → Wissenskarte). */
  lawsForRule(id: RuleId): readonly Law[];
  /** Gesetze, bei denen ein Fehlermuster typisch ist. */
  lawsForBug(id: BugPatternId): readonly Law[];
  /** Gesetze, die direkt aus diesem folgen. */
  consequencesOf(id: LawId): readonly Law[];
}
