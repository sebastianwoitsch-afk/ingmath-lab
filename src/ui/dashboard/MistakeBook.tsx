/** Fehlerheft: die letzten misslungenen Aufgaben, bis eine ähnliche geschafft ist. */
import { useEffect, useState } from 'react';
import { openMisses, type OpenMiss } from '@core/learning/miss';
import type { PlannedItem } from '@core/learning/types';
import { useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { similarTask } from '../../app/services/misses';
import { isSkillLearning } from '../../app/services/tracks';
import { MissCard, missTitle } from '../session/MissCard';
import { Chip, SectionTitle } from '../primitives';

const day = (t: number): string => {
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 86_400_000);
  return days <= 0 ? 'heute' : days === 1 ? 'gestern' : `vor ${days} Tagen`;
};

export function MistakeBook({ onStart }: { onStart: (items: PlannedItem[]) => void }) {
  const { store, settings } = useApp();
  const [misses, setMisses] = useState<readonly OpenMiss[]>([]);
  useEffect(() => {
    void store?.recentAttempts(500).then((rows) => setMisses(openMisses(rows)));
  }, [store]);
  // Skills, die auf „Test“ oder „Aus“ stehen, und weggefallene Aufgabentypen bleiben draußen
  const shown = misses.filter((m) => isSkillLearning(m.note.skillId, settings) && registry.generator(m.note.generatorId));
  return (
    <>
      <SectionTitle {...(shown.length ? { aside: <Chip>{shown.length}</Chip> } : {})}>Fehlerheft</SectionTitle>
      {shown.length === 0 ? (
        <p className="px-1 text-sm text-muted">Leer. Misslungene Aufgaben landen hier, bis du eine ähnliche geschafft hast.</p>
      ) : (
        <div className="space-y-2" data-testid="mistake-book">
          {shown.map((m) => {
            const t = missTitle(m.note);
            const next = similarTask(m.note, 'practice');
            return (
              <details key={m.note.generatorId} className="rounded-2xl border border-line bg-surface p-3">
                <summary className="flex cursor-pointer items-start justify-between gap-2">
                  <span className="min-w-0">
                    <span className="block text-sm font-medium">{t.title}</span>
                    <span className="block text-xs text-muted">
                      {t.sub ? `${t.sub} · ` : ''}
                      {day(m.at)}
                    </span>
                  </span>
                  {m.count > 1 && <Chip tone="warn">{m.count}×</Chip>}
                </summary>
                <div className="mt-2">
                  <MissCard note={m.note} {...(next ? { onPractice: () => onStart([next]) } : {})} />
                </div>
              </details>
            );
          })}
        </div>
      )}
    </>
  );
}
