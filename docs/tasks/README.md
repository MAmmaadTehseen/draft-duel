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

Tasks 11 to 16 were added on 25 December 2026, after the finished game was played in a browser at sizes from 1280x720 to 3840x2160.

| Task | What it fixes                             | Acceptance tests                      |
|------|-------------------------------------------|---------------------------------------|
| 11   | Attract demo was cut off in its frame     | `tests/e2e/11-attract-demo.spec.ts`   |
| 12   | Draft screen hard to read from a distance | `tests/e2e/12-draft-readable.spec.ts` |
| 13   | Rule pictures explained nothing           | `tests/e2e/13-ready-pictures.spec.ts` |
| 14   | Verdict covered the scores, no reasons kept | `tests/e2e/14-why-you-lost.spec.ts` |
| 15   | Text and heroes stopped growing above 1920x1080 | `tests/e2e/15-big-screens.spec.ts` |
| 16   | Larger heroes covered names on the result screen | `tests/e2e/16-result-overlap.spec.ts` |
