import { currentTurn, type DraftState } from '../core/draft';
import { BADGES, BEATS, HEROES, HOME, STYLES } from '../core/heroes';
import type { Badge, Hero, HeroId, Seat, Style } from '../core/types';
import type { FlowState } from '../flow/flow';
import { TURN_MS } from '../core/timing';

const BADGE_DETAILS: Readonly<Record<Badge, { readonly combo: string; readonly effect: string }>> = {
  kettle: { combo: 'Full Boil', effect: '+2 Kettle' },
  kite: { combo: 'Tailwind', effect: '+1 team' },
  drum: { combo: 'Drumroll', effect: '+2 last roof' },
  lantern: { combo: 'Dazzle', effect: 'blocks counters' },
};

const ROOF_NAMES = ['Left roof', 'Middle roof', 'Right roof'] as const;

export function heroDraftState(draft: DraftState, id: HeroId): 'free' | 'banned' | 'p1' | 'p2' {
  if (draft.bans.includes(id)) return 'banned';
  if (draft.picks[0].includes(id)) return 'p1';
  if (draft.picks[1].includes(id)) return 'p2';
  return 'free';
}

export function counterTarget(draft: DraftState, seat: Seat): HeroId | null {
  const roof = draft.picks[seat].length;
  const opponentSeat: Seat = seat === 0 ? 1 : 0;
  return draft.picks[opponentSeat][roof] ?? null;
}

export function counters(hero: Hero, target: Hero | null): boolean {
  return target !== null && BEATS[hero.style] === target.style;
}

export function createDraftScreen(state: FlowState): HTMLElement {
  const draft = state.draft;
  if (!draft) throw new Error('Draft screen requires an active draft');

  const turn = currentTurn(draft);
  const section = document.createElement('main');
  section.className = 'stage screen screen--draft';
  section.innerHTML = `
    <div class="draft-layout">
      <header class="draft-top">
        <div class="brand-lockup"><span class="brand-mark" aria-hidden="true">${styleIcon('dash')}</span><span>Draft Duel</span></div>
        ${turn ? turnHeader(turn.seat, turn.kind, draft) : '<div class="turn-banner" data-testid="turn" data-seat="0" data-kind="pick"><span class="turn-player">Draft complete</span></div>'}
        <div class="draft-hint"><span class="hot-dot" aria-hidden="true"></span><span>HOT heroes get +1</span></div>
      </header>
      ${teamPanel(0, draft)}
      ${heroGrid(state, draft, turn?.seat ?? 0)}
      ${teamPanel(1, draft)}
    </div>`;
  return section;
}

export function updateDraftTimer(root: HTMLElement, state: FlowState, now: number): void {
  if (state.screen !== 'draft' || !state.draft || state.turnEndsAt <= 0) return;
  const timer = root.querySelector<HTMLElement>('[data-testid="turn-timer"]');
  const seconds = root.querySelector<HTMLElement>('[data-testid="turn-seconds"]');
  if (!timer || !seconds) return;

  const remaining = Math.max(0, state.turnEndsAt - now);
  timer.style.width = `${Math.max(0, Math.min(1, remaining / TURN_MS)) * 100}%`;
  const display = String(Math.ceil(remaining / 1000));
  if (seconds.textContent !== display) seconds.textContent = display;
}

function turnHeader(seat: Seat, kind: 'ban' | 'pick', draft: DraftState): string {
  const roof = kind === 'pick' ? draft.picks[seat].length : -1;
  const label = kind === 'ban' ? 'BAN A HERO' : `PICK FOR ${ROOF_NAMES[roof]?.toUpperCase() ?? 'ROOFTOP'}`;
  const playerName = seat === 0 ? 'PLAYER 1 · LEFT' : 'PLAYER 2 · RIGHT';
  return `<div class="turn-banner turn-banner--p${seat + 1}" data-testid="turn" data-seat="${seat}" data-kind="${kind}">
    <div class="turn-copy"><span class="turn-player">${playerName}</span><strong>${label}</strong></div>
    <div class="turn-clock"><span data-testid="turn-seconds">7</span><span class="seconds-label">SEC</span></div>
    <div class="timer-track" aria-label="Turn time remaining"><span data-testid="turn-timer"></span></div>
  </div>`;
}

