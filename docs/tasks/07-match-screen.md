# Task 07: match playback screen

Read `docs/DESIGN.md` ("Match"). Uses `playMatch`, `explain` and `buildTimeline`.

Create `src/ui/matchScreen.ts`. What is shown depends only on the match result and the time since the match began, so any
moment can be drawn directly.

- Three rooftops side by side, each with its two heroes. The active one is lit and larger, the others stay visible.
- Each fighter has a big score that starts at 5. Every `reason` event pops a label next to that fighter, with words and points:
  "Hot +1", "Counter +3", "Full Boil +2", "Tailwind +1", "Drumroll +2", "Home +1", "Dazzled: counter blocked". The score rises with it.
- Heroes move by style: a Dash runs across, a Lob throws an arc, a Guard braces. Keep it to transforms and opacity.
- `roofEnd`: the winner raises a flag in their colour. A tied rooftop shows a grey flag.
- `verdict`: "Player 1 wins" or "Player 2 wins" in very large type, the rooftop count, and the `explain` sentence.
- A small hint: "Both press confirm to skip".

**Hooks:** `data-testid="score-<seat>-<roof>"` holds the current number as text. `data-testid="flag-<roof>"` has `data-winner` =
`0`, `1` or `tie` once the rooftop has ended. `data-testid="verdict"` exists only after the verdict and has `data-winner`.
`data-testid="explain"` holds the sentence.

Done when `npx playwright test tests/e2e/07`, `npm test`, `npm run typecheck` and `npm run build` pass.
