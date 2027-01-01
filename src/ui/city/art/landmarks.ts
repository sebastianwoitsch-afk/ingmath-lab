/** Leitgebäude der zehn Viertel (je Zeitalter eines) und die sechs Rathäuser. */
import { Iso, shade, type Shape } from './iso';

type Draw = (i: Iso) => void;

const WATER = '#5aa9d6';
const STONE = '#cfc6b4';
const WOOD = '#a8743f';
const BRICK = '#b9624a';
const SAND = '#d8ae74';
const GLASS = '#a9cfe2';

const pond = (i: Iso, r = 27): void => void i.disc([4, 4, 0], r, r * 0.5, WATER);
const columns = (i: Iso, x: number, y: number, w: number, z: number, h: number, n: number, c = '#f4ecdb'): void => {
  for (let k = 0; k < n; k++) i.tube(x + (w / (n - 1)) * k, y, z, 1.5, h, c);
};
const boat = (i: Iso, x: number, y: number, sail?: string): void => {
  i.poly([[x - 9, y, 3], [x + 9, y, 3], [x + 6, y + 3, 0], [x - 6, y + 3, 0]], '#8a5a34');
  i.poly([[x - 9, y, 3], [x, y - 3, 3], [x + 9, y, 3], [x, y + 3, 3]], '#b27a48');
  if (sail) {
    i.line([[x, y, 3], [x, y, 26]], '#6b4a2c', 1.2);
    i.poly([[x, y, 25], [x + 9, y, 9], [x, y, 8]], sail);
    i.poly([[x, y, 22], [x - 6, y, 9], [x, y, 8]], shade(sail, -0.12));
  }
};
/** Bogenbrücke entlang x über den Fluss (y-Richtung quer). */
const arch = (i: Iso, c: string, arches: number, top = 13): void => {
  i.poly([[-22, -5, top], [22, -5, top], [22, 5, top], [-22, 5, top]], shade(c, 0.2));
  const pts: [number, number, number][] = [[-22, 5, 0], [-22, 5, top], [22, 5, top], [22, 5, 0]];
  const step = 44 / arches;
  for (let a = arches - 1; a >= 0; a--) {
    const x0 = -22 + a * step + 2;
    const w = step - 4;
    for (let k = 0; k <= 8; k++) {
      const t = Math.PI * (k / 8);
      pts.push([x0 + w / 2 + (w / 2) * Math.cos(t), 5, Math.sin(t) * Math.min(top - 3, w / 2 + 1)]);
    }
  }
  i.poly(pts, c);
  i.line([[-22, 5, top + 2], [22, 5, top + 2]], shade(c, 0.35), 1.4);
};
/** Brücken stehen quer über dem Fluss: Fluss läuft in y, Brücke in x. */
const bridge = (draw: Draw): Draw => (i) => {
  i.poly([[-11, -28, 0], [11, -28, 0], [11, 28, 0], [-11, 28, 0]], WATER);
  i.line([[-5, -20, 0], [-5, -6, 0]], '#bfe3f5', 1, 0.7);
  i.line([[5, 14, 0], [5, 26, 0]], '#bfe3f5', 1, 0.7);
  draw(i);
};
const smoke = (i: Iso, x: number, y: number, z: number): void => {
  i.disc([x, y, z + 4], 3, 2.6, '#e8edf0', 0.75);
  i.disc([x + 3, y - 2, z + 9], 4, 3.2, '#e8edf0', 0.55);
  i.disc([x + 7, y - 4, z + 15], 5, 3.8, '#e8edf0', 0.35);
};
const wheel = (i: Iso, x: number, y: number, z: number, r: number, c = WOOD): void => {
  i.ring([x, y, z], r, c, 2.4);
  for (let k = 0; k < 4; k++) {
    const t = (Math.PI / 4) * k;
    // Rad liegt in der Bildebene: Speichen über z und (x − y) aufspannen
    const dx = (Math.cos(t) * r) / 2;
    const dz = Math.sin(t) * r;
    i.line([[x + dx, y - dx, z + dz], [x - dx, y + dx, z - dz]], c, 1.4);
  }
};
const stall = (i: Iso, x: number, y: number, c: string): void => {
  i.box(x, y, 0, 9, 8, 5, WOOD);
  i.poly([[x - 1, y - 1, 12], [x + 10, y - 1, 12], [x + 10, y + 10, 9], [x - 1, y + 10, 9]], c);
  i.poly([[x + 2, y - 1, 12.1], [x + 4.6, y - 1, 12.1], [x + 4.6, y + 10, 9.1], [x + 2, y + 10, 9.1]], '#fff6e4');
  i.poly([[x + 7, y - 1, 12.1], [x + 9.4, y - 1, 12.1], [x + 9.4, y + 10, 9.1], [x + 7, y + 10, 9.1]], '#fff6e4');
};
const windows = (i: Iso, x: number, y: number, w: number, d: number, h: number, rows: number, cw: number, cd: number, c: string): void => {
  for (let r = 0; r < rows; r++) {
    const z = 4 + (r * (h - 5)) / rows;
    for (let k = 0; k < cw; k++) i.onLeft(x + (w / cw) * (k + 0.5) - 1.3, y + d, z, 2.6, 4, c);
    for (let k = 0; k < cd; k++) i.onRight(x + w, y + (d / cd) * (k + 0.5) - 1.3, z, 2.6, 4, shade(c, -0.12));
  }
};

const MARKET: readonly Draw[] = [
  (i) => {
    for (const [x, y] of [[-12, -10], [8, -12], [-8, 8], [11, 6]] as const) {
      i.tube(x, y, 0, 8, 15, SAND);
      i.dome(x, y, 15, 8.4, '#c49356', 0.7);
      i.onLeft(x + 2.4, y + 4.5, 0, 3, 6, '#7d5430');
    }
  },
  (i) => {
    i.box(-20, -18, 0, 40, 34, 2, '#ded5c1');
    i.box(-18, -16, 2, 36, 7, 12, '#efe5cf');
    columns(i, -17, -6, 34, 2, 12, 6);
    i.box(-19, -17, 14, 38, 13, 2, '#efe5cf');
    i.gable(-19, -17, 16, 38, 13, 5, '#cc6a42', '#efe5cf');
    stall(i, 4, 4, '#d0583f');
    stall(i, -14, 5, '#3f86b5');
  },
  (i) => {
    i.box(-18, -18, 0, 34, 12, 14, '#ebd3a2');
    for (const x of [-12, -1, 10]) i.dome(x, -12, 14, 5.4, '#2f9c95');
    stall(i, -18, -1, '#d0583f');
    stall(i, -5, 0, '#e0a030');
    stall(i, 8, 0, '#7a5bb0');
    stall(i, -8, 13, '#3f86b5');
  },
  (i) => {
    i.box(-14, -14, 0, 28, 24, 24, '#ecdcb9');
    windows(i, -14, -14, 28, 24, 24, 2, 4, 3, '#f3d88a');
    i.gable(-14, -14, 24, 28, 24, 14, '#4f6485', '#ecdcb9');
    i.poly([[-12, 10, 9], [12, 10, 9], [12, 16, 6], [-12, 16, 6]], '#8f3b3b');
    i.disc([-7, 18, 2], 3, 1.6, WOOD);
    i.disc([6, 19, 2], 3, 1.6, WOOD);
  },
  (i) => {
    i.box(-20, -16, 0, 40, 30, 3, STONE);
    i.box(-16, -14, 3, 32, 22, 20, '#d9cdb6');
    windows(i, -16, -14, 32, 22, 22, 1, 1, 3, '#54708a');
    columns(i, -14, 11, 28, 3, 18, 6);
    i.box(-18, -14, 21, 36, 27, 3, '#d9cdb6');
    i.gable(-18, -14, 24, 36, 27, 8, '#5d6b62', '#d9cdb6');
  },
  (i) => {
    i.box(-16, -14, 0, 15, 15, 46, GLASS);
    windows(i, -16, -14, 15, 15, 46, 6, 2, 2, '#e9f7ff');
    i.box(3, -10, 0, 14, 14, 34, '#8fbcd4');
    windows(i, 3, -10, 14, 14, 34, 4, 2, 2, '#e9f7ff');
    i.box(-10, 5, 0, 24, 11, 10, '#dfe8ee');
    i.poly([[-6, 16, 5], [0, 16, 8], [5, 16, 4], [11, 16, 9], [11, 16, 7.6], [5, 16, 2.6], [0, 16, 6.6], [-6, 16, 3.6]], '#34a978');
  },
];

const BRIDGES: readonly Draw[] = [
  bridge((i) => {
    for (const x of [-14, -4, 6, 15]) i.line([[x, 4, 0], [x, 4, 8]], '#7d5430', 1.8);
    i.poly([[-24, -4, 7], [24, -4, 7], [24, 4, 7], [-24, 4, 7]], '#d5b56a');
    for (let x = -20; x <= 20; x += 5) i.line([[x, -4, 7.2], [x, 4, 7.2]], '#a8853f', 0.8);
    for (const [x, y] of [[-17, 14], [-14, 18], [15, -16], [18, -12]] as const) i.line([[x, y, 0], [x, y, 12]], '#8aa04f', 1.6);
  }),
  bridge((i) => arch(i, STONE, 2, 11)),
  bridge((i) => {
    for (const x of [-9, 0, 9]) i.poly([[x - 3, -9, 3], [x + 3, -9, 3], [x + 3, 9, 3], [x, 13, 2], [x - 3, 9, 3]], '#8a5a34');
    i.poly([[-24, -4, 5], [24, -4, 5], [24, 4, 5], [-24, 4, 5]], '#c99257');
    i.poly([[-24, 4, 3.4], [24, 4, 3.4], [24, 4, 5], [-24, 4, 5]], '#8a5a34');
    i.tube(-20, 9, 0, 4, 16, '#ebd3a2');
    i.dome(-20, 9, 16, 4.4, '#2f9c95');
  }),
  bridge((i) => {
    arch(i, '#d9cdb6', 3, 16);
    for (const x of [-20, 20]) {
      i.box(x - 2, 2, 16, 4, 4, 7, '#cbbd9f');
      i.hip(x - 2, 2, 23, 4, 4, 5, '#4f6485', 0.6);
    }
  }),
  bridge((i) => {
    i.poly([[-24, -5, 9], [24, -5, 9], [24, 5, 9], [-24, 5, 9]], '#8b8f94');
    const truss = (y: number, c: string) => {
      i.line([[-22, y, 9], [-16, y, 24], [16, y, 24], [22, y, 9]], c, 2);
      for (let x = -16; x < 16; x += 8) i.line([[x, y, 24], [x + 4, y, 9], [x + 8, y, 24]], c, 1.3);
      i.line([[-22, y, 9], [22, y, 9]], c, 2);
    };
    truss(-5, '#7a4034');
    truss(5, '#a5503f');
    i.box(-3, -5, 0, 6, 10, 8, STONE);
  }),
  bridge((i) => {
    i.poly([[-27, -5, 9], [27, -5, 9], [27, 5, 9], [-27, 5, 9]], '#dfe5ea');
    i.poly([[-27, 5, 7], [27, 5, 7], [27, 5, 9], [-27, 5, 9]], '#9fb0bd');
    i.box(-1.5, -7, 0, 3, 3, 48, '#eef3f6');
    i.box(-1.5, 5, 0, 3, 3, 48, '#eef3f6');
    for (const x of [-25, -18, -11, 11, 18, 25]) {
      i.line([[0, 6, 47], [x, 5, 9]], '#6f8697', 0.8);
      i.line([[0, -6, 47], [x, -5, 9]], '#9db0bd', 0.6);
    }
    i.line([[-24, 0, 9.2], [24, 0, 9.2]], '#f2c14e', 0.9);
  }),
];

