import type { Badge, Hero, HeroId, Roof, Seat, Style } from './types';

export const STYLES: readonly Style[] = ['dash', 'lob', 'guard'];
export const BADGES: readonly Badge[] = ['kettle', 'kite', 'drum', 'lantern'];

/** The style each style beats. */
export const BEATS: Readonly<Record<Style, Style>> = { dash: 'lob', lob: 'guard', guard: 'dash' };

/** Balance numbers. `npm run balance` checks them; docs/DESIGN.md explains them. */
export const TUNING = {
  base: 5,
  hotBonus: 1,
  counterBonus: 3,
  kettleBonus: 2,
  kiteBonus: 1,
  drumBonus: 2,
  homeBonus: 1,
} as const;

/** How many heroes are "hot" in each match. */
export const HOT_COUNT = 3;

/** The home bonus goes to the seat that does not have the last pick, on the last rooftop. */
export const HOME = { seat: 1, roof: 2 } as const satisfies { seat: Seat; roof: Roof };

/** The whole draft, in order: one ban each, then three picks each. */
export const DRAFT_ORDER: readonly { readonly seat: Seat; readonly kind: 'ban' | 'pick' }[] = [
  { seat: 0, kind: 'ban' },
  { seat: 1, kind: 'ban' },
  { seat: 0, kind: 'pick' },
  { seat: 1, kind: 'pick' },
  { seat: 1, kind: 'pick' },
  { seat: 0, kind: 'pick' },
  { seat: 1, kind: 'pick' },
  { seat: 0, kind: 'pick' },
];

/** One hero for every style and badge pair: rows share a style, columns share a badge. */
export const HEROES: readonly Hero[] = [
  { id: 'chai-comet', name: 'Chai Comet', style: 'dash', badge: 'kettle', line: 'Hot tea. No brakes.' },
  { id: 'patang-pip', name: 'Patang Pip', style: 'dash', badge: 'kite', line: 'Runs where the string goes.' },
  { id: 'tukka-tuk', name: 'Tukka Tuk', style: 'dash', badge: 'drum', line: 'Three wheels, one opinion.' },
  { id: 'moth-marjan', name: 'Moth Marjan', style: 'dash', badge: 'lantern', line: 'Straight at the light.' },
  { id: 'samovar-sid', name: 'Samovar Sid', style: 'lob', badge: 'kettle', line: 'Pours from two roofs away.' },
  { id: 'gusty-gul', name: 'Gusty Gul', style: 'lob', badge: 'kite', line: 'Throws it, wind does the rest.' },
  { id: 'boomla', name: 'Boomla', style: 'lob', badge: 'drum', line: 'You hear it, then it lands.' },
  { id: 'firefly-fizz', name: 'Firefly Fizz', style: 'lob', badge: 'lantern', line: 'Small sparks, long range.' },
  { id: 'auntie-ironlid', name: 'Auntie Ironlid', style: 'guard', badge: 'kettle', line: 'Nobody gets past the kitchen.' },
  { id: 'chacha-chhatri', name: 'Chacha Chhatri', style: 'guard', badge: 'kite', line: 'One umbrella, zero worries.' },
  { id: 'tabla-tortoise', name: 'Tabla Tortoise', style: 'guard', badge: 'drum', line: 'Slow beat. Hard shell.' },
  { id: 'wick-warden', name: 'Wick Warden', style: 'guard', badge: 'lantern', line: 'Keeps the light on.' },
];

const BY_ID = new Map<HeroId, Hero>(HEROES.map((h) => [h.id, h]));

export function hero(id: HeroId): Hero {
  const found = BY_ID.get(id);
  if (!found) throw new Error(`Unknown hero: ${id}`);
  return found;
}
