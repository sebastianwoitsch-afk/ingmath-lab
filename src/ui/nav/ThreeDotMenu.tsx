/** ⋮-Menü: kleine Liste von Aktionen, schließt bei Auswahl, Tipp daneben oder Zurück-Geste. */
import { useState, type ReactNode } from 'react';
import { useBackLayer } from './backstack';

export interface MenuItem {
  readonly icon?: string;
  readonly label: string;
  readonly hint?: string;
  readonly onSelect: () => void;
  readonly testId?: string;
}

function MenuPanel({ title, items, onClose }: { title?: string | undefined; items: readonly MenuItem[]; onClose: () => void }) {
  useBackLayer(true, onClose);
  return (
    <>
      <button type="button" aria-label="Menü schließen" className="fixed inset-0 z-40 cursor-default" onClick={onClose} />
      <div role="menu" className="absolute right-0 top-full z-50 mt-1 w-72 max-w-[calc(100vw-1.5rem)] max-h-[70vh] overflow-y-auto rounded-2xl border border-line bg-surface shadow-xl">
        {title && <div className="border-b border-line px-3 py-2 text-xs text-muted">{title}</div>}
        {items.map((it, i) => (
          <button
            key={i}
            type="button"
            role="menuitem"
            data-testid={it.testId}
            className="flex min-h-12 w-full items-center gap-3 px-3 py-2 text-left active:bg-surface2"
            onClick={() => {
              onClose();
              it.onSelect();
            }}
          >
            {it.icon && <span className="w-6 shrink-0 text-center text-lg">{it.icon}</span>}
            <span className="min-w-0">
              <span className="block text-[15px]">{it.label}</span>
              {it.hint && <span className="block text-xs text-muted">{it.hint}</span>}
            </span>
          </button>
        ))}
      </div>
    </>
  );
}

export function ThreeDotMenu({ items, title, label = 'Weitere Optionen', children }: { items: readonly MenuItem[]; title?: string; label?: string; children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  if (items.length === 0) return null;
  return (
    <div className="relative">
      <button type="button" aria-label={label} aria-haspopup="menu" aria-expanded={open} data-testid="three-dot" onClick={() => setOpen((o) => !o)} className="flex h-11 w-11 items-center justify-center rounded-xl text-xl text-muted active:bg-surface2">
        {children ?? '⋮'}
      </button>
      {open && <MenuPanel title={title} items={items} onClose={() => setOpen(false)} />}
    </div>
  );
}