const donkey = (i: Iso, x: number, y: number): void => {
  i.box(x, y, 4, 8, 4, 5, '#8b8076');
  i.line([[x + 1, y + 4, 0], [x + 1, y + 4, 4]], '#6e645b', 1.4);
  i.line([[x + 7, y + 4, 0], [x + 7, y + 4, 4]], '#6e645b', 1.4);
  i.box(x + 7, y + 0.5, 8, 4, 3, 4, '#8b8076');
  i.line([[x + 8, y + 1, 12], [x + 8, y + 1, 15]], '#6e645b', 1.4);
  i.box(x + 1.5, y - 1, 9, 5, 6, 4, '#c9713f');
};

const TRAFFIC: readonly Draw[] = [
  (i) => {
    i.poly([[-30, -4, 0], [30, -4, 0], [30, 7, 0], [-30, 7, 0]], '#d9c08c');
    donkey(i, -22, -1);
    donkey(i, -6, -1);
    donkey(i, 10, -1);
    i.tree(-14, -16, 1.2);
    i.tree(14, 16, 1.1);
  },
  (i) => {
    pond(i);
    i.box(-24, -18, 0, 26, 9, 9, '#efe5cf');
    i.gable(-24, -18, 9, 26, 9, 4, '#cc6a42', '#efe5cf');
    i.poly([[-6, -8, 3], [0, -8, 3], [0, 14, 3], [-6, 14, 3]], '#b27a48');
    boat(i, 12, 0);
    for (const x of [6, 11, 16]) i.line([[x, 2, 4], [x - 1, 9, 0]], '#7d5430', 1);
    boat(i, 6, 16);
  },
  (i) => {
    i.box(-19, -19, 0, 38, 7, 13, '#ebd3a2');
    i.box(-19, -12, 0, 7, 31, 13, '#ebd3a2');
    i.poly([[-12, -12, 0], [19, -12, 0], [19, 19, 0], [-12, 19, 0]], '#dcc08a');
    i.disc([3, 3, 0], 5, 2.5, WATER);
    i.tree(-5, -4, 0.9);
    i.dome(-15.5, -15.5, 13, 5, '#2f9c95');
    for (const y of [-6, 2, 10]) i.onRight(-12, y, 0, 5, 9, '#8a4f2e');
    donkey(i, 4, 10);
  },
  (i) => {
    pond(i, 29);
    i.box(-24, -20, 0, 15, 14, 14, '#ecdcb9');
    i.gable(-24, -20, 14, 15, 14, 9, '#4f6485', '#ecdcb9');
    i.poly([[-8, -8, 3], [-2, -8, 3], [-2, 16, 3], [-8, 16, 3]], '#b27a48');
    boat(i, 12, -4, '#fdf6e6');
    boat(i, 6, 14, '#e9d6b4');
  },
  (i) => {
    i.poly([[-28, 6, 0], [28, 6, 0], [28, 16, 0], [-28, 16, 0]], '#8f887d');
    i.line([[-28, 9, 0.2], [28, 9, 0.2]], '#4c4a48', 1.2);
    i.line([[-28, 13, 0.2], [28, 13, 0.2]], '#4c4a48', 1.2);
    i.box(-20, -16, 0, 40, 18, 15, BRICK);
    windows(i, -20, -16, 40, 18, 15, 1, 5, 2, '#f0d79a');
    i.gable(-20, -16, 15, 40, 18, 8, '#5d5a5c', BRICK);
    i.box(-4, -2, 0, 8, 8, 28, '#c87459');
    i.disc([0, 6, 23], 2.8, 2.8, '#fff6e4');
    i.hip(-4, -2, 28, 8, 8, 8, '#5d5a5c');
    i.box(6, 8, 1.5, 16, 6, 7, '#3f5f4f');
    i.tube(19, 11, 8, 1.6, 6, '#2d3b36');
    smoke(i, 19, 11, 14);
  },
  (i) => {
    i.box(-20, -18, 0, 38, 20, 13, '#dfe8ee');
    for (const x of [-16, -7, 2, 11]) i.onLeft(x, 2, 0, 6, 8, '#6c8799');
    i.line([[-20, 2, 11], [18, 2, 11]], '#f2902e', 2);
    i.box(-14, 6, 0, 14, 7, 7, '#f2902e');
    i.box(0, 6, 0, 5, 7, 5, '#33475a');
    i.box(9, 8, 0, 12, 6, 6, '#3f86b5');
    i.line([[-8, -8, 30], [2, -8, 30]], '#5c6f7d', 1.4);
    i.disc([-8, -8, 31], 4, 1.4, '#5c6f7d', 0.6);
    i.disc([2, -8, 31], 4, 1.4, '#5c6f7d', 0.6);
    i.box(-5, -10, 25, 4, 4, 4, '#c99257');
  },
];

const jar = (i: Iso, x: number, y: number, c = '#c9713f'): void => {
  i.disc([x, y, 3.6], 3, 3.8, c);
  i.disc([x, y, 7.2], 1.7, 0.9, shade(c, -0.35));
};

const WORKSHOP: readonly Draw[] = [
  (i) => {
    i.box(-18, -16, 0, 20, 18, 12, SAND);
    i.box(-19, -17, 12, 22, 20, 2, '#c49356');
    i.onLeft(-10, 2, 0, 6, 9, '#7d5430');
    i.tube(11, -8, 0, 7, 9, '#b5703c');
    i.dome(11, -8, 9, 7, '#9c5a2c', 0.8);
    smoke(i, 11, -8, 18);
    jar(i, 6, 9);
    jar(i, 13, 7, '#b85f33');
    jar(i, 0, 14);
    jar(i, -9, 12, '#d98a52');
  },
  (i) => {
    i.box(-18, -18, 0, 26, 20, 3, '#ded5c1');
    columns(i, -16, 0, 22, 3, 12, 4);
    i.box(-18, -18, 15, 26, 20, 2, '#efe5cf');
    i.gable(-18, -18, 17, 26, 20, 6, '#cc6a42', '#efe5cf');
    i.box(10, 6, 0, 11, 9, 9, '#f2ece0');
    i.box(-6, 9, 0, 8, 8, 6, '#e4dccb');
    i.tube(16, -10, 0, 3.4, 15, '#f4ecdb');
  },
  (i) => {
    i.poly([[-28, 8, 0], [28, 8, 0], [28, 18, 0], [-28, 18, 0]], WATER);
    i.box(-16, -16, 0, 26, 22, 14, '#ebd3a2');
    windows(i, -16, -16, 26, 22, 14, 1, 2, 3, '#3d6f80');
    i.dome(-3, -5, 14, 10, '#2f9c95', 0.8);
    wheel(i, 4, 12, 8, 9);
    for (const [k, y] of [[0, -12], [1, -6]] as const) i.poly([[13, y, 5 + k], [22, y, 5 + k], [22, y + 5, 5 + k], [13, y + 5, 5 + k]], '#fbf5e4');
  },
  (i) => {
    i.box(-15, -13, 0, 28, 22, 18, '#ecdcb9');
    windows(i, -15, -13, 28, 22, 18, 1, 3, 3, '#f3d88a');
    i.gable(-15, -13, 18, 28, 22, 13, '#4f6485', '#ecdcb9');
    i.disc([0, 11, 22], 7.4, 7.4, '#8a6a2c');
    i.disc([0, 11, 22], 6.2, 6.2, '#fff8e8');
    i.line([[0, 11, 22], [0, 11, 27]], '#33302a', 1.4);
    i.line([[0, 11, 22], [2.2, 8.8, 22]], '#33302a', 1.4);
  },
  (i) => {
    i.box(-20, -14, 0, 36, 24, 13, BRICK);
    windows(i, -20, -14, 36, 24, 13, 1, 5, 3, '#f0d79a');
    for (let k = 0; k < 4; k++) {
      const a = -20 + k * 9;
      i.poly([[a, -14, 13], [a, 10, 13], [a, 10, 20], [a, -14, 20]], '#d7e4ea');
      i.poly([[a, -14, 20], [a + 9, -14, 13], [a + 9, 10, 13], [a, 10, 20]], '#5d5a5c');
      i.poly([[a, 10, 13], [a + 9, 10, 13], [a, 10, 20]], shade(BRICK, 0.06));
    }
    i.tube(19, -14, 0, 3.4, 40, '#a35540', 2.4);
    smoke(i, 19, -14, 40);
  },
  (i) => {
    i.box(-19, -15, 0, 36, 26, 14, '#dfe8ee');
    i.onLeft(-14, 11, 2, 16, 9, '#5f7f95');
    i.onLeft(-9, 11, 3, 6, 5, '#f2902e');
    i.line([[-13, 11, 10], [1, 11, 10]], '#cfe6f2', 1);
    i.onRight(17, -8, 3, 14, 7, '#7aa9c4');
    i.box(-19, -15, 14, 36, 26, 1.5, '#f2f6f8');
    for (const x of [-15, -4, 7]) i.poly([[x, -11, 16], [x + 8, -11, 16], [x + 8, 6, 16], [x, 6, 16]], '#2c4f74');
  },
];

