/** Ende einer Etappe in der Rechenstadt: Ergebnis, Lohn, Boni – nach dem Schnuppern die Frage nach der täglichen Übung. */
import { AGES, STAGE, type JobSummary, type Milestone } from '@core/city';
import type { SkillId } from '@core/ids';
import { useApp } from '../../app/context';
import { isDaily } from '../../app/services/tracks';
import { Coins } from '../city/coins';
import { Button } from '../primitives';
import { AcceptCard } from './AcceptCard';

function heading(s: JobSummary, strict: boolean): { icon: string; title: string; text: string } {
  const got = `${s.correct} von ${s.total} Aufgaben richtig`;
  if (s.newAge !== undefined) return { icon: '🏛️', title: `${AGES[s.newAge]!.name}!`, text: `Prüfung bestanden. Dein Rathaus wird zum ${AGES[s.newAge]!.townHall}.` };
  if (s.job.kind === 'trial') return { icon: '⛺', title: 'Reingeschnuppert', text: `${got}. Dein Lernstand bleibt unberührt.` };
  if (s.orderDone) return { icon: '🏗️', title: `„${s.orderDone.title}“ ist fertig`, text: `${got}. Frau Null hat den Bau abgenommen.` };
  if (strict && !s.passed) return { icon: '📋', title: 'Noch nicht abgenommen', text: `${got}, nötig sind ${STAGE.pass}. Das kostet nichts: Du wiederholst nur diese Etappe, mit neuen Aufgaben.` };
  if (s.job.kind === 'small') return s.passed ? { icon: '🔨', title: 'Kleinauftrag erledigt', text: `${got}.` } : { icon: '🔨', title: 'Etappe zu Ende', text: `${got}. Den Abschlussbonus gibt es ab ${STAGE.pass} richtigen.` };
  return { icon: '🎯', title: 'Etappe geschafft', text: `${got}. Der Stand ist gespeichert, weiter geht es, wann du willst.` };
}

export function JobResult({ summary: s, strict, reached, onExit, onTry }: { summary: JobSummary; strict: boolean; reached: readonly Milestone[]; onExit: () => void; onTry?: (id: SkillId) => void }) {
  const { settings, states } = useApp();
  const h = heading(s, strict);
  const rows: [string, number][] = [
    ['Lohn', s.wage],
    ['Abschlussbonus', s.finishBonus],
    ['Meisterbonus', s.masterBonus],
  ];
  return (
    <div className="flex flex-1 flex-col items-center overflow-y-auto px-6 py-6 text-center" data-testid="job-result">
      <div className="my-auto flex w-full max-w-sm flex-col items-center gap-3">
        <div className="text-5xl" aria-hidden>
          {h.icon}
        </div>
        <div className="text-xl font-semibold">{h.title}</div>
        <p className="text-muted">{h.text}</p>
        <div className="w-full rounded-2xl border border-line bg-surface p-3 text-sm">
          {rows
            .filter(([l, n]) => n > 0 || l === 'Lohn')
            .map(([l, n]) => (
              <div key={l} className="flex justify-between py-0.5">
                <span className="text-muted">{l}</span>
                <Coins n={n} plus={n > 0} className="font-semibold" />
              </div>
            ))}
        </div>
        <ReachedList reached={reached} />
        {s.job.kind === 'trial' && !isDaily(s.job.skillId, settings, states) && <AcceptCard skill={s.job.skillId} hard={!s.passed} {...(onTry ? { onTry } : {})} />}
        <Button className="mt-1 w-full" onClick={onExit}>
          Zurück in die Stadt
        </Button>
      </div>
    </div>
  );
}

export function ReachedList({ reached }: { reached: readonly Milestone[] }) {
  return reached.map((m) => (
    <div key={m.id} className="w-full rounded-2xl border border-warn/40 bg-warn/10 p-3 text-left text-sm" data-testid={`milestone-${m.id}`}>
      <div className="font-semibold">🏅 {m.title}</div>
      <div className="text-muted">Belohnung: {m.reward}</div>
    </div>
  ));
}
