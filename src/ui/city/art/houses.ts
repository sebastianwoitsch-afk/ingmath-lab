/** Fünf Hausformen, je Zeitalter mit anderem Dach und anderen Farben. */
import { Iso, shade, type Shape } from './iso';

export type RoofKind = 'flat' | 'gable' | 'dome' | 'steep' | 'saw' | 'solar';
export interface AgeStyle {
  readonly wall: string;
  readonly roof: string;
  readonly glass: string;
  readonly door: string;
  readonly kind: RoofKind;
}
export const AGE_STYLES: readonly AgeStyle[] = [
  { wall: '#d8ae74', roof: '#c49356', glass: '#6d4a2a', door: '#7d5430', kind: 'flat' },
  { wall: '#efe5cf', roof: '#cc6a42', glass: '#54708a', door: '#8a5a3a', kind: 'gable' },
  { wall: '#ebd3a2', roof: '#2f9c95', glass: '#3d6f80', door: '#8a4f2e', kind: 'dome' },
  { wall: '#ecdcb9', roof: '#4f6485', glass: '#f3d88a', door: '#6b4630', kind: 'steep' },
  { wall: '#b9624a', roof: '#5d5a5c', glass: '#f0d79a', door: '#4a342c', kind: 'saw' },
  { wall: '#a9cfe2', roof: '#dfe8ee', glass: '#e9f7ff', door: '#4b6b80', kind: 'solar' },
];

function roof(i: Iso, s: AgeStyle, x: number, y: number, z: number, w: number, d: number): void {
  switch (s.kind) {
    case 'flat':
      i.box(x - 0.8, y - 0.8, z, w + 1.6, d + 1.6, 1.8, s.roof);
      i.poly([[x + 1, y + 1, z + 1.8], [x + w - 1, y + 1, z + 1.8], [x + w - 1, y + d - 1, z + 1.8], [x + 1, y + d - 1, z + 1.8]], shade(s.roof, -0.12));
      return;
    case 'gable':
      i.gable(x, y, z, w, d, d * 0.32, s.roof, s.wall);
      return;
    case 'dome':
      i.box(x - 0.6, y - 0.6, z, w + 1.2, d + 1.2, 1.4, shade(s.wall, 0.12));
      i.dome(x + w / 2, y + d / 2, z + 1.4, Math.min(w, d) * 0.42, s.roof, 0.85);
      return;
    case 'steep':
      i.gable(x, y, z, w, d, d * 0.62, s.roof, s.wall);
      return;
    case 'saw': {
      const n = Math.max(1, Math.round(w / 9));
      const step = w / n;
      for (let k = 0; k < n; k++) {
        const a = x + k * step;
        i.poly([[a, y, z], [a, y + d, z], [a, y + d, z + 5], [a, y, z + 5]], '#d7e4ea');
        i.poly([[a, y, z + 5], [a + step, y, z], [a + step, y + d, z], [a, y + d, z + 5]], s.roof);
        i.poly([[a, y + d, z], [a + step, y + d, z], [a, y + d, z + 5]], shade(s.wall, 0.06));
      }
      return;
    }
    case 'solar': {
      i.box(x - 0.5, y - 0.5, z, w + 1, d + 1, 1.2, s.roof);
      const m = 2;
      i.poly([[x + m, y + m, z + 1.4], [x + w - m, y + m, z + 1.4], [x + w - m, y + d - m, z + 1.4], [x + m, y + d - m, z + 1.4]], s.roof === AGE_STYLES[5]!.roof ? '#2c4f74' : shade(s.roof, -0.12));
      i.line([[x + w / 2, y + m, z + 1.5], [x + w / 2, y + d - m, z + 1.5]], '#7fb2d6', 0.6);
      i.line([[x + m, y + d / 2, z + 1.5], [x + w - m, y + d / 2, z + 1.5]], '#7fb2d6', 0.6);
    }
  }
}

/** Gebäudekörper mit Fenstern auf beiden sichtbaren Wänden. */
function block(i: Iso, s: AgeStyle, x: number, y: number, w: number, d: number, h: number, floors: number, door = true): void {
  i.box(x, y, 0, w, d, h, s.wall);
  const fh = h / floors;
  const wh = Math.min(4.6, fh * 0.45);
  const cols = (len: number) => Math.max(1, Math.floor(len / 7));
  for (let f = 0; f < floors; f++) {
    const z = f * fh + fh * 0.32;
    const cw = cols(w);
    for (let k = 0; k < cw; k++) {
      if (door && f === 0 && k === 0) continue;
      i.onLeft(x + (w / cw) * (k + 0.5) - 1.5, y + d, z, 3, wh, s.glass);
    }
    const cd = cols(d);
    for (let k = 0; k < cd; k++) i.onRight(x + w, y + (d / cd) * (k + 0.5) - 1.5, z, 3, wh, shade(s.glass, -0.12));
  }
  if (door) i.onLeft(x + 2, y + d, 0, 3.6, Math.min(6.4, fh * 0.75), s.door);
}