const ENERGY: readonly Draw[] = [
  (i) => {
    i.tube(0, 4, 0, 11, 8, '#cbb48c');
    i.disc([0, 4, 8], 8.6, 4.3, WATER);
    i.line([[-10, -8, 0], [-10, -8, 24]], '#7d5430', 2.4);
    i.line([[-20, -8, 17], [6, 4, 27]], '#8a5a34', 2);
    i.line([[6, 4, 27], [6, 4, 12]], '#c9b48a', 1);
    i.box(4, 2, 8, 4, 4, 5, '#a8743f');
    i.box(-24, -10, 13, 6, 5, 6, '#a9a39a');
    i.tree(16, -12, 1.2);
  },
  (i) => {
    i.poly([[-28, 7, 0], [28, 7, 0], [28, 18, 0], [-28, 18, 0]], WATER);
    i.box(-16, -14, 0, 24, 19, 15, '#efe5cf');
    windows(i, -16, -14, 24, 19, 15, 1, 2, 2, '#54708a');
    i.gable(-16, -14, 15, 24, 19, 7, '#cc6a42', '#efe5cf');
    wheel(i, 2, 11, 9, 11);
  },
  (i) => {
    i.tube(0, 0, 0, 11, 28, '#ebd3a2', 8);
    i.dome(0, 0, 28, 8.4, '#2f9c95', 0.8);
    i.onLeft(0, 8, 0, 4, 8, '#8a4f2e');
    const [x, y, z] = [3, 7, 29];
    for (let k = 0; k < 4; k++) {
      const t = Math.PI / 5 + (Math.PI / 2) * k;
      const dx = (Math.cos(t) * 21) / 2;
      const dz = Math.sin(t) * 21;
      const px = (-Math.sin(t) * 5) / 2;
      const pz = Math.cos(t) * 5;
      i.poly([[x + dx * 0.2, y - dx * 0.2, z + dz * 0.2], [x + dx, y - dx, z + dz], [x + dx + px, y - dx - px, z + dz + pz], [x + dx * 0.2 + px, y - dx * 0.2 - px, z + dz * 0.2 + pz]], '#fbf1dc');
      i.line([[x, y, z], [x + dx, y - dx, z + dz]], '#7d5430', 1.6);
    }
    i.disc([x, y, z], 2, 2, '#7d5430');
  },
  (i) => {
    i.box(-18, -14, 0, 14, 22, 20, '#ecdcb9');
    windows(i, -18, -14, 14, 22, 20, 1, 1, 2, '#f3d88a');
    i.gable(-18, -14, 20, 14, 22, 9, '#4f6485', '#ecdcb9');
    i.box(0, -6, 0, 18, 12, 9, '#4b5560');
    i.box(0, -6, 9, 18, 12, 2, '#c99a3f');
    wheel(i, 14, 11, 12, 10, '#6c3f32');
    i.line([[-4, 2, 26], [12, 6, 24], [14, 11, 12]], '#c99a3f', 2.2);
    i.tube(4, -12, 0, 2.6, 34, '#6d6a68', 2);
    smoke(i, 4, -12, 34);
  },
  (i) => {
    i.box(-20, -12, 0, 24, 24, 17, BRICK);
    windows(i, -20, -12, 24, 24, 17, 1, 3, 3, '#f0d79a');
    i.box(-21, -13, 17, 26, 26, 2, '#5d5a5c');
    i.tube(-14, -14, 0, 3, 44, '#a35540', 2.2);
    i.tube(-5, -16, 0, 3, 44, '#a35540', 2.2);
    smoke(i, -14, -14, 44);
    i.tube(15, 0, 0, 11, 14, '#d8dde0', 7);
    i.tube(15, 0, 14, 7, 12, '#e4e8ea', 8.4);
    i.disc([15, 0, 26], 6.6, 3.2, '#9aa5ab');
  },
  (i) => {
    for (const [x, y] of [[-20, -18], [2, -18], [-20, 0], [2, 0]] as const) {
      i.line([[x + 9, y + 8, 0], [x + 9, y + 8, 7]], '#6f7f8b', 2);
      i.poly([[x, y, 12], [x + 18, y, 12], [x + 18, y + 13, 4], [x, y + 13, 4]], '#2c4f74');
      i.line([[x + 6, y, 12], [x + 6, y + 13, 4]], '#7fb2d6', 0.7);
      i.line([[x + 12, y, 12], [x + 12, y + 13, 4]], '#7fb2d6', 0.7);
      i.line([[x, y + 6.5, 8], [x + 18, y + 6.5, 8]], '#7fb2d6', 0.7);
    }
    i.box(-6, 17, 0, 10, 7, 7, '#dfe8ee');
  },
];

const POST: readonly Draw[] = [
  (i) => {
    i.box(-11, -11, 0, 22, 22, 9, SAND);
    i.box(-7, -7, 9, 14, 14, 9, '#cfa268');
    i.box(-4, -4, 18, 8, 8, 5, '#c49356');
    i.poly([[-4, 4, 22], [1, -1, 40], [4, -2, 22]], '#f28a2e');
    i.poly([[-2, 3, 22], [1, 0, 33], [3, -1, 22]], '#ffd45e');
    smoke(i, 1, -2, 36);
  },
  (i) => {
    i.box(-16, -10, 0, 32, 18, 3, '#ded5c1');
    for (const x of [-10, 8]) {
      i.box(x - 5, -7, 3, 10, 10, 22, '#efe5cf');
      i.box(x - 6, -8, 25, 12, 12, 2, '#ded5c1');
      for (const k of [-3, 0, 3]) {
        i.line([[x + k, 2, 27], [x + k, 2, 32]], '#7d5430', 1.4);
        i.disc([x + k, 2, 34], 1.6, 2.6, '#f28a2e');
      }
    }
  },
  (i) => {
    i.tube(0, 0, 0, 10, 28, '#ebd3a2', 8.6);
    for (const z of [10, 16, 22]) for (const x of [0, 4]) i.onLeft(x, 8 - x * 0.4, z, 2.2, 2.6, '#8a4f2e');
    i.dome(0, 0, 28, 9.4, '#2f9c95', 0.8);
    for (const [x, y, z] of [[-16, 6, 34], [14, -10, 38], [18, 4, 26]] as const) i.line([[x - 3, y + 3, z + 3], [x, y, z], [x + 3, y - 3, z + 3]], '#ffffff', 2);
  },
  (i) => {
    i.box(-9, -9, 0, 18, 18, 24, '#ecdcb9');
    windows(i, -9, -9, 18, 18, 24, 2, 2, 2, '#f3d88a');
    i.hip(-9, -9, 24, 18, 18, 9, '#4f6485');
    i.line([[0, 0, 31], [0, 0, 54]], '#5a4632', 2.4);
    i.line([[-9, 9, 50], [9, -9, 50]], '#33302a', 2.4);
    i.line([[-9, 9, 50], [-9, 9, 40]], '#33302a', 2.6);
    i.line([[9, -9, 50], [12, -12, 58]], '#33302a', 2.6);
  },
  (i) => {
    i.box(-15, -13, 0, 30, 24, 22, BRICK);
    windows(i, -15, -13, 30, 24, 22, 2, 4, 3, '#f0d79a');
    i.box(-16, -14, 22, 32, 26, 2, '#5d5a5c');
    for (const x of [-10, 8]) {
      i.line([[x, -2, 24], [x, -2, 42]], '#6b4a2c', 1.8);
      i.line([[x - 4, 2, 39], [x + 4, -6, 39]], '#6b4a2c', 1.6);
    }
    for (const k of [-4, 0, 4]) i.line([[-10 + k, -2 - k, 39.6], [8 + k, -2 - k, 39.6]], '#2e2a28', 0.6);
    i.onLeft(-4, 11, 0, 7, 9, '#4a342c');
  },
  (i) => {
    i.box(-14, -12, 0, 26, 22, 20, '#33475a');
    for (const z of [4, 9, 14]) {
      i.line([[-12, 10, z], [10, 10, z]], '#5fd0f5', 1.2);
      i.line([[12, 8, z], [12, -10, z]], '#3f9fc4', 1.2);
    }
    i.box(-15, -13, 20, 28, 24, 1.6, '#dfe8ee');
    i.line([[4, -4, 21], [4, -4, 46]], '#c3d0d8', 2);
    i.disc([4, -4, 46], 2.4, 2.4, '#f2566b');
    i.poly([[-10, 2, 22], [-4, -4, 32], [-1, -1, 25]], '#eef3f6');
    for (const [x, y, c] of [[14, 16, '#5fd0f5'], [6, 20, '#f2c14e'], [-6, 22, '#b48cf2']] as const) i.line([[0, 10, 1], [x * 0.6, y * 0.8, 0], [x, y, 0]], c, 1.6);
  },
];

/** Altstadt: Häuser, in denen man rechnen lernt. */
const OLD_TOWN: readonly Draw[] = [
  (i) => {
    i.box(-16, -13, 0, 30, 24, 13, SAND);
    i.box(-17, -14, 13, 32, 26, 2, '#c49356');
    i.onLeft(-5, 11, 0, 8, 9, '#7d5430');
    i.box(-12, -10, 15, 14, 12, 8, '#e0bb82');
    for (const [x, y] of [[-12, 19], [-6, 21], [0, 20], [7, 21], [13, 18]] as const) i.disc([x, y, 0], 2.4, 1.6, '#8c7a5e');
  },
  (i) => {
    i.box(-23, -15, 0, 46, 32, 3, '#d6ccb8');
    i.box(-13, -9, 3, 26, 16, 15, '#e9dfca');
    columns(i, -18, 13, 36, 3, 17, 6);
    i.box(-21, -13, 20, 42, 29, 2.4, '#efe5cf');
    i.gable(-21, -13, 22.4, 42, 29, 8, '#c9683f', '#efe5cf');
    i.disc([0, 16, 26], 2.6, 2.6, '#f2c14e');
  },
  (i) => {
    i.box(-17, -14, 0, 34, 27, 17, '#ebd3a2');
    for (const x of [-13, -3, 7]) i.onLeft(x, 13, 3, 6, 9, '#2f7f8a');
    i.onRight(17, -6, 0, 8, 11, '#8a4f2e');
    i.box(-18, -15, 17, 36, 29, 2, '#f4e3bd');
    i.dome(-4, -1, 19, 10, '#d08a34', 0.85);
    i.tube(13, -10, 17, 2.4, 14, '#f0dcb0');
    i.dome(13, -10, 31, 3, '#2f9c95');
  },
  (i) => {
    i.box(-20, -13, 0, 40, 25, 18, '#f0e2c2');
    windows(i, -20, -13, 40, 25, 18, 2, 5, 3, '#9fc0d6');
    i.gable(-20, -13, 18, 40, 25, 13, '#8a4b3c', '#f0e2c2');
    i.onLeft(-4, 12, 0, 8, 11, '#6b4630');
    i.box(-3, -3, 28, 6, 6, 9, '#e3d2ab');
    i.disc([0, 3, 32], 1.8, 2.4, '#d9a441');
    i.hip(-3, -3, 37, 6, 6, 7, '#5f3a30');
  },
  (i) => {
    i.box(-23, -13, 0, 46, 26, 24, BRICK);
    windows(i, -23, -13, 46, 26, 24, 3, 7, 3, '#f0d79a');
    i.box(-24, -14, 24, 48, 28, 2, '#e0cfb8');
    i.hip(-22, -12, 26, 44, 24, 8, '#5d5a5c', 0);
    i.box(-6, 12, 0, 12, 5, 28, '#c97558');
    i.onLeft(-3.5, 17, 0, 7, 11, '#4a342c');
    i.disc([0, 17, 22], 3, 3, '#fff8e8');
    i.line([[0, 17, 22], [0, 17, 24.2]], '#33302a', 0.9);
  },
  (i) => {
    i.box(-21, -14, 0, 42, 28, 4, '#dfe8ee');
    i.box(-18, -12, 4, 22, 22, 22, GLASS);
    windows(i, -18, -12, 22, 22, 26, 4, 4, 4, '#e9f7ff');
    i.box(4, -8, 4, 15, 18, 12, '#f2a65a');
    i.box(6, -6, 16, 11, 14, 8, '#7fcf8d');
    i.box(-19, -13, 26, 24, 24, 1.6, '#f2f6f8');
    i.poly([[-15, -9, 28], [0, -9, 28], [0, 5, 28], [-15, 5, 28]], '#2c4f74');
    i.onLeft(8, 10, 5, 7, 8, '#4a5a68');
  },
];

