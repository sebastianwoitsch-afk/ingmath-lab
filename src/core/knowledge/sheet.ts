/**
 * Themenkarte: ein vollständiges Infoblatt zu einem Thema (mehrere Skills), das vor dem ersten
 * Üben erscheint und jederzeit aufrufbar ist. Texte als RichText (Mathematik in \( … \)).
 * Formeln, Rechenwege und „falsche Regeln“ tragen ihre Gleichung maschinenlesbar mit und werden
 * in Tests nachgerechnet.
 */
import type { LawId, ModuleId, SkillId } from '../ids';
import type { Latex, NumberSet } from '../math/types';
import type { Picture } from './picture/types';

/** Variablenbereiche für die Prüfung („x: R+“). Ohne Angabe: reell. */
export type SheetDomain = Readonly<Record<string, NumberSet>>;

export interface SheetStep {
  readonly latex: Latex;
  /** Kurze Begründung rechts neben der Zeile. */
  readonly why?: string;
  /**
   * Beziehung zur Vorzeile: 'eq' äquivalent (Standard), 'implies' folgernd (Quadrieren,
   * Entlogarithmieren mit Definitionsmenge), 'skip' nicht prüfen (Probe, Auswahl nach D).
   */
  readonly rel?: 'eq' | 'implies' | 'skip';
  /** Gerundeter Wert der (rechten) Seite, z. B. '23.4' – wird als „≈ 23,4“ angezeigt und geprüft. */
  readonly approx?: string;
}

/** Zahl aus dem Fließtext: Ausdruck und angegebener (gerundeter) Wert, z. B. ['10\\lg 2', '3.0']. */
export type SheetNumber = readonly [expr: Latex, value: string];

/** Alltags- oder Technikbeispiel: Situation → Modell → Rechnung → Ergebnis → Erkenntnis. */
export interface LifeExample {
  readonly icon: string;
  readonly title: string;
  readonly situation: string;
  readonly model: string;
  readonly formula?: Latex;
  readonly calc: readonly { readonly title?: string; readonly steps: readonly SheetStep[] }[];
  readonly domain?: SheetDomain;
  readonly result: string;
  readonly insight: string;
  /** Alle weiteren Zahlen aus dem Text, die nachgerechnet werden. */
  readonly numbers?: readonly SheetNumber[];
}

export interface QuizItem {
  readonly q: string;
  readonly answer: Latex;
  readonly check?: Latex;
  /** Was einzutippen oder auszuwählen ist, in der Kurzschreibweise aus sheet-answer.ts. */
  readonly ask?: string;
}

export type SheetBlock =
  | { readonly kind: 'p'; readonly text: string }
  | { readonly kind: 'h'; readonly text: string }
  | { readonly kind: 'list'; readonly items: readonly string[]; readonly ordered?: boolean }
  | { readonly kind: 'table'; readonly head: readonly string[]; readonly rows: readonly (readonly string[])[] }
  /** Abgesetzte Formel; `check: 'identity'` = Gleichung gilt auf `domain`, antippbar mit `law`. */
  | { readonly kind: 'formula'; readonly latex: Latex; readonly check?: 'identity' | 'none'; readonly verifyAs?: Latex; readonly domain?: SheetDomain; readonly law?: LawId }
  /** Vorgerechnetes Beispiel: jede Zeile folgt aus der vorigen. */
  | { readonly kind: 'steps'; readonly title: string; readonly steps: readonly SheetStep[]; readonly domain?: SheetDomain }
  /** Falsche Regel mit Gegenbeispiel: `instance` muss falsch sein, `right` richtig. */
  | { readonly kind: 'wrong'; readonly wrong: Latex; readonly instance: Latex; readonly counter: string; readonly right: Latex; readonly rightShow?: Latex; readonly domain?: SheetDomain }
  /** Leitbild: Alltagssituation, Übersetzung in die Formel und die Grenze des Bildes. */
  | { readonly kind: 'analogy'; readonly title: string; readonly picture: string; readonly map: readonly (readonly [picture: string, math: string])[]; readonly limit: string }
  /** Ausführliches Beispiel zum Aufklappen. */
  | ({ readonly kind: 'life' } & LifeExample)
  /** Lückenbeispiel: die letzten `hide` Zeilen sind verdeckt und werden einzeln aufgedeckt. */
  | { readonly kind: 'faded'; readonly title: string; readonly task: string; readonly hide: number; readonly steps: readonly SheetStep[]; readonly domain?: SheetDomain }
  /** Zeichnung mit einem Satz darunter; wird nachgerechnet (picture/verify.ts). */
  | { readonly kind: 'picture'; readonly picture: Picture }
  | { readonly kind: 'note'; readonly tone: 'tip' | 'warn'; readonly text: string }
  /** Mini-Übung: Frage, Lösung und erwartete Eingabe (`ask`, siehe sheet-answer.ts); `check` wird im Test nachgerechnet. */
  | { readonly kind: 'quiz'; readonly items: readonly QuizItem[] }
  /** Merkkasten „Auf einen Blick“. */
  | { readonly kind: 'box'; readonly lines: readonly Latex[] };

export interface SheetSection {
  readonly id: string;
  readonly title: string;
  readonly blocks: readonly SheetBlock[];
  /** Skills, deren Einstieg genau hier beginnt (Hinweis „Neu: … – Abschnitt n“). */
  readonly forSkills?: readonly SkillId[];
}

export interface TopicSheet {
  readonly id: string;
  readonly moduleId: ModuleId;
  readonly title: string;
  readonly icon: string;
  /** Lesezeit in Minuten. */
  readonly minutes: number;
  /** Skills, vor deren erstem Üben die Karte erscheint. */
  readonly skills: readonly SkillId[];
  /** Skills anderer Themen, die auf dieser Karte aufbauen (Karte im ⋮-Menü anbieten). */
  readonly related?: readonly SkillId[];
  /** Ein Satz unter dem Titel. */
  readonly lead: string;
  readonly sections: readonly SheetSection[];
  /** Zahlenaussagen aus Tabellen und Text, die im Test nachgerechnet werden. */
  readonly facts?: readonly Latex[];
  /** Gerundete Zahlen aus Tabellen und Text. */
  readonly numbers?: readonly SheetNumber[];
}
