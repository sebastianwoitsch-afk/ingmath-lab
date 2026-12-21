/** „So geht's schneller“: Abkürzungskarte nach dem Lösen einer Tabellen- oder Auswahlaufgabe. */
import type { LawId } from '@core/ids';
import { registry } from '../../app/registry';
import { useApp } from '../../app/context';
import { MathStatic } from '../math/MathStatic';
import { useKnowledgeNav } from '../knowledge/nav';

export function TipCard({ lawId }: { lawId: LawId | undefined }) {
  const nav = useKnowledgeNav();
  const { settings } = useApp();
  const law = lawId ? registry.law(lawId) : undefined;
  if (!law?.replaces || settings.showShortcuts === false) return null;
  return (
    <details className="mt-3 rounded-xl border border-violet/40 bg-violet/5 p-3 text-sm" data-testid="tip-card">
      <summary className="cursor-pointer font-medium">⚡ So geht's schneller: {law.title}</summary>
      <p className="mt-2 text-muted">{law.replaces.when}</p>
      <ol className="mt-2 space-y-1">
        {law.replaces.shortWay.map((l, i) => (
          <li key={i} className="border-l-2 border-violet/40 pl-2">
            <MathStatic latex={l} />
          </li>
        ))}
      </ol>
      <p className="mt-2 text-xs text-muted">
        Statt {law.replaces.longWay.length} Schritten nur {law.replaces.shortWay.length}.
      </p>
      <button type="button" className="mt-2 font-medium text-accent" onClick={() => nav.openLaw(law.id)}>
        Warum das geht → {law.code} {law.title}
      </button>
    </details>
  );
}
