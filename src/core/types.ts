/** Shared contracts. Every module in src/ builds on these; change them only on purpose. */

/** Dash beats Lob, Lob beats Guard, Guard beats Dash. */
export type Style = 'dash' | 'lob' | 'guard';

/** Two or more heroes with the same badge on one team switch on that badge's combo. */
export type Badge = 'kettle' | 'kite' | 'drum' | 'lantern';

export type HeroId =
  | 'chai-comet' | 'patang-pip' | 'tukka-tuk' | 'moth-marjan'
  | 'samovar-sid' | 'gusty-gul' | 'boomla' | 'firefly-fizz'
  | 'auntie-ironlid' | 'chacha-chhatri' | 'tabla-tortoise' | 'wick-warden';

export interface Hero {
  readonly id: HeroId;
  readonly name: string;
  readonly style: Style;
  readonly badge: Badge;
  /** One short, spoken-style line for the card. */
  readonly line: string;
}

/** Seat 0 sits on the left and acts first. Seat 1 sits on the right. */
export type Seat = 0 | 1;

/** Rooftop index: 0 left, 1 middle, 2 right. A player's nth pick stands on rooftop n. */
export type Roof = 0 | 1 | 2;

export type Team = readonly [HeroId, HeroId, HeroId];
