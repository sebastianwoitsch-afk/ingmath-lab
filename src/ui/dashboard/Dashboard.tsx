/** Dashboard: Heute fällig · Wackelige Fundamente · Häufigste eigene Fehlermuster. */
import { isLawOutOfPlan, isSkillLearning, learnGraph, learnStates } from '../../app/services/tracks';
import type { PlannedItem } from '@core/learning/types';
import { negatedLaw } from '@core/cas/verdict';
import { nowMs, useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { planFree } from '../../app/services/exercises';
import { dashboardSnapshot } from '../../app/services/progress';
import { lawMastery } from '../../app/services/laws';
import { MathStatic } from '../math/MathStatic';
import { FIELDS } from '../../app/services/field';
import { FieldCard } from './FieldPage';
import { MistakeBook } from './MistakeBook';
import { SkillMapView } from './SkillMapView';
import { useEffect, useState } from 'react';
import { probeQuota } from '../../app/services/probe';
import { Bar, Card, Chip, rTone, SectionTitle } from '../primitives';

export function Dashboard({ onStart }: { onStart: (items: PlannedItem[]) => void }) {
  const { states: allStates, scheduler, bugEvents, settings, lawStates, store } = useApp();
  const [quota, setQuota] = useState<ReturnType<typeof probeQuota>>([]);
  useEffect(() => {
    void store?.recentAttempts(500).then((rows) => setQuota(probeQuota(rows)));
  }, [store]);
  const states = learnStates(allStates, settings);
  const graph = learnGraph(settings);
  const now = nowMs();
  const snap = dashboardSnapshot(graph, states, bugEvents, scheduler, now, settings.bugFocusHalfLifeDays);
  const learned = [...states.values()].filter((s) => s.phase !== 'new').length;
  const total = graph.nodes.size;
  const laws = lawMastery(lawStates, states, scheduler, now, (l) => isLawOutOfPlan(l, settings));

  // Fehlermuster, die es nicht mehr gibt, bleiben im Verlauf, werden aber nicht gezeigt.
  const topBugs = snap.topBugs.filter((b) => registry.bugPattern(b.patternId));
  return (
    <div className="px-4 pb-6">
      <div className="mt-4 grid grid-cols-3 gap-2">
        {[
          ['fällig', snap.dueToday.length],
          ['gelernt', `${learned}/${total}`],
          ['Fehler (14 T.)', topBugs.reduce((s, b) => s + Math.round(b.weight), 0)],
        ].map(([label, value]) => (
          <Card key={String(label)} className="!p-3 text-center">
            <div className="text-2xl font-semibold">{value}</div>
            <div className="text-xs text-muted">{label}</div>
          </Card>
        ))}
      </div>

      <Card className="mt-2 !p-3">
        <div className="flex items-center justify-between text-sm">
          <span>
            Formelsammlung: <strong>{laws.secure}</strong> von {laws.unlocked} freigeschalteten Gesetzen sicher
          </span>
          <Chip>{laws.total} gesamt</Chip>
        </div>
        <div className="mt-2">
          <Bar value={laws.unlocked ? laws.secure / laws.unlocked : 0} tone={rTone(laws.unlocked ? laws.secure / laws.unlocked : 0)} />
        </div>
      </Card>

      {quota.length > 0 && (
        <Card className="mt-2 !p-3" data-testid="probe-quota">
          <div className="mb-1 text-sm">Probe-Quote: gelöste Gleichungen mit Probe vor der letzten Zeile</div>
          <div className="space-y-1.5">
            {quota.map((q) => (
              <div key={q.moduleId}>
                <div className="flex justify-between text-xs text-muted">
                  <span>{registry.module(q.moduleId as never)?.manifest.shortTitle ?? q.moduleId}</span>
                  <span>
                    {q.withProbe} von {q.total}
                  </span>
                </div>
                <Bar value={q.withProbe / q.total} tone={rTone(q.withProbe / q.total)} />
              </div>
            ))}
          </div>
        </Card>
      )}

      {FIELDS.map((id) => (
        <FieldCard key={id} id={id} className="mt-2" />
      ))}

      <details className="mt-3 rounded-2xl border border-line bg-surface p-3">
        <summary className="cursor-pointer text-[15px] font-medium">🗺 Lernlandkarte: Was baut worauf auf?</summary>
        <div className="mt-2">
          <SkillMapView />
        </div>
      </details>

      <SectionTitle>Heute fällig</SectionTitle>
      {snap.dueToday.length === 0 ? (
        <p className="px-1 text-sm text-muted">Nichts fällig – FSRS meldet sich, wenn ein Skill zu verblassen droht.</p>
      ) : (
        <div className="space-y-2">
          {snap.dueToday.map((d) => (
            <Card key={d.skillId} className="!p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">{registry.skill(d.skillId)?.title}</span>
                {states.get(d.skillId)?.entry ? <Chip tone="accent">Einstieg {states.get(d.skillId)!.entry!.step + 1}/3</Chip> : <Chip tone={rTone(d.retrievability)}>{Math.round(d.retrievability * 100)} %</Chip>}
              </div>
            </Card>
          ))}
        </div>
      )}

      <SectionTitle>Wackelige Fundamente</SectionTitle>
      {snap.shakyFoundations.length === 0 ? (
        <p className="px-1 text-sm text-muted">Alle Grundlagen, auf denen andere Skills aufbauen, sitzen.</p>
      ) : (
        <div className="space-y-2">
          {snap.shakyFoundations.map((f) => (
            <Card key={f.skillId} className="!p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{registry.skill(f.skillId)?.title}</div>
                  <div className="text-xs text-muted">trägt {f.dependents} weitere Skill(s)</div>
                </div>
                <Chip tone={rTone(f.retrievability)}>{Math.round(f.retrievability * 100)} %</Chip>
              </div>
              <div className="mt-2">
                <Bar value={f.retrievability} tone={rTone(f.retrievability)} />
              </div>
            </Card>
          ))}
        </div>
      )}

      <MistakeBook onStart={onStart} />

      <SectionTitle>Häufigste eigene Fehlermuster</SectionTitle>
      {topBugs.length === 0 ? (
        <p className="px-1 text-sm text-muted">Noch keine erkannten Fehlermuster. Die Diagnose läuft bei jeder Zeile mit.</p>
      ) : (
        <div className="space-y-2">
          {topBugs.map((b) => {
            const p = registry.bugPattern(b.patternId);
            const skill = registry.allSkills().find((s) => isSkillLearning(s.id, settings) && s.typicalBugs.includes(b.patternId));
            const trend = { rising: '↗ steigend', stable: '→ stabil', fading: '↘ seltener' }[b.trend];
            return (
              <Card key={b.patternId} className="!p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-medium">{p?.title ?? b.patternId}</div>
                    {p && <MathStatic latex={negatedLaw(p.wrongLaw)} className="!text-base text-bad" />}
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-semibold">{b.occurrences}×</div>
                    <div className="text-xs text-muted">{trend}</div>
                  </div>
                </div>
                {skill && (
                  <button
                    type="button"
                    className="mt-2 text-sm font-medium text-accent"
                    onClick={() => {
                      const item = planFree(skill.id, 'bug-hunt', states.get(skill.id), b.patternId, settings) ?? planFree(skill.id, 'scratchpad', states.get(skill.id), undefined, settings);
                      const blitz: PlannedItem | undefined = item && { ...item, mode: 'blitz' };
                      if (item) onStart([item, ...(blitz && registry.generator(blitz.generatorId)?.modes.includes('blitz') ? [blitz] : [])]);
                    }}
                  >
                    Gezielt üben →
                  </button>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
