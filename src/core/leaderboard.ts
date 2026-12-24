export interface Entry { readonly name: string; readonly wins: number; readonly lastWinAt: number }
export type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export const MIN_NAME = 3;
export const MAX_NAME = 6;
const STORAGE_KEY = 'draft-duel.leaderboard';
const NAME_PATTERN = new RegExp(`^[A-Za-z]{${MIN_NAME},${MAX_NAME}}$`);
const BLOCKED_NAME_PARTS = [
  'ASS', 'BITCH', 'COCK', 'CUNT', 'DAMN', 'DICK', 'FAG', 'FUCK', 'SHIT', 'TWAT', 'WANK',
  'CHINK', 'DYKE', 'KIK', 'NIGGA', 'NIGGER', 'SPIC', 'WOP',
];

/** True for 3 to 6 letters A to Z that are fit for a public screen. */
export function isAllowedName(name: string): boolean {
  if (typeof name !== 'string' || NAME_PATTERN.exec(name)?.[0] !== name) return false;

  const upperName = name.toUpperCase();
  return !BLOCKED_NAME_PARTS.some((part) => upperName.includes(part));
}

export interface Leaderboard {
  /** Adds one win. Returns false, and stores nothing, if the name is not allowed. */
  recordWin(name: string, now: number): boolean;
  /** Most wins first. For equal wins, whoever got there first. */
  top(count: number): readonly Entry[];
  clear(): void;
}

export function createLeaderboard(store: Store): Leaderboard {
  let entries = loadEntries(store);

  const save = (): void => {
    try {
      store.setItem(STORAGE_KEY, JSON.stringify(entries.map(({ name, wins, lastWinAt }) => ({ name, wins, lastWinAt }))));
    } catch {
      // Storage can be unavailable or full; keep the in-memory board usable.
    }
  };

  return {
    recordWin(name, now) {
      if (!isAllowedName(name) || !Number.isFinite(now)) return false;

      const upperName = name.toUpperCase();
      const current = entries.find((entry) => entry.name === upperName);
      if (current) {
        entries = entries.map((entry) => entry === current
          ? { name: entry.name, wins: entry.wins + 1, lastWinAt: now }
          : entry);
      } else {
        entries = [...entries, { name: upperName, wins: 1, lastWinAt: now }];
      }

      save();
      return true;
    },

    top(count) {
      return [...entries]
        .sort((first, second) => second.wins - first.wins || first.lastWinAt - second.lastWinAt)
        .slice(0, Math.max(0, Math.floor(count)))
        .map(({ name, wins, lastWinAt }) => ({ name, wins, lastWinAt }));
    },

    clear() {
      entries = [];
      try {
        store.removeItem(STORAGE_KEY);
      } catch {
        // Clearing memory is still useful when storage is unavailable.
      }
    },
  };
}

function loadEntries(store: Store): Entry[] {
  let raw: string | null;
  try {
    raw = store.getItem(STORAGE_KEY);
  } catch {
    return [];
  }
  if (raw === null) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const entries: Entry[] = [];
    const names = new Set<string>();
    for (const candidate of parsed) {
      if (!isStoredEntry(candidate) || names.has(candidate.name)) return [];
      names.add(candidate.name);
      entries.push({ name: candidate.name, wins: candidate.wins, lastWinAt: candidate.lastWinAt });
    }
    return entries;
  } catch {
    return [];
  }
}

function isStoredEntry(value: unknown): value is Entry {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;

  const entry = value as Record<string, unknown>;
  return Object.keys(entry).length === 3
    && Object.hasOwn(entry, 'name')
    && Object.hasOwn(entry, 'wins')
    && Object.hasOwn(entry, 'lastWinAt')
    && typeof entry.name === 'string'
    && entry.name === entry.name.toUpperCase()
    && isAllowedName(entry.name)
    && Number.isSafeInteger(entry.wins)
    && (entry.wins as number) > 0
    && typeof entry.lastWinAt === 'number'
    && Number.isFinite(entry.lastWinAt);
}