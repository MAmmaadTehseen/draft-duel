import { describe, expect, it } from 'vitest';
import { TUNING } from '../../src/core/heroes';
import { playMatch } from '../../src/core/match';
import { buildTimeline } from '../../src/core/timeline';
import { getMatchFrame } from '../../src/ui/matchScreen';

const result = playMatch(
  [
    ['chai-comet', 'samovar-sid', 'wick-warden'],
    ['moth-marjan', 'gusty-gul', 'tabla-tortoise'],
  ],
  ['chai-comet'],
);

describe('match screen timeline frame', () => {
  it('starts every fighter at base score and activates the first rooftop', () => {
    const frame = getMatchFrame(result, 0);

    expect(frame.activeRoof).toBe(0);
    expect(frame.roofs.map(({ scores }) => scores)).toEqual(
      Array.from({ length: result.roofs.length }, () => [TUNING.base, TUNING.base]),
    );
    expect(frame.roofs.map(({ ended }) => ended)).toEqual(
      Array.from({ length: result.roofs.length }, () => false),
    );
    expect(frame.verdict).toBeNull();
  });

  it('applies each reason at its event time and reveals rooftop outcomes and verdict later', () => {
    const events = buildTimeline(result);
    const firstReason = events.find((event) => event.type === 'reason' && event.roof === 0 && event.seat === 0);
    const roofEnd = events.find((event) => event.type === 'roofEnd' && event.roof === 0);
    const verdict = events.find((event) => event.type === 'verdict');
    expect(firstReason).toBeDefined();
    expect(roofEnd).toBeDefined();
    expect(verdict).toBeDefined();

    const beforeReason = getMatchFrame(result, firstReason!.at - 1);
    expect(beforeReason.roofs[0]!.scores[0]).toBe(TUNING.base);
    expect(beforeReason.roofs[0]!.reasons[0]).toEqual([]);

    const afterReason = getMatchFrame(result, firstReason!.at);
    expect(afterReason.roofs[0]!.scores[0]).toBe(TUNING.base + TUNING.hotBonus);
    expect(afterReason.roofs[0]!.reasons[0]?.map(({ reason }) => reason)).toEqual([
      { kind: 'hot', points: TUNING.hotBonus },
    ]);

    const afterRoofEnd = getMatchFrame(result, roofEnd!.at);
    expect(afterRoofEnd.roofs[0]).toMatchObject({
      ended: true,
      winner: result.roofs[0]!.winner,
      scores: [TUNING.base + TUNING.hotBonus + TUNING.kettleBonus, TUNING.base],
    });
    expect(afterRoofEnd.roofs[0]!.reasons[0]!.map(({ reason }) => reason)).toEqual(
      result.roofs[0]!.fighters[0].reasons,
    );
    expect(TUNING.base + afterRoofEnd.roofs[0]!.reasons[0]!.reduce(
      (total, { reason }) => total + reason.points,
      0,
    )).toBe(result.roofs[0]!.fighters[0].score);
    expect(afterRoofEnd.roofs[1]!.ended).toBe(false);

    const afterVerdict = getMatchFrame(result, verdict!.at);
    expect(afterVerdict.verdict).toBe(result.winner);
  });

  it('clamps negative elapsed time to the opening frame', () => {
    const frame = getMatchFrame(result, -1);

    expect(frame.activeRoof).toBe(0);
    expect(frame.roofs[0]!.scores).toEqual([TUNING.base, TUNING.base]);
  });
});