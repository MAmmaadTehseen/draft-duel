import { describe, expect, it } from 'vitest';
import { BADGES, STYLES } from '../../src/core/heroes';
import { BADGE_DETAILS, badgeIcon, styleIcon } from '../../src/ui/heroSymbols';

describe('shared hero symbols', () => {
  it('renders the original style symbol for each style', () => {
    for (const style of STYLES) {
      expect(styleIcon(style)).toContain(`class="style-icon style-icon--${style}"`);
      expect(styleIcon(style)).toContain('aria-hidden="true"');
    }
  });

  it('renders the original badge symbol and draft wording for every badge', () => {
    const effects = ['+2 each', '+1 whole team', '+2 last roof', 'No counters'];
    for (const [index, badge] of BADGES.entries()) {
      expect(badgeIcon(badge)).toContain(`class="badge-icon badge-icon--${badge}"`);
      expect(BADGE_DETAILS[badge].effect).toBe(effects[index]);
    }
  });
});