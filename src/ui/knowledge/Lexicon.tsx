/**
 * Lexikon: Bereiche und Skills, Symbole, Begriffe A–Z – mit Suche und Bereichsfilter.
 * Einträge, Skill- und Bereichsseiten öffnen sich als eigene Ebene (auch mitten in einer Sitzung).
 */
import { pinSize, sizesOf } from '@core/learning/field';
import { offeredSizes } from '../../app/services/field';
import { sectionForSkill, sheetsAround } from '../../app/services/sheets';
import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { ModuleId, SkillId } from '@core/ids';
import { initial, type GlossaryEntry } from '@core/knowledge/glossary';
import { useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { allEntries, areaTitle, cardsOfEntry, entriesForSkill, entry as entryById, isEntryHidden, isEntryTest, searchEntries, skillsOfEntry, symbols, terms } from '../../app/services/lexicon';
import { isSkillHidden, statusOf } from '../../app/services/tracks';
import { MathStatic, RichText } from '../math/MathStatic';
import { practiceUse } from '../../app/services/why';
import { Button, Chip } from '../primitives';
import { useKnowledgeNav } from './nav';

const STATUS_CHIP = { learn: <Chip tone="ok">Lernen</Chip>, test: <Chip tone="warn">Test</Chip>, off: <Chip>Aus</Chip> } as const;

/* ───────────────────────── Bausteine ───────────────────────── */

function PageHeader({ title, sub, onClose }: { title: string; sub?: string; onClose: () => void }) {
  return (
    <header className="flex shrink-0 items-center gap-3 border-b border-line px-3 py-2">
      <button type="button" onClick={onClose} aria-label="Schließen" className="flex h-11 w-11 items-center justify-center rounded-xl text-xl text-muted">
        ✕
      </button>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold">{title}</div>
        {sub && <div className="truncate text-xs text-muted">{sub}</div>}
      </div>
    </header>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-5">
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{title}</h3>
      {children}
    </section>
  );
}

/** Zeile für einen Eintrag (Liste, Skill-Seite, Formelblatt). */
export function EntryRow({ e, onOpen, testLabel }: { e: GlossaryEntry; onOpen: () => void; testLabel?: boolean }) {
  return (
    <button type="button" onClick={onOpen} data-entry={e.id} className="flex min-h-12 w-full items-center gap-3 rounded-xl px-2 py-2 text-left active:bg-surface2">
      {e.kind === 'symbol' && (
        <span className="flex h-10 w-14 shrink-0 items-center justify-center rounded-lg bg-surface2">
          <MathStatic latex={e.display ?? ''} className="!text-base" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-[15px]">
          {e.name} {testLabel && <Chip tone="warn">Test</Chip>}
        </span>
        <span className="line-clamp-1 block text-xs text-muted">
          <RichText text={e.meaning} />
        </span>
      </span>
      <span className="text-muted" aria-hidden>
        ›
      </span>
    </button>
  );
}

/* ───────────────────────── Liste im Wissen-Tab ───────────────────────── */

export function Lexicon() {
  const nav = useKnowledgeNav();
  const { settings } = useApp();
  const [q, setQ] = useState('');
  const [area, setArea] = useState<ModuleId | 'core' | 'all'>('all');
  const anchors = useRef(new Map<string, HTMLDivElement>());

  const visible = useMemo(() => allEntries().filter((e) => !isEntryHidden(e, settings) && (area === 'all' || e.moduleId === area)), [settings, area]);
  const found = useMemo(() => (q.trim() ? searchEntries(q, visible) : visible), [q, visible]);
  const sym = symbols(found);
  const ter = terms(found);
  const letters = [...new Set(ter.map((e) => initial(e.name)))];
  const areas: (ModuleId | 'core')[] = ['core', ...registry.modules().map((m) => m.manifest.id)];

  return (
    <div className="pb-6">
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Suchen: Asymptote, ∈, Hauptnenner …"
        aria-label="Lexikon durchsuchen"
        className="mt-3 h-11 w-full rounded-xl border border-line bg-surface px-3 text-base outline-none focus:border-accent"
      />
      <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label="Bereich">
        {(['all', ...areas] as const).map((a) => (
          <button
            key={a}
            type="button"
            onClick={() => setArea(a)}
            className={`min-h-9 shrink-0 rounded-full border px-3 text-sm ${area === a ? 'border-accent bg-accent/10 text-accent' : 'border-line text-muted'}`}
          >
            {a === 'all' ? 'Alle' : areaTitle(a)}
          </button>
        ))}
      </div>

      {!q.trim() && (
        <Section title="Bereiche und Skills">
          <div className="grid grid-cols-2 gap-2">
            {registry
              .modules()
              .filter((m) => area === 'all' || area === m.manifest.id)
              .map((m) => {
                const shown = m.skills.filter((s) => !isSkillHidden(s.id, settings)).length;
                return (
                  <button
                    key={m.manifest.id}
                    type="button"
                    data-area={m.manifest.id}
                    onClick={() => nav.openArea(m.manifest.id)}
                    className="min-h-16 rounded-2xl border border-line bg-surface p-3 text-left active:bg-surface2"
                  >
                    <div className="text-sm font-semibold leading-tight">{m.manifest.title}</div>
                    <div className="mt-1 text-xs text-muted">{shown} Skills</div>
                  </button>
                );
              })}
          </div>
        </Section>
      )}

      {sym.length > 0 && (
        <Section title={`Symbole (${sym.length})`}>
          <div className="grid grid-cols-3 gap-2">
            {sym.map((e) => (
              <button
                key={e.id}
                type="button"
                data-entry={e.id}
                onClick={() => nav.openEntry(e.id)}
                className="flex min-h-20 flex-col items-center justify-center gap-1 rounded-xl border border-line bg-surface p-2 text-center active:bg-surface2"
              >
                <MathStatic latex={e.display ?? ''} className="!text-lg" />
                <span className="line-clamp-2 text-[11px] leading-tight text-muted">{e.name}</span>
              </button>
            ))}
          </div>
        </Section>
      )}

      {ter.length > 0 && (
        <Section title={`Begriffe A–Z (${ter.length})`}>
          {letters.length > 4 && (
            <div className="sticky top-0 z-10 -mx-1 mb-1 flex flex-wrap gap-1 bg-bg/95 px-1 py-1 backdrop-blur" aria-label="Buchstaben">
              {letters.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => anchors.current.get(l)?.scrollIntoView({ block: 'start', behavior: 'smooth' })}
                  className="h-8 min-w-8 rounded-lg bg-surface2 px-1 text-xs font-semibold"
                >
                  {l}
                </button>
              ))}
            </div>
          )}
          <div className="rounded-2xl border border-line bg-surface p-1">
            {ter.map((e, i) => {
              const l = initial(e.name);
              const first = i === 0 || initial(ter[i - 1]!.name) !== l;
              return (
                <div
                  key={e.id}
                  ref={
                    first
                      ? (el) => {
                          if (el) anchors.current.set(l, el);
                        }
                      : undefined
                  }
                  className="scroll-mt-12"
                >
                  {first && <div className="px-2 pt-2 text-xs font-bold text-accent">{l}</div>}
                  <EntryRow e={e} onOpen={() => nav.openEntry(e.id)} testLabel={isEntryTest(e, settings)} />
                </div>
              );
            })}
          </div>
        </Section>
      )}

      {!sym.length && !ter.length && <p className="mt-6 text-center text-sm text-muted">Kein Eintrag gefunden.</p>}
    </div>
  );
}

