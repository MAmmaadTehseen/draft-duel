import { describe, expect, it } from 'vitest';
import { BEATS, HEROES, TUNING, hero } from '../../src/core/heroes';
import { comboOf, explain, playMatch, type MatchResult } from '../../src/core/match';
import { buildTimeline } from '../../src/core/timeline';
import { MATCH_MS } from '../../src/core/timing';
import type { HeroId, Team } from '../../src/core/types';
import { paperMatch } from '../../tools/balance/model';
import { randomMatch, testRng } from './helpers';

const scores = (r: MatchResult) => r.roofs.map((roof) => roof.fighters.map((f) => f.score));
const kinds = (r: MatchResult, roof: 0 | 1 | 2, seat: 0 | 1) => r.roofs[roof].fighters[seat].reasons.map((x) => x.kind).sort();

// Worked out by hand from docs/DESIGN.md.
const NO_COMBO_A: Team = ['chai-comet', 'gusty-gul', 'tabla-tortoise'];
const NO_COMBO_B: Team = ['firefly-fizz', 'chacha-chhatri', 'tukka-tuk'];

describe('scores worked out by hand', () => {
  it('adds counters, hot and the home rooftop', () => {
    // Dash>Lob +3, Lob>Guard +3, Guard>Dash +3 for P1. P2 is hot on roof 0 and at home on roof 2.
    const r = playMatch([NO_COMBO_A, NO_COMBO_B], ['firefly-fizz', 'wick-warden', 'boomla']);
    expect(scores(r)).toEqual([[8, 6], [8, 5], [8, 6]]);
    expect(r).toMatchObject({ roofsWon: [3, 0], totals: [24, 17], winner: 0, decidedBy: 'roofs' });
    expect(kinds(r, 0, 0)).toEqual(['counter']);
    expect(kinds(r, 0, 1)).toEqual(['hot']);
    expect(kinds(r, 2, 1)).toEqual(['home']);
  });

  it('Full Boil gives +2 to Kettle heroes only', () => {
    // Same style on every rooftop, so there are no counters.
    const r = playMatch([['chai-comet', 'samovar-sid', 'wick-warden'], ['moth-marjan', 'gusty-gul', 'tabla-tortoise']], []);
    expect(scores(r)).toEqual([[7, 5], [7, 5], [5, 6]]);
    expect(r.winner).toBe(0);
  });

  it('Tailwind gives +1 to the whole team', () => {
    const r = playMatch([['patang-pip', 'gusty-gul', 'wick-warden'], ['moth-marjan', 'samovar-sid', 'tabla-tortoise']], []);
    expect(scores(r)).toEqual([[6, 5], [6, 5], [6, 6]]);
    expect(r.roofs[2].winner).toBeNull();
    expect(r.roofsWon).toEqual([2, 0]);
  });

  it('Drumroll gives +2 on the last rooftop, whoever stands there', () => {
    const r = playMatch([['tukka-tuk', 'boomla', 'wick-warden'], ['moth-marjan', 'samovar-sid', 'chacha-chhatri']], []);
    expect(scores(r)).toEqual([[5, 5], [5, 5], [7, 6]]);
    expect(r).toMatchObject({ roofsWon: [1, 0], winner: 0, decidedBy: 'roofs' });
  });

  it('Dazzle stops counters against Lantern heroes and shows it as a reason', () => {
    // P1: guard, dash, lob. P2: lantern dash, lantern lob, then a drum guard.
    const r = playMatch([['auntie-ironlid', 'patang-pip', 'boomla'], ['moth-marjan', 'firefly-fizz', 'tabla-tortoise']], []);
    expect(scores(r)).toEqual([[5, 5], [5, 5], [8, 6]]);
    expect(kinds(r, 0, 0)).toEqual(['blocked']);
    expect(kinds(r, 1, 0)).toEqual(['blocked']);
    expect(kinds(r, 2, 0)).toEqual(['counter']);
    expect(r.roofs[0].fighters[0].reasons[0]).toEqual({ kind: 'blocked', points: 0 });
  });

  it('a single Lantern hero can still be countered', () => {
    const r = playMatch([['auntie-ironlid', 'patang-pip', 'boomla'], ['moth-marjan', 'samovar-sid', 'tabla-tortoise']], []);
    expect(r.roofs[0].fighters[0].score).toBe(8);
  });
});

describe('who wins', () => {
  it('uses the total when rooftops are level', () => {
    // Roofs: P1 +3 by counter, tie, P2 +1 at home.
    const r = playMatch([['chai-comet', 'gusty-gul', 'wick-warden'], ['samovar-sid', 'boomla', 'chacha-chhatri']], []);
    expect(scores(r)).toEqual([[8, 5], [5, 5], [5, 6]]);
    expect(r).toMatchObject({ roofsWon: [1, 1], totals: [18, 16], winner: 0, decidedBy: 'total' });
  });

  it('gives a fully level match to P1', () => {
    const r = playMatch([['chai-comet', 'gusty-gul', 'wick-warden'], ['moth-marjan', 'boomla', 'auntie-ironlid']], ['chai-comet']);
    expect(scores(r)).toEqual([[6, 5], [5, 5], [5, 6]]);
    expect(r).toMatchObject({ roofsWon: [1, 1], totals: [16, 16], winner: 0, decidedBy: 'level' });
  });
});

