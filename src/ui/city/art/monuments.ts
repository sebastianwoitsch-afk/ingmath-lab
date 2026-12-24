/**
 * Sechs Wahrzeichen aus je acht Teilen. Jedes Teil hat eine Tiefe: Gezeichnet wird von hinten nach vorn,
 * auch wenn später gebaute Teile hinter früheren stehen.
 */
import { Iso, shade, type Shape } from './iso';

type Part = readonly [depth: number, draw: (i: Iso) => void];

const CLAY = '#d8ae74';
const MARBLE = '#f1e9d8';
const SANDSTONE = '#ebd3a2';
const TEAL = '#2f9c95';
const PLASTER = '#ecdcb9';
const SLATE = '#4f6485';
const IRON = '#8a3f34';
const STEEL = '#c9d6de';

const row = (i: Iso, y: number, z: number, h: number, n = 6): void => {
  for (let k = 0; k < n; k++) {
    const x = -17 + (34 / (n - 1)) * k;
    i.tube(x, y, z, 1.7, h, MARBLE);
    i.box(x - 2, y - 2, z + h - 0.5, 4, 4, 1.5, MARBLE);
  }
};
const arc = (y: number, c: string): Part[1] => (i) => {
  const at = (k: number, r: number): [number, number, number] => [-22 + (44 * k) / 14, y, 4 + r * Math.sin((Math.PI * k) / 14)];
  for (const [r, w] of [[24, 2.4], [18, 1.6]] as const) i.line(Array.from({ length: 15 }, (_, k) => at(k, r)), c, w);
  for (let k = 1; k < 14; k++) i.line([at(k, 18), at(k, 24)], c, 1);
};
const mast = (i: Iso, x: number, y: number, z: number): void => {
  i.line([[x, y, z], [x, y, z + 8]], '#3d3a3a', 1.2);
  i.disc([x, y, z + 9], 2, 2.2, '#ffe08a');
};

