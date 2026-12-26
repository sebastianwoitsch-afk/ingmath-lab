/**
 * Mini-Lektion, wenn dasselbe Fehlermuster in 14 Tagen dreimal auftritt – oder als kurzer
 * Fehler-Check (variant „quick“) direkt nach dem ersten Auftreten in einer Sitzung.
 */
import { useMemo } from 'react';
import { negatedLaw } from '@core/cas/verdict';
import type { BugPatternId } from '@core/ids';
import { bugContext } from '@core/knowledge/claim-context';
import { counterexampleForPattern } from '@core/knowledge/verify';
import { registry } from '../../app/registry';
import { CounterexampleView } from '../feedback/StepFeedback';
import { MathStatic, RichText } from '../math/MathStatic';
import { Button, SectionTitle } from '../primitives';
import { useKnowledgeNav } from './nav';

export function MiniLesson({ patternId, count, onContinue, variant = 'lesson' }: { patternId: BugPatternId; count: number; onContinue: (practice: boolean) => void; variant?: 'lesson' | 'quick' }) {
  const quick = variant === 'quick';
  const nav = useKnowledgeNav();
  const pattern = registry.bugPattern(patternId)!;
  const law = registry.lawsForBug(patternId)[0];
  const ce = useMemo(() => counterexampleForPattern(pattern), [pattern]);

  return (
    <div className="h-full overflow-y-auto px-4 pb-8">
      <div className="mt-4 rounded-2xl border border-warn/40 bg-warn/5 p-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-warn">{quick ? 'Fehler-Check · 1 Minute' : 'Mini-Lektion · 2 Minuten'}</div>
        <div className="mt-1 text-xl font-semibold">{pattern.title}</div>
        <p className="mt-1 text-sm text-muted">
          {quick ? 'Dieser Fehler ist dir gerade passiert. Ein Blick darauf jetzt spart dir später viele falsche Rechnungen.' : `Dieser Fehler ist dir in den letzten 14 Tagen ${count}× passiert. Schauen wir ihn uns einmal richtig an.`}
        </p>
      </div>

      <SectionTitle>1 · Die falsche Regel im Kopf</SectionTitle>
      <div className="rounded-2xl border border-bad/30 bg-bad/5 p-3">
      {bugContext(pattern.id) && (
        <p className="mb-2 text-sm">
          <RichText text={bugContext(pattern.id)!} />
        </p>
      )}
        <MathStatic latex={negatedLaw(pattern.wrongLaw)} className="!text-xl" />
        {ce && <CounterexampleView ce={ce} labels={['nach der richtigen Rechnung', 'nach der falschen Regel']} />}
      </div>

      <SectionTitle>2 · Was stattdessen gilt – und warum</SectionTitle>
      <div className="rounded-2xl border border-ok/30 bg-ok/5 p-3">
        <MathStatic latex={pattern.correctLaw} className="!text-xl text-ok" />
        <p className="mt-1 text-sm">{pattern.misconception}</p>
        {law?.derivation && <p className="mt-2 text-sm text-muted">Warum: {law.derivation.idea}</p>}
        {law?.mnemonics[0] && <p className="mt-2 rounded-xl bg-surface2 px-3 py-2 text-sm">Merke: {law.mnemonics[0].text}</p>}
      </div>

      <div className="mt-3 grid gap-2">
        {law && (
          <Button tone="ghost" onClick={() => nav.openLaw(law.id)}>
            Ganze Wissenskarte {law.code} öffnen
          </Button>
        )}
        {law?.visual && (
          <Button tone="ghost" onClick={() => nav.openLab(law.visual!)}>
            ◇ Im Lab ansehen: {registry.lab(law.visual)?.title}
          </Button>
        )}
      </div>

      <SectionTitle>3 · Gegen den Fehler üben</SectionTitle>
      <p className="px-1 text-sm text-muted">
        {quick
          ? 'Eine ähnliche Aufgabe gleich hinterher – so ersetzt die richtige Regel die falsche. Der Fehler kommt außerdem in deinen nächsten Wiederholungen dran.'
          : 'Drei Kontrastaufgaben: eine Fehlersuche, eine Blitzfrage mit genau diesem Fehler als Falle und eine Rechenaufgabe.'}
      </p>
      <Button className="mt-3 w-full" onClick={() => onContinue(true)}>
        {quick ? 'Ähnliche Aufgabe jetzt' : 'Kontrastaufgaben einfügen'}
      </Button>
      <Button tone="quiet" className="mt-1 w-full" onClick={() => onContinue(false)}>
        Ohne weiter
      </Button>
    </div>
  );
}
