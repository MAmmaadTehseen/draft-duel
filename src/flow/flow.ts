import { autoChoice, choose, createDraft, currentTurn, teams, type DraftState } from '../core/draft';
import { BADGES, HEROES, STYLES } from '../core/heroes';
import { playMatch, type MatchResult } from '../core/match';
import { createRng, pickHot } from '../core/rng';
import {
  DRAFT_IDLE_MS,
  MATCH_MS,
  NAME_MS,
  READY_IDLE_MS,
  RESULT_IDLE_MS,
  TURN_MS,
} from '../core/timing';
import type { HeroId, Seat } from '../core/types';
import { isAllowedName, MAX_NAME } from '../core/leaderboard';
import type { PlayerInput } from '../input/types';

export type Screen = 'attract' | 'ready' | 'draft' | 'match' | 'name' | 'result';
export type FlowEvent = { readonly type: 'input'; readonly input: PlayerInput } | { readonly type: 'tick' };

export interface FlowState {
  readonly screen: Screen;
  readonly enteredAt: number;
  readonly lastInputAt: number;
  readonly ready: readonly [boolean, boolean];
  readonly cursor: HeroId;
  readonly turnEndsAt: number;
  readonly draft: DraftState | null;
  readonly result: MatchResult | null;
  readonly name: string;
  readonly savedName: string | null;
  readonly seed: number;
}

const NOT_READY = [false, false] as const;
const FIRST_HERO = HEROES[0]!.id;

export function createFlow(now: number, seed: number): FlowState {
  return {
    screen: 'attract',
    enteredAt: now,
    lastInputAt: now,
    ready: NOT_READY,
    cursor: FIRST_HERO,
    turnEndsAt: 0,
    draft: null,
    result: null,
    name: '',
    savedName: null,
    seed,
  };
}

export function advance(state: FlowState, event: FlowEvent, now: number): FlowState {
  if (event.type === 'input') return handleInput(state, event.input, now);
  return handleTick(state, now);
}

function handleInput(state: FlowState, input: PlayerInput, now: number): FlowState {
  const active = state.lastInputAt === now ? state : { ...state, lastInputAt: now };

  switch (state.screen) {
    case 'attract':
      return input.action === 'confirm' ? openReady(active, input.seat, now) : active;
    case 'ready':
      return handleReadyInput(active, input, now);
    case 'draft':
      return handleDraftInput(active, input, now);
    case 'match':
      return handleMatchInput(active, input, now);
    case 'name':
      return handleNameInput(active, input, now);
    case 'result':
      return input.action === 'confirm' ? openReady(active, input.seat, now) : active;
  }
}

function handleReadyInput(state: FlowState, input: PlayerInput, now: number): FlowState {
  if (input.action !== 'confirm') return state;

  const ready: [boolean, boolean] = [state.ready[0], state.ready[1]];
  ready[input.seat] = true;
  if (ready[0] && ready[1]) return startDraft(state, now);
  return { ...state, ready };
}

function handleDraftInput(state: FlowState, input: PlayerInput, now: number): FlowState {
  if (!state.draft) return state;

  const turn = currentTurn(state.draft);
  if (!turn || turn.seat !== input.seat) return state;

  if (input.action !== 'confirm') {
    const cursor = moveCursor(state.cursor, input.action);
    return cursor === state.cursor ? state : { ...state, cursor };
  }

  const draft = choose(state.draft, state.cursor);
  if (draft === state.draft) return state;
  return afterTurn(state, draft, now);
}

function handleMatchInput(state: FlowState, input: PlayerInput, now: number): FlowState {
  if (input.action !== 'confirm') return state;

  const ready: [boolean, boolean] = [state.ready[0], state.ready[1]];
  ready[input.seat] = true;
  if (ready[0] && ready[1]) return openName(state, now);
  return { ...state, ready };
}

function handleNameInput(state: FlowState, input: PlayerInput, now: number): FlowState {
  if (state.result?.winner !== input.seat) return state;

  switch (input.action) {
    case 'up':
      return { ...state, name: changeLastLetter(state.name, 1) };
    case 'down':
      return { ...state, name: changeLastLetter(state.name, -1) };
    case 'right':
      return state.name.length >= MAX_NAME ? state : { ...state, name: `${state.name}A` };
    case 'left':
      return state.name.length <= 1 ? state : { ...state, name: state.name.slice(0, -1) };
    case 'confirm':
      if (!isAllowedName(state.name)) return state;
      return { ...state, screen: 'result', enteredAt: now, savedName: state.name };
  }
}

