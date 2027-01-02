/** Meilensteine: klein, früh, immer drei in Sicht. */
import { caughtCount } from './creatures';
import { chainOf, weatherOf } from './income';
import { GIANTS } from './bestiary';
import { crestOf } from './crest';
import { PRICES } from './prices';
import { ms } from './time';
import type { CityState, CityWorld } from './types';

export interface MilestoneContext {
  readonly city: CityState;
  readonly world: CityWorld;
  readonly now: number;
  /** Gerade wurde eine Etappe geschafft. */
  readonly stageDone: boolean;
}

export interface Milestone {
  readonly id: string;
  readonly title: string;
  readonly reward: string;
  readonly coins?: number;
  reached(c: MilestoneContext): boolean;
}

const clearHouses = ({ city, world, now }: MilestoneContext): number => Object.keys(city.houses).filter((id) => world.daily(id) && weatherOf(world, id, now) !== 'fog').length;

const laneAtThree = ({ city, world }: MilestoneContext): boolean => {
  const lanes = new Map<string, number[]>();
  for (const s of world.skills) if (world.learning(s.id)) lanes.set(s.lane, [...(lanes.get(s.lane) ?? []), city.houses[s.id]?.level ?? 0]);
  return [...lanes.values()].some((levels) => levels.every((l) => l >= 3));
};

const chainComplete = ({ city, world, now }: MilestoneContext): boolean =>
  world.skills.some((s) => city.houses[s.id] && world.daily(s.id) && s.prerequisites.some((p) => city.houses[p]) && weatherOf(world, s.id, now) !== 'fog' && chainOf(city, world, s.id, now).state === 'ok');

const age = (n: number, title: string, reward: string): Milestone => ({ id: `age-${n}`, title, reward, reached: ({ city }) => city.age >= n });

export const MILESTONES: readonly Milestone[] = [
  { id: 'first-house', title: 'Das erste Gebäude steht', reward: 'Brunnen auf dem Platz', reached: ({ city }) => Object.keys(city.houses).length > 0 },
  { id: 'first-stage', title: 'Die erste Etappe ist geschafft', reward: `${PRICES.milestoneFirstStage} Münzen`, coins: PRICES.milestoneFirstStage, reached: ({ stageDone }) => stageDone },
  { id: 'five-clear', title: '5 Gebäude sind nebelfrei', reward: 'Straßenlaternen', reached: (c) => clearHouses(c) >= 5 },
  { id: 'first-chain', title: 'Eine Lieferkette ist komplett nebelfrei', reward: 'Fuhrwerke fahren durch die Stadt', reached: chainComplete },
  { id: 'first-creature', title: 'Das erste Nebelwesen ist gefangen', reward: 'Fangnetz am Rathaus', reached: ({ city }) => caughtCount(city) >= 1 },
  { id: 'first-scheme', title: 'Das erste Rechenschema ist benutzt', reward: 'Miras Leselampe', reached: ({ city }) => Object.keys(city.schemeUse ?? {}).length > 0 },
  age(1, 'Griechenland erreicht', 'Rathaus als Säulenhof und 2 Blaupausen'),
  { id: 'first-pennant', title: 'Vier Übungstage in einer Woche', reward: 'ein Wimpel am Rathaus', reached: ({ city }) => city.pennants > 0 },
  { id: 'lane-three', title: 'Eine ganze Gasse steht auf Stufe 3', reward: 'Bäume und Pflaster', reached: laneAtThree },
  { id: 'rebuilt', title: 'Ein Rückschlag ist wieder aufgebaut', reward: 'Balduins Helm', reached: ({ city }) => (city.rebuilt ?? 0) > 0 },
  { id: 'inspection', title: 'Eine Große Inspektion bis zum Ende durchgehalten', reward: 'Ehrenplakette am Rathaus', reached: ({ city }) => (city.inspection?.count ?? 0) > 0 },
  { id: 'big-project', title: 'Das erste Großprojekt ist fertig', reward: 'Richtkranz am Rathaus', reached: ({ city }) => (city.bigDone ?? 0) > 0 },
  { id: 'golden-page', title: 'Ohne das Schema geschafft, das du früher brauchtest', reward: 'goldene Seite im Archiv', reached: ({ city }) => Object.values(city.schemeUse ?? {}).some((u) => u.golden) },
  { id: 'ten-creatures', title: '10 Nebelwesen sind gefangen', reward: 'Statue „Der Wurzelspalter“', reached: ({ city }) => caughtCount(city) >= 10 },
  age(2, 'Bagdad erreicht', 'Rathaus als Kuppelbau und 2 Blaupausen'),
  age(3, 'Aufklärung erreicht', 'Bürgerhaus mit Uhrturm und 2 Blaupausen'),
  age(4, 'Industriezeit erreicht', 'Rathaus als Backsteinbau und 2 Blaupausen'),
  age(5, 'Computerzeit erreicht', 'Rathaus als Glasbau und 2 Blaupausen'),
  { id: 'crest-gr-bronze', title: 'Altstadt: Wappen in Bronze', reward: 'Banner in Bronze am Wahrzeichen der Altstadt', reached: ({ city, world }) => crestOf(city, world, 'gr').bronze },
  { id: 'crest-gr-silver', title: 'Altstadt: Wappen in Silber', reward: 'Banner in Silber am Wahrzeichen der Altstadt', reached: ({ city, world }) => crestOf(city, world, 'gr').silver },
  { id: 'giants', title: 'Alle fünf Riesen sind gefangen', reward: 'Denkmal der Riesen in der Altstadt', reached: ({ city }) => GIANTS.every((id) => city.creatures?.[id]?.caught) },
];

export const milestoneById = (id: string): Milestone | undefined => MILESTONES.find((m) => m.id === id);

/** Prüft alle offenen Meilensteine und zahlt ihre Belohnung aus. */
export function checkMilestones(city: CityState, world: CityWorld, now: number, stageDone = false): { readonly city: CityState; readonly reached: readonly Milestone[] } {
  const reached = MILESTONES.filter((m) => city.milestones[m.id] === undefined && m.reached({ city, world, now, stageDone }));
  if (!reached.length) return { city, reached };
  return {
    reached,
    city: {
      ...city,
      coins: city.coins + reached.reduce((s, m) => s + (m.coins ?? 0), 0),
      milestones: { ...city.milestones, ...Object.fromEntries(reached.map((m) => [m.id, ms(now)])) },
    },
  };
}

export const nextMilestones = (city: CityState, count = 3): readonly Milestone[] => MILESTONES.filter((m) => city.milestones[m.id] === undefined).slice(0, count);
