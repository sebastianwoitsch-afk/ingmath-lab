/**
 * Lern-Schicht: Micro-Skill-Graph, Aufgabenmodell, Generator-Vertrag,
 * FSRS-Zustand und Sitzungsplanung.
 */
import type { PlotSpec } from '../cas/plot';
import type {
  AttemptId,
  BugPatternId,
  EpochMs,
  ExerciseId,
  GeneratorId,
  LabId,
  LawId,
  ModuleId,
  RuleId,
  SkillId,
} from '../ids';
import type { DomainSpec, ExprNode, Latex, MathTerm, Rational, SubtermPath } from '../math/types';
import type { RewriteRule, TargetFormSpec } from '../cas/types';

/* ───────────────────────── Skill-Graph ───────────────────────── */

/** 1 Grundlagen · 2 Gleichungen & Funktionen · 3 Analysis · 4 LA & Ingenieur-Anwendungen */
export type SkillTier = 1 | 2 | 3 | 4;

export interface SkillNode {
  readonly id: SkillId;
  readonly moduleId: ModuleId;
  readonly tier: SkillTier;
  readonly title: string;
  /** Ein Satz: was man danach sicher kann. */
  readonly canDo: string;
  /** Harte Voraussetzungen (DAG, modulübergreifend erlaubt). */
  readonly prerequisites: readonly SkillId[];
  readonly typicalBugs: readonly BugPatternId[];
  readonly labs?: readonly LabId[];
  /** Ergänzung für das Ingenieurstudium – über „Nur Abiturstoff“ ausblendbar. */
  readonly track?: 'engineering';
  /** Rechenhilfe: ein Trick statt neuer Stoff. In der Stadt hängt ein Schild mit Glühbirne am Haus. */
  readonly trick?: true;
}

/* ───────────────────────── Aufgaben ───────────────────────── */

export type TrainingMode = 'scratchpad' | 'bug-hunt' | 'blitz' | 'target-challenge' | 'gap-fill';

/** 1 = Einstieg … 5 = Prüfungsniveau */
export type DifficultyLevel = 1 | 2 | 3 | 4 | 5;

export interface SolutionStep {
  readonly term: MathTerm;
  readonly ruleId: RuleId;
  readonly focus: SubtermPath; // wo in der Vorzeile die Regel griff
}

/** Zahlengröße: klein zum Verstehen, groß (ab 100, geht glatt auf), Werkstatt (krumme Werte mit Einheit). */
export type NumberSize = 'small' | 'big' | 'shop';
/** Größenordnung zum Antippen vor dem Rechnen; `right` steht in `options`. */
export interface Estimate {
  readonly right: number;
  readonly options: readonly number[];
}

/** Zusätze großer Aufgaben. */
export interface SizedParts {
  /** Fehlt = kleine Zahlen. */
  readonly size?: Exclude<NumberSize, 'small'>;
  readonly estimate?: Estimate;
  /** Schema, das genau bei dieser Aufgabe hilft. */
  readonly help?: string;
  /** Probe auf Wunsch nach dem Lösen. */
  readonly proof?: string;
}

interface ExerciseBase extends SizedParts {
  /** Deterministisch: `${generatorId}#${seed}@${difficulty}` → reproduzierbar. */
  readonly id: ExerciseId;
  readonly generatorId: GeneratorId;
  readonly moduleId: ModuleId;
  readonly skills: readonly SkillId[];
  readonly difficulty: DifficultyLevel;
  readonly seed: number;
  readonly instruction: string; // „Vereinfache so weit wie möglich.“
  readonly domain: DomainSpec;
  /** Gesetzt, wenn die Aufgabe gezielt wegen eines Fehlermusters eingestreut wurde. */
  readonly focusBug?: BugPatternId;
  readonly requireDomain?: boolean;
  readonly askSolutionSet?: boolean;
  /** Graph zur Aufgabe (Graph-Aufgabe: ablesen, deuten). */
  readonly plot?: PlotSpec;
  /** Aufgabentext ohne Hinweis auf das Verfahren (Klausur-Simulation; ab Stufe 4 steht er schon in `instruction`). */
  readonly plain?: string;
  /** Was das Ergebnis bringt und wie man damit weiterrechnet; steht nach dem Lösen unter „So geht es weiter“. */
  readonly next?: string;
}

