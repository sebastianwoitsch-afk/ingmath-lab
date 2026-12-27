/** Kopfzeile einer Sitzung: Titel, Fortschritt, Menü. */
import type { ReactNode } from 'react';
import { ThreeDotMenu, type MenuItem } from '../nav/ThreeDotMenu';

/** Bis zu so vielen Aufgaben passen Punkte neben den Titel, darüber steht eine Zahl. */
const MAX_DOTS = 8;

export function SessionHeader({ title, sub, index, count, menu, action, onExit }: { title: string; sub: string | undefined; index: number; count: number; menu: readonly MenuItem[]; action?: ReactNode; onExit: () => void }) {
  return (
    <header className="flex shrink-0 items-center gap-2 border-b border-line px-3 py-2">
      <button type="button" onClick={onExit} aria-label="Sitzung beenden" className="flex h-11 w-11 items-center justify-center rounded-xl text-xl text-muted">
        ✕
      </button>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold">{title}</div>
        {sub !== undefined && <div className="truncate text-xs text-muted">{sub}</div>}
      </div>
      {count <= MAX_DOTS ? (
        <div className="flex gap-1">
          {Array.from({ length: count }, (_, i) => (
            <span key={i} className={`h-2 w-2 rounded-full ${i < index ? 'bg-ok' : i === index ? 'bg-accent' : 'bg-line'}`} />
          ))}
        </div>
      ) : (
        <span className="shrink-0 text-xs font-medium tabular-nums text-muted" data-testid="session-count">
          {Math.min(index + 1, count)}/{count}
        </span>
      )}
      {action}
      <ThreeDotMenu items={[...menu]} title="Zu dieser Aufgabe" />
    </header>
  );
}
