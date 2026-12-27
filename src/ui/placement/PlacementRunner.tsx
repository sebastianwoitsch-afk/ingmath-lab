/**
 * Einstufungstest: adaptiv über den Skill-Graphen (max. 12 Aufgaben, ohne Hinweise).
 * Gelöst ⇒ Skill + Voraussetzungen „sitzen“, nicht gelöst ⇒ Skill + Aufbauendes offen.
 */
import { generatorsFor, learnGraph } from '../../app/services/tracks';
import type { Settings } from '@core/persistence/schema';
import { useMemo, useRef, useState } from 'react';
import { NotesButton } from '../notes/NotesButton';
import type { SkillId } from '@core/ids';
import { closestLevel, pickForLevel } from '@core/learning/level';
import { createPlacement } from '@core/learning/placement/placement';
import type { DifficultyLevel, Exercise, PlannedItem } from '@core/learning/types';
import { nowMs, useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { exerciseFromPlan } from '../../app/services/exercises';
import { applyPlacement } from '../../app/services/placement';
import type { ExerciseOutcome } from '../../app/services/progress';
import { Button, Card, Chip } from '../primitives';
import { Scratchpad } from '../scratchpad/Scratchpad';

/** Je etwa drei Skills eine Frage, mindestens 12, höchstens 20 – sonst bleiben ganze Module ungetestet. */
const maxQuestions = (skills: number): number => Math.min(20, Math.max(12, Math.ceil(skills / 3)));
const PLACEMENT_DIFFICULTY: DifficultyLevel = 3;

function placementItem(skillId: SkillId, settings: Settings): PlannedItem | undefined {
  const gen = pickForLevel(generatorsFor(skillId, settings, 'scratchpad'), PLACEMENT_DIFFICULTY, Math.random);
  if (!gen) return undefined;
  return { skillId, generatorId: gen.id, mode: 'scratchpad', difficulty: closestLevel(gen, PLACEMENT_DIFFICULTY), reason: 'practice' };
}

type Phase = 'intro' | 'test' | 'result';

export function PlacementRunner({ onExit }: { onExit: () => void }) {
  const { store, scheduler, reload, settings, saveSettings } = useApp();
  const graph = useRef(learnGraph(settings)).current;
  const MAX_QUESTIONS = maxQuestions(graph.nodes.size);
  const placement = useRef(createPlacement(graph, MAX_QUESTIONS));
  const [phase, setPhase] = useState<Phase>('intro');
  const [skill, setSkill] = useState<SkillId>();
  const [round, setRound] = useState(0);
  const [saving, setSaving] = useState(false);
  /** Skills, die nicht in die tägliche Übung sollen. */
  const [skip, setSkip] = useState<ReadonlySet<SkillId>>(new Set());

  const exercise = useMemo<Exercise | undefined>(() => {
    if (!skill) return undefined;
    for (let attempt = 0; attempt < 3; attempt++) {
      const item = placementItem(skill, settings);
      if (!item) return undefined;
      try {
        return exerciseFromPlan(item);
      } catch {
        /* nächster Versuch */
      }
    }
    return undefined;
    // round erzwingt eine neue Aufgabe, auch wenn derselbe Skill erneut drankommt
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skill, round]);

  const advance = () => {
    const next = placement.current.next();
    if (!next) {
      setSkill(undefined);
      setPhase('result');
      return;
    }
    setSkill(next);
    setRound((r) => r + 1);
  };

  const start = () => {
    setPhase('test');
    advance();
  };

  const answer = (solved: boolean) => {
    if (skill) placement.current.record(skill, solved);
    advance();
  };

  const onDone = (o: ExerciseOutcome) => answer(o.solved && o.maxHintLevel === 0 && o.wrongSteps <= 1);

  const finish = async () => {
    const { known } = placement.current.result();
    setSaving(true);
    if (store) await applyPlacement(
        store,
        scheduler,
        known.filter((id) => !skip.has(id)),
        nowMs(),
      );
    await saveSettings({ ...settings, placementDoneAt: Date.now() });
    await reload();
    setSaving(false);
    onExit();
  };

  const header = (
    <header className="flex shrink-0 items-center gap-3 border-b border-line px-3 py-2">
      <button type="button" onClick={onExit} aria-label="Einstufung abbrechen" className="flex h-11 w-11 items-center justify-center rounded-xl text-xl text-muted">
        ✕
      </button>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold">Einstufungstest</div>
        <div className="truncate text-xs text-muted">
          {phase === 'test' && skill ? `${registry.skill(skill)?.title ?? ''} · Aufgabe ${placement.current.asked + 1} von höchstens ${MAX_QUESTIONS}` : 'ohne Hinweise · ca. 10–15 Minuten'}
        </div>
      </div>
      {phase === 'test' && exercise && <NotesButton pad={{ kind: 'task', exercise, check: false }} />}
    </header>
  );

  if (phase === 'intro') {
    return (
      <div className="flex h-full flex-col">
        {header}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <Card>
            <div className="text-lg font-semibold">Wo stehst du?</div>
            <p className="mt-2 text-sm text-muted">
              Bis zu {MAX_QUESTIONS} Aufgaben aus allen Modulen. Löst du eine, gelten auch ihre Voraussetzungen als sicher. Löst du sie nicht, wird alles, was darauf aufbaut, später sauber eingeführt.
            </p>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
              <li>Keine Hinweise – ehrlich bleiben lohnt sich.</li>
              <li>„Kann ich (noch) nicht“ ist eine gute Antwort.</li>
              <li>Am Ende entscheidest du, was davon in deine tägliche Übung kommt.</li>
            </ul>
            <Button className="mt-4 w-full" onClick={start}>
              Einstufung starten
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  if (phase === 'result') {
    const r = placement.current.result();
    const title = (ids: readonly SkillId[]) => ids.map((id) => registry.skill(id)?.title ?? id);
    return (
      <div className="flex h-full flex-col">
        {header}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <div className="text-xl font-semibold">Einstufung fertig</div>
          <p className="mt-1 text-sm text-muted">
            {placement.current.asked} Aufgaben, {r.known.length} Skills sitzen, {r.unknown.length} sind noch offen.
          </p>
          {r.known.length > 0 && (
            <Card className="mt-3">
              <div className="text-sm font-semibold text-ok">Das sitzt – was soll in die tägliche Übung?</div>
              <p className="mt-1 text-xs text-muted">Angehaktes kommt zur Wiederholung dran. Den Rest kannst du jederzeit später aufnehmen.</p>
              <div className="mt-1 grid grid-cols-2 gap-2">
                <Button tone="quiet" className="text-sm" onClick={() => setSkip(new Set())}>
                  Alle
                </Button>
                <Button tone="quiet" className="text-sm" onClick={() => setSkip(new Set(r.known))}>
                  Keine
                </Button>
              </div>
              {r.known.map((id) => (
                <label key={id} className="flex min-h-11 items-center justify-between gap-3 border-t border-line text-sm">
                  <span>{registry.skill(id)?.title ?? id}</span>
                  <input
                    type="checkbox"
                    className="h-5 w-5 shrink-0 accent-[var(--c-accent)]"
                    checked={!skip.has(id)}
                    onChange={(e) => setSkip((s) => (e.target.checked ? new Set([...s].filter((x) => x !== id)) : new Set([...s, id])))}
                  />
                </label>
              ))}
            </Card>
          )}
          {r.unknown.length + r.untested.length > 0 && (
            <Card className="mt-3">
              <div className="text-sm font-semibold">Noch offen – die App schlägt es dir nach und nach vor</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {title([...r.unknown, ...r.untested]).map((t) => (
                  <Chip key={t}>{t}</Chip>
                ))}
              </div>
            </Card>
          )}
          <Button className="mt-4 w-full" disabled={saving} onClick={() => void finish()}>
            {saving ? 'Speichere…' : 'Übernehmen'}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {header}
      <div className="flex shrink-0 items-center justify-end border-b border-line px-3 py-1">
        <Button tone="quiet" className="text-sm" onClick={() => answer(false)}>
          Kann ich (noch) nicht →
        </Button>
      </div>
      <div className="min-h-0 flex-1">
        {exercise ? (
          <Scratchpad key={`${exercise.id}-${round}`} exercise={exercise as Extract<Exercise, { mode: 'scratchpad' }>} onDone={onDone} hideHints />
        ) : (
          <div className="p-6 text-center text-muted">
            Keine Aufgabe für diesen Skill.
            <Button tone="ghost" className="mt-3 w-full" onClick={() => answer(false)}>
              Weiter
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
