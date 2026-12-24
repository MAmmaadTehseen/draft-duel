# Task 05: screen flow, idle and attract logic

Read `docs/DESIGN.md` ("Around the match", "Draft") and `src/core/timing.ts`. Uses tasks 01, 02, 03 and 04.

Create `src/flow/flow.ts`, a pure state machine for the whole booth:

```ts
export type Screen = 'attract' | 'ready' | 'draft' | 'match' | 'name' | 'result';
export type FlowEvent = { readonly type: 'input'; readonly input: PlayerInput } | { readonly type: 'tick' };

export interface FlowState {
  readonly screen: Screen;
  readonly enteredAt: number;          // when this screen opened
  readonly lastInputAt: number;        // last input from either player
  readonly ready: readonly [boolean, boolean];
  readonly cursor: HeroId;             // draft cursor
  readonly turnEndsAt: number;         // draft only, otherwise 0
  readonly draft: DraftState | null;   // set in draft, match, name and result
  readonly result: MatchResult | null; // set in match, name and result
  readonly name: string;               // letters entered so far, the last one is being changed
  readonly savedName: string | null;   // set when the winner confirms a name; null again on the next draft
}
/** `seed` sets which heroes are hot. Each new draft must use a different set of random numbers. */
export function createFlow(now: number, seed: number): FlowState;
export function advance(state: FlowState, event: FlowEvent, now: number): FlowState;
```

You may add fields. `now` is always milliseconds on the caller's clock.

- **attract:** any confirm opens `ready` with that player already ready. Directions do nothing.
- **ready:** a player's confirm marks them ready. When both are, a new draft opens. `READY_IDLE_MS` without input returns to attract.
- **draft:** only the player whose turn it is can act. Directions move the cursor in the 3 row by 4 column grid
  (rows: `STYLES`, columns: `BADGES`) and stop at the edges. Confirm on a free hero plays the turn; on a taken hero it does nothing.
  A new turn sets `turnEndsAt` to `now + TURN_MS`. The cursor stays where it is between turns and starts on the first hero.
  At `turnEndsAt`, `autoChoice` plays the turn. After the last turn, `match` opens with the result already worked out.
  `DRAFT_IDLE_MS` without any input returns to attract. Input from the player who is waiting still counts as somebody being there.
- **match:** ends after `MATCH_MS`. Confirm from both players skips to the end (use `ready` for this). Then `name` opens.
- **name:** only the winner can act. `name` starts as "A". Up and down change the last letter and wrap around
  (up from A is B, down from A is Z). Right adds an "A", up to `MAX_NAME`. Left removes the last letter, but never the first one.
  Confirm saves if `isAllowedName(name)`, sets `savedName` and opens `result`; otherwise it does nothing.
  After `NAME_MS` on this screen, `result` opens with nothing saved.
- **result:** any confirm opens `ready` with that player already ready. `RESULT_IDLE_MS` without input returns to attract,
  counted from when this screen opened or from the last input, whichever is later. People who only watched still get to read it.
- Returning to attract clears `draft`, `result`, `name`, `savedName` and `ready`.
- A tick that changes nothing returns the same state object, so the UI can skip drawing.
- The caller ticks every frame, but a laptop may sleep: one late tick must never crash or skip more than one turn.

Done when `npx vitest run tests/acceptance/05` and `npm run typecheck` pass.
