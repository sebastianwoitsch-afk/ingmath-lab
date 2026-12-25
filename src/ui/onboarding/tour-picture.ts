/** Zeichnung für die Einführung, aus der Themenkarte geholt. */
import type { Picture } from '@core/knowledge/picture/types';
import { sheetById } from '../../app/services/sheets';

export function tourPicture(sheet: string, title: string): Picture | undefined {
  for (const s of sheetById(sheet)?.sections ?? []) for (const b of s.blocks) if (b.kind === 'picture' && b.picture.title === title) return b.picture;
  return undefined;
}
