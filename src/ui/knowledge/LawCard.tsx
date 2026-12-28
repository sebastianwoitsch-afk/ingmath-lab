/**
 * Wissenskarte: Aussage · Gilt für · Warum · Wie · Eselsbrücken · Typische Fehler · Herkunft & Folgerungen.
 * Die Gegenbeweise zu den Fehlern rechnet die Engine live aus.
 */
import { useMemo } from 'react';
import { SwipeArea } from '../nav/swipe';
import { negatedLaw } from '@core/cas/verdict';
import type { LawId } from '@core/ids';
import { bugContext } from '@core/knowledge/claim-context';
import { counterexampleForPattern, isDerivable } from '@core/knowledge/verify';
import type { Law } from '@core/knowledge/types';
import { registry } from '../../app/registry';
import { useApp } from '../../app/context';
import { CounterexampleView } from '../feedback/StepFeedback';
import { MathStatic, RichText } from '../math/MathStatic';
import { Button, Chip, SectionTitle } from '../primitives';
import { pinKey } from '../../app/services/personal';
import { useKnowledgeNav } from './nav';
import { OwnNoteEditor, PinButton } from './Personal';

/** Verbindet Herleitungsschritte: „=“ zwischen Termen, „⇔“ zwischen Aussagen (Gleichungen, Ungleichungen, ∨, ∧). */
export const stepJoin = (latex: string): string => {
  // Relationen innerhalb von P(…) gehören zum Ereignis, nicht zur Zeile
  const outer = latex.replace(/P\\left\(.*?\\right\)|P\([^)]*\)/g, 'P');
  return /(^|[^\\])(=|<|>)|\\(le|ge|leq|geq|lor|land|iff|ne|neq|lt|gt)(?![a-zA-Z])/.test(outer) ? '\\Leftrightarrow\\;' : '=';
};

export const KIND_LABEL = { definition: 'Definition', law: 'Grundgesetz', consequence: 'Folgerung', shortcut: 'Abkürzung' } as const;
const MNEMONIC_ICON = { reim: '♪', satz: '❝', bild: '◐', muster: '⟲', probe: '🔢' } as const;

function LawLink({ id }: { id: LawId }) {
  const nav = useKnowledgeNav();
  const l = registry.law(id);
  if (!l) return null;
  return (
    <button type="button" onClick={() => nav.openLaw(id)} className="text-left">
      <Chip tone="accent">
        {l.code} {l.title}
      </Chip>
    </button>
  );
}

function Pitfall({ patternId }: { patternId: Law['pitfalls'][number] }) {
  const p = registry.bugPattern(patternId);
  const ce = useMemo(() => (p ? counterexampleForPattern(p) : undefined), [p]);
  if (!p) return null;
  return (
    <div className="rounded-xl border border-bad/30 bg-bad/5 p-3 text-sm">
      <div className="font-semibold text-bad">{p.title}</div>
      {bugContext(p.id) && (
        <p className="text-muted">
          <RichText text={bugContext(p.id)!} />
        </p>
      )}
      <MathStatic latex={negatedLaw(p.wrongLaw)} />
      <p className="text-muted">{p.misconception}</p>
      {ce && <CounterexampleView ce={ce} labels={['nach der richtigen Rechnung', 'nach der falschen Regel']} />}
    </div>
  );
}

/** Abkürzung: wann sie greift, kurzer und langer Weg am selben Beispiel, welche Karten sie ersetzt. */
function ShortcutSection({ law }: { law: Law }) {
  const r = law.replaces!;
  const way = (lines: readonly string[], tone: string, label: string) => (
    <div className={`min-w-0 flex-1 rounded-2xl border p-3 ${tone}`}>
      <div className="mb-1 text-xs font-semibold">{label}</div>
      <ol className="space-y-1">
        {lines.map((l, i) => (
          <li key={i} className="overflow-x-auto">
            <MathStatic latex={l} fit />
          </li>
        ))}
      </ol>
    </div>
  );
  return (
    <>
      <SectionTitle>⚡ Abkürzung</SectionTitle>
      <p className="px-1 text-[15px]">
        <span className="font-semibold">Greift, wenn: </span>
        {r.when}
      </p>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        {way(r.shortWay, 'border-ok/40 bg-ok/5', `Kurz: ${r.shortWay.length} Zeilen`)}
        {way(r.longWay, 'border-line bg-surface', `Lang: ${r.longWay.length} Zeilen`)}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span className="text-xs text-muted">ersetzt</span>
        {r.lawIds.map((id) => (
          <LawLink key={id} id={id} />
        ))}
      </div>
    </>
  );
}

