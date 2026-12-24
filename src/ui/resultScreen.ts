import type { Entry } from '../core/leaderboard';
import { hero } from '../core/heroes';
import { explain } from '../core/match';
import type { FlowState } from '../flow/flow';
import type { HeroId, Seat } from '../core/types';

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
        <section class="result-teams" aria-label="Both teams">${teamMarkup(result.roofs.map(({ fighters }) => fighters[0].hero), 0)}${teamMarkup(result.roofs.map(({ fighters }) => fighters[1].hero), 1)}</section>
        <section class="result-board" aria-label="Tonight's top 8"><h2>Tonight's top 8</h2>
          ${entries.length > 0 ? `<ol>${entries.slice(0, 8).map((entry, index) => boardRow(entry, index, state.savedName === entry.name)).join('')}</ol>` : '<p class="result-board-empty">No wins on the board yet.</p>'}
        </section>
      </div>
      <footer class="result-footer"><span>Press confirm for a rematch</span></footer>
    </div>`;
  return section;
}

function teamMarkup(ids: readonly HeroId[], seat: Seat): string {
  const label = seat === 0 ? 'Player 1 · Left' : 'Player 2 · Right';
  return `<article class="result-team result-team--p${seat + 1}"><h2>${label}</h2><ol>${ids.map((id, roof) => `<li><span>${ROOF_NAMES[roof]}</span><strong>${hero(id).name}</strong></li>`).join('')}</ol></article>`;
}

function boardRow(entry: Entry, rank: number, isNew: boolean): string {
  return `<li class="result-board-row${isNew ? ' result-board-row--new' : ''}" data-testid="board-row" data-new-entry="${isNew}">
    <span class="board-rank">${rank + 1}</span><strong>${entry.name}</strong><span class="board-new-mark">${isNew ? 'NEW' : ''}</span><b>${entry.wins}</b>
  </li>`;
}

function pluralize(count: number, noun: string): string {
  return count === 1 ? noun : `${noun}s`;
}