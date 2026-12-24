import { createLeaderboard, type Entry, type Leaderboard, type Store } from './core/leaderboard';
import { advance, createFlow, type FlowState, type Screen } from './flow/flow';
import { createGamepadReader } from './input/gamepad';
import { keyToInput } from './input/keyboard';
import type { PlayerInput } from './input/types';
import { createDraftScreen, updateDraftTimer } from './ui/draftScreen';
import { createMatchScreen, updateMatchScreen } from './ui/matchScreen';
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
}

function updateMatchPlayback(): void {
  if (state.screen !== 'match' || !state.result) return;
  updateMatchScreen(root, state.result, now() - state.enteredAt);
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
  requestAnimationFrame(frame);
}

function createScreen(current: FlowState, entries: readonly Entry[]): HTMLElement {
  if (current.screen === 'draft' && current.draft) return createDraftScreen(current);
  if (current.screen === 'match' && current.result) {
    return createMatchScreen(current.result, now() - current.enteredAt);
  }
  return createPlaceholderScreen(current.screen, current, entries);
}

function createPlaceholderScreen(screen: Screen, current: FlowState, entries: readonly Entry[]): HTMLElement {
  const content = placeholderContent(screen, current, entries);
  const section = document.createElement('main');
  section.className = `stage screen screen--${screen}`;
  section.innerHTML = content;
  return section;
}

function placeholderContent(screen: Screen, current: FlowState, entries: readonly Entry[]): string {
  if (screen === 'attract') {
    return '<div class="welcome-panel"><p class="eyebrow">A rooftop showdown</p><h1>Draft Duel</h1><p class="welcome-copy">Pick your crew. Read the match. Own the night.</p><div class="press-prompt"><span class="keycap">SPACE</span><span>or</span><span class="keycap">ENTER</span><span>to play</span></div></div>';
  }

  if (screen === 'ready') {
    return `<div class="placeholder-panel"><p class="eyebrow">Before the first pick</p><h1>Ready?</h1><div class="ready-seats"><p class="seat-callout seat-callout--p1">P1 · ${current.ready[0] ? 'READY' : 'WAITING'}</p><p class="seat-callout seat-callout--p2">P2 · ${current.ready[1] ? 'READY' : 'WAITING'}</p></div><div class="rule-cards"><p>Rows show who a style beats.</p><p>Columns show who a badge teams up with.</p><p>Three rooftops decide the winner.</p></div><p class="welcome-copy">Both players, press confirm.</p></div>`;
  }

  if (screen === 'match') {
    const winner = current.result ? `Player ${current.result.winner + 1} leads` : 'The rooftops are set';
    return `<div class="placeholder-panel"><p class="eyebrow">The rooftop match</p><h1>${winner}</h1><p class="welcome-copy">Watch the score climb. Press confirm together to continue.</p>${current.result ? `<p class="score-line">P1 ${current.result.totals[0]} <span>—</span> ${current.result.totals[1]} P2</p>` : ''}</div>`;
  }

  if (screen === 'name') {
    return `<div class="placeholder-panel"><p class="eyebrow">Tonight’s winner</p><h1>Player ${(current.result?.winner ?? 0) + 1}</h1><p class="name-preview">${current.name || 'A'}</p><p class="welcome-copy">Choose 3–6 letters, then confirm to save.</p></div>`;
  }

  return `<div class="placeholder-panel"><p class="eyebrow">Tonight’s top crews</p><h1>Good game</h1><p class="welcome-copy">${current.result ? `Player ${current.result.winner + 1} takes the rooftops.` : 'Press to play again.'}</p><ol class="leaderboard-list">${entries.map((entry) => `<li><span>${entry.name}</span><b>${entry.wins}</b></li>`).join('') || '<li><span>No wins yet</span><b>—</b></li>'}</ol><p class="welcome-copy">Press confirm for a rematch.</p></div>`;
}

window.addEventListener('keydown', handleKeyDown);
drawState();
requestAnimationFrame(frame);
