import { describe, expect, it } from 'vitest';
import { TURN_MS } from '../../src/core/timing';
import { advance, createFlow } from '../../src/flow/flow';

describe('flow tick behavior', () => {
  it('keeps the same state object when a tick has no effect', () => {
    const state = createFlow(1_000, 1);

    expect(advance(state, { type: 'tick' }, 1_000)).toBe(state);
  });

  it('plays only one automatic turn after a late tick and starts a fresh timer', () => {
    const started = createFlow(1_000, 1);
    const ready = advance(started, { type: 'input', input: { seat: 0, action: 'confirm' } }, 1_010);
    const drafting = advance(ready, { type: 'input', input: { seat: 1, action: 'confirm' } }, 1_020);
    const lateTime = drafting.turnEndsAt + TURN_MS;
    const afterLateTick = advance(drafting, { type: 'tick' }, lateTime);

    expect(afterLateTick.screen).toBe('draft');
    expect(afterLateTick.draft?.step).toBe(1);
    expect(afterLateTick.turnEndsAt).toBe(lateTime + TURN_MS);
  });
});