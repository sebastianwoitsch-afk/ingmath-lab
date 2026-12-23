/** Merkseiten zur Phase 7c: σ-Regeln und Quantile, Ablauf eines Tests, Fehler 1. und 2. Art als Vierfeldertafel. */
export function SigmaRules() {
  const rows = [
    ['μ ± 1σ', '68,3 %'],
    ['μ ± 2σ', '95,4 %'],
    ['μ ± 3σ', '99,7 %'],
    ['μ ± 1,64σ', '90 %'],
    ['μ ± 1,96σ', '95 %'],
    ['μ ± 2,58σ', '99 %'],
  ];
  return (
    <div className="text-sm">
      <table className="w-full max-w-xs border-collapse tabular-nums" aria-label="σ-Regeln">
        <tbody>
          {rows.map(([a, b]) => (
            <tr key={a} className="border-t border-line/50">
              <td className="py-1">{a}</td>
              <td className="py-1 text-right font-mono">{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-muted">Einseitig: 5 % rechts → μ + 1,64σ; 2,5 % rechts → μ + 1,96σ. Quantile: Φ(1,28) ≈ 0,90 · Φ(1,64) ≈ 0,95 · Φ(1,96) = 0,975 · Φ(2,33) ≈ 0,99.</p>
    </div>
  );
}

export function TestGuide() {
  const steps = [
    'Hypothesen: Was gezeigt werden soll, kommt in H₁. H₀ ist die Gegenbehauptung.',
    'Testart: H₁ mit p > p₀ → rechtsseitig, p < p₀ → linksseitig, p ≠ p₀ → zweiseitig (α je zur Hälfte).',
    'Unter H₀ rechnen: X ~ B(n; p₀), μ = n·p₀, σ = √(n·p₀·(1 − p₀)).',
    'Ablehnungsbereich: mit der Tafel das kleinste k mit P(X ≥ k) ≤ α – oder mit σ-Regel μ ± zσ, den Annahmebereich nach außen runden.',
    'Entscheiden: Liegt das Stichprobenergebnis im Ablehnungsbereich, wird H₀ verworfen – sonst beibehalten.',
  ];
  return (
    <div className="text-sm">
      <ol className="list-decimal space-y-1 pl-5">
        {steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <table className="mt-3 w-full border-separate border-spacing-1 text-center text-xs" aria-label="Fehler 1. und 2. Art">
        <thead>
          <tr className="text-muted">
            <th />
            <th className="font-medium">H₀ wahr</th>
            <th className="font-medium">H₀ falsch</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th className="text-left font-medium text-muted">H₀ abgelehnt</th>
            <td className="rounded-lg border border-bad/40 bg-bad/5 p-1.5">Fehler 1. Art (≤ α)</td>
            <td className="rounded-lg border border-ok/40 bg-ok/5 p-1.5">richtig</td>
          </tr>
          <tr>
            <th className="text-left font-medium text-muted">H₀ beibehalten</th>
            <td className="rounded-lg border border-ok/40 bg-ok/5 p-1.5">richtig</td>
            <td className="rounded-lg border border-warn/40 bg-warn/5 p-1.5">Fehler 2. Art (β)</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
