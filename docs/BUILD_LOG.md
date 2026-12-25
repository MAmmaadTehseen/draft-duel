# Build log

What each tool did, in order. Times are Pakistan time. Rows under "Junie runs" are written by
`scripts/run-task.sh`, failures included.

## Who does what

| Part | Made with |
|------|-----------|
| Game design, balance checker, project setup | Claude Code |
| `src/core/types.ts`, `heroes.ts` and `timing.ts` (shared types, hero and timing tables) | Claude Code |
| Task prompts (01 to 10 before the game, 11 to 16 after playing it), Junie guidelines, acceptance and browser tests, runner script | Claude Code |
| The game: rules, scoring, input, leaderboard, screen flow, all screens, sound, art | Junie, tasks 01 to 16 below |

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

## Play-through after task 10, 25 December 2026

Claude Code played the finished game in headless Chrome at 1280x720 and 1920x1080: attract, draft, match, name, result, rematch. No console errors,
and the rules worked. As a booth visitor would see it, four things were weak: the demo on the first screen was cut off, the draft screen's banner and labels were too small,
the rule pictures explained nothing, and the verdict covered the scores. The tests had not looked for any of these. Claude Code wrote tasks 11 to 14 with tests; Junie does the changes.

## Second play-through, after task 14

Claude Code played it again in headless Chrome. All 12 heroes were picked and banned in six drafts and each winner matched the scores on screen. Skipping, muting, reloading, walking
away, the name rules and the scores after a restart worked. One bug: above 1920x1080 the text and heroes stopped growing, so a 4K screen showed
them at half size. The heroes on the ready and result screens were still small. That became task 15.

A third look after task 15 found that the larger heroes, which task 15 had asked for, now covered names on the result screen. The test had used heroes with short names. That
became task 16.

## Junie runs

"Checks" are the task's own tests, those of all earlier tasks, the type check and the build.

Not in the table: a first run of task 03 at 03:13 and of task 04 at 03:23 ended without Junie doing anything (their logs hold no steps). Both
tasks were started again.

\* The laptop restarted while Junie was taking a last look at its finished task 12. Its changes were kept as they were, checked with
`scripts/run-task.sh --check 12` and committed. Nobody edited them.

The first check of task 14 failed because of the test, not the game: the 5,000-match comparison took longer than its 5 seconds while the laptop was
very busy. Junie's second run looked into it, changed nothing, and the same code passed. The test now has more time.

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
| 2026-12-25 04:42 | 11 | Junie (junie-lite) | 1 | checks passed | 1 file changed, 3 insertions(+), 3 deletions(-) |
| 2026-12-25 11:14 | 12 | Junie (junie-lite), then checks only* | 1 | checks passed | 2 files changed, 56 insertions(+), 49 deletions(-) |
| 2026-12-25 11:28 | 13 | Junie (junie-lite) | 1 | checks passed | 5 files changed, 175 insertions(+), 67 deletions(-) |
| 2026-12-25 11:47 | 14 | Junie (junie-lite) | 1 | checks failed | 4 files changed, 92 insertions(+), 52 deletions(-) |
| 2026-12-25 12:08 | 14 | Junie (junie-lite) | 2 | checks passed | 4 files changed, 92 insertions(+), 52 deletions(-) |
| 2026-12-25 13:16 | 15 | Junie (junie-lite) | 1 | checks passed | 2 files changed, 99 insertions(+), 114 deletions(-) |
| 2026-12-25 14:14 | 16 | Junie (junie-lite) | 1 | checks passed | 3 files changed, 50 insertions(+), 7 deletions(-) |
