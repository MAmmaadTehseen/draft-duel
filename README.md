# Draft Duel

**Play it:** https://mammaadtehseen.github.io/draft-duel/

A two-player mini game for an event booth. Two visitors share one screen and one keyboard, or two gamepads. In under a
minute they ban and pick from twelve made-up night-market heroes. Then the heroes fight on three rooftops for 30 seconds
without any help, and both players can see why the draft won or lost.

> **Status, 25 December 2026:** the game is finished and playable. Junie, the JetBrains coding agent, built it in sixteen tasks. The design, task
> prompts and tests were prepared with Claude Code. No real booth visitors have tried it yet.

## The one thing to learn

The row tells you who a hero beats: Dash beats Lob, Lob beats Guard, Guard beats Dash. The column tells you who it teams
up with: two heroes with the same badge switch on a combo. Your picks stand opposite the other player's picks, in order.
The full rules are in [docs/DESIGN.md](docs/DESIGN.md).

| | Move | Confirm | Gamepad |
|---|---|---|---|
| Player 1 | W A S D | Space | first pad: d-pad or stick, bottom button |
| Player 2 | arrow keys | Enter | second pad: d-pad or stick, bottom button |

## Run it

Needs Node 20 or newer.

```sh
npm install
npm run dev        # http://localhost:5105
npm test           # rules, input, leaderboard and screen flow
npm run test:e2e   # browser tests, needs Google Chrome
npm run balance    # plays thousands of computer drafts and checks the balance limits
npm run build      # static files in dist/, made to work without internet
```

The tests in `tests/acceptance` and `tests/e2e` were written before the code they test, and Junie was not allowed to change them.

At the booth: F for full screen, M to mute, Ctrl+Shift+Backspace to clear the scores.

## Working with Junie

Junie's guidelines are in [.junie/AGENTS.md](.junie/AGENTS.md) and its tasks in [docs/tasks](docs/tasks/README.md).

The wrapper expects [Junie CLI](https://junie.jetbrains.com/docs/junie-cli.html) in `.tools/`, which is not committed. Sign in once, then
run the tasks:

```sh
scripts/junie.sh                 # opens Junie: sign in with a JetBrains account
scripts/run-task.sh 01 02 03     # Junie does each task, the script checks it and commits what passes
```

The script uses the free Junie Lite model unless `JUNIE_MODEL` says otherwise. It stops if Junie changes the tests or the
balance numbers. [docs/BUILD_LOG.md](docs/BUILD_LOG.md) records every run and which tool made what.

## Privacy

Scores stay in the browser on the booth computer. The only thing a player can enter is a nickname of 3 to 6 letters.

## Licence

[MIT](LICENSE). All names, art, sounds and text are original to this project.
