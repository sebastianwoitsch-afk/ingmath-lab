/** Ergebnis des Probe-Knopfs: Einsetzen je Kandidat bzw. Testwerte für Terme. */
import type { ProbeResult } from '../../app/services/probe';
import { toLatex } from '@core/math/latex';
import type { ExprNode } from '@core/math/types';
import { MathStatic } from '../math/MathStatic';
import { Button } from '../primitives';

export function ProbePanel({ result, originLatex, onStrike, onClose }: { result: ProbeResult; originLatex: string; onStrike?: (line: ExprNode) => void; onClose: () => void }) {
  return (
    <div className="anim-pop mt-3 rounded-xl border border-accent/40 bg-accent/5 p-3 text-sm" data-testid="probe-panel">
      <div className="mb-1 flex items-center justify-between">
        <span className="text-xs font-semibold text-accent">Probe</span>
        <button type="button" onClick={onClose} aria-label="Probe schließen" className="h-8 w-8 rounded-lg text-muted">
          ×
        </button>
      </div>

      {result.kind === 'unavailable' && <p className="text-muted">{result.reason}</p>}

      {result.kind === 'solutions' && (
        <>
          <p className="mb-2 text-muted">
            Einsetzen in die Ausgangsgleichung <MathStatic latex={originLatex} />:
          </p>
          <ul className="space-y-1.5">
            {result.rows.map((r, i) => (
              <li key={i} className={`rounded-lg border px-2 py-1.5 ${r.holds ? 'border-ok/40 bg-ok/5' : 'border-bad/40 bg-bad/5'}`}>
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className={`font-bold ${r.holds ? 'text-ok' : 'text-bad'}`}>{r.holds ? '✓' : '✗'}</span>
                  <MathStatic latex={`${result.variable}=${r.candidate}`} />
                  {r.outsideDomain ? (
                    <span className="text-bad">liegt nicht in D – eine Seite ist dort nicht definiert</span>
                  ) : (
                    r.left &&
                    r.right && (
                      <span className="text-muted">
                        links <MathStatic latex={r.left.latex} />, rechts <MathStatic latex={r.right.latex} />
                      </span>
                    )
                  )}
                </div>
              </li>
            ))}
          </ul>
          {result.rows.every((r) => r.holds) && <p className="mt-2 text-ok">Alle Kandidaten erfüllen die Ausgangsgleichung.</p>}
          {result.remaining && onStrike && (
            <Button tone="ghost" className="mt-2 !min-h-9 w-full !py-1 text-sm" onClick={() => onStrike(result.remaining!)}>
              Scheinlösung streichen →<MathStatic latex={toLatex(result.remaining)} className="ml-1" />
            </Button>
          )}
          {result.rows.length > 0 && result.rows.every((r) => !r.holds) && <p className="mt-2 text-bad">Kein Kandidat passt – irgendwo ging eine Lösung verloren oder es gibt keine.</p>}
        </>
      )}

      {result.kind === 'terms' && (
        <>
          <p className="mb-2 text-muted">
            {result.field ? 'Probe durch Einsetzen: An jedem Punkt verlangt die Gleichung eine bestimmte Steigung. Deine Zeile muss dieselbe liefern.' : result.derived ? 'Probe durch Ableiten: Deine Zeile zurück abgeleitet muss den Term unter dem Integral ergeben.' : result.inverse ? 'Umkehrprobe: f angewandt auf deine Umkehrfunktion muss den Testwert zurückgeben.' : `Ausgangsterm und deine Zeile an ${result.rows.length === 1 ? 'einer Stelle' : 'zwei Testwerten'} verglichen:`}
          </p>
          <ul className="space-y-1.5">
            {result.rows.map((r, i) => (
              <li key={i} className={`rounded-lg border px-2 py-1.5 ${r.equal ? 'border-ok/40 bg-ok/5' : 'border-bad/40 bg-bad/5'}`}>
                <span className={`mr-2 font-bold ${r.equal ? 'text-ok' : 'text-bad'}`}>{r.equal ? '✓' : '✗'}</span>
                {r.at && <MathStatic latex={r.at} className="mr-2" />}
                <span className="text-muted">
                  {result.field ? 'verlangt' : result.derived ? 'unter dem Integral' : result.inverse ? 'soll' : 'vorher'} <MathStatic latex={r.origin.latex} />, {result.field ? 'deine Zeile' : result.derived ? 'deine Zeile abgeleitet' : result.inverse ? 'f(f⁻¹)' : 'jetzt'} <MathStatic latex={r.current.latex} />
                </span>
              </li>
            ))}
          </ul>
          <p className={`mt-2 ${result.rows.every((r) => r.equal) ? 'text-ok' : 'text-bad'}`}>
            {result.rows.every((r) => r.equal) ? 'Gleiche Werte – die Umformung stimmt sehr wahrscheinlich.' : 'Verschiedene Werte – die Umformung ist falsch.'}
          </p>
        </>
      )}
    </div>
  );
}
