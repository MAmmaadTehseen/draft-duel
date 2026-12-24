import { DRAFT_ORDER, HEROES } from './heroes';
import type { HeroId, Seat, Team } from './types';

export interface DraftState {
  /** Index into DRAFT_ORDER. Equals DRAFT_ORDER.length when the draft is over. */
  readonly step: number;
  readonly hot: readonly HeroId[];
  readonly bans: readonly [HeroId | null, HeroId | null];
  readonly picks: readonly [readonly HeroId[], readonly HeroId[]];
}

export function createDraft(hot: readonly HeroId[]): DraftState {
  return {
    step: 0,
    hot: [...hot],
    bans: [null, null],
    picks: [[], []],
  };
}

export function currentTurn(state: DraftState): { seat: Seat; kind: 'ban' | 'pick' } | null {
  return DRAFT_ORDER[state.step] ?? null;
}

export function isFree(state: DraftState, id: HeroId): boolean {
  return !state.bans.includes(id)
    && !state.picks[0].includes(id)
    && !state.picks[1].includes(id);
}

/** Plays the current turn. Returns the same object unchanged if the hero is taken or the draft is over. */
export function choose(state: DraftState, id: HeroId): DraftState {
  const turn = currentTurn(state);
  if (!turn || !isFree(state, id)) return state;

  if (turn.kind === 'ban') {
    const bans: [HeroId | null, HeroId | null] = [state.bans[0], state.bans[1]];
    bans[turn.seat] = id;
    return { ...state, step: state.step + 1, bans };
  }

  const picks: [readonly HeroId[], readonly HeroId[]] = [state.picks[0], state.picks[1]];
  picks[turn.seat] = [...picks[turn.seat], id];
  return { ...state, step: state.step + 1, picks };
}

/** What the timer takes: `cursor` if it is free, otherwise the first free hero in HEROES order. */
export function autoChoice(state: DraftState, cursor: HeroId): HeroId {
  if (isFree(state, cursor)) return cursor;

  const firstFree = HEROES.find(({ id }) => isFree(state, id));
  if (!firstFree) throw new Error('No heroes are available');
  return firstFree.id;
}

/** Both teams once the draft is over, otherwise null. */
export function teams(state: DraftState): readonly [Team, Team] | null {
  if (currentTurn(state)) return null;

  const [first, second] = state.picks;
  return [
    [first[0]!, first[1]!, first[2]!],
    [second[0]!, second[1]!, second[2]!],
  ];
}