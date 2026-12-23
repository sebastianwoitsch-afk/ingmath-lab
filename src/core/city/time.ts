/** Kalender in Ortszeit: Tagesgrenzen und ISO-Wochen. */
import type { EpochMs } from '../ids';

export const startOfDay = (t: number): number => new Date(t).setHours(0, 0, 0, 0);

export const nextDay = (t: number): number => {
  const d = new Date(startOfDay(t));
  d.setDate(d.getDate() + 1); // nicht +24 h: Zeitumstellung
  return d.getTime();
};

const two = (n: number): string => String(n).padStart(2, '0');

export const dayKey = (t: number): string => {
  const d = new Date(t);
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
};

/** ISO-Woche (Montag bis Sonntag), z. B. „2026-W52“. */
export const weekKey = (t: number): string => {
  const d = new Date(startOfDay(t));
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7)); // Donnerstag bestimmt das Jahr
  const first = new Date(d.getFullYear(), 0, 4);
  const week = 1 + Math.round(((d.getTime() - first.getTime()) / 86_400_000 - 3 + ((first.getDay() + 6) % 7)) / 7);
  return `${d.getFullYear()}-W${two(week)}`;
};

export const ms = (t: number): EpochMs => t as EpochMs;
