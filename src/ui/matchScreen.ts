import { TUNING, hero } from '../core/heroes';
import { explain, type MatchResult, type ReasonKind } from '../core/match';
import { buildTimeline, type TimelineEvent } from '../core/timeline';
import type { Roof, Seat, Style } from '../core/types';
import { heroPortrait } from './portraits';

type ReasonEvent = Extract<TimelineEvent, { readonly type: 'reason' }>;

interface RoofFrame {
  readonly roof: Roof;
  readonly scores: readonly [number, number];
  readonly reasons: readonly [readonly ReasonEvent[], readonly ReasonEvent[]];
  readonly ended: boolean;
  readonly winner: Seat | null;
}

interface MatchFrame {
  readonly activeRoof: Roof | null;
  readonly roofs: readonly RoofFrame[];
  readonly verdict: Seat | null;
}

interface MutableRoofFrame {
  roof: Roof;
  scores: [number, number];
  reasons: [ReasonEvent[], ReasonEvent[]];
  ended: boolean;
  winner: Seat | null;
}

const ROOF_NAMES = ['Left', 'Middle', 'Right'] as const;
const REASON_NAMES: Readonly<Record<ReasonKind, string>> = {
  hot: 'Hot',
  counter: 'Counter',
  kettle: 'Full Boil',
  kite: 'Tailwind',
  drum: 'Drumroll',
  home: 'Home',
  blocked: 'Counter blocked',
};

export function getMatchFrame(result: MatchResult, elapsedMs: number): MatchFrame {
  const at = Number.isFinite(elapsedMs) ? Math.max(0, elapsedMs) : 0;
  const roofs: MutableRoofFrame[] = result.roofs.map(({ roof }) => ({
    roof,
    scores: [TUNING.base, TUNING.base],
    reasons: [[], []],
    ended: false,
    winner: null,
  }));
  let activeRoof: Roof | null = null;
  let verdict: Seat | null = null;

  for (const event of buildTimeline(result)) {
    if (event.at > at) break;
    if (event.type === 'roofStart') activeRoof = event.roof;
    if (event.type === 'reason') {
      roofs[event.roof]!.scores[event.seat] = event.scoreAfter;
      roofs[event.roof]!.reasons[event.seat].push(event);
    }
    if (event.type === 'roofEnd') {
      roofs[event.roof]!.ended = true;
      roofs[event.roof]!.winner = event.winner;
    }
    if (event.type === 'verdict') verdict = event.winner;
  }

  return { activeRoof, roofs, verdict };
}

export function createMatchScreen(result: MatchResult, elapsedMs: number): HTMLElement {
  const section = document.createElement('main');
  section.className = 'stage screen screen--match';
  section.innerHTML = `
    <div class="match-layout">
      <header class="match-top">
        <div class="match-brand"><span class="match-brand-mark" aria-hidden="true">◆</span><span>Draft Duel</span></div>
        <div class="match-title"><p class="eyebrow">The rooftop match</p><h1>Three rooftops. One winner.</h1></div>
        <p class="match-rule">Watch the score climb</p>
      </header>
      <section class="match-roofs" aria-label="Three rooftops">
        ${result.roofs.map(({ roof, fighters }) => `<article class="match-roof" data-roof="${roof}" data-active="false" aria-label="${ROOF_NAMES[roof]} rooftop">
          <header class="match-roof-heading"><h2>${ROOF_NAMES[roof]} rooftop</h2><span class="match-flag" data-testid="flag-${roof}" aria-label="Rooftop result pending"><span class="match-flag-pole"><span class="match-flag-cloth">?</span></span></span></header>
          <div class="match-fighters">
            ${fighters.map((fighter, seat) => fighterMarkup(fighter.hero, seat as Seat, roof)).join('')}
          </div>
        </article>`).join('')}
      </section>
      <footer class="match-footer"><span class="match-hint">Both press confirm to skip</span></footer>
    </div>`;
  updateMatchScreen(section, result, elapsedMs);
  return section;
}