export function LawCard({ law, onClose, onStep }: { law: Law; onClose: () => void; onStep?: (dir: -1 | 1) => void }) {
  const nav = useKnowledgeNav();
  const { states } = useApp();
  const consequences = registry.consequencesOf(law.id);
  const shortcuts = registry.allLaws().filter((l) => l.id !== law.id && l.replaces?.lawIds.includes(law.id));
  const skill = law.skills[0];

  return (
    <SwipeArea className="flex h-full flex-col bg-bg">
      <header className="flex shrink-0 items-center gap-2 border-b border-line px-3 py-2">
        <button type="button" onClick={onClose} aria-label="Karte schließen" className="flex h-11 w-11 items-center justify-center rounded-xl text-xl text-muted">
          ←
        </button>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">
            {law.code} · {law.title}
          </div>
          <div className="text-xs text-muted">{KIND_LABEL[law.kind]}</div>
        </div>
        <PinButton pin={pinKey('law', law.id)} className="ml-auto" />
        {onStep && (
          <div className="flex">
            <button type="button" data-swipe="prev" onClick={() => onStep(-1)} aria-label="Vorige Karte" className="flex h-11 w-10 items-center justify-center rounded-xl text-lg text-muted">
              ‹
            </button>
            <button type="button" data-swipe="next" onClick={() => onStep(1)} aria-label="Nächste Karte" className="flex h-11 w-10 items-center justify-center rounded-xl text-lg text-muted">
              ›
            </button>
          </div>
        )}
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-10">
        <div className="mt-4 rounded-2xl border border-accent/30 bg-accent/5 p-4 text-center">
          <MathStatic latex={law.statement} className="!text-2xl" display fit />
          <p className="mt-2 text-sm text-muted">Gilt für: {law.conditionsText}</p>
        </div>

        {law.replaces && <ShortcutSection law={law} />}

        {law.derivation && (
          <>
            <SectionTitle>Warum</SectionTitle>
            <p className="px-1 text-[15px]">{law.derivation.idea}</p>
            <ol className="mt-2 space-y-1 rounded-2xl border border-line bg-surface p-3">
              {law.derivation.steps.map((s, i) => (
                <li key={i} className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <MathStatic latex={(i === 0 ? '' : stepJoin(s.latex)) + s.latex} />
                  <span className="text-xs text-muted">
                    {s.because}
                    {s.lawId && <span className="ml-1 text-accent">({registry.law(s.lawId)?.code})</span>}
                  </span>
                </li>
              ))}
            </ol>
            {isDerivable(law) && (
              <Button tone="ghost" className="mt-2 w-full" onClick={() => nav.openDerivation(law.id)}>
                ✍ Selbst herleiten
              </Button>
            )}
          </>
        )}

        <SectionTitle>Wie</SectionTitle>
        <ol className="list-decimal space-y-1 pl-6 text-[15px]">
          {law.howTo.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ol>

        <SectionTitle>Eselsbrücken</SectionTitle>
        <ul className="space-y-2">
          {law.mnemonics.map((m) => (
            <li key={m.text} className="rounded-xl bg-surface2 px-3 py-2">
              <span className="mr-2 text-warn">{MNEMONIC_ICON[m.type]}</span>
              {m.text}
              {m.caveat && <div className="mt-0.5 text-xs text-muted">Achtung: {m.caveat}</div>}
            </li>
          ))}
        </ul>

        <OwnNoteEditor key={law.id} lawId={law.id} />

        <SectionTitle>Typische Fehler</SectionTitle>
        <div className="space-y-2">
          {law.pitfalls.map((p) => (
            <Pitfall key={p} patternId={p} />
          ))}
          {law.mistakes?.map((m) => (
            <div key={m} className="rounded-xl border border-bad/30 bg-bad/5 p-3 text-sm">
              {m}
            </div>
          ))}
        </div>

        {shortcuts.length > 0 && (
          <>
            <SectionTitle>⚡ Abkürzung</SectionTitle>
            <div className="flex flex-wrap gap-1.5">
              {shortcuts.map((l) => (
                <LawLink key={l.id} id={l.id} />
              ))}
            </div>
          </>
        )}

        {(law.derivedFrom.length > 0 || consequences.length > 0) && (
          <>
            <SectionTitle>Zusammenhänge</SectionTitle>
            {law.derivedFrom.length > 0 && (
              <div className="mb-2">
                <div className="mb-1 text-xs text-muted">folgt aus</div>
                <div className="flex flex-wrap gap-1.5">
                  {law.derivedFrom.map((id) => (
                    <LawLink key={id} id={id} />
                  ))}
                </div>
              </div>
            )}
            {consequences.length > 0 && (
              <div>
                <div className="mb-1 text-xs text-muted">daraus folgt</div>
                <div className="flex flex-wrap gap-1.5">
                  {consequences.map((l) => (
                    <LawLink key={l.id} id={l.id} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {law.outlook && (
          <>
            <SectionTitle>Wofür du es später brauchst</SectionTitle>
            <ul className="list-disc space-y-1 pl-6 text-sm text-muted">
              {law.outlook.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </>
        )}

        <div className="mt-6 grid gap-2">
          {law.visual && (
            <Button tone="ghost" onClick={() => nav.openLab(law.visual!)}>
              ◇ Im Lab ansehen: {registry.lab(law.visual)?.title}
            </Button>
          )}
          {skill && registry.generatorsFor(skill).length > 0 && (
            <Button onClick={() => nav.practiceSkill(skill)}>
              Üben: {registry.skill(skill)?.title}
              {states.has(skill) ? '' : ' (neu)'}
            </Button>
          )}
        </div>
      </div>
    </SwipeArea>
  );
}
