/**
 * Zurück-Geste und Zurück-Taste des Browsers: Jede geöffnete Ebene (Reiter, Sitzung,
 * Karte, Lab …) bekommt einen Eintrag im Browser-Verlauf. „Zurück“ schließt die oberste
 * Ebene statt die Seite zu verlassen. Eine Ebene kann das Schließen erst bestätigen lassen
 * (laufende Sitzung): Dann bleibt sie offen und fragt nach.
 */
import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';

export interface BackLayer {
  readonly id: number;
  /** Schließt die Ebene (UI-Zustand zurücksetzen). */
  close(): void;
  /** Liefert true, wenn vor dem Schließen gefragt werden muss; die Ebene zeigt dann selbst die Rückfrage. */
  intercept?(): boolean;
}

export interface BackStack {
  push(layer: Omit<BackLayer, 'id'>): number;
  /** Ebene wurde über die Oberfläche geschlossen: Verlaufseintrag still entfernen. */
  dismiss(id: number): void;
  depth(): number;
}

/** Minimale History-Schnittstelle (für Tests ersetzbar). */
export interface HistoryLike {
  pushState(data: unknown, unused: string): void;
  go(delta: number): void;
}

export function createBackStack(history: HistoryLike, listen: (onPop: () => void) => () => void): BackStack & { dispose(): void } {
  const stack: BackLayer[] = [];
  let next = 1;
  let ignore = 0; // eigene history.go()-Aufrufe nicht als Nutzer-Zurück werten
  // history.go() wirkt erst später: Ebenen, die in der Zwischenzeit aufgehen (Blatt schließt, Eintrag öffnet),
  // bekommen ihren Verlaufseintrag erst danach – sonst springt go() über den neuen Eintrag hinweg.
  let deferred = 0;

  const onPop = () => {
    if (ignore > 0) {
      ignore--;
      if (ignore === 0)
        for (; deferred > 0; deferred--) history.pushState({ ingmath: stack.length - deferred + 1 }, '');
      return;
    }
    const top = stack.at(-1);
    if (!top) return; // keine Ebene offen: Browser verlässt die App wie gewohnt
    if (top.intercept?.()) {
      // Ebene bleibt offen: Verlaufseintrag wiederherstellen, Rückfrage zeigt die Ebene selbst
      history.pushState({ ingmath: stack.length }, '');
      return;
    }
    stack.pop();
    top.close();
  };
  const unlisten = listen(onPop);

  return {
    push(layer) {
      const id = next++;
      stack.push({ ...layer, id });
      if (ignore > 0) deferred++;
      else history.pushState({ ingmath: stack.length }, '');
      return id;
    },
    dismiss(id) {
      const i = stack.findIndex((l) => l.id === id);
      if (i < 0) return;
      const removed = stack.length - i;
      stack.splice(i);
      // noch nicht eingetragene Ebenen zuerst abziehen
      const fromDeferred = Math.min(deferred, removed);
      deferred -= fromDeferred;
      if (removed === fromDeferred) return;
      // ein Sprung über alle entfernten Einträge = ein popstate-Ereignis
      ignore++;
      history.go(-(removed - fromDeferred));
    },
    depth: () => stack.length,
    dispose: unlisten,
  };
}

const Ctx = createContext<BackStack | undefined>(undefined);

export function BackStackProvider({ children }: { children: ReactNode }) {
  const ref = useRef<ReturnType<typeof createBackStack>>(undefined);
  if (!ref.current && typeof window !== 'undefined') {
    ref.current = createBackStack(window.history, (fn) => {
      window.addEventListener('popstate', fn);
      return () => window.removeEventListener('popstate', fn);
    });
  }
  useEffect(() => () => ref.current?.dispose(), []);
  return <Ctx.Provider value={ref.current}>{children}</Ctx.Provider>;
}

/**
 * Meldet eine Ebene an, solange `active` wahr ist. `close` wird bei „Zurück“ aufgerufen;
 * wird die Ebene über die Oberfläche geschlossen, verschwindet ihr Verlaufseintrag still.
 */
export function useBackLayer(active: boolean, close: () => void, intercept?: () => boolean): void {
  const stack = useContext(Ctx);
  const cb = useRef({ close, intercept });
  cb.current = { close, intercept };
  useEffect(() => {
    if (!active || !stack) return;
    let closedByBack = false;
    const id = stack.push({
      close: () => {
        closedByBack = true;
        cb.current.close();
      },
      intercept: () => cb.current.intercept?.() ?? false,
    });
    return () => {
      if (!closedByBack) stack.dismiss(id);
    };
  }, [active, stack]);
}
