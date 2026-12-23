/**
 * Lerninhalte: je Skill Lernen / Test / Aus, Aufgabentypen einzeln abwählbar.
 * Neue Skills nach einem Update stehen auf „Test“ und lassen sich hier filtern.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GeneratorId, SkillId } from '@core/ids';
import type { SkillStatus } from '@core/persistence/schema';
import { useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { canDisableGenerator, inactivePrerequisites, isDaily, statusCounts, statusOf, withDaily, withGenerator, withoutDaily, withSkillStatus } from '../../app/services/tracks';
import { RichText } from '../math/MathStatic';
import { Button, Chip } from '../primitives';

export interface ContentFocus {
  readonly skill?: SkillId;
  readonly onlyNew?: boolean;
}

const STATUS: [SkillStatus, string][] = [
  ['learn', 'Lernen'],
  ['test', 'Test'],
  ['off', 'Aus'],
];

function StatusSwitch({ value, onChange, label }: { value: SkillStatus; onChange: (s: SkillStatus) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-3 gap-1 rounded-xl bg-surface2 p-1">
      {STATUS.map(([v, text]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={v === value}
          onClick={() => onChange(v)}
          className={`min-h-11 rounded-lg text-sm ${v === value ? `bg-surface font-semibold shadow ${v === 'learn' ? 'text-ok' : v === 'test' ? 'text-warn' : 'text-muted'}` : 'text-muted'}`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

export function ContentScreen({ focus, onExit }: { focus?: ContentFocus; onExit: () => void }) {
  const { settings, saveSettings, states } = useApp();
  const [onlyNew, setOnlyNew] = useState(!!focus?.onlyNew);
  const [open, setOpen] = useState<ReadonlySet<string>>(() => {
    const m = focus?.skill ? registry.skill(focus.skill)?.moduleId : undefined;
    return new Set([...(m ? [m] : []), ...(focus?.skill ? [focus.skill] : [])]);
  });
  const focusRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    focusRef.current?.scrollIntoView({ block: 'center' });
  }, []);

  // „Neu“ bleibt für diesen Besuch sichtbar, auch nachdem der Hinweis quittiert ist
  const newSet = useMemo(() => new Set(settings.newSkills ?? []), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (settings.newSkills?.length) void saveSettings({ ...settings, newSkills: [] });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const counts = statusCounts(settings);
  const toggle = (k: string) => setOpen((s) => (s.has(k) ? new Set([...s].filter((x) => x !== k)) : new Set([...s, k])));
  const setStatus = (ids: readonly SkillId[], st: SkillStatus) => void saveSettings(withSkillStatus(settings, ids, st));
  const setGen = (g: GeneratorId, on: boolean) => void saveSettings(withGenerator(settings, g, on));

  const engineering = registry
    .allSkills()
    .filter((s) => s.track === 'engineering')
    .map((s) => s.id);
  const testIds = registry
    .allSkills()
    .filter((s) => statusOf(s.id, settings) === 'test')
    .map((s) => s.id);

  return (
    <div className="flex h-full flex-col">
      <header className="flex shrink-0 items-center gap-3 border-b border-line px-3 py-2">
        <button type="button" onClick={onExit} aria-label="Lerninhalte schließen" className="flex h-11 w-11 items-center justify-center rounded-xl text-xl text-muted">
          ✕
        </button>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold">Lerninhalte</div>
          <div className="truncate text-xs text-muted" data-testid="content-counts">
            {registry.allSkills().filter((s) => isDaily(s.id, settings, states)).length} täglich · {counts.learn} lernen · {counts.test} Test · {counts.off} aus
          </div>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8">
        <p className="mt-3 text-xs text-muted">
          <b className="text-ok">Lernen</b>: gehört zu deinem Stoff und wird vorgeschlagen. Täglich geübt und gewertet wird es erst, wenn du es aufnimmst. <b className="text-warn">Test</b>: nur selbst üben, nichts wird gespeichert. <b>Aus</b>: überall ausgeblendet.
        </p>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button tone={onlyNew ? 'primary' : 'ghost'} className="text-sm" onClick={() => setOnlyNew((v) => !v)} disabled={!newSet.size && !onlyNew}>
            {onlyNew ? 'Alle zeigen' : `Nur Neue${newSet.size ? ` (${newSet.size})` : ''}`}
          </Button>
          <Button tone="ghost" className="text-sm" disabled={!testIds.length} onClick={() => setStatus(testIds, 'learn')}>
            Alle Test → Lernen
          </Button>
          <Button tone="ghost" className="col-span-2 text-sm" onClick={() => setStatus(engineering, engineering.every((id) => statusOf(id, settings) === 'off') ? 'learn' : 'off')}>
            {engineering.every((id) => statusOf(id, settings) === 'off') ? 'Ingenieur-Skills wieder lernen' : 'Ingenieur-Skills aus (nur Abiturstoff)'}
          </Button>
        </div>

        {registry.modules().map((mod) => {
          const ids = registry.topologicalSkills().filter((s) => registry.skill(s)?.moduleId === mod.manifest.id && (!onlyNew || newSet.has(s)));
          if (!ids.length) return null;
          const c = { learn: 0, test: 0, off: 0 };
          for (const id of ids) c[statusOf(id, settings)]++;
          const isOpen = open.has(mod.manifest.id) || onlyNew;
          return (
            <section key={mod.manifest.id} className="mt-4 rounded-2xl border border-line bg-surface">
              <button type="button" onClick={() => toggle(mod.manifest.id)} aria-expanded={isOpen} className="flex min-h-14 w-full items-center gap-2 px-3 text-left">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[15px] font-semibold">{mod.manifest.title}</div>
                  <div className="text-xs text-muted">
                    {c.learn} lernen · {c.test} Test · {c.off} aus
                  </div>
                </div>
                <span className="text-muted" aria-hidden>
                  {isOpen ? '▾' : '▸'}
                </span>
              </button>
              {isOpen && (
                <div className="border-t border-line px-3 pb-3">
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Button tone="quiet" className="!min-h-11 text-xs" onClick={() => setStatus(ids, 'learn')}>
                      Modul auf Lernen
                    </Button>
                    <Button tone="quiet" className="!min-h-11 text-xs" onClick={() => setStatus(ids, 'test')}>
                      Modul auf Test
                    </Button>
                  </div>
                  {ids.map((id) => {
                    const node = registry.skill(id)!;
                    const st = statusOf(id, settings);
                    const gens = registry.generatorsFor(id);
                    const off = new Set(settings.disabledGenerators ?? []);
                    const missing = inactivePrerequisites(id, settings);
                    const genOpen = open.has(id);
                    return (
                      <div key={id} ref={focus?.skill === id ? focusRef : undefined} data-skill={id} className={`mt-3 rounded-xl border p-2 ${focus?.skill === id ? 'border-accent' : 'border-line'}`}>
                        <div className="flex items-start gap-2">
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium">
                              {node.title} {newSet.has(id) && <Chip tone="accent">neu</Chip>} {node.track === 'engineering' && <Chip>Ingenieur</Chip>}
                            </div>
                            <div className="text-xs text-muted">
                              <RichText text={node.canDo} />
                            </div>
                          </div>
                        </div>
                        <div className="mt-2">
                          <StatusSwitch value={st} label={node.title} onChange={(v) => setStatus([id], v)} />
                        </div>
                        {st === 'learn' && (
                          <div className="mt-1 flex min-h-11 items-center justify-between gap-2 px-1 text-xs">
                            <span className={isDaily(id, settings, states) ? 'text-ok' : 'text-muted'}>{isDaily(id, settings, states) ? '✓ in der täglichen Übung' : 'nicht in der täglichen Übung'}</span>
                            <button
                              type="button"
                              className="min-h-11 px-2 font-medium text-accent"
                              onClick={() => void saveSettings(isDaily(id, settings, states) ? withoutDaily(settings, id) : withDaily(settings, [id]))}
                            >
                              {isDaily(id, settings, states) ? 'Herausnehmen' : 'Aufnehmen'}
                            </button>
                          </div>
                        )}
                        {missing.length > 0 && (
                          <div className="mt-2 rounded-lg bg-warn/10 p-2 text-xs">
                            Baut auf {missing.map((p) => `„${registry.skill(p)?.title ?? p}“ (${statusOf(p, settings) === 'test' ? 'Test' : 'Aus'})`).join(', ')} auf – gilt im Plan als erfüllt.
                            <button type="button" className="ml-1 font-medium text-accent" onClick={() => setStatus(missing, 'learn')}>
                              Auch lernen
                            </button>
                          </div>
                        )}
                        {gens.length > 1 && st !== 'off' && (
                          <div className="mt-2">
                            <button type="button" className="min-h-11 text-xs font-medium text-accent" aria-expanded={genOpen} onClick={() => toggle(id)}>
                              Aufgabentypen ({gens.filter((g) => !off.has(g.id)).length}/{gens.length}) {genOpen ? '▾' : '▸'}
                            </button>
                            {genOpen &&
                              gens.map((g) => {
                                const enabled = !off.has(g.id);
                                const locked = enabled && !canDisableGenerator(g.id, id, settings);
                                return (
                                  <label key={g.id} className="flex min-h-11 items-center justify-between gap-3 text-sm">
                                    <span className="min-w-0">
                                      {g.title ?? g.id}
                                      {locked && <span className="block text-xs text-muted">Mindestens ein Aufgabentyp bleibt an</span>}
                                    </span>
                                    <input
                                      type="checkbox"
                                      checked={enabled}
                                      disabled={locked}
                                      onChange={(e) => setGen(g.id, e.target.checked)}
                                      className="h-5 w-5 shrink-0 accent-[var(--c-accent)]"
                                      aria-label={g.title ?? g.id}
                                    />
                                  </label>
                                );
                              })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
