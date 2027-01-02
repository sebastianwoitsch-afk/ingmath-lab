/**
 * Tabellenaufgabe (Vierfeldertafel, Verteilungstabelle): Zelle antippen, Wert eingeben,
 * jede Zelle wird einzeln exakt geprüft. Hinweise nennen die Summe, aus der die Zelle folgt.
 */
import { plainCell } from '@core/learning/cell-name';
import { RowSheet, useRowSheet } from './RowSheet';
import { NextUse } from './NextUse';
import { EstimateBox, ProofBox, SizeBar } from './SizedParts';
import { AttemptBadge, useHintGate, useHintLimit } from '../session/limits';
import { FunctionPlot } from '../math/FunctionPlot';
import { useEffect, useMemo, useRef, useState } from 'react';
import { infinityOf } from '@core/math/limits';
import { normalizeDecimalComma } from '@core/cas/value-line';
import type { ScratchpadExercise, TableCell, TableTask as Table } from '@core/learning/types';
import { nearMiss } from '@core/learning/field';
import { checkFree, freeMistake, inFree } from '@core/learning/free-form';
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
  /** Eingetragen, aber noch nicht geprüft (die ganze Gruppe zählt erst zusammen). */
  readonly draft?: number;
}

/** Sagt, aus welcher Summe sich eine Zelle ergibt, sobald die übrigen Werte bekannt sind. */
function hintFor(t: Table, [i, j]: Pos, known: (i: number, j: number) => boolean): string {
  if (t.hints) return t.hints[1];
  const rows = t.cells.length;
  const cols = t.cells[0]!.length;
  const name = (r: number, c: number) => plainCell(t, r, c) ?? `${t.rowHeads[r]}/${t.colHeads[c]}`;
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

/** Ein Stück der runden Klammer neben einer Zeile; oben und unten ist sie gebogen. */
function Paren({ at, first, last }: { at: 'left' | 'right'; first: boolean; last: boolean }) {
  const side = at === 'left' ? `border-l-2 ${first ? 'rounded-tl-full' : ''} ${last ? 'rounded-bl-full' : ''}` : `border-r-2 ${first ? 'rounded-tr-full' : ''} ${last ? 'rounded-br-full' : ''}`;
  return (
    <td aria-hidden className="relative w-2 p-0">
      <span className={`absolute inset-x-0 -inset-y-0.5 border-ink ${side}`} />
    </td>
  );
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
  const sheet = useRowSheet(t.work);
  // Mit Gauß-Blatt spielt die Arbeit oben: Das Eingabefeld unten soll Aufgabe und Blatt nicht wegschieben
  const scroller = useRef<HTMLDivElement>(null);
  const stay = !!t.work && !sheet.active && (sheet.steps.length === 1 || !sheet.reached);
  useEffect(() => {
    if (!stay) return;
    const top = window.setTimeout(() => scroller.current?.scrollTo({ top: 0 }), 80);
    return () => window.clearTimeout(top);
  }, [stay, sheet.steps.length]);
  // Große Aufgaben: Schätzwert zum Vergleichen und Felder, in denen schon ein Rechenfehler durchging
  const [guess, setGuess] = useState<number>();
  const slipped = useRef(new Set<string>());
  // Große Aufgaben beginnen oben: erst lesen und schätzen, das Eingabefeld kommt danach
  useEffect(() => {
    if (!exercise.size) return;
    const top = window.setTimeout(() => scroller.current?.scrollTo({ top: 0 }), 80);
    return () => window.clearTimeout(top);
  }, [exercise.id, exercise.size]);
  const limit = useHintLimit();
  const gate = useHintGate();

  const cellAt = (i: number, j: number): TableCell => t.cells[i]![j]!;
  const known = (i: number, j: number) => !('answer' in cellAt(i, j)) || filled.has(keyOf([i, j]));
  const settled = (map: ReadonlyMap<string, Filled>, p: Pos) => map.has(keyOf(p)) && map.get(keyOf(p))!.draft === undefined;
  const done = answerCells.every((p) => settled(filled, p));
  const revealedAny = [...filled.values()].some((f) => f.revealed);
  const solved = done && !revealedAny && tracker.current.wrongSteps - before.current < 2;

  const nextOpen = (after: Map<string, Filled>): Pos | undefined => answerCells.find((p) => !after.has(keyOf(p)));

  const fill = (pos: Pos, f: Filled) => {
    const next = new Map(filled).set(keyOf(pos), f);
    setFilled(next);
    setActive(nextOpen(next));
    setHintLevel(0);
    field.current?.setValue('');
    if (answerCells.every((p) => settled(next, p))) signal('done', settings);
  };

  /** Eintrag einer Gruppe, bei der viele Antworten richtig sind: merken, und prüfen, sobald alle da sind. */
  const fillFree = (pos: Pos, latex: Latex, value: number) => {
    const free = t.free!;
    const next = new Map(filled).set(keyOf(pos), { latex, revealed: false, draft: value });
    const group = answerCells.filter(([, j]) => free.cols.includes(j));
    const open = group.find((p) => !next.has(keyOf(p)));
    field.current?.setValue('');
    setHintLevel(0);
    if (open) {
      setFilled(next);
      setActive(open);
      setMessage(undefined);
      return;
    }
    const column = (pick: (c: Extract<TableCell, { answer: Rational }>, k: string) => number) => free.cols.map((j) => t.cells.map((row, i) => pick(row[j] as Extract<TableCell, { answer: Rational }>, keyOf([i, j]))));
    const mine = column((c, k) => next.get(k)?.draft ?? Q.toNumber(c.answer));
    const problem = checkFree(free, column((c) => Q.toNumber(c.answer)), mine);
    const known = problem ? freeMistake(t, mine) : undefined;
    const bugs = known?.bug ? [known.bug] : [];
    tracker.current.lines.push({ latex: asLatex(free.cols.map((_, n) => `(${t.cells.map((_r, i) => next.get(keyOf([i, free.cols[n]!]))?.latex ?? '').join('\\mid ')})`).join(',\\;')), verdict: problem ? 'not-equivalent' : 'equivalent', bugs, hintLevel: tracker.current.maxHintLevel, at: Date.now() as never });
    if (problem) {
      tracker.current.wrongSteps++;
      for (const b of bugs) tracker.current.bugs.add(b);
      signal('bad', settings);
      setFilled(next);
      setActive(pos);
      setMessage({ tone: 'bad', text: `${known?.text ?? problem} Tipp ein Feld an, um es zu ändern.` });
      return;
    }
    signal('ok', settings);
    for (const p of group) next.set(keyOf(p), { latex: next.get(keyOf(p))!.latex, revealed: next.get(keyOf(p))!.revealed });
    setFilled(next);
    setActive(nextOpen(next));
    setMessage({ tone: 'ok', text: free.kind === 'multiple' ? 'Passt.' : 'Passt. Hier sind viele Schreibweisen richtig, deine gehört dazu.' });
    if (answerCells.every((p) => settled(next, p))) signal('done', settings);
  };

  const submit = () => {
    if (done || (!active && !sheet.active)) return;
    const latex = field.current?.getValue().trim() ?? '';
    if (!latex) return;
    if (sheet.active) {
      const p = adapter.parse(asLatex(normalizeDecimalComma(latex)));
      const x = p.ok ? evaluate(p.term.ast, {}) : undefined;
      if (!x?.exact) return sheet.unreadable();
      field.current?.setValue('');
      return sheet.enter(Q.toNumber(x.value));
    }
    if (!active) return;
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
    const raw = parsed.ok ? evaluate(parsed.term.ast, {}) : undefined;
    // „√14“ statt „3,74“: wo gerundet werden darf, zählt auch der genaue Ausdruck
    const v = raw && !raw.exact && cell.tolerance !== undefined && Number.isFinite(raw.value) && Math.abs(raw.value) < 1e7 ? { exact: true as const, value: Q.rat(Math.round(raw.value * 1e6), 1e6) } : raw;
    if (!v || !v.exact) {
      setMessage({ tone: 'warn', text: 'Bitte eine Zahl eingeben (Bruch, Dezimalzahl oder Prozent).' });
      return;
    }
    if (inFree(t, active[1])) {
      fillFree(active, asLatex(latex), Q.toNumber(v.value));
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
    const mistake = cell.mistakes?.find((x) => Q.eq(x.value, v.value));
    // „Weg richtig, verrechnet“: Der erste Rechenfehler je Feld zählt nicht, ein Denkfehler schon
    const near = exercise.size && !mistake ? nearMiss(Q.toNumber(v.value), Q.toNumber(cell.answer)) : undefined;
    if (near && !slipped.current.has(keyOf(active))) {
      slipped.current.add(keyOf(active));
      signal('bad', settings);
      setMessage({ tone: 'warn', text: `${near === 'zero' ? 'Weg richtig, aber eine Null stimmt nicht. Zähl die Nullen noch einmal.' : 'Weg richtig, verrechnet. Genau eine Stelle stimmt nicht, geh die Überträge noch einmal durch.'} Dein Lernstand bleibt.` });
      return;
    }
    tracker.current.wrongSteps++;
    tracker.current.lines.push({ latex: asLatex(latex), verdict: 'not-equivalent', bugs: mistake?.bug ? [mistake.bug] : [], hintLevel: tracker.current.maxHintLevel, at: Date.now() as never });
    if (mistake?.bug) tracker.current.bugs.add(mistake.bug);
    signal('bad', settings);
    const far = guess !== undefined && active === answerCells.at(-1) && Math.abs(Math.log10(Math.abs(Q.toNumber(v.value)) / Math.abs(guess))) > 0.8 ? ` Deine Schätzung war rund ${String(Math.abs(guess)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')}, das liegt weit auseinander.` : '';
    if (mistake) {
      setMessage({ tone: 'bad', text: mistake.text + far });
      return;
    }
    const tooBig = !t.hints && Q.cmp(v.value, Q.ZERO) < 0 ? 'Negativ kann kein Feld sein. ' : '';
    setMessage({ tone: 'bad', text: `${tooBig}Das passt nicht.${far} ${hintFor(t, active, known)}` });
  };

  useNoteTarget((latex) => field.current?.setValue(valuePart(latex)), !done);
  const hint = () => {
    if (sheet.active) return rowTip();
    if (!active || (limit.max === 1 && hintLevel >= 1)) return;
    const level = Math.min(3, hintLevel + 1) as 1 | 2 | 3;
    // Stufe 3 trägt den Wert ein und kostet den Lohn der Aufgabe – dafür wird nicht zusätzlich kassiert
    if (level === 3) giveHint(level);
    else gate.ask(level, () => giveHint(level));
  };

  const rowTip = () => gate.ask(1, () => { tracker.current.hint(1); sheet.tip(); });
  const input = (
    <div className="mt-3">
      <MathField ref={field} ariaLabel={sheet.active ? 'Eintrag der neuen Zeile' : active ? `Wert für ${plainCell(t, ...active) ?? `${t.rowHeads[active[0]]} ${t.colHeads[active[1]]}`}` : 'Wert'} onEnter={submit} />
    </div>
  );

  const giveHint = (level: 1 | 2 | 3) => {
    if (!active) return;
    setHintLevel(level);
    tracker.current.hint(level);
    if (level === 3) {
      const cell = cellAt(active[0], active[1]) as { answerLatex: Latex };
      // Bei vielen richtigen Antworten hilft nur die ganze Musterlösung
      if (inFree(t, active[1])) {
        const next = new Map(filled);
        for (const p of answerCells) if (inFree(t, p[1])) next.set(keyOf(p), { latex: (cellAt(p[0], p[1]) as { answerLatex: Latex }).answerLatex, revealed: true });
        setFilled(next);
        setActive(nextOpen(next));
        setMessage({ tone: 'warn', text: 'Eine mögliche Lösung eingetragen – rechne sie nach.' });
        return;
      }
      fill(active, { latex: cell.answerLatex, revealed: true });
      setMessage({ tone: 'warn', text: 'Wert eingetragen – rechne ihn nach.' });
      return;
    }
    setMessage({ tone: 'warn', text: level === 1 ? (t.hints ? t.hints[0] : t.sums ? 'In jeder Zeile und Spalte ergibt die Summe das Σ-Feld.' : 'Alle Wahrscheinlichkeiten zusammen ergeben 1; F(x) sammelt sie von links auf.') : hintFor(t, active, known) });
  };

  const revealAll = () => {
    tracker.current.hint(3);
    const next = new Map(filled);
    for (const p of answerCells) if (!settled(next, p)) next.set(keyOf(p), { latex: (cellAt(p[0], p[1]) as { answerLatex: Latex }).answerLatex, revealed: true });
    setFilled(next);
    setActive(undefined);
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        <p className="mt-3 text-[15px]">
          <RichText text={exercise.instruction} terms />
          {exercise.plot && (
            <div className="mt-2">
              <FunctionPlot spec={exercise.plot} />
            </div>
          )}
        </p>
        {!done && !hideHints && <SizeBar exercise={exercise} />}
        {!done && !hideHints && <EstimateBox exercise={exercise} onPicked={setGuess} />}
        <AttemptBadge wrong={tracker.current.wrongSteps} />
        {panel && <TablePanel key={panel.kind} spec={panel} onPick={(v) => field.current?.insert(v)} />}
        {t.work && !done && <RowSheet s={sheet} onTip={hideHints || sheet.active ? undefined : rowTip}>{sheet.active && input}</RowSheet>}
        <div className={`mt-3 overflow-x-auto ${t.frame ? 'mx-auto max-w-sm' : ''}`}>
          <table className="w-full border-separate border-spacing-1 text-center" aria-label="Tabelle zum Ausfüllen">
            <thead>
              <tr>
                <th className={`${t.frame ? '' : 'min-w-10 '}text-xs text-muted`}>{t.corner && <MathStatic latex={t.corner} />}</th>
                {t.frame && <th aria-hidden className="w-2" />}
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
                  {t.frame && <Paren at="left" first={i === 0} last={i === t.cells.length - 1} />}
                  {row.map((c, j) => {
                    const k = keyOf([i, j]);
                    const bar = t.bar === j ? 'border-l-2 border-l-muted pl-2' : '';
                    const f = filled.get(k);
                    const isActive = active && active[0] === i && active[1] === j;
                    if ('given' in c) {
                      return (
                        <td key={j} className={`h-11 rounded-lg bg-surface2 px-1 ${bar}`}>
                          <MathStatic latex={c.given} />
                        </td>
                      );
                    }
                    return (
                      <td key={j} className={`h-11 p-0 ${bar}`}>
                        <button
                          type="button"
                          aria-label={`Feld ${plainCell(t, i, j) ?? `${t.rowHeads[i]} ${t.colHeads[j]}`}`}
                          onClick={() => {
                            if (f && f.draft === undefined) return;
                            sheet.stop();
                            setActive([i, j]);
                          }}
                          className={`h-11 w-full rounded-lg border px-1 ${
                            f?.draft !== undefined ? (isActive ? 'border-accent bg-accent/10' : 'border-line bg-surface2') : f ? (f.revealed ? 'border-warn/50 bg-warn/5' : 'border-ok/50 bg-ok/5') : isActive ? 'border-accent bg-accent/10' : 'border-dashed border-line'
                          }`}
                        >
                          {f ? <MathStatic latex={f.latex} /> : <span className="text-muted">{isActive ? '✎' : '?'}</span>}
                        </button>
                      </td>
                    );
                  })}
                  {t.frame && <Paren at="right" first={i === 0} last={i === t.cells.length - 1} />}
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
          <div>
            {!sheet.active && input}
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
            <ProofBox text={hideHints ? undefined : exercise.proof} />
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

