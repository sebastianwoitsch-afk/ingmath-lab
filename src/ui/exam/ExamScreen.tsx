/**
 * Klausur-Simulation: Bereiche und Dauer wählen, Aufgaben ohne Hinweise unter Zeitdruck lösen,
 * danach Auswertung nach Bereichen mit Übungsempfehlung. Ändert die Wiederholungsplanung nicht.
 */
import { inspectionHeld, inspectionOpen, noteInspection } from '@core/city';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ModuleId } from '@core/ids';
import type { Exercise } from '@core/learning/types';
import { useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { examFocus } from '../../app/services/tracks';
import { examReport, planExam, TASKS_FOR, type ExamAnswer, type ExamConfig } from '../../app/services/exam';
import { exerciseFromPlan } from '../../app/services/exercises';
import type { ExerciseOutcome } from '../../app/services/progress';
import { useBackLayer } from '../nav/backstack';
import { useKnowledgeNav } from '../knowledge/nav';
import { NotesButton } from '../notes/NotesButton';
import { Bar, Button, Card, Chip, rTone } from '../primitives';
import { ConfirmDialog } from '../primitives/ConfirmDialog';
import { Scratchpad } from '../scratchpad/Scratchpad';

type Phase = 'setup' | 'run' | 'result';

/** In der Klausur steht das Verfahren nicht dabei, außer es ist selbst der Prüfstoff. */
const neutral = <E extends Exercise>(e: E): E => (e.plain ? { ...e, instruction: e.plain } : e);

const fmtTime = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export function ExamScreen({ onExit }: { onExit: () => void }) {
  const { states, settings, saveSettings, city, updateCity } = useApp();
  // Rechenstadt: Die Simulation ist zugleich die Große Inspektion
  const [verdict, setVerdict] = useState<{ held: boolean; prints: number }>();
  const finished = useRef(false);
  const nav = useKnowledgeNav();
  const modules = registry.modules();
  const [phase, setPhase] = useState<Phase>('setup');
  const [picked, setPicked] = useState<readonly ModuleId[]>(() => {
    // Steht ein Klausurtermin an, sind seine Bereiche vorgewählt
    const focus = examFocus(settings, Date.now());
    const own = modules.map((m) => m.manifest.id).filter((id) => focus.includes(id));
    return own.length ? own : modules.map((m) => m.manifest.id);
  });
  const [minutes, setMinutes] = useState<ExamConfig['minutes']>(60);
  const [items, setItems] = useState<ReturnType<typeof planExam>>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<ExamAnswer[]>([]);
  const [deadline, setDeadline] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [confirm, setConfirm] = useState(false);
  const started = useRef(Date.now());

  useBackLayer(true, onExit, () => {
    if (phase !== 'run' || confirm) return false;
    setConfirm(true);
    return true;
  });

  const item = items[index];
  const exercise = useMemo<Exercise | undefined>(() => {
    if (!item) return undefined;
    try {
      return exerciseFromPlan(item);
    } catch {
      return undefined;
    }
  }, [item]);

  const finish = (all: ExamAnswer[], early = false) => {
    if (finished.current) return;
    finished.current = true;
    setAnswers(all);
    setPhase('result');
    const r = examReport(all);
    void saveSettings({ ...settings, lastExam: { at: Date.now(), percent: r.percent, points: r.points, max: r.max } });
    if (!city) return;
    const held = inspectionHeld(all, early);
    let prints = 0;
    void updateCity((c, _w, now) => {
      const x = noteInspection(c, held, r.percent, now);
      prints = x.prints;
      return x.city;
    }).then(() => setVerdict({ held, prints }));
  };

  // Zeitlimit: Restliche Aufgaben zählen als nicht gelöst
  useEffect(() => {
    if (phase !== 'run') return;
    const t = setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= deadline) {
        clearInterval(t);
        setAnswers((a) => {
          const rest = items.slice(a.length).map((it) => ({ item: it, solved: null, ms: 0 }));
          const all = [...a, ...rest];
          finish(all);
          return all;
        });
      }
    }, 1000);
    return () => clearInterval(t);
  }, [phase, deadline]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => {
    const plan = planExam({ modules: picked, minutes }, states, settings);
    setItems(plan);
    setIndex(0);
    setAnswers([]);
    finished.current = false;
    setVerdict(undefined);
    setDeadline(Date.now() + minutes * 60_000);
    started.current = Date.now();
    setPhase('run');
  };

  const record = (solved: boolean | null) => {
    if (!item) return;
    const a = [...answers, { item, solved, ms: Date.now() - started.current, ...(solved === null ? { skipped: true } : {}) }];
    started.current = Date.now();
    setAnswers(a);
    if (index + 1 >= items.length) finish(a);
    else setIndex(index + 1);
  };
  const onDone = (o: ExerciseOutcome) => record(o.solved && o.maxHintLevel === 0);

  const header = (
    <header className="flex shrink-0 items-center gap-1 border-b border-line px-3 py-2">
      <button type="button" onClick={() => (phase === 'run' ? setConfirm(true) : onExit())} aria-label="Klausur beenden" className="flex h-11 w-11 items-center justify-center rounded-xl text-xl text-muted">
        ✕
      </button>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold">{phase === 'run' && item ? `Aufgabe ${index + 1}/${items.length}` : 'Klausur-Simulation'}</div>
        <div className="truncate text-xs text-muted">
          {phase === 'run' && item ? (registry.skill(item.skillId)?.title ?? '') : 'ohne Hinweise · mit fx-87DE X'}
        </div>
      </div>
      {phase === 'run' && exercise && <NotesButton pad={{ kind: 'task', exercise: neutral(exercise), check: false }} />}
      {phase === 'run' && settings.calculator !== 'off' && (
        <button type="button" onClick={() => nav.openCalculator()} aria-label="Rechner öffnen" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl active:bg-surface2">
          🧮
        </button>
      )}
      {phase === 'run' && (
        <span className={`rounded-lg px-2 py-1 font-mono text-sm ${deadline - now < 5 * 60_000 ? 'bg-bad/15 text-bad' : 'bg-surface2'}`} aria-label="Restzeit" data-testid="exam-timer">
          {fmtTime(deadline - now)}
        </span>
      )}
    </header>
  );

  const dialog = confirm && (
    <ConfirmDialog
      title="Klausur abgeben?"
      text={`Offene Aufgaben zählen als nicht gelöst. Du bekommst sofort die Auswertung.${city && inspectionOpen(city, Date.now()) ? ' Eine Blaupause gibt es nur, wenn du bis zum Ende durchhältst.' : ''}`}
      confirm="Abgeben"
      cancel="Weiterschreiben"
      onConfirm={() => {
        setConfirm(false);
        const rest = items.slice(answers.length).map((it) => ({ item: it, solved: null, ms: 0 }));
        finish([...answers, ...rest], true);
      }}
      onCancel={() => setConfirm(false)}
    />
  );

  if (phase === 'setup') {
    const toggle = (m: ModuleId) => setPicked((p) => (p.includes(m) ? p.filter((x) => x !== m) : [...p, m]));
    return (
      <div className="flex h-full flex-col">
        {header}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <Card>
            <div className="text-lg font-semibold">Wie in der Klausur</div>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              <li>Gemischte Aufgaben aus den gewählten Bereichen, bevorzugt aus dem, was du schon gelernt hast.</li>
              <li>Keine Hinweise und keine Musterlösung während der Klausur. Der Taschenrechner fx-87DE X ist erlaubt.</li>
              <li>Eine Aufgabe zählt, wenn du sie ohne Hilfe vollständig löst. Überspringen ist erlaubt.</li>
              <li>Die Auswertung ändert deine Wiederholungsplanung nicht.</li>
            </ul>
            {settings.lastExam && (
              <p className="mt-2 text-xs text-muted">
                Letzte Simulation: {settings.lastExam.points}/{settings.lastExam.max} Punkte ({settings.lastExam.percent} %) am {new Date(settings.lastExam.at).toLocaleDateString('de-DE')}
              </p>
            )}
          </Card>
          {city && (
            <div className="mt-3 rounded-2xl border border-violet/40 bg-violet/5 p-3 text-sm" data-testid="inspection-info">
              <div className="font-semibold">🔎 Große Inspektion in {city.name}</div>
              <p className="mt-0.5 text-muted">
                {inspectionOpen(city, Date.now())
                  ? 'Hältst du bis zum Ende durch, bekommst du eine Blaupause, ab 50 % zwei und ab 75 % drei. Überspringen darfst du höchstens die Hälfte. Hast du eine Aufgabe mindestens eine Minute versucht, zählt sie nicht als übersprungen. Münzen gibt es keine.'
                  : 'Diese Woche hast du deine Blaupausen schon bekommen. Üben kannst du trotzdem, so oft du willst.'}
              </p>
            </div>
          )}
          <div className="mt-4 text-sm font-semibold">Bereiche</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {modules.map((m) => (
              <button key={m.manifest.id} type="button" aria-pressed={picked.includes(m.manifest.id)} onClick={() => toggle(m.manifest.id)} className={`min-h-10 rounded-full border px-3 text-sm ${picked.includes(m.manifest.id) ? 'border-accent bg-accent/10 text-accent' : 'border-line'}`}>
                {m.manifest.shortTitle}
              </button>
            ))}
          </div>
          <div className="mt-4 text-sm font-semibold">Dauer</div>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {([30, 60, 90] as const).map((d) => (
              <button key={d} type="button" aria-pressed={minutes === d} onClick={() => setMinutes(d)} className={`min-h-12 rounded-xl border text-sm ${minutes === d ? 'border-accent bg-accent/10 text-accent' : 'border-line'}`}>
                {d} min
                <span className="block text-xs text-muted">{TASKS_FOR[d]} Aufgaben</span>
              </button>
            ))}
          </div>
          <Button className="mt-5 w-full" disabled={picked.length === 0} onClick={start}>
            Klausur starten
          </Button>
        </div>
      </div>
    );
  }

  if (phase === 'result') {
    const r = examReport(answers);
    return (
      <div className="flex h-full flex-col">
        {header}
        <div className="flex-1 overflow-y-auto px-4 py-4" data-testid="exam-result">
          <Card>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted">Ergebnis</div>
            <div className="mt-1 text-3xl font-semibold">
              {r.points} / {r.max} Punkte
            </div>
            <div className="mt-1 text-sm text-muted">
              {r.percent} % · Orientierungsnote {r.grade} {r.percent >= 50 ? '· bestanden' : '· noch nicht bestanden'}
            </div>
            <div className="mt-2">
              <Bar value={r.percent / 100} tone={rTone(r.percent / 100)} />
            </div>
          </Card>
          {verdict && (verdict.prints > 0 || !verdict.held) && (
            <p className="mt-3 rounded-2xl border border-violet/40 bg-violet/5 p-3 text-sm" data-testid="inspection-result">
              {verdict.prints > 0
                ? `📐 Große Inspektion durchgehalten: ${verdict.prints === 1 ? 'eine Blaupause' : `${verdict.prints} Blaupausen`} für deine Wahrzeichen.`
                : 'Für die Blaupause zählt nur eine Inspektion bis zum Ende, bei der höchstens die Hälfte übersprungen ist. Du kannst es diese Woche noch einmal versuchen.'}
            </p>
          )}
          <div className="mt-4 text-sm font-semibold">Nach Bereichen</div>
          <div className="mt-2 space-y-2">
            {r.byModule.map((m) => (
              <div key={m.moduleId}>
                <div className="flex justify-between text-sm">
                  <span>{m.title}</span>
                  <span className="text-muted">
                    {m.points}/{m.max}
                  </span>
                </div>
                <Bar value={m.max ? m.points / m.max : 0} tone={rTone(m.max ? m.points / m.max : 0)} />
              </div>
            ))}
          </div>
          {r.practice.length > 0 && (
            <>
              <div className="mt-4 text-sm font-semibold">Das solltest du als Nächstes üben</div>
              <div className="mt-2 space-y-1.5">
                {r.practice.map((id) => (
                  <button key={id} type="button" onClick={() => nav.practiceSkill(id)} className="flex min-h-11 w-full items-center justify-between rounded-xl border border-line bg-surface px-3 text-left text-sm">
                    <span>{registry.skill(id)?.title ?? id}</span>
                    <span className="text-accent">Üben ›</span>
                  </button>
                ))}
              </div>
            </>
          )}
          {r.secure.length > 0 && (
            <>
              <div className="mt-4 text-sm font-semibold">Sitzt</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {r.secure.map((id) => (
                  <Chip key={id} tone="ok">
                    {registry.skill(id)?.title ?? id}
                  </Chip>
                ))}
              </div>
            </>
          )}
          <Button tone="ghost" className="mt-5 w-full" onClick={() => setPhase('setup')}>
            Neue Simulation
          </Button>
          <Button tone="quiet" className="mt-1 w-full" onClick={onExit}>
            Schließen
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {dialog}
      {header}
      <div className="flex shrink-0 items-center justify-end border-b border-line px-3 py-1">
        <Button tone="quiet" className="text-sm" onClick={() => record(null)}>
          Überspringen →
        </Button>
      </div>
      <div className="min-h-0 flex-1">
        {exercise ? (
          <Scratchpad key={`${exercise.id}-${index}`} exercise={neutral(exercise as Extract<Exercise, { mode: 'scratchpad' }>)} onDone={onDone} hideHints />
        ) : (
          <div className="p-6 text-center text-muted">
            Aufgabe ließ sich nicht erzeugen.
            <Button tone="ghost" className="mt-3 w-full" onClick={() => record(null)}>
              Weiter
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
