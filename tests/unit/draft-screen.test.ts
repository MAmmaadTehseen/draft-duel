import { describe, expect, it } from 'vitest';
import { choose, createDraft } from '../../src/core/draft';
import { heroDraftState, counterTarget, counters } from '../../src/ui/draftScreen';
import { HEROES } from '../../src/core/heroes';

describe('draft screen card markers', () => {
  it('distinguishes banned and picked heroes from free heroes', () => {
    let draft = createDraft([]);
    draft = choose(draft, 'chai-comet');
    draft = choose(draft, 'patang-pip');
    draft = choose(draft, 'tukka-tuk');

    expect(heroDraftState(draft, 'chai-comet')).toBe('banned');
    expect(heroDraftState(draft, 'patang-pip')).toBe('banned');
    expect(heroDraftState(draft, 'tukka-tuk')).toBe('p1');
    expect(heroDraftState(draft, 'wick-warden')).toBe('free');
  });

  it('marks available counters for the opponent already on that rooftop', () => {
    let draft = createDraft([]);
    draft = choose(draft, 'chai-comet');
    draft = choose(draft, 'patang-pip');
    draft = choose(draft, 'tukka-tuk');
    const targetId = counterTarget(draft, 1);
    const target = HEROES.find(({ id }) => id === targetId) ?? null;

    expect(targetId).toBe('tukka-tuk');
    expect(counters(HEROES.find(({ id }) => id === 'wick-warden')!, target)).toBe(true);
    expect(counters(HEROES.find(({ id }) => id === 'boomla')!, target)).toBe(false);
  });
});