/**
 * Nachbau der Bedienung des fx-87DE X (Berechnungen): gleiche Tastenplätze, SHIFT- und ALPHA-Belegung, gleiche Rangfolge.
 * Das Aussehen ist bewusst das der App. Gerechnet wird in core/calculator.
 */
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { decimalLatex, dmsLatex, engLatex, engStart, exactLatex, factorLatex } from '@core/calculator/display';
import { evaluateLine, MEMORIES, memoriesIn, type MemoryName } from '@core/calculator/evaluate';
import { add, CalcError, int, neg, type Num } from '@core/calculator/exact';
import { useApp } from '../../app/context';
import { FACTORY, loadCalc, saveCalc, type CalcState } from '../../app/services/calc-memory';
import { guardTap } from '../keypad/tap-guard';
import { MathField, type MathFieldHandle } from '../math/MathField';
import { MathStatic } from '../math/MathStatic';
import { DIGIT_KEYS, TOP_KEYS, type CalcAct, type CalcKey } from './keys';

type View = { readonly k: 'exact' } | { readonly k: 'dec' } | { readonly k: 'mixed' } | { readonly k: 'eng'; readonly e: number } | { readonly k: 'dms' } | { readonly k: 'fact' };
type Panel = 'menu' | 'setup' | 'io' | 'angle' | 'format' | 'digits-fix' | 'digits-sci' | 'norm' | 'optn' | 'recall' | 'reset';
interface Result { readonly value: Num; readonly view: View; /** „→A“ nach STO, „M+“ */ readonly tag?: string }
interface Calc { readonly names: readonly MemoryName[]; readonly at: number }

const UNIT_NAME = { D: 'Gradmaß (D)', R: 'Bogenmaß (R)', G: 'Gon (G)' } as const;
const TONE = { digit: 'bg-surface2 text-text', op: 'bg-surface2 text-accent', edit: 'bg-bad/15 text-bad', eq: 'bg-accent text-accent-ink' } as const;

function Label({ text }: { text: string }) {
  return text.startsWith('$') ? <MathStatic latex={text.slice(1, -1)} /> : <>{text}</>;
}

