# Task 13: rules people get at a glance

Look at the ready screen first (`/?seed=5`, then Space). Its three pictures are abstract boxes and arrows, and "Rows beat rows" explains nothing
to somebody who has never seen the game. Replace the pictures with the real heroes from `src/ui/portraits.ts` and the real style and badge symbols.
Share the symbol drawing code with the draft screen instead of copying it.

- **Card 1, "Pick the counter":** three lines, each with a hero of the winning style, the word "beats", and a hero of the losing style, with
  their style symbols and names: Dash beats Lob, Lob beats Guard, Guard beats Dash. Add "+3".
- **Card 2, "Match two badges":** two heroes with the same badge side by side, and below them the four badges with what two of them do, in the same words as the
  draft screen's column headers.
- **Card 3, "Win two of three rooftops":** two teams facing each other on three rooftops, player 1 on the left and player 2 on the right.
- Few words, large type. All text at least 2.2% of the window's height. Nothing cut off or outside its card.
- The players' boxes: "Player 1" and "Player 2" on one line, keys on one line, and a ready mark that is easy to see. The keys should be the most
  visible thing in the box, because people look for them first.

**Hooks:** the cards are `data-testid="rule-0"`, `rule-1` and `rule-2`. Each line in card 1 is `data-testid="beats"` with `data-winner` and `data-loser` = the style.
The player names are `data-testid="ready-name-<seat>"`. Keep all earlier hooks.

Done when `npx playwright test tests/e2e/08 tests/e2e/12 tests/e2e/13`, `npm test`, `npm run typecheck` and `npm run build` pass.
