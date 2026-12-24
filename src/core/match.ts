import { BEATS, HOME, TUNING, hero } from './heroes';
import type { Badge, HeroId, Roof, Seat, Team } from './types';

export type ReasonKind = 'hot' | 'counter' | 'kettle' | 'kite' | 'drum' | 'home' | 'blocked';

/** One bonus. `blocked` has 0 points: this hero would have countered, but the opponent's Dazzle stopped it. */
export interface Reason { readonly kind: ReasonKind; readonly points: number }
export interface Fighter { readonly hero: HeroId; readonly reasons: readonly Reason[]; readonly score: number }
export interface RoofResult {
  readonly roof: Roof;
  readonly fighters: readonly [Fighter, Fighter];
  readonly winner: Seat | null;
}
export interface MatchResult {
  readonly roofs: readonly [RoofResult, RoofResult, RoofResult];
  readonly roofsWon: readonly [number, number];
  readonly totals: readonly [number, number];
  readonly winner: Seat;
  readonly decidedBy: 'roofs' | 'total' | 'level';
}

const COMBO_NAMES: Readonly<Record<Badge, string>> = {
  kettle: 'Full Boil',
  kite: 'Tailwind',
  drum: 'Drumroll',
  lantern: 'Dazzle',
};

const ROOF_NAMES = ['left', 'middle', 'right'] as const;

export function comboOf(team: Team): Badge | null {
  const counts = new Map<Badge, number>();
  for (const id of team) {
    const badge = hero(id).badge;
    const count = (counts.get(badge) ?? 0) + 1;
    if (count === 2) return badge;
    counts.set(badge, count);
  }
  return null;
}

function fighterReasons(
  id: HeroId,
  opponentId: HeroId,
  teamCombo: Badge | null,
  opponentCombo: Badge | null,
  seat: Seat,
  roof: Roof,
  hot: readonly HeroId[],
): Reason[] {
  const ownHero = hero(id);
  const opponent = hero(opponentId);
  const reasons: Reason[] = [];

  if (hot.includes(id)) reasons.push({ kind: 'hot', points: TUNING.hotBonus });

  if (BEATS[ownHero.style] === opponent.style) {
    const blocked = opponentCombo === 'lantern' && opponent.badge === 'lantern';
    reasons.push(blocked
      ? { kind: 'blocked', points: 0 }
      : { kind: 'counter', points: TUNING.counterBonus });
  }

  if (teamCombo === 'kettle' && ownHero.badge === 'kettle') {
    reasons.push({ kind: 'kettle', points: TUNING.kettleBonus });
  } else if (teamCombo === 'kite') {
    reasons.push({ kind: 'kite', points: TUNING.kiteBonus });
  } else if (teamCombo === 'drum' && roof === 2) {
    reasons.push({ kind: 'drum', points: TUNING.drumBonus });
  }

  if (seat === HOME.seat && roof === HOME.roof) {
    reasons.push({ kind: 'home', points: TUNING.homeBonus });
  }

  return reasons;
}

function makeFighter(
  id: HeroId,
  opponentId: HeroId,
  teamCombo: Badge | null,
  opponentCombo: Badge | null,
  seat: Seat,
  roof: Roof,
  hot: readonly HeroId[],
): Fighter {
  const reasons = fighterReasons(id, opponentId, teamCombo, opponentCombo, seat, roof, hot);
  return {
    hero: id,
    reasons,
    score: TUNING.base + reasons.reduce((total, reason) => total + reason.points, 0),
  };
}

function playRoof(
  roof: Roof,
  teams: readonly [Team, Team],
  combos: readonly [Badge | null, Badge | null],
  hot: readonly HeroId[],
): RoofResult {
  const fighters: [Fighter, Fighter] = [
    makeFighter(teams[0][roof], teams[1][roof], combos[0], combos[1], 0, roof, hot),
    makeFighter(teams[1][roof], teams[0][roof], combos[1], combos[0], 1, roof, hot),
  ];
  const winner = fighters[0].score === fighters[1].score
    ? null
    : fighters[0].score > fighters[1].score ? 0 : 1;
  return { roof, fighters, winner };
}