const cache = new Map<string, readonly Shape[]>();
const memo = (key: string, draw: (i: Iso) => void): readonly Shape[] => {
  const hit = cache.get(key);
  if (hit) return hit;
  const i = new Iso();
  draw(i);
  cache.set(key, i.shapes);
  return i.shapes;
};

/** Haus der Stufe 1 bis 5, Mittelpunkt des Grundstücks im Ursprung. */
export function houseShapes(level: number, age: number, look: { readonly wall?: string | undefined; readonly roof?: string | undefined } = {}): readonly Shape[] {
  const base = AGE_STYLES[age]!;
  const s: AgeStyle = { ...base, wall: look.wall ?? base.wall, roof: look.roof ?? base.roof };
  return memo(`h${level}/${age}/${look.wall ?? ''}/${look.roof ?? ''}`, (i) => {
    const whole = (x: number, y: number, w: number, d: number, h: number, floors: number, door = true) => {
      block(i, s, x, y, w, d, h, floors, door);
      roof(i, s, x, y, h, w, d);
    };
    i.disc([0, 0, 0], 24 + level * 2, 11 + level, '#1c2a1c', 0.14);
    if (level === 1) {
      whole(-8, -8, 16, 16, 9, 1);
      return;
    }
    if (level === 2) {
      whole(-9, -9, 18, 18, 17, 2);
      if (s.kind === 'steep') i.box(-4, -5, 24, 3, 3, 7, '#8d5a44');
      return;
    }
    if (level === 3) {
      whole(-13, -13, 18, 18, 18, 2, false);
      whole(-5, 4, 17, 11, 9, 1);
      whole(6, -12, 9, 15, 11, 1, false);
      return;
    }
    if (level === 4) {
      whole(-16, -16, 14, 30, 22, 3, false);
      i.tube(10, -13, 0, 3, 38, s.kind === 'solar' ? '#c9d6de' : shade(s.wall, -0.12), 2.2);
      whole(-2, -10, 17, 14, 16, 2, false);
      whole(-2, 5, 17, 11, 10, 1);
      return;
    }
    whole(-17, -17, 26, 14, 25, 3, false);
    whole(-17, -3, 14, 18, 22, 3);
    i.box(-1, -4, 0, 12, 12, 36, shade(s.wall, 0.08));
    for (const z of [8, 17, 26]) {
      i.onLeft(3.4, 8, z, 3.2, 5, s.glass);
      i.onRight(11, 0.4, z, 3.2, 5, shade(s.glass, -0.12));
    }
    if (s.kind === 'dome') i.dome(5, 2, 36, 7, s.roof);
    else if (s.kind === 'flat' || s.kind === 'solar') i.box(-2, -5, 36, 14, 14, 2.4, s.roof);
    else i.hip(-1, -4, 36, 12, 12, 13, s.roof);
    i.flag(5, 2, s.kind === 'flat' || s.kind === 'solar' ? 38 : s.kind === 'dome' ? 46 : 49, 11, '#e0556b');
    whole(3, 9, 12, 8, 10, 1, false);
  });
}

/** Zelt nach dem Schnuppern. */
export const tentShapes = (): readonly Shape[] =>
  memo('tent', (i) => {
    i.disc([0, 0, 0], 20, 9, '#1c2a1c', 0.14);
    i.poly([[-11, -9, 0], [11, -9, 0], [11, 0, 15], [-11, 0, 15]], '#b98948');
    i.poly([[11, -9, 0], [11, 9, 0], [11, 0, 15]], '#8a5a2c');
    i.poly([[11, -3, 0], [11, 4, 0], [11, 0, 12]], '#4a2f18');
    i.poly([[-11, 9, 0], [11, 9, 0], [11, 0, 15], [-11, 0, 15]], '#e3b96f');
    i.poly([[-4, 9, 0], [2, 9, 0], [2, 0, 15], [-4, 0, 15]], '#d0583f');
    i.flag(-11, 0, 14, 8, '#38bdf8');
  });

/** Leeres Grundstück; `ready` = in der täglichen Übung, die Hütte kann gebaut werden. */
export const plotShapes = (ready: boolean): readonly Shape[] =>
  memo(`plot${ready}`, (i) => {
    const c = ready ? '#caa36a' : '#8fae76';
    i.poly([[-13, -13, 0], [13, -13, 0], [13, 13, 0], [-13, 13, 0]], c, ready ? 0.9 : 0.55);
    for (const [x, y] of [[-13, -13], [13, -13], [-13, 13], [13, 13]] as const) i.line([[x, y, 0], [x, y, 5]], '#8a6a44', 1.4);
    i.line([[-13, 13, 4], [13, 13, 4], [13, -13, 4]], ready ? '#f3e3bf' : '#d8dfc8', 0.8);
    if (ready) {
      i.box(-6, -4, 0, 9, 4, 3, '#b9824a');
      i.box(-4, -4, 3, 7, 4, 2.5, '#c99257');
      i.box(3, 4, 0, 5, 5, 4, '#a9a39a');
    }
  });
