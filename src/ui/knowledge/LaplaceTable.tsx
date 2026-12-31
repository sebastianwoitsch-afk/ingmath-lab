/** Laplace-Tafel: links die Funktion der Zeit, rechts ihr Bild. Antippen übernimmt eine Seite ins Eingabefeld. */
import { MathStatic } from '../math/MathStatic';

const ROWS: readonly (readonly [time: string, image: string])[] = [
  ['1', '\\frac{1}{s}'],
  ['t', '\\frac{1}{s^2}'],
  ['t^n', '\\frac{n!}{s^{n+1}}'],
  ['e^{at}', '\\frac{1}{s-a}'],
  ['t\\cdot e^{at}', '\\frac{1}{(s-a)^2}'],
  ['\\sin(\\omega t)', '\\frac{\\omega}{s^2+\\omega^2}'],
  ['\\cos(\\omega t)', '\\frac{s}{s^2+\\omega^2}'],
  ['e^{at}\\sin(\\omega t)', '\\frac{\\omega}{(s-a)^2+\\omega^2}'],
  ['e^{at}\\cos(\\omega t)', '\\frac{s-a}{(s-a)^2+\\omega^2}'],
  ["y'", 's\\cdot Y-y(0)'],
  ["y''", "s^2\\cdot Y-s\\cdot y(0)-y'(0)"],
];

export function LaplaceTable({ onPick }: { onPick?: ((latex: string) => void) | undefined }) {
  // y′ und y″ sind Regeln, keine Terme zum Einsetzen
  const cell = (latex: string, plain: boolean) => (onPick && !plain ? <button type="button" className="min-h-10 w-full px-1" onClick={() => onPick(latex)}><MathStatic latex={latex} /></button> : <MathStatic latex={latex} />);
  return (
    <div className="text-sm">
      <table className="w-full border-collapse text-center" aria-label="Laplace-Tafel">
        <thead><tr className="text-muted"><th className="py-1 font-normal">in der Zeit</th><th className="py-1 font-normal">in der s-Welt</th></tr></thead>
        <tbody>{ROWS.map(([f, F]) => <tr key={f} className="border-t border-line"><td className="py-1.5">{cell(f, f.startsWith('y'))}</td><td className="py-1.5">{cell(F, f.startsWith('y'))}</td></tr>)}</tbody>
      </table>
      <p className="mt-2 text-xs text-muted">Zahlen davor bleiben stehen, Summen übersetzt du Summand für Summand.</p>
    </div>
  );
}
