/** Themenkarte vor dem ersten Üben eines neuen Themas. */
import type { TopicSheet } from '@core/knowledge/sheet';
import { useBackLayer } from '../nav/backstack';
import { Button } from '../primitives';
import { SheetScreen } from '../sheets/SheetScreen';
import { SheetText } from '../sheets/SheetText';

/** Themenkarte vor der ersten Aufgabe: eigene Ebene, Zurück-Geste führt zur Aufgabe. */
export function SheetLayer({ sheet, onDone }: { sheet: TopicSheet; onDone: () => void }) {
  useBackLayer(true, onDone);
  return (
    <div className="fixed inset-0 z-30 mx-auto max-w-xl bg-bg">
      <SheetScreen sheet={sheet} onClose={onDone} continueLabel="Zur ersten Aufgabe" />
    </div>
  );
}

export function SheetIntro({ sheet, onOpen, onSkip }: { sheet: TopicSheet; onOpen: () => void; onSkip: () => void }) {
  return (
    <div className="flex h-full flex-col justify-center p-6" data-testid="sheet-intro">
      <div className="text-4xl" aria-hidden>
        {sheet.icon}
      </div>
      <div className="mt-2 text-xs font-medium uppercase tracking-wide text-accent">Neues Thema</div>
      <h2 className="text-2xl font-semibold">{sheet.title}</h2>
      <p className="mt-2 text-[15px] leading-relaxed text-muted">
        <SheetText text={sheet.lead} terms={false} />
      </p>
      <p className="mt-3 text-sm">Lies dir zuerst die Themenkarte durch (ca. {sheet.minutes} Min.). Du findest sie später jederzeit über ⋮ oben rechts und unter Wissen.</p>
      <Button className="mt-5 w-full" onClick={onOpen}>
        📄 Themenkarte öffnen
      </Button>
      <Button tone="ghost" className="mt-2 w-full" onClick={onSkip}>
        Kenne ich schon – zur Aufgabe
      </Button>
    </div>
  );
}