export interface ScratchpadExercise extends ExerciseBase {
  readonly mode: 'scratchpad';
  readonly start: MathTerm;
  readonly targetForms: readonly TargetFormSpec[];
  readonly reference: readonly SolutionStep[];
  /** Tabellenaufgabe (Vierfeldertafel, Verteilung): Zellen statt Zeilen. */
  readonly table?: TableTask;
  /** Auswahlaufgabe (Hypothesen, Fehlerarten, Deutungen): eine Antwort antippen. */
  readonly choice?: ChoiceTask;
  /** Geführte Aufgabe: Fragen vor und nach dem Rechnen (Sachaufgaben, Verfahrenswahl). */
  readonly guide?: GuideTask;
}

/** Typischer falscher Wert einer Zelle mit gezielter Rückmeldung (z. B. falsch gerundet). */
export interface CellMistake {
  readonly value: Rational;
  readonly text: string;
  readonly bug?: BugPatternId;
}

/** Eine Zelle: vorgegeben oder auszufüllen (exakter Sollwert). */
export type TableCell =
  | { readonly given: Latex }
  | {
      readonly answer: Rational;
      readonly answerLatex: Latex;
      readonly mistakes?: readonly CellMistake[];
      /** Werte, die ebenfalls gelten (z. B. eine andere Rundungsvereinbarung); der Text erklärt den Unterschied. */
      readonly alsoAccepted?: readonly { readonly value: Rational; readonly text: string }[];
      readonly tolerance?: number;
      /** Grenzwert-Zellen: Soll ist +∞ (1) bzw. −∞ (−1); `answer` wird dann nicht benutzt. */
      readonly infinite?: 1 | -1;
      /** Fehlerbild, wenn bei einem unendlichen Grenzwert nur das Vorzeichen falsch ist. */
      readonly wrongSign?: BugPatternId;
    };

/** Eine Antwortmöglichkeit; `feedback` erklärt, warum sie stimmt bzw. nicht stimmt. */
export interface ChoiceOption {
  readonly text: string;
  readonly correct: boolean;
  readonly feedback: string;
  /** Fehlerbild, das diese falsche Antwort zeigt. */
  readonly bug?: BugPatternId;
  /** Graph als Antwortmöglichkeit (Graph zuordnen). */
  readonly plot?: PlotSpec;
  /** Führt auch zum Ziel, dauert aber länger: gilt als richtig, `feedback` nennt den kürzeren Weg. */
  readonly longer?: boolean;
}

/** Auswahlaufgabe: genau eine Option ist richtig; Reihenfolge legt der Generator fest. */
export interface ChoiceTask {
  readonly question?: string;
  readonly options: readonly ChoiceOption[];
  /** Erklärung nach der richtigen Wahl (Regel, Merksatz). */
  readonly explanation: string;
}

/** Ansatz: Die Lernenden schreiben die Startgleichung selbst. Es gilt jede gleichwertige Gleichung. */
export interface SetupTask {
  readonly prompt: string;
  readonly hints: readonly [string, string];
  /** Typische falsche Ansätze mit gezielter Rückmeldung. */
  readonly mistakes: readonly { readonly equation: MathTerm; readonly text: string; readonly bug?: BugPatternId }[];
}

/**
 * Schritte rund ums Rechnen. Sachaufgabe: Gesucht (`before`), Ansatz (`setup`), Rechnen, Antwort (`after`).
 * Verfahrenswahl: Verfahren (`before`), Rechnen.
 */
export interface GuideTask {
  readonly before: ChoiceTask;
  readonly setup?: SetupTask;
  readonly after?: ChoiceTask;
  /** Namen der Schritte in der Kopfzeile. */
  readonly labels: readonly string[];
  /** Bereich, dessen Tastatur, Regeln und Fehlermuster beim Rechnen gelten (sonst der eigene). */
  readonly kit?: ModuleId;
}

