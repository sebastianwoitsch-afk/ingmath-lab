/** Ein Satz unter dem Schritt: Warum ist genau dieser Schritt jetzt dran? */
import { whyFor } from '../../app/services/why';
import { useApp } from '../../app/context';

export function WhyLine({ ruleId }: { readonly ruleId: string | undefined }) {
  const { settings } = useApp();
  const why = whyFor(ruleId);
  if (!why || settings.showWhy === false) return null;
  return (
    <div className="mt-0.5 text-[12px] leading-snug text-muted">
      <span className="font-medium text-violet">Warum?</span> {why}
    </div>
  );
}
