/**
 * Themenkarte als eigene Ebene: Kopf mit Titel und Lesezeit, Inhaltsverzeichnis, aufklappbare
 * Abschnitte. Optional springt sie direkt zu einem Abschnitt; unten „Zur ersten Aufgabe“, wenn
 * sie vor dem Üben geöffnet wurde.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { TopicSheet } from '@core/knowledge/sheet';
import { hasField } from '../../app/services/field';
import { FieldCard } from '../dashboard/FieldPage';
import { Button } from '../primitives';
import { useApp } from '../../app/context';
import { isSheetSeen, withSheetSeen } from '../../app/services/sheets';
import { SheetBlockView } from './SheetBlocks';
import { QuizDock } from './SheetQuiz';
import { BaseCards, MoreCards } from './SheetMore';
import { SheetText } from './SheetText';

export function SheetScreen({ sheet, section, onClose, continueLabel }: { sheet: TopicSheet; section?: string; onClose: () => void; continueLabel?: string }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [dock, setDock] = useState<HTMLDivElement | null>(null);
  const quiz = useMemo(() => ({ dock, moduleId: sheet.moduleId }), [dock, sheet.moduleId]);
  const { settings, saveSettings } = useApp();
  // Geöffnet = gesehen: keine Pflichtkarte mehr, kein „neu“ in Wissen
  useEffect(() => {
    if (!isSheetSeen(settings, sheet.id)) void saveSettings(withSheetSeen(settings, sheet.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheet.id]);
  const jump = (id: string) => {
    const el = scroller.current?.querySelector<HTMLElement>(`[data-section="${id}"]`);
    if (el && scroller.current) {
      (el as HTMLDetailsElement).open = true;
      scroller.current.scrollTo({ top: el.offsetTop - 8 });
    }
  };
  useEffect(() => {
    if (section) requestAnimationFrame(() => jump(section));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section]);

  return (
    <div className="flex h-full flex-col" data-testid="sheet-screen">
      <header className="flex shrink-0 items-center gap-2 border-b border-line px-2 pb-2 pt-[max(env(safe-area-inset-top),8px)]">
        <button type="button" onClick={onClose} aria-label="Themenkarte schließen" className="flex h-11 w-11 items-center justify-center rounded-xl text-xl text-muted">
          ✕
        </button>
        <div className="min-w-0 flex-1">
          <div className="text-xs text-muted">Themenkarte · ca. {sheet.minutes} Min.</div>
          <h2 className="text-lg font-semibold leading-snug">
            {sheet.icon} {sheet.title}
          </h2>
        </div>
      </header>
      <div ref={scroller} className="relative min-h-0 flex-1 overflow-y-auto px-4 pb-6">
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          <SheetText text={sheet.lead} />
        </p>
        <BaseCards sheet={sheet} />
        <nav aria-label="Inhalt" className="mt-3 flex flex-wrap gap-1.5">
          {sheet.sections.map((s) => (
            <button key={s.id} type="button" onClick={() => jump(s.id)} className="min-h-8 rounded-full border border-line px-2.5 text-xs text-muted active:bg-surface2">
              {s.title.replace(/^\d+[a-z]?\.\s*/, '')}
            </button>
          ))}
        </nav>
        <QuizDock.Provider value={quiz}>
        {sheet.sections.map((s) => (
          <details key={s.id} open data-section={s.id} className="mt-4 rounded-2xl border border-line bg-surface p-3">
            <summary className="cursor-pointer text-base font-semibold">{s.title}</summary>
            <div className="mt-3 space-y-3">
              {s.blocks.map((b, i) => (
                <SheetBlockView key={i} b={b} />
              ))}
            </div>
          </details>
        ))}
        </QuizDock.Provider>
        <MoreCards sheet={sheet} />
        {hasField(sheet.moduleId) && !continueLabel && <FieldCard id={sheet.moduleId} className="mt-4" />}
        <Button className="mt-5 w-full" onClick={onClose}>
          {continueLabel ?? 'Schließen'}
        </Button>
      </div>
      <div ref={setDock} className="shrink-0" />
    </div>
  );
}