function teamPanel(seat: Seat, draft: DraftState): string {
  const picks = draft.picks[seat];
  const ban = draft.bans[seat];
  const combo = activeCombo(picks);
  const seatLabel = seat === 0 ? 'PLAYER 1' : 'PLAYER 2';
  const slots = [0, 1, 2].map((roof) => {
    const id = picks[roof];
    const hero = id ? findHero(id) : null;
    const home = seat === HOME.seat && roof === HOME.roof;
    return `<li class="team-slot${home ? ' team-slot--home' : ''}" data-testid="slot-${seat}-${roof}" data-hero="${id ?? ''}">
      <span class="slot-number">${roof + 1}</span><span class="slot-copy"><span class="slot-roof">${home ? 'Home +1' : ROOF_NAMES[roof]}</span><strong>${hero?.name ?? 'Open roof'}</strong></span>
    </li>`;
  }).join('');

  return `<aside class="team-panel team-panel--p${seat + 1}" aria-label="${seatLabel} team">
    <h2>${seatLabel}<span>${seat === 0 ? 'LEFT' : 'RIGHT'}</span></h2>
    <div class="team-ban"><span>Ban</span><strong>${ban ? findHero(ban).name : 'None yet'}</strong></div>
    <ol class="team-slots">${slots}</ol>
    <div class="combo-panel"><span class="combo-label">ACTIVE COMBO</span>${combo ? `<div class="combo-active">${badgeIcon(combo)}<div><strong>${BADGE_DETAILS[combo].combo}</strong><span>${BADGE_DETAILS[combo].effect}</span></div></div>` : '<strong class="combo-empty">Not yet active</strong>'}</div>
  </aside>`;
}

function heroGrid(state: FlowState, draft: DraftState, seat: Seat): string {
  const targetId = counterTarget(draft, seat);
  const target = targetId ? findHero(targetId) : null;
  const badgeHeadings = BADGES.map((badge) => `<div class="badge-header badge-header--${badge}">${badgeIcon(badge)}<span>${title(badge)}</span><small>${BADGE_DETAILS[badge].combo}</small></div>`).join('');
  const rows = STYLES.map((style) => {
    const cards = HEROES
      .filter((hero) => hero.style === style)
      .map((hero) => cardMarkup(hero, draft, state.cursor, target))
      .join('');
    return `<div class="style-header style-header--${style}">${styleIcon(style)}<span>${title(style)}</span><small>beats ${title(BEATS[style])}</small></div>${cards}`;
  }).join('');
  return `<section class="hero-table" aria-label="Hero draft grid">
    <div class="grid-corner"><span>STYLE</span><span>×</span><span>BADGE</span></div>
    ${badgeHeadings}${rows}
  </section>`;
}