/** Gauß-Blatt über den Antwortfeldern: Zeilen umformen, jede Umformung wird nachgerechnet (siehe row-work.ts). */
export interface RowWork {
  readonly matrix: readonly (readonly number[])[];
  /** Strich vor dieser Spalte; links davon gilt das Ziel. */
  readonly bar?: number;
  readonly goal: 'echelon' | 'reduced';
}

/** Gruppe von Spalten, bei der jede gleichwertige Schreibweise zählt (siehe free-form.ts). */
export interface FreeForm {
  /** multiple: jede Spalte bis auf ein Vielfaches; line: Punkt und Richtung; plane: Punkt und zwei Richtungen. */
  readonly kind: 'multiple' | 'line' | 'plane';
  readonly cols: readonly number[];
  /** Bei `multiple`: Auch die Länge muss stimmen, nur das Vorzeichen ist frei (Einheitsvektoren). */
  readonly unit?: boolean;
  /** Eigene Rückmeldung, wenn es kein Vielfaches ist oder alles 0 ist. */
  readonly text?: string;
  readonly zero?: string;
}

/**
 * Tabelle zum Ausfüllen. `sums`: letzte Zeile und letzte Spalte sind Summen
 * (Vierfeldertafel); 'row-is-one': jede Zeile mit Wahrscheinlichkeiten ergibt 1.
 */
export interface TableTask {
  readonly corner: Latex;
  readonly colHeads: readonly Latex[];
  readonly rowHeads: readonly Latex[];
  readonly cells: readonly (readonly TableCell[])[];
  readonly sums?: 'last-row-and-col';
  /** Zeilen, deren Zellen zusammen 1 ergeben müssen (Verteilungstabelle). */
  readonly sumToOneRows?: readonly number[];
  /** Eigene Hinweise (Stufe 1 und 2) statt der Summen-Hinweise. */
  readonly hints?: readonly [string, string];
  /** Lösungsweg in Worten: nach dem Lösen und im Rückblick. */
  readonly solution?: string;
  /** Spalten, die erst gemeinsam geprüft werden, weil viele Antworten richtig sind. */
  readonly free?: FreeForm;
  readonly work?: RowWork;
  /** Runde Klammern um das Raster: Vektor oder Matrix. */
  readonly frame?: boolean;
  /** Senkrechter Strich vor dieser Spalte (rechte Seite eines Gleichungssystems). */
  readonly bar?: number;
  /** Gleichung, die mit den gesuchten Werten gelten muss (nur für die Tests, siehe generator/ask.ts). */
  readonly check?: Latex;
  /** Tafel zum Aufklappen (Binomial-, Φ- oder Einheitskreis-Tafel). */
  readonly panel?: { readonly kind: 'binomial'; readonly n: number; readonly p: number } | { readonly kind: 'phi' } | { readonly kind: 'unit-circle' };
}

export interface TargetChallengeExercise extends ExerciseBase {
  readonly mode: 'target-challenge';
  readonly start: MathTerm;
  readonly targetForms: readonly TargetFormSpec[];
  /** Strukturschablone zur Anzeige, z. B. „a·(b+c)“ oder „x^{p/q}“. */
  readonly targetShape: Latex;
  readonly reference: readonly SolutionStep[];
}

export interface BugHuntExercise extends ExerciseBase {
  readonly mode: 'bug-hunt';
  readonly lines: readonly MathTerm[]; // 4–5 Zeilen
  readonly faultyIndex: number; // erste falsche Zeile (≥ 1)
  readonly bug: BugPatternId;
  readonly correctedLine: MathTerm;
}

export interface BlitzOption {
  readonly id: string;
  readonly content: { readonly latex: Latex } | { readonly text: string };
  readonly correct: boolean;
  /** Distraktor wurde aus diesem Fehlermuster erzeugt → gezielte Diagnose. */
  readonly fromBug?: BugPatternId;
}

