/**
 * Freies Schmierblatt: oben die laufende Aufgabe, darunter eigene Zeilen in beliebiger Reihenfolge.
 * Nichts davon zählt. Wer will, schaltet die Prüfung ein; sie sagt nur, was nicht stimmt.
 */
import { schemeById } from '@core/city';
import type { Exercise } from '@core/learning/types';
import type { KeypadSpec } from '@core/plugin/keypad';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { checkNotes, checkWanted, contextOf, loadNotes, saveNotes, schemeContext, wantCheck, type NoteCheck, type NoteLine, type NoteTone } from '../../app/services/notes';
import { Keypad } from '../keypad/Keypad';
import { MathField, type MathFieldHandle } from '../math/MathField';
import { MathStatic, RichText } from '../math/MathStatic';
import { notesKeypad } from './keypad';
import { noteTarget } from './target';
import { ExerciseBox, SchemeBox } from './TaskBox';

/** Wofür das Blatt gedacht ist: eine Aufgabe oder ein Rechenschema mit den Zahlen, die schon eingetragen sind. */
export type NotesPad = { readonly kind: 'task'; readonly exercise: Exercise; /** In Prüfungen gibt es keine Rückmeldung. */ readonly check: boolean } | { readonly kind: 'scheme'; readonly id: string; readonly values: Readonly<Record<string, string>> };

const TONE: Record<NoteTone, { readonly icon: string; readonly text: string; readonly border: string }> = {
  ok: { icon: '✓', text: 'text-ok', border: 'border-ok/40' },
  bad: { icon: '✗', text: 'text-bad', border: 'border-bad/50' },
  warn: { icon: '!', text: 'text-warn', border: 'border-warn/50' },
  muted: { icon: '·', text: 'text-muted', border: 'border-line' },
};
const small = 'min-h-10 rounded-lg px-3 text-sm font-medium text-accent active:bg-surface2 disabled:text-muted/50';

