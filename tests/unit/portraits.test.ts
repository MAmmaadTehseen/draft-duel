import { describe, expect, it } from 'vitest';
import { HEROES } from '../../src/core/heroes';
import { heroPortrait } from '../../src/ui/portraits';

describe('hero portraits', () => {
  it('provides a distinct labelled SVG for every hero', () => {
    const portraits = HEROES.map(({ id, name }) => ({ id, name, svg: heroPortrait(id) }));

    expect(portraits).toHaveLength(12);
    for (const { id, name, svg } of portraits) {
      expect(svg).toContain(`<svg class="hero-portrait" data-hero="${id}"`);
      expect(svg).toContain(`aria-label="${name} portrait"`);
      expect(svg).toContain('portrait-outline');
    }
    const artwork = portraits.map(({ svg }) => svg
      .replace(/<svg[^>]*>/, '')
      .replace(/<ellipse class="portrait-shadow"[^>]*\/>/, '')
      .replace(/<\/svg>$/, '')
      .trim());
    expect(new Set(artwork).size).toBe(12);
  });
});