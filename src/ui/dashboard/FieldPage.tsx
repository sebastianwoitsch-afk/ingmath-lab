/** Lernfeld-Seite: drei Ringe, ein nächster Schritt, Feldrunde und die ganze Liste nach Skill. */
import { crestLevel, crestOf, districtById, hasCrest } from '@core/city';
import type { ModuleId } from '@core/ids';
import type { PlannedItem } from '@core/learning/types';
import { useMemo, useState } from 'react';
import { useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { SIZE_NAME, fieldRound, fieldView, type FieldCell, type FieldRing } from '../../app/services/field';
import { SchemeSheet } from '../city/SchemeSheet';
import { useKnowledgeNav } from '../knowledge/nav';
import { Button, Chip } from '../primitives';

const NEXT_TASKS = 3;
const ROUNDS = [3, 5, 10] as const;
/** Große Aufgaben brauchen gut eine Minute, kleine etwas weniger. */
const minutes = (c: FieldCell): number => (c.kind === 'help' ? 2 : c.size === 'shop' ? 5 : c.size === 'big' ? 4 : 3);

function Ring({ ring, label, color, testId }: { ring: FieldRing; label: string; color: string; testId: string }) {
  const part = ring.total ? ring.done / ring.total : 0;
  const len = 2 * Math.PI * 26;
  return (
    <figure className="flex flex-col items-center" data-testid={testId}>
      <svg viewBox="0 0 64 64" className="h-20 w-20" role="img" aria-label={`${label}: ${ring.done} von ${ring.total}`}>
        <circle cx={32} cy={32} r={26} fill="none" stroke="var(--c-surface2)" strokeWidth={7} />
        {part > 0 && <circle cx={32} cy={32} r={26} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeDasharray={`${Math.max(0.01, part) * len} ${len}`} transform="rotate(-90 32 32)" />}
        <text x={32} y={31} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--c-text)">
          {ring.done}
        </text>
        <text x={32} y={43} textAnchor="middle" fontSize={9} fill="var(--c-muted)">
          von {ring.total}
        </text>
      </svg>
      <figcaption className="mt-1 text-xs text-muted">{label}</figcaption>
    </figure>
  );
}

const cellTitle = (c: FieldCell): string => {
  const skill = registry.skill(c.skillId)?.title ?? '';
  return c.kind === 'calc' ? `${skill}, ${c.size === 'shop' ? 'Werkstattzahlen' : SIZE_NAME[c.size!]}` : c.kind === 'help' ? `Hilfe ausprobieren: ${c.label}` : `Denkfehler durchschauen: ${c.label}`;
};
const cellWhy = (c: FieldCell): string =>
  c.kind === 'help'
    ? 'Einmal mit Beispielzahlen durchrechnen. Danach weißt du, wann sie dir Arbeit spart.'
    : c.kind === 'bug'
      ? 'Kurze Fragen, in denen genau dieser Fehler lockt.'
      : c.size === 'big'
        ? 'Alles geht glatt auf, auch ohne Rechner. Erst schätzen, dann rechnen.'
        : c.size === 'shop'
          ? 'Krumme Werte aus der Praxis. Erst überschlagen, dann der Rechner.'
          : 'Kleine Zahlen, damit du dich ganz auf den Weg konzentrierst.';

