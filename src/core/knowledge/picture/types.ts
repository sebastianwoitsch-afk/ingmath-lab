/**
 * Bilder auf den Themenkarten – als Daten, nicht als Zeichnung: Die Oberfläche zeichnet daraus SVG
 * (hell/dunkel, offline), und verify.ts rechnet nach, ob das Bild stimmt.
 * Beschriftungen sind lesbarer Text („x²“, „60 − 2x“, „3/4“); label.ts übersetzt sie zum Prüfen.
 */
import type { PlotSpec } from '../../cas/plot';

/** a–d: Farbrollen, gap: gestrichelt (fehlt noch), off: leer. */
export type Tone = 'a' | 'b' | 'c' | 'd' | 'gap' | 'off';

export interface Strip {
  readonly label: string;
  readonly cells: readonly { readonly w: number; readonly tone: Tone; readonly text?: string }[];
}
export interface Scale {
  /** Anzahl der x-Päckchen und lose Gewichte je Seite. */
  readonly left: readonly [x: number, n: number];
  readonly right: readonly [x: number, n: number];
  /** Was danach auf beiden Seiten passiert. */
  readonly then?: string;
}
export interface Tick {
  readonly at: number;
  readonly label: string;
  readonly sub?: string;
}
export interface Branch {
  readonly label: string;
  /** Wahrscheinlichkeit („1/6“) oder Anzahl („9900“). */
  readonly p: string;
  readonly kids?: readonly Branch[];
  /** Ergebnis am Ende des Pfads. */
  readonly end?: string;
  readonly on?: boolean;
}

export type Drawing =
  | { readonly kind: 'strips'; readonly rows: readonly Strip[] }
  /** Rechteck aus Teilflächen. `check`: jede beschriftete Fläche ist Breite mal Höhe. */
  | { readonly kind: 'area'; readonly cols: readonly (readonly [label: string, w: number])[]; readonly rows: readonly (readonly [label: string, h: number])[]; readonly cells: readonly (readonly (readonly [text: string, tone: Tone])[])[]; readonly check: boolean }
  | { readonly kind: 'scale'; readonly x: number; readonly steps: readonly Scale[] }
  | {
      readonly kind: 'line';
      readonly from: number;
      readonly to: number;
      readonly ticks: readonly Tick[];
      readonly points?: readonly { readonly at: number; readonly label?: string; readonly open?: boolean; readonly tone?: Tone }[];
      readonly jumps?: readonly { readonly from: number; readonly to: number; readonly label: string; readonly tone?: Tone }[];
      /** Bereich; from/to weglassen = unbegrenzt. */
      readonly ranges?: readonly { readonly from?: number; readonly to?: number }[];
    }
  | { readonly kind: 'plot'; readonly plot: PlotSpec; readonly height?: number }
  | { readonly kind: 'tree'; readonly kids: readonly Branch[]; readonly root: string; readonly counts?: boolean }
  /** Einheitskreis: Winkel in Grad. */
  | { readonly kind: 'circle'; readonly angles: readonly { readonly deg: number; readonly label: string; readonly tone?: Tone }[]; readonly legs?: boolean; readonly arc?: string }
  /** Kästchenreihen, z. B. Stellenwerte; '' = leeres Feld, '|' = Lücke zwischen Gruppen. */
  | { readonly kind: 'cells'; readonly rows: readonly { readonly label: string; readonly cells: readonly string[]; readonly tone?: Tone; readonly plain?: boolean }[]; readonly wide?: boolean }
  /** Ablauf von links nach rechts; `back`: Rückweg darunter. */
  | { readonly kind: 'flow'; readonly nodes: readonly string[]; readonly go: readonly string[]; readonly back?: readonly string[] }
  /** Raster aus Zeichen: a–d Farbe, '.' leer. */
  | { readonly kind: 'grid'; readonly map: readonly string[]; readonly top?: string; readonly side?: string; readonly heads?: boolean; readonly legend?: readonly (readonly [Tone, string])[] }
  | { readonly kind: 'venn'; readonly a: string; readonly b: string; readonly onlyA: string; readonly both: string; readonly onlyB: string; readonly none: string }
  /** Fragen der Reihe nach: ja → Antwort, nein → nächste Frage. */
  | { readonly kind: 'decide'; readonly asks: readonly (readonly [ask: string, yes: string])[]; readonly last: string }
  /** Zuverlässigkeit: Bauteile hintereinander und nebeneinander. */
  | { readonly kind: 'circuit'; readonly p: string; readonly series: string; readonly parallel: string };

export interface Picture {
  readonly title: string;
  /** Ein Satz: worauf man achten soll. */
  readonly caption: string;
  readonly drawing: Drawing;
}
/** Bild mit seinem Platz: im Abschnitt `section`, hinter dem ersten Baustein, dessen Text `after` enthält. */
export interface PlacedPicture extends Picture {
  readonly section: string;
  readonly after: string;
}
