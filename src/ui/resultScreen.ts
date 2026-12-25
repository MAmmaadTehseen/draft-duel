import type { Entry } from '../core/leaderboard';
import { hero } from '../core/heroes';
import { explain } from '../core/match';
import type { FlowState } from '../flow/flow';
import type { HeroId, Roof, Seat } from '../core/types';
import { heroPortrait } from './portraits';

const ROOF_NAMES = ['Left roof', 'Middle roof', 'Right roof'] as const;

export function createResultScreen(state: FlowState, entries: readonly Entry[]): HTMLElement {
  const result = state.result;
  if (!result) throw new Error('Result screen requires a completed match');

  const section = document.createElement('main');
  section.className = 'stage screen screen--result';
  section.innerHTML = `
    <div class="result-layout">
      <header class="result-heading"><p class="eyebrow">The rooftops decide</p><h1>Player ${result.winner + 1} wins</h1>
        <p class="result-rooftop-count">Player 1: ${result.roofsWon[0]} ${pluralize(result.roofsWon[0], 'rooftop')} <span>·</span> Player 2: ${result.roofsWon[1]} ${pluralize(result.roofsWon[1], 'rooftop')}</p>
        <p class="result-explanation" data-testid="explain">${explain(result)}</p>
      </header>
      <div class="result-body">
        <section class="result-roofs" aria-label="Rooftop scores">${result.roofs.map(({ roof, fighters, winner }) => `
          <article class="result-roof" data-testid="result-roof-${roof}" data-winner="${winner === null ? 'tie' : winner}" aria-label="${ROOF_NAMES[roof]}: ${winner === null ? 'tied' : `Player ${winner + 1} wins`}">
            ${rooftopPlayerMarkup(fighters[0].hero, fighters[0].score, 0, roof, winner)}
            <div class="result-roof-center"><strong>${ROOF_NAMES[roof]}</strong><span>${winner === null ? 'Tied rooftop' : `Player ${winner + 1} wins`}</span></div>
            ${rooftopPlayerMarkup(fighters[1].hero, fighters[1].score, 1, roof, winner)}
          </article>`).join('')}</section>
        <section class="result-board" aria-label="Tonight's top 8"><h2>Tonight's top 8</h2>
          ${entries.length > 0 ? `<ol>${entries.slice(0, 8).map((entry, index) => boardRow(entry, index, state.savedName === entry.name)).join('')}</ol>` : '<p class="result-board-empty">No wins on the board yet.</p>'}
        </section>
      </div>
      <footer class="result-footer"><span>Press confirm for a rematch</span></footer>
    </div>`;
  return section;
}

function rooftopPlayerMarkup(id: HeroId, score: number, seat: Seat, roof: Roof, winner: Seat | null): string {
  const character = hero(id);
  const winnerMark = winner === seat ? `<span class="result-roof-winner" data-testid="result-won-${roof}">✓ WON</span>` : '';
  const portrait = `<span class="result-roof-portrait style-${character.style}">${heroPortrait(id)}</span>`;
  const copy = `<span class="result-roof-copy"><span class="result-roof-seat">Player ${seat + 1}</span><strong data-testid="result-name-${seat}-${roof}">${character.name}</strong>${winnerMark}</span>`;
  const points = `<b class="result-roof-score" data-testid="result-score-${seat}-${roof}">${score}</b>`;
  const player = seat === 0 ? `${portrait}${copy}${points}` : `${points}${copy}${portrait}`;
  return `<div class="result-roof-player result-roof-player--p${seat + 1}${winner === seat ? ' is-winner' : ''}" data-seat="${seat}">${player}</div>`;
}

function boardRow(entry: Entry, rank: number, isNew: boolean): string {
  return `<li class="result-board-row${isNew ? ' result-board-row--new' : ''}" data-testid="board-row" data-new-entry="${isNew}">
    <span class="board-rank">${rank + 1}</span><strong>${entry.name}</strong><span class="board-new-mark">${isNew ? 'NEW' : ''}</span><b>${entry.wins}</b>
  </li>`;
}

function pluralize(count: number, noun: string): string {
  return count === 1 ? noun : `${noun}s`;
}