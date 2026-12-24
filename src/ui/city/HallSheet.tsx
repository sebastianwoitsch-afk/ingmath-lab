/** Rathaus: Zeitalter und Prüfung, Woche, Meilensteine, Name der Stadt. */
import { APP_VERSION } from '../../app/registry';
import { AGES, BLUEPRINT, EXAM_STAGES, MILESTONES, PRICES, STAGE, WEEK_DAYS, ageProgress, banners, inspectionOpen, protocolText, startExam, weekKey, type CityJob, type CityState, type CityWorld } from '@core/city';
import type { EpochMs } from '@core/ids';
import { useState } from 'react';
import { useApp } from '../../app/context';
import { dueLaws } from '../../app/services/laws';
import { isLawOutOfPlan } from '../../app/services/tracks';
import { ExamDate } from '../exam/ExamDate';
import { Bar, Button, SectionTitle } from '../primitives';
import { Art } from './art/Art';
import { townHallShapes } from './art/landmarks';
import { Sheet } from './Sheet';

export function HallSheet({ city, world, now, onJob, onLaws, onExam, onLandmarks, onStory, onClose }: { onLaws: () => void; onExam: () => void; onLandmarks: () => void; city: CityState; world: CityWorld; now: number; onJob: (j: CityJob) => void; onStory: () => void; onClose: () => void }) {
  const { updateCity, lawStates, states, settings } = useApp();
  const cards = dueLaws(lawStates, states, now as EpochMs, 0, 999, (l) => isLawOutOfPlan(l, settings)).length;
  const free = inspectionOpen(city, now);
  const [name, setName] = useState(city.name);
  const [copied, setCopied] = useState<string>();
  const p = ageProgress(city, world);
  const age = AGES[city.age]!;
  const next = p.next !== undefined ? AGES[p.next]! : undefined;
  const exam = city.exam;
  const b = banners(city);
  const days = city.week.key === weekKey(now) ? city.week.days.length : 0;
  const startStage = async () => {
    let job: CityJob | undefined;
    await updateCity((c, w) => {
      const x = startExam(c, w);
      if (x.exam) job = { kind: 'exam', age: x.exam.age, stage: x.exam.passed };
      return x;
    });
    if (!job) return;
    onClose();
    onJob(job);
  };
  const rename = () => {
    const v = name.trim().slice(0, 24);
    if (v && v !== city.name) void updateCity((c) => ({ ...c, name: v }));
    else setName(city.name);
  };
  return (
    <Sheet title={`${age.townHall}${city.milestones.rebuilt !== undefined ? ' 🪖' : ''}`} sub={`${age.name} · ${PRICES.townHall[city.age]} Münzen Grundeinkommen je Stunde`} onClose={onClose}>
      <div className="flex justify-center rounded-2xl py-1" style={{ background: 'var(--city-land)' }}>
        <svg viewBox="-54 -76 108 112" className="h-40" aria-hidden>
          <Art shapes={townHallShapes(city.age)} />
        </svg>
      </div>
      <p className="mt-2 px-1 text-xs text-muted">
        {age.name}: {age.fact}.
      </p>

      {next ? (
        <section className="mt-3 rounded-2xl border border-line p-3" data-testid="age-panel">
          <div className="text-sm font-semibold">Nächstes Zeitalter: {next.name}</div>
          <div className="mt-2 text-sm">
            <div className="flex justify-between">
              <span>Aktive Skills mit Haus</span>
              <span className="tabular-nums">
                {p.housed} von {p.neededShare}
              </span>
            </div>
            <Bar value={p.neededShare ? p.housed / p.neededShare : 1} tone={p.housed >= p.neededShare ? 'ok' : 'accent'} />
            {p.neededBuilt > p.neededShare && (
              <>
                <div className="mt-2 flex justify-between">
                  <span>Gebaute Häuser insgesamt</span>
                  <span className="tabular-nums">
                    {p.built} von {p.neededBuilt}
                  </span>
                </div>
                <Bar value={p.built / p.neededBuilt} tone={p.built >= p.neededBuilt ? 'ok' : 'accent'} />
              </>
            )}
          </div>
          {p.ready || exam ? (
            <>
              <p className="mt-3 text-sm text-muted">
                Frau Null prüft in {EXAM_STAGES} Etappen zu je {STAGE.tasks} Aufgaben auf der Stufe deiner Häuser. {STAGE.pass} müssen stimmen, je Aufgabe hast du zwei Versuche, bei Auswahlaufgaben einen. Erlaubt ist nur der Denkanstoß. Durchfallen kostet nichts, und bestandene Etappen bleiben.
              </p>
              <div className="mt-2 flex gap-1.5" aria-label={`${exam?.passed ?? 0} von ${EXAM_STAGES} Etappen bestanden`}>
                {Array.from({ length: EXAM_STAGES }, (_, i) => (
                  <span key={i} className={`h-2 flex-1 rounded-full ${i < (exam?.passed ?? 0) ? 'bg-ok' : 'bg-surface2'}`} />
                ))}
              </div>
              <Button className="mt-3 w-full" onClick={() => void startStage()} data-testid="exam">
                Etappe {(exam?.passed ?? 0) + 1} von {EXAM_STAGES} beginnen
              </Button>
            </>
          ) : (
            <p className="mt-2 text-xs text-muted">Danach folgt eine Prüfung bei Frau Null in drei kurzen Etappen.</p>
          )}
        </section>
      ) : (
        <p className="mt-3 rounded-2xl border border-ok/40 bg-ok/10 p-3 text-sm">Alle sechs Zeitalter sind erreicht.</p>
      )}

      <SectionTitle>Blaupausen</SectionTitle>
      <div className="rounded-2xl border border-line p-3 text-sm" data-testid="blueprints">
        <div className="flex items-center justify-between gap-2">
          <span>
            📐 <b>{city.blueprints ?? 0}</b> im Rathaus
          </span>
          <Button tone="ghost" className="!min-h-10 !py-1 text-sm" onClick={onLandmarks}>
            Zu den Wahrzeichen
          </Button>
        </div>
        <p className="mt-1 text-xs text-muted">Jeder Teil eines Wahrzeichens braucht eine. Es gibt sie nur fürs Lernen:</p>
        <div className="mt-2 rounded-xl bg-surface2 p-2.5">
          <div className="flex justify-between gap-2">
            <span className="font-medium">Gesetze-Training</span>
            <span className="tabular-nums text-muted" data-testid="law-count">
              {city.lawCards?.count ?? 0} von {BLUEPRINT.lawCards}
            </span>
          </div>
          <div className="mt-1.5">
            <Bar value={(city.lawCards?.count ?? 0) / BLUEPRINT.lawCards} tone="accent" />
          </div>
          <p className="mt-1.5 text-xs text-muted">{BLUEPRINT.lawCards} fällige Karten wiederholt ergeben eine Blaupause. Auch Karten zwischen den Aufgaben zählen, jede einmal am Tag.</p>
          <Button tone="ghost" className="mt-2 w-full text-sm" disabled={!cards} onClick={onLaws} data-testid="hall-laws">
            {cards ? `Gesetze üben (${cards} fällig)` : 'Gerade ist keine Karte fällig'}
          </Button>
        </div>
        <div className="mt-2 rounded-xl bg-surface2 p-2.5">
          <div className="flex justify-between gap-2">
            <span className="font-medium">Große Inspektion</span>
            {city.inspection && <span className="text-xs text-muted">Bestwert {city.inspection.best} %</span>}
          </div>
          <p className="mt-1 text-xs text-muted">{free ? 'Die Klausur-Simulation, 30 bis 90 Minuten am Stück. Eine Blaupause fürs Durchhalten, ab 50 % zwei, ab 75 % drei. Einmal pro Woche und nie Pflicht.' : 'Diese Woche geschafft. Ab Montag gibt es wieder Blaupausen dafür.'}</p>
          <Button tone="ghost" className="mt-2 w-full text-sm" onClick={onExam} data-testid="hall-exam">
            Inspektion ansetzen
          </Button>
        </div>
        <p className="mt-2 text-xs text-muted">Dazu {BLUEPRINT.age} für jede bestandene Zeitalter-Prüfung und eine, wenn du Risiko 2 auf einem Haus der Stufe 5 bestehst.</p>
      </div>

      <SectionTitle>Nächste Klausur</SectionTitle>
      <ExamDate inCity />

      <SectionTitle>Diese Woche</SectionTitle>
      <div className="rounded-2xl border border-line p-3 text-sm">
        <div className="flex justify-between">
          <span>Übungstage</span>
          <span className="tabular-nums">
            {days} von {WEEK_DAYS}
          </span>
        </div>
        <div className="mt-1 flex gap-1.5">
          {Array.from({ length: WEEK_DAYS }, (_, i) => (
            <span key={i} className={`h-2 flex-1 rounded-full ${i < days ? 'bg-ok' : 'bg-surface2'}`} />
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">
          Vier Tage in einer Woche bringen einen Wimpel ans Rathaus, vier Wimpel ein Banner. Bisher: {b.banners} Banner, {b.pennants} Wimpel. Verpasste Tage und Wochen nehmen nichts weg.
        </p>
      </div>

      <SectionTitle>Meilensteine</SectionTitle>
      <ul className="space-y-1.5 text-sm" data-testid="milestones">
        {MILESTONES.map((m) => {
          const done = city.milestones[m.id] !== undefined;
          return (
            <li key={m.id} className={`flex items-baseline justify-between gap-3 rounded-xl border border-line px-3 py-2 ${done ? '' : 'text-muted'}`}>
              <span>
                {done ? '🏅 ' : '○ '}
                {m.title}
              </span>
              <span className="shrink-0 text-right text-xs">{m.reward}</span>
            </li>
          );
        })}
      </ul>

      {!!city.protocol?.length && (
        <>
          <SectionTitle>Fehlerprotokoll</SectionTitle>
          <div className="rounded-2xl border border-line p-3 text-sm" data-testid="protocol">
            <p className="text-muted">
              {city.protocol.length} {city.protocol.length === 1 ? 'Eintrag' : 'Einträge'} aus deinen Einsprüchen. Kopier den Text und schick ihn weiter, damit der Fehler behoben werden kann.
            </p>
            <Button
              tone="ghost"
              className="mt-2 w-full text-sm"
              onClick={() => {
                const text = protocolText(city.protocol!, APP_VERSION);
                void navigator.clipboard?.writeText(text).then(() => setCopied('Kopiert.'), () => setCopied(text));
                if (!navigator.clipboard) setCopied(text);
              }}
            >
              Protokoll kopieren
            </Button>
            {copied && <pre className="mt-2 max-h-48 select-text overflow-auto whitespace-pre-wrap break-words text-xs">{copied}</pre>}
          </div>
        </>
      )}

      <SectionTitle>Stadt</SectionTitle>
      <label className="block text-sm">
        Name der Stadt
        <input value={name} maxLength={24} onChange={(e) => setName(e.target.value)} onBlur={rename} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} className="mt-1 h-11 w-full rounded-xl border border-line bg-bg px-3 text-base" />
      </label>
      <label className="mt-2 flex min-h-11 items-center justify-between gap-3 text-sm">
        Szenen mit Balduin, Mira und Frau Null
        <input type="checkbox" checked={city.dialogs} onChange={(e) => void updateCity((c) => ({ ...c, dialogs: e.target.checked }))} className="h-5 w-5 accent-[var(--c-accent)]" />
      </label>
      <Button tone="quiet" className="w-full text-sm" onClick={onStory}>
        Geschichte noch einmal ansehen
      </Button>
    </Sheet>
  );
}
