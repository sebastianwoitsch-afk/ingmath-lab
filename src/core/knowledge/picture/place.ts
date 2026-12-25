/** Setzt die Bilder in die Themenkarten ein. Ein Bild ohne passenden Platz bleibt weg; `misplaced` meldet es im Test. */
import type { SheetBlock, TopicSheet } from '../sheet';
import type { PlacedPicture } from './types';

export type PictureMap = Readonly<Record<string, readonly PlacedPicture[]>>;

/** Alle Texte eines Bausteins, zum Suchen. */
export function textOf(v: unknown): string {
  if (typeof v === 'string') return v;
  if (Array.isArray(v)) return v.map(textOf).join('\n');
  return v && typeof v === 'object' ? Object.values(v).map(textOf).join('\n') : '';
}

/** Stelle hinter dem ersten Baustein mit dem Suchtext, sonst undefined. */
function slot(sheet: TopicSheet, p: PlacedPicture): readonly [section: number, block: number] | undefined {
  const s = sheet.sections.findIndex((x) => x.id === p.section);
  const b = s < 0 ? -1 : sheet.sections[s]!.blocks.findIndex((x) => x.kind !== 'picture' && textOf(x).includes(p.after));
  return b < 0 ? undefined : [s, b];
}

export function withPictures(sheets: readonly TopicSheet[], map: PictureMap): TopicSheet[] {
  return sheets.map((sheet) => {
    const placed = (map[sheet.id] ?? []).flatMap((p) => { const at = slot(sheet, p); return at ? [{ p, at }] : []; });
    if (!placed.length) return sheet;
    return {
      ...sheet,
      sections: sheet.sections.map((sec, s) => ({
        ...sec,
        blocks: sec.blocks.flatMap((b, i): SheetBlock[] => [b, ...placed.filter(({ at }) => at[0] === s && at[1] === i).map(({ p: { title, caption, drawing } }): SheetBlock => ({ kind: 'picture', picture: { title, caption, drawing } }))]),
      })),
    };
  });
}

/** Bilder ohne Platz, mit der Karte und dem gesuchten Text. */
export const misplaced = (sheets: readonly TopicSheet[], map: PictureMap): string[] =>
  Object.entries(map).flatMap(([id, pics]) => {
    const sheet = sheets.find((s) => s.id === id);
    return pics.filter((p) => !sheet || !slot(sheet, p)).map((p) => `${id} / ${p.section} / ${p.after}`);
  });
