/**
 * „Es geht kürzer“: Nach dem Lösen den eigenen Weg mit dem kürzesten Referenzweg vergleichen.
 * Die Karte erscheint nur, wenn der Generator eine Abkürzung kennt, sie für diese Aufgabe
 * zum Ziel führt und der eigene Weg länger war: mit erkanntem Muster des langen Wegs (z. B. pq-Formel)
 * genügt eine Zeile mehr, ohne Muster müssen es zwei sein.
 */
import { solvePath } from '@core/cas/rules/strategy';
import { checkTargetForms } from '@core/cas/target-forms';
import type { TargetFormChecker, TargetFormId, TargetFormSpec } from '@core/cas/types';
import { toTerm } from '@core/learning/generator/build';
import type { ExerciseGenerator } from '@core/learning/types';
import type { LawId } from '@core/ids';
import type { ExprNode, MathTerm } from '@core/math/types';

export interface ShortcutOffer {
  readonly label: string;
  readonly lawId: LawId;
  /** Kurzer Weg ab der Startzeile (ohne sie). */
  readonly lines: readonly MathTerm[];
  readonly userCount: number;
  readonly refCount: number;
}

/** Wie viele Zeilen mehr als der kurze Weg, bevor die Karte erscheint. */
export const SHORTCUT_MARGIN = 2;

export function shortcutOffer(
  generator: ExerciseGenerator,
  start: ExprNode,
  targetForms: readonly TargetFormSpec[],
  userLines: readonly string[],
  lookup: (id: TargetFormId) => TargetFormChecker | undefined,
): ShortcutOffer | undefined {
  const sc = generator.shortcut;
  if (!sc || (sc.applies && !sc.applies(start))) return undefined;
  const raw = solvePath(start, sc.rules);
  if (raw.length === 0 || !checkTargetForms(raw.at(-1)!.ast, targetForms, lookup).satisfied) return undefined;
  // gleiche Regel mehrmals hintereinander (z. B. beide Faktoren auflösen) = eine Zeile auf Papier
  const path = raw.filter((p, i) => raw[i + 1]?.application.ruleId !== p.application.ruleId);
  // Mit erkanntem langem Weg reicht „länger“; ohne Muster müssen es zwei Zeilen mehr sein
  if (sc.longWay ? !sc.longWay(userLines) || userLines.length <= path.length : userLines.length < path.length + SHORTCUT_MARGIN) return undefined;
  return { label: sc.label, lawId: sc.lawId, lines: path.map((p) => toTerm(p.ast)), userCount: userLines.length, refCount: path.length };
}
