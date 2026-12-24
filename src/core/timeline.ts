import { TUNING } from './heroes';
import type { MatchResult, Reason } from './match';
import { MATCH_MS } from './timing';
import type { Roof, Seat } from './types';

export type TimelineEvent =
  | { readonly at: number; readonly type: 'roofStart'; readonly roof: Roof }
  | { readonly at: number; readonly type: 'reason'; readonly roof: Roof; readonly seat: Seat; readonly reason: Reason; readonly scoreAfter: number }
  | { readonly at: number; readonly type: 'roofEnd'; readonly roof: Roof; readonly winner: Seat | null }
  | { readonly at: number; readonly type: 'verdict'; readonly winner: Seat };

const ROOF_SLOT_MS = MATCH_MS / 4;
const REASON_GAP_MS = 500;
const FIRST_REASON_DELAY_MS = 500;
const VERDICT_AT_MS = MATCH_MS - 6_000;

export function buildTimeline(result: MatchResult): TimelineEvent[] {
  const events: TimelineEvent[] = [];

  for (const roof of result.roofs) {
    const startAt = roof.roof * ROOF_SLOT_MS;
    events.push({ at: startAt, type: 'roofStart', roof: roof.roof });

    const pending: { readonly seat: Seat; readonly reason: Reason }[] = [];
    const reasonIndexes: [number, number] = [0, 0];
    while (reasonIndexes[0] < roof.fighters[0].reasons.length
      || reasonIndexes[1] < roof.fighters[1].reasons.length) {
      for (const seat of [0, 1] as const) {
        const reason = roof.fighters[seat].reasons[reasonIndexes[seat]];
        if (reason) {
          pending.push({ seat, reason });
          reasonIndexes[seat] += 1;
        }
      }
    }

    const scores: [number, number] = [TUNING.base, TUNING.base];
    pending.forEach(({ seat, reason }, index) => {
      scores[seat] += reason.points;
      events.push({
        at: startAt + FIRST_REASON_DELAY_MS + index * REASON_GAP_MS,
        type: 'reason',
        roof: roof.roof,
        seat,
        reason,
        scoreAfter: scores[seat],
      });
    });

    events.push({
      at: startAt + FIRST_REASON_DELAY_MS + pending.length * REASON_GAP_MS,
      type: 'roofEnd',
      roof: roof.roof,
      winner: roof.winner,
    });
  }

  events.push({ at: VERDICT_AT_MS, type: 'verdict', winner: result.winner });
  return events;
}