function handleTick(state: FlowState, now: number): FlowState {
  switch (state.screen) {
    case 'attract':
      return state;
    case 'ready':
      return now - state.lastInputAt >= READY_IDLE_MS ? returnToAttract(state, now) : state;
    case 'draft':
      if (now - state.lastInputAt >= DRAFT_IDLE_MS) return returnToAttract(state, now);
      return now >= state.turnEndsAt ? playAutomaticTurn(state, now) : state;
    case 'match':
      return now - state.enteredAt >= MATCH_MS ? openName(state, now) : state;
    case 'name':
      return now - state.enteredAt >= NAME_MS ? openResult(state, now) : state;
    case 'result':
      return now - Math.max(state.enteredAt, state.lastInputAt) >= RESULT_IDLE_MS
        ? returnToAttract(state, now)
        : state;
  }
}

function openReady(state: FlowState, seat: Seat, now: number): FlowState {
  const ready: readonly [boolean, boolean] = seat === 0 ? [true, false] : [false, true];
  return {
    ...state,
    screen: 'ready',
    enteredAt: now,
    lastInputAt: now,
    ready,
    turnEndsAt: 0,
    draft: null,
    result: null,
    name: '',
  };
}

function startDraft(state: FlowState, now: number): FlowState {
  const draft = createDraft(pickHot(createRng(state.seed)));
  return {
    ...state,
    screen: 'draft',
    enteredAt: now,
    lastInputAt: now,
    ready: NOT_READY,
    cursor: FIRST_HERO,
    turnEndsAt: now + TURN_MS,
    draft,
    result: null,
    name: '',
    savedName: null,
    seed: state.seed + 1,
  };
}

function afterTurn(state: FlowState, draft: DraftState, now: number): FlowState {
  if (!currentTurn(draft)) return openMatch({ ...state, draft }, now);
  return { ...state, draft, turnEndsAt: now + TURN_MS };
}

function playAutomaticTurn(state: FlowState, now: number): FlowState {
  if (!state.draft) return state;
  const draft = choose(state.draft, autoChoice(state.draft, state.cursor));
  if (draft === state.draft) return state;
  return afterTurn(state, draft, now);
}

function openMatch(state: FlowState, now: number): FlowState {
  if (!state.draft) return state;
  const completedTeams = teams(state.draft);
  if (!completedTeams) return state;

  return {
    ...state,
    screen: 'match',
    enteredAt: now,
    ready: NOT_READY,
    turnEndsAt: 0,
    result: playMatch(completedTeams, state.draft.hot),
  };
}

function openName(state: FlowState, now: number): FlowState {
  return {
    ...state,
    screen: 'name',
    enteredAt: now,
    ready: NOT_READY,
    turnEndsAt: 0,
    name: 'A',
    savedName: null,
  };
}

function openResult(state: FlowState, now: number): FlowState {
  return { ...state, screen: 'result', enteredAt: now, savedName: null };
}

function returnToAttract(state: FlowState, now: number): FlowState {
  return {
    ...state,
    screen: 'attract',
    enteredAt: now,
    ready: NOT_READY,
    turnEndsAt: 0,
    draft: null,
    result: null,
    name: '',
    savedName: null,
  };
}

function moveCursor(cursor: HeroId, action: PlayerInput['action']): HeroId {
  const index = HEROES.findIndex(({ id }) => id === cursor);
  if (index < 0) return cursor;

  const row = Math.floor(index / BADGES.length);
  const column = index % BADGES.length;
  let nextIndex = index;

  switch (action) {
    case 'up':
      if (row > 0) nextIndex -= BADGES.length;
      break;
    case 'down':
      if (row < STYLES.length - 1) nextIndex += BADGES.length;
      break;
    case 'left':
      if (column > 0) nextIndex -= 1;
      break;
    case 'right':
      if (column < BADGES.length - 1) nextIndex += 1;
      break;
    case 'confirm':
      break;
  }

  return HEROES[nextIndex]?.id ?? cursor;
}

function changeLastLetter(name: string, direction: 1 | -1): string {
  const lastIndex = name.length - 1;
  const code = name.charCodeAt(lastIndex) - 65;
  const nextCode = (code + direction + 26) % 26;
  return `${name.slice(0, lastIndex)}${String.fromCharCode(nextCode + 65)}`;
}