import { createLeaderboard, type Entry, type Leaderboard, type Store } from './core/leaderboard';
import { currentTurn } from './core/draft';
import { buildTimeline } from './core/timeline';
import { TURN_MS } from './core/timing';
import { createSoundEffects } from './audio/sfx';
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
const sounds = createSoundEffects();
const muteIndicator = document.createElement('div');
muteIndicator.className = 'mute-indicator';
muteIndicator.setAttribute('role', 'status');
muteIndicator.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 12h6l8-6v20l-8-6H4z"/><path d="m22 12 7 8m0-8-7 8"/></svg><span>Muted · M</span>';
let countdownTurnEndsAt: number | null = null;
let countdownLastSecond = 0;
let soundMatchResult: FlowState['result'] = null;
let soundMatchElapsed = -1;
const SECOND_MS = 1_000;
const LAST_TURN_SECONDS = 3;
const POINTER_IDLE_MS = 2_000;
let pointerIdleTimer: number | null = null;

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
  const previous = state;
  playTransitionSounds(previous, next);
  const savedName = state.savedName === null ? next.savedName : null;
  state = next;
  if (savedName) leaderboard.recordWin(savedName, Date.now());
  drawState();
}

function drawState(): void {
  if (drawnState !== state) {
    root.dataset.screen = state.screen;
    root.replaceChildren(createScreen(state, leaderboard.top(8)), muteIndicator);
    drawnState = state;
  }
  updateMuteIndicator();
  updateDraftTimer(root, state, now());
  updateMatchPlayback();
  updateScreen();
}

function updateMatchPlayback(): void {
  if (state.screen !== 'match' || !state.result) {
    soundMatchResult = null;
    soundMatchElapsed = -1;
    return;
  }
  const elapsed = now() - state.enteredAt;
  playMatchSounds(state, elapsed);
  updateMatchScreen(root, state.result, elapsed);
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
  sounds.unlock();
  changeState(advance(state, { type: 'input', input }, now()));
}

function handleKeyDown(event: KeyboardEvent): void {
  if (!event.repeat) sounds.unlock();

  if (event.code === 'KeyF') {
    event.preventDefault();
    if (!event.repeat) toggleFullscreen();
    return;
  }

  if (event.code === 'KeyM') {
    event.preventDefault();
    if (!event.repeat) {
      sounds.toggleMuted();
      updateMuteIndicator();
    }
    return;
  }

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

function toggleFullscreen(): void {
  if (!document.fullscreenEnabled) return;
  const transition = document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
  void transition.catch(() => undefined);
}

function showPointer(event?: PointerEvent): void {
  if (event?.pointerType === 'touch') return;
  document.body.classList.remove('pointer-hidden');
  if (pointerIdleTimer !== null) window.clearTimeout(pointerIdleTimer);
  pointerIdleTimer = window.setTimeout(() => {
    pointerIdleTimer = null;
    document.body.classList.add('pointer-hidden');
  }, POINTER_IDLE_MS);
}

function preventBrowserDefault(event: Event): void {
  event.preventDefault();
}

function frame(): void {
  const clock = now();
  const pads = navigator.getGamepads ? Array.from(navigator.getGamepads()) : [];
  for (const input of gamepads.read(pads)) {
    changeState(advance(state, { type: 'input', input }, clock));
  }
  changeState(advance(state, { type: 'tick' }, clock));
  updateTurnCountdown(state, clock);
  updateDraftTimer(root, state, clock);
  updateMatchPlayback();
  updateScreen();
  requestAnimationFrame(frame);
}

function updateMuteIndicator(): void {
  const muted = sounds.isMuted();
  root.dataset.muted = String(muted);
  muteIndicator.hidden = !muted;
}

function playTransitionSounds(previous: FlowState, next: FlowState): void {
  if (previous.screen === 'attract') return;

  if (previous.screen === 'draft' && previous.draft) {
    if (previous.cursor !== next.cursor && next.screen === 'draft') sounds.play('cursor');
    const turn = currentTurn(previous.draft);
    if (turn && next.draft && next.draft.step > previous.draft.step) {
      sounds.play(turn.kind);
    }
  }

  if (previous.screen === 'name' && next.screen === 'name' && previous.name !== next.name) {
    const letter = next.name.at(-1) ?? 'A';
    sounds.play('letter', 260 + (letter.charCodeAt(0) - 65) * 18);
  }

  if (previous.savedName === null && next.savedName !== null) sounds.play('nameSaved');
}

function playMatchSounds(current: FlowState, elapsed: number): void {
  if (!current.result) return;
  if (soundMatchResult !== current.result) {
    soundMatchResult = current.result;
    soundMatchElapsed = -1;
  }

  for (const event of buildTimeline(current.result)) {
    if (event.at <= soundMatchElapsed || event.at > elapsed) continue;
    if (event.type === 'reason') sounds.play('reason', event.scoreAfter);
    if (event.type === 'roofEnd') sounds.play(event.winner === null ? 'roofTied' : 'roofWon');
    if (event.type === 'verdict') sounds.play('verdict');
  }
  soundMatchElapsed = Math.max(soundMatchElapsed, elapsed);
}

function updateTurnCountdown(current: FlowState, clock: number): void {
  if (current.screen !== 'draft') {
    countdownTurnEndsAt = null;
    return;
  }
  if (countdownTurnEndsAt !== current.turnEndsAt) {
    countdownTurnEndsAt = current.turnEndsAt;
    countdownLastSecond = Math.ceil(TURN_MS / SECOND_MS);
  }

  const secondsLeft = Math.ceil((current.turnEndsAt - clock) / SECOND_MS);
  if (secondsLeft > 0 && secondsLeft <= LAST_TURN_SECONDS && secondsLeft < countdownLastSecond) {
    sounds.play('turn', secondsLeft);
    countdownLastSecond = secondsLeft;
  }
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
window.addEventListener('pointermove', showPointer, { passive: true });
window.addEventListener('pointerdown', showPointer, { passive: true });
document.addEventListener('contextmenu', preventBrowserDefault);
document.addEventListener('selectstart', preventBrowserDefault);
showPointer();
drawState();
requestAnimationFrame(frame);
