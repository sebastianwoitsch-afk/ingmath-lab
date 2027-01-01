/**
 * Bild eines Nebelwesens, aus seiner Kennung gezeichnet: Farbe nach Viertel, dazu Körper, Augen,
 * Kopfschmuck, Mund und Füße. Alles eigene, einfache Formen; auf dem Bauch steht der Fehler.
 */
import type { Creature } from '@core/city';

const PALETTE: Readonly<Record<string, readonly [body: string, dark: string, belly: string]>> = {
  core: ['#8b9dc3', '#4b5a7d', '#dfe6f5'],
  pr: ['#f2a65a', '#9c5a16', '#fde8cf'],
  fr: ['#c98bdb', '#6f3a80', '#f4e2f9'],
  eq: ['#6bbfd6', '#1f6a80', '#dbf3fa'],
  fn: ['#7fcf8d', '#2d7340', '#e0f6e4'],
  st: ['#f08a8a', '#8f3030', '#fce1e1'],
  gr: ['#b7a58a', '#5f4d33', '#f1e8d8'],
  it: ['#5fb3cf', '#1d4a63', '#dff3fa'],
  vg: ['#f2b84b', '#6e4a0c', '#fdf1d3'],
  mx: ['#e58fb0', '#6b1f3f', '#fdeaf1'],
  nu: ['#7fc6d9', '#1f5266', '#e6f6fa'],
  cx: ['#e07fb0', '#7a2752', '#fce3f0'],
  dg: ['#a9c95f', '#4c6420', '#eff6da'],
  df: ['#8fb8a8', '#33594b', '#e3f1ec'],
  sq: ['#a98be0', '#4e3787', '#ece4fb'],
  ns: ['#e6cf5f', '#7d6a12', '#fbf5d3'],
};

const hash = (s: string): number => {
  let h = [...s].reduce((x, ch) => Math.imul(x ^ ch.charCodeAt(0), 0x01000193) >>> 0, 0x811c9dc5);
  h ^= h >>> 15; // sonst ähneln sich Kennungen mit gleichem Anfang
  h = Math.imul(h, 0x2c1b3c6d) >>> 0;
  return (h ^ (h >>> 12)) >>> 0;
};

export interface CreatureLook {
  readonly body: string;
  readonly colors: readonly [string, string, string];
  readonly eyes: readonly (readonly [x: number, y: number, r: number])[];
  /** Ohren, Hörner, Fühler oder Schopf. */
  readonly top: readonly { readonly d: string; readonly fill: boolean }[];
  readonly mouth: string;
  readonly teeth: boolean;
  readonly feet: 0 | 1 | 2;
  /** Mitte des Bauchzeichens. */
  readonly bellyY: number;
}

const BODIES = [
  { d: 'M-24 20C-28 -6 -16 -26 0 -26S28 -6 24 20C16 27 -16 27 -24 20Z', top: -26, eye: -10 },
  { d: 'M-22 22L-22 -6C-22 -20 -12 -26 0 -26S22 -20 22 -6L22 22L14 16L7 23L0 16L-7 23L-14 16Z', top: -26, eye: -10 },
  { d: 'M0 -28C10 -28 14 -16 22 -8S26 22 0 24S-32 0 -22 -8S-10 -28 0 -28Z', top: -28, eye: -8 },
  { d: 'M-26 6C-26 -14 -14 -22 0 -22S26 -14 26 6S14 24 0 24S-26 20 -26 6Z', top: -22, eye: -6 },
  { d: 'M-17 24C-21 10 -20 -8 -16 -18S-6 -30 0 -30S12 -28 16 -18S21 10 17 24C8 27 -8 27 -17 24Z', top: -30, eye: -13 },
] as const;

export function creatureLook(c: Creature): CreatureLook {
  const h = hash(c.id);
  const pick = (shift: number, n: number): number => (h >>> shift) % n;
  const b = BODIES[pick(0, BODIES.length)]!;
  const y = b.eye;
  const eyes = ([
    [[-8, y, 6], [8, y, 6]],
    [[0, y - 1, 9]],
    [[-9, y + 1, 5], [9, y + 1, 5], [0, y - 8, 5]],
    [[-7, y, 7], [9, y - 1, 4.5]],
  ] as const satisfies readonly CreatureLook['eyes'][])[pick(4, 4)]!;
  const t = b.top;
  const top = (
    [
      [{ d: `M-16 ${t + 8}L-22 ${t - 8}L-7 ${t + 2}Z`, fill: true }, { d: `M16 ${t + 8}L22 ${t - 8}L7 ${t + 2}Z`, fill: true }],
      [{ d: `M-7 ${t + 2}C-9 ${t - 8} -15 ${t - 9} -17 ${t - 12}`, fill: false }, { d: `M7 ${t + 2}C9 ${t - 8} 15 ${t - 9} 17 ${t - 12}`, fill: false }, { d: `M-17 ${t - 15}a3 3 0 1 0 .1 0Z`, fill: true }, { d: `M17 ${t - 15}a3 3 0 1 0 .1 0Z`, fill: true }],
      [{ d: `M-9 ${t + 3}L-6 ${t - 9}L-2 ${t}L2 ${t - 12}L5 ${t}L10 ${t - 7}L10 ${t + 4}Z`, fill: true }],
      [{ d: `M-14 ${t + 7}C-26 ${t + 2} -26 ${t - 10} -18 ${t - 12}C-20 ${t - 5} -14 ${t - 1} -8 ${t + 2}Z`, fill: true }, { d: `M14 ${t + 7}C26 ${t + 2} 26 ${t - 10} 18 ${t - 12}C20 ${t - 5} 14 ${t - 1} 8 ${t + 2}Z`, fill: true }],
      [],
    ] as const
  )[pick(7, 5)]!;
  const my = y + 9;
  const mouth = [`M-6 ${my}Q0 ${my + 6} 6 ${my}`, `M-7 ${my + 2}Q0 ${my - 3} 7 ${my + 2}`, `M-7 ${my}L-3 ${my + 3}L0 ${my}L3 ${my + 3}L7 ${my}`, `M-4 ${my}a4 3.4 0 1 0 8 0a4 3.4 0 1 0 -8 0Z`][pick(10, 4)]!;
  return { body: b.d, colors: PALETTE[c.home] ?? PALETTE.core!, eyes, top, mouth, teeth: pick(13, 3) === 0, feet: pick(15, 3) as 0 | 1 | 2, bellyY: 14 };
}
