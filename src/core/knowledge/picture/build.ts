/** Kurzschreibweise für Bilder auf Themenkarten. */
import type { PlotCurve, PlotSpec } from '../../cas/plot';
import { asLatex } from '../../math/types';
import type { Branch, Drawing, PlacedPicture, Strip, Tick, Tone } from './types';

/** Bild `title` im Abschnitt hinter dem Baustein mit dem Text `after`. */
export const pic = (section: string, after: string, title: string, drawing: Drawing, caption: string): PlacedPicture => ({ section, after, title, drawing, caption });

export const strips = (...rows: Strip[]): Drawing => ({ kind: 'strips', rows });
/** Gleich geteilter Streifen: `on` von `parts` gefärbt. */
export const share = (label: string, on: number, parts: number, tone: Tone = 'a'): Strip => ({ label, cells: Array.from({ length: parts }, (_, i) => ({ w: 1 / parts, tone: i < on ? tone : 'off' })) });
/** Streifen aus Stücken: [Breite, Farbe, Text]. */
export const strip = (label: string, ...cells: (readonly [w: number, tone: Tone, text?: string])[]): Strip => ({ label, cells: cells.map(([w, tone, text]) => ({ w, tone, ...(text ? { text } : {}) })) });

const every = (from: number, to: number, step: number, label: (v: number) => string): Tick[] =>
  Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => Math.round((from + i * step) * 1e6) / 1e6).map((at) => ({ at, label: label(at) }));
export const de = (v: number): string => String(v).replace('.', ',').replace('-', '−');
type Line = Extract<Drawing, { kind: 'line' }>;
export const line = (from: number, to: number, rest: Partial<Pick<Line, 'points' | 'jumps' | 'ranges' | 'ticks'>> & { readonly step?: number }): Drawing => {
  const { step = 1, ticks, ...more } = rest;
  return { kind: 'line', from, to, ticks: ticks ?? every(from, to, step, de), ...more };
};

const whole = ([a, b]: readonly [number, number]) => b - a >= 3 && b - a <= 7;
type Curve = string | (Omit<PlotCurve, 'latex'> & { readonly f: string });
/** Graph: Kurven als LaTeX; die erste ist der Hauptgraph. */
export const plot = (curves: readonly Curve[], x: readonly [number, number], y: readonly [number, number], rest: Omit<Partial<PlotSpec>, 'curves' | 'x' | 'y'> & { readonly height?: number } = {}): Drawing => {
  const { height, ...more } = rest;
  return {
    kind: 'plot',
    ...(height ? { height } : {}),
    // Ganze Schritte statt halber, damit die Achse ruhig bleibt; Säulen brauchen keine y-Zahlen
    plot: { x, y, ...(whole(x) ? { xStep: 1 } : {}), ...(whole(y) ? { yStep: 1 } : {}), ...(more.bars ? { bareY: true } : {}), ...more, curves: curves.map((c): PlotCurve => { if (typeof c === 'string') return { latex: asLatex(c) }; const { f, ...o } = c; return { latex: asLatex(f), ...o }; }) },
  };
};
export const pt = (x: number, y: number, label?: string, open?: boolean) => ({ x, y, ...(label ? { label } : {}), ...(open ? { open } : {}) });

/** Ast eines Baums; ein Text als letzte Angabe ist das Ergebnis am Ende des Pfads. */
export const branch = (label: string, p: string, rest: string | readonly Branch[], on = false): Branch => ({ label, p, ...(typeof rest === 'string' ? { end: rest } : { kids: rest }), ...(on ? { on } : {}) });

/** Raster mit `cols` Spalten, der Reihe nach gefüllt: [Farbe, Anzahl]. */
export const fill = (cols: number, ...parts: (readonly [Tone, number])[]): string[] => {
  const all = parts.map(([t, n]) => (t === 'off' ? '.' : t).repeat(n)).join('');
  return Array.from({ length: Math.ceil(all.length / cols) }, (_, i) => all.slice(i * cols, (i + 1) * cols));
};

/** Säulen einer Binomialverteilung von k0 bis k1; `on` färbt die gemeinten. */
export const binomialBars = (n: number, prob: number, k0: number, k1: number, on: (k: number) => boolean, tone: 'main' | 'ghost' = 'main') => {
  const choose = (k: number): number => { let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return c; };
  return Array.from({ length: k1 - k0 + 1 }, (_, i) => k0 + i).map((k) => ({ x: k, h: choose(k) * prob ** k * (1 - prob) ** (n - k), on: on(k), tone }));
};
