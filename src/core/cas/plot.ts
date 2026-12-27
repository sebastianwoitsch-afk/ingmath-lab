/**
 * Funktionsplotter (ohne Bibliothek): Abtastung eines Terms in Polylinien-Stücke.
 * An Polstellen und Definitionslücken wird abgesetzt, damit keine Linie über einen Pol läuft.
 * Die Spezifikation ist serialisierbar (Terme als LaTeX), damit sie in Aufgaben gespeichert werden kann.
 */
import { parseLatex } from './adapter/latex-parser';
import { evalFloat } from '../math/evaluate';
import { variables } from '../math/ast';
import { toLatex } from '../math/latex';
import { asLatex, type ExprNode, type Latex } from '../math/types';

export interface PlotCurve {
  readonly latex: Latex;
  /** Variable des Terms (Standard x). */
  readonly variable?: string;
  /** Farbrolle: main = Hauptgraph, ghost = blasser Ausgangsgraph, second/third = weitere Graphen. */
  readonly tone?: 'main' | 'ghost' | 'second' | 'third';
  readonly dashed?: boolean;
  readonly label?: string;
  /** Nur auf diesem Bereich zeichnen (Einschränkung, z. B. bei Umkehrfunktionen). */
  readonly from?: number;
  readonly to?: number;
}

export interface PlotPoint {
  readonly x: number;
  readonly y: number;
  readonly label?: string;
  /** Leerer Kreis (Lücke) statt gefülltem Punkt. */
  readonly open?: boolean;
  /** Fußpunkt auf der x-Achse, der nicht auf einem Graphen liegt. */
  readonly foot?: boolean;
  /** Beschriftung links vom Punkt oder darunter statt rechts oben. */
  readonly place?: 'left' | 'below';
}

/** Hilfslinie von Punkt zu Punkt, mit Beschriftung in der Mitte. */
export interface PlotLine {
  readonly from: readonly [number, number];
  readonly to: readonly [number, number];
  readonly label?: string;
  readonly arrow?: boolean;
  readonly dashed?: boolean;
}

export interface PlotSpec {
  readonly curves: readonly PlotCurve[];
  readonly x: readonly [number, number];
  readonly y: readonly [number, number];
  readonly points?: readonly PlotPoint[];
  /** Asymptoten: senkrecht (v, bei x) oder waagerecht (h, bei y); schief als Kurve mit dashed. */
  readonly asymptotes?: readonly { readonly kind: 'v' | 'h'; readonly at: number }[];
  /** x-Achse in Schritten von π/2 beschriften (Trigonometrie). */
  readonly piAxis?: boolean;
  /** Fläche zwischen Kurve Nr. `curve` und der x-Achse. */
  readonly areas?: readonly { readonly curve: number; readonly from: number; readonly to: number; /** statt zur x-Achse bis zu dieser Kurve */ readonly against?: number }[];
  readonly lines?: readonly PlotLine[];
  /** Richtungsfeld: kleine Striche mit der Steigung f(x, y). */
  readonly field?: Latex;
  /** Säulen der Breite 1 (oder w) um x (Verteilungen, Treppen). */
  readonly bars?: readonly { readonly x: number; readonly h: number; readonly w?: number; readonly on?: boolean; readonly tone?: 'main' | 'ghost'; readonly label?: string }[];
  /** Säulen sind eine vollständige Verteilung (Summe 1, wird geprüft). */
  readonly barSum?: boolean;
  /** Teilung der x-Achse, wenn die übliche zu grob ist. */
  readonly xStep?: number;
  readonly yStep?: number;
  /** y-Achse ohne Zahlen (Dichten). */
  readonly bareY?: boolean;
}

/** Striche des Richtungsfelds: Mittelpunkt und Steigung auf einem gleichmäßigen Raster. */
export function fieldMarks(spec: PlotSpec, cols = 14, rows = 10): { readonly x: number; readonly y: number; readonly m: number }[] {
  if (!spec.field) return [];
  const f = parseLatex(spec.field);
  const [w, h] = [(spec.x[1] - spec.x[0]) / cols, (spec.y[1] - spec.y[0]) / rows];
  return Array.from({ length: cols * rows }, (_, i) => ({ x: spec.x[0] + ((i % cols) + 0.5) * w, y: spec.y[0] + (Math.floor(i / cols) + 0.5) * h })).flatMap(({ x, y }) => { const m = evalFloat(f, { x, y }); return m === undefined || !Number.isFinite(m) ? [] : [{ x, y, m }]; });
}

