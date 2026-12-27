/** „Mit dem fx-87DE X prüfen“: Tastenfolge zum Kontrollieren einer gelösten Aufgabe. */
import { IU_NOTE, type CalcRecipe } from '../../app/services/calculator';
import { useKnowledgeNav } from '../knowledge/nav';
import { MathStatic } from '../math/MathStatic';

export function CalculatorSheet({ recipe }: { recipe: CalcRecipe }) {
  const nav = useKnowledgeNav();
  return (
    <details className="mt-3 rounded-xl border border-line bg-surface p-3 text-sm" data-testid="calculator-sheet">
      <summary className="cursor-pointer font-medium">🧮 Mit dem fx-87DE X prüfen</summary>
      <div className="mt-2 text-xs text-muted">
        {recipe.title} · {recipe.kind === 'direct' ? 'der Rechner liefert das Ergebnis' : 'der Rechner bestätigt dein Ergebnis'}
      </div>
      <ol className="mt-2 space-y-2">
        {recipe.steps.map((s, i) => (
          <li key={i} className="flex gap-2">
            <span className="w-5 shrink-0 text-right font-semibold text-accent">{i + 1}.</span>
            <div className="min-w-0 flex-1">
              <div>{s.keys}</div>
              {s.input && (
                <div className="mt-0.5 overflow-x-auto rounded-lg bg-surface2 px-2 py-1">
                  <MathStatic latex={s.input} />
                </div>
              )}
              {s.expect && (
                <div className="mt-0.5 text-muted">
                  Anzeige: <MathStatic latex={s.expect} />
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>
      {recipe.note && <p className="mt-2 text-xs text-muted">{recipe.note}</p>}
      <button type="button" onClick={() => nav.openCalculator()} className="mt-2 min-h-11 w-full rounded-xl border border-accent text-sm font-medium text-accent">
        Rechner öffnen und ausprobieren
      </button>
      <p className="mt-2 text-[11px] text-muted">{IU_NOTE}</p>
    </details>
  );
}