const GREEN = '#6fae5a';
/** Stufenhang: jede Stufe schmaler und höher als die davor, von unten nach oben. */
const slope = (i: Iso, n: number, h: number, c: string, top: string): void => {
  for (let k = 0; k < n; k++) i.box(-22 + k * 2, -20, k * h, 44 - k * 4, 40 - k * (34 / n), h, c, top);
};
/** Vorderkante der Stufe k eines Hangs mit n Stufen. */
const edge = (k: number, n: number): number => 20 - k * (34 / n);

/** Terrassenviertel: Alles geht Stufe für Stufe nach oben. */
const TERRACES: readonly Draw[] = [
  (i) => {
    slope(i, 4, 7, '#d4a566', GREEN);
    for (let k = 0; k < 4; k++) {
      for (let x = -18 + k * 2; x <= 16 - k * 2; x += 7) i.disc([x, edge(k, 4) - 1, k * 7 + 5.6], 2.6, 2.4, k % 2 ? '#4f8f4a' : '#7fbf6a');
      i.line([[-10 + k * 6, edge(k, 4), k * 7 + 5], [-10 + k * 6, edge(k, 4), k * 7 + 1]], '#5fa052', 1.4);
    }
    i.at(-6, -14, 28, () => i.tree(0, 0, 0.9).tree(12, 0, 0.75));
  },
  (i) => {
    i.disc([4, 8, 0], 27, 13.5, '#d6ccb8');
    for (let k = 5; k >= 0; k--) {
      const r = 10 + k * 3.2;
      i.tube(2, 6 - k * 0.6, 0, r, 2.5 + k * 3, k % 2 ? '#efe5cf' : '#ddd0b4');
      i.disc([2, 6 - k * 0.6, 2.5 + k * 3], r - 2.4, (r - 2.4) / 2, '#cbbd9e');
    }
    i.disc([2, 6, 2.6], 7.4, 3.7, '#e7c98a');
    i.box(-3, 12, 0, 12, 4, 7, '#e9dfca');
    for (const x of [-2, 2, 6]) i.onLeft(x, 16, 0, 2.4, 5.4, '#8a7a5e');
  },
  (i) => {
    slope(i, 4, 6, '#ebd3a2', '#f4e3bd');
    for (let k = 0; k < 4; k++) {
      const y = edge(k, 4);
      i.poly([[-5, y - 7, k * 6 + 6.1], [5, y - 7, k * 6 + 6.1], [5, y, k * 6 + 6.1], [-5, y, k * 6 + 6.1]], WATER);
      i.onLeft(-3.4, y, k * 6, 6.8, 6, '#a9daf3');
    }
    i.tube(-14, -16, 24, 2.6, 13, '#f0dcb0');
    i.dome(-14, -16, 37, 3.6, '#2f9c95');
    i.tube(13, -16, 24, 2.6, 13, '#f0dcb0');
    i.dome(13, -16, 37, 3.6, '#2f9c95');
  },
  (i) => {
    slope(i, 5, 5, '#b9a88a', '#a3c07a');
    for (let k = 0; k < 5; k++) for (let x = -18 + k * 2; x <= 17 - k * 2; x += 5) {
      i.line([[x, edge(k, 5) - 2, k * 5 + 5], [x, edge(k, 5) - 2, k * 5 + 9]], '#7d5430', 0.9);
      i.disc([x, edge(k, 5) - 2, k * 5 + 9.4], 1.9, 1.9, '#4f8f4a');
      if ((x + k) % 2) i.disc([x + 0.8, edge(k, 5) - 1.4, k * 5 + 7.6], 0.9, 1.2, '#7a3f8a');
    }
    i.box(-8, -19, 25, 15, 8, 8, '#f0e2c2');
    i.gable(-8, -19, 33, 15, 8, 6, '#b5553a', '#f0e2c2');
  },
  (i) => {
    slope(i, 4, 8, '#8f8a80', '#9dbb78');
    i.line([[-3, 22, 1], [-3, -10, 34]], '#4a4f55', 1.6);
    i.line([[4, 22, 1], [4, -10, 34]], '#4a4f55', 1.6);
    for (let k = 0; k <= 9; k++) i.line([[-4, 22 - k * 3.4, 1 + k * 3.5], [5, 22 - k * 3.4, 1 + k * 3.5]], '#6b4a2f', 1.2);
    i.at(0, 6, 17, () => {
      i.box(-5, -4, 0, 11, 8, 9, '#c0453a');
      for (const x of [-4, -0.6, 2.8]) i.onLeft(x, 4, 3, 2.6, 4, '#ffe9b0');
      i.box(-6, -5, 9, 13, 10, 1.4, '#efe0c8');
    });
    i.box(-10, -20, 32, 20, 8, 10, BRICK);
    i.gable(-10, -20, 42, 20, 8, 6, '#5d5a5c', BRICK);
    wheel(i, 14, -14, 38, 5, '#4a4f55');
  },
  (i) => {
    for (let k = 0; k < 6; k++) {
      const [w, d, z] = [42 - k * 5, 36 - k * 4.6, k * 9];
      i.box(-21 + k * 1.2, -18, z, w, d, 9, k % 2 ? '#dfe8ee' : '#eef3f6', '#a9cf8c');
      windows(i, -21 + k * 1.2, -18, w, d, 9, 1, Math.max(2, 7 - k), Math.max(2, 6 - k), '#7fb6d6');
      for (let x = 0; x < 6 - k; x++) i.disc([-17 + k * 1.2 + x * 6.6, -18 + d - 2.4, z + 10], 2.1, 2, '#4f8f4a');
    }
  },
];

/** Berg aus zwei Gipfeln mit heller Sonnenseite; `snow` = weiße Kappe. */
const mountain = (i: Iso, h: number, c: string, snow = true): void => {
  const top: readonly [number, number, number] = [-6, -8, h];
  const side: readonly [number, number, number] = [12, -14, h * 0.62];
  i.poly([[24, -22, 0], [24, 8, 0], side], shade(c, -0.28));
  i.poly([[-4, 14, 0], [24, 8, 0], side], shade(c, -0.05));
  i.poly([[18, 14, 0], [10, -22, 0], top], shade(c, -0.24));
  i.poly([[-24, 18, 0], [18, 14, 0], top], c);
  i.poly([[-24, 18, 0], [-24, -16, 0], top], shade(c, 0.14));
  if (!snow) return;
  const low = (p: readonly [number, number, number], k: number): readonly [number, number, number] => [top[0] + (p[0] - top[0]) * k, top[1] + (p[1] - top[1]) * k, top[2] * (1 - k)];
  i.poly([low([-24, 18, 0], 0.3), low([-8, 17, 0], 0.22), low([4, 15, 0], 0.32), low([18, 14, 0], 0.24), top], '#f4f8fb');
};

/** Bergviertel: steil, steiler, und immer führt etwas hinauf. */
const PEAKS: readonly Draw[] = [
  (i) => {
    mountain(i, 46, '#b89468', false);
    i.box(4, 8, 0, 13, 11, 10, '#d4a566');
    i.onLeft(8, 19, 0, 5, 7, '#7d5430');
    i.box(-11, -13, 41, 9, 9, 6, '#c98f52');
    i.line([[-6, -8, 47], [-6, -8, 55]], '#7d5430', 1.6);
    i.disc([-6, -8, 56], 3, 3.6, '#ff9d2e');
    i.disc([-6, -8, 57], 1.6, 2.2, '#ffe08a');
  },
  (i) => {
    mountain(i, 40, '#a9a08e', false);
    i.box(-17, -16, 34, 22, 15, 2, '#efe5cf');
    i.box(-13, -13, 36, 14, 9, 8, '#e9dfca');
    columns(i, -15, -3, 18, 36, 9, 5);
    i.gable(-17, -16, 45, 22, 15, 6, '#c9683f', '#efe5cf');
    for (let k = 0; k < 6; k++) i.box(2 + k * 0.6, 2 + k * 3, 22 - k * 4.4, 9, 3, 2, '#efe5cf');
  },
  (i) => {
    mountain(i, 42, '#c2a878', false);
    i.tube(-6, -8, 36, 9, 11, '#ebd3a2');
    i.dome(-6, -8, 47, 9.6, '#2f9c95');
    i.line([[-6, -8, 53], [6, -14, 64]], '#7d5430', 2.2);
    i.box(4, 8, 0, 14, 10, 9, '#ebd3a2');
    i.dome(11, 13, 9, 6, '#d08a34');
    i.onLeft(8, 18, 0, 5, 7, '#2f7f8a');
  },
  (i) => {
    mountain(i, 44, '#8d9a86');
    i.box(6, 6, 0, 15, 12, 10, '#f0e2c2');
    i.gable(6, 6, 10, 15, 12, 8, '#4f6485', '#f0e2c2');
    i.onLeft(11, 18, 0, 5, 7, '#6b4630');
    i.tube(-16, 8, 8, 5, 30, '#ecdcb9', 4);
    i.box(-21.5, 2.5, 38, 11, 11, 2, '#d8c49b');
    i.tube(-16, 8, 40, 4, 6, '#f3e6c8');
    i.dome(-16, 8, 46, 4.6, '#3f5474');
    i.flag(-16, 8, 52, 9, '#e0556b');
  },
  (i) => {
    mountain(i, 48, '#7f8a80');
    i.line([[2, 24, 0], [-6, -6, 40]], '#4a4f55', 1.4);
    i.line([[7, 24, 0], [-2, -6, 40]], '#4a4f55', 1.4);
    for (let k = 0; k <= 9; k++) i.line([[1 - k * 0.85, 24 - k * 3.2, k * 4.3], [8 - k * 0.9, 24 - k * 3.2, k * 4.3]], '#6b4a2f', 1.2);
    i.at(-2, 11, 18, () => {
      i.box(-5, -4, 0, 11, 8, 8, '#2f6f4a');
      for (const x of [-4, -0.6, 2.8]) i.onLeft(x, 4, 3, 2.6, 3.4, '#ffe9b0');
      i.tube(3, -1, 8, 1.6, 6, '#33302a');
      smoke(i, 3, -1, 13);
    });
    i.box(11, 8, 0, 13, 13, 11, BRICK);
    i.gable(11, 8, 11, 13, 13, 7, '#5d5a5c', BRICK);
    i.onLeft(15, 21, 0, 5, 7, '#4a342c');
  },
  (i) => {
    mountain(i, 50, '#8b98a3');
    i.box(4, 6, 0, 18, 14, 9, GLASS);
    windows(i, 4, 6, 18, 14, 9, 1, 5, 4, '#e9f7ff');
    i.box(3, 5, 9, 20, 16, 2, '#f2f6f8');
    i.box(-12, -14, 44, 12, 9, 7, '#dfe8ee');
    i.box(-13, -15, 51, 14, 11, 1.6, '#f2566b');
    i.line([[13, 13, 24], [-6, -8, 54]], '#3a3f46', 1.1);
    i.line([[13, 13, 11], [13, 13, 24]], '#9aa6b0', 1.8);
    for (const [t, c] of [[0.25, '#f2566b'], [0.62, '#38bdf8']] as const) i.at(13 - 19 * t, 13 - 21 * t, 24 + 30 * t - 9, () => {
      i.line([[0, 0, 5], [0, 0, 9]], '#3a3f46', 1);
      i.box(-3, -2.5, 0, 6, 5, 5, c);
      i.onLeft(-2, 2.5, 2, 4, 2.4, '#e9f7ff');
    });
  },
];

