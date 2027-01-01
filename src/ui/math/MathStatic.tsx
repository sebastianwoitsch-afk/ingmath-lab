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
    // \left, \right, aber nicht \leftarrow, \Rightarrow; runde Klammern halten P(X = k) zusammen
    if (c === '{' || c === '(' || /^\\left(?![a-zA-Z])/.test(latex.slice(i, i + 6))) depth++;
    if (c === '}' || c === ')' || /^\\right(?![a-zA-Z])/.test(latex.slice(i, i + 7))) depth--;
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
  // Aufzählung „A = 10, B = 11, …“: je Eintrag eine Zeile
  if (parts.length < 2) {
    const items = splitTop(latex, /^,?\\q?quad(?![a-zA-Z])|^,\\ /).map((p) => p.replace(/^(,?\\q?quad|,\\ )\s*/, ''));
    if (items.length > 1) return `\\begin{aligned}${items.map((p) => `&${p}`).join('\\\\')}\\end{aligned}`;
  }
  // „x = 1 ∨ x = 2“: die Teilaussagen bleiben ganz
  if (parts.length < 2) {
    const alt = splitTop(latex, /^(\\lor|\\land)(?![a-zA-Z])/);
    if (alt.length > 1) return `\\begin{aligned}${alt.map((p, k) => (k === 0 ? `&${p}` : `&\\quad ${p}`)).join('\\\\')}\\end{aligned}`;
  }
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
  // „(a > 0 ∧ b > 0) ∨ …“ ist kein Gleichungssystem
  if (parts.length < 3 || /\([^()]*\\land/.test(latex)) return latex;
  const m = /^(=|\\Leftrightarrow\\;)/.exec(parts[0]!);
  const prefix = m ? m[0] : '';
  parts[0] = parts[0]!.slice(prefix.length);
  return `${prefix}\\left\\{\\begin{aligned}${parts.map((p) => `&${p.trim()}`).join('\\\\')}\\end{aligned}\\right.`;
}

/**
 * Offene Intervalle wie ]−5; ∞[: Die nach außen gedrehten Klammern gelten im Formelsatz als „falsch herum“,
 * das Minus dahinter bekäme Abstände wie ein Rechenzeichen. Deshalb Klammern ausdrücklich als öffnend und schließend setzen.
 */
export const openIntervals = (latex: string): string =>
  latex.replace(/(\\(?:left|right|mathopen|mathclose|big[lr]?)\s*\{?)?([[\]])([^[\];]*);([^[\];]*)([[\]])/g, (all: string, cmd: string | undefined, a: string, lo: string, hi: string, b: string) => (cmd || (a === '[' && b === ']') || lo.startsWith('{') || /\\(right|sqrt)\s*$/.test(hi) ? all : `\\mathopen{${a}}${lo};${hi}\\mathclose{${b}}`));

/** Statische Formel (kein Eingabefeld) – schnell und ohne Shadow DOM. */
export const MathStatic = memo(function MathStatic({ latex, className = '', display = false, fit = false }: Props) {
  // Passt die Formel auch verkleinert nicht, wird sie an den Relationszeichen umbrochen
  const [stacked, setStacked] = useState(false);
  const shown = stacked ? stackRelations(latex) : latex;
  const html = useMemo(() => {
    try {
      return convertLatexToMarkup(openIntervals(stackSystem(shown)), { defaultMode: display ? 'math' : 'inline-math' });
    } catch {
      return shown;
    }
  }, [shown, display]);
  const ref = useRef<HTMLSpanElement>(null);
  // In zugeklappten Bereichen hat die Formel noch keine Breite: messen, sobald sie sichtbar wird
  const [seen, setSeen] = useState(false);
  useLayoutEffect(() => setStacked(false), [latex]);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!fit || !el || seen) return;
    if (el.clientWidth > 0) return setSeen(true);
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth > 0) setSeen(true);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [fit, seen]);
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
  }, [html, fit, stacked, latex, seen]);
  return <span ref={ref} data-latex={latex} className={`math-static inline-block align-middle ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
});

/** Satzzeichen direkt nach einer Formel. */
const punct = (t: string | undefined): string => /^[.,;:!?)“]+/.exec(t ?? '')?.[0] ?? '';

/**
 * Text mit eingebetteter Mathematik in \( … \). Mit `terms` werden Fachbegriffe antippbar
 * (öffnen den Lexikon-Eintrag) – nur in Texten, die nicht selbst in einem Knopf stehen.
 */
export function RichText({ text, className = '', terms = false }: { readonly text: string; readonly className?: string; readonly terms?: boolean }) {
  const linker = useTermLinker();
  // Koordinaten wie (1 | 2 | 3) sollen nicht am Strich umbrechen
  const parts = text.replace(/(\d)[ \u00a0]\|[ \u00a0](?=−?\d)/g, '$1\u00a0|\u2060\u00a0').split(/\\\((.+?)\\\)/g);
  const seen = new Set<string>();
  return (
    <span className={className}>
      {parts.map((p, i) => {
        if (i % 2 === 1) {
          const math = <MathStatic latex={p} className="!text-[1.05em]" />;
          const mark = punct(parts[i + 1]);
          // Satzzeichen bleibt an der Formel
          return mark ? (
            <span key={i} className="whitespace-nowrap">
              {math}
              {mark}
            </span>
          ) : (
            <span key={i}>{math}</span>
          );
        }
        p = p.slice(i > 0 ? punct(p).length : 0);
        if (!terms || !linker) return <span key={i}>{p}</span>;
        return (
          <span key={i}>
            {linker.split(p, seen).map((t, k, all) => {
              const before = all[k - 1];
              const after = all[k + 1];
              if (typeof t === 'string') return t.slice(k > 0 ? punct(t).length : 0).replace(k + 1 < all.length ? /[(„]+$/ : /$^/, '');
              // Klammer, Anführungszeichen und Satzzeichen bleiben am Begriff
              return (
                <span key={k} className="whitespace-nowrap">
                  {typeof before === 'string' ? (/[(„]+$/.exec(before)?.[0] ?? '') : ''}
                  <button type="button" className="term-link" onClick={() => linker.open(t.id)} aria-label={`${t.text} – im Lexikon erklären`}>
                    {t.text}
                  </button>
                  {typeof after === 'string' ? punct(after) : ''}
                </span>
              );
            })}
          </span>
        );
      })}
    </span>
  );
}
