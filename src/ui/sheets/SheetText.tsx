/** RichText mit **fett** für Themenkarten; `terms={false}` ohne Lexikon-Links (Randnotizen). */
import { RichText } from '../math/MathStatic';

/** „30 %“, „10 000“, „2 €“: Zahl und Einheit bzw. Tausendergruppen nicht trennen. */
const UNIT_GAP = /(\d) (?=[%€°]|\d{3}(?!\d)|(?:km|cm|mm|m|kg|g|ml|N|V|A|Ω|W)\b)/g;

export function SheetText({ text, className = '', terms = true }: { text: string; className?: string; terms?: boolean }) {
  const parts = text.replace(UNIT_GAP, '$1\u00a0').split(/\*\*(.+?)\*\*/g);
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
