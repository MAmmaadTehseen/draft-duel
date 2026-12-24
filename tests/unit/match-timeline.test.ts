import { describe, expect, it } from 'vitest';
import { comboOf, playMatch } from '../../src/core/match';
import { buildTimeline } from '../../src/core/timeline';
import { TUNING } from '../../src/core/heroes';
import { MATCH_MS } from '../../src/core/timing';
import type { Team } from '../../src/core/types';

describe('match scoring', () => {
  it('applies Full Boil to Kettle heroes and records each bonus', () => {
    const teams: readonly [Team, Team] = [
      ['chai-comet', 'samovar-sid', 'wick-warden'],
      ['moth-marjan', 'gusty-gul', 'tabla-tortoise'],
    ];
    const result = playMatch(teams, ['chai-comet']);

    expect(comboOf(teams[0])).toBe('kettle');
    expect(result.roofs[0].fighters[0]).toMatchObject({
      score: 8,
      reasons: [
        { kind: 'hot', points: 1 },
        { kind: 'kettle', points: 2 },
      ],
    });
    expect(result.roofs[0].fighters[0].score).toBe(
      TUNING.base + result.roofs[0].fighters[0].reasons.reduce((sum, reason) => sum + reason.points, 0),
    );
  });

  it('blocks counters only against Lantern heroes in a Dazzle team', () => {
    const result = playMatch(
      [['auntie-ironlid', 'patang-pip', 'boomla'], ['moth-marjan', 'firefly-fizz', 'tabla-tortoise']],
      [],
    );

    expect(result.roofs[0].fighters[0].reasons).toContainEqual({ kind: 'blocked', points: 0 });
    expect(result.roofs[0].fighters[0].score).toBe(TUNING.base);
  });
});

describe('match timeline', () => {
  it('shows every reason cumulatively and leaves time after the verdict', () => {
    const result = playMatch(
      [['chai-comet', 'gusty-gul', 'tabla-tortoise'], ['firefly-fizz', 'chacha-chhatri', 'tukka-tuk']],
      ['firefly-fizz', 'wick-warden', 'boomla'],
    );
    const events = buildTimeline(result);
    const times = events.map((event) => event.at);

    expect(times).toEqual([...times].sort((a, b) => a - b));
    expect(events.at(-1)).toMatchObject({ type: 'verdict', winner: result.winner });
    expect(events.at(-1)!.at).toBeGreaterThanOrEqual(22_000);
    expect(events.at(-1)!.at).toBeLessThanOrEqual(26_000);
    expect(events.at(-1)!.at).toBeLessThan(MATCH_MS);

    for (const roof of result.roofs) {
      const roofEvents = events.filter((event) => event.type !== 'verdict' && event.roof === roof.roof);
      const reasons = roofEvents.filter((event) => event.type === 'reason');
      reasons.slice(1).forEach((event, index) => {
        expect(event.at - reasons[index]!.at).toBeGreaterThanOrEqual(400);
      });
      for (const seat of [0, 1] as const) {
        const fighter = roof.fighters[seat];
        const ownReasons = reasons.filter((event) => event.seat === seat);
        expect(ownReasons.map((event) => event.reason)).toEqual(fighter.reasons);
        expect(ownReasons.at(-1)?.scoreAfter ?? TUNING.base).toBe(fighter.score);
      }
    }
  });
});