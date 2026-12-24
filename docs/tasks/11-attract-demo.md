# Task 11: attract demo that fits its frame

The attract screen is what people see first. Its demo draws the real draft and match screens into a small box, but their text has
minimum sizes meant for the full window. So in the box the text wraps, names end in dots, the turn banner covers the badge
headers and the lower rooftop slots are cut off. Start the dev server and look at `/?seed=5` at 1280x720 before you change anything.

- In the demo, lay out the draft and match screens at a full-size stage (for example 1920x1080 CSS pixels), then shrink that stage with a CSS
  `transform: scale(...)` so it exactly fits the preview box, which keeps a 16:9 shape. Everything must look like a small copy of the real screen.
- The scale must follow the window when it is resized or goes full screen. Do not leak observers or listeners when the screen is replaced.
- Make the demo as large as the layout allows. The title, the keys to press and the top 3 must stay readable.
- The demo must say it is one: keep the "demo" label.
- The real draft and match screens must not change.

Done when `npx playwright test tests/e2e/11 tests/e2e/06 tests/e2e/07 tests/e2e/08`, `npm test`, `npm run typecheck` and `npm run build` pass.
