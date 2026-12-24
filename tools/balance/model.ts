/**
 * Design model: the scoring rules of docs/DESIGN.md on paper, used to tune the hero table.
 * The game does not use this file. The game's own scoring lives in src/core/match.ts and is
 * written separately, so that comparing the two catches mistakes in either.
 */
import { BEATS, HOME, TUNING, hero } from '../../src/core/heroes';
import type { Badge, HeroId, Roof, Seat, Team } from '../../src/core/types';

export type RoofScore = [number, number];

export interface PaperResult {
  scores: [RoofScore, RoofScore, RoofScore];
  /** null: tied rooftop, counts for nobody. */
  roofWinners: (Seat | null)[];
  winner: Seat;
}

/** The badge that two or more of the team share. Three picks can hold at most one such badge. */
export function comboOf(team: Team): Badge | null {
  const [a, b, c] = team.map((id) => hero(id).badge) as [Badge, Badge, Badge];
  if (a === b || a === c) return a;
  return b === c ? b : null;
}

function paperScore(teams: readonly [Team, Team], seat: Seat, roof: Roof, hot: readonly HeroId[]): number {
  const own = teams[seat];
  const enemy = teams[seat === 0 ? 1 : 0];
  const me = hero(own[roof]);
  const foe = hero(enemy[roof]);
  const combo = comboOf(own);
  const foeCannotBeCountered = comboOf(enemy) === 'lantern' && foe.badge === 'lantern';

  let score = TUNING.base;
  if (hot.includes(me.id)) score += TUNING.hotBonus;
  if (BEATS[me.style] === foe.style && !foeCannotBeCountered) score += TUNING.counterBonus;
  if (combo === 'kettle' && me.badge === 'kettle') score += TUNING.kettleBonus;
  if (combo === 'kite') score += TUNING.kiteBonus;
  if (combo === 'drum' && roof === 2) score += TUNING.drumBonus;
  if (HOME.seat === seat && HOME.roof === roof) score += TUNING.homeBonus;
  return score;
}

/** Most rooftops wins; if level, the higher total; if still level, seat 0, which has no home bonus. */
export function paperMatch(teams: readonly [Team, Team], hot: readonly HeroId[]): PaperResult {
  const scores = ([0, 1, 2] as const).map((roof): RoofScore => [
    paperScore(teams, 0, roof, hot),
    paperScore(teams, 1, roof, hot),
  ]) as PaperResult['scores'];
  const roofWinners = scores.map(([a, b]): Seat | null => (a === b ? null : a > b ? 0 : 1));

  const roofLead = roofWinners.filter((w) => w === 0).length - roofWinners.filter((w) => w === 1).length;
  const totalLead = scores.reduce((sum, [a, b]) => sum + a - b, 0);
  const lead = roofLead || totalLead;
  return { scores, roofWinners, winner: lead >= 0 ? 0 : 1 };
}
