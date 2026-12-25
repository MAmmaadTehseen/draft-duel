import { describe, expect, it } from 'vitest';
import { hero } from '../../src/core/heroes';
import { playMatch } from '../../src/core/match';
import { createFlow } from '../../src/flow/flow';
import { createResultScreen } from '../../src/ui/resultScreen';

const TEAM = ['chai-comet', 'samovar-sid', 'wick-warden'] as const;
const result = playMatch([TEAM, TEAM], []);

function renderResultMarkup(): string {
  const documentDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'document');
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: { createElement: () => ({}) },
  });

  try {
    const state = { ...createFlow(0, 1), screen: 'result' as const, result };
    return createResultScreen(state, []).innerHTML;
  } finally {
    if (documentDescriptor) Object.defineProperty(globalThis, 'document', documentDescriptor);
    else Reflect.deleteProperty(globalThis, 'document');
  }
}

describe('result screen rooftop rows', () => {
  it('hooks every hero name and only marks decisive rooftops', () => {
    const markup = renderResultMarkup();

    for (const { roof, fighters, winner } of result.roofs) {
      for (const seat of [0, 1] as const) {
        const name = hero(fighters[seat].hero).name;
        expect(markup).toContain(`data-testid="result-name-${seat}-${roof}">${name}</strong>`);
      }

      if (winner === null) {
        expect(markup).not.toContain(`data-testid="result-won-${roof}"`);
      } else {
        expect(markup).toContain(`data-testid="result-won-${roof}">✓ WON</span>`);
      }
    }
  });
});