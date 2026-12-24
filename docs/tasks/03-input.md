# Task 03: keyboard and gamepad input

Read `docs/DESIGN.md` ("Controls").

Create `src/input/types.ts`:

```ts
export type Action = 'up' | 'down' | 'left' | 'right' | 'confirm';
export interface PlayerInput { readonly seat: Seat; readonly action: Action }
```

Create `src/input/keyboard.ts`:

```ts
/** `code` is KeyboardEvent.code, so it works on any keyboard layout. Null for keys the game does not use. */
export function keyToInput(code: string): PlayerInput | null;
```

Create `src/input/gamepad.ts`:

```ts
/** The parts of Gamepad this module reads. */
export interface PadLike {
  readonly index: number;
  readonly connected: boolean;
  readonly buttons: readonly { readonly pressed: boolean }[];
  readonly axes: readonly number[];
}
/** Call `read` once per frame with navigator.getGamepads(). It returns only new presses. */
export function createGamepadReader(): { read(pads: readonly (PadLike | null)[]): PlayerInput[] };
```

- Standard mapping: button 0 confirms, buttons 12, 13, 14, 15 are up, down, left, right. Axes 0 and 1 are the left stick.
- The connected pad with the lowest index is seat 0, the next one is seat 1. Ignore any others.
- Holding a button or the stick gives one input only. The stick counts as pushed past 0.6 and as released below 0.35,
  so a shaky stick does not repeat. Only the stronger axis counts.
- If a pad unplugs and returns, a button that is already held must not fire until it is released once.
- A button already held the first time a pad is seen does not fire either.

Done when `npx vitest run tests/acceptance/03` and `npm run typecheck` pass.
