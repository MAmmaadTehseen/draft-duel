import { HEROES, HOT_COUNT } from './heroes';
import type { HeroId } from './types';

/** Seeded random numbers from 0 up to but not including 1. The same seed gives the same sequence. */
export function createRng(seed: number): () => number {
  let value = seed >>> 0;

  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let next = value;
    next = Math.imul(next ^ (next >>> 15), next | 1);
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61);
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}

/** HOT_COUNT different heroes. */
export function pickHot(rng: () => number): HeroId[] {
  const heroes = HEROES.map(({ id }) => id);

  for (let index = 0; index < HOT_COUNT; index++) {
    const selectedIndex = index + Math.floor(rng() * (heroes.length - index));
    const selected = heroes[index]!;
    heroes[index] = heroes[selectedIndex]!;
    heroes[selectedIndex] = selected;
  }

  return heroes.slice(0, HOT_COUNT);
}