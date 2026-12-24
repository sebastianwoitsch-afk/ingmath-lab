/** Bank: fester Zins oder Zinseszins, freie Laufzeit, immer nur eine Anlage. */
import { cityHour } from './income';
import { BANK, HOUR_MS } from './prices';
import { ms } from './time';
import type { CityState, CityWorld, Deposit } from './types';

const DAY = 24 * HOUR_MS;

/** Auszahlung am Ende der Laufzeit. */
export const payout = (kind: Deposit['kind'], amount: number, days: number): number => Math.round(amount * (kind === 'fixed' ? 1 + BANK.fixed * days : (1 + BANK.compound) ** days));

/** Höchstens der Verdienst von 48 Stunden, und nicht mehr, als da ist. */
export const depositMax = (city: CityState, world: CityWorld, now: number): number => Math.floor(Math.min(city.coins, BANK.maxHours * cityHour(city, world, now)));

export const depositEnd = (d: Deposit): number => d.start + d.days * DAY;
export const isMature = (d: Deposit, now: number): boolean => now >= depositEnd(d);

export function deposit(city: CityState, world: CityWorld, kind: Deposit['kind'], amount: number, days: number, now: number): CityState {
  const ok = Number.isInteger(amount) && Number.isInteger(days) && amount >= 1 && days >= 1 && days <= BANK.maxDays && amount <= depositMax(city, world, now);
  return city.bank || !ok ? city : { ...city, coins: city.coins - amount, bank: { kind, amount, days, start: ms(now) } };
}

/** Abheben: am Ende mit Zinsen, vorher nur der Einsatz. */
export function withdraw(city: CityState, now: number): { readonly city: CityState; readonly coins: number; readonly interest: number } {
  const { bank: d, ...rest } = city;
  if (!d) return { city, coins: 0, interest: 0 };
  const coins = isMature(d, now) ? payout(d.kind, d.amount, d.days) : d.amount;
  return { city: { ...rest, coins: rest.coins + coins }, coins, interest: coins - d.amount };
}
