import { describe, expect, it } from 'vitest';
import { DRAFT_ORDER } from '../../src/core/heroes';
import { DRAFT_IDLE_MS, MATCH_MS, NAME_MS, READY_IDLE_MS, RESULT_IDLE_MS, TURN_MS } from '../../src/core/timing';
import type { Seat } from '../../src/core/types';
import { advance, createFlow, type FlowState } from '../../src/flow/flow';
import type { Action } from '../../src/input/types';

/** Drives the flow with its own clock. */
class Booth {
  now = 1000;
  state: FlowState;
  constructor(seed = 1) {
    this.state = createFlow(this.now, seed);
  }
  press(seat: Seat, ...actions: Action[]): this {
    for (const action of actions) {
      this.now += 10;
      this.state = advance(this.state, { type: 'input', input: { seat, action } }, this.now);
    }
    return this;
  }
  wait(ms: number): this {
    const end = this.now + ms;
    while (this.now < end) {
      this.now = Math.min(end, this.now + 100);
      this.state = advance(this.state, { type: 'tick' }, this.now);
    }
    return this;
  }
  toDraft(): this {
    return this.press(0, 'confirm').press(1, 'confirm');
  }
  /** Player on turn walks to the next free hero and takes it. */
  playTurn(): this {
    const seat = DRAFT_ORDER[this.state.draft!.step]!.seat;
    const before = this.state.draft!.step;
    const path: Action[] = ['confirm', 'right', 'confirm', 'right', 'confirm', 'right', 'confirm', 'down', 'confirm', 'left', 'confirm', 'left', 'confirm', 'left', 'confirm', 'down', 'confirm'];
    for (const a of path) {
      this.press(seat, a);
      if (this.state.screen !== 'draft' || this.state.draft!.step > before) break;
    }
    return this;
  }
  toMatch(): this {
    this.toDraft();
    while (this.state.screen === 'draft') this.playTurn();
    return this;
  }
  toName(): this {
    return this.toMatch().press(0, 'confirm').press(1, 'confirm');
  }
  get winner(): Seat {
    return this.state.result!.winner;
  }
}

describe('attract and ready', () => {
  it('starts in attract and ignores directions', () => {
    const b = new Booth().press(0, 'left', 'up').wait(60_000);
    expect(b.state.screen).toBe('attract');
  });

  it('opens ready with the first player marked', () => {
    const b = new Booth().press(1, 'confirm');
    expect(b.state).toMatchObject({ screen: 'ready', ready: [false, true] });
  });

  it('needs both players, not one pressing twice', () => {
    const b = new Booth().press(0, 'confirm', 'confirm', 'confirm');
    expect(b.state.screen).toBe('ready');
    expect(b.press(1, 'confirm').state.screen).toBe('draft');
  });

  it('goes back to attract when nobody presses anything', () => {
    const b = new Booth().press(0, 'confirm').wait(READY_IDLE_MS - 200);
    expect(b.state.screen).toBe('ready');
    b.press(0, 'left').wait(READY_IDLE_MS - 200); // any input keeps it open
    expect(b.state.screen).toBe('ready');
    b.wait(400);
    expect(b.state).toMatchObject({ screen: 'attract', ready: [false, false] });
  });
});

describe('draft', () => {
  it('starts with three hot heroes, the first cursor and a full timer', () => {
    const b = new Booth().toDraft();
    expect(b.state.draft!.hot).toHaveLength(3);
    expect(b.state.cursor).toBe('chai-comet');
    expect(b.state.turnEndsAt).toBe(b.now + TURN_MS);
  });

  it('moves inside the grid and stops at the edges', () => {
    const b = new Booth().toDraft().press(0, 'left', 'up');
    expect(b.state.cursor).toBe('chai-comet');
    expect(b.press(0, 'right').state.cursor).toBe('patang-pip');
    expect(b.press(0, 'down').state.cursor).toBe('gusty-gul');
    expect(b.press(0, 'right', 'right', 'right', 'down', 'down', 'down').state.cursor).toBe('wick-warden');
  });

  it('listens only to the player whose turn it is', () => {
    const b = new Booth().toDraft().press(1, 'right', 'confirm');
    expect(b.state.cursor).toBe('chai-comet');
    expect(b.state.draft!.step).toBe(0);
  });

  it('plays a turn, restarts the timer and leaves the cursor', () => {
    const b = new Booth().toDraft().wait(3000).press(0, 'right', 'confirm');
    expect(b.state.draft).toMatchObject({ step: 1, bans: ['patang-pip', null] });
    expect(b.state.turnEndsAt).toBe(b.now + TURN_MS);
    expect(b.state.cursor).toBe('patang-pip');
    expect(b.press(1, 'confirm').state.draft!.step).toBe(1); // that hero is gone
  });

  it('takes the hero under the cursor when time runs out', () => {
    const b = new Booth().toDraft().press(0, 'down').wait(TURN_MS);
    expect(b.state.draft).toMatchObject({ step: 1, bans: ['samovar-sid', null] });
  });

  it('lasts at most eight turns of seven seconds', () => {
    const b = new Booth().toDraft();
    const start = b.now;
    for (let i = 0; i < 8; i++) b.wait(TURN_MS - 1000).press(i % 2 ? 0 : 1, 'left').wait(1000);
    expect(b.state.screen).toBe('match');
    expect(b.state.enteredAt - start).toBeLessThanOrEqual(8 * TURN_MS + 1000);
  });

  it('returns to attract when both players walked away', () => {
    const b = new Booth().toDraft().wait(DRAFT_IDLE_MS - 500);
    expect(b.state.screen).toBe('draft');
    b.wait(1000);
    expect(b.state).toMatchObject({ screen: 'attract', draft: null, result: null });
  });

  it('survives a laptop that slept: one late tick, at most one turn', () => {
    const b = new Booth().toDraft();
    b.now += TURN_MS + 5000;
    b.state = advance(b.state, { type: 'tick' }, b.now);
    expect(b.state.screen).toBe('draft');
    expect(b.state.draft!.step).toBe(1);
    expect(b.state.turnEndsAt).toBe(b.now + TURN_MS);
  });
});

