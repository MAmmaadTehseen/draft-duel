# Build log

What each tool did, in order. Times are Pakistan time. Rows under "Junie runs" are written by
`scripts/run-task.sh`, failures included.

## Who does what

| Part | Made with |
|------|-----------|
| Game design, balance checker, project setup | Claude Code |
| `src/core/types.ts`, `heroes.ts` and `timing.ts` (shared types, hero and timing tables) | Claude Code |
| Task prompts, Junie guidelines, acceptance and browser tests, runner script | Claude Code |
| The game: rules, scoring, input, leaderboard, screen flow, all screens, sound, art | Junie (not started, see below) |

## Preparation, 24 December 2026

- **Setup.** Claude Code installed Junie CLI 26.12.2 (4327.12) into `.tools/` from JetBrains' GitHub release and checked
  its SHA-256. The npm package was three months older. Nobody has signed in to Junie yet.
- **Balance.** Claude Code wrote the hero table and a checker that plays drafts between computer players. The first draft
  order was unfair: the careful second player won about four games in five. The order, a home rooftop, the tie rule and two
  bonuses were changed until all seven limits held. The limits themselves were not changed. Numbers are in `docs/DESIGN.md`.
- **Prompts and tests.** Claude Code wrote ten task prompts and their tests before any game code existed.
- **Checking the tests.** Wrong tests would waste Junie's runs, so Claude Code wrote a small throwaway version of the game
  outside this repository and ran the tests against it. It was never committed and Junie does not see it. Running
  and reviewing the tests this way led to these fixes:
  - the browser reported a missing page icon as an error, which failed a test through no fault of the game;
  - the winner of a match was read before the screen had time to redraw;
  - the verdict could come and go between two looks at the page;
  - the result screen could close after 5 seconds instead of 25 if nobody had touched a key. The prompt was unclear, so
    both the prompt and the tests now say it;
  - no test noticed an explanation that credited the wrong hero. One does now.
  With the fixes, all 81 unit tests and 14 browser tests pass on the throwaway version. Sixteen mistakes were then put into it on
  purpose, one at a time, and the unit tests caught all sixteen. The browser tests did not get this second check.
- **Runner.** Claude Code wrote `scripts/run-task.sh` and tried it with a stand-in for Junie, not with Junie itself.

## Junie runs

"Checks" are the task's own tests, those of all earlier tasks, the type check and the build.

| When | Task | How | Attempt | Result | Changes |
|------|------|-----|---------|--------|---------|
| 2026-12-25 03:10 | 01 | Junie (junie-lite) | 1 | checks passed | 3 files changed, 131 insertions(+) |
| 2026-12-25 03:13 | 02 | Junie (junie-lite) | 1 | checks passed | 3 files changed, 345 insertions(+) |
| 2026-12-25 03:23 | 03 | Junie (junie-lite) | 1 | checks passed | 4 files changed, 198 insertions(+) |
| 2026-12-25 03:44 | 04 | Junie (junie-lite) | 1 | checks passed | 2 files changed, 187 insertions(+) |
| 2026-12-25 03:46 | 05 | Junie (junie-lite) | 1 | checks passed | 2 files changed, 295 insertions(+) |
| 2026-12-25 03:50 | 06 | Junie (junie-lite) | 1 | checks passed | 4 files changed, 608 insertions(+), 2 deletions(-) |
| 2026-12-25 03:55 | 07 | Junie (junie-lite) | 1 | checks passed | 4 files changed, 386 insertions(+), 1 deletion(-) |
| 2026-12-25 04:01 | 08 | Junie (junie-lite) | 1 | checks passed | 7 files changed, 450 insertions(+), 31 deletions(-) |
| 2026-12-25 04:05 | 09 | Junie (junie-lite) | 1 | checks passed | 4 files changed, 401 insertions(+), 3 deletions(-) |
| 2026-12-25 04:22 | 10 | Junie (junie-lite) | 1 | checks passed | 6 files changed, 208 insertions(+), 38 deletions(-) |