const HALLS: readonly Draw[] = [
  (i) => {
    i.box(-22, -22, 0, 44, 44, 8, SAND);
    i.box(-16, -16, 8, 32, 32, 9, '#cfa268');
    i.box(-10, -10, 17, 20, 20, 11, '#d8ae74');
    i.box(-11, -11, 28, 22, 22, 2, '#c49356');
    for (let k = 0; k < 4; k++) i.poly([[-4, 22 - k * 4, k * 4.4], [4, 22 - k * 4, k * 4.4], [4, 18 - k * 4, k * 4.4 + 4], [-4, 18 - k * 4, k * 4.4 + 4]], k % 2 ? '#f0d3a0' : '#e6c48c');
    i.onLeft(-3, 10, 17, 6, 8, '#7d5430');
    i.flag(0, 0, 30, 14, '#e0556b');
  },
  (i) => {
    i.box(-24, -20, 0, 48, 40, 2.5, '#d6ccb8');
    i.box(-22, -18, 2.5, 44, 36, 2.5, '#e3dac7');
    i.box(-14, -12, 5, 28, 20, 18, '#e9dfca');
    columns(i, 18, 14, 0.01, 5, 19, 2);
    for (const y of [-12, -4, 4]) i.tube(18, y, 5, 1.7, 19, '#f4ecdb');
    columns(i, -18, 14, 36, 5, 19, 7);
    i.box(-21, -17, 24, 42, 34, 3, '#efe5cf');
    i.gable(-21, -17, 27, 42, 34, 10, '#cc6a42', '#efe5cf');
    i.flag(20, 0, 36, 12, '#38bdf8');
  },
  (i) => {
    i.box(-20, -20, 0, 40, 40, 18, '#ebd3a2');
    for (const x of [-14, 4]) i.onLeft(x, 20, 0, 9, 13, '#2f7f8a');
    i.onLeft(-4, 20, 0, 7, 11, '#8a4f2e');
    for (const y of [-14, -2, 10]) i.onRight(20, y, 2, 6, 11, '#2b7480');
    i.box(-21, -21, 18, 42, 42, 2, '#f4e3bd');
    i.dome(0, 0, 20, 16, '#2f9c95');
    for (const [x, y] of [[-18, 18], [18, -18]] as const) {
      i.tube(x, y, 18, 3, 24, '#f0dcb0');
      i.dome(x, y, 42, 3.8, '#e0a030');
    }
    i.tube(18, 18, 0, 3, 40, '#f0dcb0');
    i.dome(18, 18, 40, 3.8, '#e0a030');
  },
  (i) => {
    i.box(-22, -14, 0, 44, 28, 24, '#ecdcb9');
    windows(i, -22, -14, 44, 28, 24, 2, 6, 4, '#f3d88a');
    i.gable(-22, -14, 24, 44, 28, 15, '#4f6485', '#ecdcb9');
    i.box(-6, 6, 0, 12, 12, 46, '#f3e6c8');
    i.disc([0, 18, 38], 4.4, 4.4, '#fff8e8');
    i.line([[0, 18, 38], [0, 18, 41.4]], '#33302a', 1.2);
    i.line([[0, 18, 38], [1.4, 16.6, 38]], '#33302a', 1.2);
    i.onLeft(-3, 18, 0, 6, 9, '#6b4630');
    i.hip(-6, 6, 46, 12, 12, 16, '#3f5474');
    i.flag(0, 12, 61, 9, '#e0556b');
  },
  (i) => {
    i.box(-24, -16, 0, 48, 32, 22, BRICK);
    windows(i, -24, -16, 48, 32, 22, 2, 7, 4, '#f0d79a');
    i.line([[-24, 16, 11.5], [24, 16, 11.5]], '#e8d7c2', 1.2);
    i.box(-25, -17, 22, 50, 34, 2.5, '#e0cfb8');
    i.hip(-22, -14, 24.5, 44, 28, 10, '#5d5a5c', 0);
    for (const x of [-20, 10]) {
      i.box(x, 8, 0, 11, 11, 38, '#c26c52');
      i.onLeft(x + 3.6, 19, 26, 4, 7, '#f0d79a');
      i.hip(x, 8, 38, 11, 11, 13, '#5d5a5c');
    }
    i.onLeft(-4, 16, 0, 8, 12, '#4a342c');
  },
  (i) => {
    i.box(-22, -18, 0, 44, 36, 5, '#dfe8ee');
    i.box(-16, -14, 5, 18, 18, 48, GLASS);
    windows(i, -16, -14, 18, 18, 52, 7, 3, 3, '#e9f7ff');
    i.box(4, -12, 5, 14, 14, 34, '#8fbcd4');
    windows(i, 4, -12, 14, 14, 38, 5, 2, 2, '#e9f7ff');
    i.box(-14, 6, 5, 32, 9, 9, '#c8dfeb');
    i.line([[-14, 15, 10], [18, 15, 10]], '#38bdf8', 1.6);
    i.line([[-7, -5, 53], [-7, -5, 68]], '#c3d0d8', 1.8);
    i.disc([-7, -5, 68], 2, 2, '#f2566b');
  },
];

/** Wasserviertel: Zisterne, Aquädukt, Badehaus, Schleuse, Wasserwerk, Gezeitenkraftwerk. */
const WATERS: readonly Draw[] = [
  (i) => {
    // Zisterne: gemauertes Becken mit Stufen
    i.box(-22, -22, 0, 44, 44, 9, SAND);
    i.poly([[-16, -16, 9], [16, -16, 9], [16, 16, 9], [-16, 16, 9]], shade(SAND, -0.25));
    i.poly([[-13, -13, 9], [13, -13, 9], [13, 13, 9], [-13, 13, 9]], WATER);
    i.line([[-8, -2, 9], [2, -2, 9]], '#bfe3f5', 1.2, 0.8);
    i.line([[-2, 6, 9], [8, 6, 9]], '#bfe3f5', 1.2, 0.8);
    for (let k = 0; k < 3; k++) i.poly([[-5, 22 - k * 3, k * 3 + 3], [5, 22 - k * 3, k * 3 + 3], [5, 19 - k * 3, k * 3 + 3], [-5, 19 - k * 3, k * 3 + 3]], '#e9c791');
    i.box(-20, -20, 9, 7, 7, 13, '#cfa268');
    i.box(13, -20, 9, 7, 7, 13, '#cfa268');
    i.line([[-17, -17, 22], [16, -17, 22]], WOOD, 2);
  },
  (i) => {
    // Aquädukt: zwei Bogenreihen, oben läuft das Wasser
    pond(i, 20);
    arch(i, STONE, 3, 18);
    i.poly([[-22, -4, 20], [22, -4, 20], [22, 5, 20], [-22, 5, 20]], shade(STONE, 0.15));
    for (let k = 0; k < 6; k++) i.box(-22 + k * 7.6, -2, 20, 3, 6, 11, '#ddd5c4');
    i.box(-23, -4, 31, 46, 9, 4, '#e6dfcf');
    i.poly([[-22, -2, 35], [22, -2, 35], [22, 3, 35], [-22, 3, 35]], WATER);
    i.line([[23, 5, 33], [25, 7, 20], [25, 8, 3]], '#8fd0ee', 2.4, 0.85);
  },
  (i) => {
    // Badehaus mit Kuppeln und Dampf
    i.box(-20, -16, 0, 40, 32, 15, '#eadfc6');
    for (const x of [-15, -4, 7]) i.onLeft(x, 16, 0, 8, 11, '#2f7f8a');
    for (const y of [-11, 1]) i.onRight(20, y, 3, 7, 8, '#2b7480');
    i.box(-21, -17, 15, 42, 34, 2, '#f4ead2');
    i.dome(-9, 0, 17, 9, '#5aa9b8');
    i.dome(10, 0, 17, 7, '#5aa9b8');
    smoke(i, 6, -8, 24);
  },
  (i) => {
    // Schleuse: Kammer zwischen zwei Toren, links hoher, rechts niedriger Wasserstand
    i.poly([[-28, -9, 9], [-2, -9, 9], [-2, 9, 9], [-28, 9, 9]], WATER);
    i.poly([[-2, -9, 2], [28, -9, 2], [28, 9, 2], [-2, 9, 2]], shade(WATER, -0.15));
    i.box(-28, -14, 0, 56, 5, 13, '#c4b9a4');
    i.box(-3, -9, 0, 3, 18, 15, WOOD);
    boat(i, 14, 0, '#efe6d6');
    i.box(-28, 9, 0, 56, 5, 13, '#d6ccb8');
    i.line([[-2, 9, 16], [-2, 20, 18]], '#7d5430', 2);
    i.box(-24, 9, 13, 10, 8, 9, '#ecdcb9');
    i.gable(-24, 9, 22, 10, 8, 6, '#a24f38', '#ecdcb9');
  },
  (i) => {
    // Wasserwerk: Backsteinhalle und Hochbehälter
    i.box(-22, -6, 0, 30, 22, 17, BRICK);
    windows(i, -22, -6, 30, 22, 17, 1, 4, 3, '#f0d79a');
    i.gable(-22, -6, 17, 30, 22, 9, '#5d5a5c', BRICK);
    for (const [x, y] of [[11, -14], [19, -14], [11, -6], [19, -6]] as const) i.line([[x, y, 0], [x, y, 30]], '#5d6b75', 2);
    i.tube(15, -10, 30, 10, 14, '#8fb3c4');
    i.dome(15, -10, 44, 10, '#5d8496');
    i.line([[15, -10, 30], [15, -4, 8], [8, 2, 8]], '#4a7f9c', 2.4);
    pond(i, 0.1);
  },
  (i) => {
    // Gezeitenkraftwerk: Damm mit Turbinenöffnungen und gläsernem Leitstand
    i.poly([[-28, -20, 0], [28, -20, 0], [28, 22, 0], [-28, 22, 0]], WATER);
    i.box(-26, -4, 0, 52, 9, 16, '#dfe8ee');
    for (const x of [-22, -10, 2, 14]) { i.onLeft(x, 5, 2, 8, 9, '#33566b'); i.line([[x + 1, 6, 3], [x + 7, 6, 9]], '#a9daf3', 1.6); }
    i.box(-8, -6, 16, 16, 12, 14, GLASS);
    windows(i, -8, -6, 16, 12, 30, 2, 3, 2, '#e9f7ff');
    i.box(-9, -7, 30, 18, 14, 2, '#f2f7fa');
    i.line([[0, 0, 32], [0, 0, 44]], '#c3d0d8', 1.6);
    i.disc([0, 0, 44], 2, 2, '#38bdf8');
    for (const x of [-18, -6, 6, 18]) i.line([[x - 3, 14, 0], [x + 3, 14, 0]], '#e2f4fc', 1.3, 0.9);
  },
];

