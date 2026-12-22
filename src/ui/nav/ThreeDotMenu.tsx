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

/** Aufklappbare Gruppe, z. B. ein Bereich mit seinen Themenkarten. */
export interface MenuGroup {
  readonly label: string;
  readonly hint?: string;
  readonly items: readonly MenuItem[];
  readonly testId?: string;
}

export type MenuEntry = MenuItem | MenuGroup;
const isGroup = (e: MenuEntry): e is MenuGroup => 'items' in e;

function MenuRow({ item, onClose, indent = false }: { item: MenuItem; onClose: () => void; indent?: boolean }) {
  return (
    <button
      type="button"
      role="menuitem"
      data-testid={item.testId}
      className={`flex min-h-12 w-full items-center gap-3 py-2 pr-3 text-left active:bg-surface2 ${indent ? 'pl-5' : 'pl-3'}`}
      onClick={() => {
        onClose();
        item.onSelect();
      }}
    >
      {item.icon && <span className="w-6 shrink-0 text-center text-lg">{item.icon}</span>}
      <span className="min-w-0">
        <span className="block text-[15px]">{item.label}</span>
        {item.hint && <span className="block text-xs text-muted">{item.hint}</span>}
      </span>
    </button>
  );
}

function MenuPanel({ title, items, onClose }: { title?: string | undefined; items: readonly MenuEntry[]; onClose: () => void }) {
  useBackLayer(true, onClose);
  const [open, setOpen] = useState<number>();
  return (
    <>
      <button type="button" aria-label="Menü schließen" className="fixed inset-0 z-40 cursor-default" onClick={onClose} />
      <div role="menu" className="absolute right-0 top-full z-50 mt-1 w-72 max-w-[calc(100vw-1.5rem)] max-h-[70vh] overflow-y-auto rounded-2xl border border-line bg-surface shadow-xl">
        {title && <div className="border-b border-line px-3 py-2 text-xs text-muted">{title}</div>}
        {items.map((it, i) =>
          isGroup(it) ? (
            <div key={i} className="border-b border-line">
              <button type="button" aria-expanded={open === i} data-testid={it.testId} onClick={() => setOpen(open === i ? undefined : i)} className="flex min-h-12 w-full items-center justify-between gap-3 px-3 py-2 text-left active:bg-surface2">
                <span className="min-w-0 text-[15px] font-medium">{it.label}</span>
                <span className="shrink-0 text-xs text-muted">
                  {it.hint} <span aria-hidden>{open === i ? '▾' : '▸'}</span>
                </span>
              </button>
              {open === i && it.items.map((sub, k) => <MenuRow key={k} item={sub} onClose={onClose} indent />)}
            </div>
          ) : (
            <MenuRow key={i} item={it} onClose={onClose} />
          ),
        )}
      </div>
    </>
  );
}

export function ThreeDotMenu({ items, title, label = 'Weitere Optionen', children }: { items: readonly MenuEntry[]; title?: string; label?: string; children?: ReactNode }) {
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
