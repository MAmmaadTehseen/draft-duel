/** Plays many drafts between simple computer players and counts what happens. */
import { BADGES, DRAFT_ORDER, HEROES, HOT_COUNT } from '../../src/core/heroes';
import type { Badge, HeroId, Seat, Team } from '../../src/core/types';
import { comboOf, paperMatch } from './model';

/** random: any legal hero. careful: tries every option against random finishes, keeps the best. */
export type Player = 'random' | 'careful';
type Rng = () => number;

export interface Report {
  games: number;
  /** Share of games won by seat 0, which drafts first. */
  firstSeatWins: number;
  heroWinRate: Record<HeroId, number>;
  heroPickRate: Record<HeroId, number>;
  /** Win rate of teams with this combo ("none": no combo). */
  comboWinRate: Record<Badge | 'none', number>;
  comboShare: Record<Badge | 'none', number>;
  tiedRoofs: number;
  sweeps: number;
}

export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ROLLOUTS = 24;
const ALL: readonly HeroId[] = HEROES.map((h) => h.id);

function takeRandom(from: HeroId[], rng: Rng): HeroId {
  return from.splice(Math.floor(rng() * from.length), 1)[0]!;
}

/** Finishes the draft from `step` with random moves and returns the winner. */
function randomFinish(step: number, free: HeroId[], teams: HeroId[][], hot: HeroId[], rng: Rng): Seat {
  for (const turn of DRAFT_ORDER.slice(step)) {
    const id = takeRandom(free, rng);
    if (turn.kind === 'pick') teams[turn.seat]!.push(id);
  }
  return paperMatch(teams as unknown as [Team, Team], hot).winner;
}

function carefulChoice(step: number, free: readonly HeroId[], teams: HeroId[][], hot: HeroId[], rng: Rng): HeroId {
  const { seat, kind } = DRAFT_ORDER[step]!;
  let best = free[0]!;
  let bestWins = -1;
  for (const option of free) {
    let wins = rng() * 0.5; // breaks ties at random
    for (let i = 0; i < ROLLOUTS; i++) {
      const next = teams.map((t) => [...t]);
      if (kind === 'pick') next[seat]!.push(option);
      if (randomFinish(step + 1, free.filter((h) => h !== option), next, hot, rng) === seat) wins++;
    }
    if (wins > bestWins) [best, bestWins] = [option, wins];
  }
  return best;
}

export function simulate(players: readonly [Player, Player], games: number, seed: number): Report {
  const rng = seededRng(seed);
  const zero = <K extends string>(keys: readonly K[]) => Object.fromEntries(keys.map((k) => [k, 0])) as Record<K, number>;
  const comboKeys = [...BADGES, 'none'] as const;
  const picks = zero(ALL), wins = zero(ALL), comboSeen = zero(comboKeys), comboWins = zero(comboKeys);
  let first = 0, tied = 0, sweeps = 0;

  for (let g = 0; g < games; g++) {
    const pool = [...ALL];
    const hot = Array.from({ length: HOT_COUNT }, () => takeRandom(pool, rng));
    let free = [...ALL];
    const teams: HeroId[][] = [[], []];
    DRAFT_ORDER.forEach(({ seat, kind }, step) => {
      const id = players[seat] === 'careful'
        ? carefulChoice(step, free, teams, hot, rng)
        : free[Math.floor(rng() * free.length)]!;
      free = free.filter((h) => h !== id);
      if (kind === 'pick') teams[seat]!.push(id);
    });

    const result = paperMatch(teams as unknown as [Team, Team], hot);
    if (result.winner === 0) first++;
    tied += result.roofWinners.filter((w) => w === null).length;
    if (result.roofWinners.every((w) => w === result.winner)) sweeps++;
    for (const seat of [0, 1] as const) {
      const won = result.winner === seat ? 1 : 0;
      for (const id of teams[seat]!) { picks[id]++; wins[id] += won; }
      const combo = comboOf(teams[seat] as unknown as Team) ?? 'none';
      comboSeen[combo]++;
      comboWins[combo] += won;
    }
  }

  const rate = <K extends string>(a: Record<K, number>, by: (k: K) => number) =>
    Object.fromEntries((Object.keys(a) as K[]).map((k) => [k, a[k] / Math.max(1, by(k))])) as Record<K, number>;
  return {
    games,
    firstSeatWins: first / games,
    heroWinRate: rate(wins, (k) => picks[k]),
    heroPickRate: rate(picks, () => games),
    comboWinRate: rate(comboWins, (k) => comboSeen[k]),
    comboShare: rate(comboSeen, () => games * 2),
    tiedRoofs: tied / games,
    sweeps: sweeps / games,
  };
}
