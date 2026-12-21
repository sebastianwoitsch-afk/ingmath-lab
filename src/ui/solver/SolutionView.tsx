/** Anzeige einer gelösten eigenen Aufgabe: Ergebnis, Wege als Reiter, Schritte mit Gesetzes-Chips. */
import { useState } from 'react';
import { GOAL_LABEL, type CustomSolution, type SolvedStep } from '@core/cas/solve/custom';
import { setToLatex, type IntervalStyle } from '@core/cas/solve/notation';
import { isStatement, numR } from '@core/math/ast';
import { valueToNumber, type Value } from '@core/math/evaluate';
import { toLatex, withDecimalDisplay } from '@core/math/latex';
import { PROBE_RULE_ID } from '@core/cas/rules/common';
import type { RuleId } from '@core/ids';
import { registry } from '../../app/registry';
import { useKnowledgeNav } from '../knowledge/nav';
import { WhyLine } from '../knowledge/WhyLine';
import { MathStatic } from '../math/MathStatic';

const fmt = (x: number, digits = 6) => x.toLocaleString('de-DE', { maximumFractionDigits: digits });

/** Endet die Dezimaldarstellung? (Nenner nur aus Zweien und Fünfen) */
function finiteDecimal(den: number): boolean {
  let d = den;
  for (const p of [2, 5]) while (d % p === 0) d /= p;
  return d === 1;
}

/** Dezimalschreibweise hinter einem exakten Wert: „=4,75“ bzw. „≈0,3333“ (leer bei ganzen Zahlen). */
function decimalTail(v: Value): string {
  if (!v.exact) return `\\approx ${fmt(v.value, 4).replace(',', '{,}')}`;
  if (v.value.den === 1) return '';
  const finite = finiteDecimal(v.value.den);
  return `${finite ? '=' : '\\approx '}${fmt(valueToNumber(v), finite ? 10 : 4).replace(',', '{,}')}`;
}

/** Zahlenwert als LaTeX: exakt (Bruch) plus Dezimalzahl bzw. Näherung. */
export function valueLatex(v: Value): string {
  return v.exact ? toLatex(numR(v.value)) + decimalTail(v) : decimalTail(v);
}

function resultLatex(s: CustomSolution, style: IntervalStyle): string | undefined {
  if (s.solution && s.unknown) return `L=${setToLatex(s.solution, style)}`;
  if (s.system) {
    const sol = s.system.solution;
    if (sol.kind === 'point') return `L=\\left\\{\\left(${toLatex(numR(sol.x))};\\,${toLatex(numR(sol.y))}\\right)\\right\\}`;
    if (sol.kind === 'none') return 'L=\\{\\}';
    return undefined;
  }
  const best = s.ways[0];
  if (s.input.goal === 'evaluate') {
    if (best?.reached) {
      const f = toLatex(best.final);
      const tail = s.value ? decimalTail(s.value) : '';
      // „4,75 = 4,75“ vermeiden, wenn das Ergebnis schon als Dezimalzahl dasteht
      return tail.startsWith('=') && tail.slice(1) === f ? f : f + tail;
    }
    return s.value ? valueLatex(s.value) : undefined;
  }
  return best?.reached ? toLatex(best.final) : undefined;
}

function Step({ step, index, statement, decimals }: { step: SolvedStep; index: number; statement: boolean; decimals: boolean }) {
  const nav = useKnowledgeNav();
  const rule = registry.rule(step.ruleId as RuleId);
  const law = rule ? registry.lawsForRule(rule.id)[0] : undefined;
  const probe = step.ruleId === PROBE_RULE_ID;
  const prefix = !statement ? '=' : probe ? '' : step.relation === 'implied' ? '\\Rightarrow\\;' : '\\Leftrightarrow\\;';
  return (
    <li className="border-l-2 border-accent/40 pl-3">
      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
        <span className="font-semibold text-accent">{index + 1}.</span>
        {law ? (
          <button type="button" className="rounded-full border border-line px-2 py-0.5 text-left" onClick={() => nav.openLaw(law.id)}>
            {law.code} · {rule!.name}
          </button>
        ) : (
          <span>{rule?.name ?? (probe ? 'Probe' : 'Umformen')}</span>
        )}
      </div>
      <WhyLine ruleId={step.ruleId} />
      <MathStatic latex={`${prefix}${withDecimalDisplay(decimals, () => toLatex(step.ast))}`} className="text-lg" />
      {step.relation === 'implied' && <div className="text-[11px] text-warn">Folgerung, keine Äquivalenz: Am Ende ist eine Probe nötig.</div>}
      {step.relation === 'equivalent-restricted' && <div className="text-[11px] text-muted">Gilt nur, wo der Ausgangsterm definiert ist.</div>}
      {probe && <div className="text-[11px] text-muted">Jeden Kandidaten in die Ausgangsgleichung einsetzen; was nicht passt, fällt weg.</div>}
    </li>
  );
}

