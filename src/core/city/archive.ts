/** Miras Archiv: Schemata kaufen und benutzen, goldene Seiten. */
import { schemeCut } from './bonus';
import { PRICES } from './prices';
import { SCHEMES, schemeById, schemesFor } from './schemes';
import { ms } from './time';
import type { CityState } from './types';

export const ownsScheme = (city: CityState | undefined, id: string): boolean => !!city && (schemeById(id)?.price === 0 || city.schemes?.[id] !== undefined);

/** Es gilt immer nur ein Rabatt je Schema: der bessere aus Rückschlag und Gutschein aus der Truhe. */
export const schemePrice = (city: CityState, id: string, voucher = 0): number =>
  Math.round((schemeById(id)?.price ?? 0) * (1 - schemeCut(city)) * Math.min(city.sales?.includes(id) ? PRICES.schemeSale : 1, 1 - voucher / 100));

/** Lohnt sich der Gutschein bei diesem Schema, oder ist das Angebot nach dem Rückschlag schon besser? */
export const voucherHelps = (city: CityState, id: string, voucher: number): boolean => voucher > 0 && schemePrice(city, id, voucher) < schemePrice(city, id);

export function buyScheme(city: CityState, id: string, now: number, voucher = 0): CityState {
  const owned = city.vouchers ?? [];
  const k = voucherHelps(city, id, voucher) ? owned.findIndex((v) => v.percent === voucher) : -1;
  const cost = schemePrice(city, id, k >= 0 ? voucher : 0);
  if (!schemeById(id) || ownsScheme(city, id) || city.coins < cost) return city;
  return { ...city, coins: city.coins - cost, ...(k >= 0 ? { vouchers: owned.filter((_, i) => i !== k) } : {}), schemes: { ...city.schemes, [id]: ms(now) }, sales: (city.sales ?? []).filter((s) => s !== id) };
}

/** Nach einem Rückschlag gibt es das passende Schema zum halben Preis. */
export function putOnSale(city: CityState, skillId: string): CityState {
  const open = schemesFor(skillId).filter((s) => !ownsScheme(city, s.id) && !city.sales?.includes(s.id));
  return open.length ? { ...city, sales: [...(city.sales ?? []), ...open.map((s) => s.id)] } : city;
}

/**
 * Nach jeder gelösten Aufgabe: Benutzte Schemata merken. Klappt ein Skill später ohne Schema
 * und ohne Hinweis, bekommt die Seite einen goldenen Rand.
 */
export function noteSchemes(city: CityState, skillId: string, used: readonly string[], free: boolean, now: number): CityState {
  let use = city.schemeUse ?? {};
  for (const id of used) {
    const old = use[id] ?? { skills: [] };
    if (!old.skills.includes(skillId)) use = { ...use, [id]: { ...old, skills: [...old.skills, skillId] } };
  }
  if (free && !used.length)
    for (const [id, u] of Object.entries(use)) if (!u.golden && u.skills.includes(skillId)) use = { ...use, [id]: { ...u, golden: ms(now) } };
  return use === city.schemeUse || (!city.schemeUse && !Object.keys(use).length) ? city : { ...city, schemeUse: use };
}

export const schemesInDistrict = (district: string) => SCHEMES.filter((s) => s.district === district);
