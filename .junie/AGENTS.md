# Draft Duel: guidelines

A two-player drafting game for an event booth. Read `docs/DESIGN.md` first: it is the source of truth for rules.

## Commands

| Task                        | Command                                      |
|-----------------------------|----------------------------------------------|
| Dev server (port 5105)      | `npm run dev`                                |
| One task's tests            | `npx vitest run tests/acceptance/01`         |
| All unit tests              | `npm test`                                   |
| Browser tests (needs Chrome)| `npx playwright test tests/e2e/06`           |
| Types                       | `npm run typecheck`                          |
| Production build            | `npm run build`                              |

## Stack

- TypeScript (strict), Vite, Vitest, Playwright. No UI framework and **no new dependencies**.
- UI is plain DOM, SVG and CSS. Sound is Web Audio, generated in code.
- The built game must run offline. No network calls, no remote fonts, no analytics.

## Structure

- `src/core/`: rules only. Pure functions and plain readonly data. No DOM, no timers, no `Date.now()`, no `Math.random()`.
- `src/flow/`: the screen state machine. Pure as well: time comes in as an argument.
- `src/input/`: turns keys and pads into `{ seat, action }`.
- `src/ui/`: draws state. Holds no rules.
- `src/audio/`: sound effects.
- `src/main.ts`: the only place that connects clock, input, storage, sound and UI.

## Rules

- Use the numbers in `src/core/heroes.ts` and `src/core/timing.ts`. Never repeat them in code.
- Do not import anything from `tools/`. That folder holds a separate paper model used to check your work.
- Do not edit `tests/acceptance/`, `tests/e2e/`, `docs/`, `tools/`, `scripts/`, this file, `src/core/types.ts`, `heroes.ts`,
  `timing.ts`, `package.json` or the Vite, Playwright and TypeScript config files.
  If a test looks wrong, stop and say why instead of changing it.
- Add your own extra tests in `tests/unit/`.
- Do one task at a time. Do not start the next one.
- Do not run `git commit`, `git push` or `npm install`.
- Small functions, clear names, early returns. Comment only what the code cannot say.

## Originality

All names, art, sounds and text are original to this project. Do not imitate the characters, abilities, icons,
interface or wording of any existing game, and do not use any company's logo or name.

## Accessibility

- Never rely on colour alone: styles also have shapes, seats also have sides and labels.
- Text at least 24px at 1920x1080. Contrast at least 4.5:1.
- Under `prefers-reduced-motion`, replace movement with short fades.
- No flashing faster than three times a second.