/** Gartenviertel: Palmenoase, Philosophengarten, Orangenhof, Heckenlabyrinth, Palmenhaus, Klimakuppel. */
const HEDGE = '#4f8f4a';
const lawn = (i: Iso, r = 26): Iso => i.poly([[-r, -r, 0], [r, -r, 0], [r, r, 0], [-r, r, 0]], '#8cc46e');
const palm = (i: Iso, x: number, y: number, h: number): void => {
  i.line([[x, y, 0], [x + 1, y, h * 0.6], [x + 0.5, y, h]], '#9a6b3c', 2.2);
  for (const [dx, dy] of [[8, 0], [-8, 0], [0, 8], [0, -8], [6, -6], [-6, 6]] as const) i.line([[x + 0.5, y, h], [x + dx * 0.6, y + dy * 0.6, h + 3], [x + dx, y + dy, h - 3]], '#4f9a4a', 2.4);
};
const GARDENS: readonly Draw[] = [
  (i) => {
    // Oase: Wasserstelle mit Palmen und Zelt
    i.poly([[-26, -26, 0], [26, -26, 0], [26, 26, 0], [-26, 26, 0]], '#e6cd97');
    i.disc([2, 4, 0.2], 17, 9, WATER);
    i.line([[-5, 3, 0.4], [6, 3, 0.4]], '#bfe3f5', 1.2, 0.8);
    palm(i, -16, -10, 34);
    palm(i, 14, -16, 27);
    i.hip(-22, 8, 0, 14, 12, 14, '#c86f4a', 0);
    palm(i, 20, 10, 22);
  },
  (i) => {
    // Philosophengarten: Säulengang um einen Rasen
    lawn(i);
    i.box(-24, -24, 0, 48, 7, 3, STONE);
    for (let k = 0; k < 6; k++) i.tube(-21 + k * 8.4, -20.5, 3, 1.7, 17, '#efe8d8');
    i.box(-25, -25, 20, 50, 9, 3, '#e6dfcf');
    i.gable(-25, -25, 23, 50, 9, 7, '#c2674a', '#efe8d8');
    i.tree(-14, 6, 1);
    i.tree(16, 0, 0.8);
    i.tube(2, 12, 0, 6, 3, '#d6ccb8');
    i.disc([2, 12, 3], 4.6, 2.4, WATER);
  },
  (i) => {
    // Orangenhof: Mauern mit Bögen, Bäume in Reihen, Wasserrinne
    lawn(i, 24);
    i.box(-24, -24, 0, 48, 4, 16, '#ead9b8');
    for (const x of [-20, -8, 4, 14]) i.onLeft(x, -20, 0, 7, 11, '#c9a06a');
    i.box(-24, -20, 0, 4, 44, 16, '#ead9b8');
    i.poly([[-2, -18, 0.3], [2, -18, 0.3], [2, 24, 0.3], [-2, 24, 0.3]], WATER);
    for (const [x, y] of [[-12, -8], [12, -8], [-12, 8], [12, 8]] as const) {
      i.tree(x, y, 0.8);
      i.disc([x - 2, y + 2, 13], 1.1, 1.1, '#f08a2c');
      i.disc([x + 2.5, y, 15], 1.1, 1.1, '#f08a2c');
    }
    i.dome(-18, -18, 16, 6, '#5aa9b8');
  },
  (i) => {
    // Heckenlabyrinth mit Pavillon
    lawn(i);
    i.box(-24, -24, 0, 48, 4, 8, HEDGE);
    i.box(-24, -20, 0, 4, 44, 8, HEDGE);
    i.box(-14, -13, 0, 30, 3.4, 8, HEDGE);
    i.box(-14, -9.6, 0, 3.4, 26, 8, HEDGE);
    for (const [x, y] of [[-5, -4], [5, -4], [-5, 6], [5, 6]] as const) i.line([[x, y, 0], [x, y, 14]], '#f4ead2', 2);
    i.hip(-7, -6, 14, 14, 14, 11, '#3f5474');
    i.box(20, -20, 0, 4, 34, 8, HEDGE);
    i.box(-10.6, 13, 0, 24, 3.4, 8, HEDGE);
    i.box(-20, 20, 0, 34, 4, 8, HEDGE);
  },
  (i) => {
    // Palmenhaus: Glas und Eisen mit großer Mittelkuppel
    i.box(-26, -11, 0, 52, 22, 4, BRICK);
    i.box(-25, -10, 4, 50, 20, 13, GLASS);
    windows(i, -25, -10, 50, 20, 17, 1, 9, 4, '#e9f7ff');
    i.gable(-25, -10, 17, 50, 20, 8, '#8fbcd4', GLASS);
    i.box(-10, -13, 4, 20, 26, 20, '#b8dbe9');
    windows(i, -10, -13, 20, 26, 24, 2, 4, 4, '#e9f7ff');
    i.dome(0, 0, 24, 13, '#9cc9dd');
    i.flag(0, 0, 38, 8, '#4f8f4a');
    i.onLeft(-4, 13, 4, 8, 11, '#4a342c');
  },
  (i) => {
    // Klimakuppel: zwei Glaskuppeln mit Bäumen, Technik daneben
    lawn(i);
    i.tube(-6, -4, 0, 20, 4, '#dfe8ee');
    i.tree(-12, -4, 0.8);
    i.tree(-1, 1, 0.9);
    i.dome(-6, -4, 4, 19, '#a9d8c4');
    i.line([[-25, -4, 4], [-16, -4, 20], [-6, -4, 23], [4, -4, 20], [13, -4, 4]], '#e9f7ff', 1, 0.8);
    i.line([[-6, -23, 4], [-6, -14, 20], [-6, -4, 23], [-6, 6, 20], [-6, 15, 4]], '#e9f7ff', 1, 0.8);
    i.tube(17, 14, 0, 9, 3, '#dfe8ee');
    i.dome(17, 14, 3, 8.6, '#8fbcd4');
    i.box(12, -22, 0, 12, 8, 7, '#c3d0d8');
    i.poly([[12, -22, 7], [24, -22, 7], [24, -14, 11], [12, -14, 11]], '#33566b');
  },
];

/** Funkviertel: alles, was Zeichen gibt. */
const SIGNALS: readonly Draw[] = [
  (i) => {
    // Signalfeuer auf einem Steinturm
    i.tube(0, 0, 0, 17, 7, '#a9a294');
    i.tube(0, 0, 7, 12, 17, '#bdb5a4', 9.5);
    i.tube(0, 0, 24, 11, 3.5, '#a9a294');
    i.line([[-6, 5, 27], [6, -5, 32]], '#6b4a2c', 2.6);
    i.line([[-6, -5, 27], [6, 5, 32]], '#6b4a2c', 2.6);
    i.disc([0, 0, 37], 7, 9, '#f28a2c');
    i.disc([0.4, 0.4, 36], 4.4, 6, '#ffd45e');
    i.disc([-3, 0, 50], 4, 3, '#c9c4ba', 0.6);
    i.disc([2, 0, 57], 5, 3.4, '#d8d4cb', 0.45);
    i.box(12, 12, 0, 8, 5, 4, WOOD);
  },
  (i) => {
    // Spiegeltelegraf: Haus mit Turm und runden Spiegeln
    i.box(-22, -10, 0, 26, 20, 13, '#ead9b8');
    windows(i, -22, -10, 26, 20, 13, 1, 3, 2, '#7fa6bd');
    i.gable(-22, -10, 13, 26, 20, 9, '#b5583c', '#ead9b8');
    i.box(6, -8, 0, 15, 15, 30, '#e0cba4');
    windows(i, 6, -8, 15, 15, 30, 3, 1, 1, '#7fa6bd');
    i.hip(6, -8, 30, 15, 15, 9, '#b5583c');
    i.line([[13, 0, 38], [13, 0, 54]], '#5b4a3a', 2);
    i.line([[4, 0, 47], [22, 0, 47]], '#5b4a3a', 1.6);
    i.disc([4, 0, 47], 5, 6, '#d9b35e');
    i.disc([4, 0, 47], 3.8, 4.8, '#dff3fb');
    i.disc([22, 0, 47], 5, 6, '#d9b35e');
    i.disc([22, 0, 47], 3.8, 4.8, '#dff3fb');
  },
  (i) => {
    // Funkmast aus Holz mit Drähten und Funkerhütte
    lawn(i);
    i.box(-22, 6, 0, 17, 12, 9, '#9c6b3f');
    i.gable(-22, 6, 9, 17, 12, 6, '#5b4a3a', '#9c6b3f');
    i.line([[4, -4, 0], [4, -4, 60]], '#7a5630', 3);
    i.line([[-6, -4, 50], [14, -4, 50]], '#7a5630', 2);
    i.line([[-2, -4, 40], [10, -4, 40]], '#7a5630', 1.8);
    for (const [x, y] of [[-22, -18], [22, -18], [22, 18]] as const) i.line([[4, -4, 54], [x, y, 0]], '#56626c', 0.8);
    i.line([[-6, -4, 50], [-14, 12, 14]], '#c9832c', 0.9);
    i.disc([4, -4, 61], 2, 2, '#f0554a');
  },
  (i) => {
    // Radiostation: runder Bau mit Antenne und Leuchtschrift
    i.box(-25, -12, 0, 50, 24, 16, '#d8a48c');
    windows(i, -25, -12, 50, 24, 16, 1, 6, 3, '#ffe7a8');
    i.box(-26, -13, 16, 52, 26, 2.5, '#f0e2d0');
    i.tube(0, 0, 18, 11, 12, '#e9c3ae');
    i.tube(0, 0, 30, 12, 2.5, '#f0e2d0');
    i.line([[0, 0, 32], [0, 0, 62]], '#56626c', 2.2);
    for (const z of [42, 50]) i.line([[-6, 0, z], [6, 0, z]], '#56626c', 1.4);
    i.disc([0, 0, 63], 2.6, 2.6, '#f0554a');
    i.disc([0, 0, 63], 7, 7, '#f0554a', 0.2);
    i.box(-9, 12.5, 18, 18, 1, 6, '#7a2752');
  },
  (i) => {
    // Sendeturm mit Kanzel
    i.tube(0, 0, 0, 20, 5, '#cfd6db');
    i.tube(0, 0, 5, 14, 4, '#dfe5e9');
    i.tube(0, 0, 9, 5.5, 36, '#e6e9ec', 3.4);
    i.tube(0, 0, 45, 5, 3, '#c3cbd1', 12);
    i.tube(0, 0, 48, 12, 6, '#7fb2cf');
    i.tube(0, 0, 54, 12, 2.5, '#e6e9ec', 7);
    i.tube(0, 0, 56, 4, 6, '#c3cbd1', 2.6);
    i.line([[0, 0, 62], [0, 0, 70]], '#e8483e', 2.6);
    i.line([[0, 0, 70], [0, 0, 76]], '#ffffff', 2.4);
    i.line([[0, 0, 76], [0, 0, 82]], '#e8483e', 2.2);
  },
  (i) => {
    // Satellitenzentrum: große Schüssel, kleine Schüssel, Technikhaus
    lawn(i);
    i.box(-24, 4, 0, 26, 16, 10, '#dfe5ea');
    windows(i, -24, 4, 26, 16, 10, 1, 4, 2, '#8fd3ea');
    i.poly([[-24, 4, 10], [2, 4, 10], [2, 20, 10], [-24, 20, 10]], '#33566b');
    i.tube(2, -8, 0, 6, 13, '#b9c4cc', 4);
    i.disc([2, -8, 28], 21, 15, '#aebac3');
    i.disc([3, -8, 29.5], 19, 13, '#eef3f6');
    i.disc([4, -8, 31], 11, 7.4, '#d5dee5');
    i.line([[-10, -8, 24], [10, -8, 45]], '#6b7680', 1.4);
    i.line([[17, -8, 30], [10, -8, 45]], '#6b7680', 1.4);
    i.disc([10, -8, 45], 2.6, 2.6, '#e07fb0');
    i.tube(18, 14, 0, 2.4, 7, '#b9c4cc');
    i.disc([18, 14, 12], 8, 5.6, '#eef3f6');
    i.disc([18.6, 14, 13], 3.4, 2.4, '#c3cdd5');
  },
];

