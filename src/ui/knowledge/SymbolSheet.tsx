/**
 * Blatt mit den Symbolen einer Formel (langer Druck auf eine Formel) oder einer Taste
 * (Info-Modus der Tastatur). Liegt über allem; die Sitzung läuft darunter weiter.
 */
import { useRef, type PointerEvent, type ReactNode } from 'react';
import { explainLatex } from '../../app/services/lexicon';
import { useBackLayer } from '../nav/backstack';
import { MathStatic, RichText } from '../math/MathStatic';
import { Button } from '../primitives';
import { useKnowledgeNav } from './nav';

export interface SheetRequest {
  readonly latex: string;
  /** Bei Tasten: Name der Taste (für Ziffern und Variablen ohne Eintrag). */
  readonly keyLabel?: string;
}

export function SymbolSheet({ req, onClose }: { req: SheetRequest; onClose: () => void }) {
  const nav = useKnowledgeNav();
  useBackLayer(true, onClose);
  const entries = explainLatex(req.latex);
  return (
    <div className="fixed inset-0 z-50 mx-auto flex max-w-xl flex-col justify-end bg-black/40" onClick={onClose} role="dialog" aria-label="Symbole erklärt">
      <div className="max-h-[75%] overflow-y-auto rounded-t-3xl border-t border-line bg-bg px-4 pb-6 pt-3 safe-bottom" onClick={(e) => e.stopPropagation()} data-testid="symbol-sheet">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" aria-hidden />
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted">{req.keyLabel ? `Taste: ${req.keyLabel}` : 'Symbole in dieser Formel'}</div>
            <div className="mt-1 overflow-x-auto">
              <MathStatic latex={req.latex} fit className="!text-lg" />
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Schließen" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl text-muted">
            ✕
          </button>
        </div>
        {entries.length === 0 && (
          <p className="mt-4 text-sm text-muted">
            {req.keyLabel ? 'Diese Taste setzt eine Ziffer, Variable oder Klammer ein – dafür gibt es keinen eigenen Lexikon-Eintrag.' : 'In dieser Formel stehen nur Zahlen, Variablen und Klammern.'}
          </p>
        )}
        <div className="mt-3 flex flex-col gap-2">
          {entries.map((e) => (
            <div key={e.id} className="rounded-2xl border border-line bg-surface p-3" data-entry={e.id}>
              <div className="flex items-center gap-3">
                <span className="flex h-10 min-w-14 items-center justify-center rounded-lg bg-surface2 px-2">
                  <MathStatic latex={e.display ?? ''} />
                </span>
                <div className="min-w-0">
                  <div className="text-[15px] font-medium">{e.name}</div>
                  {e.speak && <div className="text-xs italic text-muted">„{e.speak}“</div>}
                </div>
              </div>
              <p className="mt-2 text-sm">
                <RichText text={e.meaning} />
              </p>
              <Button
                tone="quiet"
                className="mt-1 !min-h-10 !px-0 text-sm"
                onClick={() => {
                  onClose();
                  nav.openEntry(e.id);
                }}
              >
                Im Lexikon öffnen ›
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Langer Druck auf eine Formel (`.math-static[data-latex]`) innerhalb dieses Bereichs
 * öffnet das Symbolblatt. Normale Taps bleiben unverändert.
 */
export function FormulaPressArea({ children, className = '' }: { children: ReactNode; className?: string }) {
  const nav = useKnowledgeNav();
  const t = useRef<{ timer: number; x: number; y: number; fired: boolean } | undefined>(undefined);
  const cancel = () => {
    if (t.current) clearTimeout(t.current.timer);
  };
  const down = (e: PointerEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('.math-static[data-latex]');
    cancel();
    // Auf der Tastatur gibt langes Drücken die zweite Belegung, erklärt wird dort mit „?“
    if (!el || el.closest('[data-keypad]')) return;
    const latex = el.dataset.latex ?? '';
    const state = { x: e.clientX, y: e.clientY, fired: false, timer: 0 };
    state.timer = window.setTimeout(() => {
      state.fired = true;
      nav.explainFormula(latex);
    }, 550);
    t.current = state;
  };
  const move = (e: PointerEvent) => {
    const s = t.current;
    if (s && Math.hypot(e.clientX - s.x, e.clientY - s.y) > 10) cancel();
  };
  return (
    <div
      className={className}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={cancel}
      onPointerCancel={cancel}
      onPointerLeave={cancel}
      onContextMenu={(e) => {
        if ((e.target as HTMLElement).closest('.math-static[data-latex]')) e.preventDefault();
      }}
      onClickCapture={(e) => {
        // der Klick nach einem langen Druck soll nichts auswählen
        if (t.current?.fired) {
          e.stopPropagation();
          e.preventDefault();
          t.current.fired = false;
        }
      }}
    >
      {children}
    </div>
  );
}
