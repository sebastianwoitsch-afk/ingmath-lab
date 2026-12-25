/** Ende einer Übungssitzung: Ergebnis, Rückblick und die Frage nach der täglichen Übung. */
import type { CreatureEvent, Milestone } from '@core/city';
import type { SkillId } from '@core/ids';
import type { MissNote } from '@core/learning/miss';
import type { Rating } from '@core/learning/types';
import { useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { CreatureNews } from '../city/CreatureNews';
import { Coins } from '../city/coins';
import { Button } from '../primitives';
import { AcceptCard } from './AcceptCard';
import { ReachedList } from './JobResult';
import { ReviewList, type SessionMiss } from './ReviewList';

export interface CheckResult {
  readonly skill: SkillId;
  readonly ok: boolean;
}

function CheckCard({ check }: { check: CheckResult }) {
  const title = registry.skill(check.skill)?.title ?? check.skill;
  return (
    <p className={`w-full rounded-2xl border p-3 text-left text-sm ${check.ok ? 'border-ok/40 bg-ok/10' : 'border-line bg-surface'}`} data-testid="check-result">
      <b>{title}:</b>{' '}
      {check.ok ? 'Sitzt. Der Skill ist in deiner täglichen Übung, der Einstieg entfällt. In ein paar Tagen kommt die erste Wiederholung.' : 'Noch nicht ganz sicher. Der Einstieg über fünf Tage bringt dich hin.'}
    </p>
  );
}

interface Props {
  readonly results: readonly Rating[];
  readonly tested: number;
  readonly earned: number;
  readonly events: readonly CreatureEvent[];
  readonly reached: readonly Milestone[];
  readonly tried: readonly SkillId[];
  readonly misses: readonly SessionMiss[];
  readonly check: CheckResult | undefined;
  readonly onPractice: (note: MissNote) => void;
  readonly onCheck: (id: SkillId) => void;
  readonly onExit: () => void;
}

export function SessionEnd({ results, tested, earned, events, reached, tried, misses, check, onPractice, onCheck, onExit }: Props) {
  const { city } = useApp();
  const good = results.filter((r) => r >= 3).length;
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center gap-3 overflow-y-auto px-6 py-6 text-center [justify-content:safe_center]">
      <div className="text-5xl">🎯</div>
      <div className="text-xl font-semibold">Sitzung geschafft</div>
      <p className="text-muted">
        {results.length > 0 && `${good} von ${results.length} Aufgaben sicher gelöst. Die Wiederholungen sind neu geplant.`}
        {results.length > 0 && tested > 0 && ' '}
        {tested > 0 && `${tested} Aufgabe${tested === 1 ? '' : 'n'} nur ausprobiert – nicht gewertet, nichts wird fällig.`}
      </p>
      {check && <CheckCard check={check} />}
      {city && earned > 0 && (
        <p className="text-sm" data-testid="session-coins">
          {city.name}: <Coins n={earned} plus className="font-semibold" />
        </p>
      )}
      <ReviewList misses={misses} onPractice={onPractice} />
      <CreatureNews events={events} />
      <ReachedList reached={reached} />
      {tried.map((id) => (
        <AcceptCard key={id} skill={id} {...(check?.skill === id ? {} : { onCheck })} />
      ))}
      <Button className="mt-2 w-full max-w-xs" onClick={onExit}>
        Zurück
      </Button>
    </div>
  );
}