export function FieldPage({ id, onClose }: { id: ModuleId; onClose: () => void }) {
  const nav = useKnowledgeNav();
  const { settings, states, city, cityWorld: world } = useApp();
  const view = useMemo(() => fieldView(id, settings, states, city), [id, settings, states, city]);
  const [all, setAll] = useState(false);
  const [scheme, setScheme] = useState<string>();
  const title = registry.module(id)?.manifest.title ?? '';
  const next = view.open[0];
  const level = crestLevel(city, id);
  const crest = city && hasCrest(id) ? crestOf(city, world, id) : undefined;
  const run = (items: readonly PlannedItem[]) => nav.startItems(items);
  const open = (c: FieldCell, count: number) => {
    const s = c.start(count);
    if (s.kind === 'help') setScheme(s.scheme);
    else run(s.items);
  };
  return (
    <div className="flex h-full flex-col">
      <header className="flex shrink-0 items-center gap-3 border-b border-line px-3 py-2">
        <button type="button" onClick={onClose} aria-label="Schließen" className="flex h-11 w-11 items-center justify-center rounded-xl text-xl text-muted">
          ✕
        </button>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[15px] font-semibold">{title}</div>
          <div className="truncate text-xs text-muted">
            Lernfeld{city && ` · ${districtById(id)?.name}`}
            {level && ` · Wappen in ${level === 'silver' ? 'Silber' : 'Bronze'}`}
          </div>
        </div>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8" data-testid="field-page">
        {view.skills.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-line p-4 text-sm" data-testid="field-empty">
            <p>Aus diesem Feld übst du noch nichts täglich. Hier zählt nur, was du selbst in die tägliche Übung nimmst.</p>
            <Button tone="ghost" className="mt-3 w-full" onClick={() => nav.openArea(id)}>
              Skills ansehen und ausprobieren
            </Button>
          </div>
        ) : (
          <>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <Ring ring={view.calc} label="Rechnungen" color="var(--c-accent)" testId="ring-calc" />
              <Ring ring={view.help} label="Hilfen" color="var(--c-violet)" testId="ring-help" />
              <Ring ring={view.bug} label="Denkfehler" color="var(--c-ok)" testId="ring-bug" />
            </div>
            <p className="mt-2 text-center text-xs text-muted">Zählt nur Skills, die du übst: {view.skills.length} von {registry.module(id)!.skills.length}.</p>

            {next ? (
              <section className="mt-4 rounded-2xl border border-accent/50 bg-accent/5 p-3" data-testid="field-next">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">Als Nächstes</h2>
                <p className="mt-1 text-[15px] font-semibold">{cellTitle(next)}</p>
                <p className="mt-0.5 text-sm text-muted">{cellWhy(next)}</p>
                <Button className="mt-3 w-full" onClick={() => open(next, NEXT_TASKS)} data-testid="field-start">
                  {next.kind === 'help' ? 'Hilfe öffnen' : `${NEXT_TASKS} Aufgaben starten`} · ca. {minutes(next)} Min.
                </Button>
              </section>
            ) : (
              <section className="mt-4 rounded-2xl border border-ok/40 bg-ok/5 p-3 text-sm" data-testid="field-done">
                <b className="text-ok">Alle drei Ringe sind voll.</b> Nimmst du einen weiteren Skill in die tägliche Übung, geht es hier weiter. Bis dahin hält eine Feldrunde alles wach.
              </section>
            )}

            <section className="mt-4 rounded-2xl border border-line bg-surface p-3">
              <h2 className="text-[15px] font-semibold">Feldrunde</h2>
              <p className="mt-0.5 text-sm text-muted">Gemischte Aufgaben, die offene Lücken füllen. Zählt als freies Üben, deine tägliche Übung wird dadurch nicht länger.</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {ROUNDS.map((n) => (
                  <Button key={n} tone="ghost" onClick={() => run(fieldRound(view, n))} data-testid={`field-round-${n}`}>
                    {n} Aufgaben
                  </Button>
                ))}
              </div>
            </section>

            {crest && level !== 'silver' && (
              <p className="mt-3 rounded-2xl border border-line px-3 py-2 text-sm text-muted" data-testid="field-crest">
                🛡️ {level ? `Wappen in Silber: Bei ${crest.helped} von ${crest.helpable} Skills hast du schon eine Hilfe benutzt.${crest.helpable < 5 ? ' Dafür brauchst du mindestens 5 geübte Skills.' : ''}` : `Wappen in Bronze: Große Zahlen haben bei ${Math.min(5, crest.big)} von 5 Skills geklappt.`}
              </p>
            )}

            <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="mt-3 flex min-h-12 w-full items-center justify-between rounded-2xl border border-line bg-surface px-3 text-[15px] font-medium active:bg-surface2" data-testid="field-all">
              Alle ansehen <span className="text-muted">{all ? '▴' : '▾'}</span>
            </button>
            {all && (
              <div className="mt-2 space-y-2" data-testid="field-list">
                {view.skills.map((s) => (
                  <section key={s.id} className="rounded-2xl border border-line bg-surface p-3">
                    <button type="button" onClick={() => nav.openSkillPage(s.id)} className="flex min-h-9 w-full items-center justify-between gap-2 text-left text-sm font-semibold">
                      {s.title}
                      <span className="text-muted">›</span>
                    </button>
                    <ul className="mt-1 space-y-1">
                      {s.cells.map((c) => (
                        <li key={c.id}>
                          <button type="button" onClick={() => open(c, NEXT_TASKS)} className="flex min-h-10 w-full items-center gap-2 rounded-xl px-2 text-left text-sm active:bg-surface2" data-cell={c.id}>
                            <span className={`w-5 shrink-0 text-center ${c.done >= c.total ? 'text-ok' : 'text-muted'}`}>{c.done >= c.total ? '✓' : '○'}</span>
                            <span className="min-w-0 flex-1">{c.label}</span>
                            <Chip tone={c.done >= c.total ? 'ok' : 'muted'}>{c.kind === 'help' ? (c.done ? 'benutzt' : 'neu') : c.kind === 'bug' ? (c.done === 0 ? 'offen' : c.done < c.total ? 'klein ✓' : 'auch groß') : `${c.done} von ${c.total}`}</Chip>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            )}
          </>
        )}
      </div>
      {scheme && <SchemeSheet id={scheme} onClose={() => setScheme(undefined)} />}
    </div>
  );
}

/** Karte im Dashboard und in Themenkarten: öffnet das Lernfeld. */
export function FieldCard({ id, className = '' }: { id: ModuleId; className?: string }) {
  const nav = useKnowledgeNav();
  const { settings, states, city } = useApp();
  const v = useMemo(() => fieldView(id, settings, states, city), [id, settings, states, city]);
  const sum = [v.calc, v.help, v.bug].reduce((r, x) => ({ done: r.done + x.done, total: r.total + x.total }), { done: 0, total: 0 });
  return (
    <button type="button" onClick={() => nav.openField(id)} className={`flex w-full items-center gap-3 rounded-2xl border border-line bg-surface p-3 text-left active:bg-surface2 ${className}`} data-testid={`field-card-${id}`}>
      <span className="text-2xl" aria-hidden>
        🎯
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-medium">Lernfeld {registry.module(id)?.manifest.title}</span>
        <span className="block text-xs text-muted">{v.skills.length === 0 ? 'Noch kein Skill in der täglichen Übung' : v.open[0] ? `Als Nächstes: ${cellTitle(v.open[0])}` : 'Alle drei Ringe sind voll'}</span>
      </span>
      {sum.total > 0 && <span className="shrink-0 text-sm tabular-nums text-muted">{Math.round((100 * sum.done) / sum.total)} % ›</span>}
    </button>
  );
}
