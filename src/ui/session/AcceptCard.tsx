/** „In die tägliche Übung aufnehmen?“ – nach dem Ausprobieren; vorausgewählt ist „Noch nicht“. */
import { useState } from 'react';
import type { SkillId } from '@core/ids';
import { useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { openPrerequisites, withDaily } from '../../app/services/tracks';
import { Button, Chip } from '../primitives';

/** Abkürzung am Einstieg vorbei: zwei Aufgaben auf Stufe 3. */
export function CheckButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="mt-1 min-h-11 w-full rounded-xl px-2 text-left text-sm text-accent" onClick={onClick} data-testid="check-skill">
      Kann ich schon ›
      <span className="block text-xs text-muted">Zwei Aufgaben auf Stufe 3. Klappen beide, wird der Skill ohne Einstieg aufgenommen.</span>
    </button>
  );
}

export function AcceptCard({ skill, hard = false, onTry, onCheck }: { skill: SkillId; hard?: boolean; onTry?: (id: SkillId) => void; onCheck?: (id: SkillId) => void }) {
  const { settings, saveSettings, states } = useApp();
  const [choice, setChoice] = useState<'open' | 'no' | 'yes'>('open');
  const title = registry.skill(skill)?.title ?? skill;
  const missing = hard ? openPrerequisites(skill, settings, states) : [];
  return (
    <div className="w-full rounded-2xl border border-line bg-surface p-4 text-left" data-testid="accept-card">
      <div className="flex items-start justify-between gap-2">
        <div className="text-sm font-semibold">{title}</div>
        {choice === 'yes' && <Chip tone="ok">aufgenommen</Chip>}
      </div>
      {choice === 'yes' ? (
        <p className="mt-1 text-sm text-muted">Kommt in deinen nächsten Tagesplan und beginnt dort mit dem Einstieg: an Tag 1, 2 und 5.</p>
      ) : choice === 'no' ? (
        <p className="mt-1 text-sm text-muted">Bleibt draußen. Du kannst jederzeit wieder schnuppern.</p>
      ) : (
        <>
          <p className="mt-1 text-sm text-muted">Nur ausprobiert, nichts davon wird fällig. In die tägliche Übung aufnehmen?</p>
          {missing.length > 0 && (
            <div className="mt-2 rounded-xl bg-warn/10 p-2 text-sm">
              Noch zu schwer? Dir fehlt vielleicht die Grundlage:
              <div className="mt-1 flex flex-wrap gap-1.5">
                {missing.map((id) =>
                  onTry ? (
                    <button key={id} type="button" className="min-h-11 rounded-xl border border-line bg-surface px-3 text-sm text-accent" onClick={() => onTry(id)}>
                      {registry.skill(id)?.title} schnuppern ›
                    </button>
                  ) : (
                    <Chip key={id}>{registry.skill(id)?.title}</Chip>
                  ),
                )}
              </div>
            </div>
          )}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button
              tone="ghost"
              onClick={() => {
                setChoice('yes');
                void saveSettings(withDaily(settings, [skill]));
              }}
            >
              Aufnehmen
            </Button>
            <Button onClick={() => setChoice('no')}>Noch nicht</Button>
          </div>
          {onCheck && <CheckButton onClick={() => onCheck(skill)} />}
        </>
      )}
    </div>
  );
}