function cardMarkup(hero: Hero, draft: DraftState, cursor: HeroId, target: Hero | null): string {
  const status = heroDraftState(draft, hero.id);
  const isHot = draft.hot.includes(hero.id);
  const isCursor = cursor === hero.id;
  const isCounter = status === 'free' && counters(hero, target);
  const taken = status === 'banned' ? 'Banned' : status === 'p1' ? 'P1 took' : status === 'p2' ? 'P2 took' : '';
  const attributes = `data-testid="hero-${hero.id}" data-state="${status}" data-hot="${isHot}" data-cursor="${isCursor}"${isCounter ? ' data-counters="true"' : ''}`;
  return `<article class="hero-card style-${hero.style} badge-${hero.badge}${isCursor ? ' is-cursor' : ''}${isCounter ? ' is-counter' : ''}${isHot ? ' is-hot' : ''}${status !== 'free' ? ' is-taken' : ''}" ${attributes} aria-label="${hero.name}, ${title(hero.style)}, ${title(hero.badge)}">
    <div class="hero-art" aria-hidden="true">${portrait(hero)}</div>
    <div class="hero-name">${hero.name}</div>
    <div class="hero-tags"><span class="style-tag">${styleIcon(hero.style)}${title(hero.style)}</span><span class="badge-tag">${badgeIcon(hero.badge)}</span>${isHot ? '<span class="hot-tag"><i aria-hidden="true">✦</i> HOT</span>' : ''}</div>
    ${taken ? `<div class="taken-ribbon">${taken}</div>` : ''}
    ${isCounter ? '<span class="counter-note">COUNTER</span>' : ''}
  </article>`;
}

function portrait(hero: Hero): string {
  const alternate = hero.badge === 'kite' || hero.badge === 'lantern';
  return `<svg viewBox="0 0 100 76" role="img" aria-label="${hero.name} portrait">
    <path class="portrait-shadow" d="M13 68 Q50 59 87 68" />
    <path class="portrait-cloak" d="M26 69 Q29 43 50 42 Q71 43 74 69Z" />
    <circle class="portrait-face" cx="50" cy="28" r="17" />
    <path class="portrait-hair" d="M32 27 Q34 7 51 9 Q68 9 69 28 Q59 20 48 21 Q40 22 32 27Z" />
    ${alternate ? '<path class="portrait-mark" d="M41 32 Q50 38 59 32" />' : '<circle class="portrait-mark" cx="44" cy="28" r="2" /><circle class="portrait-mark" cx="56" cy="28" r="2" />'}
    <path class="portrait-collar" d="M41 45 L50 54 L59 45" />
  </svg>`;
}

function activeCombo(picks: readonly HeroId[]): Badge | null {
  const counts = new Map<Badge, number>();
  for (const id of picks) {
    const badge = findHero(id).badge;
    const count = (counts.get(badge) ?? 0) + 1;
    if (count === 2) return badge;
    counts.set(badge, count);
  }
  return null;
}

function findHero(id: HeroId): Hero {
  return HEROES.find((hero) => hero.id === id)!;
}

function styleIcon(style: Style): string {
  const shape = style === 'dash'
    ? '<path d="M5 24 28 7v12h15v10H28v12Z" />'
    : style === 'lob'
      ? '<path d="M6 38Q24 4 42 38" /><path d="M10 38h28" />'
      : '<path d="M8 8h32v18q0 12-16 20Q8 38 8 26Z" />';
  return `<svg class="style-icon style-icon--${style}" viewBox="0 0 48 48" aria-hidden="true">${shape}</svg>`;
}

function badgeIcon(badge: Badge): string {
  const shape = badge === 'kettle'
    ? '<path d="M12 19h24l-3 18H15Z"/><path d="M17 16q7-10 14 0M36 23h5q5 8-4 10M19 11q-3-4 0-7M28 11q-3-4 0-7"/>'
    : badge === 'kite'
      ? '<path d="m24 4 17 20-17 20L7 24Z"/><path d="m24 4-2 20 2 20M9 26q7-3 13-2"/>'
      : badge === 'drum'
        ? '<ellipse cx="24" cy="13" rx="16" ry="7"/><path d="M8 13v20q16 12 32 0V13M8 23q16 10 32 0M8 32q16 10 32 0M17 8 12 4M31 8l5-4"/>'
        : '<path d="M14 18h20l-3 22H17Z"/><path d="M18 18q-1-12 6-12t6 12M11 24h26M20 31h8"/><path d="M24 1v-1M7 10 4 7M41 10l3-3"/>';
  return `<svg class="badge-icon badge-icon--${badge}" viewBox="0 0 48 48" aria-hidden="true">${shape}</svg>`;
}

function title(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}