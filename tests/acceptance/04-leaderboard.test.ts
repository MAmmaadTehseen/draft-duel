import { describe, expect, it } from 'vitest';
import { createLeaderboard, isAllowedName, type Store } from '../../src/core/leaderboard';

const KEY = 'draft-duel.leaderboard';

function memoryStore(initial: Record<string, string> = {}): Store & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

describe('names', () => {
  it('allows 3 to 6 letters', () => {
    for (const ok of ['ALI', 'ZOYA', 'sana', 'HAMZAH']) expect(isAllowedName(ok), ok).toBe(true);
    for (const bad of ['', 'AB', 'ABCDEFG', 'A B', 'AL1', 'É'.repeat(3), '<b>', 'ALI ']) expect(isAllowedName(bad), bad).toBe(false);
  });

  it('refuses a common swear word, also inside a name', () => {
    expect(isAllowedName('FUCK')).toBe(false);
    expect(isAllowedName('xshitx')).toBe(false);
  });
});

describe('leaderboard', () => {
  it('counts wins and joins upper and lower case', () => {
    const board = createLeaderboard(memoryStore());
    expect(board.recordWin('ali', 100)).toBe(true);
    expect(board.recordWin('ALI', 200)).toBe(true);
    expect(board.top(8)).toEqual([{ name: 'ALI', wins: 2, lastWinAt: 200 }]);
  });

  it('sorts by wins, then by who got there first, and cuts the list', () => {
    const board = createLeaderboard(memoryStore());
    board.recordWin('LATE', 300);
    board.recordWin('EARLY', 100);
    board.recordWin('TWICE', 400);
    board.recordWin('TWICE', 500);
    expect(board.top(8).map((e) => e.name)).toEqual(['TWICE', 'EARLY', 'LATE']);
    expect(board.top(2)).toHaveLength(2);
  });

  it('refuses a bad name and stores nothing', () => {
    const store = memoryStore();
    expect(createLeaderboard(store).recordWin('AB', 1)).toBe(false);
    expect(store.data.size).toBe(0);
  });

  it('keeps scores after a restart, under one key', () => {
    const store = memoryStore();
    createLeaderboard(store).recordWin('ZOYA', 5);
    expect([...store.data.keys()]).toEqual([KEY]);
    expect(createLeaderboard(store).top(8)).toEqual([{ name: 'ZOYA', wins: 1, lastWinAt: 5 }]);
  });

  it('clears', () => {
    const store = memoryStore();
    const board = createLeaderboard(store);
    board.recordWin('ZOYA', 5);
    board.clear();
    expect(board.top(8)).toEqual([]);
    expect(createLeaderboard(store).top(8)).toEqual([]);
  });

  it.each(['not json', 'null', '42', '{}', '[1,null,"x"]', '[{"name":"ZOYA","wins":"many","lastWinAt":1}]', '[{"name":"<img>","wins":3,"lastWinAt":1}]'])(
    'treats broken data as an empty board: %s',
    (raw) => {
      const board = createLeaderboard(memoryStore({ [KEY]: raw }));
      expect(board.top(8)).toEqual([]);
      expect(board.recordWin('SANA', 9)).toBe(true);
      expect(board.top(8)).toHaveLength(1);
    },
  );

  it('keeps working in memory when the store throws', () => {
    const fail = () => { throw new Error('blocked'); };
    const board = createLeaderboard({ getItem: fail, setItem: fail, removeItem: fail });
    expect(board.recordWin('SANA', 9)).toBe(true);
    expect(board.top(8)).toEqual([{ name: 'SANA', wins: 1, lastWinAt: 9 }]);
    expect(() => board.clear()).not.toThrow();
    expect(board.top(8)).toEqual([]);
  });
});
