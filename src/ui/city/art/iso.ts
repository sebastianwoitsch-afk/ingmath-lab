/**
 * Kleiner Baukasten für schräg von oben gezeichnete Gebäude (Verhältnis 2:1).
 * x läuft nach rechts unten, y nach links unten, z nach oben. Ergebnis sind einfache Pfade –
 * keine Bilddateien, alles offline und in jeder Größe scharf.
 */
export interface Shape {
  readonly d: string;
  readonly fill: string;
  readonly o?: number;
  readonly s?: string;
  readonly w?: number;
}

type P3 = readonly [number, number, number];

const n1 = (v: number): string => String(Math.round(v * 10) / 10);
export const project = ([x, y, z]: P3): readonly [number, number] => [x - y, (x + y) / 2 - z];

/** f < 0 dunkler, f > 0 heller. */
export function shade(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16);
  const t = f < 0 ? 0 : 255;
  const a = Math.abs(f);
  const c = (v: number) => Math.round(v + (t - v) * a);
  return `#${((c(n >> 16) << 16) | (c((n >> 8) & 255) << 8) | c(n & 255)).toString(16).padStart(6, '0')}`;
}

export class Iso {
  readonly shapes: Shape[] = [];
  private ox = 0;
  private oy = 0;
  private oz = 0;

  /** Alles in `draw` um (x, y, z) verschoben zeichnen. */
  at(x: number, y: number, z: number, draw: () => void): this {
    this.ox += x;
    this.oy += y;
    this.oz += z;
    draw();
    this.ox -= x;
    this.oy -= y;
    this.oz -= z;
    return this;
  }

  private pt(p: P3): string {
    const [a, b] = project([p[0] + this.ox, p[1] + this.oy, p[2] + this.oz]);
    return `${n1(a)} ${n1(b)}`;
  }

  poly(pts: readonly P3[], fill: string, o?: number): this {
    this.shapes.push({ d: `M${pts.map((p) => this.pt(p)).join('L')}Z`, fill, ...(o === undefined ? {} : { o }) });
    return this;
  }

  line(pts: readonly P3[], s: string, w = 1, o?: number): this {
    this.shapes.push({ d: `M${pts.map((p) => this.pt(p)).join('L')}`, fill: 'none', s, w, ...(o === undefined ? {} : { o }) });
    return this;
  }

  /** Kreis oder Ellipse in Bildschirmkoordinaten um einen Raumpunkt. */
  disc(p: P3, rx: number, ry: number, fill: string, o?: number): this {
    const [a, b] = project([p[0] + this.ox, p[1] + this.oy, p[2] + this.oz]);
    this.shapes.push({ d: `M${n1(a - rx)} ${n1(b)}a${n1(rx)} ${n1(ry)} 0 1 0 ${n1(2 * rx)} 0a${n1(rx)} ${n1(ry)} 0 1 0 ${n1(-2 * rx)} 0Z`, fill, ...(o === undefined ? {} : { o }) });
    return this;
  }

