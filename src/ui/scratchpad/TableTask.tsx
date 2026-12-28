/**
 * Tabellenaufgabe (Vierfeldertafel, Verteilungstabelle): Zelle antippen, Wert eingeben,
 * jede Zelle wird einzeln exakt geprüft. Hinweise nennen die Summe, aus der die Zelle folgt.
 */
import { NextUse } from './NextUse';
import { AttemptBadge, useHintGate, useHintLimit } from '../session/limits';
import { FunctionPlot } from '../math/FunctionPlot';
import { useMemo, useRef, useState } from 'react';
import { infinityOf } from '@core/math/limits';
import { normalizeDecimalComma } from '@core/cas/value-line';
import type { ScratchpadExercise, TableCell, TableTask as Table } from '@core/learning/types';
import { evaluate } from '@core/math/evaluate';
import * as Q from '@core/math/rational';
import { asLatex, type Latex, type Rational } from '@core/math/types';
import { adapter, registry } from '../../app/registry';
import { useApp } from '../../app/context';
import { signal } from '../feedback/signal';
import { Keypad } from '../keypad/Keypad';
import { MathField, type MathFieldHandle } from '../math/MathField';
import { MathStatic, RichText } from '../math/MathStatic';
import { OwnNoteHint } from '../knowledge/Personal';
import { useNoteTarget, valuePart } from '../notes/target';
import { TipCard } from '../session/TipCard';
import { Button } from '../primitives';
import { OutcomeTracker, type ExerciseProps } from '../session/types';
import { panelForSkills, TablePanel } from '../knowledge/TablePanel';

type Pos = readonly [number, number];
const keyOf = ([i, j]: Pos) => `${i}:${j}`;

interface Filled {
  readonly latex: Latex;
  readonly revealed: boolean;
}

/** Sagt, aus welcher Summe sich eine Zelle ergibt, sobald die übrigen Werte bekannt sind. */
function hintFor(t: Table, [i, j]: Pos, known: (i: number, j: number) => boolean): string {
  if (t.hints) return t.hints[1];
  const rows = t.cells.length;
  const cols = t.cells[0]!.length;
  const name = (r: number, c: number) => `${t.rowHeads[r]}/${t.colHeads[c]}`;
  if (t.sums) {
    const rowOthers = Array.from({ length: cols }, (_, c) => c).filter((c) => c !== j);
    if (rowOthers.every((c) => known(i, c))) {
      return j === cols - 1 ? `Zeilensumme: Addiere die Felder der Zeile ${t.rowHeads[i]}.` : `In der Zeile ${t.rowHeads[i]} gilt: Feld = Summe − übrige Felder.`;
    }
    const colOthers = Array.from({ length: rows }, (_, r) => r).filter((r) => r !== i);
    if (colOthers.every((r) => known(r, j))) {
      return i === rows - 1 ? `Spaltensumme: Addiere die Felder der Spalte ${t.colHeads[j]}.` : `In der Spalte ${t.colHeads[j]} gilt: Feld = Summe − übrige Felder.`;
    }
    return `Fülle zuerst ein Feld, dessen Zeile oder Spalte schon fast vollständig ist – dieses (${name(i, j)}) folgt später.`;
  }
  if (t.sumToOneRows?.includes(i)) return 'Alle Wahrscheinlichkeiten der Zeile ergeben zusammen 1.';
  return j === 0 ? 'F(x) beim kleinsten Wert ist einfach P(X = x).' : 'F(x) = F(vorheriger Wert) + P(X = x): die Wahrscheinlichkeiten aufsummieren.';
}

