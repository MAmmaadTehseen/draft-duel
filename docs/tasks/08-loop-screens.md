# Task 08: attract, ready, name and result screens

Read `docs/DESIGN.md` ("Around the match"). Create one file per screen in `src/ui/`.

- **attract:** the title, a looping demo (a scripted draft and the end of its match, using the real draft and match drawing code),
  "Press Space or Enter to play", and tonight's top 3 if there are any. It has to catch the eye of somebody walking past.
- **ready:** three pictures with a few words each: rows beat rows, matching badges team up, your picks face theirs. Below them, each
  player's keys and a "Ready" mark. If a gamepad is connected for a seat, show its buttons instead of keys.
- **name:** "Player N, claim your win", the letters in very large type with the current one marked, how to change them, and the time left.
  If the name is not allowed yet, say why in a few words ("3 letters or more").
- **result:** winner, rooftop count, the `explain` sentence, both teams, the top 8 with the new entry marked, and "Press confirm for a rematch".

**Hooks:** `data-testid="ready-<seat>"` with `data-ready` = `true` or `false`. `data-testid="name"` holds the letters.
Each board row is `data-testid="board-row"` and contains the name and wins.

Done when `npx playwright test tests/e2e/08`, `npm test`, `npm run typecheck` and `npm run build` pass.