  ring(p: P3, r: number, s: string, w: number): this {
    const [a, b] = project([p[0] + this.ox, p[1] + this.oy, p[2] + this.oz]);
    this.shapes.push({ d: `M${n1(a - r)} ${n1(b)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, fill: 'none', s, w });
    return this;
  }

  box(x: number, y: number, z: number, w: number, d: number, h: number, c: string, top = shade(c, 0.22)): this {
    const X = x + w;
    const Y = y + d;
    const Z = z + h;
    this.poly([[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]], c);
    this.poly([[X, Y, z], [X, y, z], [X, y, Z], [X, Y, Z]], shade(c, -0.2));
    return this.poly([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], top);
  }

  /** Satteldach: First läuft in x-Richtung. */
  gable(x: number, y: number, z: number, w: number, d: number, h: number, roof: string, wall: string, over = 1.5): this {
    const X = x + w;
    const Y = y + d;
    const m = y + d / 2;
    this.poly([[x - over, y - over, z], [X + over, y - over, z], [X + over, m, z + h], [x - over, m, z + h]], shade(roof, -0.25));
    this.poly([[X, y, z], [X, Y, z], [X, m, z + h * 0.96]], shade(wall, -0.2));
    return this.poly([[x - over, Y + over, z - 0.6], [X + over, Y + over, z - 0.6], [X + over, m, z + h], [x - over, m, z + h]], roof);
  }

  /** Zeltdach. */
  hip(x: number, y: number, z: number, w: number, d: number, h: number, roof: string, over = 1.5): this {
    const X = x + w + over;
    const Y = y + d + over;
    const t: P3 = [x + w / 2, y + d / 2, z + h];
    this.poly([[x - over, y - over, z], [X, y - over, z], t], shade(roof, -0.1));
    this.poly([[x - over, y - over, z], [x - over, Y, z], t], shade(roof, 0.1));
    this.poly([[x - over, Y, z], [X, Y, z], t], roof);
    return this.poly([[X, Y, z], [X, y - over, z], t], shade(roof, -0.22));
  }

  /** Senkrechter Zylinder (Turm, Säule, Schornstein), oben auf Wunsch schmaler. */
  tube(x: number, y: number, z: number, r: number, h: number, c: string, r2 = r): this {
    const [a, b] = project([x + this.ox, y + this.oy, z + this.oz]);
    const t = b - h;
    this.shapes.push({ d: `M${n1(a - r)} ${n1(b)}a${n1(r)} ${n1(r / 2)} 0 0 0 ${n1(2 * r)} 0L${n1(a + r2)} ${n1(t)}L${n1(a - r2)} ${n1(t)}Z`, fill: c });
    this.shapes.push({ d: `M${n1(a + r * 0.15)} ${n1(b + r * 0.5)}Q${n1(a + r)} ${n1(b + r * 0.4)} ${n1(a + r)} ${n1(b)}L${n1(a + r2)} ${n1(t)}L${n1(a + r2 * 0.15)} ${n1(t)}Z`, fill: shade(c, -0.2) });
    return this.disc([x, y, z + h], r2, r2 / 2, shade(c, 0.2));
  }

  dome(x: number, y: number, z: number, r: number, c: string, squeeze = 1): this {
    const [a, b] = project([x + this.ox, y + this.oy, z + this.oz]);
    const h = r * 1.15 * squeeze;
    this.shapes.push({ d: `M${n1(a - r)} ${n1(b)}C${n1(a - r * 1.05)} ${n1(b - h)} ${n1(a - r * 0.25)} ${n1(b - h)} ${n1(a)} ${n1(b - h * 1.35)}C${n1(a + r * 0.25)} ${n1(b - h)} ${n1(a + r * 1.05)} ${n1(b - h)} ${n1(a + r)} ${n1(b)}A${n1(r)} ${n1(r / 2)} 0 0 1 ${n1(a - r)} ${n1(b)}Z`, fill: c });
    this.shapes.push({ d: `M${n1(a + r * 0.2)} ${n1(b + r * 0.48)}Q${n1(a + r)} ${n1(b + r * 0.35)} ${n1(a + r)} ${n1(b)}C${n1(a + r * 1.05)} ${n1(b - h)} ${n1(a + r * 0.25)} ${n1(b - h)} ${n1(a)} ${n1(b - h * 1.35)}Q${n1(a + r * 0.5)} ${n1(b - h * 0.6)} ${n1(a + r * 0.2)} ${n1(b + r * 0.48)}Z`, fill: shade(c, -0.18) });
    return this;
  }

  /** Rechteck auf der linken Wand (Wand bei y = wallY). */
  onLeft(x: number, wallY: number, z: number, w: number, h: number, c: string): this {
    return this.poly([[x, wallY, z], [x + w, wallY, z], [x + w, wallY, z + h], [x, wallY, z + h]], c);
  }
  /** Rechteck auf der rechten Wand (Wand bei x = wallX). */
  onRight(wallX: number, y: number, z: number, d: number, h: number, c: string): this {
    return this.poly([[wallX, y + d, z], [wallX, y, z], [wallX, y, z + h], [wallX, y + d, z + h]], c);
  }

  flag(x: number, y: number, z: number, h: number, c: string): this {
    this.line([[x, y, z], [x, y, z + h]], '#6b5a45', 1);
    return this.poly([[x, y, z + h], [x + 7, y - 1, z + h - 1.5], [x, y, z + h - 5]], c);
  }

  tree(x: number, y: number, s = 1): this {
    this.disc([x, y, 0], 4 * s, 2 * s, '#000000', 0.12);
    this.line([[x, y, 0], [x, y, 5 * s]], '#7a5a3a', 1.6 * s);
    this.disc([x, y, 8.5 * s], 4.6 * s, 5 * s, '#4f8f4a');
    return this.disc([x - 1 * s, y + 0.4 * s, 10 * s], 2.8 * s, 3 * s, '#6bab5c');
  }
}
