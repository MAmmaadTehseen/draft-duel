import { isAllowedName, MAX_NAME, MIN_NAME } from '../core/leaderboard';
import { NAME_MS } from '../core/timing';
import type { Seat } from '../core/types';
import type { FlowState } from '../flow/flow';
import type { GamepadSeats } from './readyScreen';

export function createNameScreen(state: FlowState, gamepads: GamepadSeats): HTMLElement {
  const winner: Seat = state.result?.winner ?? 0;
  const section = document.createElement('main');
  section.className = 'stage screen screen--name';
  section.innerHTML = `
    <div class="name-layout">
      <header class="name-heading"><p class="eyebrow">Tonight's winner</p><h1>Player ${winner + 1}, claim your win</h1></header>
      <section class="name-entry" aria-label="Choose a nickname">
        <div class="name-letters" data-testid="name" aria-label="Your nickname">${lettersMarkup(state.name)}</div>
        <p class="name-guidance" data-testid="name-guidance">${nameGuidance(state.name)}</p>
      </section>
      <section class="name-instructions" aria-label="How to choose your name">${instructions(winner, gamepads[winner])}</section>
      <footer class="name-footer"><div class="name-clock"><span>Time left</span><strong><span data-testid="name-time">${NAME_MS / 1000}</span> sec</strong></div><div class="name-timer" aria-label="Time remaining"><span data-testid="name-timer"></span></div></footer>
    </div>`;
  updateNameScreen(section, state, state.enteredAt);
  return section;
}

export function updateNameScreen(root: HTMLElement, state: FlowState, now: number): void {
  const screen = root.matches('.screen--name') ? root : root.querySelector<HTMLElement>('.screen--name');
  if (!screen) return;

  const letters = screen.querySelector<HTMLElement>('[data-testid="name"]');
  if (letters && letters.dataset['value'] !== state.name) {
    letters.innerHTML = lettersMarkup(state.name);
    letters.dataset['value'] = state.name;
  }

  const guidance = screen.querySelector<HTMLElement>('[data-testid="name-guidance"]');
  const message = nameGuidance(state.name);
  if (guidance && guidance.textContent !== message) guidance.textContent = message;

  const remaining = Math.max(0, state.enteredAt + NAME_MS - now);
  const seconds = String(Math.ceil(remaining / 1000));
  const time = screen.querySelector<HTMLElement>('[data-testid="name-time"]');
  if (time && time.textContent !== seconds) time.textContent = seconds;
  const timer = screen.querySelector<HTMLElement>('[data-testid="name-timer"]');
  if (timer) timer.style.width = `${Math.max(0, Math.min(1, remaining / NAME_MS)) * 100}%`;
}

function lettersMarkup(name: string): string {
  return Array.from(name, (letter, index) => `<span class="name-letter${index === name.length - 1 ? ' name-letter--current' : ''}"${index === name.length - 1 ? ' aria-current="true"' : ''}>${letter}</span>`).join('');
}

function nameGuidance(name: string): string {
  if (name.length < MIN_NAME) return `${MIN_NAME} letters or more`;
  if (name.length > MAX_NAME) return `${MAX_NAME} letters max`;
  return isAllowedName(name) ? 'Name ready · press confirm to save' : 'Choose a different name';
}

function instructions(seat: Seat, gamepad: boolean): string {
  if (gamepad) {
    return `<p><strong>D-pad up / down</strong> changes the letter</p><p><strong>Left</strong> removes · <strong>right</strong> adds</p><p>Press the bottom button to save</p>`;
  }

  const up = seat === 0 ? 'W' : '↑';
  const down = seat === 0 ? 'S' : '↓';
  const left = seat === 0 ? 'A' : '←';
  const right = seat === 0 ? 'D' : '→';
  const confirm = seat === 0 ? 'SPACE' : 'ENTER';
  return `<p><strong>${up} / ${down}</strong> changes the last letter</p><p><strong>${left}</strong> removes · <strong>${right}</strong> adds</p><p>Press <strong>${confirm}</strong> to save</p>`;
}