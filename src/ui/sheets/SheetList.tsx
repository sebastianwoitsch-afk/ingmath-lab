/** Liste der Themenkarten (Wissen, Lexikon). */
import type { TopicSheet } from '@core/knowledge/sheet';
import { useApp } from '../../app/context';
import { isSheetSeen } from '../../app/services/sheets';
import { registry } from '../../app/registry';
import { useKnowledgeNav } from '../knowledge/nav';
import { Chip } from '../primitives';

export function SheetCard({ sheet }: { sheet: TopicSheet }) {
  const nav = useKnowledgeNav();
  const { settings } = useApp();
  const skills = sheet.skills.map((id) => registry.skill(id)?.title).filter(Boolean);
  return (
    <button type="button" onClick={() => nav.openSheet(sheet.id)} data-testid={`sheet-card-${sheet.id}`} className="block w-full rounded-2xl border border-accent/30 bg-surface p-3 text-left active:bg-surface2">
      <div className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-2">
          <span className="text-xl" aria-hidden>
            {sheet.icon}
          </span>
          <span className="truncate text-[15px] font-semibold">{sheet.title}</span>
        </span>
        <span className="flex shrink-0 gap-1">
          {!isSheetSeen(settings, sheet.id) && <Chip tone="warn">neu</Chip>}
          <Chip>Themenkarte</Chip>
        </span>
      </div>
      <div className="mt-1 text-xs text-muted">
        ca. {sheet.minutes} Min. · {sheet.sections.length} Abschnitte · {skills.join(', ')}
      </div>
    </button>
  );
}

export const sheetMatches = (s: TopicSheet, needle: string): boolean =>
  !needle || [s.title, s.lead, ...s.sections.map((x) => x.title)].join(' ').toLowerCase().includes(needle);