/* ───────────────────────── Eintrag ───────────────────────── */

export function EntryPage({ id, onClose }: { id: string; onClose: () => void }) {
  const nav = useKnowledgeNav();
  const { settings } = useApp();
  const e = entryById(id);
  if (!e) return null;
  const skills = skillsOfEntry(e).filter((s) => !isSkillHidden(s, settings));
  const cards = cardsOfEntry(e);
  const related = (e.related ?? []).map(entryById).filter((x): x is GlossaryEntry => !!x && !isEntryHidden(x, settings));
  return (
    <div className="flex h-full flex-col">
      <PageHeader title={e.name} sub={`Lexikon · ${e.kind === 'symbol' ? 'Symbol' : 'Begriff'} · ${areaTitle(e.moduleId)}`} onClose={onClose} />
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8" data-testid="entry-page">
        {e.display && (
          <div className="mt-4 flex justify-center rounded-2xl bg-surface2 py-5">
            <MathStatic latex={e.display} display fit className="!text-2xl" />
          </div>
        )}
        <h2 className="mt-4 text-xl font-semibold">
          {e.name} {isEntryTest(e, settings) && <Chip tone="warn">Test</Chip>}
        </h2>
        {e.speak && <p className="mt-1 text-sm italic text-muted">Gesprochen: „{e.speak}“</p>}
        <p className="mt-3 text-[15px] leading-relaxed">
          <RichText text={e.meaning} />
        </p>
        {e.example && (
          <div className="mt-3 rounded-xl border border-ok/30 bg-ok/5 p-3 text-sm">
            <b>Beispiel:</b> <RichText text={e.example} />
          </div>
        )}
        {e.counterExample && (
          <div className="mt-2 rounded-xl border border-line bg-surface p-3 text-sm">
            <b>Gegenbeispiel:</b> <RichText text={e.counterExample} />
          </div>
        )}
        {e.confusion && (
          <div className="mt-2 rounded-xl border border-warn/40 bg-warn/10 p-3 text-sm">
            <b>Verwechslungsgefahr:</b> <RichText text={e.confusion} />
          </div>
        )}
        {skills.length > 0 && (
          <Section title="Skills">
            <div className="flex flex-col gap-1">
              {skills.map((s) => (
                <button
                  key={s}
                  type="button"
                  data-skill-link={s}
                  onClick={() => nav.openSkillPage(s)}
                  className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3 text-left text-sm"
                >
                  <span className="min-w-0 truncate">{registry.skill(s)?.title}</span>
                  {STATUS_CHIP[statusOf(s, settings)]}
                </button>
              ))}
            </div>
          </Section>
        )}
        {cards.length > 0 && (
          <Section title="Wissenskarten">
            <div className="flex flex-wrap gap-2">
              {cards.map((l) => (
                <Button key={l.id} tone="ghost" className="!min-h-11 text-sm" onClick={() => nav.openLaw(l.id)}>
                  {l.code} {l.title}
                </Button>
              ))}
            </div>
          </Section>
        )}
        {(e.labs ?? []).length > 0 && (
          <Section title="Labs">
            <div className="flex flex-wrap gap-2">
              {(e.labs ?? []).map((l) => (
                <Button key={l} tone="ghost" className="!min-h-11 text-sm" onClick={() => nav.openLab(l)}>
                  🔬 {registry.lab(l)?.title ?? l}
                </Button>
              ))}
            </div>
          </Section>
        )}
        {related.length > 0 && (
          <Section title="Verwandt">
            <div className="rounded-2xl border border-line bg-surface p-1">
              {related.map((r) => (
                <EntryRow key={r.id} e={r} onOpen={() => nav.openEntry(r.id)} />
              ))}
            </div>
          </Section>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────── Skill ───────────────────────── */

const SIZE_CHOICES = [
  [undefined, 'Automatisch', 'Klein, bis es sitzt. Danach ist etwa jede vierte Aufgabe groß.'],
  ['small', 'Nur klein', 'Es kommen nie große Zahlen.'],
  ['big', 'Groß', 'Immer große Zahlen, die ohne Rechner glatt aufgehen.'],
  ['shop', 'Werkstatt', 'Immer krumme Werte mit Einheit, erst überschlagen, dann Rechner.'],
] as const;

/** „Anpassen“: Zahlengröße dieses Skills von Hand wählen. */
function SizePicker({ id }: { id: SkillId }) {
  const { settings, updateField } = useApp();
  const offers = offeredSizes(id, settings);
  if (!offers.length || settings.bigNumbers === false) return null;
  const pin = sizesOf(settings.field, id).pin;
  const choices = SIZE_CHOICES.filter(([v]) => v === undefined || v === 'small' || offers.includes(v));
  return (
    <details className="mt-3 rounded-2xl border border-line bg-surface p-3" data-testid="size-picker">
      <summary className="cursor-pointer text-[15px] font-medium">
        Anpassen <span className="text-sm font-normal text-muted">· Zahlen: {choices.find(([v]) => v === pin)?.[1]}</span>
      </summary>
      <div className="mt-2 grid grid-cols-2 gap-2" role="group" aria-label="Zahlengröße">
        {choices.map(([v, label]) => (
          <button key={label} type="button" aria-pressed={pin === v} onClick={() => void updateField((f) => pinSize(f, id, v))} className={`min-h-11 rounded-xl border px-2 text-sm ${pin === v ? 'border-accent bg-accent/10 font-medium text-accent' : 'border-line'}`}>
            {label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted">{choices.find(([v]) => v === pin)?.[2]}</p>
    </details>
  );
}

export function SkillPage({ id, onClose }: { id: SkillId; onClose: () => void }) {
  const nav = useKnowledgeNav();
  const { settings } = useApp();
  const s = registry.skill(id);
  if (!s) return null;
  const { terms: t, symbols: y } = entriesForSkill(id);
  const laws = registry.allLaws().filter((l) => l.skills.includes(id));
  const labs = registry.modules().flatMap((m) => m.labs.filter((l) => l.skills.includes(id)));
  const st = statusOf(id, settings);
  return (
    <div className="flex h-full flex-col">
      <PageHeader title={s.title} sub={`Skill · ${areaTitle(s.moduleId)}`} onClose={onClose} />
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8" data-testid="skill-page">
        <div className="mt-4 flex items-center gap-2">
          {STATUS_CHIP[st]} {s.track === 'engineering' && <Chip>Ingenieur</Chip>}
        </div>
        <h2 className="mt-2 text-xl font-semibold">{s.title}</h2>
        <p className="mt-2 text-[15px]">
          <b>Danach kannst du:</b> <RichText text={s.canDo} />
        </p>
        {practiceUse(id) && (
          <p className="mt-2 rounded-xl border border-violet/30 bg-violet/5 px-3 py-2 text-sm" data-testid="skill-use">
            <b className="text-violet">Wofür brauchst du das?</b> {practiceUse(id)}
          </p>
        )}
        {sheetsAround(id).map((sh) => (
          <Button key={sh.id} tone="ghost" className="mt-3 w-full" onClick={() => nav.openSheet(sh.id, sectionForSkill(sh, id)?.id)}>
            {sh.icon} Themenkarte: {sh.title}
          </Button>
        ))}
        {st !== 'off' && (
          <Button className="mt-4 w-full" onClick={() => nav.practiceSkill(id)}>
            {st === 'test' ? 'Üben (Test – nicht gewertet)' : 'Üben'}
          </Button>
        )}
        {st !== 'off' && <SizePicker id={id} />}
        {s.prerequisites.length > 0 && (
          <Section title="Voraussetzungen">
            <div className="flex flex-col gap-1">
              {s.prerequisites.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => nav.openSkillPage(p)}
                  className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3 text-left text-sm"
                >
                  <span className="min-w-0 truncate">{registry.skill(p)?.title ?? p}</span>
                  {STATUS_CHIP[statusOf(p, settings)]}
                </button>
              ))}
            </div>
          </Section>
        )}
        {t.length > 0 && (
          <Section title={`Begriffe (${t.length})`}>
            <div className="rounded-2xl border border-line bg-surface p-1">
              {t.map((e) => (
                <EntryRow key={e.id} e={e} onOpen={() => nav.openEntry(e.id)} />
              ))}
            </div>
          </Section>
        )}
        {y.length > 0 && (
          <Section title={`Symbole (${y.length})`}>
            <div className="flex flex-wrap gap-2">
              {y.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  data-entry={e.id}
                  onClick={() => nav.openEntry(e.id)}
                  className="flex min-h-11 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-sm"
                  aria-label={e.name}
                >
                  <MathStatic latex={e.display ?? ''} />
                  <span className="text-xs text-muted">{e.name}</span>
                </button>
              ))}
            </div>
          </Section>
        )}
        {laws.length > 0 && (
          <Section title="Wissenskarten">
            <div className="flex flex-col gap-1">
              {laws.map((l) => (
                <button key={l.id} type="button" onClick={() => nav.openLaw(l.id)} className="flex min-h-11 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-left text-sm">
                  <span className="w-10 shrink-0 font-mono text-xs text-accent">{l.code}</span>
                  <span className="min-w-0 flex-1 truncate">{l.title}</span>
                </button>
              ))}
            </div>
          </Section>
        )}
        {labs.length > 0 && (
          <Section title="Labs">
            <div className="flex flex-wrap gap-2">
              {labs.map((l) => (
                <Button key={l.id} tone="ghost" className="!min-h-11 text-sm" onClick={() => nav.openLab(l.id)}>
                  🔬 {l.title}
                </Button>
              ))}
            </div>
          </Section>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────── Bereich ───────────────────────── */

export function AreaPage({ id, onClose }: { id: ModuleId; onClose: () => void }) {
  const nav = useKnowledgeNav();
  const { settings } = useApp();
  const m = registry.module(id);
  if (!m) return null;
  const skills = registry.topologicalSkills().filter((s) => registry.skill(s)?.moduleId === id && !isSkillHidden(s, settings));
  const own = allEntries().filter((e) => e.moduleId === id && !isEntryHidden(e, settings));
  return (
    <div className="flex h-full flex-col">
      <PageHeader title={m.manifest.title} sub="Bereich" onClose={onClose} />
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8" data-testid="area-page">
        <p className="mt-4 text-[15px]">{m.manifest.description}</p>
        <Section title={`Skills in Lernreihenfolge (${skills.length})`}>
          <div className="flex flex-col gap-1">
            {skills.map((s) => (
              <button
                key={s}
                type="button"
                data-skill-link={s}
                onClick={() => nav.openSkillPage(s)}
                className="flex min-h-12 items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3 text-left text-sm"
              >
                <span className="min-w-0">{registry.skill(s)?.title}</span>
                {STATUS_CHIP[statusOf(s, settings)]}
              </button>
            ))}
          </div>
        </Section>
        {own.length > 0 && (
          <Section title={`Lexikon dieses Bereichs (${own.length})`}>
            <div className="rounded-2xl border border-line bg-surface p-1">
              {[...symbols(own), ...terms(own)].map((e) => (
                <EntryRow key={e.id} e={e} onOpen={() => nav.openEntry(e.id)} testLabel={isEntryTest(e, settings)} />
              ))}
            </div>
          </Section>
        )}
      </div>
    </div>
  );
}
