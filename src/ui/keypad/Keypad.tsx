/**
 * Daumen-ergonomisches Keypad: feste Höhe (Aktionsleiste + 4 × 6 Raster),
 * damit beim Seitenwechsel nichts springt. Tasten behalten den Fokus nicht,
 * der Cursor bleibt im Formelfeld.
 */
import { useMemo, useState, type PointerEvent, type ReactNode } from 'react';
import { isKeySpec, KEYPAD_COLUMNS, type KeyAction, type KeySlot, type KeySpec, type KeypadSpec } from '@core/plugin/keypad';
import { MathStatic } from '../math/MathStatic';
import type { MathFieldHandle } from '../math/MathField';
import { useKnowledgeNav } from '../knowledge/nav';
import { holdKey, settleHeldKey } from './long-press';
import { guardTap } from './tap-guard';

export interface KeypadActions {
  readonly onClone?: () => void;
  readonly onSubmit: () => void;
  readonly onHint?: () => void;
  readonly submitLabel?: string;
  readonly busy?: boolean;
  /** Seite, mit der diese Aufgabe beginnt; sonst die Startseite des Keypads. */
  readonly startPage?: string | undefined;
}

interface Props extends KeypadActions {
  readonly spec: KeypadSpec;
  readonly variables: readonly string[];
  readonly field: () => MathFieldHandle | null;
  readonly haptics: boolean;
}

const VARIANT: Record<KeySpec['variant'], string> = {
  digit: 'bg-surface2 text-text',
  operator: 'bg-surface2 text-accent',
  structure: 'bg-surface text-text border border-line',
  variable: 'bg-surface text-violet border border-line',
  nav: 'bg-surface text-muted',
  accent: 'bg-accent text-accent-ink',
};

const press =
  (fn: () => void, haptics: boolean, onHold?: () => void) =>
  (e: PointerEvent): void => {
    e.preventDefault();
    guardTap(e.nativeEvent);
    if (haptics) navigator.vibrate?.(8);
    if (onHold) return holdKey(e.nativeEvent, fn, onHold, () => haptics && navigator.vibrate?.(20));
    settleHeldKey();
    fn();
  };

function Btn({ children, onPress, onHold, corner, className = '', label, haptics }: { children: ReactNode; onPress: () => void; onHold?: () => void; corner?: string; className?: string; label: string; haptics: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={press(onPress, haptics, onHold)}
      onClick={(e) => e.preventDefault()}
      onContextMenu={(e) => e.preventDefault()}
      className={`relative flex h-12 min-w-11 touch-none select-none items-center justify-center rounded-xl text-lg font-medium active:scale-95 active:brightness-125 transition-transform ${className}`}
    >
      {children}
      {/* zweite Belegung: lange drücken */}
      {corner && (
        <span aria-hidden className="pointer-events-none absolute right-1 top-0.5 text-[10px] font-semibold leading-none text-accent">
          {corner}
        </span>
      )}
    </button>
  );
}

const GREEK = new Set(['alpha', 'beta', 'gamma', 'delta', 'epsilon', 'lambda', 'mu', 'pi', 'rho', 'sigma', 'tau', 'phi', 'omega']);
/** LaTeX einer Variablen: „sigma“ → \sigma, „F_1“ bleibt. */
export const varLatex = (name: string): string => (GREEK.has(name) ? `\\${name}` : name);

/**
 * Hat die Aufgabe Variablen, die weder auf der Startseite des Keypads noch als feste Taste erreichbar sind (z. B. c und d
 * bei einer Bruch-Formel), kommt automatisch eine Seite „Var“ mit allen Variablen dazu.
 */
export function withVariablePage(spec: KeypadSpec, variables: readonly string[]): KeypadSpec {
  const reachable = new Set<string>();
  for (const p of spec.pages) {
    for (const s of p.rows.flat()) {
      if (isKeySpec(s)) {
        if (s.variant === 'variable' && s.action.type === 'insert') reachable.add(s.action.latex);
      } else if (s.slot === 'exercise-variable' && variables[s.index] && p.id === spec.defaultPageId) reachable.add(varLatex(variables[s.index]!));
    }
  }
  const all = variables.slice(0, KEYPAD_COLUMNS * 4);
  if (all.every((v) => reachable.has(varLatex(v)))) return spec;
  const keys: KeySlot[] = all.map((v) => ({ id: `var-${v}`, label: varLatex(v), labelIsLatex: true, ariaLabel: `Variable ${v}`, action: { type: 'insert', latex: varLatex(v) }, variant: 'variable' }));
  while (keys.length % KEYPAD_COLUMNS !== 0 || keys.length < KEYPAD_COLUMNS * 4) keys.push({ slot: 'empty' });
  const rows = Array.from({ length: keys.length / KEYPAD_COLUMNS }, (_, r) => keys.slice(r * KEYPAD_COLUMNS, (r + 1) * KEYPAD_COLUMNS));
  return { ...spec, pages: [...spec.pages, { id: '__vars', label: 'Var', rows }] };
}

