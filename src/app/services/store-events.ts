/** Meldung „Lernstand wurde geschrieben“ vom beobachteten Speicher an die automatische Sicherung. */
const listeners = new Set<() => void>();

export const emitStoreWrite = (): void => {
  for (const l of listeners) l();
};

export function onStoreWrite(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
