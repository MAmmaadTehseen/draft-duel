# Tasks for Junie

One file per module. Run them in order: `scripts/run-task.sh 01`. Each task is done when its acceptance
tests, `npm run typecheck` and `npm run build` pass. The script adds each run to `docs/BUILD_LOG.md`.

| Task | Module                                    | Acceptance tests                      |
|------|-------------------------------------------|---------------------------------------|
| 01   | Draft rules and turn flow                 | `tests/acceptance/01-draft.test.ts`   |
| 02   | Match scoring, timeline, explanation      | `tests/acceptance/02-match.test.ts`   |
| 03   | Keyboard and gamepad input                | `tests/acceptance/03-input.test.ts`   |
| 04   | Leaderboard                               | `tests/acceptance/04-leaderboard.test.ts` |
| 05   | Screen flow, idle and attract logic       | `tests/acceptance/05-flow.test.ts`    |
| 06   | App shell and draft screen                | `tests/e2e/06-draft.spec.ts`          |
| 07   | Match playback screen                     | `tests/e2e/07-match.spec.ts`          |
| 08   | Attract, ready, name and result screens   | `tests/e2e/08-loop.spec.ts`           |
| 09   | Sound                                     | `tests/e2e/09-sound.spec.ts`          |
| 10   | Hero art and booth polish                 | all of the above, plus a visual check |
