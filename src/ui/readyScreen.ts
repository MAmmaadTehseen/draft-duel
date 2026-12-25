import type { FlowState } from '../flow/flow';
import type { Seat } from '../core/types';
import { BADGES, BEATS, HEROES, STYLES, TUNING } from '../core/heroes';
import type { Hero, Style } from '../core/types';
import { BADGE_DETAILS, badgeIcon, styleIcon, titleCase } from './heroSymbols';
import { heroPortrait } from './portraits';

export type GamepadSeats = readonly [boolean, boolean];

export function createReadyScreen(state: FlowState, gamepads: GamepadSeats): HTMLElement {
  const section = document.createElement('main');
  section.className = 'stage screen screen--ready';
  section.innerHTML = `
    <div class="ready-layout">
      <header class="ready-heading"><p class="eyebrow">Before the first pick</p><h1>Ready?</h1><p>Three things to know before the rooftops light up.</p></header>
      <section class="ready-rules" aria-label="Three game rules">
        ${counterRuleCard()}
        ${badgeRuleCard()}
        ${rooftopRuleCard()}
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
        row.textContent = ready ? '✓ READY' : '○ WAITING';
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
  const name = seat === 0 ? 'Player 1' : 'Player 2';
  return `<article class="ready-player ready-player--p${seat + 1}">
    <div class="ready-control-hint" data-testid="controls-${seat}" data-gamepad="${gamepad}">${controlsMarkup(seat, gamepad)}</div>
    <div class="ready-player-title"><h2 data-testid="ready-name-${seat}">${name}</h2><span class="ready-side">${seat === 0 ? 'LEFT' : 'RIGHT'}</span><span class="ready-indicator" data-testid="ready-${seat}" data-ready="${state.ready[seat]}">${state.ready[seat] ? '✓ READY' : '○ WAITING'}</span></div>
  </article>`;
}

function controlsMarkup(seat: Seat, gamepad: boolean): string {
  if (gamepad) {
    return `<span class="ready-control-group"><span class="control-caption">Move</span><kbd class="control-key">D-PAD / STICK</kbd></span><span class="ready-control-group"><span class="control-caption">Confirm</span><kbd class="control-key">BOTTOM BUTTON</kbd></span>`;
  }

  const movement = seat === 0 ? 'W A S D' : '↑ ← ↓ →';
  const confirm = seat === 0 ? 'SPACE' : 'ENTER';
  return `<span class="ready-control-group"><span class="control-caption">Move</span><kbd class="control-key">${movement}</kbd></span><span class="ready-control-group"><span class="control-caption">Confirm</span><kbd class="control-key">${confirm}</kbd></span>`;
}

function counterRuleCard(): string {
  const rows = STYLES.map((style) => {
    const winner = styleHero(style);
    const loser = styleHero(BEATS[style]);
    return `<div class="ready-beats-line" data-testid="beats" data-winner="${winner.style}" data-loser="${loser.style}">
      ${counterHero(winner)}<span class="ready-beats-word">beats</span>${counterHero(loser)}
    </div>`;
  }).join('');
  return `<article class="ready-rule ready-rule--counter" data-testid="rule-0" aria-label="Pick the counter">
    <div class="ready-rule-heading"><h2>Pick the counter</h2><strong class="ready-counter-bonus">+${TUNING.counterBonus}</strong></div>
    <div class="ready-counter-list">${rows}</div>
  </article>`;
}

function counterHero(hero: Hero): string {
  return `<span class="ready-counter-hero style-${hero.style}" aria-label="${hero.name}, ${titleCase(hero.style)}">
    <span class="ready-counter-portrait">${heroPortrait(hero.id)}</span>
    <span class="ready-style-label">${styleIcon(hero.style)}<span>${titleCase(hero.style)}</span></span>
  </span>`;
}

function badgeRuleCard(): string {
  const pair = HEROES.filter((hero) => hero.badge === 'kettle').slice(0, 2);
  const heroes = pair.map((hero) => `<div class="ready-badge-hero style-${hero.style}">
    <span class="ready-badge-portrait">${heroPortrait(hero.id)}</span>
    <span class="ready-badge-identity">${badgeIcon(hero.badge)}<span>${hero.name}</span></span>
  </div>`).join('');
  const effects = BADGES.map((badge) => `<div class="ready-badge-effect badge-header--${badge}">
    ${badgeIcon(badge)}<span class="ready-badge-effect-copy"><span>${titleCase(badge)}</span><strong>${BADGE_DETAILS[badge].effect}</strong></span>
  </div>`).join('');
  return `<article class="ready-rule ready-rule--badges" data-testid="rule-1" aria-label="Match two badges">
    <h2>Match two badges</h2>
    <div class="ready-badge-pair" aria-label="Two heroes with the same Kettle badge">${heroes}</div>
    <div class="ready-badge-effects">${effects}</div>
  </article>`;
}

function rooftopRuleCard(): string {
  const matchups = [
    ['chai-comet', 'moth-marjan'],
    ['samovar-sid', 'boomla'],
    ['auntie-ironlid', 'wick-warden'],
  ] as const;
  const rows = matchups.map(([leftId, rightId]) => {
    const left = HEROES.find((hero) => hero.id === leftId)!;
    const right = HEROES.find((hero) => hero.id === rightId)!;
    return `<div class="ready-roof-row">
      <span class="ready-roof-hero style-${left.style}">${heroPortrait(left.id)}</span>
      ${roofSymbol()}
      <span class="ready-roof-hero ready-roof-hero--p2 style-${right.style}">${heroPortrait(right.id)}</span>
    </div>`;
  }).join('');
  return `<article class="ready-rule ready-rule--rooftops" data-testid="rule-2" aria-label="Win two of three rooftops">
    <h2>Win two of three rooftops</h2>
    <div class="ready-team-labels"><span>Player 1</span><span>Player 2</span></div>
    <div class="ready-roof-list">${rows}</div>
  </article>`;
}

function styleHero(style: Style): Hero {
  return HEROES.find((hero) => hero.style === style)!;
}

function roofSymbol(): string {
  return '<svg class="ready-roof-symbol" viewBox="0 0 64 48" aria-hidden="true"><path d="M3 42h58M9 40V20L32 5l23 15v20M17 24h30M20 40V29h24v11"/></svg>';
}