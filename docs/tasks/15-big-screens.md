# Task 15: the same picture on every screen size

Look at the game at 3840x2160 before you change anything (`/?seed=5`). Many font sizes in `src/ui/styles.css` are `clamp(min, x cqw, max)` with a maximum in pixels.
Above 1920x1080 the text and heroes stop growing, so on a 4K booth screen everything is half as big as it should be. Three more places have heroes that are too small.

- Every screen at 2560x1440 and 3840x2160 must look like an enlarged copy of the same screen at 1920x1080. Remove the pixel maximums and let sizes follow the
  stage. The stage is a size container, so `cqw` works. Where a pixel minimum is larger than the size at 1920x1080 divided by 1.5, lower it, so that 1280x720 is the same picture too.
- The attract demo is laid out at a fixed size and scaled. It must still look like a small copy of the real screens.
- **Ready screen:** the heroes on the three cards are tiny in a lot of empty space. Make every hero there at least 8% of the window's height. Change the third heading to
  "Win the most rooftops", because one rooftop can be enough when the others are tied.
- **Result screen:** heroes at least 12% of the window's height, scores at least 5%.
- **Verdict band:** "Player N wins" at least 6% of the window's height. The rooftop count and the sentence may go below or beside it.
- Nothing cut off, no scroll bars, no text under 2.2% of the window's height, at 1280x720, 1366x768, 1920x1080, 2560x1440 and 3840x2160.

Keep all earlier hooks. Done when `npx playwright test`, `npm test`, `npm run typecheck` and `npm run build` pass.