describe('match and name', () => {
  it('opens the match with a finished result', () => {
    const b = new Booth().toMatch();
    expect(b.state.screen).toBe('match');
    expect(b.state.result!.roofs).toHaveLength(3);
    expect(b.state.ready).toEqual([false, false]);
  });

  it('plays for thirty seconds without input, or until both skip', () => {
    const b = new Booth().toMatch().press(0, 'confirm', 'confirm').wait(MATCH_MS - 200);
    expect(b.state.screen).toBe('match');
    expect(b.wait(400).state.screen).toBe('name');
    expect(new Booth().toName().state.screen).toBe('name');
  });

  it('lets only the winner change the letters', () => {
    const b = new Booth().toName();
    const loser: Seat = b.winner === 0 ? 1 : 0;
    expect(b.state.name).toBe('A');
    expect(b.press(loser, 'up', 'right').state.name).toBe('A');
    expect(b.press(b.winner, 'up').state.name).toBe('B');
    expect(b.press(b.winner, 'down', 'down').state.name).toBe('Z');
    expect(b.press(b.winner, 'up').state.name).toBe('A');
    expect(b.press(b.winner, 'right', 'up').state.name).toBe('AB');
    expect(b.press(b.winner, 'left', 'left', 'left').state.name).toBe('A');
    expect(b.press(b.winner, ...Array<Action>(9).fill('right')).state.name).toBe('AAAAAA');
  });

  it('saves a good name and refuses a short one', () => {
    const b = new Booth().toName();
    b.press(b.winner, 'confirm');
    expect(b.state).toMatchObject({ screen: 'name', savedName: null });
    b.press(b.winner, 'right', 'up', 'right', 'confirm');
    expect(b.state).toMatchObject({ screen: 'result', savedName: 'ABA' });
  });

  it('moves on without a name after twenty seconds', () => {
    const b = new Booth().toName().wait(NAME_MS + 200);
    expect(b.state).toMatchObject({ screen: 'result', savedName: null });
  });
});

describe('result', () => {
  const atResult = () => new Booth().toName().wait(NAME_MS + 200);

  it('starts a rematch that gets different hot heroes over time', () => {
    const seen = new Set<string>();
    const b = new Booth();
    for (let i = 0; i < 6; i++) {
      b.toName();
      seen.add([...b.state.draft!.hot].sort().join());
      b.wait(NAME_MS + 200);
      expect(b.state.screen).toBe('result');
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  it('opens ready with that player marked', () => {
    expect(atResult().press(1, 'confirm').state).toMatchObject({ screen: 'ready', ready: [false, true] });
  });

  it('stays up for its full time even if nobody touched anything during the match', () => {
    const b = new Booth().toMatch().wait(MATCH_MS + 100).wait(NAME_MS + 100);
    expect(b.state.screen).toBe('result');
    const left = b.state.enteredAt + RESULT_IDLE_MS - b.now;
    expect(b.wait(left - 200).state.screen).toBe('result');
    expect(b.wait(400).state.screen).toBe('attract');
  });

  it('returns to a clean attract screen for the next visitors', () => {
    const b = atResult().wait(RESULT_IDLE_MS + 200);
    expect(b.state).toMatchObject({ screen: 'attract', draft: null, result: null, name: '', savedName: null, ready: [false, false] });
  });
});

describe('pure state', () => {
  it('returns the same object when a tick changes nothing', () => {
    const b = new Booth();
    const before = b.state;
    expect(advance(before, { type: 'tick' }, b.now + 50)).toBe(before);
    b.toDraft();
    expect(advance(b.state, { type: 'tick' }, b.now + 50)).toBe(b.state);
  });

  it('gives the same booth for the same seed and presses', () => {
    expect(new Booth(8).toMatch().state).toEqual(new Booth(8).toMatch().state);
    const hots = new Set(Array.from({ length: 10 }, (_, s) => new Booth(s + 1).toDraft().state.draft!.hot.join()));
    expect(hots.size).toBeGreaterThan(3);
  });
});
