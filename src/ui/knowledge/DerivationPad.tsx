/**
 * Herleitungsmodus: Ein Gesetz selbst aus den Gesetzen herleiten, aus denen es folgt.
 * Jede Zeile wird auf dem Gültigkeitsbereich des Gesetzes geprüft; fertig ist man,
 * sobald die rechte Seite der Aussage erreicht ist.
 */
import { useMemo, useRef, useState } from 'react';
import { isAcceptedVerdict } from '@core/cas/verdict';
import type { StepEvaluation } from '@core/cas/types';
import type { Law } from '@core/knowledge/types';
import { splitEquation } from '@core/knowledge/verify';
import { equals, variables } from '@core/math/ast';
import { toLatex } from '@core/math/latex';
import { normalize } from '@core/math/normalize';
import { asLatex, type ExprNode, type MathTerm } from '@core/math/types';
import { useApp } from '../../app/context';
import { adapter, engine, registry } from '../../app/registry';
import { StepFeedback, VERDICT_UI } from '../feedback/StepFeedback';
import { Keypad } from '../keypad/Keypad';
import { MathField, type MathFieldHandle } from '../math/MathField';
import { MathStatic, RichText } from '../math/MathStatic';
import { Button, Chip } from '../primitives';
import { useKnowledgeNav } from './nav';

interface Line {
  readonly latex: string;
  readonly evaluation: StepEvaluation;
}

const sameShape = (a: ExprNode, b: ExprNode): boolean => equals(normalize(a), normalize(b));