export function TableTask({ exercise, onDone, hideHints = false, shared }: ExerciseProps<ScratchpadExercise> & { hideHints?: boolean; shared?: OutcomeTracker }) {
  const t = exercise.table!;
  const { settings } = useApp();
  const plugin = registry.module(exercise.moduleId)!;
  const tracker = useRef(shared ?? new OutcomeTracker());
  // Geführte Aufgabe: Fehler aus dem Schritt davor zählen hier nicht noch einmal
  const before = useRef(tracker.current.wrongSteps);
  const field = useRef<MathFieldHandle>(null);
  const panel = t.panel ?? panelForSkills(exercise.skills);
  const answerCells = useMemo(() => t.cells.flatMap((row, i) => row.map((c, j) => ('answer' in c ? ([i, j] as Pos) : null)).filter((p): p is Pos => !!p)), [t]);
  const [filled, setFilled] = useState<Map<string, Filled>>(new Map());
  const [active, setActive] = useState<Pos | undefined>(answerCells[0]);
  const [message, setMessage] = useState<{ tone: 'bad' | 'warn' | 'ok'; text: string }>();
  const [hintLevel, setHintLevel] = useState(0);
  const limit = useHintLimit();
  const gate = useHintGate();

  const cellAt = (i: number, j: number): TableCell => t.cells[i]![j]!;
  const known = (i: number, j: number) => !('answer' in cellAt(i, j)) || filled.has(keyOf([i, j]));
  const done = answerCells.every((p) => filled.has(keyOf(p)));
  const revealedAny = [...filled.values()].some((f) => f.revealed);
  const solved = done && !revealedAny && tracker.current.wrongSteps - before.current < 2;

  const nextOpen = (after: Map<string, Filled>): Pos | undefined => answerCells.find((p) => !after.has(keyOf(p)));

  const fill = (pos: Pos, f: Filled) => {
    const next = new Map(filled).set(keyOf(pos), f);
    setFilled(next);
    setActive(nextOpen(next));
    setHintLevel(0);
    field.current?.setValue('');
    if (answerCells.every((p) => next.has(keyOf(p)))) signal('done', settings);
  };

  const submit = () => {
    if (!active || done) return;
    const latex = field.current?.getValue().trim() ?? '';
    if (!latex) return;
    // „≈ 1,4167“ bei Näherungswerten: das Zeichen vorn ist erlaubt
    const cell = cellAt(active[0], active[1]) as Extract<TableCell, { answer: Rational }>;
    // Grenzwerte: +∞ / −∞ als Antwort
    const inf = infinityOf(latex);
    if (inf !== undefined || cell.infinite) {
      const ok = inf !== undefined && inf === cell.infinite;
      const sign = !ok && inf !== undefined && cell.infinite ? cell.wrongSign : undefined;
      if (sign) tracker.current.bugs.add(sign);
      tracker.current.lines.push({ latex: asLatex(latex), verdict: ok ? 'equivalent' : 'not-equivalent', bugs: sign ? [sign] : [], hintLevel: tracker.current.maxHintLevel, at: Date.now() as never });
      if (ok) {
        setMessage(undefined);
        signal('ok', settings);
        fill(active, { latex: asLatex(latex), revealed: false });
        return;
      }
      tracker.current.wrongSteps++;
      signal('bad', settings);
      setMessage({
        tone: 'bad',
        text: cell.infinite ? (inf ? 'Das Vorzeichen stimmt nicht – prüfe, ob der Nenner von links oder rechts positiv oder negativ wird.' : 'Hier wächst der Betrag über alle Grenzen: Antwort +∞ oder −∞.') : 'Der Grenzwert ist hier eine Zahl, nicht ±∞.',
      });
      return;
    }
    const parsed = adapter.parse(asLatex(normalizeDecimalComma(latex.replace(/^\\approx\s*/, ''))));
    const v = parsed.ok ? evaluate(parsed.term.ast, {}) : undefined;
    if (!v || !v.exact) {
      setMessage({ tone: 'warn', text: 'Bitte eine Zahl eingeben (Bruch, Dezimalzahl oder Prozent).' });
      return;
    }
    const close = cell.tolerance !== undefined && Math.abs(Q.toNumber(v.value) - Q.toNumber(cell.answer)) <= cell.tolerance;
    const also = cell.alsoAccepted?.find((x) => Q.eq(x.value, v.value));
    if (Q.eq(v.value, cell.answer) || close || also) {
      tracker.current.lines.push({ latex: asLatex(latex), verdict: 'equivalent', bugs: [], hintLevel: tracker.current.maxHintLevel, at: Date.now() as never });
      setMessage(also && !Q.eq(v.value, cell.answer) ? { tone: 'ok', text: also.text } : undefined);
      signal('ok', settings);
      fill(active, { latex: asLatex(latex), revealed: false });
      return;
    }
    tracker.current.wrongSteps++;
    const mistake = cell.mistakes?.find((x) => Q.eq(x.value, v.value));
    tracker.current.lines.push({ latex: asLatex(latex), verdict: 'not-equivalent', bugs: mistake?.bug ? [mistake.bug] : [], hintLevel: tracker.current.maxHintLevel, at: Date.now() as never });
    if (mistake?.bug) tracker.current.bugs.add(mistake.bug);
    signal('bad', settings);
    if (mistake) {
      setMessage({ tone: 'bad', text: mistake.text });
      return;
    }
    const tooBig = Q.cmp(v.value, Q.ZERO) < 0 ? 'Negativ kann kein Feld sein. ' : '';
    setMessage({ tone: 'bad', text: `${tooBig}Das passt nicht. ${hintFor(t, active, known)}` });
  };

  useNoteTarget((latex) => field.current?.setValue(valuePart(latex)), !done);
  const hint = () => {
    if (!active || (limit.max === 1 && hintLevel >= 1)) return;
    const level = Math.min(3, hintLevel + 1) as 1 | 2 | 3;
    // Stufe 3 trägt den Wert ein und kostet den Lohn der Aufgabe – dafür wird nicht zusätzlich kassiert
    if (level === 3) giveHint(level);
    else gate.ask(level, () => giveHint(level));
  };

  const giveHint = (level: 1 | 2 | 3) => {
    if (!active) return;
    setHintLevel(level);
    tracker.current.hint(level);
    if (level === 3) {
      const cell = cellAt(active[0], active[1]) as { answerLatex: Latex };
      fill(active, { latex: cell.answerLatex, revealed: true });
      setMessage({ tone: 'warn', text: 'Wert eingetragen – rechne ihn nach.' });
      return;
    }
    setMessage({ tone: 'warn', text: level === 1 ? (t.hints ? t.hints[0] : t.sums ? 'In jeder Zeile und Spalte ergibt die Summe das Σ-Feld.' : 'Alle Wahrscheinlichkeiten zusammen ergeben 1; F(x) sammelt sie von links auf.') : hintFor(t, active, known) });
  };

  const revealAll = () => {
    tracker.current.hint(3);
    const next = new Map(filled);
    for (const p of answerCells) if (!next.has(keyOf(p))) next.set(keyOf(p), { latex: (cellAt(p[0], p[1]) as { answerLatex: Latex }).answerLatex, revealed: true });
    setFilled(next);
    setActive(undefined);
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        <p className="mt-3 text-[15px]">
          <RichText text={exercise.instruction} terms />
          {exercise.plot && (
            <div className="mt-2">
              <FunctionPlot spec={exercise.plot} />
            </div>
          )}
        </p>
        <AttemptBadge wrong={tracker.current.wrongSteps} />
        {panel && <TablePanel key={panel.kind} spec={panel} onPick={(v) => field.current?.insert(v)} />}
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-separate border-spacing-1 text-center" aria-label="Tabelle zum Ausfüllen">
            <thead>
              <tr>
                <th className="min-w-10 text-xs text-muted">{t.corner && <MathStatic latex={t.corner} />}</th>
                {t.colHeads.map((h, j) => (
                  <th key={j} className="text-sm font-medium">
                    <MathStatic latex={h} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {t.cells.map((row, i) => (
                <tr key={i}>
                  <th className="text-left text-sm font-medium">
                    <MathStatic latex={t.rowHeads[i]!} />
                  </th>
                  {row.map((c, j) => {
                    const k = keyOf([i, j]);
                    const f = filled.get(k);
                    const isActive = active && active[0] === i && active[1] === j;
                    if ('given' in c) {
                      return (
                        <td key={j} className="h-11 rounded-lg bg-surface2 px-1">
                          <MathStatic latex={c.given} />
                        </td>
                      );
                    }
                    return (
                      <td key={j} className="h-11 p-0">
                        <button
                          type="button"
                          aria-label={`Feld ${t.rowHeads[i]} ${t.colHeads[j]}`}
                          onClick={() => !f && setActive([i, j])}
                          className={`h-11 w-full rounded-lg border px-1 ${
                            f ? (f.revealed ? 'border-warn/50 bg-warn/5' : 'border-ok/50 bg-ok/5') : isActive ? 'border-accent bg-accent/10' : 'border-dashed border-line'
                          }`}
                        >
                          {f ? <MathStatic latex={f.latex} /> : <span className="text-muted">{isActive ? '✎' : '?'}</span>}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!done && gate.offer}
        {!done && !hideHints && tracker.current.maxHintLevel > 0 && <OwnNoteHint skills={exercise.skills} />}
        {message && (
          <p className={`anim-pop mt-3 rounded-xl border p-2.5 text-sm ${message.tone === 'bad' ? 'border-bad/40 bg-bad/5' : message.tone === 'warn' ? 'border-warn/40 bg-warn/5' : 'border-ok/40 bg-ok/5'}`}>
            <RichText text={message.text} terms />
          </p>
        )}
        {!done && (
          <div className="mt-3">
            <MathField ref={field} ariaLabel={active ? `Wert für ${t.rowHeads[active[0]]} ${t.colHeads[active[1]]}` : 'Wert'} onEnter={submit} />
            {!hideHints && (
              <button type="button" className="mt-2 text-sm text-accent" onClick={revealAll}>
                {limit.reveal}
              </button>
            )}
          </div>
        )}
        {done && (
          <div className="anim-pop mt-4 rounded-2xl border border-ok/40 bg-ok/5 p-4">
            <div className="font-semibold text-ok">{solved ? t.solution ? 'Geschafft.' : 'Geschafft – alle Felder stimmen.' : t.solution ? 'So geht es:' : 'Tabelle vollständig.'}</div>
            {t.solution && (
              <p className="mt-2 text-sm" data-testid="ask-solution">
                <RichText text={t.solution} terms />
              </p>
            )}
            <NextUse text={hideHints ? undefined : exercise.next} />
            <TipCard lawId={registry.generator(exercise.generatorId)?.tip} />
            <Button data-swipe="next" className="mt-3 w-full" onClick={() => onDone(tracker.current.finish(solved))}>
              Weiter
            </Button>
          </div>
        )}
      </div>
      {!done && <Keypad spec={plugin.keypad} variables={[]} field={() => field.current} haptics={settings.haptics} onSubmit={submit} {...(hideHints ? {} : { onHint: hint })} />}
    </div>
  );
}