export type BlitzQuestion =
  | { readonly kind: 'which-equivalent'; readonly stem: MathTerm; readonly options: readonly BlitzOption[] }
  | {
      readonly kind: 'which-law';
      readonly from: MathTerm;
      readonly to: MathTerm;
      readonly options: readonly BlitzOption[];
    }
  | {
      readonly kind: 'true-false';
      /** Bei Termen „A = B“, bei Aussagen „A ⇔ B“ (dann gesetzt: equivalence). */
      readonly claim: MathTerm;
      readonly isTrue: boolean;
      /** Richtiges Ergebnis und der Denkfehler hinter dem falschen (für die Auflösung). */
      readonly truth?: MathTerm;
      readonly fromBug?: BugPatternId;
      readonly equivalence?: { readonly left: MathTerm; readonly right: MathTerm };
    };

export interface BlitzExercise extends ExerciseBase {
  readonly mode: 'blitz';
  readonly question: BlitzQuestion;
  readonly timeBudgetMs: number;
}

/**
 * Lückentext-Lösungsweg (Worked Example mit Ausblenden): der vollständige Weg,
 * einige Zeilen fehlen. Mit wachsender Stabilität fehlen mehr Zeilen.
 */
export interface GapFillExercise extends ExerciseBase {
  readonly mode: 'gap-fill';
  readonly lines: readonly MathTerm[]; // Start + Referenzweg
  readonly ruleIds: readonly RuleId[]; // Regel je Schritt (lines[i] → lines[i+1])
  readonly gaps: readonly number[]; // ausgeblendete Zeilen (≥ 1), aufsteigend
  readonly targetForms: readonly TargetFormSpec[];
}

export type Exercise = ScratchpadExercise | TargetChallengeExercise | BugHuntExercise | BlitzExercise | GapFillExercise;

/* ───────────────────────── Generator („Didaktische Zahlen“) ───────────────────────── */

/** Deterministischer Zufall (mulberry32) – Aufgaben sind per Seed reproduzierbar. */
export interface Rng {
  readonly seed: number;
  next(): number; // [0, 1)
  int(min: number, max: number): number; // inklusive
  pick<T>(items: readonly T[]): T;
  shuffle<T>(items: readonly T[]): T[];
  chance(p: number): boolean;
}

/**
 * Kern einer generierten Aufgabe – modusunabhängig. Daraus baut
 * `buildExercise` je nach Modus Schmierblatt-, Bug-Hunt-, Blitz- oder
 * Zielform-Aufgaben (Lösungsweg über die Regel-Strategie des Moduls).
 */
export interface TaskCore extends SizedParts {
  /** Hier gäbe die Schätzfrage die Lösung preis oder hat keinen Sinn. */
  readonly noEstimate?: true;
  readonly start: ExprNode;
  readonly instruction: string;
  readonly targetForms: readonly TargetFormSpec[];
  readonly domain: DomainSpec;
  /** Nur für Zielform-Challenges: anzuzeigende Zielstruktur. */
  readonly targetShape?: Latex;
  /** Gleichungen mit Brüchen/Wurzeln: Definitionsmenge als Pflichtzeile vor dem Rechnen. */
  readonly requireDomain?: boolean;
  /** Abschluss mit „L = …“ verlangen (eine Variable). */
  readonly askSolutionSet?: boolean;
  /** Tabellenaufgabe: Zellen ausfüllen statt umformen (nur Modus Schmierblatt). */
  readonly table?: TableTask;
  /** Auswahlaufgabe (nur Modus Schmierblatt). */
  readonly choice?: ChoiceTask;
  /** Graph zur Aufgabe, z. B. „lies a, b, c ab“. */
  readonly plot?: PlotSpec;
  /** Aufgabentext, der das Verfahren nicht verrät: ersetzt `instruction` ab Stufe 4. */
  readonly plain?: string;
  /** Fragen vor und nach dem Rechnen (nur Modus Schmierblatt). */
  readonly guide?: GuideTask;
  /** Siehe ExerciseBase.next. */
  readonly next?: string;
}

