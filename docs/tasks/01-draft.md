# Task 01: draft rules and turn flow

Read `docs/DESIGN.md` ("Draft", "Hot heroes") and `src/core/heroes.ts` (`DRAFT_ORDER`, `HOT_COUNT`).

Create `src/core/rng.ts`:

```ts
/** Seeded random numbers from 0 up to but not including 1. The same seed gives the same sequence. */
export function createRng(seed: number): () => number;
/** HOT_COUNT different heroes. */
export function pickHot(rng: () => number): HeroId[];
```

Create `src/core/draft.ts`:

```ts
export interface DraftState {
  /** Index into DRAFT_ORDER. Equals DRAFT_ORDER.length when the draft is over. */
  readonly step: number;
  readonly hot: readonly HeroId[];
  readonly bans: readonly [HeroId | null, HeroId | null];            // by seat
  readonly picks: readonly [readonly HeroId[], readonly HeroId[]];   // by seat, in rooftop order
}
export function createDraft(hot: readonly HeroId[]): DraftState;
export function currentTurn(state: DraftState): { seat: Seat; kind: 'ban' | 'pick' } | null;   // null when over
export function isFree(state: DraftState, id: HeroId): boolean;
/** Plays the current turn. Returns the same object unchanged if the hero is taken or the draft is over. */
export function choose(state: DraftState, id: HeroId): DraftState;
/** What the timer takes: `cursor` if it is free, otherwise the first free hero in HEROES order. */
export function autoChoice(state: DraftState, cursor: HeroId): HeroId;
/** Both teams once the draft is over, otherwise null. */
export function teams(state: DraftState): readonly [Team, Team] | null;
```

State is never changed in place.

Done when `npx vitest run tests/acceptance/01` and `npm run typecheck` pass.