function usePad(pad: NotesPad) {
  return useMemo(() => {
    if (pad.kind === 'task') {
      const e = pad.exercise;
      const kit = (e.mode === 'scratchpad' && e.guide?.kit) || e.moduleId;
      return { id: e.id as string, ctx: contextOf(e), keypad: registry.module(kit)!.keypad, letters: e.domain.variables.map((v) => v.name as string), checkable: pad.check, box: (take: (l: string) => void) => <ExerciseBox exercise={e} onTake={take} /> };
    }
    const s = schemeById(pad.id)!;
    const typed = s.inputs.flatMap((i) => { const v = (pad.values[i.key] ?? '').trim(); return v ? [{ label: i.label.replace(/ \(.*$/, '').replace(/ …( %)?$/, ''), value: v.replace('-', '−') }] : []; });
    const { ctx, latex } = schemeContext(s.form, Object.fromEntries(s.inputs.map((i) => [i.key, (pad.values[i.key] ?? '').trim() || (typed.length ? (i.empty ?? '') : '')])));
    const spec: KeypadSpec = (registry.modules().find((x) => x.manifest.id === (s.district as string)) ?? registry.modules().find((x) => (x.manifest.id as string) === 'eq')!).keypad;
    return { id: `scheme:${s.id}`, ctx, keypad: spec, letters: [], checkable: true, box: (take: (l: string) => void) => <SchemeBox title={`${s.icon} ${s.title}`} form={s.form} values={typed} {...(latex ? { latex } : {})} onTake={take} /> };
  }, [pad]);
}

export function NotesScreen({ pad, onClose }: { pad: NotesPad; onClose: () => void }) {
  const { settings } = useApp();
  const { id, ctx, keypad, letters, checkable, box } = usePad(pad);
  const spec = useMemo(() => notesKeypad(keypad), [keypad]);
  const [lines, setLines] = useState<readonly NoteLine[]>(() => loadNotes(id));
  const [past, setPast] = useState<readonly NoteLine[]>();
  const [edit, setEdit] = useState<number>();
  const [words, setWords] = useState(false);
  const [text, setText] = useState('');
  const [checking, setChecking] = useState(() => checkable && checkWanted());
  const [checks, setChecks] = useState<readonly (NoteCheck | undefined)[]>([]);
  const field = useRef<MathFieldHandle>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => saveNotes(id, lines), [id, lines]);
  // Erst zeichnen, dann rechnen: Die neue Zeile steht sofort da
  useEffect(() => {
    if (!checking) return setChecks([]);
    const t = setTimeout(() => setChecks(checkNotes(lines, ctx)), 30);
    return () => clearTimeout(t);
  }, [checking, lines, ctx]);
  useEffect(() => {
    if (edit === undefined) end.current?.scrollIntoView({ block: 'end' });
  }, [lines.length, edit]);

  const change = (next: readonly NoteLine[]) => {
    setPast(lines);
    setLines(next);
    setChecks([]);
  };
  const stop = () => {
    setEdit(undefined);
    setText('');
    field.current?.setValue('');
  };
  const add = () => {
    const value = (words ? text : (field.current?.getValue() ?? '')).trim();
    if (!value) return;
    const line: NoteLine = { kind: words ? 'text' : 'math', value };
    change(edit === undefined ? [...lines, line] : lines.map((l, i) => (i === edit ? line : l)));
    stop();
  };
  const open = (i: number) => {
    if (edit === i) return stop();
    const l = lines[i]!;
    setEdit(i);
    setWords(l.kind === 'text');
    setText(l.kind === 'text' ? l.value : '');
    if (l.kind === 'math') requestAnimationFrame(() => field.current?.setValue(l.value));
  };
  const take = (latex: string) => {
    setWords(false);
    requestAnimationFrame(() => field.current?.insert(latex));
  };
  const move = (d: -1 | 1) => {
    const j = edit! + d;
    const next = [...lines];
    [next[edit!], next[j]] = [next[j]!, next[edit!]!];
    change(next);
    setEdit(j);
  };
  const lastMath = lines.slice(0, edit ?? lines.length).findLast((l) => l.kind === 'math');

  return (
    <div className="flex h-full min-h-0 flex-col" data-testid="notes">
      <header className="flex shrink-0 items-center gap-2 border-b border-line px-3 py-2">
        <button type="button" onClick={onClose} aria-label="Zurück zur Aufgabe" className="flex h-11 w-11 items-center justify-center rounded-xl text-2xl text-muted">
          ‹
        </button>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold">Freies Schmierblatt</div>
          <div className="truncate text-xs text-muted">zählt nicht, bleibt gespeichert</div>
        </div>
        {checkable && (
          <button
            type="button"
            role="switch"
            aria-checked={checking}
            onClick={() => {
              setChecking(!checking);
              wantCheck(!checking);
            }}
            data-testid="note-check"
            className={`min-h-11 shrink-0 rounded-xl border px-3 text-sm font-medium ${checking ? 'border-ok/50 bg-ok/10 text-ok' : 'border-line text-muted'}`}
          >
            Prüfung {checking ? 'an' : 'aus'}
          </button>
        )}
      </header>
      <div className="max-h-[30%] shrink-0 overflow-y-auto border-b border-line bg-surface px-4 py-2.5" data-testid="note-task">
        {box(take)}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
        {lines.length === 0 && <p className="text-sm text-muted">Schreib hier, was du willst, in jeder Reihenfolge. Ein Tipp auf eine Zeile öffnet sie zum Ändern.</p>}
        <ol className="space-y-1.5">
          {lines.map((l, i) => {
            const k = checking ? checks[i] : undefined;
            const t = k && TONE[k.tone];
            return (
              <li key={i} data-testid="note-line" data-tone={k?.tone}>
                <button type="button" onClick={() => open(i)} aria-pressed={edit === i} className={`flex min-h-11 w-full items-center gap-2 rounded-xl border px-3 py-1.5 text-left ${edit === i ? 'border-accent bg-accent/10' : (t?.border ?? 'border-line')}`}>
                  <span className="w-5 shrink-0 text-xs tabular-nums text-muted">{i + 1}</span>
                  <span className="min-w-0 flex-1 overflow-x-auto">{l.kind === 'text' ? <span className="whitespace-pre-wrap text-[15px]">{l.value}</span> : <MathStatic latex={l.value} className="text-lg" />}</span>
                  {t && <span className={`shrink-0 font-bold ${t.text}`}>{t.icon}</span>}
                </button>
                {k && (
                  <div className="px-3 pb-1 pt-1 text-sm">
                    {k.bug && <b className={t!.text}>{k.bug}. </b>}
                    <span className={k.tone === 'bad' || k.tone === 'warn' ? '' : 'text-muted'}>
                      <RichText text={k.text} />
                    </span>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
        <div ref={end} />
      </div>
      <div className="shrink-0 border-t border-line px-3 pb-2 pt-1">
        <div className="flex items-center gap-1 overflow-x-auto">
          {edit !== undefined ? (
            <>
              {pad.kind === 'task' && lines[edit]?.kind === 'math' && noteTarget() ? (
                <button
                  type="button"
                  className={`${small} mr-auto shrink-0 !px-2 font-semibold`}
                  data-testid="note-use"
                  onClick={() => {
                    const put = noteTarget();
                    const latex = (field.current?.getValue() || lines[edit]!.value).trim();
                    onClose();
                    // Erst wenn die Aufgabe wieder sichtbar ist, nimmt ihr Feld die Zeile an
                    setTimeout(() => put?.(latex), 60);
                  }}
                >
                  In die Aufgabe
                </button>
              ) : (
                <span className="mr-auto shrink-0 px-1 text-xs text-muted">Zeile {edit + 1}</span>
              )}
              <button type="button" className={small} aria-label="Zeile nach oben" disabled={edit === 0} onClick={() => move(-1)}>
                ↑
              </button>
              <button type="button" className={small} aria-label="Zeile nach unten" disabled={edit === lines.length - 1} onClick={() => move(1)}>
                ↓
              </button>
              <button
                type="button"
                className={`${small} text-bad`}
                onClick={() => {
                  change(lines.filter((_, i) => i !== edit));
                  stop();
                }}
              >
                Löschen
              </button>
              <button type="button" className={small} onClick={stop} aria-label="Abbrechen">
                ✕
              </button>
            </>
          ) : (
            <>
              <button type="button" className={small} aria-pressed={words} onClick={() => setWords(!words)} data-testid="note-words">
                {words ? '√x Formel' : 'Aa Text'}
              </button>
              <button
                type="button"
                className={`${small} ml-auto`}
                disabled={!past}
                onClick={() => {
                  if (past) change(past);
                  setPast(undefined);
                }}
              >
                Rückgängig
              </button>
              <button type="button" className={small} disabled={!lines.length} onClick={() => change([])}>
                Leeren
              </button>
            </>
          )}
        </div>
        {words ? (
          <form
            className="grid grid-cols-[1fr_auto] gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              add();
            }}
          >
            <input value={text} onChange={(e) => setText(e.target.value)} autoFocus aria-label="Notiz in Worten" autoComplete="off" className="h-12 min-w-0 rounded-xl border border-line bg-bg px-3 text-base" />
            <button type="submit" className="h-12 rounded-xl bg-accent px-4 text-sm font-bold text-accent-ink">
              {edit === undefined ? 'Zeile' : 'OK'}
            </button>
          </form>
        ) : (
          <MathField ref={field} ariaLabel="Eigene Zeile" onEnter={add} />
        )}
      </div>
      {!words && <Keypad spec={spec} variables={letters} field={() => field.current} haptics={settings.haptics} onSubmit={add} submitLabel={edit === undefined ? 'Zeile' : 'OK'} {...(lastMath ? { onClone: () => field.current?.setValue(lastMath.value) } : {})} />}
    </div>
  );
}
