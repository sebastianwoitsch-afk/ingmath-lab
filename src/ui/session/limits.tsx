/** Regeln der laufenden Aufgabe: Abnahme (nur Denkanstoß), Hinweispreise in Aufträgen, Versuchsanzeige. */
import { createContext, useContext, useState } from 'react';
import { Coins } from '../city/coins';
import { Button } from '../primitives';

export interface TaskRules {
  /** Abnahme oder Zeitalter-Prüfung. */
  readonly strict: boolean;
  /** Versuche je Aufgabe (fehlt = 2); drei mit dem „Dritten Versuch“ aus der Universität. */
  readonly tries?: number;
  /** Fehlt, wenn Hinweise gratis sind. */
  readonly shop?: {
    readonly coins: number;
    readonly price: (level: 1 | 2 | 3) => number;
    /** Für diese Aufgabe schon bezahlt. */
    readonly paid: ReadonlySet<number>;
    readonly buy: (level: 1 | 2 | 3, withPass?: boolean) => Promise<boolean>;
    /** Passende Scheine vom Handelsschiff. */
    readonly passes?: (level: 1 | 2 | 3) => number;
  };
  /** Schema zu dieser Aufgabe, steht bei großen Zahlen direkt daneben. */
  readonly help?: { readonly title: string; readonly icon: string; readonly open: () => void };
  /** Schätzfrage vor großen Aufgaben. */
  readonly estimate?: { readonly ask: boolean; readonly note: (hit: boolean) => void };
}

const RulesCtx = createContext<TaskRules>({ strict: false });
export const TaskRulesProvider = RulesCtx.Provider;
export const useTaskRules = (): TaskRules => useContext(RulesCtx);

/** Höchste erlaubte Hinweisstufe und Beschriftung des Lösungs-Knopfs. */
export const useHintLimit = (): { readonly max: 1 | 3; readonly reveal: string } => (useContext(RulesCtx).strict ? { max: 1, reveal: 'Aufgeben' } : { max: 3, reveal: 'Lösung zeigen' });

const HINT_NAME = { 1: 'Denkanstoß', 2: 'Stelle', 3: 'Nächste Zeile' } as const;
type Level = 1 | 2 | 3;

/**
 * Hinweise kaufen: `ask` führt sofort aus, wenn der Hinweis gratis oder schon bezahlt ist,
 * sonst erscheint erst das Angebot. `offer` gehört in die Aufgabe.
 */
export function useHintGate(): { ask: (level: Level, run: () => void) => void; offer: React.ReactNode } {
  const { shop } = useContext(RulesCtx);
  const [open, setOpen] = useState<{ level: Level; run: () => void }>();
  const [busy, setBusy] = useState(false);
  const ask = (level: Level, run: () => void) => {
    if (!shop || shop.paid.has(level)) return run();
    setOpen({ level, run });
  };
  if (!open || !shop) return { ask, offer: null };
  const price = shop.price(open.level);
  const poor = shop.coins < price;
  const passes = shop.passes?.(open.level) ?? 0;
  const take = (withPass: boolean) => {
    setBusy(true);
    void shop
      .buy(open.level, withPass)
      .then((ok) => {
        setOpen(undefined);
        if (ok) open.run();
      })
      .finally(() => setBusy(false));
  };
  return {
    ask,
    offer: (
      <div className="anim-pop mt-3 rounded-xl border border-warn/40 bg-warn/5 p-3 text-sm" data-testid="hint-offer">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-semibold">{HINT_NAME[open.level]} kaufen?</span>
          <span className="text-xs text-muted">
            du hast <Coins n={shop.coins} />
          </span>
        </div>
        <p className="mt-0.5 text-xs text-muted">{passes ? 'Dein Schein vom Handelsschiff gilt hier. Er zählt wie ein gekaufter Hinweis.' : poor ? 'Dafür reichen deine Münzen nicht. Im normalen Training sind alle Hinweise gratis.' : 'Gilt für die ganze Aufgabe. Ohne Hilfe gibt es am Ende den Meisterbonus.'}</p>
        {passes > 0 && (
          <Button className="mt-2 w-full !min-h-10 !py-1 text-sm" disabled={busy} onClick={() => take(true)} data-testid="use-pass">
            Schein einlösen (noch {passes})
          </Button>
        )}
        <div className="mt-2 grid grid-cols-[1fr_auto] gap-2">
          <Button {...(passes ? { tone: 'ghost' as const } : {})} className="!min-h-10 !py-1 text-sm" disabled={poor || busy} onClick={() => take(false)}>
            Für <Coins n={price} /> kaufen
          </Button>
          <Button tone="quiet" className="!min-h-10 !py-1 text-sm" onClick={() => setOpen(undefined)}>
            Nein
          </Button>
        </div>
      </div>
    ),
  };
}

/** Abnahme und Prüfung: Welcher Versuch läuft, und zählt die Aufgabe noch? */
export function AttemptBadge({ wrong, max: fixed }: { wrong: number; max?: 1 }) {
  const { strict, tries = 2 } = useContext(RulesCtx);
  if (!strict) return null;
  const max = fixed ?? tries;
  const out = wrong >= max;
  return (
    <div className={`mt-2 flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs ${out ? 'bg-bad/10 text-bad' : wrong ? 'bg-warn/10 text-warn' : 'bg-surface2 text-muted'}`} data-testid="attempt" role="status">
      <span className="flex gap-1" aria-hidden>
        {Array.from({ length: max }, (_, i) => (
          <span key={i} className={`h-2 w-2 rounded-full ${i < wrong ? 'bg-bad' : 'bg-ok'}`} />
        ))}
      </span>
      {out ? 'Diese Aufgabe zählt nicht mehr. Du kannst sie zu Ende rechnen oder aufgeben.' : max === 1 ? 'Ein Versuch: Die erste Antwort zählt.' : wrong === max - 1 ? `${max === 3 ? 'Dritter' : 'Zweiter'} und letzter Versuch. Die Aufgabe zählt noch.` : wrong ? 'Zweiter von drei Versuchen. Die Aufgabe zählt noch.' : `Erster von ${max === 3 ? 'drei' : 'zwei'} Versuchen. Die Aufgabe zählt.`}
    </div>
  );
}
