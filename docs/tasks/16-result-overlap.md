# Task 16: result rows without overlaps

Since the heroes on the result screen became larger, they cover other things. Play a round with `/?seed=1` at 1280x720 and look: Tabla Tortoise covers the end of its own name and of
"Rooftop winner", "Rooftop winner" runs under the score on the left side, and "Auntie Ironlid" is cut to "Auntie Iro...".

- In each rooftop row the hero, the name, the winner mark and the score each have their own space. No two of them overlap and no name is cut, for all twelve heroes on both sides.
- The middle of the row already says who won, so the mark beside the hero can be short: "WON" with a check mark is enough.
- The rows may take width from the top 8, which needs little: a rank, six letters and a number.
- Heroes stay at least 12% and scores at least 5% of the window's height. All text stays at least 2.2%.

**Hooks:** `data-testid="result-name-<seat>-<roof>"` on the hero names and `data-testid="result-won-<roof>"` on the winner mark (none when tied). Keep all earlier hooks.

Done when `npx playwright test tests/e2e/08 tests/e2e/14 tests/e2e/15 tests/e2e/16`, `npm test`, `npm run typecheck` and `npm run build` pass.
