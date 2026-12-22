/** Liste der Themenkarten (Wissen, Lexikon). */
import type { TopicSheet } from '@core/knowledge/sheet';
import { useApp } from '../../app/context';
import { isSheetSeen, type SheetGroup } from '../../app/services/sheets';
import { registry } from '../../app/registry';
import { useKnowledgeNav } from '../knowledge/nav';
import { Chip } from '../primitives';

export function SheetCard({ sheet }: { sheet: TopicSheet }) {
  const nav = useKnowledgeNav();
  const { settings } = useApp();
  const skills = sheet.skills.map((id) => registry.skill(id)?.title.replace(/^[A-Z]{1,2}\d+ /, '')).filter(Boolean);
  return (
    <button type="button" onClick={() => nav.openSheet(sheet.id)} data-testid={`sheet-card-${sheet.id}`} className="block w-full rounded-2xl border border-accent/30 bg-surface p-3 text-left active:bg-surface2">
      <div className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-2">
          <span className="text-xl" aria-hidden>
            {sheet.icon}
          </span>
          <span className="text-[15px] font-semibold leading-snug">{sheet.title}</span>
        </span>
        {!isSheetSeen(settings, sheet.id) && (
          <span className="shrink-0">
            <Chip tone="warn">neu</Chip>
          </span>
        )}
      </div>
      <div className="mt-1 text-xs text-muted">
        ca. {sheet.minutes} Min. · {sheet.sections.length} Abschnitte · {skills.join(', ')}
      </div>
    </button>
  );
}

/** Karten nach Bereich zum Aufklappen; `open` zeigt alle Bereiche offen (Kategorie, Suche). */
export function SheetGroups({ groups, open }: { groups: readonly SheetGroup[]; open: boolean }) {
  const { settings } = useApp();
  return (
    <div className="space-y-2">
      {groups.map((g) => {
        const fresh = g.sheets.filter((s) => !isSheetSeen(settings, s.id)).length;
        return (
          <details key={`${g.id}-${open}`} open={open} data-testid={`sheet-group-${g.id}`} className="rounded-2xl border border-line bg-surface p-3">
            <summary className="cursor-pointer text-[15px] font-medium">
              {g.title}{' '}
              <span className="text-xs font-normal text-muted">
                · {g.sheets.length} {g.sheets.length === 1 ? 'Karte' : 'Karten'}
                {fresh > 0 && `, ${fresh} neu`}
              </span>
            </summary>
            <div className="mt-2 space-y-2">
              {g.sheets.map((s) => (
                <SheetCard key={s.id} sheet={s} />
              ))}
            </div>
          </details>
        );
      })}
    </div>
  );
}

export const sheetMatches = (s: TopicSheet, needle: string): boolean =>
  !needle || [s.title, s.lead, ...s.sections.map((x) => x.title)].join(' ').toLowerCase().includes(needle);
