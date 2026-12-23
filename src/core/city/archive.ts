/** Miras Archiv: Schemata kaufen und benutzen, goldene Seiten. */
import { PRICES } from './prices';
import { SCHEMES, schemeById, schemesFor } from './schemes';
import { ms } from './time';
import type { CityState } from './types';

export const ownsScheme = (city: CityState | undefined, id: string): boolean => !!city && (schemeById(id)?.price === 0 || city.schemes?.[id] !== undefined);

export const schemePrice = (city: CityState, id: string): number => Math.round((schemeById(id)?.price ?? 0) * (city.sales?.includes(id) ? PRICES.schemeSale : 1));

export function buyScheme(city: CityState, id: string, now: number): CityState {
  const cost = schemePrice(city, id);
  if (!schemeById(id) || ownsScheme(city, id) || city.coins < cost) return city;
  return { ...city, coins: city.coins - cost, schemes: { ...city.schemes, [id]: ms(now) }, sales: (city.sales ?? []).filter((s) => s !== id) };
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