export function Keypad({ spec: baseSpec, variables, field, haptics, onClone, onSubmit, onHint, submitLabel = 'Prüfen', busy, startPage }: Props) {
  const spec = useMemo(() => withVariablePage(baseSpec, variables), [baseSpec, variables]);
  const [pageId, setPageId] = useState(() => (startPage && spec.pages.some((p) => p.id === startPage) ? startPage : spec.defaultPageId));
  const page = spec.pages.find((p) => p.id === pageId) ?? spec.pages[0]!;
  // Info-Modus: die nächste Taste erklärt ihr Zeichen (Lexikon), statt es einzusetzen
  const [info, setInfo] = useState(false);
  const nav = useKnowledgeNav();
  const explain = (latex: string, label: string) => {
    setInfo(false);
    nav.explainFormula(latex.replace(/#@|#0|#\?/g, '\\square'), label);
  };

  const run = (a: KeyAction) => {
    const f = field();
    if (!f) return;
    if (a.type === 'insert') f.insert(a.latex);
    else if (a.type === 'command') f.command(a.command);
  };

  return (
    <div data-keypad className="safe-bottom relative shrink-0 border-t border-line bg-bg/95 px-2 pt-2 backdrop-blur">
      {info && (
        <div className="pointer-events-none absolute inset-x-2 -top-8 rounded-lg bg-warn px-2 py-1 text-center text-xs font-medium text-bg shadow">
          Tippe auf eine Taste – sie wird erklärt statt eingesetzt.
        </div>
      )}
      {/* Aktionsleiste */}
      <div className="mb-2 grid grid-cols-6 gap-1.5">
        <Btn label="Cursor links" haptics={haptics} className="bg-surface text-muted" onPress={() => field()?.command('moveToPreviousChar')}>
          ◀
        </Btn>
        <Btn label="Cursor rechts" haptics={haptics} className="bg-surface text-muted" onPress={() => field()?.command('moveToNextChar')}>
          ▶
        </Btn>
        <Btn label="Löschen" haptics={haptics} className="bg-surface text-muted" onPress={() => field()?.command('deleteBackward')}>
          ⌫
        </Btn>
        <Btn label="Vorzeile übernehmen" haptics={haptics} className={`bg-surface text-xs font-semibold ${onClone ? 'text-text' : 'text-muted/40'}`} onPress={() => onClone?.()}>
          ⧉ Zeile
        </Btn>
        <Btn label="Hinweis" haptics={haptics} className={`bg-surface text-xs font-semibold ${onHint ? 'text-warn' : 'text-muted/40'}`} onPress={() => onHint?.()}>
          💡 Tipp
        </Btn>
        <Btn label={submitLabel} haptics={haptics} className={`text-sm font-bold ${busy ? 'bg-surface2 text-muted' : 'bg-accent text-accent-ink'}`} onPress={() => !busy && onSubmit()}>
          {busy ? '…' : submitLabel}
        </Btn>
      </div>
      {/* Seiten */}
      <div className="flex gap-1.5">
        <div className="flex w-11 shrink-0 flex-col gap-1.5">
          {spec.pages.map((p) => (
            <button
              key={p.id}
              type="button"
              onPointerDown={press(() => setPageId(p.id), haptics)}
              className={`flex-1 rounded-lg text-xs font-semibold ${p.id === page.id ? 'bg-accent/20 text-accent' : 'bg-surface text-muted'}`}
            >
              {p.label}
            </button>
          ))}
          <button
            type="button"
            aria-label="Zeichen erklären"
            aria-pressed={info}
            onPointerDown={press(() => setInfo((v) => !v), haptics)}
            className={`h-8 shrink-0 rounded-lg text-sm font-bold ${info ? 'bg-warn text-bg' : 'bg-surface text-muted'}`}
          >
            ?
          </button>
        </div>
        {/* feste Zeilenhöhe: Seiten mit vielen Leerplätzen (z. B. „Var“ mit nur x und y) dürfen die Tastatur nicht zusammenschieben */}
        <div className="grid flex-1 gap-1.5" style={{ gridTemplateColumns: `repeat(${KEYPAD_COLUMNS}, minmax(0, 1fr))`, gridAutoRows: '3rem' }}>
          {page.rows.flat().map((slot, i) => {
            if ('slot' in slot && slot.slot === 'empty') return <div key={i} className="h-12" aria-hidden />;
            if (!isKeySpec(slot)) {
              const name = variables[slot.index] ?? ['x', 'a', 'b'][slot.index] ?? 'x';
              return (
                <Btn
                  key={i}
                  label={`Variable ${name}`}
                  haptics={haptics}
                  className={VARIANT.variable}
                  onPress={() => (info ? explain(varLatex(name), `Variable ${name}`) : field()?.insert(varLatex(name)))}
                >
                  <MathStatic latex={varLatex(name)} className="!text-base !overflow-visible" />
                </Btn>
              );
            }
            return (
              <Btn
                key={slot.id}
                label={slot.ariaLabel}
                haptics={haptics}
                {...(slot.longPress && !info ? { onHold: () => run(slot.longPress!.action), corner: slot.longPress.label } : {})}
                className={`${VARIANT[slot.variant]} ${slot.span === 2 ? 'col-span-2' : ''}`}
                onPress={() => (info ? explain(slot.action.type === 'insert' ? slot.action.latex : '', slot.ariaLabel) : run(slot.action))}
              >
                {slot.labelIsLatex ? <MathStatic latex={slot.label} className="!text-base !overflow-visible" /> : slot.label}
              </Btn>
            );
          })}
        </div>
      </div>
    </div>
  );
}
