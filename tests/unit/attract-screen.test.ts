import { describe, expect, it } from 'vitest';
import { currentTurn, teams } from '../../src/core/draft';
import { DRAFT_ORDER } from '../../src/core/heroes';
import { createAttractDemo } from '../../src/ui/attractScreen';

describe('attract demo', () => {
  it('uses a completed, deterministic draft and produces a three-roof match', () => {
    const first = createAttractDemo(41);
    const second = createAttractDemo(41);
    const finalDraft = first.drafts.at(-1)!;

    expect(first.drafts.map(({ step }) => step)).toEqual(
      Array.from({ length: DRAFT_ORDER.length + 1 }, (_, step) => step),
    );
    expect(first.drafts.slice(0, -1).map(currentTurn)).toEqual(DRAFT_ORDER);
    expect(currentTurn(finalDraft)).toBeNull();
    expect(teams(finalDraft)).not.toBeNull();
    expect(first.result.roofs).toHaveLength(3);
    expect(first.result).toEqual(second.result);
    expect(first.drafts).toEqual(second.drafts);
  });
});