/** Kopfrechen-Garantie: harte Grenzen, die jede erzeugte Aufgabe erfüllen muss. */
export interface NumberPolicy {
  readonly maxAbsCoefficient: number; // Eingabezahlen
  readonly maxAbsIntermediate: number; // alle Zwischenwerte der Referenzlösung
  readonly maxDenominator: number;
  readonly maxExponent: number;
  readonly allowNegative: boolean;
  /** Dezimalzahlen mit bis zu so vielen Stellen sind erlaubt (Tafelwerte wie 0,9332). */
  readonly decimalPlaces?: number;
}

export interface GeneratorContext {
  readonly rng: Rng;
  readonly mode: TrainingMode;
  readonly difficulty: DifficultyLevel;
  readonly policy: NumberPolicy;
  /** Fehler-adaptiv: Aufgabe so bauen, dass dieses Muster provoziert wird. */
  readonly focusBug?: BugPatternId;
  readonly size?: NumberSize;
}

export interface ExerciseGenerator {
  readonly id: GeneratorId;
  /** Kurzer Name für die Auswahl der Lerninhalte. */
  readonly title?: string;
  readonly moduleId: ModuleId;
  readonly skills: readonly SkillId[];
  readonly modes: readonly TrainingMode[];
  readonly difficulties: readonly DifficultyLevel[];
  /** Zahlengrößen außer den kleinen (fehlt = nur kleine). */
  readonly sizes?: readonly Exclude<NumberSize, 'small'>[];
  /** Fehlermuster, die dieser Generator gezielt provozieren kann. */
  readonly provokes: readonly BugPatternId[];
  /** Geordnete Regel-Strategie: Referenzweg + Hinweise für Aufgaben dieses Generators. */
  readonly strategy: readonly RewriteRule[];
  /** Aufgabenabhängige Strategie (z. B. Formel nach der gesuchten Größe umstellen). */
  strategyFor?(domain: DomainSpec): readonly RewriteRule[];
  /** Eigene Kopfrechen-Grenzen (sonst die des Moduls). */
  policy?(difficulty: DifficultyLevel): NumberPolicy;
  /** Kürzerer Weg für „Es geht kürzer“. */
  readonly shortcut?: ShortcutSpec;
  /** Abkürzungskarte, die nach dem Lösen als „So geht's schneller“ erscheint (Tabellen- und Auswahlaufgaben). */
  readonly tip?: LawId;
  generate(ctx: GeneratorContext): Exercise;
}

/** Abkürzung eines Aufgabentyps: Regelfolge des kurzen Wegs und die Karte, die ihn erklärt. */
export interface ShortcutSpec {
  readonly rules: readonly RewriteRule[];
  readonly lawId: LawId;
  /** Kurzer Name des Tricks („Vieta statt pq-Formel“). */
  readonly label: string;
  /** Gilt die Abkürzung für diese Aufgabe? (z. B. nur ganzzahlige Lösungen) */
  applies?(start: ExprNode): boolean;
  /** Erkennt den langen Weg in den Zeilen der Lernenden (LaTeX). Ohne: nur die Zeilenzahl zählt. */
  longWay?(lines: readonly string[]): boolean;
}

/* ───────────────────────── FSRS ───────────────────────── */

/** FSRS-Bewertung: 1 Again · 2 Hard · 3 Good · 4 Easy */
export type Rating = 1 | 2 | 3 | 4;
export const Rating = { Again: 1, Hard: 2, Good: 3, Easy: 4 } as const satisfies Record<string, Rating>;

export type CardPhase = 'new' | 'learning' | 'review' | 'relearning';

/**
 * Eine „Karte“ = ein Micro-Skill (nicht eine Aufgabe!). Aufgaben werden
 * frisch generiert; FSRS plant, *welcher Skill* wann wieder dran ist.
 */
export interface FSRSState {
  readonly phase: CardPhase;
  readonly stability: number; // Tage bis R = 90 %
  readonly difficulty: number; // 1 … 10
  readonly due: EpochMs;
  readonly lastReview: EpochMs | null;
  readonly reps: number;
  readonly lapses: number;
  readonly learningStep: number;
  /** Aufgabenstufe der nächsten Wiederholung; steigt und fällt einzeln (siehe level.ts). */
  readonly level?: DifficultyLevel;
  /** Solange gesetzt, läuft der Einstieg in drei Terminen (siehe entry/entry.ts). */
  readonly entry?: EntryState;
}

