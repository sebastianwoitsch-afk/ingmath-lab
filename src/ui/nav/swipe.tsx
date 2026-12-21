/**
 * Wischgesten innerhalb der App: nach links = „Weiter“, nach rechts = „Zurück“.
 * Ausgelöst wird der sichtbare Knopf mit data-swipe="next" bzw. data-swipe="prev" –
 * so wischt man nie an etwas vorbei, das gerade nicht anklickbar ist.
 * Starts am Bildschirmrand gehören der System-Geste; im Eingabefeld und im Keypad wird nicht gewischt.
 */
import { useRef, type PointerEvent, type ReactNode } from 'react';

const MIN_DX = 70;
const MAX_DY = 45;
const EDGE = 28;

export type SwipeDirection = 'next' | 'prev';

/** Reine Entscheidung (testbar): Welche Richtung ergibt diese Bewegung? */
export function swipeDirection(start: { x: number; y: number }, end: { x: number; y: number }, viewportWidth: number): SwipeDirection | undefined {
  if (start.x < EDGE || start.x > viewportWidth - EDGE) return undefined;
  const dx = end.x - start.x;
  const dy = Math.abs(end.y - start.y);
  if (Math.abs(dx) < MIN_DX || dy > MAX_DY || dy > Math.abs(dx) / 2) return undefined;
  return dx < 0 ? 'next' : 'prev';
}

export function SwipeArea({ children, className = '' }: { children: ReactNode; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | undefined>(undefined);

  const down = (e: PointerEvent) => {
    const t = e.target as HTMLElement;
    start.current = t.closest('math-field, [data-keypad], input, textarea') ? undefined : { x: e.clientX, y: e.clientY };
  };
  const up = (e: PointerEvent) => {
    const s = start.current;
    start.current = undefined;
    if (!s) return;
    const dir = swipeDirection(s, { x: e.clientX, y: e.clientY }, window.innerWidth);
    if (!dir) return;
    const target = [...(host.current?.querySelectorAll<HTMLButtonElement>(`[data-swipe="${dir}"]`) ?? [])].find((b) => !b.disabled && b.offsetParent !== null);
    target?.click();
  };

  return (
    <div ref={host} className={className} onPointerDown={down} onPointerUp={up} onPointerCancel={() => (start.current = undefined)}>
      {children}
    </div>
  );
}
