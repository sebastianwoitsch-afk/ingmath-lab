/**
 * „Eigene Aufgabe lösen“: Formel, Term, Gleichung oder System eingeben, Ziel wählen,
 * Lösungsweg ansehen. Gelöst wird mit denselben Regeln wie in den Übungen.
 */
import { FormulaPressArea } from '../knowledge/SymbolSheet';
import { useMemo, useRef, useState } from 'react';
import { GOAL_LABEL, type CustomSolution, type SolverGoal } from '@core/cas/solve/custom';
import type { ModuleId } from '@core/ids';
import { useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { joinSystem, parseInput, solveInput, type ParsedInput } from '../../app/services/solver';
import { Keypad } from '../keypad/Keypad';
import { MathField, type MathFieldHandle } from '../math/MathField';
import { MathStatic } from '../math/MathStatic';
import { Button } from '../primitives';
import { SolutionView } from './SolutionView';
import { FunctionPlot } from '../math/FunctionPlot';
import { autoPlot } from '@core/cas/plot';

/** Buchstaben für die Seite „Var“: übliche Formelzeichen aus Mathe und Technik. */
const LETTERS = ['x', 'y', 'z', 'a', 'b', 'c', 'k', 'm', 'n', 'p', 'q', 'r', 's', 't', 'v', 'h', 'l', 'd', 'F', 'U', 'R', 'I', 'A', 'V'];

const EXAMPLES: { latex: string; system?: string[] }[] = [
  { latex: 'x^2-5x+6=0' },
  { latex: '(x+3)^2' },
  { latex: '\\frac{3}{4}+\\frac{5}{6}' },
  { latex: 'U=R\\cdot I' },
  { latex: '\\sqrt{x+3}=x-3' },
  { latex: '\\mathrm{2F}_{16}' },
  { latex: '\\binom{6}{2}' },
  { latex: '', system: ['2x+y=7', 'x-y=2'] },
  { latex: '', system: ['x+y+z=6', '2x-y+z=3', 'x+2y-z=2'] },
  { latex: '\\lg 25+\\lg 4' },
  { latex: '3e^{2x}=12' },
  { latex: 'x^3-2x^2-5x+6=0' },
  { latex: '\\frac{5x-1}{x^2-1}' },
];

const BASE_LABEL: Record<number, string> = { 2: 'Dual (2)', 8: 'Oktal (8)', 10: 'Dezimal (10)', 16: 'Hex (16)' };

interface Choice {
  readonly goal?: SolverGoal;
  readonly variable?: string;
  readonly base?: number;
}

export function SolverScreen({ onExit }: { onExit: () => void }) {
  const { settings } = useApp();
  const [system, setSystem] = useState(false);
  const [first, setFirst] = useState('');
  const [second, setSecond] = useState('');
  const [third, setThird] = useState('');
  const [choice, setChoice] = useState<Choice>({});
  const [solution, setSolution] = useState<CustomSolution>();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(true);
  const [keypadModule, setKeypadModule] = useState<ModuleId>((registry.modules().find((m) => m.manifest.id === 'eq') ?? registry.modules()[0]!).manifest.id);
  const fieldA = useRef<MathFieldHandle>(null);
  const fieldB = useRef<MathFieldHandle>(null);
  const fieldC = useRef<MathFieldHandle>(null);
  const active = useRef<'a' | 'b' | 'c'>('a');

  const latex = system && second.trim() ? joinSystem(first, second, third) : first;
  const parsed: ParsedInput | undefined = useMemo(() => (latex.trim() ? parseInput(latex) : undefined), [latex]);
  const options = parsed?.ok ? parsed.options : undefined;
  const goal = options && choice.goal && options.goals.includes(choice.goal) ? choice.goal : options?.goal;
  const variable = options && choice.variable && options.variables.includes(choice.variable) ? choice.variable : options?.variable;
  const base = options && choice.base && options.bases.includes(choice.base) ? choice.base : options?.base;
  const decimals = /\d[.,]\d|\{,\}/.test(latex);
  const graph = useMemo(() => (parsed?.ok ? autoPlot(parsed.ast) : undefined), [parsed]);

  const edited = () => {
    setEditing(true);
    setSolution(undefined);
    setError(undefined);
  };

  const solve = () => {
    if (busy) return;
    if (!parsed) return setError('Gib zuerst eine Formel ein.');
    if (!parsed.ok) return setError(parsed.message);
    if (!goal) return;
    setBusy(true);
    setError(undefined);
    // kurz rendern lassen (Knopf „rechnet…“), dann lösen
    setTimeout(() => {
      try {
        const res = solveInput({ ast: parsed.ast, goal, ...(goal === 'rearrange' || goal === 'solve' ? (variable ? { variable } : {}) : {}), ...(goal === 'convert' && base ? { base } : {}) });
        setSolution(res);
        setEditing(false);
      } catch (e) {
        setError(e instanceof Error ? `Das konnte ich nicht lösen: ${e.message}` : 'Das konnte ich nicht lösen.');
      } finally {
        setBusy(false);
      }
    }, 10);
  };

  const loadExample = (ex: (typeof EXAMPLES)[number]) => {
    setChoice({});
    edited();
    if (ex.system) {
      setSystem(true);
      setFirst(ex.system[0]!);
      setSecond(ex.system[1]!);
      setThird(ex.system[2] ?? '');
      setTimeout(() => {
        fieldA.current?.setValue(ex.system![0]!);
        fieldB.current?.setValue(ex.system![1]!);
        fieldC.current?.setValue(ex.system![2] ?? '');
      }, 0);
    } else {
      setSystem(false);
      setFirst(ex.latex);
      setSecond('');
      setThird('');
      setTimeout(() => fieldA.current?.setValue(ex.latex), 0);
    }
  };

  const chip = (on: boolean) => `min-h-9 shrink-0 rounded-full border px-3 text-sm ${on ? 'border-accent bg-accent/10 text-accent font-medium' : 'border-line text-muted'}`;
  const keypadSpec = registry.module(keypadModule)!.keypad;

  return (
    <FormulaPressArea className="flex h-full min-h-0 flex-col">
      <header className="flex shrink-0 items-center gap-3 border-b border-line px-3 py-2">
        <button type="button" onClick={onExit} aria-label="Löser schließen" className="flex h-11 w-11 items-center justify-center rounded-xl text-xl text-muted">
          ✕
        </button>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold">Eigene Aufgabe lösen</div>
          <div className="truncate text-xs text-muted">Term, Gleichung, Formel oder Zahl eingeben</div>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-surface2 p-1 text-sm" role="tablist" aria-label="Art der Eingabe">
          {[false, true].map((sys) => (
            <button
              key={String(sys)}
              type="button"
              role="tab"
              aria-selected={system === sys}
              className={`min-h-9 rounded-lg ${system === sys ? 'bg-surface font-medium shadow-sm' : 'text-muted'}`}
              onClick={() => {
                setSystem(sys);
                edited();
              }}
            >
              {sys ? 'Gleichungssystem' : 'Term oder Gleichung'}
            </button>
          ))}
        </div>

        <div className="mt-3 space-y-2" onPointerDown={() => setEditing(true)}>
          <div onFocusCapture={() => (active.current = 'a')}>
            {system && <div className="mb-1 text-xs text-muted">Gleichung I</div>}
            <MathField
              ref={fieldA}
              ariaLabel={system ? 'Erste Gleichung' : 'Eigene Aufgabe'}
              onEnter={solve}
              onChange={(v) => {
                setFirst(v);
                edited();
              }}
            />
          </div>
          {system && (
            <div onFocusCapture={() => (active.current = 'b')}>
              <div className="mb-1 text-xs text-muted">Gleichung II</div>
              <MathField
                ref={fieldB}
                ariaLabel="Zweite Gleichung"
                onEnter={solve}
                onChange={(v) => {
                  setSecond(v);
                  edited();
                }}
              />
            </div>
          )}
          {system && (
            <div onFocusCapture={() => (active.current = 'c')}>
              <div className="mb-1 text-xs text-muted">Gleichung III (für drei Variablen)</div>
              <MathField
                ref={fieldC}
                ariaLabel="Dritte Gleichung"
                onEnter={solve}
                onChange={(v) => {
                  setThird(v);
                  edited();
                }}
              />
            </div>
          )}
        </div>

        {parsed && !parsed.ok && first.trim() && <div className="mt-2 text-sm text-warn">{parsed.message}</div>}

        {options && (
          <div className="mt-3 space-y-2">
            {options.goals.length > 1 && (
              <div>
                <div className="mb-1 text-xs text-muted">Was soll passieren?</div>
                <div className="flex flex-wrap gap-1.5">
                  {options.goals.map((g) => (
                    <button
                      key={g}
                      type="button"
                      className={chip(g === goal)}
                      onClick={() => {
                        setChoice((c) => ({ ...c, goal: g }));
                        setSolution(undefined);
                      }}
                    >
                      {GOAL_LABEL[g]}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {goal === 'rearrange' && (
              <div>
                <div className="mb-1 text-xs text-muted">Umstellen nach</div>
                <div className="flex flex-wrap gap-1.5">
                  {options.variables.map((v) => (
                    <button
                      key={v}
                      type="button"
                      className={chip(v === variable)}
                      onClick={() => {
                        setChoice((c) => ({ ...c, variable: v }));
                        setSolution(undefined);
                      }}
                    >
                      <MathStatic latex={v} />
                    </button>
                  ))}
                </div>
              </div>
            )}
            {goal === 'convert' && (
              <div>
                <div className="mb-1 text-xs text-muted">Umrechnen ins</div>
                <div className="flex flex-wrap gap-1.5">
                  {options.bases.map((b) => (
                    <button
                      key={b}
                      type="button"
                      className={chip(b === base)}
                      onClick={() => {
                        setChoice((c) => ({ ...c, base: b }));
                        setSolution(undefined);
                      }}
                    >
                      {BASE_LABEL[b] ?? `Basis ${b}`}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <Button className="mt-3 w-full" onClick={solve} disabled={busy || !parsed?.ok}>
          {busy ? 'rechnet…' : 'Lösung anzeigen'}
        </Button>
        {error && <div className="mt-2 text-sm text-bad">{error}</div>}

        {solution && <SolutionView key={latex + goal + variable + base} solution={solution} style={settings.intervalStyle ?? 'paren'} decimals={decimals} />}
        {solution && graph && (
          <div className="mt-3 rounded-2xl border border-line bg-surface p-2">
            <div className="mb-1 text-xs text-muted">Graph</div>
            <FunctionPlot spec={graph} label="Graph der eingegebenen Funktion" />
          </div>
        )}

        {!solution && !first.trim() && (
          <div className="mt-4">
            <div className="mb-1 text-xs text-muted">Beispiele zum Antippen</div>
            <div className="flex flex-wrap gap-1.5">
              {EXAMPLES.map((ex) => (
                <button key={ex.latex || 'sys'} type="button" className="min-h-9 rounded-full border border-line bg-surface px-3 text-sm" onClick={() => loadExample(ex)}>
                  {ex.system ? `System ${ex.system.length}×${ex.system.length}` : <MathStatic latex={ex.latex} />}
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted">
              Gelöst wird mit den Rechenregeln aus den Übungen. Jeder Schritt wird auf Äquivalenz geprüft; über die Chips kommst du zur passenden Wissenskarte. Zahlensysteme:{' '}
              <MathStatic latex="1011_2" />, <MathStatic latex="\\mathrm{2F}_{16}" /> eingeben.
            </p>
          </div>
        )}
      </div>

      {editing ? (
        <div className="shrink-0">
          <div className="flex gap-1 overflow-x-auto border-t border-line px-2 pt-1.5" role="tablist" aria-label="Tastatur">
            {registry.modules().map((m) => (
              <button
                key={m.manifest.id}
                type="button"
                role="tab"
                aria-selected={m.manifest.id === keypadModule}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => setKeypadModule(m.manifest.id)}
                className={`shrink-0 rounded-lg px-2.5 py-1 text-xs ${m.manifest.id === keypadModule ? 'bg-accent/10 font-medium text-accent' : 'text-muted'}`}
              >
                {m.manifest.shortTitle}
              </button>
            ))}
          </div>
          <Keypad
            spec={keypadSpec}
            variables={LETTERS}
            field={() => (system && active.current === 'b' ? fieldB.current : system && active.current === 'c' ? fieldC.current : fieldA.current)}
            haptics={settings.haptics}
            onSubmit={solve}
            submitLabel="Lösen"
            busy={busy}
          />
        </div>
      ) : (
        <div className="safe-bottom shrink-0 border-t border-line px-4 py-2">
          <Button tone="ghost" className="w-full" onClick={() => setEditing(true)}>
            Eingabe bearbeiten
          </Button>
        </div>
      )}
    </FormulaPressArea>
  );
}
