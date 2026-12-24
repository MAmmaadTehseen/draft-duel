import { expect, test } from '@playwright/test';
import { cutTexts, expectScreen, open, SIZES, smallTexts } from './helpers';

for (const size of SIZES) {
  test(`explains the rules with real heroes at ${size.width}x${size.height}`, async ({ page }) => {
    await page.setViewportSize(size);
    const errors = await open(page);
    await page.keyboard.press('Space');
    await expectScreen(page, 'ready');

    const lines = page.getByTestId('rule-0').getByTestId('beats');
    await expect(lines).toHaveCount(3);
    const pairs = await lines.evaluateAll((all) => all.map((e) => {
      const { winner, loser } = (e as HTMLElement).dataset;
      return { pair: `${winner}>${loser}`, text: e.textContent!.toLowerCase(), pictures: e.querySelectorAll('svg').length };
    }));
    expect(pairs.map((p) => p.pair).sort()).toEqual(['dash>lob', 'guard>dash', 'lob>guard']);
    for (const { pair, text, pictures } of pairs) {
      for (const word of [...pair.split('>'), 'beats']) expect(text).toContain(word);
      expect(pictures).toBeGreaterThanOrEqual(2);
    }
    await expect(page.getByTestId('rule-0')).toContainText('+3');
    for (const effect of ['+2 each', '+1 whole team', '+2 last roof', 'No counters']) {
      await expect(page.getByTestId('rule-1')).toContainText(effect);
    }
    expect(await page.getByTestId('rule-2').locator('svg').count()).toBeGreaterThanOrEqual(1);

    expect(await smallTexts(page, '#app')).toEqual([]);
    expect(await cutTexts(page, '[data-testid^="rule-"], .ready-player')).toEqual([]);
    for (const seat of [0, 1]) {
      const lineCount = await page.getByTestId(`ready-name-${seat}`).evaluate((e) => {
        const range = document.createRange();
        range.selectNodeContents(e);
        return range.getBoundingClientRect().height / parseFloat(getComputedStyle(e).fontSize);
      });
      expect(lineCount).toBeLessThan(1.7);
    }
    const drawn = await page.locator('[data-testid^="rule-"] svg').evaluateAll((all) => all.every((e) => {
      const box = e.getBoundingClientRect();
      const card = e.closest('[data-testid^="rule-"]')!.getBoundingClientRect();
      return box.width > 0 && box.left >= card.left - 1 && box.right <= card.right + 1 && box.top >= card.top - 1 && box.bottom <= card.bottom + 1;
    }));
    expect(drawn).toBe(true);
    expect(errors).toEqual([]);
  });
}
