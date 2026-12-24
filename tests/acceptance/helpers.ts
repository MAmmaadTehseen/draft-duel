import { HEROES } from '../../src/core/heroes';
import type { HeroId, Team } from '../../src/core/types';

export const ALL: readonly HeroId[] = HEROES.map((h) => h.id);

/** Small seeded generator for the tests, independent of src/core/rng.ts. */
export function testRng(seed: number): () => number {
  let x = seed || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) / 4294967296;
  };
}

export function shuffled(rng: () => number): HeroId[] {
  const list = [...ALL];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [list[i], list[j]] = [list[j]!, list[i]!];
  }
  return list;
}

/** Two random teams without shared heroes, plus three hot heroes. */
export function randomMatch(rng: () => number): { teams: [Team, Team]; hot: HeroId[] } {
  const h = shuffled(rng);
  return {
    teams: [[h[0]!, h[1]!, h[2]!], [h[3]!, h[4]!, h[5]!]],
    hot: shuffled(rng).slice(0, 3),
  };
}