export function playMatch(teams: readonly [Team, Team], hot: readonly HeroId[]): MatchResult {
  const combos: readonly [Badge | null, Badge | null] = [comboOf(teams[0]), comboOf(teams[1])];
  const roofs: [RoofResult, RoofResult, RoofResult] = [
    playRoof(0, teams, combos, hot),
    playRoof(1, teams, combos, hot),
    playRoof(2, teams, combos, hot),
  ];
  const roofsWon: [number, number] = [0, 0];
  const totals: [number, number] = [0, 0];

  for (const roof of roofs) {
    if (roof.winner !== null) roofsWon[roof.winner] += 1;
    totals[0] += roof.fighters[0].score;
    totals[1] += roof.fighters[1].score;
  }

  if (roofsWon[0] !== roofsWon[1]) {
    const winner: Seat = roofsWon[0] > roofsWon[1] ? 0 : 1;
    return { roofs, roofsWon, totals, winner, decidedBy: 'roofs' };
  }
  if (totals[0] !== totals[1]) {
    const winner: Seat = totals[0] > totals[1] ? 0 : 1;
    return { roofs, roofsWon, totals, winner, decidedBy: 'total' };
  }
  return { roofs, roofsWon, totals, winner: 0, decidedBy: 'level' };
}

function teamsFromResult(result: MatchResult): readonly [Team, Team] {
  return [
    [
      result.roofs[0].fighters[0].hero,
      result.roofs[1].fighters[0].hero,
      result.roofs[2].fighters[0].hero,
    ],
    [
      result.roofs[0].fighters[1].hero,
      result.roofs[1].fighters[1].hero,
      result.roofs[2].fighters[1].hero,
    ],
  ];
}

function reasonText(reason: ReasonKind): string {
  switch (reason) {
    case 'hot': return 'hot bonus';
    case 'counter': return 'counter';
    case 'kettle': return 'Full Boil';
    case 'kite': return 'Tailwind';
    case 'drum': return 'Drumroll';
    case 'home': return 'home bonus';
    case 'blocked': return 'blocked counter';
  }
}

export function explain(result: MatchResult): string {
  const winner = result.winner;
  const wonRoof = result.roofs.find((roof) => roof.winner === winner);

  if (wonRoof) {
    const best = result.roofs
      .filter((roof) => roof.winner === winner)
      .flatMap((roof) => roof.fighters[winner].reasons
        .filter((reason) => reason.points > 0)
        .map((reason) => ({ roof, reason })))
      .reduce<{ roof: RoofResult; reason: Reason } | null>(
        (current, candidate) => !current || candidate.reason.points > current.reason.points ? candidate : current,
        null,
      );

    if (best) {
      const { roof, reason } = best;
      if (reason.kind === 'kettle' || reason.kind === 'kite' || reason.kind === 'drum') {
        return `${reasonText(reason.kind)} gave Player ${winner + 1} the edge on the ${ROOF_NAMES[roof.roof]} roof.`;
      }
      const name = hero(roof.fighters[winner].hero).name;
      return `${name}'s ${reasonText(reason.kind)} on the ${ROOF_NAMES[roof.roof]} roof decided it.`;
    }
  }

  const teams = teamsFromResult(result);
  const combo = comboOf(teams[winner]);
  if (combo) {
    const name = COMBO_NAMES[combo];
    return result.decidedBy === 'total'
      ? `${name} helped Player ${winner + 1} win the level match on total score.`
      : `${name} backed Player 1 in the level match; the final tie-break went to P1.`;
  }

  const strongest = result.roofs
    .flatMap((roof) => roof.fighters[winner].reasons
      .filter((reason) => reason.points > 0)
      .map((reason) => ({ roof, reason })))
    .reduce<{ roof: RoofResult; reason: Reason } | null>(
      (current, candidate) => !current || candidate.reason.points > current.reason.points ? candidate : current,
      null,
    );

  if (strongest && result.decidedBy === 'total') {
    const name = hero(strongest.roof.fighters[winner].hero).name;
    return `${name}'s ${reasonText(strongest.reason.kind)} helped Player ${winner + 1} win on total score.`;
  }

  const name = hero(teams[winner][0]).name;
  return `Player 1 won the level match on the final tie-break, with ${name} on the team.`;
}