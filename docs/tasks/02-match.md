# Task 02: match scoring, timeline, explanation

Read `docs/DESIGN.md` ("Combos", "Match"). The match has no randomness: the same teams and hot heroes always give
the same result. A separate paper model checks your scores, so write this from the design document and do not look in `tools/`.

Create `src/core/match.ts`:

```ts
export type ReasonKind = 'hot' | 'counter' | 'kettle' | 'kite' | 'drum' | 'home' | 'blocked';
/** One bonus. `blocked` has 0 points: this hero would have countered, but the opponent's Dazzle stopped it. */
export interface Reason { readonly kind: ReasonKind; readonly points: number }
export interface Fighter { readonly hero: HeroId; readonly reasons: readonly Reason[]; readonly score: number }
export interface RoofResult {
  readonly roof: Roof;
  readonly fighters: readonly [Fighter, Fighter];   // by seat
  readonly winner: Seat | null;                     // null: tied
}
export interface MatchResult {
  readonly roofs: readonly [RoofResult, RoofResult, RoofResult];
  readonly roofsWon: readonly [number, number];
  readonly totals: readonly [number, number];
  readonly winner: Seat;
  readonly decidedBy: 'roofs' | 'total' | 'level';
}
export function comboOf(team: Team): Badge | null;
export function playMatch(teams: readonly [Team, Team], hot: readonly HeroId[]): MatchResult;
/** One plain sentence, at most 90 characters, that names a hero or combo of the winner and why it won. */
export function explain(result: MatchResult): string;
```

`score` is always `TUNING.base` plus the sum of the reasons' points.

Good `explain` results: "Boomla's counter on the middle roof decided it." / "Full Boil gave Player 2 the edge on
two roofs." Pick the biggest reason on a rooftop the winner took. If the winner took no rooftop, explain the level match.

Create `src/core/timeline.ts`:

```ts
export type TimelineEvent =
  | { readonly at: number; readonly type: 'roofStart'; readonly roof: Roof }
  | { readonly at: number; readonly type: 'reason'; readonly roof: Roof; readonly seat: Seat; readonly reason: Reason; readonly scoreAfter: number }
  | { readonly at: number; readonly type: 'roofEnd'; readonly roof: Roof; readonly winner: Seat | null }
  | { readonly at: number; readonly type: 'verdict'; readonly winner: Seat };
/** Events in time order. `at` is in ms from the start of the match. */
export function buildTimeline(result: MatchResult): TimelineEvent[];
```

- Rooftops play in order 0, 1, 2. Every reason appears once, between its rooftop's start and end.
- `scoreAfter` starts from `TUNING.base` and adds up, so the last one per fighter equals its final score.
- Reasons on one rooftop are at least 400 ms apart, so people can read them.
- The verdict comes between 22 and 26 seconds, leaving at least 4 seconds of `MATCH_MS` to celebrate.

Done when `npx vitest run tests/acceptance/02` and `npm run typecheck` pass.
