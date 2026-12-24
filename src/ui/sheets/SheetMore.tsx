/** Verweise einer Themenkarte: Grundlagen oben, weiterführende Karten und freie Seiten im Netz unten. */
import type { TopicSheet } from '@core/knowledge/sheet';
import { useMemo } from 'react';
import { sheetLinks } from '../../app/services/sheets';
import { SHEET_WEB, siteOf } from '../../app/services/sheet-web';
import { useKnowledgeNav } from '../knowledge/nav';

function Chips({ sheets, testId }: { sheets: readonly TopicSheet[]; testId: string }) {
  const nav = useKnowledgeNav();
  return (
    <span className="mt-1.5 flex flex-wrap gap-1.5" data-testid={testId}>
      {sheets.map((s) => (
        <button key={s.id} type="button" onClick={() => nav.openSheet(s.id)} data-testid={`to-${s.id}`} className="min-h-10 rounded-xl border border-accent/40 bg-accent/5 px-3 text-left text-sm active:bg-accent/15">
          <span aria-hidden>{s.icon}</span> {s.title}
        </button>
      ))}
    </span>
  );
}

export function BaseCards({ sheet }: { sheet: TopicSheet }) {
  const { base } = useMemo(() => sheetLinks(sheet), [sheet]);
  if (!base.length) return null;
  return (
    <div className="mt-3 text-sm text-muted">
      Baut auf diesen Karten auf:
      <Chips sheets={base} testId="cards-base" />
    </div>
  );
}

export function MoreCards({ sheet }: { sheet: TopicSheet }) {
  const { next } = useMemo(() => sheetLinks(sheet), [sheet]);
  const web = SHEET_WEB[sheet.id] ?? [];
  return (
    <section className="mt-4 space-y-4 rounded-2xl border border-line bg-surface p-3 text-sm" aria-label="Weiterlesen">
      {next.length > 0 && (
        <div>
          <h3 className="text-base font-semibold">Damit geht es weiter</h3>
          <Chips sheets={next} testId="cards-next" />
        </div>
      )}
      {web.length > 0 && (
        <div data-testid="cards-web">
          <h3 className="text-base font-semibold">Anders erklärt im Netz</h3>
          <p className="text-xs text-muted">Freie Seiten ohne Anmeldung. Sie öffnen sich im Browser und brauchen Internet.</p>
          <ul className="mt-1.5 space-y-1.5">
            {web.map((l) => (
              <li key={l.url}>
                <a href={l.url} target="_blank" rel="noopener noreferrer" className="flex min-h-10 items-center justify-between gap-3 rounded-xl border border-line px-3 text-accent active:bg-surface2">
                  <span>{l.title}</span>
                  <span className="shrink-0 text-xs text-muted">{siteOf(l.url)} ↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
