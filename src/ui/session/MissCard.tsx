/** Nacharbeit zu einer misslungenen Aufgabe: eigene Zeile, richtige Zeile, Gesetz – im Rückblick und im Fehlerheft. */
import type { MissNote, MissPart } from '@core/learning/miss';
import { registry } from '../../app/registry';
import { useKnowledgeNav } from '../knowledge/nav';
import { FunctionPlot } from '../math/FunctionPlot';
import { MathStatic, RichText } from '../math/MathStatic';
import { Button } from '../primitives';

const LABELS: Record<MissNote['kind'], { readonly yours: string; readonly right: string }> = {
  line: { yours: 'Deine Zeile', right: 'Richtig geht es so weiter' },
  stuck: { yours: '', right: 'So wäre es weitergegangen' },
  gap: { yours: 'Deine Zeile', right: 'In die Lücke gehört' },
  hunt: { yours: 'Diese Zeile war falsch', right: 'Richtig wäre' },
  pick: { yours: 'Deine Wahl', right: 'Richtig' },
  cells: { yours: '', right: 'Richtige Werte' },
};

function Part({ part }: { part: MissPart }) {
  return (
    <>
      {part.latex && <MathStatic latex={part.latex} className="text-lg" />}
      {part.text && <RichText text={part.text} />}
      {part.plot && <FunctionPlot spec={part.plot} height={120} />}
    </>
  );
}

function Row({ label, tone, children }: { label: string; tone: 'bad' | 'ok' | 'none'; children: React.ReactNode }) {
  return (
    <div className={`rounded-xl px-3 py-2 ${{ bad: 'border border-bad/40 bg-bad/5', ok: 'border border-ok/40 bg-ok/10', none: 'bg-surface2' }[tone]}`}>
      <div className="text-[11px] text-muted">{label}</div>
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}

export function MissCard({ note, onPractice }: { note: MissNote; onPractice?: () => void }) {
  const nav = useKnowledgeNav();
  const labels = LABELS[note.kind];
  const bug = note.bug ? registry.bugPattern(note.bug) : undefined;
  const law = note.lawId ? registry.law(note.lawId) : undefined;
  return (
    <div className="space-y-2 text-left text-sm" data-testid="miss-card">
      <p>
        <RichText text={note.instruction} terms />
        {note.question && (
          <span className="mt-1 block font-medium">
            <RichText text={note.question} />
          </span>
        )}
      </p>
      {note.plot && <FunctionPlot spec={note.plot} height={140} />}
      {note.start && (
        <Row label="Start" tone="none">
          <MathStatic latex={note.start} className="text-lg" />
        </Row>
      )}
      {note.from && (
        <Row label={note.kind === 'stuck' ? 'Bis hier war alles richtig' : 'Zeile davor'} tone="none">
          <MathStatic latex={note.from} className="text-lg" />
        </Row>
      )}
      {note.yours && (
        <Row label={labels.yours} tone="bad">
          <Part part={note.yours} />
        </Row>
      )}
      {note.right && (
        <Row label={labels.right} tone="ok">
          <Part part={note.right} />
        </Row>
      )}
      {note.cells && (
        <Row label={labels.right} tone="ok">
          {note.cells.map((c, i) => (
            <div key={i} className="flex items-baseline justify-between gap-3 border-line/60 py-1 [&:not(:last-child)]:border-b">
              <MathStatic latex={c.at} className="!text-sm text-muted" />
              <MathStatic latex={c.value} className="!text-base" />
            </div>
          ))}
        </Row>
      )}
      {note.why && (
        <p className="text-muted">
          <RichText text={note.why} terms />
        </p>
      )}
      {bug && <p className="text-muted">Typischer Fehler: {bug.title}</p>}
      {note.way && note.way.length > 2 && (
        <details className="rounded-xl border border-line px-3 py-2" open={!note.right}>
          <summary className="cursor-pointer font-medium">Ganzer Lösungsweg</summary>
          <ol className="mt-1 space-y-2.5 overflow-x-auto py-1">
            {note.way.map((l, i) => (
              <li key={i}>
                <MathStatic latex={l} className="text-lg" />
              </li>
            ))}
          </ol>
        </details>
      )}
      <div className="flex flex-wrap gap-2">
        {law && (
          <button type="button" className="min-h-11 rounded-xl border border-line px-3 font-medium text-accent" onClick={() => nav.openLaw(law.id)}>
            {law.code} {law.title} ›
          </button>
        )}
        {onPractice && (
          <Button tone="ghost" className="flex-1 text-sm" onClick={onPractice} data-testid="miss-practice">
            Ähnliche Aufgabe üben
          </Button>
        )}
      </div>
    </div>
  );
}

/** Überschrift einer Nacharbeit: Skill und Aufgabentyp. */
export function missTitle(note: Pick<MissNote, 'skillId' | 'generatorId'>): { readonly title: string; readonly sub: string | undefined } {
  return { title: registry.skill(note.skillId)?.title ?? note.skillId, sub: registry.generator(note.generatorId)?.title };
}
