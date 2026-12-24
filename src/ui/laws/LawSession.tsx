/** Modus „Formelsammlung“: alle fälligen Gesetzeskarten am Stück. */
import { isLawOutOfPlan } from '../../app/services/tracks';
import { BLUEPRINT, noteLawCard } from '@core/city';
import { useMemo, useState } from 'react';
import { SwipeArea } from '../nav/swipe';
import type { Rating } from '@core/learning/types';
import { nowMs, useApp } from '../../app/context';
import { dueLaws, recordLawReview } from '../../app/services/laws';
import { Button } from '../primitives';
import { LawReview } from './LawReview';

export function LawSession({ onExit }: { onExit: () => void }) {
  const { store, scheduler, lawStates, states, settings, reload, city, updateCity } = useApp();
  const [prints, setPrints] = useState(0);
  const queue = useMemo(() => dueLaws(lawStates, states, nowMs(), settings.newSkillsPerDay * 2, 12, (l) => isLawOutOfPlan(l, settings)), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [index, setIndex] = useState(0);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const item = queue[index];

  const done = async (rating: Rating, kind: string, ms: number) => {
    if (store && item) {
      await recordLawReview(store, scheduler, item.law, item.state, rating, kind, nowMs(), ms);
      let won = 0;
      if (kind !== 'none')
        await updateCity((c, _w, now) => {
          const r = noteLawCard(c, item.law.id, !!item.state, now);
          won = r.prints;
          return r.city;
        });
      if (won) setPrints((n) => n + won);
    }
    setRatings((r) => [...r, rating]);
    setIndex((i) => i + 1);
    await reload();
  };

  const header = (
    <header className="flex shrink-0 items-center gap-3 border-b border-line px-3 py-2">
      <button type="button" onClick={onExit} aria-label="Formelsammlung beenden" className="flex h-11 w-11 items-center justify-center rounded-xl text-xl text-muted">
        ✕
      </button>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold">Formelsammlung</div>
        <div className="truncate text-xs text-muted">{item ? `${item.law.code} · ${item.state ? 'Wiederholung' : 'neu'} · Karte ${index + 1} von ${queue.length}` : 'fertig'}</div>
      </div>
    </header>
  );

  if (queue.length === 0) {
    return (
      <div className="flex h-full flex-col">
        {header}
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
          <div className="text-xl font-semibold">Keine Gesetzeskarte fällig</div>
          <p className="text-sm text-muted">Gesetze werden freigeschaltet, sobald du einen ihrer Skills geübt hast.</p>
          <Button className="mt-2 w-full max-w-xs" onClick={onExit}>
            Zurück
          </Button>
        </div>
      </div>
    );
  }

  if (!item) {
    const good = ratings.filter((r) => r >= 3).length;
    return (
      <div className="flex h-full flex-col">
        {header}
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
          <div className="text-xl font-semibold">Formelsammlung geschafft</div>
          <p className="text-muted">
            {good} von {ratings.length} Gesetzen sicher. Die Wiederholungen sind neu geplant.
          </p>
          {city && (
            <p className="text-sm" data-testid="law-prints">
              {prints > 0 ? `📐 Frau Null stellt dir ${prints === 1 ? 'eine Blaupause' : `${prints} Blaupausen`} aus.` : `📐 Nächste Blaupause: ${city.lawCards?.count ?? 0} von ${BLUEPRINT.lawCards} fälligen Karten.`}
            </p>
          )}
          <Button className="mt-2 w-full max-w-xs" onClick={onExit}>
            Zurück
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {header}
      <div className="min-h-0 flex-1">
        <SwipeArea className="h-full">
          <LawReview key={`${item.law.id}-${index}`} law={item.law} state={item.state} onDone={(r, k, ms) => void done(r, k, ms)} />
        </SwipeArea>
      </div>
    </div>
  );
}
