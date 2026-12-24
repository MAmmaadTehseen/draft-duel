# Task 12: a draft screen that reads from three metres

Look at a draft at 1280x720 and 1920x1080 before you change anything (`/?seed=5`, then Space and Enter). What is wrong today: the turn banner
is a big box with small words and a tiny clock, both players' cursors look the same, the column headers name the combos
without saying what they do, the heroes are small inside their cards, and the "Banned" ribbon is cut off.

- **Turn banner:** fill the box. "PLAYER 1" and "PICK FOR LEFT ROOF" (or "BAN A HERO") in very large type, and a large clock at its right edge.
- **Whose turn:** the active player's side panel is clearly lit in that player's colour and the other one is dimmed. The cursor
  has the active player's colour and carries a small "P1" or "P2" tag.
- **Column headers:** under the badge name, say what two of them do, in these words: Kettle "+2 each", Kite "+1 whole team", Drum "+2 last roof",
  Lantern "No counters". Drop the "Style x Badge" corner text; a short "2 of a badge = combo" fits there.
- **Cards:** the portrait fills about half of the card's height. The words on taken cards ("Banned", "P1 took", "P2 took") are complete, large, and not cut off.
- **Text size:** all text on this screen at least 2.2% of the window's height (24 px at 1080).

**Hooks:** `data-testid="turn-player"` and `data-testid="turn-action"` inside `turn`. `data-testid="team-<seat>"` on the side panels with `data-active` = `true`
or `false`. `data-testid="cursor-tag"` on the tag. `data-testid="combo-<badge>"` on the column headers. Keep all earlier hooks.
The attract demo uses the same drawing code and must still look right.

Done when `npx playwright test tests/e2e/06 tests/e2e/11 tests/e2e/12`, `npm test`, `npm run typecheck` and `npm run build` pass.