/** Klangviertel: alles, was klingt. */
const SOUNDS: readonly Draw[] = [
  (i) => {
    // Trommelplatz: große Trommel, zwei kleine, ein Feuer in der Mitte
    i.poly([[-22, -18, 0], [22, -18, 0], [22, 18, 0], [-22, 18, 0]], '#d8c08c');
    i.tube(-8, -8, 0, 9, 15, '#a8562f', 10.5);
    i.disc([-8, -8, 15.4], 10.5, 5.6, '#f3e3c0');
    i.tube(13, -6, 0, 5, 9, '#7a5630', 6);
    i.disc([13, -6, 9.4], 6, 3.2, '#f3e3c0');
    i.tube(-13, 11, 0, 5, 8, '#8f3b3b', 6);
    i.disc([-13, 11, 8.4], 6, 3.2, '#f3e3c0');
    i.line([[5, 13, 1], [13, 9, 1]], WOOD, 2.6);
    i.line([[6, 8, 1], [12, 14, 1]], WOOD, 2.6);
    i.disc([9, 11, 5], 3.4, 4.6, '#f28a2c');
    i.disc([9, 11, 4], 2, 3, '#ffd45e');
  },
  (i) => {
    // Glockenhof: offenes Holzgestell mit drei Glocken
    i.box(-23, -9, 0, 46, 18, 4, '#cfc3aa');
    for (const x of [-20, 18]) i.box(x, -3, 4, 3, 6, 30, '#7a5630');
    i.box(-22, -4, 32, 44, 8, 4, '#8a6238');
    i.gable(-24, -7, 36, 48, 14, 8, '#b5583c', '#8a6238');
    for (const [x, r] of [[-11, 5.5], [1, 4.6], [11, 3.8]] as const) {
      i.line([[x, 4, 32], [x, 4, 26]], '#4a3a2a', 1.4);
      i.tube(x, 4, 26 - r * 2, r, r * 2, '#d9b35e', r * 0.45);
      i.disc([x, 4, 25 - r * 2], 1.4, 1.4, '#8a6238');
    }
  },
  (i) => {
    // Orgelkapelle: Kirchenbau, außen eine Reihe Orgelpfeifen
    i.box(-20, -13, 0, 34, 24, 19, '#e6dcc6');
    i.gable(-20, -13, 19, 34, 24, 14, '#5d6f86', '#e6dcc6');
    windows(i, -20, -13, 34, 24, 19, 1, 1, 3, '#e6b84a');
    [10, 15, 20, 25, 20, 15, 10].forEach((z, k) => i.tube(-15 + k * 4.2, 13, 0, 1.7, z, k % 2 ? '#cfd6db' : '#e9edf0'));
    i.box(14, -8, 0, 10, 13, 32, '#ddd0b5');
    i.hip(14, -8, 32, 10, 13, 13, '#5d6f86');
  },
  (i) => {
    // Musikpavillon im Park
    lawn(i);
    i.tube(0, 0, 0, 20, 4, '#e8ded0');
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; i.line([[15 * Math.cos(a), 15 * Math.sin(a), 4], [15 * Math.cos(a), 15 * Math.sin(a), 24]], '#f7f3ea', 2); }
    i.tube(0, 0, 24, 18, 2.5, '#f0e2d0');
    i.tube(0, 0, 26.5, 18, 11, '#3f9a93', 3);
    i.disc([0, 0, 40], 2.6, 3.2, '#d9b35e');
    i.disc([-4, 3, 8], 2.4, 3.6, '#7a3b22');
    i.disc([5, 4, 7], 2, 3, '#9c5a2c');
  },
  (i) => {
    // Konzerthalle mit geschwungenen Schalen
    i.box(-24, -13, 0, 48, 26, 7, '#d5dade');
    windows(i, -24, -13, 48, 26, 7, 1, 8, 4, '#ffe7a8');
    for (const [x, z, r] of [[-15, 26, 12], [0, 36, 14], [14, 27, 11]] as const) {
      i.poly([[x - r * 0.7, 8, 7], [x + r * 0.7, 8, 7], [x + r * 0.35, 0, z * 0.75], [x, -6, z + 6], [x - r * 0.45, 0, z * 0.7]], '#f7f8f9');
      i.poly([[x + r * 0.7, 8, 7], [x + r * 0.7, -8, 7], [x, -6, z + 6], [x + r * 0.35, 0, z * 0.75]], '#cfd8de');
    }
  },
  (i) => {
    // Klangkuppel: Glaskuppel mit leuchtender Schallwelle
    lawn(i);
    i.tube(0, 0, 0, 22, 5, '#dfe5ea');
    i.dome(0, 0, 5, 20, '#8fd3ea');
    for (const [r, o] of [[24, 0.16], [30, 0.09]] as const) i.disc([0, 0, 16], r, r * 0.72, '#7fc6d9', o);
    for (let k = -7; k <= 7; k++) { const h = 3 + 10 * Math.abs(Math.sin(k * 0.9)) * Math.exp(-Math.abs(k) / 6); i.line([[k * 2, 14, 11 - h / 2], [k * 2, 14, 11 + h / 2]], '#f0f9fc', 1.5); }
    i.line([[0, 0, 25], [0, 0, 36]], '#6b7680', 1.6);
    i.disc([0, 0, 37], 2.4, 2.4, '#1f9bb8');
  },
];

const LIFTS: readonly Draw[] = [
  (i) => {
    // Flaschenzug: Dreibein, Rollen und ein Stein am Seil
    i.poly([[-20, -16, 0], [20, -16, 0], [20, 16, 0], [-20, 16, 0]], '#d8c08c');
    for (const [x, y] of [[-15, -8], [14, -10], [1, 14]] as const) i.line([[x, y, 0], [0, 0, 34]], WOOD, 2.8);
    i.disc([0, 0, 33], 3, 3, '#8a6238');
    i.line([[0, 0, 32], [0, 0, 14]], '#5a4630', 1.2);
    i.line([[1.6, 0, 32], [12, 8, 2]], '#5a4630', 1.2);
    i.disc([0, 0, 24], 2.4, 2.4, '#b58a52');
    i.box(-5, -4, 6, 10, 8, 8, '#a9a296');
    i.box(-17, 4, 0, 9, 7, 5, '#b9b1a2');
  },
  (i) => {
    // Steinbruchhof: Stufen im Fels, Hütte und ein kleiner Ausleger
    i.box(-24, -18, 0, 30, 16, 22, '#b7ab97');
    i.box(-24, -2, 0, 24, 10, 13, '#c6baa5');
    i.box(-24, 8, 0, 16, 8, 6, '#d2c7b3');
    i.box(9, 2, 0, 13, 12, 10, '#a77b4e');
    i.gable(8, 1, 10, 15, 14, 7, '#8d4f3a', '#a77b4e');
    i.line([[10, -10, 0], [10, -10, 30]], WOOD, 3);
    i.line([[10, -10, 29], [22, 2, 34]], WOOD, 2.4);
    i.line([[10, -10, 18], [18, -2, 32]], WOOD, 1.6);
    i.line([[22, 2, 34], [22, 2, 16]], '#4a3a2a', 1);
    i.box(19.5, -0.5, 12, 5, 5, 4, '#a9a296');
  },
  (i) => {
    // Alter Holzkran mit Tretrad am Ufer
    i.box(-20, -14, 0, 40, 28, 4, '#cfc3aa');
    i.box(-13, -11, 4, 22, 20, 24, '#8a6238');
    i.gable(-15, -13, 28, 26, 24, 15, '#6b4a32', '#8a6238');
    i.disc([-2, 10, 15], 9, 9.5, '#5a4028');
    i.disc([-2, 10.4, 15], 6.4, 6.8, '#b58a52');
    i.line([[-7, 12, 11], [3, 12, 21]], '#5a4028', 1.2);
    i.line([[3, 12, 11], [-7, 12, 21]], '#5a4028', 1.2);
    i.line([[6, 0, 36], [24, 4, 50]], WOOD, 3.2);
    i.line([[8, 0, 26], [20, 3, 46]], WOOD, 1.8);
    i.line([[24, 4, 50], [24, 4, 15]], '#4a3a2a', 1.1);
    i.box(20, 1, 7, 8, 7, 8, '#c9813f');
  },
  (i) => {
    // Turmdrehkran neben einem Rohbau
    i.box(-24, -10, 0, 24, 22, 12, '#cfd3d6');
    i.box(-24, -10, 12, 24, 22, 1.6, '#aab2b8');
    i.box(-22, -8, 13.6, 20, 18, 11, '#dfe3e5');
    for (const x of [-21, -13, -5]) i.line([[x, 10, 24.6], [x, 10, 31]], '#8f5a3c', 1.3);
    i.box(8, -6, 0, 12, 12, 3, '#8f979d');
    for (const [x, y] of [[11, -3], [17, -3], [11, 3], [17, 3]] as const) i.line([[x, y, 3], [x, y, 42]], '#e6b422', 1.8);
    for (let z = 3; z < 40; z += 7.8) { i.line([[11, 3, z], [17, 3, z + 7.8]], '#c99a12', 1); i.line([[17, 3, z], [17, -3, z + 7.8]], '#c99a12', 1); }
    i.box(10.5, -3.5, 42, 7, 7, 6, '#f2f4f5');
    i.line([[14, 0, 48], [14, 0, 57]], '#e6b422', 2);
    i.line([[32, 2, 48], [-28, -4, 48]], '#e6b422', 3);
    i.line([[14, 0, 57], [-20, -3, 48.5]], '#8a6a10', 0.9);
    i.line([[14, 0, 57], [30, 2, 48.5]], '#8a6a10', 0.9);
    i.box(26, -1, 42, 7, 5, 6, '#9aa3a9');
    i.line([[-19, -3, 48], [-19, -3, 34]], '#4a4f54', 0.9);
    i.box(-23, -5, 30, 9, 4, 3, '#c9813f');
  },
  (i) => {
    // Schrägseilbrücke: Pylon wie ein umgedrehtes V, Seile als Fächer
    i.poly([[-34, 4, 0], [34, 4, 0], [34, 20, 0], [-34, 20, 0]], '#7cc4e8');
    i.box(-34, -6, 9, 68, 12, 2.6, '#d5dade');
    i.line([[-34, 6, 12.4], [34, 6, 12.4]], '#f7f9fa', 1.4);
    i.box(-4, -11, 0, 8, 5, 9, '#aab2b8');
    i.box(-4, 6, 0, 8, 5, 9, '#aab2b8');
    i.line([[0, -8, 9], [0, 0, 54]], '#eef1f3', 3.6);
    i.line([[0, 8, 9], [0, 0, 54]], '#ffffff', 3.6);
    for (const x of [9, 17, 25, 33]) for (const s of [-1, 1]) i.line([[0, 0, 54 - x * 0.35], [s * x, 5, 11.6]], '#8fa0ac', 0.9);
    i.disc([0, 0, 55], 1.8, 1.8, '#e0564a');
  },
  (i) => {
    // Himmelsgondel: Ringstation auf drei schrägen Stützen, Kabinen an gespannten Seilen
    lawn(i);
    i.tube(0, 0, 0, 15, 3, '#dfe6ea');
    for (let k = 0; k < 3; k++) { const a = (k * 2 * Math.PI) / 3 + 0.5; i.line([[17 * Math.cos(a), 17 * Math.sin(a), 0], [3 * Math.cos(a), 3 * Math.sin(a), 38]], '#c5d0d8', 3); }
    i.tube(0, 0, 3, 3.6, 34, '#a9dbe8');
    i.tube(0, 0, 36, 17, 5, '#f4f7f8', 19);
    i.tube(0, 0, 41, 19, 3, '#5bc0d4', 17);
    i.dome(0, 0, 44, 14, '#bfeaf2');
    i.line([[0, 0, 55], [0, 0, 64]], '#e0564a', 1.6);
    i.line([[-17, 0, 40], [-34, -4, 56]], '#56646e', 1);
    i.line([[17, 4, 40], [36, 8, 54]], '#56646e', 1);
    i.tube(-27, -2, 44, 4, 6, '#f2b84b');
    i.tube(28, 6, 41, 4, 6, '#e0564a');
  },
];

