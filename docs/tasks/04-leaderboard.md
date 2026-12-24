# Task 04: leaderboard

Create `src/core/leaderboard.ts`:

```ts
export interface Entry { readonly name: string; readonly wins: number; readonly lastWinAt: number }
export type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export const MIN_NAME = 3;
export const MAX_NAME = 6;
/** True for 3 to 6 letters A to Z that are fit for a public screen. */
export function isAllowedName(name: string): boolean;

export interface Leaderboard {
  /** Adds one win. Returns false, and stores nothing, if the name is not allowed. */
  recordWin(name: string, now: number): boolean;
  /** Most wins first. For equal wins, whoever got there first. */
  top(count: number): readonly Entry[];
  clear(): void;
}
export function createLeaderboard(store: Store): Leaderboard;
```

- Names are stored in upper case, so "ali" and "ALI" are one player.
- The screen is public: keep a short list of common English swear words and slurs in the module and reject a name that contains one.
- Everything lives under the single key `draft-duel.leaderboard`.
- Broken or unexpected stored data counts as an empty board. If the store throws on read or write (private mode, full
  disk), the board keeps working in memory and does not throw.
- Store only the fields of `Entry`.

Done when `npx vitest run tests/acceptance/04` and `npm run typecheck` pass.
