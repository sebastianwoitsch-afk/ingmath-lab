/** Blatt von unten; Zurück-Geste, ✕ oder ein Tipp daneben schließt es. */
import type { ReactNode } from 'react';
import { useBackLayer } from '../nav/backstack';

export function Sheet({ title, sub, onClose, children }: { title: string; sub?: ReactNode; onClose: () => void; children: ReactNode }) {
  useBackLayer(true, onClose);
  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/50" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className="anim-pop safe-bottom flex max-h-[88%] w-full max-w-xl flex-col rounded-t-3xl border-t border-line bg-surface" onClick={(e) => e.stopPropagation()}>
        <div className="flex shrink-0 items-start gap-2 px-4 pt-3">
          <div className="min-w-0 flex-1 pt-1.5">
            <div className="text-lg font-semibold leading-tight">{title}</div>
            {sub && <div className="mt-0.5 text-xs text-muted">{sub}</div>}
          </div>
          <button type="button" onClick={onClose} aria-label="Schließen" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl text-muted">
            ✕
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 pt-2">{children}</div>
      </div>
    </div>
  );
}
