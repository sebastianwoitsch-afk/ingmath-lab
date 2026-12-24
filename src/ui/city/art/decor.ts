/** Schmuck für Gassen und Plätze. */
import { Iso, shade, type Shape } from './iso';

const base = (i: Iso, c = '#8fb873'): void => void i.poly([[-12, -12, 0], [12, -12, 0], [12, 12, 0], [-12, 12, 0]], c);
const DRAW: Readonly<Record<string, (i: Iso) => void>> = {
  tree: (i) => void i.tree(0, 0, 2.1),
  flowers: (i) => {
    base(i, '#7a5a3a');
    const c = ['#e0556b', '#f5c451', '#c084fc', '#ffffff'];
    for (let k = 0; k < 16; k++) {
      const [x, y] = [-9 + (k % 4) * 6, -9 + Math.floor(k / 4) * 6];
      i.line([[x, y, 0], [x, y, 3]], '#4f8f4a', 1.2);
      i.disc([x, y, 4], 2, 1.7, c[(k + Math.floor(k / 4)) % 4]!);
    }
  },
  lantern: (i) => {
    i.disc([0, 0, 0], 5, 2.5, '#000000', 0.15);
    i.line([[0, 0, 0], [0, 0, 22]], '#3d3a3a', 2.2);
    i.disc([0, 0, 24], 8, 8, '#ffe08a', 0.3);
    i.box(-2.4, -2.4, 21, 4.8, 4.8, 6, '#ffe08a');
    i.hip(-2.4, -2.4, 27, 4.8, 4.8, 3.5, '#3d3a3a', 0.8);
  },
  bench: (i) => {
    for (const x of [-9, 7]) i.box(x, -2, 0, 2, 6, 4, '#4a4a4a');
    i.box(-11, -3, 4, 22, 8, 1.4, '#b27a48');
    i.box(-11, -4, 6, 22, 1.4, 6, '#a06a3c');
  },
  hedge: (i) => {
    i.box(-14, -3, 0, 28, 7, 8, '#4f8f4a');
    for (const x of [-9, 0, 9]) i.disc([x, 0, 9], 4, 2.6, '#6bab5c');
  },
  fountain: (i) => {
    i.tube(0, 0, 0, 15, 4, '#cfc6b4');
    i.disc([0, 0, 4], 12.5, 6.2, '#5aa9d6');
    i.tube(0, 0, 4, 2, 11, '#ddd5c4');
    i.disc([0, 0, 15], 7, 3.4, '#cfc6b4');
    i.disc([0, 0, 15.6], 5.4, 2.6, '#a9daf3');
    for (const [x, y] of [[-6, 6], [6, -6], [6, 6]] as const) i.line([[0, 0, 19], [x * 0.6, y * 0.6, 17], [x, y, 5]], '#d6f0fb', 1.3);
  },
  pond: (i) => {
    i.disc([0, 0, 0], 21, 10.5, '#b9a77c');
    i.disc([0, 0, 0.5], 18.5, 9, '#5aa9d6');
    i.disc([-4, -2, 1], 6, 2, '#a9daf3', 0.7);
    i.disc([6, 2, 1], 3, 1.5, '#5f9c50');
    i.disc([7, 1, 2], 1.3, 1.2, '#f7b7c8');
    for (const [x, y] of [[-14, 2], [-12, 5]] as const) i.line([[x, y, 0], [x, y, 11]], '#6f8f3f', 1.6);
  },
  park: (i) => {
    base(i);
    i.tree(-9, -9, 1.3);
    i.tree(9, -9, 1.1);
    i.tree(-9, 9, 1.1);
    i.tube(0, 0, 0, 8, 2, '#e8e1d2');
    for (const [x, y] of [[-5, 0], [0, -5], [5, 0], [0, 5]] as const) i.line([[x, y, 2], [x, y, 12]], '#fff6e4', 1.5);
    i.hip(-6, -6, 12, 12, 12, 8, '#2f9c95', 1);
  },
  milestone: (i) => {
    i.disc([0, 0, 0], 9, 4.5, '#5f8550', 0.7);
    i.box(-4, -3, 0, 8, 6, 14, '#a9a39a');
    i.dome(0, 0, 14, 5, '#b6b0a6', 0.5);
    i.onLeft(-2, 3, 5, 4, 1.4, '#6b655c');
    i.onLeft(-2, 3, 8, 4, 1.4, '#6b655c');
  },
  mushrooms: (i) => {
    for (const [x, y, s] of [[-6, -4, 1.1], [6, 1, 1.5], [-3, 8, 0.9]] as const) {
      i.tube(x, y, 0, 1.8 * s, 6 * s, '#efe5cf');
      i.dome(x, y, 6 * s, 5.4 * s, '#7a5bb0', 0.7);
      i.disc([x - 1, y + 1, 9 * s], 1 * s, 0.8 * s, '#e9ddff');
    }
  },
  bell: (i) => {
    i.line([[-8, 0, 0], [-8, 0, 20], [8, 0, 20], [8, 0, 0]], '#7d5430', 2.6);
    i.line([[0, 0, 20], [0, 0, 17]], '#4a4a4a', 1.2);
    i.tube(0, 0, 8, 5.4, 9, '#d99a1c', 3);
    i.disc([0, 0, 7], 1.6, 1.4, '#8a5a08');
  },
  arch: (i) => {
    i.box(-12, -3, 0, 6, 6, 17, '#b6b0a6');
    i.box(6, -3, 0, 6, 6, 11, '#b6b0a6');
    i.box(-12, -3, 17, 15, 6, 5, '#c6c0b6');
    i.disc([-9, 3, 12], 3, 3.4, '#5f8550', 0.85);
    i.box(10, 8, 0, 5, 4, 3, '#a9a39a');
  },
  crystal: (i) => {
    i.disc([0, 0, 0], 13, 6.5, '#a9e6ff', 0.35);
    const c = '#6fc7e8';
    for (const [x, y, h] of [[-5, -2, 13], [5, -1, 17], [0, 4, 22]] as const) {
      i.poly([[x - 3, y + 3, 0], [x + 1, y + 3, 0], [x + 1, y + 1, h], [x - 3, y + 3, h * 0.72]], c);
      i.poly([[x + 1, y + 3, 0], [x + 4, y, 0], [x + 4, y, h * 0.72], [x + 1, y + 1, h]], shade(c, -0.25));
    }
  },
  signpost: (i) => {
    i.line([[0, 0, 0], [0, 0, 22]], '#7d5430', 2.4);
    i.poly([[-1, 1, 20], [9, -9, 20], [11, -11, 17.5], [9, -9, 15], [-1, 1, 15]], '#c99257');
    i.poly([[1, -1, 13.5], [-8, 8, 13.5], [-10, 10, 11], [-8, 8, 8.5], [1, -1, 8.5]], '#b27a48');
  },
  obelisk: (i) => {
    i.box(-7, -7, 0, 14, 14, 3, '#cfc6b4');
    i.poly([[-4, 4, 3], [4, 4, 3], [2.4, 2.4, 28], [-2.4, 2.4, 28]], '#f0b429');
    i.poly([[4, 4, 3], [4, -4, 3], [2.4, -2.4, 28], [2.4, 2.4, 28]], '#c68a12');
    i.poly([[-2.4, 2.4, 28], [2.4, 2.4, 28], [0, 0, 33]], '#ffd76a');
    i.poly([[2.4, 2.4, 28], [2.4, -2.4, 28], [0, 0, 33]], '#e0a020');
  },
  sundial: (i) => {
    i.tube(0, 0, 0, 5, 8, '#cfc6b4');
    i.disc([0, 0, 9], 12, 6, '#e8e1d2');
    i.disc([0, 0, 9.4], 10, 5, '#f7f2e6');
    i.poly([[-1, 0, 9.5], [6, 0, 9.5], [-1, 0, 17]], '#d99a1c');
    i.poly([[-1, 0, 9.6], [6, 0, 9.6], [5, -6, 9.6]], '#000000', 0.2);
  },
  lighthouse: (i) => {
    i.tube(0, 0, 0, 7, 3, '#a9a39a');
    i.tube(0, 0, 3, 5.4, 8, '#ffffff', 5);
    i.tube(0, 0, 11, 5, 7, '#d0483f', 4.5);
    i.tube(0, 0, 18, 4.5, 7, '#ffffff', 4);
    i.disc([0, 0, 28], 11, 8, '#ffe08a', 0.3);
    i.tube(0, 0, 25, 3, 5, '#ffe08a');
    i.dome(0, 0, 30, 4, '#d0483f', 0.7);
  },
};

const cache = new Map<string, readonly Shape[]>();
export function decorShapes(id: string): readonly Shape[] {
  let s = cache.get(id);
  if (!s) {
    const i = new Iso();
    DRAW[id]?.(i);
    s = i.shapes;
    cache.set(id, s);
  }
  return s;
}
