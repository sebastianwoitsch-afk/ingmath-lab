/** Rathaus: Zeitalter und Prüfung, Woche, Meilensteine, Name der Stadt. */
import { APP_VERSION } from '../../app/registry';
import { AGES, EXAM_STAGES, MILESTONES, PRICES, STAGE, WEEK_DAYS, ageProgress, banners, protocolText, startExam, weekKey, type CityJob, type CityState, type CityWorld } from '@core/city';
import { useState } from 'react';
import { useApp } from '../../app/context';
import { Bar, Button, SectionTitle } from '../primitives';
import { Art } from './art/Art';
import { townHallShapes } from './art/landmarks';
import { Sheet } from './Sheet';

export function HallSheet({ city, world, now, onJob, onStory, onClose }: { city: CityState; world: CityWorld; now: number; onJob: (j: CityJob) => void; onStory: () => void; onClose: () => void }) {
  const { updateCity } = useApp();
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

      {!!city.blueprints && (
        <p className="mt-3 rounded-2xl border border-line p-3 text-sm">
          📐 {city.blueprints} {city.blueprints === 1 ? 'Blaupause' : 'Blaupausen'} im Rathaus. Gebraucht werden sie später für die Wahrzeichen.
        </p>
      )}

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
