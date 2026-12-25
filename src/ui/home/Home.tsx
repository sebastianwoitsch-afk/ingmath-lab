/** Startseite: adaptive Sitzung, Modus-Wahl und Skill-Baum des Moduls. */
import { acceptedNew, generatorsFor, isDaily, isLawOutOfPlan, isSkillHidden, isSkillLearning, isSkillTest, learnGraph, learnStates, learningSkills } from '../../app/services/tracks';
import { useMemo, useRef, useState } from 'react';
import type { ContentFocus } from '../settings/ContentScreen';
import { clearSession, loadSession, type SessionSnapshot } from '../../app/services/resume';
import type { SkillId } from '@core/ids';
import { createRng } from '@core/learning/generator/rng';
import { planSession } from '@core/learning/planner/planner';
import { bugProfile } from '@core/learning/planner/bug-profile';
import type { PlannedItem, TrainingMode } from '@core/learning/types';
import { nowMs, useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { checkItems, planFree, practiceItems, skillsWithMode } from '../../app/services/exercises';
import { dueLaws } from '../../app/services/laws';
import { RichText } from '../math/MathStatic';
import { Bar, Button, Card, Chip, rTone, SectionTitle } from '../primitives';
import { MODE_LABEL } from '../session/labels';
import { EntryCard } from './EntryCard';
import { SuggestCard } from './SuggestCard';

const MODES: { mode: TrainingMode; icon: string; text: string }[] = [
  { mode: 'scratchpad', icon: '✍️', text: 'Schritt für Schritt umformen' },
  { mode: 'bug-hunt', icon: '🐞', text: 'Den einen Fehler finden' },
  { mode: 'blitz', icon: '⚡', text: 'Schnell entscheiden' },
  { mode: 'target-challenge', icon: '🎯', text: 'In Zielstruktur bringen' },
  { mode: 'gap-fill', icon: '🧩', text: 'Lösungsweg vervollständigen' },
];

/** „vor 5 Min.“, „vor 2 Std.“, „gestern“ … */
function ago(t: number): string {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return 'gerade eben';
  if (m < 60) return `vor ${m} Min.`;
  const h = Math.round(m / 60);
  if (h < 24) return `vor ${h} Std.`;
  const d = Math.round(h / 24);
  return d === 1 ? 'gestern' : `vor ${d} Tagen`;
}

export function Home({
  onStart,
  onPlacement,
  onLaws,
  onResume,
  onSolver,
  onExam,
  onContent,
}: {
  onStart: (items: PlannedItem[]) => void;
  onPlacement: () => void;
  onLaws: () => void;
  onResume: (s: SessionSnapshot) => void;
  onSolver: () => void;
  onExam: () => void;
  onContent: (f: ContentFocus) => void;
}) {
  const { states: allStates, scheduler, bugEvents, settings, lawStates, saveSettings } = useApp();
  const states = learnStates(allStates, settings);
  const [mode, setMode] = useState<TrainingMode | null>(null);
  const now = nowMs();
  const due = [...states.values()].filter((s) => s.phase !== 'new' && s.due <= now).length;
  const lawsDue = dueLaws(lawStates, states, now, settings.newSkillsPerDay * 2, 12, (l) => isLawOutOfPlan(l, settings)).length;
  const fresh = acceptedNew(settings, states);
  const inDaily = [...states.values()].some((s) => s.phase !== 'new') || fresh.length > 0;
  const [paused, setPaused] = useState(() => loadSession());

  // Schon beim Anzeigen geplant, damit der Knopf die wirkliche Zahl der Aufgaben nennt
  const [seed] = useState(() => Date.now() >>> 0);
  const minute = Math.floor(now / 60_000);
  const plan = useMemo(
    () =>
      planSession({
        now,
        size: 6,
        graph: learnGraph(settings),
        states: learnStates(allStates, settings),
        scheduler,
        generatorsFor: (s) => (isSkillLearning(s, settings) ? generatorsFor(s, settings) : []),
        bugProfile: bugProfile(bugEvents, now, settings.bugFocusHalfLifeDays),
        modes: ['scratchpad', 'bug-hunt', 'blitz', 'target-challenge', 'gap-fill'],
        newSkillsLimit: settings.newSkillsPerDay,
        newSkills: acceptedNew(settings, learnStates(allStates, settings)),
        rng: createRng(seed),
      }),
    [allStates, settings, bugEvents, scheduler, seed, minute], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const started = plan.filter((i) => i.reason === 'new-skill').map((i) => i.skillId);

  const startMode = (m: TrainingMode) => {
    // Aus der täglichen Übung; ist dort noch nichts passend, zum Ausprobieren aus dem ganzen Lernstoff
    const all = learningSkills(skillsWithMode(m, settings), settings);
    const skills = all.filter((s) => isDaily(s, settings, states));
    const pool = skills.length ? skills : all;
    if (!pool.length) return;
    const items = Array.from({ length: 5 }, (_, i) => planFree(pool[(i + Math.floor(Math.random() * pool.length)) % pool.length]!, m, states.get(pool[i % pool.length]!), undefined, settings)).filter(
      (x): x is PlannedItem => !!x,
    );
    onStart(items);
  };

  const practiceSkill = (id: SkillId) => onStart(practiceItems(id, allStates.get(id), 4, settings));
  const check = (id: SkillId) => {
    const items = checkItems(id, settings);
    if (items.length) onStart(items);
  };
  // Langer Druck auf einen Skill öffnet seinen Eintrag in „Lerninhalte“
  const press = useRef<{ timer: number; fired: boolean } | undefined>(undefined);
  const pressHandlers = (id: SkillId) => ({
    onPointerDown: () => {
      press.current = {
        fired: false,
        timer: window.setTimeout(() => {
          if (press.current) press.current.fired = true;
          onContent({ skill: id });
        }, 550),
      };
    },
    onPointerUp: () => press.current && clearTimeout(press.current.timer),
    onPointerLeave: () => press.current && clearTimeout(press.current.timer),
    onPointerCancel: () => press.current && clearTimeout(press.current.timer),
    onContextMenu: (e: { preventDefault(): void }) => e.preventDefault(),
    onClick: () => {
      if (press.current?.fired) return;
      practiceSkill(id);
    },
  });
  const newCount = settings.newSkills?.length ?? 0;

  return (
    <div className="px-4 pb-6">
      {paused && (
        <div className="mt-4 rounded-2xl border border-ok/40 bg-ok/10 p-4">
          <div className="text-sm font-semibold">Weiter, wo du warst</div>
          <p className="mt-1 text-xs text-muted">
            Aufgabe {paused.index + 1} von {paused.items.length} · {registry.skill(paused.items[paused.index]!.skillId)?.title ?? ''} · unterbrochen {ago(paused.savedAt)}
          </p>
          <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
            <Button onClick={() => onResume(paused)}>Fortsetzen</Button>
            <Button
              tone="quiet"
              onClick={() => {
                clearSession();
                setPaused(undefined);
              }}
            >
              Verwerfen
            </Button>
          </div>
        </div>
      )}
      {newCount > 0 && (
        <div className="mt-4 rounded-2xl border border-warn/40 bg-warn/10 p-4" data-testid="new-skills">
          <div className="text-sm font-semibold">
            {newCount} neue{newCount === 1 ? 'r' : ''} Skill
            {newCount === 1 ? '' : 's'} im Testmodus
          </div>
          <p className="mt-1 text-xs text-muted">Neue Inhalte zählen erst, wenn du sie in die tägliche Übung aufnimmst. Bis dahin kannst du sie ausprobieren, ohne dass etwas gespeichert wird.</p>
          <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
            <Button onClick={() => onContent({ onlyNew: true })}>Ansehen</Button>
            <Button tone="quiet" onClick={() => void saveSettings({ ...settings, newSkills: [] })}>
              Später
            </Button>
          </div>
        </div>
      )}
      <Card className="mt-4 border-accent/30 bg-gradient-to-br from-accent/10 to-transparent">
        <div className="text-xs font-semibold uppercase tracking-wider text-accent">Heute</div>
        <div className="mt-1 text-2xl font-semibold">{due > 0 ? `${due} Skill${due === 1 ? '' : 's'} fällig` : !inDaily ? 'Los geht’s' : plan.length ? 'Alles im Plan' : 'Für heute geschafft'}</div>
        <p className="mt-1 text-sm text-muted">
          {inDaily && !plan.length ? 'Der nächste Termin steht unten.' : inDaily ? 'Adaptive Sitzung: fällige Wiederholungen, wackelige Fundamente und deine typischen Fehler.' : 'Nimm unten einen oder mehrere Skills in deine tägliche Übung auf, dann stellt die App daraus deine Sitzung zusammen.'}
          {started.length > 0 && ` Neu dabei: ${[...new Set(started)].map((id) => registry.skill(id)!.title).join(', ')}.`}
        </p>
        <Button className="mt-3 w-full text-base" disabled={!plan.length} onClick={() => onStart(plan)} data-testid="start-session">
          Sitzung starten{plan.length > 0 && ` · ${plan.length} Aufgaben`}
        </Button>
      </Card>

      <EntryCard states={states} now={now} onCheck={check} />

      <SuggestCard first={!inDaily} onTry={practiceSkill} onCheck={check} />

      {states.size === 0 && settings.placementDoneAt === undefined && (
        <Card className="mt-3">
          <div className="text-sm font-semibold">Schon Vorwissen?</div>
          <p className="mt-1 text-sm text-muted">Der Einstufungstest (max. 12 Aufgaben) überspringt, was du schon kannst – sonst startest du ganz vorne.</p>
          <Button tone="ghost" className="mt-2 w-full" onClick={onPlacement}>
            Einstufungstest machen
          </Button>
        </Card>
      )}

      {lawsDue > 0 && (
        <button type="button" onClick={onLaws} className="mt-3 flex w-full items-center justify-between rounded-2xl border border-violet/40 bg-violet/5 p-3 text-left">
          <div>
            <div className="text-sm font-semibold">Formelsammlung</div>
            <div className="text-xs text-muted">Gesetze wiederholen: vervollständigen, Bedingung, Herleitung</div>
          </div>
          <Chip tone="violet">{lawsDue} fällig</Chip>
        </button>
      )}

      <button type="button" onClick={onSolver} className="mt-3 flex w-full items-center gap-3 rounded-2xl border border-line bg-surface p-3 text-left active:bg-surface2">
        <span className="text-xl" aria-hidden>
          🧮
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold">Eigene Aufgabe lösen</div>
          <div className="text-xs text-muted">Formel eingeben, Lösungsweg Schritt für Schritt ansehen</div>
        </div>
        <span className="text-muted" aria-hidden>
          ›
        </span>
      </button>

      <button type="button" onClick={onExam} className="mt-2 flex w-full items-center gap-3 rounded-2xl border border-line bg-surface p-3 text-left active:bg-surface2">
        <span className="text-xl" aria-hidden>
          📝
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold">Klausur-Simulation</div>
          <div className="text-xs text-muted">Gemischte Aufgaben mit Zeitlimit, ohne Hinweise – danach Auswertung</div>
        </div>
        <span className="text-muted" aria-hidden>
          ›
        </span>
      </button>

      <SectionTitle>Trainingsmodus wählen</SectionTitle>
      <div className="grid grid-cols-2 gap-2">
        {MODES.map((m, i) => (
          <button
            key={m.mode}
            type="button"
            onClick={() => (mode === m.mode ? startMode(m.mode) : setMode(m.mode))}
            className={`min-h-24 rounded-2xl border p-3 text-left transition ${i === MODES.length - 1 && MODES.length % 2 ? 'col-span-2' : ''} ${mode === m.mode ? 'border-accent bg-accent/10' : 'border-line bg-surface'}`}
          >
            <div className="text-xl">{m.icon}</div>
            <div className="mt-1 text-sm font-semibold">{MODE_LABEL[m.mode]}</div>
            <div className="text-xs text-muted">{mode === m.mode ? 'Nochmal tippen zum Start' : m.text}</div>
          </button>
        ))}
      </div>

      {registry.modules().map((mod) => (
        <div key={mod.manifest.id}>
          <SectionTitle aside={<Chip>Stufe {mod.manifest.tier}</Chip>}>{mod.manifest.title}</SectionTitle>
          <div className="space-y-2">
            {registry
              .topologicalSkills()
              .filter((s) => registry.skill(s)?.moduleId === mod.manifest.id && !isSkillHidden(s, settings))
              .map((id) => {
                const node = registry.skill(id)!;
                const st = states.get(id);
                const test = isSkillTest(id, settings);
                const r = !test && st && st.phase !== 'new' ? scheduler.retrievability(st, now) : undefined;
                return (
                  <button
                    key={id}
                    type="button"
                    {...pressHandlers(id)}
                    data-skill={id}
                    className={`block w-full select-none rounded-2xl border bg-surface p-3 text-left active:bg-surface2 ${test ? 'border-dashed border-warn/50' : 'border-line'}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate text-[15px] font-medium">{node.title}</div>
                        <div className="truncate text-xs text-muted">
                          <RichText text={node.canDo} />
                        </div>
                      </div>
                      {test ? <Chip tone="warn">Test</Chip> : r === undefined ? isDaily(id, settings, states) ? <Chip tone="accent">aufgenommen</Chip> : <Chip>neu</Chip> : st?.entry ? <Chip tone="accent">Einstieg {st.entry.step + 1}/3</Chip> : <Chip tone={rTone(r)}>{Math.round(r * 100)} %</Chip>}
                    </div>
                    {r !== undefined && !st?.entry && (
                      <div className="mt-2">
                        <Bar value={r} tone={rTone(r)} />
                      </div>
                    )}
                  </button>
                );
              })}
          </div>
        </div>
      ))}
    </div>
  );
}
