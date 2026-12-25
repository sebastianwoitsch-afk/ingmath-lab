/**
 * Deklaratives Keypad-Layout (reine Daten, kein React).
 * Festes Raster → keine Layout-Sprünge beim Seiten- oder Modulwechsel.
 */
export const KEYPAD_COLUMNS = 6;
export const KEYPAD_ROWS = 4;

export type MathfieldCommand =
  | 'moveToNextPlaceholder'
  | 'moveToPreviousPlaceholder'
  | 'moveToNextChar'
  | 'moveToPreviousChar'
  | 'moveUp' // z. B. Nenner → Zähler
  | 'moveDown'
  | 'deleteBackward'
  | 'moveToMathfieldEnd';

export type AppAction =
  | 'clone-previous-line'
  | 'submit-line'
  | 'undo-line'
  | 'request-hint'
  | 'test-with-numbers'
  | 'next-page';

export type KeyAction =
  /** MathLive-Insert; `#0` = Auswahl, `#?` = Platzhalter. */
  | { readonly type: 'insert'; readonly latex: string }
  | { readonly type: 'command'; readonly command: MathfieldCommand }
  | { readonly type: 'app'; readonly action: AppAction };

export type KeyVariant = 'digit' | 'operator' | 'structure' | 'variable' | 'nav' | 'accent';

export interface KeySpec {
  readonly id: string;
  readonly label: string;
  readonly labelIsLatex: boolean;
  readonly ariaLabel: string;
  readonly action: KeyAction;
  readonly variant: KeyVariant;
  /** Zweite Belegung beim langen Drücken (z. B. √ → n-te Wurzel); `label` steht klein in der Ecke der Taste. */
  readonly longPress?: { readonly action: KeyAction; readonly label: string };
  /** Spaltenbreite im Raster (Standard 1). */
  readonly span?: 1 | 2;
}

/**
 * Ein Platz im Raster: feste Taste, dynamischer Variablen-Slot
 * (wird mit den Variablen der aktuellen Aufgabe gefüllt) oder leer.
 */
export type KeySlot =
  | KeySpec
  | { readonly slot: 'exercise-variable'; readonly index: number }
  | { readonly slot: 'empty' };

export interface KeypadPage {
  readonly id: string;
  readonly label: string; // Tab-Beschriftung, z. B. "123", "x^n", "√"
  /** Genau KEYPAD_ROWS Zeilen à KEYPAD_COLUMNS Spalten (span mitgezählt). */
  readonly rows: readonly (readonly KeySlot[])[];
}

export interface KeypadSpec {
  readonly pages: readonly KeypadPage[];
  readonly defaultPageId: string;
}

export const isKeySpec = (s: KeySlot): s is KeySpec => 'id' in s;

/** Prüft die Rastergeometrie – von Registry-Validierung und Tests genutzt. */
export function validateKeypad(spec: KeypadSpec): string[] {
  const issues: string[] = [];
  if (!spec.pages.some((p) => p.id === spec.defaultPageId)) {
    issues.push(`defaultPageId "${spec.defaultPageId}" existiert nicht`);
  }
  for (const page of spec.pages) {
    if (page.rows.length !== KEYPAD_ROWS) {
      issues.push(`Seite "${page.id}": ${page.rows.length} statt ${KEYPAD_ROWS} Zeilen`);
    }
    page.rows.forEach((row, i) => {
      const width = row.reduce((w, s) => w + (isKeySpec(s) ? (s.span ?? 1) : 1), 0);
      if (width !== KEYPAD_COLUMNS) {
        issues.push(`Seite "${page.id}", Zeile ${i}: Breite ${width} statt ${KEYPAD_COLUMNS}`);
      }
    });
  }
  return issues;
}
