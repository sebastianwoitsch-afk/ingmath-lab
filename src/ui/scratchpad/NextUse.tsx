/** Nach dem Lösen: was das Ergebnis bringt und wie man damit weiterrechnet. */
import { RichText } from '../math/MathStatic';

export function NextUse({ text }: { text: string | undefined }) {
  if (!text) return null;
  return (
    <div className="mt-3 rounded-xl border border-accent/40 bg-accent/5 p-3 text-sm font-normal" data-testid="next-use">
      <div className="font-semibold">➜ So geht es weiter</div>
      <p className="mt-1">
        <RichText text={text} terms />
      </p>
    </div>
  );
}
