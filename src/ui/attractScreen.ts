import { choose, createDraft, isFree, teams, type DraftState } from '../core/draft';
import { HEROES } from '../core/heroes';
import { playMatch, type MatchResult } from '../core/match';
import { createRng, pickHot } from '../core/rng';
import { MATCH_MS } from '../core/timing';
import type { HeroId } from '../core/types';
import type { FlowState } from '../flow/flow';
import type { Entry } from '../core/leaderboard';
import { createDraftScreen } from './draftScreen';
import { createMatchScreen, updateMatchScreen } from './matchScreen';

interface AttractDemo {
  readonly drafts: readonly DraftState[];
  readonly result: MatchResult;
}

const SCRIPTED_CHOICES: readonly HeroId[] = [
  'wick-warden',
  'chai-comet',
  'patang-pip',
  'samovar-sid',
  'tukka-tuk',
  'gusty-gul',
  'firefly-fizz',
  'auntie-ironlid',
];

const DEMO_TURN_MS = 850;
const DEMO_MATCH_MS = MATCH_MS / 4;
const DEMO_VERDICT_HOLD_MS = 1_200;
let cachedSeed: number | null = null;
let cachedDemo: AttractDemo | null = null;

export function createAttractDemo(seed: number): AttractDemo {
  const drafts: DraftState[] = [createDraft(pickHot(createRng(seed)))];
  for (const id of SCRIPTED_CHOICES) {
    const previous = drafts[drafts.length - 1]!;
    drafts.push(choose(previous, id));
  }

  const finalDraft = drafts[drafts.length - 1]!;
  const completedTeams = teams(finalDraft);
  if (!completedTeams) throw new Error('Attract demo draft did not finish');

  return { drafts, result: playMatch(completedTeams, finalDraft.hot) };
}

export function createAttractScreen(state: FlowState, entries: readonly Entry[]): HTMLElement {
  const section = document.createElement('main');
  section.className = 'stage screen screen--attract';
  section.innerHTML = `
    <div class="attract-layout">
      <section class="attract-copy" aria-label="Welcome to Draft Duel">
        <p class="attract-kicker"><span aria-hidden="true">✦</span> A rooftop showdown</p>
        <div class="attract-title-wrap"><h1>Draft Duel</h1><p>Pick your crew.<br>Read the match.<br>Own the night.</p></div>
        <div class="attract-press"><span class="keycap">SPACE</span><span>or</span><span class="keycap">ENTER</span><strong>to play</strong></div>
        ${entries.length > 0 ? `<section class="attract-leaders" aria-label="Tonight's top 3">
          <h2>Tonight's top 3</h2>
          <ol>${entries.slice(0, 3).map((entry, index) => boardRow(entry, index)).join('')}</ol>
        </section>` : ''}
      </section>
      <section class="attract-showcase" aria-label="A sample draft and match">
        <div class="attract-showcase-heading"><span>See how it plays</span><span class="attract-live"><i aria-hidden="true"></i> LIVE DEMO</span></div>
        <div class="attract-preview" data-testid="attract-demo" aria-label="Looping sample draft and rooftop match"></div>
      </section>
    </div>`;
  updateAttractScreen(section, state, state.enteredAt);
  return section;
}

export function updateAttractScreen(root: HTMLElement, state: FlowState, now: number): void {
  const screen = root.matches('.screen--attract') ? root : root.querySelector<HTMLElement>('.screen--attract');
  const preview = screen?.querySelector<HTMLElement>('.attract-preview');
  if (!screen || !preview) return;

  if (cachedSeed !== state.seed || !cachedDemo) {
    cachedDemo = createAttractDemo(state.seed);
    cachedSeed = state.seed;
  }
  const demo = cachedDemo;
  const draftDuration = demo.drafts.length * DEMO_TURN_MS;
  const cycleDuration = draftDuration + DEMO_MATCH_MS + DEMO_VERDICT_HOLD_MS;
  const elapsed = Math.max(0, now - state.enteredAt) % cycleDuration;

  if (elapsed < draftDuration) {
    const frame = Math.min(demo.drafts.length - 1, Math.floor(elapsed / DEMO_TURN_MS));
    const key = `draft:${frame}`;
    if (preview.dataset['frame'] !== key) {
      const draft = demo.drafts[frame]!;
      const cursor = SCRIPTED_CHOICES[draft.step]
        ?? HEROES.find(({ id }) => isFree(draft, id))?.id
        ?? HEROES[0]!.id;
      const demoState: FlowState = { ...state, screen: 'draft', draft, result: null, cursor, turnEndsAt: 0 };
      preview.replaceChildren(createDraftScreen(demoState));
      preview.dataset['frame'] = key;
    }
    return;
  }

  const matchElapsed = elapsed - draftDuration;
  const key = 'match';
  if (preview.dataset['frame'] !== key) {
    preview.replaceChildren(createMatchScreen(demo.result, 0));
    preview.dataset['frame'] = key;
  }
  const playbackTime = Math.min(MATCH_MS, (matchElapsed / DEMO_MATCH_MS) * MATCH_MS);
  updateMatchScreen(preview, demo.result, playbackTime);
}

function boardRow(entry: Entry, rank: number): string {
  return `<li class="attract-board-row" data-testid="board-row"><span class="board-rank">${rank + 1}</span><strong>${entry.name}</strong><span>${entry.wins} ${entry.wins === 1 ? 'win' : 'wins'}</span></li>`;
}