describe('agreement with the separate paper model', () => {
  it('gives the same scores and winner in 5,000 random matches', () => {
    const rng = testRng(99);
    for (let i = 0; i < 5000; i++) {
      const m = randomMatch(rng);
      const game = playMatch(m.teams, m.hot);
      const paper = paperMatch(m.teams, m.hot);
      expect({ m, scores: scores(game), winners: game.roofs.map((x) => x.winner), winner: game.winner })
        .toEqual({ m, scores: paper.scores, winners: paper.roofWinners, winner: paper.winner });
    }
  }, 60_000); // the default 5 seconds are too short on a busy computer

  it('every score is the base plus its reasons', () => {
    const rng = testRng(7);
    for (let i = 0; i < 500; i++) {
      const m = randomMatch(rng);
      for (const f of playMatch(m.teams, m.hot).roofs.flatMap((r) => r.fighters)) {
        expect(f.score).toBe(TUNING.base + f.reasons.reduce((s, r) => s + r.points, 0));
      }
    }
  });
});

describe('combos', () => {
  it('finds a pair anywhere in the team, a trio, or nothing', () => {
    expect(comboOf(['chai-comet', 'boomla', 'samovar-sid'])).toBe('kettle');
    expect(comboOf(['boomla', 'gusty-gul', 'patang-pip'])).toBe('kite');
    expect(comboOf(['tukka-tuk', 'boomla', 'tabla-tortoise'])).toBe('drum');
    expect(comboOf(['chai-comet', 'gusty-gul', 'wick-warden'])).toBeNull();
  });
});

describe('timeline', () => {
  const rng = testRng(3);
  const cases = Array.from({ length: 300 }, () => randomMatch(rng)).map((m) => playMatch(m.teams, m.hot));

  it('is in time order, fits the match and leaves time for the verdict', () => {
    for (const result of cases) {
      const events = buildTimeline(result);
      const times = events.map((e) => e.at);
      expect(times).toEqual([...times].sort((a, b) => a - b));
      expect(times[0]).toBeGreaterThanOrEqual(0);
      const last = events.at(-1)!;
      expect(last).toMatchObject({ type: 'verdict', winner: result.winner });
      expect(last.at).toBeGreaterThanOrEqual(22_000);
      expect(last.at).toBeLessThanOrEqual(26_000);
      expect(last.at).toBeLessThan(MATCH_MS);
      expect(events.filter((e) => e.type === 'verdict')).toHaveLength(1);
    }
  });

  it('plays rooftops one after another and shows every reason once', () => {
    for (const result of cases) {
      const events = buildTimeline(result).filter((e) => e.type !== 'verdict');
      const roofs = events.map((e) => e.roof);
      expect(roofs).toEqual([...roofs].sort());
      for (const roof of [0, 1, 2] as const) {
        const own = events.filter((e) => e.roof === roof);
        expect(own[0]!.type).toBe('roofStart');
        expect(own.at(-1)).toMatchObject({ type: 'roofEnd', winner: result.roofs[roof].winner });
        const reasons = own.flatMap((e) => (e.type === 'reason' ? [e] : []));
        reasons.slice(1).forEach((e, i) => expect(e.at - reasons[i]!.at).toBeGreaterThanOrEqual(400));
        for (const seat of [0, 1] as const) {
          const fighter = result.roofs[roof].fighters[seat];
          const mine = reasons.filter((e) => e.seat === seat);
          expect(mine.map((e) => e.reason.kind).sort()).toEqual(fighter.reasons.map((r) => r.kind).sort());
          let running: number = TUNING.base;
          for (const e of mine) expect(e.scoreAfter).toBe((running += e.reason.points));
          expect(running).toBe(fighter.score);
        }
      }
    }
  });
});

describe('explanation', () => {
  const COMBO_NAMES = ['Full Boil', 'Tailwind', 'Drumroll', 'Dazzle'];

  it('is one short sentence about the winner', () => {
    const rng = testRng(11);
    for (let i = 0; i < 1000; i++) {
      const m = randomMatch(rng);
      const result = playMatch(m.teams, m.hot);
      const text = explain(result);
      expect(text.length).toBeGreaterThan(10);
      expect(text.length).toBeLessThanOrEqual(90);
      expect(text).toMatch(/[.!]$/);
      const winners = m.teams[result.winner].map((id) => hero(id).name);
      expect([...winners, ...COMBO_NAMES].some((n) => text.includes(n)), text).toBe(true);
    }
  });

  it('credits a hero who won a rooftop, or a combo the winner really had', () => {
    const NAMES = { kettle: 'Full Boil', kite: 'Tailwind', drum: 'Drumroll', lantern: 'Dazzle' } as const;
    const rng = testRng(12);
    for (let i = 0; i < 1000; i++) {
      const m = randomMatch(rng);
      const result = playMatch(m.teams, m.hot);
      if (result.roofsWon[result.winner] === 0) continue; // level match, won on the total or as P1
      const text = explain(result);
      const combo = comboOf(m.teams[result.winner]);
      const heroes = result.roofs.filter((r) => r.winner === result.winner).map((r) => hero(r.fighters[result.winner].hero).name);
      const credited = [...heroes, ...(combo ? [NAMES[combo]] : [])];
      expect(credited.some((n) => text.includes(n)), `${text} | expected one of: ${credited.join(', ')}`).toBe(true);
    }
  });

  it('gives the same sentence for the same match', () => {
    const m = randomMatch(testRng(4));
    expect(explain(playMatch(m.teams, m.hot))).toBe(explain(playMatch(m.teams, m.hot)));
  });
});

describe('hero table', () => {
  it('has one hero for every style and badge', () => {
    expect(new Set(HEROES.map((h) => `${h.style}/${h.badge}`)).size).toBe(12);
    expect(new Set<HeroId>(HEROES.map((h) => h.id)).size).toBe(12);
    expect(new Set(Object.values(BEATS)).size).toBe(3);
  });
});
