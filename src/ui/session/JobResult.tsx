/** Ende einer Etappe in der Rechenstadt: Ergebnis, Lohn, Boni – nach dem Schnuppern die Frage nach der täglichen Übung. */
import { AGES, SITE, STAGE, STATIONS, appeal, canAppeal, creatureById, isGiant, type CreatureEvent, type JobSummary, type Milestone } from '@core/city';
import type { SkillId } from '@core/ids';
import { useState } from 'react';
import { useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { CreatureNews } from '../city/CreatureNews';
import { isDaily } from '../../app/services/tracks';
import { Coins } from '../city/coins';
import { Button } from '../primitives';
import { ChestCard } from '../city/ChestCard';
import { AcceptCard } from './AcceptCard';
import { ReviewList, type SessionMiss } from './ReviewList';

function heading(s: JobSummary, strict: boolean): { icon: string; title: string; text: string } {
  const got = `${s.correct} von ${s.total} Aufgaben richtig`;
  if (s.newAge !== undefined) return { icon: '🏛️', title: `${AGES[s.newAge]!.name}!`, text: `Prüfung bestanden. Dein Rathaus wird zum ${AGES[s.newAge]!.townHall}${s.prints ? `, und Frau Null stellt dir ${s.prints} Blaupausen aus` : ''}.` };
  if (s.job.kind === 'trip') return s.passed ? { icon: '🧭', title: s.chest?.last ? 'Expedition geschafft' : `${STATIONS[s.job.stage]} geschafft`, text: `${got}. ${s.chest?.last ? 'Du bist zurück in der Stadt.' : 'Die nächste Station wartet, solange du willst.'}` } : { icon: '🌫️', title: 'Die Truhe klemmt noch', text: `${got}, nötig sind ${STAGE.pass}. Du wiederholst nur diese Station, mit neuen Aufgaben.` };
  if (s.job.kind === 'trial') return { icon: '⛺', title: 'Reingeschnuppert', text: `${got}. Dein Lernstand bleibt unberührt.` };
  if (s.job.kind === 'hunt' && s.job.big && !isGiant(s.job.creature)) return s.passed ? { icon: '🏗️', title: 'Auch bei großen Zahlen durchschaut', text: `${got}. Auf der Seite im Bestiarium ist jetzt auch „Übertragen“ abgehakt.` } : { icon: '🕸️', title: 'Jagd beendet', text: `${got}, nötig sind ${STAGE.pass}. Gefangen bleibt es trotzdem.` };
  if (s.job.kind === 'hunt') return { icon: '🕸️', title: 'Jagd beendet', text: s.correct ? `${got}. Höchstens zwei Treffer am Tag zählen, den dritten holst du an einem anderen Tag.` : `${got}. Das Wesen bleibt sitzen, bis du wiederkommst.` };
  if (s.job.kind === 'site') {
    if (!s.passed) return { icon: '🧱', title: 'Noch nicht stabil', text: `${got}, nötig sind ${SITE.pass}, davon mindestens eine zum Skill selbst. Du wiederholst nur diese Etappe, und alle Hinweise bleiben gratis.` };
    return s.rebuilt ? { icon: '🪖', title: 'Wieder aufgebaut!', text: `${got}. Das Haus steht wieder auf seiner alten Stufe.` } : { icon: '🧱', title: 'Eine Stufe steht wieder', text: `${got}. Eine Etappe fehlt noch.` };
  }
  if (s.risk && !s.passed) return { icon: '🌧️', title: s.lost ? `${s.lost} ${s.lost === 1 ? 'Stufe' : 'Stufen'} verloren` : 'Knapp daneben', text: `${got}, nötig waren ${s.need}. ${s.lost ? 'Das Haus ist jetzt eine Baustelle. Dein Lernstand bleibt unberührt.' : 'Die Versicherung hat das Haus gerettet, nur der Lohn entfällt.'}` };
  if (s.risk && s.orderDone) return { icon: '🏆', title: `Risiko ${s.risk} bestanden`, text: `${got}. Frau Null nickt. Zweimal.` };
  if (s.orderDone?.big) return { icon: '🏗️', title: `Großprojekt „${s.orderDone.title}“ fertig`, text: `${got}. Die ganze Stadt ist zum Richtfest gekommen. Frau Null auch, aber dienstlich.` };
  if (s.orderDone) return { icon: '🏗️', title: `„${s.orderDone.title}“ ist fertig`, text: `${got}. Frau Null hat den Bau abgenommen.` };
  if (strict && !s.passed) return { icon: '📋', title: 'Noch nicht abgenommen', text: `${got}, nötig sind ${s.need ?? STAGE.pass}. Das kostet nichts: Du wiederholst nur diese Etappe, mit neuen Aufgaben.` };
  if (s.job.kind === 'small') return s.passed ? { icon: '🔨', title: 'Kleinauftrag erledigt', text: `${got}.` } : { icon: '🔨', title: 'Etappe zu Ende', text: `${got}. Den Abschlussbonus gibt es ab ${STAGE.pass} richtigen.` };
  return { icon: '🎯', title: 'Etappe geschafft', text: `${got}. Der Stand ist gespeichert, weiter geht es, wann du willst.` };
}

/** Einspruch direkt nach dem Rückschlag: einmal am Tag, mit Eintrag ins Fehlerprotokoll. */
export function AppealCard() {
  const { city, updateCity } = useApp();
  const [taken, setTaken] = useState(false);
  if (taken) return <p className="w-full rounded-2xl border border-ok/40 bg-ok/10 p-3 text-left text-sm">Zurückgenommen. Die Abnahme ist wieder offen, und deine Eingaben stehen im Fehlerprotokoll im Rathaus.</p>;
  if (!city || !canAppeal(city, Date.now())) return null;
  return (
    <div className="w-full rounded-2xl border border-line bg-surface p-3 text-left text-sm" data-testid="appeal">
      <div className="font-semibold">War deine Antwort doch richtig?</div>
      <p className="mt-0.5 text-xs text-muted">Einmal am Tag nimmst du einen Rückschlag zurück. Aufgabe und Eingabe kommen ins Fehlerprotokoll, damit der Fehler behoben werden kann.</p>
      <Button
        tone="ghost"
        className="mt-2 w-full text-sm"
        onClick={() => {
          setTaken(true);
          void updateCity((c, w, now) => appeal(c, w, now));
        }}
      >
        Einspruch einlegen
      </Button>
    </div>
  );
}

export function JobResult({ summary: s, strict, reached, events = [], misses = [], next, onExit, onTry }: { summary: JobSummary; strict: boolean; reached: readonly Milestone[]; events?: readonly CreatureEvent[]; misses?: readonly SessionMiss[]; next?: { readonly left: number; readonly run: () => void }; onExit: () => void; onTry?: (id: SkillId) => void }) {
  const { settings, states, city } = useApp();
  const fallen = s.lost && city?.fall ? city.fall.skillId : undefined;
  const bug = fallen && city?.sites?.[fallen]?.bug;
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
        <div className={`w-full rounded-2xl border border-line bg-surface p-3 text-sm ${s.job.kind === 'site' ? 'hidden' : ''}`}>
          {rows
            .filter(([l, n]) => n > 0 || (l === 'Lohn' && s.job.kind !== 'site'))
            .map(([l, n]) => (
              <div key={l} className="flex justify-between py-0.5">
                <span className="text-muted">{l}</span>
                <Coins n={n} plus={n > 0} className="font-semibold" />
              </div>
            ))}
        </div>
        {s.chest && <ChestCard chest={s.chest} />}
        {s.orderDone?.big && !!s.prints && (
          <p className="w-full rounded-2xl border border-violet/40 bg-violet/10 p-3 text-left text-sm" data-testid="big-gift">
            📐 Eine Blaupause für das Großprojekt. Jede Woche kommt ein neues dazu.
          </p>
        )}
        {s.gift && (
          <p className="w-full rounded-2xl border border-violet/40 bg-violet/10 p-3 text-left text-sm" data-testid="gift">
            {s.gift === 'coupon' ? '🎟️ Baugutschein: Er bezahlt den nächsten Ausbau dieses Hauses, sobald Lernstand und Fundament passen.' : '📐 Eine Blaupause für deine Wahrzeichen.'}
          </p>
        )}
        {fallen && (
          <p className="w-full rounded-2xl border border-warn/40 bg-warn/10 p-3 text-left text-sm">
            <b>{registry.skill(fallen)?.title}:</b> Wiederaufbau in {s.lost} {s.lost === 1 ? 'Etappe' : 'Etappen'} zu {SITE.tasks} Aufgaben. Er kostet keine Münzen, und alle Hinweise sind gratis.
            {bug && creatureById(bug) && ` Es lag am ${creatureById(bug)!.name}.`}
          </p>
        )}
        <ReviewList misses={misses} />
        <CreatureNews events={events} />
        <ReachedList reached={reached} />
        {!!s.lost && <AppealCard />}
        {s.job.kind === 'trial' && !isDaily(s.job.skillId, settings, states) && <AcceptCard skill={s.job.skillId} hard={!s.passed} {...(onTry ? { onTry } : {})} />}
        {next && (
          <Button className="mt-1 w-full" onClick={next.run} data-testid="next-stage">
            Nächste Etappe{next.left > 1 ? ` (noch ${next.left})` : ''}
          </Button>
        )}
        <Button {...(next ? { tone: 'ghost' as const } : {})} className="mt-1 w-full" onClick={onExit}>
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
