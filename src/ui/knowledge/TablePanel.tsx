/** Aufklappbare Tafel in einer Aufgabe: Binomialtafel (n, p), Φ-Tafel oder Einheitskreis-Tafel. Immer frei, ohne Punktabzug. */
import { useState } from 'react';
import { BinomialTable } from './BinomialTable';
import { PhiTable } from './PhiTable';
import { BinomialBars } from '../math/BinomialBars';
import { FunctionPlot } from '../math/FunctionPlot';
import type { PlotSpec } from '@core/cas/plot';
import { asLatex } from '@core/math/types';

/** Standardnormalverteilung: Φ(z) ist die Fläche links von z. */
const BELL: PlotSpec = { curves: [{ latex: asLatex('\\frac{1}{\\sqrt{2\\pi}}e^{-\\frac{x^2}{2}}') }], x: [-3.5, 3.5], y: [-0.05, 0.45] };
import { UnitCircleTable } from './UnitCircleTable';

export type PanelSpec = { readonly kind: 'binomial'; readonly n: number; readonly p: number } | { readonly kind: 'phi' } | { readonly kind: 'unit-circle' };

const pLabel = (p: number) => String(p).replace('.', ',');

/** Tafel-Angaben aus den Aufgabenparametern (domain.params.table). */
export function panelFromParams(params: Readonly<Record<string, number | string>> | undefined): PanelSpec | undefined {
  if (params?.table === 'binomial') return { kind: 'binomial', n: Number(params.n), p: Number(params.p) };
  if (params?.table === 'phi') return { kind: 'phi' };
  if (params?.table === 'unit-circle') return { kind: 'unit-circle' };
  return undefined;
}

export function TablePanel({ spec, onPick }: { spec: PanelSpec; onPick?: (latex: string) => void }) {
  const [open, setOpen] = useState(false);
  const label = spec.kind === 'phi' ? '📋 Φ-Tafel (Normalverteilung)' : spec.kind === 'unit-circle' ? '📋 Einheitskreis-Tafel' : `📋 Binomialtafel (n = ${spec.n}, p = ${pLabel(spec.p)})`;
  return (
    <>
      <button type="button" className="mt-1 text-sm font-medium text-accent" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        {open ? 'Tafel schließen' : label}
      </button>
      {open && (
        <div className="mt-2 max-h-80 overflow-y-auto rounded-xl bg-surface2 p-2">
          {spec.kind === 'phi' ? (
            <>
              <FunctionPlot spec={BELL} height={110} label="Glockenkurve der Standardnormalverteilung" />
              <PhiTable {...(onPick ? { onPick } : {})} />
            </>
          ) : spec.kind === 'unit-circle' ? <UnitCircleTable {...(onPick ? { onPick } : {})} /> : (
            <>
              <BinomialBars n={spec.n} p={spec.p} />
              <BinomialTable n={spec.n} p={spec.p} compact {...(onPick ? { onPick } : {})} />
            </>
          )}
        </div>
      )}
    </>
  );
}
