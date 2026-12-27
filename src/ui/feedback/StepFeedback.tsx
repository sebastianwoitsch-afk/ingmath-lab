/** Rückmeldung zu einer Schmierblatt-Zeile: Urteil, Fehlermuster, Zahlen-Gegenbeweis. */
import { useState } from 'react';
import { useApp } from '../../app/context';
import { SetComparison } from './SetLine';
import type { Counterexample, StepEvaluation } from '@core/cas/types';
import type { Rational } from '@core/math/types';
import { registry } from '../../app/registry';
import { MathStatic, RichText } from '../math/MathStatic';
import { Button, Chip } from '../primitives';
import { useKnowledgeNav } from '../knowledge/nav';

export const VERDICT_UI = {
  equivalent: { icon: '✓', tone: 'ok', label: 'äquivalent' },
  'equivalent-restricted': { icon: '≈', tone: 'warn', label: 'nur eingeschränkt gleich' },
  implied: { icon: '⇒', tone: 'warn', label: 'nur Folgerung – Probe nötig' },
  'lost-solutions': { icon: '✗', tone: 'bad', label: 'Lösung verloren' },
  'not-equivalent': { icon: '✗', tone: 'bad', label: 'nicht äquivalent' },
  rounded: { icon: '≈', tone: 'warn', label: 'gerundet' },
  unchanged: { icon: '=', tone: 'muted', label: 'unverändert' },
  'parse-error': { icon: '?', tone: 'warn', label: 'nicht lesbar' },
  undecided: { icon: '?', tone: 'muted', label: 'nicht entscheidbar' },
} as const;

const fmt = (v: Rational | number): string =>
  typeof v === 'number' ? v.toFixed(3) : v.den === 1 ? String(v.num) : `\\frac{${v.num}}{${v.den}}`;

export function CounterexampleView({ ce, labels = ['vorherige Zeile', 'deine Zeile'] }: { ce: Counterexample; labels?: readonly [string, string] }) {
  const assignment = Object.entries(ce.assignment)
    .map(([k, v]) => `${k}=${v.den === 1 ? v.num : `\\frac{${v.num}}{${v.den}}`}`)
    .join(',\\;');
  const row = (title: string, t: Counterexample['before']) => (
    <div className="rounded-xl bg-surface2 p-2.5">
      <div className="mb-1 text-xs text-muted">{title}</div>
      <MathStatic latex={[t.substituted, ...t.steps].join('=')} />
    </div>
  );
  return (
    <div className="anim-pop mt-2 space-y-2">
      <div className="text-sm">
        Test mit <MathStatic latex={assignment} className="!text-base" />:
      </div>
      {row(labels[0], ce.before)}
      {row(labels[1], ce.after)}
      <div className="text-sm text-bad">
        <MathStatic latex={`${fmt(ce.before.value)}\\neq ${fmt(ce.after.value)}`} className="!text-base" /> – die Umformung kann nicht stimmen.
      </div>
    </div>
  );
}

