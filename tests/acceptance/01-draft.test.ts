import { describe, expect, it } from 'vitest';
import { autoChoice, choose, createDraft, currentTurn, isFree, teams } from '../../src/core/draft';
import { DRAFT_ORDER, HEROES } from '../../src/core/heroes';
import { createRng, pickHot } from '../../src/core/rng';
import type { HeroId } from '../../src/core/types';
import { ALL } from './helpers';

const HOT: HeroId[] = ['boomla', 'patang-pip', 'wick-warden'];
const SEQUENCE: HeroId[] = [
  'chai-comet', 'samovar-sid', // bans: P1, P2
  'boomla', 'patang-pip', 'wick-warden', 'gusty-gul', 'moth-marjan', 'tabla-tortoise', // P1 P2 P2 P1 P2 P1
];
const play = (ids: readonly HeroId[]) => ids.reduce(choose, createDraft(HOT));

describe('random numbers', () => {
  it('repeats the same sequence for the same seed', () => {
    const a = createRng(5), b = createRng(5), c = createRng(6);
    const first = Array.from({ length: 20 }, a);
    expect(Array.from({ length: 20 }, b)).toEqual(first);
    expect(Array.from({ length: 20 }, c)).not.toEqual(first);
    expect(first.every((n) => n >= 0 && n < 1)).toBe(true);
  });

  it('picks three different hot heroes and can pick every hero', () => {
    const rng = createRng(1);
    const seen = new Set<HeroId>();
    for (let i = 0; i < 500; i++) {
      const hot = pickHot(rng);
      expect(new Set(hot).size).toBe(3);
      hot.forEach((id) => seen.add(id));
    }
    expect(seen.size).toBe(HEROES.length);
  });
});

describe('draft', () => {
  it('starts empty with P1 to ban', () => {
    const draft = createDraft(HOT);
    expect(currentTurn(draft)).toEqual({ seat: 0, kind: 'ban' });
    expect(draft).toMatchObject({ step: 0, hot: HOT, bans: [null, null], picks: [[], []] });
    expect(ALL.every((id) => isFree(draft, id))).toBe(true);
    expect(teams(draft)).toBeNull();
  });

  it('follows the turn order', () => {
    let draft = createDraft(HOT);
    for (const [i, id] of SEQUENCE.entries()) {
      expect(currentTurn(draft)).toEqual(DRAFT_ORDER[i]);
      draft = choose(draft, id);
      expect(isFree(draft, id)).toBe(false);
    }
    expect(currentTurn(draft)).toBeNull();
    expect(draft.step).toBe(DRAFT_ORDER.length);
  });

  it('gives bans and picks to the right seat, in rooftop order', () => {
    const draft = play(SEQUENCE);
    expect(draft.bans).toEqual(['chai-comet', 'samovar-sid']);
    expect(teams(draft)).toEqual([
      ['boomla', 'gusty-gul', 'tabla-tortoise'],
      ['patang-pip', 'wick-warden', 'moth-marjan'],
    ]);
  });

  it('ignores a banned or picked hero and any choice after the end', () => {
    const banned = play(SEQUENCE.slice(0, 2));
    expect(choose(banned, 'chai-comet')).toBe(banned);
    const picked = play(SEQUENCE.slice(0, 3));
    expect(choose(picked, 'boomla')).toBe(picked);
    const over = play(SEQUENCE);
    expect(choose(over, 'firefly-fizz')).toBe(over);
  });

  it('never changes an earlier state', () => {
    const before = play(SEQUENCE.slice(0, 3));
    const copy = structuredClone(before);
    choose(before, 'gusty-gul');
    expect(before).toEqual(copy);
  });

  it('takes the hero under the cursor on a timeout, or else the first free one', () => {
    const draft = play(SEQUENCE.slice(0, 2)); // chai-comet, the first hero, is banned
    expect(autoChoice(draft, 'boomla')).toBe('boomla');
    expect(autoChoice(draft, 'samovar-sid')).toBe('patang-pip');
  });
});