export type Segment = readonly (readonly [number, number])[];

/**
 * Abtasten mit n Stützstellen; ein Stück endet, wo der Term undefiniert ist oder zwischen zwei
 * Nachbarpunkten über den sichtbaren Bereich springt (Pol mit Vorzeichenwechsel).
 */
export function sample(f: ExprNode, variable: string, x0: number, x1: number, y: readonly [number, number], n = 400): Segment[] {
  const span = y[1] - y[0];
  const lo = y[0] - span;
  const hi = y[1] + span;
  const segs: [number, number][][] = [];
  let cur: [number, number][] = [];
  let prev: number | undefined;
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const v = evalFloat(f, { [variable]: x });
    const ok = v !== undefined && Number.isFinite(v);
    const jump = ok && prev !== undefined && Math.abs(v - prev) > span * 1.5 && (v > hi || v < lo || prev > hi || prev < lo || Math.sign(v) !== Math.sign(prev));
    if (!ok || jump) {
      if (cur.length > 1) segs.push(cur);
      cur = [];
    }
    if (ok) {
      // weit außerhalb abschneiden, damit das SVG klein bleibt
      cur.push([x, Math.max(lo, Math.min(hi, v))]);
    }
    prev = ok ? v : undefined;
  }
  if (cur.length > 1) segs.push(cur);
  return segs;
}

/** Alle Kurven einer Spezifikation abtasten (fehlerhafte Terme werden übersprungen). */
export function sampleSpec(spec: PlotSpec, n = 400): { curve: PlotCurve; segments: Segment[] }[] {
  return spec.curves.flatMap((curve) => {
    try {
      const ast = parseLatex(curve.latex);
      const from = Math.max(spec.x[0], curve.from ?? -Infinity);
      const to = Math.min(spec.x[1], curve.to ?? Infinity);
      return [{ curve, segments: sample(ast, curve.variable ?? 'x', from, to, spec.y, n) }];
    } catch {
      return [];
    }
  });
}

/** Achsenteilung: ganzzahlige Schritte, die zu etwa 6–12 Strichen führen. */
export function tickStep(min: number, max: number): number {
  const span = max - min;
  for (const s of [0.5, 1, 2, 5, 10, 20, 50, 100]) if (span / s <= 12) return s;
  return 200;
}

/**
 * Graph für den Löser: Term in einer Variablen (oder „y = Term“). Fenster x ∈ [−6; 6] bzw. [0; 2π]
 * bei Winkelfunktionen; y-Bereich aus den mittleren 80 % der Funktionswerte, mindestens ±2.
 */
export function autoPlot(ast: ExprNode): PlotSpec | undefined {
  let term = ast;
  if (ast.kind === 'op' && ast.op === 'Equal' && ast.args[0]?.kind === 'sym' && ast.args[0].name === 'y') term = ast.args[1]!;
  else if (ast.kind === 'op' && ['Equal', 'Less', 'Greater', 'LessEqual', 'GreaterEqual', 'NotEqual', 'And', 'Or'].includes(ast.op)) return undefined;
  const vars = [...variables(term)];
  if (vars.length !== 1) return undefined;
  const v = vars[0]!;
  const trig = JSON.stringify(term).match(/"(Sin|Cos|Tan)"/);
  const x: [number, number] = trig ? [-Math.PI / 2, 2 * Math.PI] : [-6, 6];
  const ys: number[] = [];
  for (let i = 0; i <= 200; i++) {
    const t = x[0] + ((x[1] - x[0]) * i) / 200;
    const y = evalFloat(term, { [v]: t });
    if (y !== undefined && Number.isFinite(y)) ys.push(y);
  }
  if (ys.length < 10) return undefined;
  ys.sort((a, b) => a - b);
  const lo = ys[Math.floor(ys.length * 0.1)]!;
  const hi = ys[Math.floor(ys.length * 0.9)]!;
  const pad = Math.max(1, (hi - lo) * 0.3);
  const y0 = Math.floor(Math.min(lo - pad, -2));
  const y1 = Math.ceil(Math.max(hi + pad, 2));
  return { curves: [{ latex: asLatex(toLatex(term)), ...(v === 'x' ? {} : { variable: v }) }], x, y: [y0, y1], ...(trig ? { piAxis: true } : {}) };
}