export function StepFeedback({ evaluation, final, showProgress = true }: { evaluation: StepEvaluation; final: boolean; showProgress?: boolean }) {
  const [showCe, setShowCe] = useState(false);
  const ui = VERDICT_UI[evaluation.verdict];
  const bug = evaluation.bugMatches[0];
  const nav = useKnowledgeNav();
  const { settings } = useApp();
  const rules = evaluation.appliedRules.map((id) => ({ id, name: registry.rule(id)?.name ?? id, law: registry.lawsForRule(id)[0] }));
  // Fokus-Modus: richtige Zeilen nur mit Haken, ohne Erklärungen
  if (settings.focusMode && evaluation.verdict === 'equivalent' && !(final && evaluation.targetForm.satisfied)) return null;
  const bugLaw = bug ? registry.lawsForBug(bug.mutation.patternId)[0] : undefined;
  const violations = evaluation.targetForm.results.flatMap((r) => r.violations);

  return (
    <div className="mt-1.5 space-y-1.5 text-sm">
      <div className="flex flex-wrap items-center gap-1.5">
        <Chip tone={ui.tone}>
          {ui.icon} {ui.label}
        </Chip>
        {rules.map((r) =>
          r.law ? (
            <button key={r.id} type="button" onClick={() => nav.openLaw(r.law!.id)} aria-label={`Wissenskarte ${r.law.title}`}>
              <Chip tone="accent" wrap>
                {r.law.code} {r.name} ⓘ
              </Chip>
            </button>
          ) : (
            <Chip key={r.id} tone="accent" wrap>
              {r.name}
            </Chip>
          ),
        )}
        {showProgress && evaluation.progress.direction === 'further' && evaluation.verdict === 'equivalent' && rules.length === 0 && <Chip tone="muted">eher umständlicher</Chip>}
      </div>

      {evaluation.verdict === 'parse-error' && (
        <p className="text-warn">
          <RichText text={evaluation.note ?? 'Die Eingabe ist unvollständig – prüfe Klammern und Platzhalter.'} />
        </p>
      )}
      {evaluation.note && evaluation.verdict !== 'parse-error' && evaluation.verdict !== 'equivalent' && (
        <p className={evaluation.verdict === 'implied' ? 'text-warn' : 'text-muted'}>
          <RichText text={evaluation.note} terms />
        </p>
      )}
      {evaluation.remark && (
        <p className="text-ok">
          <RichText text={evaluation.remark} terms />
        </p>
      )}
      {evaluation.sets && evaluation.verdict !== 'equivalent' && evaluation.verdict !== 'parse-error' && (
        <SetComparison
          unknown={evaluation.sets.unknown}
          before={evaluation.sets.before}
          after={evaluation.sets.after}
          style={settings.intervalStyle ?? 'paren'}
          labels={evaluation.setLine === 'D' ? ['richtiges D', 'dein D'] : evaluation.setLine === 'L' ? ['richtiges L', 'dein L'] : ['vorher', 'jetzt']}
          symbol={evaluation.setLine === 'D' ? 'D' : 'L'}
        />
      )}

      {evaluation.domainNote && (
        <p className="text-warn">
          {evaluation.domainNote.message}{' '}
          {evaluation.domainNote.lostPoints[0] &&
            `Betroffen z. B.: ${Object.entries(evaluation.domainNote.lostPoints[0])
              .map(([k, v]) => `${k} = ${v.den === 1 ? v.num : `${v.num}/${v.den}`}`)
              .join(', ')}.`}
        </p>
      )}

      {bug && (
        <div className="anim-pop rounded-xl border border-bad/30 bg-bad/5 p-3">
          <div className="mb-1 font-semibold text-bad">{registry.bugPattern(bug.mutation.patternId)?.title ?? 'Typischer Fehler'}</div>
          <div>
            <MathStatic latex={bug.explanation.wrong} />
          </div>
          <div>
            <MathStatic latex={bug.explanation.right} className="text-ok" />
          </div>
          <p className="mt-1 text-muted">{bug.explanation.short}</p>
          {bugLaw && (
            <button type="button" className="mt-1 text-sm font-medium text-accent" onClick={() => nav.openLaw(bugLaw.id)}>
              Warum? → Wissenskarte {bugLaw.code} {bugLaw.title}
            </button>
          )}
        </div>
      )}

      {evaluation.verdict === 'not-equivalent' && !bug && !evaluation.setLine && <p className="text-muted">Die Zeile hat einen anderen Wert als die davor, aber das ist keiner der typischen Fehler. Prüf der Reihe nach: Vorzeichen, abgeschriebene Zahlen, vergessene Klammern.</p>}

      {evaluation.counterexample && !showCe && (
        <Button tone="ghost" className="!min-h-9 !py-1.5 text-sm" onClick={() => setShowCe(true)}>
          🔢 Mit Zahlen testen
        </Button>
      )}
      {evaluation.counterexample && showCe && <CounterexampleView ce={evaluation.counterexample} />}

      {final && violations.length > 0 && evaluation.verdict !== 'not-equivalent' && (
        <div className="text-muted">
          Noch nicht in Zielform: <RichText text={violations[0]!.message} />
        </div>
      )}
    </div>
  );
}

