import type { FlowState } from '../flow/flow';
import type { Seat } from '../core/types';

export type GamepadSeats = readonly [boolean, boolean];

export function createReadyScreen(state: FlowState, gamepads: GamepadSeats): HTMLElement {
  const section = document.createElement('main');
  section.className = 'stage screen screen--ready';
  section.innerHTML = `
    <div class="ready-layout">
      <header class="ready-heading"><p class="eyebrow">Before the first pick</p><h1>Ready?</h1><p>Three things to know before the rooftops light up.</p></header>
      <section class="ready-rules" aria-label="Three game rules">
        <article class="ready-rule"><div class="ready-rule-art" aria-hidden="true">${rowPicture()}</div><h2>Rows beat rows</h2><p>Each row shows the style it can beat.</p></article>
        <article class="ready-rule"><div class="ready-rule-art" aria-hidden="true">${badgePicture()}</div><h2>Matching badges team up</h2><p>Two matching badges switch on a combo.</p></article>
        <article class="ready-rule"><div class="ready-rule-art" aria-hidden="true">${rooftopPicture()}</div><h2>Your picks face theirs</h2><p>Pick one hero for each rooftop.</p></article>
      </section>
      <section class="ready-players" aria-label="Player controls">
        ${playerPanel(0, state, gamepads[0])}
        ${playerPanel(1, state, gamepads[1])}
      </section>
      <p class="ready-footnote">Both players press confirm to begin.</p>
    </div>`;
  return section;
}

export function updateReadyScreen(root: HTMLElement, state: FlowState, gamepads: GamepadSeats): void {
  const screen = root.matches('.screen--ready') ? root : root.querySelector<HTMLElement>('.screen--ready');
  if (!screen) return;

  for (const seat of [0, 1] as const) {
    const row = screen.querySelector<HTMLElement>(`[data-testid="ready-${seat}"]`);
    if (row) {
      const ready = state.ready[seat];
      if (row.dataset['ready'] !== String(ready)) {
        row.dataset['ready'] = String(ready);
        row.textContent = ready ? 'READY' : 'WAITING';
      }
    }

    const controls = screen.querySelector<HTMLElement>(`[data-testid="controls-${seat}"]`);
    if (controls && controls.dataset['gamepad'] !== String(gamepads[seat])) {
      controls.dataset['gamepad'] = String(gamepads[seat]);
      controls.innerHTML = controlsMarkup(seat, gamepads[seat]);
    }
  }
}

function playerPanel(seat: Seat, state: FlowState, gamepad: boolean): string {
  const name = seat === 0 ? 'Player 1 · Left' : 'Player 2 · Right';
  return `<article class="ready-player ready-player--p${seat + 1}">
    <div class="ready-player-title"><h2>${name}</h2><span data-testid="ready-${seat}" data-ready="${state.ready[seat]}">${state.ready[seat] ? 'READY' : 'WAITING'}</span></div>
    <div class="ready-control-hint" data-testid="controls-${seat}" data-gamepad="${gamepad}">${controlsMarkup(seat, gamepad)}</div>
  </article>`;
}

function controlsMarkup(seat: Seat, gamepad: boolean): string {
  if (gamepad) {
    return `<span class="control-caption">Move</span><span class="control-key">D-PAD / STICK</span><span class="control-buttons" aria-label="Directional buttons">↑ ← ↓ →</span><span class="control-caption">Confirm</span><span class="control-key">BOTTOM BUTTON</span>`;
  }

  const movement = seat === 0 ? 'W A S D' : '↑ ← ↓ →';
  const confirm = seat === 0 ? 'SPACE' : 'ENTER';
  return `<span class="control-caption">Move</span><span class="control-key">${movement}</span><span class="control-caption">Confirm</span><span class="control-key">${confirm}</span>`;
}

function rowPicture(): string {
  return `<svg viewBox="0 0 220 116"><path d="M34 22h54v18H34zM34 49h54v18H34zM34 76h54v18H34z"/><path d="M111 31h37m-9-9 10 9-10 9M111 58h37m-9-9 10 9-10 9M111 85h37m-9-9 10 9-10 9"/><path d="m166 31 16-10 16 10v12h-32zM166 58q16-23 32 0M166 75h32v22h-32z"/></svg>`;
}

function badgePicture(): string {
  return `<svg viewBox="0 0 220 116"><path d="m50 17 26 26-26 26-26-26zM170 17l26 26-26 26-26-26z"/><path d="M76 43h68m-9-9 10 9-10 9M54 77v18m-10-9h20M166 77v18m-10-9h20"/><path d="M80 90h60"/></svg>`;
}

function rooftopPicture(): string {
  return `<svg viewBox="0 0 220 116"><path d="M18 86h184M38 85V63l29-21 29 21v22M124 85V63l29-21 29 21v22"/><circle cx="67" cy="61" r="9"/><circle cx="153" cy="61" r="9"/><path d="M55 84V72q12-12 24 0v12M141 84V72q12-12 24 0v12M93 57h34m-9-9 10 9-10 9"/></svg>`;
}