const MONUMENTS: readonly (readonly Part[])[] = [
  // Tontafelhaus
  [
    [0, (i) => i.box(-22, -22, 0, 44, 44, 4, shade(CLAY, -0.1))],
    [3, (i) => { i.box(-20, 6, 4, 26, 13, 13, CLAY); for (const x of [-16, -8, 0]) i.onLeft(x, 19, 8, 3, 6, '#6d4a2a'); }],
    [1, (i) => { i.box(-20, -20, 4, 38, 13, 17, shade(CLAY, 0.06)); for (const x of [-14, -4, 6]) i.onLeft(x, -7, 10, 3, 6, '#6d4a2a'); }],
    [4, (i) => { i.box(10, 8, 4, 9, 11, 9, shade(CLAY, 0.1)); i.onRight(19, 11, 4, 5, 7, '#7d5430'); }],
    [2, (i) => { i.box(-20, -7, 4, 14, 13, 15, shade(CLAY, -0.04)); i.onRight(-6, -3, 6, 5, 8, '#6d4a2a'); }],
    [3.5, (i) => { i.box(-21, 5, 17, 28, 15, 2, '#c49356'); i.poly([[-18, 8, 19.2], [4, 8, 19.2], [4, 17, 19.2], [-18, 17, 19.2]], '#e8c88f'); i.tree(-12, 12, 0.01); }],
    [2.5, (i) => { for (const x of [-3, 2, 7, 12]) { i.box(x, -4, 4, 3.5, 5, 8, '#a8743f'); for (const z of [5, 7.6, 10.2]) i.onLeft(x + 0.5, 1, z, 2.5, 1.7, '#f0d9b0'); } }],
    [1.5, (i) => { i.box(-14, -19, 21, 26, 11, 9, CLAY); i.box(-10, -17, 30, 18, 8, 8, shade(CLAY, 0.08)); i.box(-6, -16, 38, 10, 6, 7, shade(CLAY, 0.16)); i.onLeft(-3, -10, 39, 4, 5, '#6d4a2a'); i.flag(-1, -13, 45, 9, '#38bdf8'); }],
  ],
  // Säulenhalle
  [
    [0, (i) => { i.box(-24, -17, 0, 48, 34, 2, '#cfc6b4'); i.box(-22, -15, 2, 44, 30, 2, '#ddd5c4'); i.box(-20, -13, 4, 40, 26, 2, '#e8e1d2'); }],
    [1, (i) => { i.box(-18, -11, 6, 36, 4, 20, '#d9c7a4'); for (const x of [-12, -2, 8]) i.onLeft(x, -7, 6, 5, 12, '#a9552f'); }],
    [2, (i) => row(i, 0, 6, 20, 5)],
    [4, (i) => row(i, 10, 6, 20, 6)],
    [5, (i) => { i.box(-21, -13, 27, 42, 26, 3.5, MARBLE); for (let x = -19; x < 20; x += 4) i.onLeft(x, 13, 27.6, 1.6, 2.2, '#5b86b8'); }],
    [6, (i) => void i.gable(-21, -13, 30.5, 42, 26, 10, '#cc6a42', MARBLE)],
    [7, (i) => { i.poly([[21.2, 9, 31.6], [21.2, -9, 31.6], [21.2, 0, 38]], '#5b86b8'); i.disc([21.4, 0, 33.5], 2.1, 2.3, '#f5c451'); }],
    [8, (i) => { i.box(-3, -2, 40, 5, 4, 3, MARBLE); i.disc([0, 0, 47.5], 3.6, 5, '#c9b27a'); i.disc([-0.6, 0.6, 49.5], 1.1, 1.2, '#2b2320'); i.disc([1.6, -1.6, 49.5], 1.1, 1.2, '#2b2320'); }],
  ],
  // Haus der Weisheit
  [
    [0, (i) => i.box(-22, -22, 0, 44, 44, 3, '#d9bf8b')],
    [2, (i) => { i.box(-18, -18, 3, 26, 30, 18, SANDSTONE); for (const x of [-14, -6, 2]) i.onLeft(x, 12, 7, 4, 9, '#3d6f80'); }],
    [3, (i) => { i.box(8, -18, 3, 11, 24, 13, shade(SANDSTONE, 0.08)); for (const y of [-13, -5]) i.onRight(19, y, 6, 4, 7, '#3d6f80'); }],
    [5, (i) => { i.box(-9, 12, 3, 13, 7, 23, shade(SANDSTONE, -0.05)); i.onLeft(-6, 19, 3, 7, 13, TEAL); i.onLeft(-4.6, 19.1, 3, 4.2, 10, '#8a4f2e'); }],
    [4, (i) => { i.box(-18.6, -18.6, 21, 27.2, 31.2, 1.6, shade(SANDSTONE, 0.15)); i.tube(-5, -3, 22, 11, 6, SANDSTONE); }],
    [4.5, (i) => { i.dome(-5, -3, 28, 11.5, TEAL); i.line([[-5, -3, 45], [-5, -3, 50]], '#d99a1c', 1.4); i.disc([-5, -3, 51], 1.6, 1.6, '#f5c451'); }],
    [3.5, (i) => { i.dome(13.5, -12, 16, 5, TEAL); i.dome(13.5, 0, 16, 5, TEAL); }],
    [6, (i) => { i.tube(-20, 17, 3, 3.6, 42, shade(SANDSTONE, 0.25), 2.8); i.tube(-20, 17, 33, 4.8, 2.4, '#d99a1c'); i.dome(-20, 17, 45, 3.4, TEAL); }],
  ],
  // Sternwarte
  [
    [0, (i) => { i.disc([0, 0, 0], 32, 15, '#000000', 0.1); i.tube(0, 0, 0, 27, 4, '#cfc6b4'); }],
    [1, (i) => { i.box(-15, -15, 4, 30, 30, 13, PLASTER); for (const x of [-11, -3]) i.onLeft(x, 15, 8, 4, 6, '#f3d88a'); for (const y of [-10, 0]) i.onRight(15, y, 8, 4, 6, '#d9bd6c'); }],
    [3, (i) => { for (let k = 0; k < 4; k++) i.box(5, 15 + k * 2, 0, 8, 2, 11 - k * 2.6, '#bdb39f'); i.onLeft(7, 15.05, 11, 4, 5, '#6b4630'); }],
    [2, (i) => { i.tube(0, 0, 17, 13, 19, shade(PLASTER, 0.05)); for (const [x, y] of [[-7, 9], [2, 12], [10, 5]] as const) i.disc([x, y, 27], 1.6, 3.2, '#f3d88a'); }],
    [2.5, (i) => { i.tube(0, 0, 36, 15, 2.4, '#bdb39f'); }],
    [4, (i) => { i.dome(0, 0, 38, 13, SLATE, 0.95); }],
    [5, (i) => { i.poly([[-3, 6, 42], [3, 0, 42], [2, -1, 54], [-1, 2, 54]], '#1f2a3d'); i.line([[0, 3, 46], [9, -6, 58]], '#d99a1c', 4.2); i.line([[8, -5, 57], [11, -8, 60.4]], '#8a5a08', 5.2); }],
    [6, (i) => { i.line([[0, 0, 55], [0, 0, 64]], '#6b5a45', 1.2); i.poly([[-3, 3, 63], [4, -4, 62], [0, 0, 60]], '#e0556b'); }],
  ],
  // Eisenbrücke
  [
    [1, (i) => { i.box(-32, -9, 0, 11, 18, 15, '#cfc6b4'); i.box(-33, -10, 15, 12, 20, 2, '#ddd5c4'); }],
    [1.1, (i) => { i.box(21, -9, 0, 11, 18, 15, '#cfc6b4'); i.box(21, -10, 15, 12, 20, 2, '#ddd5c4'); }],
    [0.5, arc(-7, shade(IRON, -0.15))],
    [4, arc(7, IRON)],
    [2, (i) => { for (const x of [-15, -7.5, 0, 7.5, 15]) i.line([[x, -7, 4 + 18 * Math.sin((Math.PI * (x + 22)) / 44)], [x, 7, 4 + 18 * Math.sin((Math.PI * (x + 22)) / 44)]], shade(IRON, -0.25), 1.6); }],
    [5, (i) => { i.poly([[-33, -8, 28], [33, -8, 28], [33, 8, 28], [-33, 8, 28]], '#b9b2a6'); i.poly([[-33, 8, 25.6], [33, 8, 25.6], [33, 8, 28], [-33, 8, 28]], IRON); i.line([[-30, 0, 28.2], [30, 0, 28.2]], '#8b8478', 1); for (const x of [-27, 27]) i.box(x - 3, 2, 17, 6, 6, 8.5, '#cfc6b4'); }],
    [6, (i) => { for (const y of [-8, 8]) { i.line([[-33, y, 33], [33, y, 33]], IRON, 1.4); for (let x = -33; x <= 33; x += 5.5) i.line([[x, y, 28], [x, y, 33]], IRON, 0.9); } }],
    [7, (i) => { for (const x of [-24, 0, 24]) { mast(i, x, -8, 33); mast(i, x, 8, 33); } }],
  ],
  // Rechenzentrum
  [
    [0, (i) => { i.box(-23, -20, 0, 46, 40, 3, '#b8c2c9'); i.line([[-19, 16, 3.1], [19, 16, 3.1]], '#f2c14e', 1); }],
    [2, (i) => i.box(-18, -15, 3, 34, 27, 14, '#5f7f95')],
    [3, (i) => { for (let k = 0; k < 6; k++) i.onLeft(-16.5 + k * 5.4, 12.05, 5, 4.4, 10, k % 2 ? '#bfe6f7' : '#9bd2ec'); for (let k = 0; k < 4; k++) i.onRight(16.05, -12.5 + k * 6, 5, 4.6, 10, '#7fb9d6'); }],
    [4, (i) => { i.box(-15, -13, 17, 24, 21, 12, '#dfe8ee'); for (let k = 0; k < 4; k++) i.onLeft(-13 + k * 5.4, 8.05, 20, 4, 5.5, '#7fc6e8'); for (let k = 0; k < 3; k++) i.onRight(9.05, -11 + k * 6, 20, 4, 5.5, '#5fa9cc'); }],
    [3.5, (i) => { for (const y of [-9, 1]) { i.tube(13, y, 17, 3, 9, STEEL); i.disc([13, y, 26], 1.8, 0.9, '#5d6b75'); i.disc([14, y - 1, 30], 3, 2.4, '#ffffff', 0.55); } }],
    [5, (i) => { i.poly([[-13, -11, 30], [7, -11, 30], [7, 6, 30], [-13, 6, 30]], '#2c4f74'); for (const x of [-8, -3, 2]) i.line([[x, -11, 30.1], [x, 6, 30.1]], '#7fb2d6', 0.7); i.line([[-13, -2.5, 30.1], [7, -2.5, 30.1]], '#7fb2d6', 0.7); }],
    [6, (i) => { i.line([[-9, -9, 30], [-9, -9, 56]], STEEL, 2); for (const z of [38, 45, 52]) i.line([[-12, -6, z], [-6, -12, z]], STEEL, 1.2); i.disc([-9, -9, 57], 1.8, 1.8, '#e0556b'); }],
    [7, (i) => { i.line([[-18, 12.2, 17.2], [16.2, 12.2, 17.2], [16.2, -15, 17.2]], '#4ff0c8', 1.8); i.line([[-15, 8.2, 29.2], [9.2, 8.2, 29.2], [9.2, -13, 29.2]], '#4ff0c8', 1.8); }],
  ],
];

const cache = new Map<string, readonly Shape[]>();
/** Wahrzeichen mit den ersten `built` Teilen, Mittelpunkt im Ursprung. */
export function monumentShapes(age: number, built: number): readonly Shape[] {
  const key = `${age}/${built}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const i = new Iso();
  if (built < 1) {
    // Abgesteckter Bauplatz
    i.poly([[-22, -18, 0], [22, -18, 0], [22, 18, 0], [-22, 18, 0]], '#caa36a', 0.75);
    for (const [x, y] of [[-22, -18], [22, -18], [-22, 18], [22, 18]] as const) i.line([[x, y, 0], [x, y, 8]], '#8a6a44', 1.8);
    i.line([[-22, 18, 6], [22, 18, 6], [22, -18, 6], [-22, -18, 6], [-22, 18, 6]], '#f3e3bf', 1);
    i.box(-6, -4, 0, 12, 7, 4, '#b9824a');
  } else {
    for (const [, draw] of MONUMENTS[age]!.slice(0, built).sort((a, b) => a[0] - b[0])) draw(i);
  }
  cache.set(key, i.shapes);
  return i.shapes;
}
