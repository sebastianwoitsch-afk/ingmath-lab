/**
 * Meldet jeden Schreibvorgang eines Speichers – Grundlage der automatischen Sicherung.
 * Lesende Methoden werden unverändert durchgereicht.
 */
import type { ProgressStore } from './store';

export function watchStore(store: ProgressStore, onWrite: () => void): ProgressStore {
  const after =
    <A extends unknown[]>(fn: (...a: A) => Promise<void>) =>
    async (...a: A): Promise<void> => {
      await fn(...a);
      onWrite();
    };
  return {
    ...store,
    kind: store.kind,
    putSkillState: after(store.putSkillState),
    putLawState: after(store.putLawState),
    addReviewLog: after(store.addReviewLog),
    putAttempt: after(store.putAttempt),
    addBugEvents: after(store.addBugEvents),
    putSettings: after(store.putSettings),
    putCity: after(store.putCity),
    replaceAll: after(store.replaceAll),
  };
}
