/** Jahrmarkt: drei Buden am Tag, alle Chancen offen. Bezahlt wird das Urteil, der Einsatz ist freiwillig. */
import { cityHour } from './income';
import { FAIR } from './prices';
import { seeded } from './seed';
import { dayKey } from './time';
import type { BoothRound, CityState, CityWorld, Verdict } from './types';

export interface Win {
  /** Wofür es etwas gibt, z. B. „eine Sechs“. */
  readonly on: string;
  readonly num: number;
  readonly den: number;
  readonly factor: number;
}
export interface Booth {
  readonly id: string;
  readonly kind: string;
  readonly icon: string;
  readonly title: string;
  readonly game: string;
  readonly wins: readonly Win[];
}

type Variant = readonly (readonly [on: string, num: number, den: number, factor: number])[];
const booth = (kind: string, icon: string, title: string, game: string, variants: readonly Variant[]): readonly Booth[] =>
  variants.map((v, i) => ({ id: `${kind}-${i}`, kind, icon, title, game, wins: v.map(([on, num, den, factor]) => ({ on, num, den, factor })) }));

/** Alle Buden. Brüche stehen so da, wie man sie abzählt. */
export const BOOTHS: readonly Booth[] = [
  ...booth('wheel8', '🎡', 'Das kleine Rad', 'Ein Rad mit 8 gleich großen Feldern dreht sich einmal.', [
    [['ein goldenes Feld', 1, 8, 4], ['zwei blaue Felder', 2, 8, 1.5]],
    [['ein goldenes Feld', 1, 8, 5], ['zwei blaue Felder', 2, 8, 1.5]],
    [['drei rote Felder', 3, 8, 2.5]],
    [['zwei goldene Felder', 2, 8, 4.5]],
    [['vier rote Felder', 4, 8, 2]],
  ]),
  ...booth('wheel10', '🎯', 'Das große Rad', 'Ein Rad mit 10 gleich großen Feldern dreht sich einmal.', [
    [['ein goldenes Feld', 1, 10, 5], ['zwei blaue Felder', 2, 10, 2]],
    [['ein goldenes Feld', 1, 10, 6], ['zwei blaue Felder', 2, 10, 2]],
    [['ein goldenes Feld', 1, 10, 7], ['zwei blaue Felder', 2, 10, 2]],
    [['zwei goldene Felder', 2, 10, 4]],
    [['ein goldenes Feld', 1, 10, 4], ['drei blaue Felder', 3, 10, 2]],
    [['drei rote Felder', 3, 10, 4]],
  ]),
  ...booth('die', '🎲', 'Der Würfeltisch', 'Du wirfst einen Würfel.', [
    [['eine Sechs', 1, 6, 6]],
    [['eine Sechs', 1, 6, 5]],
    [['eine Sechs', 1, 6, 7]],
    [['eine Fünf oder Sechs', 2, 6, 2.5]],
    [['eine Fünf oder Sechs', 2, 6, 3]],
    [['eine Fünf oder Sechs', 2, 6, 3.5]],
    [['höchstens eine Vier', 4, 6, 1.5]],
    [['eine Primzahl (2, 3 oder 5)', 3, 6, 2.5]],
  ]),
  ...booth('dice', '🎲', 'Zwei Würfel', 'Du wirfst zwei Würfel gleichzeitig.', [
    [['Augensumme 7', 6, 36, 7]],
    [['Augensumme 7', 6, 36, 6]],
    [['Augensumme 7', 6, 36, 5]],
    [['einen Pasch', 6, 36, 6]],
    [['einen Pasch', 6, 36, 7]],
    [['Augensumme 2 oder 12', 2, 36, 15]],
    [['Augensumme 2 oder 12', 2, 36, 20]],
    [['mindestens eine Sechs', 11, 36, 3]],
    [['mindestens eine Sechs', 11, 36, 3.5]],
    [['mindestens Augensumme 10', 6, 36, 5]],
  ]),
  ...booth('coins', '🪙', 'Die drei Münzen', 'Drei Münzen fliegen gleichzeitig.', [
    [['dreimal Kopf', 1, 8, 8]],
    [['dreimal Kopf', 1, 8, 7]],
    [['dreimal Kopf', 1, 8, 9]],
    [['genau zweimal Kopf', 3, 8, 2.5]],
    [['genau zweimal Kopf', 3, 8, 3]],
    [['drei gleiche Seiten', 2, 8, 4]],
  ]),
  ...booth('urn', '🏺', 'Der Krug', 'Im Krug liegen 5 Kugeln, 2 davon sind rot. Du ziehst zwei, ohne Zurücklegen.', [
    [['beide rot', 2, 20, 10]],
    [['beide rot', 2, 20, 8]],
    [['beide rot', 2, 20, 12]],
    [['keine rote', 6, 20, 3]],
    [['keine rote', 6, 20, 4]],
  ]),
  ...booth('cards', '🃏', 'Der Kartentisch', 'Du ziehst eine Karte aus 32 Skatkarten.', [
    [['ein Ass', 4, 32, 8]],
    [['ein Ass', 4, 32, 7]],
    [['ein Ass', 4, 32, 9]],
    [['ein Herz', 8, 32, 4]],
    [['ein Herz', 8, 32, 3.5]],
    [['ein Bild (Bube, Dame, König)', 12, 32, 2.5]],
    [['ein Bild (Bube, Dame, König)', 12, 32, 3]],
  ]),
];

