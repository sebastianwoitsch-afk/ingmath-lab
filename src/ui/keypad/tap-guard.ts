/**
 * Tasten der Rechentastatur wirken schon beim Aufsetzen des Fingers. Verschiebt sich dadurch der Bildschirm (Aufgabe
 * gelöst, Tastatur weg, neue Frage da), träfe das Loslassen die Schaltfläche, die jetzt unter dem Finger liegt.
 * Der Schutz verwirft deshalb jeden Klick außerhalb der Tastatur, der noch zu dieser Berührung gehört – auch den eines
 * schnellen Doppeltipps.
 */
const AFTER_RELEASE_MS = 350;

let release: (() => void) | undefined;

export function guardTap(e: { readonly isTrusted: boolean; readonly pointerId: number }): void {
  // Von Skripten ausgelöste Ereignisse haben kein Loslassen
  if (!e.isTrusted) return;
  release?.();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const swallow = (c: MouseEvent) => {
    if (c.target instanceof Element && c.target.closest('[data-keypad]')) return;
    c.preventDefault();
    c.stopImmediatePropagation();
  };
  const up = (u: PointerEvent) => {
    if (u.pointerId !== e.pointerId) return;
    clearTimeout(timer);
    timer = setTimeout(() => release?.(), AFTER_RELEASE_MS);
  };
  release = () => {
    clearTimeout(timer);
    document.removeEventListener('click', swallow, true);
    document.removeEventListener('pointerup', up, true);
    document.removeEventListener('pointercancel', up, true);
    release = undefined;
  };
  document.addEventListener('click', swallow, true);
  document.addEventListener('pointerup', up, true);
  document.addEventListener('pointercancel', up, true);
}
