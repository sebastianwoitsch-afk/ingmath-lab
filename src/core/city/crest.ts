/** Wappen der Viertel. Die Bedingungen stehen hier, verliehen wird als Meilenstein: Einmal verdient, bleibt es. */
import { schemesFor } from './schemes';
import type { CityState, CityWorld } from './types';

/** Viertel, deren Lernfeld schon ausgebaut ist. */
export const FIELD_DISTRICTS: readonly string[] = ['gr'];
export const hasCrest = (district: string): boolean => FIELD_DISTRICTS.includes(district);
/** So viele Skills mit großen Zahlen reichen für Bronze. */
export const BRONZE_SKILLS = 5;

export interface Crest {
  /** Skills des Viertels, bei denen große Zahlen geklappt haben. */
  readonly big: number;
  /** Geübte Skills mit Hilfe: bei wie vielen schon eine benutzt ist. */
  readonly helped: number;
  readonly helpable: number;
  readonly bronze: boolean;
  readonly silver: boolean;
}

export function crestOf(city: CityState, world: CityWorld, district: string): Crest {
  const mine = world.skills.filter((s) => s.district === district);
  const used = new Set([...Object.keys(world.field?.helps ?? {}), ...Object.keys(city.schemeUse ?? {})]);
  const big = mine.filter((s) => (world.field?.skills[s.id]?.big ?? 0) > 0).length;
  const withHelp = mine.filter((s) => world.daily(s.id) && schemesFor(s.id).length > 0);
  const helped = withHelp.filter((s) => schemesFor(s.id).some((x) => used.has(x.id))).length;
  // Silber braucht auch ein paar geübte Skills, sonst wäre es mit einem einzigen Haus geschenkt
  return { big, helped, helpable: withHelp.length, bronze: big >= BRONZE_SKILLS, silver: withHelp.length >= BRONZE_SKILLS && helped === withHelp.length };
}

export const crestLevel = (city: CityState | undefined, district: string): 'silver' | 'bronze' | undefined =>
  city?.milestones[`crest-${district}-silver`] !== undefined ? 'silver' : city?.milestones[`crest-${district}-bronze`] !== undefined ? 'bronze' : undefined;
