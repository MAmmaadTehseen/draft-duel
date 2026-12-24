# Task 09: sound

Create `src/audio/sfx.ts`. All sound is generated with Web Audio. No audio files.

- Sounds: cursor move, ban, pick, last three seconds of a turn, reason pop (higher as the score rises), rooftop won, rooftop tied,
  verdict, letter change, name saved. Each under one second, except the verdict (under two). Warm and percussive: drum, plucked string, kettle hiss.
- Browsers block sound until the first key press: create or resume the context then, and never throw if audio is missing.
- A gamepad press alone may not unlock audio in Chrome, so keep trying on each input.
- M mutes and unmutes. Remember it under the key `draft-duel.muted`. Show a small icon when muted.
- Keep the overall level safe for headphones with a limiter. At most 8 sounds at once.
- `main.ts` decides which sound to play by comparing the old and new flow state. The attract demo is silent.

**Hook:** `#app` has `data-muted` = `true` or `false`.

Done when `npx playwright test tests/e2e/09`, `npm test`, `npm run typecheck` and `npm run build` pass.
