/** Vorschläge für neue Skills: Die App schlägt vor, aufgenommen wird nur von Hand. */
import type { SkillId } from '@core/ids';
import { nowMs, useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { daysToExam, suggestSkills, withDaily, withSuggestLater } from '../../app/services/tracks';
import { RichText } from '../math/MathStatic';
import { examInWords } from '../exam/ExamDate';
import { Button, Card } from '../primitives';
import { CheckButton } from '../session/AcceptCard';

export function SuggestCard({ first, onTry, onCheck }: { first: boolean; onTry: (id: SkillId) => void; onCheck: (id: SkillId) => void }) {
  const { settings, states, scheduler, saveSettings } = useApp();
  const now = nowMs();
  const ids = suggestSkills(settings, states, (s) => scheduler.retrievability(s, now), now, settings.newSkillsPerDay);
  if (!ids.length) return null;
  const exam = daysToExam(settings, now);
  const accept = (xs: readonly SkillId[]) => void saveSettings(withDaily(settings, xs));
  return (
    <Card className="mt-3">
      <div data-testid="suggest">
        <div className="text-sm font-semibold">{first ? 'Such dir deine ersten Skills aus' : ids.length === 1 ? 'Vorschlag: ein neuer Skill' : 'Vorschläge: neue Skills'}</div>
        <p className="mt-1 text-xs text-muted">Täglich geübt wird nur, was du aufnimmst. Antippen heißt ausprobieren, ohne dass etwas fällig wird.</p>
        {exam !== undefined && <p className="mt-1 text-xs text-accent">📅 Klausur {examInWords(exam)}: Passende Skills stehen vorn.</p>}
        <div className="mt-2 space-y-2">
          {ids.map((id) => (
            <div key={id} className="rounded-xl border border-line p-2" data-suggest={id}>
              <button type="button" className="block w-full px-1 text-left" onClick={() => onTry(id)}>
                <span className="block text-sm font-medium">{registry.skill(id)!.title}</span>
                <span className="block text-xs text-muted">
                  <RichText text={registry.skill(id)!.canDo} />
                </span>
              </button>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Button className="text-sm" onClick={() => accept([id])}>
                  Aufnehmen
                </Button>
                <Button tone="ghost" className="text-sm" onClick={() => void saveSettings(withSuggestLater(settings, [id], now))}>
                  Später
                </Button>
              </div>
              <CheckButton onClick={() => onCheck(id)} />
            </div>
          ))}
        </div>
        {first && ids.length > 1 && (
          <Button tone="quiet" className="mt-2 w-full text-sm" onClick={() => accept(ids)}>
            Alle {ids.length} aufnehmen
          </Button>
        )}
      </div>
    </Card>
  );
}
