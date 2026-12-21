/** „Anschauung“ nach dem Lösen: Gleichung als Schnitt zweier Graphen, Ungleichung auf dem Zahlenstrahl. */
import { useMemo } from 'react';
import { visualFor } from '@core/cas/visual';
import type { ExprNode } from '@core/math/types';
import { FunctionPlot } from '../math/FunctionPlot';
import { NumberLine } from '../math/NumberLine';

export function VisualPanel({ statement, variable }: { statement: ExprNode; variable: string | undefined }) {
  const v = useMemo(() => (variable ? visualFor(statement, variable) : undefined), [statement, variable]);
  if (!v) return null;
  return (
    <details className="mt-3 rounded-xl border border-line bg-surface p-3 text-sm" data-testid="visual-panel">
      <summary className="cursor-pointer font-medium">📈 Anschauung</summary>
      <p className="mt-1 text-xs text-muted">
        {v.kind === 'graph' ? 'Jede Lösung ist eine Stelle, an der linke und rechte Seite denselben Wert haben – die Graphen schneiden sich dort.' : 'Die markierten Bereiche erfüllen die Ungleichung; ein voller Punkt gehört dazu, ein leerer nicht.'}
      </p>
      <div className="mt-2">{v.kind === 'graph' ? <FunctionPlot spec={v.plot} label="Linke und rechte Seite der Gleichung" /> : <NumberLine set={v.set} variable={v.variable} />}</div>
    </details>
  );
}