export function SolutionView({ solution, style, decimals = false }: { solution: CustomSolution; style: IntervalStyle; decimals?: boolean }) {
  const [tab, setTab] = useState(0);
  const s = solution;
  const way = s.ways[Math.min(tab, s.ways.length - 1)];
  const result = withDecimalDisplay(decimals, () => resultLatex(s, style));
  const statement = isStatement(s.input.ast);
  const complete = s.ways.some((w) => w.reached);

  return (
    <div className="anim-pop mt-4 space-y-3" data-testid="solution">
      <div className={`rounded-2xl border p-4 ${result ? 'border-ok/40 bg-ok/10' : 'border-warn/40 bg-warn/5'}`}>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted">{GOAL_LABEL[s.input.goal]} · Ergebnis</div>
        {s.definition && (
          <div className="mt-1">
            <MathStatic latex={`D=${setToLatex(s.definition, style)}`} className="text-base text-muted" />
          </div>
        )}
        {result ? (
          <div className="mt-1">
            <MathStatic latex={result} className="text-2xl text-ok" />
          </div>
        ) : s.truth !== undefined ? (
          <div className={`mt-1 text-xl font-semibold ${s.truth ? 'text-ok' : 'text-bad'}`}>{s.truth ? 'Die Aussage ist wahr.' : 'Die Aussage ist falsch.'}</div>
        ) : s.system?.solution.kind === 'all' ? (
          <div className="mt-1 text-lg font-semibold">Unendlich viele Lösungen: Beide Gleichungen beschreiben dieselbe Gerade.</div>
        ) : (
          <div className="mt-1 text-sm">Kein vollständiger Lösungsweg gefunden.</div>
        )}
        {s.sides && (
          <div className="mt-1 text-sm text-muted">
            Links {s.sides[0] ? <MathStatic latex={valueLatex(s.sides[0])} /> : 'nicht definiert'}, rechts {s.sides[1] ? <MathStatic latex={valueLatex(s.sides[1])} /> : 'nicht definiert'}.
          </div>
        )}
        {s.solution && s.solution.length === 0 && <div className="mt-1 text-sm text-muted">Keine reelle Zahl erfüllt die Gleichung.</div>}
      </div>

      {s.ways.length > 0 && way && (
        <div className="rounded-2xl border border-line bg-surface p-3">
          {s.ways.length > 1 && (
            <div className="-mx-1 mb-3 flex gap-1.5 overflow-x-auto px-1" role="tablist" aria-label="Lösungswege">
              {s.ways.map((w, i) => (
                <button
                  key={w.recipeId}
                  type="button"
                  role="tab"
                  aria-selected={i === tab}
                  onClick={() => setTab(i)}
                  className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium ${i === tab ? 'border-accent bg-accent/10 text-accent' : 'border-line text-muted'}`}
                >
                  Weg {i + 1}: {w.label}
                </button>
              ))}
            </div>
          )}
          <div className="mb-2 text-xs font-semibold text-muted">
            {complete ? (s.ways.length > 1 ? `${way.label} · ${way.steps.length} ${way.steps.length === 1 ? 'Schritt' : 'Schritte'}` : `Lösungsweg: ${way.label}`) : 'Soweit kommt die Schritt-für-Schritt-Lösung'}
          </div>
          {way.assumption && <div className="mb-2 rounded-lg bg-surface2 px-2 py-1 text-xs text-muted">Annahme: {way.assumption}</div>}
          <ol className="space-y-2">
            <li className="px-3">
              <div className="text-[11px] text-muted">Start</div>
              <MathStatic latex={withDecimalDisplay(decimals, () => toLatex(s.input.ast))} className="text-lg" />
            </li>
            {way.steps.map((st, i) => (
              <Step key={i} step={st} index={i} statement={statement} decimals={decimals} />
            ))}
          </ol>
          {!complete && (
            <p className="mt-3 text-xs text-muted">
              Weiter reichen die Rechenregeln der App hier nicht.{result || s.truth !== undefined ? ' Das Ergebnis oben stammt direkt aus der exakten Rechnung.' : ''}
            </p>
          )}
        </div>
      )}
      {s.ways.length === 0 && !result && s.truth === undefined && (
        <p className="text-sm text-muted">Für diese Eingabe und dieses Ziel kennt die App kein Verfahren. Versuche ein anderes Ziel oder schreibe die Aufgabe anders.</p>
      )}
    </div>
  );
}
