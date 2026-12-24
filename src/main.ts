import { createLeaderboard, type Entry, type Leaderboard, type Store } from './core/leaderboard';
import { advance, createFlow, type FlowState } from './flow/flow';
import { createGamepadReader } from './input/gamepad';
import { keyToInput } from './input/keyboard';
import type { PlayerInput } from './input/types';
import { createDraftScreen, updateDraftTimer } from './ui/draftScreen';
import { createMatchScreen, updateMatchScreen } from './ui/matchScreen';
import { createAttractScreen, updateAttractScreen } from './ui/attractScreen';
import { createReadyScreen, updateReadyScreen, type GamepadSeats } from './ui/readyScreen';
import { createNameScreen, updateNameScreen } from './ui/nameScreen';
import { createResultScreen } from './ui/resultScreen';
import './ui/styles.css';

const app = document.querySelector<HTMLElement>('#app');
if (!app) throw new Error('Missing app root');
const root: HTMLElement = app;

const params = new URLSearchParams(window.location.search);
const seedParam = params.get('seed');
const parsedSeed = seedParam === null ? Date.now() : Number(seedParam);
const seed = Number.isFinite(parsedSeed) ? Math.trunc(parsedSeed) : Date.now();
const parsedSpeed = Number(params.get('speed'));
const speed = Number.isFinite(parsedSpeed) && parsedSpeed > 0 ? parsedSpeed : 1;
const realStart = performance.now();
const gameStart = Date.now();
const now = (): number => gameStart + (performance.now() - realStart) * speed;
const leaderboard = createSafeLeaderboard();
const gamepads = createGamepadReader();
let state = createFlow(gameStart, seed);
let drawnState: FlowState | null = null;

function createSafeLeaderboard(): Leaderboard {
  try {
    return createLeaderboard(window.localStorage);
  } catch {
    const emptyStore: Store = {
      getItem: () => null,
      setItem: () => undefined,
      removeItem: () => undefined,
    };
    return createLeaderboard(emptyStore);
  }
}

function changeState(next: FlowState): void {
  if (next === state) return;
  const savedName = state.savedName === null ? next.savedName : null;
  state = next;
  if (savedName) leaderboard.recordWin(savedName, Date.now());
  drawState();
}

function drawState(): void {
  if (drawnState !== state) {
    root.dataset.screen = state.screen;
    root.replaceChildren(createScreen(state, leaderboard.top(8)));
    drawnState = state;
  }
  updateDraftTimer(root, state, now());
  updateMatchPlayback();
  updateScreen();
}

function updateMatchPlayback(): void {
  if (state.screen !== 'match' || !state.result) return;
  updateMatchScreen(root, state.result, now() - state.enteredAt);
}

function updateScreen(): void {
  if (state.screen === 'attract') updateAttractScreen(root, state, now());
  if (state.screen === 'ready') updateReadyScreen(root, state, connectedGamepadSeats());
  if (state.screen === 'name') updateNameScreen(root, state, now());
}

function connectedGamepadSeats(): GamepadSeats {
  const connected = navigator.getGamepads ? Array.from(navigator.getGamepads()) : [];
  const seats = connected
    .filter((pad): pad is Gamepad => pad !== null && pad.connected)
    .sort((first, second) => first.index - second.index)
    .slice(0, 2);
  return [seats[0] !== undefined, seats[1] !== undefined];
}

function handleInput(input: PlayerInput): void {
  changeState(advance(state, { type: 'input', input }, now()));
}

function handleKeyDown(event: KeyboardEvent): void {
  if (event.code === 'Backspace' && event.ctrlKey && event.shiftKey) {
    event.preventDefault();
    if (event.repeat) return;
    leaderboard.clear();
    drawnState = null;
    drawState();
    return;
  }

  const input = keyToInput(event.code);
  if (!input) return;
  event.preventDefault();
  if (event.repeat) return;
  handleInput(input);
}

function frame(): void {
  const clock = now();
  const pads = navigator.getGamepads ? Array.from(navigator.getGamepads()) : [];
  for (const input of gamepads.read(pads)) {
    changeState(advance(state, { type: 'input', input }, clock));
  }
  changeState(advance(state, { type: 'tick' }, clock));
  updateDraftTimer(root, state, clock);
  updateMatchPlayback();
  updateScreen();
  requestAnimationFrame(frame);
}

function createScreen(current: FlowState, entries: readonly Entry[]): HTMLElement {
  if (current.screen === 'attract') return createAttractScreen(current, entries);
  if (current.screen === 'ready') return createReadyScreen(current, connectedGamepadSeats());
  if (current.screen === 'draft' && current.draft) return createDraftScreen(current);
  if (current.screen === 'match' && current.result) {
    return createMatchScreen(current.result, now() - current.enteredAt);
  }
  if (current.screen === 'name') return createNameScreen(current, connectedGamepadSeats());
  if (current.screen === 'result') return createResultScreen(current, entries);
  throw new Error(`Cannot draw screen: ${current.screen}`);
}

window.addEventListener('keydown', handleKeyDown);
drawState();
requestAnimationFrame(frame);
