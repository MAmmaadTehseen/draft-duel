import { describe, expect, it } from 'vitest';
import { createLeaderboard, isAllowedName, type Store } from '../../src/core/leaderboard';

const KEY = 'draft-duel.leaderboard';

function memoryStore(initial: Record<string, string> = {}): Store & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
}

describe('leaderboard names', () => {
  it('accepts only public-screen names and rejects profanity within a name', () => {
    expect(isAllowedName('sana')).toBe(true);
    expect(isAllowedName('xshitx')).toBe(false);
    expect(isAllowedName('NIGGA')).toBe(false);
    expect(isAllowedName('AB')).toBe(false);
    expect(isAllowedName('ALI ')).toBe(false);
    expect(isAllowedName('ALI\n')).toBe(false);
  });
});

describe('leaderboard storage and ordering', () => {
  it('orders ties by earlier last win and persists only Entry fields', () => {
    const store = memoryStore();
    const board = createLeaderboard(store);
    board.recordWin('late', 30);
    board.recordWin('early', 10);
    board.recordWin('zoe', 20);
    board.recordWin('ZOE', 40);

    expect(board.top(3)).toEqual([
      { name: 'ZOE', wins: 2, lastWinAt: 40 },
      { name: 'EARLY', wins: 1, lastWinAt: 10 },
      { name: 'LATE', wins: 1, lastWinAt: 30 },
    ]);
    expect([...store.data.keys()]).toEqual([KEY]);
    expect(JSON.parse(store.data.get(KEY)!)).toEqual([
      { name: 'LATE', wins: 1, lastWinAt: 30 },
      { name: 'EARLY', wins: 1, lastWinAt: 10 },
      { name: 'ZOE', wins: 2, lastWinAt: 40 },
    ]);

    const result = board.top(1) as { name: string; wins: number; lastWinAt: number }[];
    result[0]!.name = 'EDIT';
    expect(board.top(1)[0]?.name).toBe('ZOE');
  });

  it('treats a board with unexpected fields as empty', () => {
    const board = createLeaderboard(memoryStore({
      [KEY]: '[{"name":"SANA","wins":1,"lastWinAt":9,"extra":"ignored?"}]',
    }));

    expect(board.top(8)).toEqual([]);
  });

  it('keeps operating when storage reads, writes, and removes throw', () => {
    const fail = (): never => { throw new Error('storage unavailable'); };
    const board = createLeaderboard({ getItem: fail, setItem: fail, removeItem: fail });

    expect(board.recordWin('sana', 9)).toBe(true);
    expect(board.top(8)).toEqual([{ name: 'SANA', wins: 1, lastWinAt: 9 }]);
    expect(() => board.clear()).not.toThrow();
    expect(board.top(8)).toEqual([]);
  });
});