/** RichText mit **fett** und [[karte|Verweisen]] auf andere Themenkarten; `terms={false}` ohne Lexikon-Links (Randnotizen). */
import { useKnowledgeNav } from '../knowledge/nav';
import { RichText } from '../math/MathStatic';

/** „30 %“, „10 000“, „2 €“: Zahl und Einheit bzw. Tausendergruppen nicht trennen. */
const UNIT_GAP = /(\d) (?=[%€°]|\d{3}(?!\d)|(?:km|cm|mm|m|kg|g|ml|N|V|A|Ω|W)\b)/g;

const CARD_LINK = /(\[\[[a-z]+\/[a-z-]+\|[^\]]+\]\])/g;

function CardLink({ src }: { src: string }) {
  const nav = useKnowledgeNav();
  const [id, label] = src.slice(2, -2).split('|') as [string, string];
  return (
    <button type="button" className="text-accent underline decoration-accent/40 underline-offset-2" onClick={() => nav.openSheet(id)} data-testid={`card-link-${id}`}>
      {label}
    </button>
  );
}

export function SheetText(props: { text: string; className?: string; terms?: boolean }) {
  const parts = props.text.split(CARD_LINK);
  if (parts.length === 1) return <PlainText {...props} />;
  return (
    <span className={props.className}>
      {parts.map((t, i) => (i % 2 === 1 ? <CardLink key={i} src={t} /> : t && <PlainText key={i} text={t} {...(props.terms === undefined ? {} : { terms: props.terms })} />))}
    </span>
  );
}

function PlainText({ text, className = '', terms = true }: { text: string; className?: string; terms?: boolean }) {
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