export function CalculatorScreen({ onClose }: { onClose: () => void }) {
  const { settings } = useApp();
  const [st, setSt] = useState<CalcState>(loadCalc);
  const field = useRef<MathFieldHandle>(null);
  const [mod, setMod] = useState<'shift' | 'alpha' | 'sto'>();
  const [res, setRes] = useState<Result>();
  const [error, setError] = useState<string>();
  const [panel, setPanel] = useState<Panel>();
  const [calc, setCalc] = useState<Calc>();
  const [note, setNote] = useState<string>();
  /** Stelle im Verlauf, wenn mit ▲▼ geblättert wird. */
  const [back, setBack] = useState(0);
  /** Zeile, die CALC gerade mit Werten füllt. */
  const calcLine = useRef('');
  useEffect(() => saveCalc(st), [st]);

  const line = (): string => field.current?.getValue() ?? '';
  const clear = (): void => { field.current?.setValue(''); setRes(undefined); setError(undefined); setCalc(undefined); setBack(0); };
  const env = { unit: st.unit, ans: st.ans, memory: st.memory };
  const run = <T,>(f: () => T): T | undefined => {
    try {
      return f();
    } catch (e) {
      setRes(undefined);
      setError(e instanceof CalcError ? e.kind : 'Syntax ERROR');
      return undefined;
    }
  };
  const viewFor = (v: Num, exact = st.exactFirst): View => (exact && exactLatex(v) !== undefined ? { k: 'exact' } : { k: 'dec' });

  function compute(exact = st.exactFirst, latex = line(), memory = st.memory): void {
    if (!latex.trim()) return;
    const v = run(() => evaluateLine(latex, { ...env, memory }));
    if (!v) return;
    setError(undefined);
    setRes({ value: v, view: viewFor(v, exact) });
    setBack(0);
    setSt((s) => ({ ...s, memory, ans: v, history: [latex, ...s.history.filter((h) => h !== latex)].slice(0, 30) }));
  }
  /** Wert der Zeile, nach „=“ das Ergebnis selbst. */
  const current = (): Num | undefined => res?.value ?? (line().trim() ? run(() => evaluateLine(line(), env)) : st.ans);
  function store(m: MemoryName): void {
    const v = current();
    if (!v) return;
    setSt((s) => ({ ...s, ans: v, memory: { ...s.memory, [m]: v } }));
    setError(undefined);
    setRes({ value: v, view: viewFor(v), tag: `→ ${m}` });
  }
  function toM(sign: 1 | -1): void {
    const v = current();
    if (!v) return;
    const sum = run(() => add(st.memory.M ?? int(0), sign > 0 ? v : neg(v)));
    if (!sum) return;
    setSt((s) => ({ ...s, ans: v, memory: { ...s.memory, M: sum } }));
    setRes({ value: v, view: viewFor(v), tag: sign > 0 ? 'M+' : 'M−' });
  }
  const show = (view: View): void => { if (res) setRes({ ...res, view }); };

  function startCalc(): void {
    const names = memoriesIn(line());
    if (!names.length) return compute();
    calcLine.current = line();
    setRes(undefined);
    setCalc({ names, at: 0 });
    field.current?.setValue('');
  }
  /** „=“ bei CALC: Wert übernehmen, nächste Variable oder ausrechnen. Leer heißt: alter Wert bleibt. */
  function nextCalc(c: Calc, exact: boolean): void {
    const name = c.names[c.at]!;
    const typed = line().trim();
    const v = typed ? run(() => evaluateLine(typed, env)) : (st.memory[name] ?? int(0));
    if (!v) return;
    const memory = { ...st.memory, [name]: v };
    setSt((s) => ({ ...s, memory }));
    setError(undefined);
    if (c.at + 1 < c.names.length) {
      setCalc({ ...c, at: c.at + 1 });
      field.current?.setValue('');
      return;
    }
    setCalc(undefined);
    field.current?.setValue(calcLine.current);
    compute(exact, calcLine.current, memory);
  }

  function insert(latex: string, onAns: boolean): void {
    if (error) setError(undefined);
    if (res) {
      // Nach „=“: Rechenzeichen rechnen mit dem Ergebnis weiter, alles andere beginnt neu
      setRes(undefined);
      field.current?.setValue(onAns ? '\\operatorname{Ans}' : '');
    }
    setBack(0);
    field.current?.insert(latex);
  }
  function act(a: CalcAct): void {
    setNote(undefined);
    if (a.t === 'later') return setNote(`${a.what} hat das Gerät, dieser Nachbau noch nicht.`);
    if (a.t === 'ins') return insert(a.latex, !!a.onAns);
    const v = res?.value;
    switch (a.id) {
      case 'eq': return calc ? nextCalc(calc, st.exactFirst) : compute();
      case 'approx': return calc ? nextCalc(calc, false) : compute(false);
      case 'ac': return clear();
      case 'del': return res || error ? edit('end') : field.current?.command('deleteBackward');
      case 'close-paren': return field.current?.command('moveToNextChar');
      case 'sd': return v && res ? show(res.view.k === 'dec' && exactLatex(v) !== undefined ? { k: 'exact' } : { k: 'dec' }) : undefined;
      case 'mixed': return v && exactLatex(v) !== undefined ? show(res?.view.k === 'mixed' ? { k: 'exact' } : { k: 'mixed' }) : undefined;
      case 'dms': return v ? show(res?.view.k === 'dms' ? { k: 'dec' } : { k: 'dms' }) : setNote('Hier wandelt °′″ ein Ergebnis um: erst „=“, dann °′″. Das Eintippen von Minuten und Sekunden kommt später.');
      case 'eng':
      case 'engBack': {
        if (!v) return;
        const start = engStart(v.v);
        return show({ k: 'eng', e: res?.view.k === 'eng' ? res.view.e + (a.id === 'eng' ? -3 : 3) : a.id === 'eng' ? start : start + 3 });
      }
      case 'fact': return !v ? setNote('Erst „=“ drücken, dann zerlegt FACT das Ergebnis in Primfaktoren.') : factorLatex(v) ? show({ k: 'fact' }) : setNote('FACT zerlegt nur natürliche Zahlen mit höchstens zehn Stellen.');
      case 'sto': return setMod('sto');
      case 'recall': return setPanel('recall');
      case 'mplus': return toM(1);
      case 'mminus': return toM(-1);
      case 'menu': return setPanel('menu');
      case 'setup': return setPanel('setup');
      case 'optn': return setPanel('optn');
      case 'calc': return startCalc();
      case 'reset': return setPanel('reset');
    }
  }
  /** Zurück in die Eingabe: Die Zeile bleibt stehen und lässt sich ändern. */
  function edit(to: 'start' | 'end'): void {
    setRes(undefined);
    setError(undefined);
    const s = line();
    field.current?.setValue(s);
    if (to === 'start') for (let i = 0; i < 200; i++) field.current?.command('moveToPreviousChar');
  }
  function arrow(d: 'left' | 'right' | 'up' | 'down'): void {
    setNote(undefined);
    if (d === 'left' || d === 'right') {
      if (res || error) return edit(d === 'left' ? 'end' : 'start');
      // ▶ springt ins nächste leere Kästchen: von der Basis des log ins Argument
      if (d === 'right' && field.current?.after().includes('\\placeholder')) return field.current.command('moveToNextPlaceholder');
      return field.current?.command(d === 'left' ? 'moveToPreviousChar' : 'moveToNextChar');
    }
    // Im leeren Feld oder nach „=“ blättern ▲▼ durch frühere Rechnungen
    if (res || error || back > 0 || !line().trim()) {
      const n = Math.max(0, Math.min(st.history.length, back + (d === 'up' ? (res && back === 0 ? 2 : 1) : -1)));
      setBack(n);
      setRes(undefined);
      setError(undefined);
      field.current?.setValue(n ? st.history[n - 1]! : '');
      return;
    }
    field.current?.command(d === 'up' ? 'moveUp' : 'moveDown');
  }

  function press(k: CalcKey): void {
    if (mod === 'sto') {
      setMod(undefined);
      if (k.alpha && k.alpha !== 'e') store(k.alpha);
      else setNote('Nach STO kommt eine Taste mit rotem Buchstaben, zum Beispiel (−) für A.');
      return;
    }
    const m = mod;
    setMod(undefined);
    if (m === 'alpha') return k.alpha ? (setNote(undefined), insert(k.alpha, false)) : undefined;
    if (panel) {
      // Offenes Menü: Ziffer wählt den Punkt, AC schließt
      if (k.id === 'ac') return setPanel(undefined);
      const rows = PANELS[panel].rows;
      const n = Number(k.id);
      if (Number.isInteger(n)) rows[numbered ? n : n - 1]?.[1]?.();
      return;
    }
    act(m === 'shift' && k.shift ? k.shift.act : k.act);
  }
  const tap = (f: () => void) => (e: PointerEvent): void => {
    e.preventDefault();
    guardTap(e.nativeEvent);
    if (settings.haptics) navigator.vibrate?.(8);
    f();
  };

  const shown = (r: Result): string => {
    const dec = decimalLatex(r.value.v, st.format);
    const w = r.view;
    return w.k === 'eng' ? engLatex(r.value.v, w.e) : w.k === 'dms' ? dmsLatex(r.value.v) : w.k === 'fact' ? (factorLatex(r.value) ?? dec) : w.k === 'dec' ? dec : (exactLatex(r.value, w.k === 'mixed') ?? dec);
  };

  const fnKey = (label: string, aria: string, onTap: () => void, { on, shift, wide = '' }: { on?: boolean; shift?: string; wide?: string } = {}): ReactNode => (
    <button key={label} type="button" aria-label={aria} aria-pressed={on} onPointerDown={tap(onTap)} onClick={(e) => e.preventDefault()} className={`relative flex h-9 touch-none select-none items-center justify-center rounded-lg pt-1 text-[11px] ${wide} font-semibold active:scale-95 ${on ? 'bg-accent text-accent-ink' : 'bg-surface text-text border border-line'}`}>
      {shift && <span aria-hidden className="absolute left-1 top-0 text-[9px] text-warn">{shift}</span>}
      {label}
    </button>
  );
  const key = (k: CalcKey, tall: boolean): ReactNode => (
    <button
      key={k.id}
      type="button"
      data-calc-key={k.id}
      aria-label={mod === 'shift' && k.shift ? k.shift.aria : (mod === 'alpha' || mod === 'sto') && k.alpha ? `Speicher ${k.alpha}` : k.aria}
      onPointerDown={tap(() => press(k))}
      onClick={(e) => e.preventDefault()}
      onContextMenu={(e) => e.preventDefault()}
      className="flex min-w-0 touch-none select-none flex-col items-stretch active:scale-95"
    >
      <span aria-hidden className={`flex h-[15px] items-center justify-between overflow-visible whitespace-nowrap px-0.5 text-[10px] leading-none ${mod === 'shift' ? '' : 'opacity-90'}`}>
        <span className="font-medium text-warn">{k.shift && <Label text={k.shift.label} />}</span>
        <span className="font-semibold text-bad">{k.alpha}</span>
      </span>
      <span className={`calc-key flex items-center justify-center rounded-lg font-medium ${tall ? 'h-10 text-lg' : 'h-9 text-[14px]'} ${k.tone ? TONE[k.tone] : 'border border-line bg-surface text-text'} ${(mod === 'alpha' || mod === 'sto') && k.alpha ? 'ring-2 ring-bad/70' : ''} ${mod === 'shift' && k.shift ? 'ring-1 ring-warn/70' : ''}`}>
        <Label text={k.label} />
      </span>
    </button>
  );

  const choose = (p: Partial<CalcState>): void => { setSt((s) => ({ ...s, ...p })); setPanel(undefined); if (res) setRes({ ...res, view: res.view.k === 'dec' || res.view.k === 'exact' ? (p.exactFirst === false || !(p.exactFirst ?? st.exactFirst) || exactLatex(res.value) === undefined ? { k: 'dec' } : { k: 'exact' }) : res.view }); };
  type Row = readonly [label: string, go: (() => void) | undefined, on?: boolean];
  const PANELS: Record<Panel, { readonly title: string; readonly rows: readonly Row[] }> = {
    menu: { title: 'MENU', rows: [['Berechnungen', () => setPanel(undefined), true], ['Basis-N', undefined], ['Statistik', undefined], ['Verteilungsfunktionen', undefined], ['Tabellenkalkulation', undefined], ['Tabellen', undefined], ['Berechnungen prüfen', undefined]] },
    setup: { title: 'SETUP', rows: [['Eingabe/Ausgabe', () => setPanel('io')], ['Winkeleinheit', () => setPanel('angle')], ['Zahlenformat', () => setPanel('format')]] },
    io: { title: 'Eingabe/Ausgabe', rows: [['Mathe → Mathe', () => choose({ exactFirst: true }), st.exactFirst], ['Mathe → Dezim.', () => choose({ exactFirst: false }), !st.exactFirst]] },
    angle: { title: 'Winkeleinheit', rows: (['D', 'R', 'G'] as const).map((u): Row => [UNIT_NAME[u], () => choose({ unit: u }), st.unit === u]) },
    format: { title: 'Zahlenformat', rows: [['Fix: feste Nachkommastellen', () => setPanel('digits-fix'), st.format.kind === 'fix'], ['Sci: Zehnerpotenz', () => setPanel('digits-sci'), st.format.kind === 'sci'], ['Norm: normal', () => setPanel('norm'), st.format.kind === 'norm']] },
    'digits-fix': { title: 'Fix: Nachkommastellen', rows: Array.from({ length: 10 }, (_, n): Row => [String(n), () => choose({ format: { kind: 'fix', n } }), st.format.kind === 'fix' && st.format.n === n]) },
    'digits-sci': { title: 'Sci: geltende Stellen (0 = 10)', rows: Array.from({ length: 10 }, (_, n): Row => [String(n), () => choose({ format: { kind: 'sci', n } }), st.format.kind === 'sci' && st.format.n === n]) },
    norm: { title: 'Norm', rows: [1, 2].map((n): Row => [`Norm ${n}: Zehnerpotenz erst unter ${n === 1 ? '0,01' : '0,000000001'}`, () => choose({ format: { kind: 'norm', n } }), st.format.kind === 'norm' && st.format.n === n]) },
    optn: { title: 'OPTN: Hyperbelfunktionen', rows: (['sinh', 'cosh', 'tanh', 'sinh⁻¹', 'cosh⁻¹', 'tanh⁻¹'] as const).map((f): Row => [f, () => { setPanel(undefined); insert(`\\${f.slice(0, 4)}${f.length > 4 ? '^{-1}' : ''}\\left(#?\\right)`, false); }]) },
    recall: { title: 'RECALL: Speicher', rows: MEMORIES.map((m): Row => [`${m} = ${plain(decimalLatex((st.memory[m] ?? int(0)).v, st.format))}`, () => { setPanel(undefined); insert(m, false); }]) },
    reset: { title: 'Zurücksetzen?', rows: [['Ja, Speicher und Einstellungen löschen', () => { setSt(FACTORY); clear(); setPanel(undefined); }], ['Nein', () => setPanel(undefined)]] },
  };
  const indicator = [mod === 'shift' && 'S', mod === 'alpha' && 'A', mod === 'sto' && 'STO'].filter(Boolean).join(' ');
  const numbered = panel === 'digits-fix' || panel === 'digits-sci';

  return (
    <div className="flex h-full flex-col bg-bg" data-testid="calculator">
      <header className="flex shrink-0 items-center gap-2 px-2 pb-1 pt-[max(env(safe-area-inset-top),6px)]">
        <button type="button" onClick={onClose} aria-label="Rechner schließen" className="flex h-11 w-11 items-center justify-center rounded-xl text-xl text-muted">✕</button>
        <div className="min-w-0">
          <div className="text-sm font-semibold">Rechner</div>
          <div className="truncate text-xs text-muted">bedient sich wie der fx-87DE X</div>
        </div>
      </header>

      <div className="mx-3 flex min-h-[96px] flex-1 flex-col overflow-hidden rounded-2xl border border-line bg-surface" data-testid="calc-display">
        <div className="flex h-6 shrink-0 items-center justify-between px-3 text-[11px] font-semibold text-muted">
          <span className="text-warn" data-testid="calc-mod">{indicator}</span>
          <span className="flex gap-2">
            {(st.memory.M?.v ?? 0) !== 0 && <span>M</span>}
            <span data-testid="calc-unit">{st.unit}</span>
            {st.format.kind !== 'norm' && <span>{st.format.kind.toUpperCase()}</span>}
            <span>{st.exactFirst ? 'Mathe' : 'Dezim.'}</span>
          </span>
        </div>
        {calc && <div className="px-3 text-sm">Wert für <b>{calc.names[calc.at]}</b>? <span className="text-muted">Jetzt {plain(decimalLatex((st.memory[calc.names[calc.at]!] ?? int(0)).v, st.format))}, mit = weiter</span></div>}
        <div className={`calc-field px-1 ${panel ? 'hidden' : ''}`}>
          <MathField ref={field} ariaLabel="Eingabe des Rechners" onEnter={() => act({ t: 'fn', id: 'eq' })} onChange={() => { if (error) setError(undefined); }} className="!rounded-none !border-0 !bg-transparent" />
        </div>
        {!panel && (
          <div className="mt-auto min-h-12 overflow-x-auto px-3 pb-2 text-right text-2xl" aria-live="polite" data-testid="calc-result">
            {error ? <span className="text-base font-semibold text-bad">{error}<span className="block text-xs font-normal text-muted">{error === 'Math ERROR' ? 'Das ist nicht definiert oder zu groß.' : 'Hier fehlt etwas oder steht zu viel.'} ◀ oder ▶ zum Ändern, AC löscht.</span></span> : res && <>{res.tag && <span className="mr-2 text-sm text-muted">{res.tag}</span>}<MathStatic latex={shown(res)} /></>}
          </div>
        )}
        {panel && (
          <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-2" data-testid="calc-panel">
            <div className="flex items-center justify-between px-1 text-xs font-semibold text-muted">{PANELS[panel].title}<button type="button" className="min-h-8 px-2 text-accent" onClick={() => setPanel(undefined)}>AC</button></div>
            <div className={numbered ? 'grid grid-cols-5 gap-1' : panel === 'recall' || panel === 'optn' ? 'grid grid-cols-2 gap-1' : 'space-y-1'}>
              {PANELS[panel].rows.map(([label, go, on], i) => (
                <button key={label} type="button" disabled={!go} onClick={go} className={`flex min-h-9 w-full items-center gap-2 rounded-lg px-2 text-left text-sm ${on ? 'bg-accent/15 text-accent' : 'bg-surface2'} disabled:opacity-50`}>
                  {!numbered && panel !== 'recall' && <span className="text-xs text-muted">{i + 1}</span>}
                  <span className="min-w-0 flex-1">{label}</span>
                  {!go && <span className="text-[10px] text-muted">kommt später</span>}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="min-h-5 px-4 pt-1 text-xs text-muted" aria-live="polite">{note}</div>

      <div className="safe-bottom shrink-0 px-2 pb-2">
        <div className="grid grid-cols-[1fr_1fr_1.7fr_1fr_1fr] items-center gap-1.5">
          {fnKey('SHIFT', 'SHIFT', () => setMod(mod === 'shift' ? undefined : 'shift'), { on: mod === 'shift' })}
          {fnKey('ALPHA', 'ALPHA', () => setMod(mod === 'alpha' ? undefined : 'alpha'), { on: mod === 'alpha' })}
          <div className="row-span-2 grid h-[78px] grid-cols-3 grid-rows-3 rounded-2xl bg-surface2 text-muted" role="group" aria-label="Pfeiltasten">
            {([['up', '▲', 'hoch', 'col-start-2 row-start-1'], ['left', '◀', 'links', 'col-start-1 row-start-2'], ['right', '▶', 'rechts', 'col-start-3 row-start-2'], ['down', '▼', 'runter', 'col-start-2 row-start-3']] as const).map(([d, s, l, c]) => (
              <button key={d} type="button" aria-label={`Pfeil ${l}`} onPointerDown={tap(() => arrow(d))} onClick={(e) => e.preventDefault()} className={`${c} touch-none select-none rounded-lg active:bg-surface`}>{s}</button>
            ))}
          </div>
          {fnKey('MENU', mod === 'shift' ? 'SETUP' : 'MENU', () => { const s = mod === 'shift'; setMod(undefined); act({ t: 'fn', id: s ? 'setup' : 'menu' }); }, { shift: 'SETUP' })}
          {fnKey('ON', 'Einschalten', () => { setMod(undefined); setPanel(undefined); clear(); })}
          {fnKey('OPTN', 'OPTN', () => { setMod(undefined); act({ t: 'fn', id: 'optn' }); })}
          {fnKey('CALC', 'CALC', () => { setMod(undefined); act({ t: 'fn', id: 'calc' }); })}
          {fnKey('x', 'Variable x', () => { setMod(undefined); setNote(undefined); if (mod === 'sto') store('x'); else insert('x', false); }, { wide: 'col-span-2' })}
        </div>
        {TOP_KEYS.map((row, i) => <div key={i} className="mt-0.5 grid grid-cols-6 gap-1.5">{row.map((k) => key(k, false))}</div>)}
        {DIGIT_KEYS.map((row, i) => <div key={i} className="mt-0.5 grid grid-cols-5 gap-1.5">{row.map((k) => key(k, true))}</div>)}
      </div>
    </div>
  );
}
/** Dezimalzahl als Text: 1{,}5 × 10^{3} → 1,5 · 10^3 */
const plain = (latex: string): string => latex.replace(/\{,\}/g, ',').replace(/\\times/g, ' · ').replace(/\^\{(-?\d+)\}/g, '^$1').replace(/-/g, '−');
