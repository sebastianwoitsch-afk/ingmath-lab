/**
 * Wissensschicht: Gesetze als Daten. Jede Wissenskarte hat sechs Teile
 * (Aussage, Warum, Wie, Eselsbrücke, typischer Fehler, Folgerungen) und ist
 * maschinell prüfbar: Aussage und Herleitung werden von der Engine verifiziert.
 */
import type { BugPatternId, LabId, LawId, ModuleId, RuleId, SkillId } from '../ids';
import type { DomainSpec, Latex } from '../math/types';

export type LawKind = 'definition' | 'law' | 'consequence' | 'shortcut';

/** Abkürzung: kurzer Weg, der einen längeren ersetzt (beide am selben Beispiel). */
export interface ShortcutInfo {
  /** Karten des langen Wegs. */
  readonly lawIds: readonly LawId[];
  /** Wann der Trick greift – ein Satz. */
  readonly when: string;
  /** Beispiel: kurzer Weg Zeile für Zeile (letzte Zeile = Ergebnis). */
  readonly shortWay: readonly Latex[];
  /** Derselbe Fall auf dem langen Weg (letzte Zeile = dasselbe Ergebnis). */
  readonly longWay: readonly Latex[];
}

export interface DerivationStep {
  readonly latex: Latex;
  /** Begründung in einem Satz – „P2 rückwärts“, „Faktoren zählen“ … */
  readonly because: string;
  /** Gesetz, das in diesem Schritt angewandt wird (Link in der Karte). */
  readonly lawId?: LawId;
}

export interface Derivation {
  /** Der Trick in einem Satz. */
  readonly idea: string;
  /**
   * 'algebraic': lückenlose Kette von der linken zur rechten Seite der Aussage
   *              (Endpunkte werden geprüft, Herleitungsmodus verfügbar).
   * 'argument':  stützende Rechnung, z. B. an einem Zahlenbeispiel
   *              (nur aufeinanderfolgende Schritte werden geprüft).
   */
  readonly kind: 'algebraic' | 'argument';
  readonly steps: readonly DerivationStep[];
}

export interface Mnemonic {
  readonly text: string;
  readonly type: 'reim' | 'satz' | 'bild' | 'muster' | 'probe';
  /** Wo die Eselsbrücke versagt. */
  readonly caveat?: string;
}

export interface Law {
  readonly id: LawId;
  readonly moduleId: ModuleId;
  readonly kind: LawKind;
  /** Kurzzeichen aus dem Konzept, z. B. "P1", "F2". */
  readonly code: string;
  readonly title: string;
  /** Aussage als Gleichung in LaTeX. */
  readonly statement: Latex;
  /**
   * 'identity'    = linke ≡ rechte Seite (Terme) auf `conditions`
   * 'equivalence' = „P \iff Q“: gleiche Lösungsmengen
   * 'implication' = „P \implies Q“: Q hat echt mehr Lösungen (Umkehrung falsch)
   * 'probability' = Gleichung mit Wahrscheinlichkeiten P(…): muss in 30 zufälligen
   *                 endlichen W-Räumen exakt gelten (Stochastik)
   * 'none'        = nicht maschinell prüfbar (Definition, Sprechweise)
   */
  readonly check: 'identity' | 'equivalence' | 'implication' | 'probability' | 'none';
  /** Konkrete, prüfbare Instanz der Aussage, wenn die Anzeige allgemeiner ist (z. B. mit f, g statt Termen). */
  readonly verifyAs?: Latex;
  readonly conditions: DomainSpec;
  readonly conditionsText: string;
  /** Bereich, auf dem die Aussage NICHT uneingeschränkt gelten darf (zeigt, dass die Bedingung nötig ist). */
  readonly counterDomain?: DomainSpec;
  readonly derivedFrom: readonly LawId[];
  readonly derivation?: Derivation;
  readonly howTo: readonly string[];
  readonly mnemonics: readonly Mnemonic[];
  readonly pitfalls: readonly BugPatternId[];
  /** Typische Fehler ohne eigenes Fehlermuster (Freitext). */
  readonly mistakes?: readonly string[];
  /** Verbindungen zu späteren Modulen. */
  readonly outlook?: readonly string[];
  readonly rules: readonly RuleId[];
  readonly skills: readonly SkillId[];
  readonly visual?: LabId;
  /** Abkürzung: welchen langen Weg diese Karte ersetzt (bei kind 'shortcut' Pflicht, sonst optional). */
  readonly replaces?: ShortcutInfo;
  readonly tags: readonly ('formelsammlung' | 'klausur' | 'ingenieur')[];
}