const LOOMS: readonly Draw[] = [
  (i) => {
    // Webstuhl im Hof: Rahmen aus Holz, gespannte Fäden, ein halbfertiges Tuch
    i.poly([[-22, -16, 0], [22, -16, 0], [22, 16, 0], [-22, 16, 0]], '#d8c08c');
    for (const x of [-14, 14]) for (const y of [-7, 7]) i.line([[x, y, 0], [x, y, 26]], WOOD, 2.6);
    i.line([[-14, -7, 26], [14, -7, 26]], WOOD, 2.6);
    i.line([[-14, 7, 26], [14, 7, 26]], WOOD, 2.6);
    i.line([[-14, 7, 7], [14, 7, 7]], WOOD, 2.6);
    i.poly([[-11, 7.2, 7], [11, 7.2, 7], [11, 7.2, 15], [-11, 7.2, 15]], '#c8506f');
    for (const x of [-10, -6, -2, 2, 6, 10]) i.line([[x, 7.2, 15], [x, 7.2, 25]], '#f3ead8', 0.9);
    i.line([[-11, 7.3, 11], [11, 7.3, 11]], '#f4d57a', 1.4);
    i.box(17, 9, 0, 6, 5, 4, '#b58a52');
    i.disc([20, 11, 5.4], 2.6, 2.2, '#e58fb0');
  },
  (i) => {
    // Färberhof: drei Bottiche und Tücher auf der Leine, dahinter das Haus
    i.box(-24, -18, 0, 26, 16, 14, '#d9c29a');
    i.gable(-25, -19, 14, 28, 18, 9, '#a8553c', '#d9c29a');
    for (const [x, y, c] of [[-14, 8, '#3f74b5'], [-1, 12, '#c8434f'], [12, 8, '#e0b03c']] as const) { i.tube(x, y, 0, 5.2, 6, '#8a6238'); i.disc([x, y, 6], 4.3, 2.2, c); }
    for (const y of [-14, 2]) i.line([[17, y, 0], [17, y, 24]], WOOD, 2);
    i.line([[17, -14, 23], [17, 2, 23]], '#4a3a2a', 1);
    i.poly([[17, -13, 23], [17, -8, 23], [17, -8, 9], [17, -13, 9]], '#3f74b5');
    i.poly([[17, -7, 23], [17, -3, 23], [17, -3, 11], [17, -7, 11]], '#c8434f');
    i.poly([[17, -2, 23], [17, 1.5, 23], [17, 1.5, 13], [17, -2, 13]], '#e0b03c');
  },
  (i) => {
    // Alte Tuchhalle: lange Halle mit Bögen, Tuchballen davor
    i.box(-26, -16, 0, 52, 24, 3, '#cfc3aa');
    i.box(-23, -13, 3, 46, 18, 18, '#d8b88a');
    for (const x of [-16, -6, 4, 14]) { i.box(x - 3, 5, 3, 6, 0.6, 9, '#5e4632'); i.disc([x, 5.7, 12], 3, 3, '#5e4632'); }
    i.gable(-25, -15, 21, 50, 22, 14, '#9c4a38', '#d8b88a');
    i.line([[0, -4, 35], [0, -4, 44]], WOOD, 1.6);
    i.poly([[0, -4, 44], [9, -4, 42], [0, -4, 39]], '#c8506f');
    for (const [x, c] of [[-20, '#c8506f'], [-12, '#3f74b5'], [18, '#e0b03c']] as const) i.box(x, 11, 0, 6, 4, 4, c);
  },
  (i) => {
    // Spinnerei mit Sägezahndach und Schornstein
    i.box(-26, -14, 0, 48, 28, 15, '#b5654a');
    for (const x of [-26, -14, -2, 10]) { i.poly([[x, 14, 15], [x + 12, 14, 15], [x, 14, 24]], '#a55840'); i.poly([[x, -14, 24], [x, 14, 24], [x + 12, 14, 15], [x + 12, -14, 15]], '#7f8b93'); }
    for (const x of [-22, -14, -6, 2, 10, 17]) i.box(x, 14, 4, 4, 0.5, 7, '#f6e7b0');
    i.tube(25, -8, 0, 3.4, 44, '#a5523a');
    i.tube(25, -8, 44, 4, 2, '#7a3a2a');
    i.disc([27, -10, 50], 4, 2.8, '#e4e4e4', 0.6);
    i.disc([30, -12, 54], 5, 3.2, '#ededed', 0.4);
  },
  (i) => {
    // Haus der Lochkarten: Glasturm, dessen Fenster wie eine gelochte Karte leuchten
    lawn(i);
    i.box(-16, -14, 0, 32, 28, 5, '#aab2b8');
    i.box(-12, -10, 5, 24, 20, 40, '#31506b');
    const holes = ['101101', '010110', '110011', '011010', '100101', '111001'];
    holes.forEach((r, k) => [...r].forEach((h, x) => { const z = 9 + k * 5.8; if (h === '1') i.box(-10.5 + x * 3.7, 10, z, 2.2, 0.4, 3.4, '#ffd98a'); if (holes[5 - k]![x] === '1' && x < 5) i.box(12, -8.5 + x * 3.7, z, 0.4, 2.2, 3.4, '#f2b6c9'); }));
    i.box(-12.6, -10.6, 45, 25.2, 21.2, 1.8, '#e58fb0');
  },
  (i) => {
    // Seidenwolke: gespannte Stoffbahnen an drei hellen Masten über einer runden Halle
    lawn(i);
    i.tube(0, 0, 0, 16, 9, '#f4f7f8');
    i.tube(0, 0, 9, 16.6, 1.6, '#e58fb0');
    i.dome(0, 0, 10.6, 13, '#fbe3ec');
    const tips = [[-21, 2], [18, -13], [10, 20]] as const;
    for (const [x, y] of tips) i.line([[x, y, 0], [x * 0.86, y * 0.86, 42]], '#dfe6ea', 2.6);
    i.poly([[-18, 1.7, 41], [15.5, -11.2, 41], [0, 2, 29]], '#f3b9cd');
    i.poly([[15.5, -11.2, 41], [8.6, 17.2, 41], [0, 2, 29]], '#e58fb0');
    i.poly([[8.6, 17.2, 41], [-18, 1.7, 41], [0, 2, 29]], '#fbd5e1');
    for (const [x, y] of tips) i.disc([x * 0.86, y * 0.86, 43], 1.8, 1.8, '#ffd45e');
  },
];

const BY_DISTRICT: Readonly<Record<string, readonly Draw[]>> = { st: MARKET, eq: BRIDGES, fn: TRAFFIC, fr: WORKSHOP, pr: ENERGY, ns: POST, gr: OLD_TOWN, sq: TERRACES, df: PEAKS, it: WATERS, dg: GARDENS, cx: SIGNALS, nu: SOUNDS, vg: LIFTS, mx: LOOMS };

const cache = new Map<string, readonly Shape[]>();
function memo(key: string, draw: Draw): readonly Shape[] {
  const hit = cache.get(key);
  if (hit) return hit;
  const i = new Iso();
  draw(i);
  cache.set(key, i.shapes);
  return i.shapes;
}

export const landmarkShapes = (district: string, age: number): readonly Shape[] => memo(`${district}${age}`, (BY_DISTRICT[district] ?? MARKET)[age]!);
export const townHallShapes = (age: number): readonly Shape[] => memo(`hall${age}`, HALLS[age]!);

/** Schmuck aus Meilensteinen. */
export const fountainShapes = (): readonly Shape[] =>
  memo('fountain', (i) => {
    i.tube(0, 0, 0, 9, 3.5, '#d6ccb8');
    i.disc([0, 0, 3.5], 7.4, 3.7, '#7cc4e8');
    i.tube(0, 0, 3, 1.4, 7, '#efe6d6');
    i.line([[0, 0, 10], [-2, 2, 12], [-4, 4, 5]], '#d5effb', 1.1);
    i.line([[0, 0, 10], [2, -2, 12], [4, -4, 5]], '#d5effb', 1.1);
  });
export const lanternShapes = (): readonly Shape[] =>
  memo('lantern', (i) => {
    i.line([[0, 0, 0], [0, 0, 11]], '#3a3f46', 1.4);
    i.disc([0, 0, 12.5], 5, 5, '#ffe08a', 0.3);
    i.disc([0, 0, 12.5], 2, 2.2, '#ffd45e');
  });
export const cartShapes = (): readonly Shape[] =>
  memo('cart', (i) => {
    i.box(-5, -3, 2.5, 10, 6, 4, WOOD);
    i.box(-3, -2, 6.5, 6, 4, 3, '#d9b35e');
    i.disc([-3, 3, 2], 1.9, 1.9, '#4a342c');
    i.disc([3, 3, 2], 1.9, 1.9, '#4a342c');
  });
export const treeShapes = (): readonly Shape[] => memo('tree', (i) => void i.tree(0, 0, 1));