export function updateMatchScreen(root: HTMLElement, result: MatchResult, elapsedMs: number): void {
  const screen = root.matches('.screen--match') ? root : root.querySelector<HTMLElement>('.screen--match');
  if (!screen) return;

  const frame = getMatchFrame(result, elapsedMs);
  for (const roof of frame.roofs) {
    const roofElement = screen.querySelector<HTMLElement>(`.match-roof[data-roof="${roof.roof}"]`);
    if (!roofElement) continue;
    roofElement.dataset['active'] = String(frame.activeRoof === roof.roof);

    for (const seat of [0, 1] as const) {
      const score = roofElement.querySelector<HTMLElement>(`[data-testid="score-${seat}-${roof.roof}"]`);
      const scoreText = String(roof.scores[seat]);
      if (score && score.textContent !== scoreText) {
        const number = document.createElement('span');
        number.className = 'match-score-pop';
        number.textContent = scoreText;
        score.replaceChildren(number);
      }

      const reasons = roofElement.querySelector<HTMLElement>(`[data-testid="reasons-${seat}-${roof.roof}"]`);
      const events = roof.reasons[seat];
      if (reasons) {
        let renderedCount = Number(reasons.dataset['reasonCount'] ?? 0);
        if (!Number.isInteger(renderedCount) || renderedCount > events.length) {
          reasons.querySelectorAll('.match-reason-pop:not(.match-base-chip)').forEach((chip) => chip.remove());
          renderedCount = 0;
        }
        for (const event of events.slice(renderedCount)) {
          const chip = document.createElement('span');
          chip.className = 'match-reason-pop';
          chip.textContent = reasonLabel(event);
          reasons.append(chip);
        }
        reasons.dataset['reasonCount'] = String(events.length);
      }
    }

    if (roof.ended) raiseFlag(roofElement, roof.winner);
  }

  if (frame.verdict !== null && !screen.querySelector('[data-testid="verdict"]')) {
    const layout = screen.querySelector<HTMLElement>('.match-layout');
    const header = screen.querySelector<HTMLElement>('.match-top');
    const verdict = document.createElement('section');
    verdict.className = 'match-verdict';
    verdict.dataset['winner'] = String(frame.verdict);
    verdict.dataset['testid'] = 'verdict';
    verdict.setAttribute('aria-label', 'Match verdict');
    verdict.innerHTML = `<h2>Player ${frame.verdict + 1} wins</h2>
      <p class="match-roof-count">Player 1: ${result.roofsWon[0]} ${pluralize(result.roofsWon[0], 'rooftop')} · Player 2: ${result.roofsWon[1]} ${pluralize(result.roofsWon[1], 'rooftop')}</p>
      <p class="match-explanation" data-testid="explain">${explain(result)}</p>`;
    layout?.setAttribute('data-verdict', 'true');
    header?.replaceChildren(verdict);
    const hint = screen.querySelector<HTMLElement>('.match-hint');
    if (hint) hint.hidden = true;
  }
}

function fighterMarkup(id: Parameters<typeof hero>[0], seat: Seat, roof: Roof): string {
  const character = hero(id);
  return `<article class="match-fighter style-${character.style} match-fighter--p${seat + 1}" data-seat="${seat}" aria-label="Player ${seat + 1}, ${character.name}">
    <div class="match-fighter-head"><span class="match-seat">Player ${seat + 1}</span><strong class="match-score" data-testid="score-${seat}-${roof}"><span class="match-score-pop">${TUNING.base}</span></strong></div>
    <div class="match-fighter-art" aria-hidden="true">${heroPortrait(character.id)}</div>
    <div class="match-fighter-name">${character.name}</div>
    <div class="match-style-label">${styleIcon(character.style)}<span>${title(character.style)} · ${styleShape(character.style)}</span></div>
    <div class="match-reason match-reasons" data-seat="${seat}" data-reason-count="0" data-testid="reasons-${seat}-${roof}" aria-live="polite"><span class="match-reason-pop match-base-chip">Base ${TUNING.base}</span></div>
  </article>`;
}

function raiseFlag(roofElement: HTMLElement, winner: Seat | null): void {
  const flag = roofElement.querySelector<HTMLElement>('.match-flag');
  if (!flag) return;
  const value = winner === null ? 'tie' : String(winner);
  if (flag.dataset['winner'] === value) return;
  flag.dataset['winner'] = value;
  flag.dataset['raised'] = 'true';
  flag.setAttribute('aria-label', winner === null ? 'Tied rooftop' : `Player ${winner + 1} wins this rooftop`);
  const cloth = flag.querySelector<HTMLElement>('.match-flag-cloth');
  if (cloth) cloth.textContent = winner === null ? 'TIE' : `P${winner + 1}`;
}

function reasonLabel(event: ReasonEvent): string {
  if (event.reason.kind === 'blocked') return REASON_NAMES.blocked;
  return `${REASON_NAMES[event.reason.kind]} +${event.reason.points}`;
}

function pluralize(count: number, word: string): string {
  return count === 1 ? word : `${word}s`;
}

function styleIcon(style: Style): string {
  const shape = style === 'dash'
    ? '<path d="M4 24 28 6v13h16v11H28v13Z" />'
    : style === 'lob'
      ? '<path d="M6 38Q24 4 42 38M10 38h28" />'
      : '<path d="M8 8h32v18q0 12-16 20Q8 38 8 26Z" />';
  return `<svg class="match-style-icon match-style-icon--${style}" viewBox="0 0 48 48" aria-hidden="true">${shape}</svg>`;
}

function styleShape(style: Style): string {
  if (style === 'dash') return 'arrow';
  return style === 'lob' ? 'arc' : 'shield';
}

function title(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}