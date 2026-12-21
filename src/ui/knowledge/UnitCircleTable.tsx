/**
 * Einheitskreis-Tafel: sin, cos, tan für 0, π/6, π/4, π/3, π/2 (mit Grad), dazu die Vorzeichen in
 * den vier Quadranten und die Symmetrien für die zweite Lösung. Antippen übernimmt den Wert.
 */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { toLatex } from '@core/math/latex';
import { trigExact } from '@core/math/trig';
import { MathStatic } from '../math/MathStatic';

const ANGLES: readonly { readonly deg: number; readonly rad: string }[] = [
  { deg: 0, rad: '0' },
  { deg: 30, rad: '\\frac{\\pi}{6}' },
  { deg: 45, rad: '\\frac{\\pi}{4}' },
  { deg: 60, rad: '\\frac{\\pi}{3}' },
  { deg: 90, rad: '\\frac{\\pi}{2}' },
];
const FNS = [
  ['Sin', '\\sin'],
  ['Cos', '\\cos'],
  ['Tan', '\\tan'],
] as const;

/** Exakter Wert als LaTeX („—“ bei tan 90°). */
export function unitCircleValue(fn: 'Sin' | 'Cos' | 'Tan', rad: string): string | undefined {
  const v = trigExact(fn, parseLatex(rad));
  return v ? toLatex(v) : undefined;
}

export function UnitCircleTable({ onPick }: { onPick?: (latex: string) => void }) {
  return (
    <div className="text-sm">
      <table className="w-full border-collapse text-center" aria-label="Werte am Einheitskreis">
        <thead>
          <tr className="text-muted">
            <th className="px-1 py-1 text-left">α</th>
            {ANGLES.map((a) => (
              <th key={a.deg} className="px-1 py-1 font-normal">
                <div>{a.deg}°</div>
                <MathStatic latex={a.rad} className="text-xs" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {FNS.map(([fn, tex]) => (
            <tr key={fn} className="border-t border-line">
              <th className="px-1 py-1 text-left font-normal">
                <MathStatic latex={tex} />
              </th>
              {ANGLES.map((a) => {
                const v = unitCircleValue(fn, a.rad);
                return (
                  <td key={a.deg} className="px-0.5 py-1">
                    {v === undefined ? (
                      <span className="text-muted" aria-label="nicht definiert">
                        —
                      </span>
                    ) : (
                      <button type="button" className="min-h-9 w-full rounded-lg hover:bg-accent/10" onClick={() => onPick?.(v)} aria-label={`${tex.slice(1)} ${a.deg} Grad ist ${v}${onPick ? ', übernehmen' : ''}`} disabled={!onPick}>
                        <MathStatic latex={v} />
                      </button>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-muted">Wurzel-Leiter: sin 0°, 30°, 45°, 60°, 90° = √0/2, √1/2, √2/2, √3/2, √4/2 – cos dieselbe Leiter rückwärts.</p>
      <div className="mt-2 grid grid-cols-2 gap-1 text-xs">
        <div className="rounded-lg bg-surface p-1.5">
          <b>II</b> (90°–180°): sin +, cos −, tan −
        </div>
        <div className="rounded-lg bg-surface p-1.5">
          <b>I</b> (0°–90°): alle +
        </div>
        <div className="rounded-lg bg-surface p-1.5">
          <b>III</b> (180°–270°): tan +, sin −, cos −
        </div>
        <div className="rounded-lg bg-surface p-1.5">
          <b>IV</b> (270°–360°): cos +, sin −, tan −
        </div>
      </div>
      <p className="mt-2 text-xs text-muted">Zweite Lösung in [0; 2π[: sin x = c → x₂ = π − x₁ · cos x = c → x₂ = 2π − x₁.</p>
    </div>
  );
}
