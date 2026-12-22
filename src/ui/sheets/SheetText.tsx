/** RichText mit **fett** für Themenkarten; `terms={false}` ohne Lexikon-Links (Randnotizen). */
import { RichText } from '../math/MathStatic';

export function SheetText({ text, className = '', terms = true }: { text: string; className?: string; terms?: boolean }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return (
    <span className={className}>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <strong key={i} className="font-semibold">
            <RichText text={p} />
          </strong>
        ) : (
          <RichText key={i} text={p} terms={terms} />
        ),
      )}
    </span>
  );
}
