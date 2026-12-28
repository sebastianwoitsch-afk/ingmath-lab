/** Der Ansatz: die Gleichung zur Geschichte selbst aufschreiben. Bei zwei Unbekannten eine nach der anderen. */
import { useNoteTarget } from '../notes/target';
import { useMemo, useRef, useState } from 'react';
import { adapter, registry } from '../../app/registry';
import { useApp } from '../../app/context';
import { judgeSetup } from '@core/learning/guide/setup';
import { toTerm } from '@core/learning/generator/build';
import type { ScratchpadExercise } from '@core/learning/types';
import type { BugPatternId } from '@core/ids';
import { and, isOp } from '@core/math/ast';
import { toLatex, withDecimalDisplay } from '@core/math/latex';
import { normalizeDecimalComma } from '@core/cas/value-line';
import { asLatex, type ExprNode, type MathTerm } from '@core/math/types';
import { signal } from '../feedback/signal';
import { Keypad } from '../keypad/Keypad';
import { MathField, type MathFieldHandle } from '../math/MathField';
import { MathStatic, RichText } from '../math/MathStatic';
import { Button } from '../primitives';
import { useHintGate, useHintLimit } from '../session/limits';

interface Props {
  readonly exercise: ScratchpadExercise;
  readonly hideHints: boolean;
  readonly saved: readonly string[];
  readonly onSaved: (lines: readonly string[]) => void;
  readonly onWrong: (latex: string, bug?: BugPatternId) => void;
  readonly onHint: (level: 1 | 2 | 3) => void;
  readonly onReady: (term: MathTerm, lines: readonly string[]) => void;
}

const read = (latex: string): MathTerm | undefined => {
  const r = adapter.parse(asLatex(normalizeDecimalComma(latex)));
  return r.ok ? r.term : undefined;
};
/** Aus den gesammelten Zeilen wird die Startzeile fürs Rechnen. */
export const setupTerm = (lines: readonly string[]): MathTerm | undefined => {
  const terms = lines.map(read);
  if (!terms.length || terms.some((t) => !t)) return undefined;
  return terms.length === 1 ? terms[0] : toTerm(and(...terms.map((t) => t!.ast)));
};

export function SetupStep({ exercise, hideHints, saved, onSaved, onWrong, onHint, onReady }: Props) {
  const task = exercise.guide!.setup!;
  const { settings } = useApp();
  const field = useRef<MathFieldHandle>(null);
  const [lines, setLines] = useState(saved);
  const [message, setMessage] = useState<{ tone: 'bad' | 'warn' | 'ok'; text: string }>();
  const [level, setLevel] = useState(0);
  useNoteTarget((latex) => field.current?.setValue(latex), true);
  const limit = useHintLimit();
  const gate = useHintGate();
  const pair = exercise.domain.variables.length > 1;
  const collected = useMemo(() => lines.map((l) => read(l)?.ast).filter((x): x is ExprNode => !!x), [lines]);

  const submit = () => {
    const latex = field.current?.getValue().trim() ?? '';
    if (!latex) return;
    const term = read(latex);
    if (!term) return setMessage({ tone: 'warn', text: 'Das konnte ich nicht lesen. Fehlt eine Klammer oder eine Zahl?' });
    const v = judgeSetup(exercise, term.ast, collected);
    if (v.kind === 'note') return setMessage({ tone: 'warn', text: v.text });
    if (v.kind === 'wrong') {
      onWrong(latex, v.bug);
      signal('bad', settings);
      return setMessage({ tone: 'bad', text: v.text });
    }
    const next = [...lines, latex];
    setLines(next);
    onSaved(next);
    field.current?.setValue('');
    setLevel(0);
    signal('ok', settings);
    if (v.kind === 'part') return setMessage({ tone: 'ok', text: 'Gut, das ist die eine Gleichung. Welche zweite Aussage steckt im Text?' });
    const ready = setupTerm(next);
    if (ready) onReady(ready, next);
  };

  const give = (n: 1 | 2 | 3) => {
    setLevel(n);
    onHint(n);
    if (n < 3) return setMessage({ tone: 'warn', text: task.hints[n - 1]! });
    // Die nächste noch fehlende Gleichung eintragen
    const all = isOp(exercise.start.ast, 'And') ? exercise.start.ast.args : [exercise.start.ast];
    const open = all.find((e) => judgeSetup(exercise, e, collected).kind !== 'note') ?? all[0]!;
    field.current?.setValue(withDecimalDisplay(!!exercise.domain.params?.decimals, () => toLatex(open)));
    setMessage({ tone: 'warn', text: 'So kann der Ansatz aussehen. Lies ihn dir durch und schick ihn ab.' });
  };
  const hint = () => {
    const n = Math.min(3, level + 1) as 1 | 2 | 3;
    if (n > limit.max) return;
    if (n === 3) give(n);
    else gate.ask(n, () => give(n));
  };

  const kit = registry.module(exercise.guide!.kit ?? exercise.moduleId)!;
  return (
    <div className="flex min-h-0 flex-1 flex-col" data-testid="setup-step">
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        <p className="mt-3 font-medium">{task.prompt}</p>
        <p className="mt-1 text-sm text-muted">
          <RichText text={exercise.guide!.before.options.find((o) => o.correct)!.text.replace(/^(?!x)/, 'x: ')} />
        </p>
        {lines.map((l, i) => (
          <div key={i} className="mt-2 flex items-center gap-2 rounded-xl border border-ok/40 bg-surface px-3 py-2">
            <span className="font-bold text-ok">✓</span>
            <MathStatic latex={l} className="text-xl" />
          </div>
        ))}
        {gate.offer}
        {message && (
          <p className={`anim-pop mt-3 rounded-xl border p-2.5 text-sm ${message.tone === 'bad' ? 'border-bad/40 bg-bad/5' : message.tone === 'warn' ? 'border-warn/40 bg-warn/5' : 'border-ok/40 bg-ok/5'}`} role="status">
            <RichText text={message.text} terms />
          </p>
        )}
        <div className="mt-3">
          <div className="mb-1 text-xs text-muted">{pair ? (lines.length ? 'Zweite Gleichung' : 'Erste Gleichung') : 'Deine Gleichung'}</div>
          <MathField ref={field} ariaLabel="Ansatz" onEnter={submit} />
          {!hideHints && limit.max > 1 && (
            <div className="mt-2 text-right">
              <Button tone="quiet" className="text-sm" onClick={() => give(3)}>
                Ansatz zeigen
              </Button>
            </div>
          )}
        </div>
      </div>
      <Keypad spec={kit.keypad} variables={pair ? ['x', 'y'] : ['x']} field={() => field.current} haptics={settings.haptics} onSubmit={submit} {...(hideHints ? {} : { onHint: hint })} />
    </div>
  );
}
