/** Rückblick am Ende einer Sitzung: jede misslungene Aufgabe zum Aufklappen. */
import type { MissNote } from '@core/learning/miss';
import { Chip } from '../primitives';
import { MissCard, missTitle } from './MissCard';

export interface SessionMiss {
  readonly note: MissNote;
  /** Beim zweiten Versuch hat eine ähnliche Aufgabe geklappt. */
  readonly fixed?: boolean;
}

export function ReviewList({ misses, onPractice }: { misses: readonly SessionMiss[]; onPractice?: (note: MissNote) => void }) {
  if (!misses.length) return null;
  return (
    <section className="w-full text-left" data-testid="review-list">
      <h2 className="text-sm font-semibold">Rückblick: Das ging schief</h2>
      <div className="mt-2 space-y-2">
        {misses.map((m, i) => {
          const t = missTitle(m.note);
          return (
            <details key={i} className="rounded-2xl border border-line bg-surface p-3" open={misses.length === 1}>
              <summary className="flex cursor-pointer items-start justify-between gap-2">
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{t.title}</span>
                  {t.sub && <span className="block text-xs text-muted">{t.sub}</span>}
                </span>
                {m.fixed && <Chip tone="ok">2. Versuch ✓</Chip>}
              </summary>
              <div className="mt-2">
                <MissCard note={m.note} {...(onPractice ? { onPractice: () => onPractice(m.note) } : {})} />
              </div>
            </details>
          );
        })}
      </div>
    </section>
  );
}
