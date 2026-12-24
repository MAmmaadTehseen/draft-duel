# Task 06: app shell and draft screen

Read `docs/DESIGN.md` fully. Uses `src/flow/flow.ts`. Build the shell first, then the draft screen.

**Shell, `src/main.ts`:** one `requestAnimationFrame` loop reads pads and ticks the flow. Key presses go through `keyToInput`
(ignore `event.repeat`, and call `preventDefault` for keys the game uses). Draw only when the state object changes, except for timers.
When `savedName` becomes set, record the win once. Ctrl+Shift+Backspace clears the leaderboard
and redraws the screen at once.
Two query parameters for tests and demos: `?seed=5` sets the seed, `?speed=20` makes the game clock run 20 times faster.
Without `seed`, use the current time.

**Styles, `src/ui/styles.css`:** CSS variables for the palette in the design document. The stage fills a 16:9 area and
scales to any window from 1280x720 upward, with no scroll bars. Style shapes (arrow, arc, block) and badge symbols are SVG.

**Draft screen, `src/ui/draftScreen.ts`:**

- Centre: the 3 by 4 grid. Row headers show the style's shape and what it beats. Column headers show the badge and its combo effect in a few words.
- Each card: simple portrait (plain shapes for now, task 10 improves them), name, style shape, badge, and a glow plus the word HOT if hot.
- Taken heroes are dimmed and marked with who took them, or "Banned".
- Left and right: each player's three rooftop slots, their ban, and their active combo. P2's last slot says "Home +1".
- Top: whose turn, "Ban" or "Pick", which rooftop it is for, and a shrinking timer bar with seconds.
- While a player picks for a rooftop where the opponent already stands, mark every free hero that counters that opponent.
- It must be obvious from three metres whose turn it is.

**Hooks the tests use:** on `#app`, `data-screen` holds the current screen name. `data-testid="turn"` has `data-seat` and `data-kind`.
Each card is `data-testid="hero-<id>"` with `data-state` = `free`, `banned`, `p1` or `p2`, `data-hot` and `data-cursor` = `true` or `false`,
and `data-counters` = `true` when marked as a counter. Slots are `data-testid="slot-<seat>-<roof>"` with `data-hero`.
Only the screen being shown is in the page: remove the old one, do not hide it, so every `data-testid` is unique.
Every other screen may be a plain placeholder for now, but `data-screen` must be right.

Done when `npx playwright test tests/e2e/06`, `npm test`, `npm run typecheck` and `npm run build` pass.
