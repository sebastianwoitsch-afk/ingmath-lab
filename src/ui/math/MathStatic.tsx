import { convertLatexToMarkup } from 'mathlive';
import { useTermLinker } from './term-links';
import { memo, useLayoutEffect, useMemo, useRef, useState } from 'react';

interface Props {
  readonly latex: string;
  readonly className?: string;
  readonly display?: boolean;
  /** Zu breite Formel verkleinern (bis 60 %), statt sie seitlich abzuschneiden. */
  readonly fit?: boolean;
}

/**
 * Lange Gleichungsketten an den Relationszeichen der obersten Ebene untereinander setzen:
 * „A = B = C“ → A ⏎ = B ⏎ = C (ausgerichtet). Ohne solche Zeichen bleibt die Formel unverändert.
 */
/** Teilt LaTeX an Zeichen der obersten Ebene (nicht in {…} oder \\left…\\right); das Trennzeichen beginnt das nächste Stück. */
function splitTop(latex: string, rel: RegExp): string[] {
  const parts: string[] = [];
  let depth = 0;
  let cur = '';
  for (let i = 0; i < latex.length; ) {
    const c = latex[i]!;
    if (c === '{' || latex.startsWith('\\left', i)) depth++;
    if (c === '}' || latex.startsWith('\\right', i)) depth--;
    const m = depth === 0 ? rel.exec(latex.slice(i)) : null;
    if (m && cur.trim()) {
      parts.push(cur);
      cur = m[0];
      i += m[0].length;
      continue;
    }
    cur += c;
    i++;
  }
  parts.push(cur);
  return parts;
}

export function stackRelations(latex: string): string {
  if (latex.includes('\\begin')) return latex;
  // erst an ⇔/⇒ trennen (schwächste Bindung); nur wenn es keine gibt, an =, ≠, ≈
  let parts = splitTop(latex, /^(\\iff|\\Leftrightarrow|\\implies|\\Rightarrow)(?![a-zA-Z])/);
  if (parts.length < 2) parts = splitTop(latex, /^(=|\\ne(?![a-zA-Z])|\\approx)/);
  // lange Oder-Ketten zusätzlich an ∨ umbrechen
  if (parts.length > 1) parts = parts.flatMap((p) => splitTop(p, /^\\lor(?![a-zA-Z])/));
  if (parts.length < 2) return latex;
  return `\\begin{aligned}${parts.map((p, k) => (k === 0 ? `&${p}` : `&\\quad ${p}`)).join('\\\\')}\\end{aligned}`;
}

/**
 * Gleichungssysteme mit drei oder mehr Zeilen untereinander setzen (mit geschweifter Klammer),
 * sonst laufen sie auf schmalen Bildschirmen rechts aus dem Feld. Ein vorangestelltes „=“ oder „⇔“ bleibt davor.
 */
export function stackSystem(latex: string): string {
  if (latex.includes('\\begin')) return latex;
  const parts = latex.split(/\\land\s*/);
  if (parts.length < 3) return latex;
  const m = /^(=|\\Leftrightarrow\\;)/.exec(parts[0]!);
  const prefix = m ? m[0] : '';
  parts[0] = parts[0]!.slice(prefix.length);
  return `${prefix}\\left\\{\\begin{aligned}${parts.map((p) => `&${p.trim()}`).join('\\\\')}\\end{aligned}\\right.`;
}

/** Statische Formel (kein Eingabefeld) – schnell und ohne Shadow DOM. */
export const MathStatic = memo(function MathStatic({ latex, className = '', display = false, fit = false }: Props) {
  // Passt die Formel auch verkleinert nicht, wird sie an den Relationszeichen umbrochen
  const [stacked, setStacked] = useState(false);
  const shown = stacked ? stackRelations(latex) : latex;
  const html = useMemo(() => {
    try {
      return convertLatexToMarkup(stackSystem(shown), { defaultMode: display ? 'math' : 'inline-math' });
    } catch {
      return shown;
    }
  }, [shown, display]);
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => setStacked(false), [latex]);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!fit || !el) return;
    el.style.removeProperty('font-size');
    const base = parseFloat(getComputedStyle(el).fontSize) || 20;
    // erst bis 80 % verkleinern; reicht das nicht, umbrechen (falls möglich) und dann bis 60 %
    const canStack = !stacked && stackRelations(latex) !== latex;
    const min = canStack ? 0.8 : 0.6;
    let f = 1;
    while (f > min && el.scrollWidth > el.clientWidth + 2) {
      f -= 0.05;
      // !important, weil Größenklassen wie !text-2xl sonst gewinnen
      el.style.setProperty('font-size', `${base * f}px`, 'important');
    }
    if (el.scrollWidth > el.clientWidth + 2 && canStack) setStacked(true);
  }, [html, fit, stacked, latex]);
  return <span ref={ref} data-latex={latex} className={`math-static inline-block align-middle ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
});

/**
 * Text mit eingebetteter Mathematik in \( … \). Mit `terms` werden Fachbegriffe antippbar
 * (öffnen den Lexikon-Eintrag) – nur in Texten, die nicht selbst in einem Knopf stehen.
 */
export function RichText({ text, className = '', terms = false }: { readonly text: string; readonly className?: string; readonly terms?: boolean }) {
  const linker = useTermLinker();
  const parts = text.split(/\\\((.+?)\\\)/g);
  const seen = new Set<string>();
  return (
    <span className={className}>
      {parts.map((p, i) => {
        if (i % 2 === 1) return <MathStatic key={i} latex={p} className="!text-[1.05em]" />;
        if (!terms || !linker) return <span key={i}>{p}</span>;
        return (
          <span key={i}>
            {linker.split(p, seen).map((t, k) =>
              typeof t === 'string' ? (
                t
              ) : (
                <button key={k} type="button" className="term-link" onClick={() => linker.open(t.id)} aria-label={`${t.text} – im Lexikon erklären`}>
                  {t.text}
                </button>
              ),
            )}
          </span>
        );
      })}
    </span>
  );
}