/** Was je eingesetzter Münze im Schnitt zurückkommt. Alle Nenner sind je Bude gleich, darum exakt vergleichbar. */
export const expected = (b: Booth): number => b.wins.reduce((s, w) => s + w.num * w.factor, 0) / b.wins[0]!.den;
export const verdictOf = (b: Booth): Verdict => {
  const top = b.wins.reduce((s, w) => s + w.num * w.factor, 0);
  const den = b.wins[0]!.den;
  return top < den ? 'bad' : top > den ? 'good' : 'fair';
};

/** Die drei Buden eines Tages: verschiedene Spiele, und nie dreimal dasselbe Urteil. */
export function boothsOf(now: number): readonly Booth[] {
  const rng = seeded(`fair/${dayKey(now)}`);
  const kinds = [...new Set(BOOTHS.map((b) => b.kind))];
  for (;;) {
    const day = rng.shuffle(kinds).slice(0, FAIR.booths).map((k) => rng.pick(BOOTHS.filter((b) => b.kind === k)));
    if (new Set(day.map(verdictOf)).size > 1) return day;
  }
}

const rounds = (city: CityState, now: number): Readonly<Record<string, BoothRound>> => (city.fair?.day === dayKey(now) ? city.fair.rounds : {});
export const roundOf = (city: CityState, booth: Booth, now: number): BoothRound | undefined => rounds(city, now)[booth.id];
/** Noch erlaubter Einsatz heute, in Stadtstunden. */
export const stakeLeft = (city: CityState, now: number): number => FAIR.stakeHours - Object.values(rounds(city, now)).reduce((s, r) => s + (r.result?.hours ?? 0), 0);
export const stakeCoins = (city: CityState, world: CityWorld, hours: number, now: number): number => Math.max(hours ? 1 : 0, Math.round(hours * cityHour(city, world, now)));

const put = (city: CityState, now: number, id: string, r: BoothRound): CityState => ({ ...city, fair: { day: dayKey(now), rounds: { ...rounds(city, now), [id]: r } } });

/** Urteil abgeben. Es zählt nur das erste; ob es stimmt, zeigt erst die Auflösung. */
export function judge(city: CityState, booth: Booth, verdict: Verdict, now: number): CityState {
  return roundOf(city, booth, now) || !boothsOf(now).some((b) => b.id === booth.id) ? city : put(city, now, booth.id, { verdict });
}

/** Auflösung: Lohn fürs richtige Urteil und, wer gesetzt hat, eine Runde. `roll` liegt in [0, 1). */
export function playBooth(city: CityState, world: CityWorld, booth: Booth, hours: number, roll: number, now: number): CityState {
  const r = roundOf(city, booth, now);
  const stake = stakeCoins(city, world, hours, now);
  if (!r || r.result || hours < 0 || hours > stakeLeft(city, now) || city.coins < stake) return city;
  const correct = r.verdict === verdictOf(booth);
  const wage = correct ? Math.max(1, Math.round(FAIR.wageHours * cityHour(city, world, now))) : 0;
  let at = roll * booth.wins[0]!.den;
  const hit = booth.wins.find((w) => (at -= w.num) < 0);
  const factor = stake ? (hit?.factor ?? 0) : 0;
  const won = Math.round(stake * factor);
  return put({ ...city, coins: city.coins - stake + won + wage }, now, booth.id, { ...r, result: { correct, wage, hours, stake, factor, won } });
}
