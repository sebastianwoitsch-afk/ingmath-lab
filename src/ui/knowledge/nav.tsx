/** Navigation zu Wissenskarten, Herleitungen und Labs – von überall aus (auch mitten in einer Sitzung). */
import { createContext, useContext } from 'react';
import type { NotesPad } from '../notes/NotesScreen';
import type { PlannedItem } from '@core/learning/types';
import type { LabId, LawId, ModuleId, SkillId } from '@core/ids';

export interface KnowledgeNav {
  openLaw(id: LawId): void;
  openDerivation(id: LawId): void;
  openLab(id: LabId): void;
  practiceSkill(id: SkillId): void;
  /** Lexikon: Eintrag, Skill-Seite, Bereichsseite. */
  openEntry(id: string): void;
  openSkillPage(id: SkillId): void;
  openArea(id: ModuleId): void;
  /** Lernfeld-Seite eines Bereichs. */
  openField(id: ModuleId): void;
  /** Freies Üben mit fertig ausgesuchten Aufgaben. */
  startItems(items: readonly PlannedItem[]): void;
  /** Themenkarte (optional direkt ein Abschnitt). */
  openSheet(id: string, section?: string): void;
  /** Symbolblatt für eine Formel oder eine Taste. */
  explainFormula(latex: string, keyLabel?: string): void;
  /** Taschenrechner (Nachbau des fx-87DE X). */
  openCalculator(): void;
  /** Freies Schmierblatt zu einer Aufgabe oder einem Rechenschema. */
  openNotes(pad: NotesPad): void;
  /** Liegt gerade eine Ebene (Karte, Lexikon, Symbolblatt …) über der Sitzung? Blitz hält dann die Zeit an. */
  readonly covered: boolean;
}

const noop = () => undefined;
const Ctx = createContext<KnowledgeNav>({
  openLaw: noop,
  openDerivation: noop,
  openLab: noop,
  practiceSkill: noop,
  openEntry: noop,
  openSkillPage: noop,
  openArea: noop,
  openField: noop,
  startItems: noop,
  openSheet: noop,
  explainFormula: noop,
  openCalculator: noop,
  openNotes: noop,
  covered: false,
});

export const KnowledgeNavProvider = Ctx.Provider;
export const useKnowledgeNav = (): KnowledgeNav => useContext(Ctx);
