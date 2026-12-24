import { describe, expect, it } from 'vitest';
import { choose, createDraft, currentTurn, isFree } from '../../src/core/draft';
import { HOT_COUNT } from '../../src/core/heroes';
import { createRng, pickHot } from '../../src/core/rng';

describe('seeded draft randomness', () => {
  it('is repeatable and stays in the half-open unit interval, including seed zero', () => {
    const first = createRng(0);
    const repeat = createRng(0);
    const values = Array.from({ length: 32 }, () => first());

    expect(Array.from({ length: 32 }, () => repeat())).toEqual(values);
    expect(values.every((value) => value >= 0 && value < 1)).toBe(true);
    expect(new Set(values).size).toBeGreaterThan(1);
  });

  it('selects distinct hot heroes even when the random source returns zero', () => {
    const hot = pickHot(() => 0);

    expect(hot).toHaveLength(HOT_COUNT);
    expect(new Set(hot).size).toBe(HOT_COUNT);
  });
});

describe('immutable draft transitions', () => {
  it('copies hot heroes and advances a ban without changing the prior state', () => {
    const hot = ['boomla', 'patang-pip', 'wick-warden'] as const;
    const initial = createDraft(hot);
    const next = choose(initial, 'chai-comet');

    expect(currentTurn(initial)).toEqual({ seat: 0, kind: 'ban' });
    expect(initial.bans).toEqual([null, null]);
    expect(next.bans).toEqual(['chai-comet', null]);
    expect(next.step).toBe(1);
    expect(isFree(next, 'chai-comet')).toBe(false);
  });
});