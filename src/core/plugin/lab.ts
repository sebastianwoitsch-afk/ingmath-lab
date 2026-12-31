/**
 * Logik-Seite eines Visualisierungs-Labs (rein, testbar).
 * Die React/SVG-Darstellung liegt getrennt in ui/ (siehe ui/plugin-ui.ts).
 *
 * Bidirektional:
 *   Slider → params → toTerm()   → Formel aktualisiert
 *   Formel → fromTerm() → params → Slider + Geometrie aktualisiert
 */
import type { LabId, ModuleId, SkillId } from '../ids';
import type { ExprNode } from '../math/types';
import type { PlotSpec } from '../cas/plot';

export interface LabParamSpec<K extends string = string> {
  readonly key: K;
  readonly label: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly initial: number;
}

/** Semantische Farbrollen → konsistente Farbcodierung zwischen Formel und Grafik. */
export type TermRole = 'base' | 'exponent' | 'factor-a' | 'factor-b' | 'cross-term' | 'result' | 'muted';

export type LabShape =
  | {
      readonly type: 'rect';
      readonly x: number;
      readonly y: number;
      readonly w: number;
      readonly h: number;
      readonly role: TermRole;
      readonly label?: string;
    }
  | { readonly type: 'grid'; readonly x: number; readonly y: number; readonly cols: number; readonly rows: number; readonly cell: number; readonly role: TermRole }
  | { readonly type: 'segment'; readonly x1: number; readonly y1: number; readonly x2: number; readonly y2: number; readonly role: TermRole }
  | { readonly type: 'label'; readonly x: number; readonly y: number; readonly text: string; readonly role: TermRole };

export interface LabScene {
  /** Logisches Koordinatensystem; die View skaliert per viewBox. */
  readonly width: number;
  readonly height: number;
  readonly shapes: readonly LabShape[];
  /** Funktions-Labs: Koordinatensystem mit Kurven statt (oder zusätzlich zu) Formen – gezeichnet vom Funktionsplotter. */
  readonly plot?: PlotSpec;
}

export interface LabModel<K extends string = string> {
  readonly id: LabId;
  readonly moduleId: ModuleId;
  readonly title: string;
  readonly skills: readonly SkillId[];
  readonly params: readonly LabParamSpec<K>[];
  toTerm(p: Readonly<Record<K, number>>): ExprNode;
  /** Endliche Dezimalbrüche in der Formel als Dezimalzahl zeigen (k = 0,3 statt 3/10). */
  readonly decimals?: true;
  /** Aus der Formel allein lassen sich die Regler nicht zurückgewinnen: kein Feld zum Eintippen. */
  readonly fixedFormula?: true;
  /** null, wenn die Formel nicht zur Lab-Struktur passt (UI zeigt dann Hinweis). */
  fromTerm(ast: ExprNode): Readonly<Record<K, number>> | null;
  /** Zum Anhören: Grundfrequenz und Stärken der 1., 2., 3. … Sinuswelle. */
  sound?(p: Readonly<Record<K, number>>): { readonly hertz: number; readonly waves: readonly number[] };
  scene(p: Readonly<Record<K, number>>): LabScene;
}