/** Fortschritt im Einstieg eines neuen Skills. */
export interface EntryState {
  /** Termin 0, 1 oder 2 (Tag 1, 2 und 5), zugleich Aufgabenstufe minus 1. */
  readonly step: 0 | 1 | 2;
  /** Beginn des Lerntags, zu dem die Zähler gehören. */
  readonly day: EpochMs;
  readonly done: number;
  /** Zuletzt in Folge geschaffte Aufgaben dieses Termins. */
  readonly streak: number;
  /** Aufgaben dieses Termins mit Fehler oder Hinweis. */
  readonly slips: number;
  /** Lernstand vor dem Termin: Ein Termin zählt als eine Wiederholung, nicht jede Aufgabe einzeln. */
  readonly before: Omit<FSRSState, 'entry'>;
}

export interface FSRSParameters {
  /** FSRS-5: 19 Gewichte w0 … w18. */
  readonly w: readonly number[];
  readonly requestRetention: number; // z. B. 0.9
  readonly maximumIntervalDays: number;
  readonly learningStepsMin: readonly number[];
  readonly relearningStepsMin: readonly number[];
  readonly enableFuzz: boolean;
}

export interface SchedulingResult {
  readonly state: FSRSState;
  readonly log: ReviewLog;
}

export interface ReviewLog {
  readonly skillId: SkillId;
  readonly rating: Rating;
  readonly reviewedAt: EpochMs;
  readonly elapsedDays: number;
  readonly scheduledDays: number;
  readonly before: FSRSState;
  readonly signal: PerformanceSignal;
}

/** Rohdaten eines Versuchs, aus denen automatisch ein Rating abgeleitet wird. */
export interface PerformanceSignal {
  readonly attemptId: AttemptId;
  readonly mode: TrainingMode;
  readonly solved: boolean;
  readonly wrongSteps: number;
  readonly maxHintLevel: 0 | 1 | 2 | 3;
  readonly durationMs: number;
  readonly expectedDurationMs: number;
  readonly bugs: readonly BugPatternId[];
}

export type RatingPolicy = (signal: PerformanceSignal) => Rating;

/* ───────────────────────── Adaptive Planung & Dashboard ───────────────────────── */

/** entry = laufender Einstieg · retry = zweiter Versuch nach einem Fehler · check = „Kann ich schon“ */
export type PlanReason = 'due' | 'shaky-foundation' | 'bug-focus' | 'new-skill' | 'practice' | 'entry' | 'retry' | 'check';

export interface PlannedItem {
  readonly skillId: SkillId;
  readonly generatorId: GeneratorId;
  readonly mode: TrainingMode;
  readonly difficulty: DifficultyLevel;
  readonly reason: PlanReason;
  readonly focusBug?: BugPatternId;
  /** Fehlt = die App entscheidet. */
  readonly size?: NumberSize;
}

export interface SessionPlanRequest {
  readonly now: EpochMs;
  readonly size: number;
  readonly modes?: readonly TrainingMode[];
  readonly modules?: readonly ModuleId[];
}

export interface BugProfileEntry {
  readonly patternId: BugPatternId;
  readonly occurrences: number;
  readonly lastSeen: EpochMs;
  /** Exponentiell abklingendes Gewicht (Halbwertszeit konfigurierbar). */
  readonly weight: number;
  readonly trend: 'rising' | 'stable' | 'fading';
}

export interface ShakyFoundation {
  readonly skillId: SkillId;
  readonly retrievability: number; // 0 … 1
  /** Anzahl abhängiger Skills, die auf diesem wackeligen Fundament stehen. */
  readonly dependents: number;
}

export interface DashboardSnapshot {
  readonly generatedAt: EpochMs;
  readonly dueToday: readonly { readonly skillId: SkillId; readonly retrievability: number }[];
  readonly shakyFoundations: readonly ShakyFoundation[];
  readonly topBugs: readonly BugProfileEntry[];
}
