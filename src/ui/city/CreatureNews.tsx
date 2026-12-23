/** Was mit den Nebelwesen passiert ist: Treffer, Fang, Ausbruch. */
import { CREATURE, creatureById, type CreatureEvent } from '@core/city';
import { Coins } from './coins';
import { CreatureArt } from './CreatureArt';

const text = (e: CreatureEvent): string =>
  ({
    appeared: 'sitzt jetzt auf dem Haus. Es kostet nichts, will aber gefangen werden.',
    hit: `getroffen, ${e.hits} von ${CREATURE.hits}.`,
    slip: `freut sich über den Fehler. Noch ${e.hits} von ${CREATURE.hits} Treffern.`,
    caught: 'gefangen! Seine Seite im Bestiarium ist jetzt vollständig.',
    gold: 'zum zweiten Mal gefangen. Seine Seite hat jetzt einen goldenen Rahmen.',
    escaped: 'ist ausgebüxt, weil der Fehler wieder da ist. Fang es noch einmal.',
  })[e.kind];

export function CreatureNews({ events }: { events: readonly CreatureEvent[] }) {
  // Je Wesen zählt nur der letzte Stand der Sitzung
  const last = new Map(events.map((e) => [e.id, e]));
  return [...last.values()].map((e) => {
    const c = creatureById(e.id)!;
    const good = e.kind === 'hit' || e.kind === 'caught' || e.kind === 'gold';
    return (
      <div key={e.id} className={`flex w-full items-center gap-3 rounded-2xl border p-2 pr-3 text-left text-sm ${good ? 'border-ok/40 bg-ok/10' : 'border-line bg-surface'}`} data-testid={`creature-${e.kind}`}>
        <CreatureArt c={c} className="h-14 w-14 shrink-0" />
        <div className="min-w-0">
          <b>{c.name}</b> {text(e)}
          {!!e.coins && (
            <>
              {' '}
              <Coins n={e.coins} plus className="font-semibold" />
            </>
          )}
        </div>
      </div>
    );
  });
}

export const creatureLine = (e: CreatureEvent): string => `${creatureById(e.id)?.name}: ${{ appeared: 'aufgetaucht', hit: `Treffer ${e.hits}/${CREATURE.hits}`, slip: `noch ${e.hits}/${CREATURE.hits}`, caught: 'gefangen!', gold: 'noch einmal gefangen!', escaped: 'ausgebüxt' }[e.kind]}`;
