/**
 * Tasten mit zweiter Belegung (√ → n-te Wurzel, 0 → Komma). Normale Tasten wirken schon beim Aufsetzen des Fingers;
 * bei diesen entscheidet erst das Loslassen oder die Haltezeit, welche Belegung gilt. Wird vorher schon die nächste
 * Taste gedrückt, zählt die erste sofort – so bleibt die Reihenfolge beim schnellen Tippen mit zwei Daumen richtig.
 */
export const HOLD_MS = 380;

let finish: ((alternative: boolean) => void) | undefined;

/** Eine noch gehaltene Taste abschließen (normale Belegung). */
export function settleHeldKey(): void {
  finish?.(false);
}

export function holdKey(e: { readonly isTrusted: boolean; readonly pointerId: number }, main: () => void, alternative: () => void, onHold?: () => void): void {
  settleHeldKey();
  // Von Skripten ausgelöste Ereignisse haben kein Loslassen
  if (!e.isTrusted) return main();
  const up = (u: Event) => {
    if ((u as PointerEvent).pointerId === e.pointerId) finish?.(false);
  };
  const timer = setTimeout(() => {
    onHold?.();
    finish?.(true);
  }, HOLD_MS);
  finish = (useAlternative) => {
    finish = undefined;
    clearTimeout(timer);
    document.removeEventListener('pointerup', up, true);
    document.removeEventListener('pointercancel', up, true);
    (useAlternative ? alternative : main)();
  };
  document.addEventListener('pointerup', up, true);
  document.addEventListener('pointercancel', up, true);
}
