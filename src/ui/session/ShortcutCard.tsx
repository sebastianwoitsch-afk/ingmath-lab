/** „Es geht kürzer“: eingeklappte Karte nach dem Lösen mit dem kurzen Weg Zeile für Zeile. */
import type { ShortcutOffer } from '../../app/services/shortcut';
import { registry } from '../../app/registry';
import type { MathTerm } from '@core/math/types';
import { MathStatic } from '../math/MathStatic';
import { useKnowledgeNav } from '../knowledge/nav';

export function ShortcutCard({ offer, start }: { offer: ShortcutOffer; start: MathTerm }) {
  const nav = useKnowledgeNav();
  const law = registry.law(offer.lawId);
  return (
    <details className="mt-3 rounded-xl border border-violet/40 bg-violet/5 p-3 text-sm" data-testid="shortcut-card">
      <summary className="cursor-pointer font-medium">
        ⚡ Es geht kürzer: {offer.refCount} statt {offer.userCount} Zeilen
      </summary>
      <p className="mt-2 text-muted">{offer.label}</p>
      <ol className="mt-2 space-y-1">
        <li>
          <MathStatic latex={start.latex} />
        </li>
        {offer.lines.map((t, i) => (
          <li key={i} className="border-l-2 border-violet/40 pl-2">
            <MathStatic latex={`${t.kind === 'expression' ? '=' : '\\Leftrightarrow\\;'}${t.latex}`} />
          </li>
        ))}
      </ol>
      {law && (
        <button type="button" className="mt-2 font-medium text-accent" onClick={() => nav.openLaw(law.id)}>
          Warum das geht → {law.code} {law.title}
        </button>
      )}
    </details>
  );
}