export function DerivationPad({ law, onClose }: { law: Law; onClose: () => void }) {
  const { settings } = useApp();
  const nav = useKnowledgeNav();
  const plugin = registry.module(law.moduleId)!;
  const [lhs, rhs] = splitEquation(law.statement)!;
  const start: MathTerm = { latex: asLatex(toLatex(lhs)), ast: lhs, kind: 'expression' };
  const steps = law.derivation?.steps ?? [];
  const stepAsts = useMemo(() => steps.map((s) => adapter.parse(s.latex)), [steps]);

  const field = useRef<MathFieldHandle>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [last, setLast] = useState<MathTerm>(start);
  const [done, setDone] = useState(false);
  const [hint, setHint] = useState<{ level: 1 | 2 | 3; index: number }>();

  const submit = () => {
    const latex = field.current?.getValue().trim() ?? '';
    if (!latex || done) return;
    const evaluation = engine.evaluateStep({
      previous: last,
      current: asLatex(latex),
      lineIndex: lines.length + 1,
      domain: law.conditions,
      targetForms: [],
      bugPatterns: registry.activeBugPatterns([law.moduleId]),
      rules: registry.rulesFor([law.moduleId]),
    });
    setLines((ls) => [...ls, { latex, evaluation }]);
    if (isAcceptedVerdict(evaluation.verdict)) {
      const parsed = adapter.parse(asLatex(latex));
      if (parsed.ok) {
        setLast(parsed.term);
        if (sameShape(parsed.term.ast, rhs)) setDone(true);
      }
      setHint(undefined);
    }
    if (evaluation.verdict !== 'parse-error') field.current?.setValue('');
  };

  /** Nächster Musterschritt nach der aktuellen Zeile (falls sie einem Schritt entspricht). */
  const nextIndex = (): number => {
    let found = -1;
    stepAsts.forEach((p, i) => {
      if (p.ok && sameShape(p.term.ast, last.ast)) found = i;
    });
    return Math.min(steps.length - 1, Math.max(1, found + 1));
  };

  const askHint = () => {
    const index = hint ? hint.index : nextIndex();
    setHint({ level: Math.min(3, (hint?.level ?? 0) + 1) as 1 | 2 | 3, index });
  };

  const step = hint ? steps[hint.index] : undefined;
  const stepLaw = step?.lawId ? registry.law(step.lawId) : undefined;
  const vars = [...new Set([...variables(lhs), ...variables(rhs)])];

  return (
    <div className="flex h-full flex-col bg-bg">
      <header className="flex shrink-0 items-center gap-2 border-b border-line px-3 py-2">
        <button type="button" onClick={onClose} aria-label="Herleitung schließen" className="flex h-11 w-11 items-center justify-center rounded-xl text-xl text-muted">
          ←
        </button>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">
            Herleiten: {law.code} {law.title}
          </div>
          <div className="text-xs text-muted">Gilt für: {law.conditionsText}</div>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        <div className="mt-3 rounded-xl border border-violet/40 bg-violet/5 px-3 py-2 text-sm">
          Ziel: <MathStatic latex={law.statement} className="text-violet" />
        </div>
        {law.derivedFrom.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-muted">
            Benutzen darfst du:
            {law.derivedFrom.map((id) => {
              const l = registry.law(id);
              return (
                l && (
                  <button key={id} type="button" onClick={() => nav.openLaw(id)}>
                    <Chip tone="accent">
                      {l.code} {l.title}
                    </Chip>
                  </button>
                )
              );
            })}
          </div>
        )}

        <ol className="mt-3 space-y-2">
          <li className="rounded-xl border border-line bg-surface px-3 py-2">
            <div className="text-xs text-muted">Start (linke Seite)</div>
            <MathStatic latex={start.latex} className="text-xl" />
          </li>
          {lines.map((l, i) => {
            const ui = VERDICT_UI[l.evaluation.verdict];
            return (
              <li key={i} className="anim-pop rounded-xl border border-line bg-surface px-3 py-2">
                <div className="flex items-start gap-2">
                  <span className="mt-1 w-5 text-center font-bold">{ui.icon}</span>
                  <div className="min-w-0 flex-1">
                    <MathStatic latex={`=${l.latex}`} className="text-xl" />
                    <StepFeedback evaluation={l.evaluation} final={false} showProgress={false} />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        {hint && step && !done && (
          <div className="anim-pop mt-3 rounded-xl border border-warn/40 bg-warn/5 p-3 text-sm">
            <div className="mb-1 text-xs font-semibold text-warn">Hinweis Stufe {hint.level} von 3</div>
            {hint.level >= 1 && <p>Idee: {step.because}.</p>}
            {hint.level >= 2 && stepLaw && (
              <p className="mt-1">
                Benutze{' '}
                <b>
                  {stepLaw.code} {stepLaw.title}
                </b>
                : <MathStatic latex={stepLaw.statement} className="!text-base" />
              </p>
            )}
            {hint.level === 3 && (
              <div className="mt-2">
                <RichText text={`Nächste Zeile: \\(${step.latex}\\)`} />
                <Button tone="ghost" className="mt-2 !min-h-9 !py-1 text-sm" onClick={() => field.current?.setValue(step.latex)}>
                  In Eingabe übernehmen
                </Button>
              </div>
            )}
          </div>
        )}

        {done ? (
          <div className="anim-pop mt-4 rounded-2xl border border-ok/40 bg-ok/10 p-4">
            <div className="font-semibold text-ok">
              Hergeleitet! {law.code} folgt aus {law.derivedFrom.map((id) => registry.law(id)?.code).join(' und ')}.
            </div>
            <p className="mt-1 text-sm text-muted">{law.derivation?.idea}</p>
            <Button className="mt-3 w-full" onClick={onClose}>
              Zurück zur Karte
            </Button>
          </div>
        ) : (
          <div className="mt-4">
            <div className="mb-1 text-xs text-muted">Nächste Zeile</div>
            <MathField ref={field} ariaLabel="Nächster Herleitungsschritt" onEnter={submit} />
          </div>
        )}
      </div>

      {!done && (
        <Keypad
          spec={plugin.keypad}
          variables={vars.length ? vars : ['a', 'n', 'm']}
          field={() => field.current}
          haptics={settings.haptics}
          onClone={() => field.current?.setValue(lines.at(-1)?.latex ?? last.latex)}
          onSubmit={submit}
          onHint={askHint}
        />
      )}
    </div>
  );
}
