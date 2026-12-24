# Task 14: see why you won or lost

The point of the game is that both players can see which pick decided it. Watch a match to the end first (`/?seed=5&speed=2`). Today each new bonus replaces the
one before, the verdict covers the scores it is about, and the result screen has no scores at all.

- **Match, bonuses:** keep every bonus on the fighter's card as its own chip, so that 5 plus the chips always equals the score shown. The base is
  a chip too: "Base 5". A blocked counter stays as a chip without points. Up to five chips must fit.
- **Match, heroes:** larger portraits, at least three quarters of the fighter card's width.
- **Match, verdict:** a band that covers no score, chip or flag. It can take the place of the header, or the rooftops can move or shrink a little to make
  room. "Player N wins" in the winner's colour, the rooftop count and the `explain` sentence. The skip hint goes away once the verdict is shown.
- **Result screen:** replace the two team lists with one row per rooftop: P1's portrait, name and score on the left, P2's on the right, the winner of that rooftop
  marked with more than colour. Keep the headline, the `explain` sentence, the top 8 and the rematch line. The empty top 8 should not look broken.
- All text on both screens at least 2.2% of the window's height, nothing cut off.

**Hooks:** `data-testid="reasons-<seat>-<roof>"` holds a fighter's chips. On the result screen each row is `data-testid="result-roof-<roof>"` with `data-winner` = `0`, `1` or `tie`,
and the scores are `data-testid="result-score-<seat>-<roof>"`. Keep all earlier hooks. The attract demo uses the match drawing code and must still look right.

Done when `npx playwright test`, `npm test`, `npm run typecheck` and `npm run build` pass.
