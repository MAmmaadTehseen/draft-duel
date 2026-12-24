import { expect, test } from '@playwright/test';
import { cutTexts, expectScreen, open, overlaps, playDraft, SIZES, smallTexts, startDraft } from './helpers';

const ROOFS = [0, 1, 2] as const;
const SEATS = [0, 1] as const;

for (const size of SIZES) {
  for (const seed of [5, 11]) {
    test(`shows every point and hides none, seed ${seed} at ${size.width}x${size.height}`, async ({ page }) => {
      test.setTimeout(100_000); // a real match and an unused name screen take 50 seconds
      await page.setViewportSize(size);
      const errors = await open(page, `seed=${seed}`);
      await startDraft(page);
      await playDraft(page);
      await expectScreen(page, 'match');
      const widths = await page.locator('.match-fighter').evaluateAll((all) => all.map((e) =>
        e.querySelector('.match-fighter-art svg')!.getBoundingClientRect().width / e.getBoundingClientRect().width));
      expect(Math.min(...widths)).toBeGreaterThanOrEqual(0.7);

      await expect(page.getByTestId('verdict')).toBeVisible({ timeout: 28_000 });
      await page.waitForTimeout(700);
      const scores: Record<string, number> = {};
      for (const roof of ROOFS) {
        for (const seat of SEATS) {
          const score = Number(await page.getByTestId(`score-${seat}-${roof}`).innerText());
          const chips = await page.getByTestId(`reasons-${seat}-${roof}`).innerText();
          expect(chips.toLowerCase()).toContain('base');
          const points = [...chips.matchAll(/\d+/g)].reduce((sum, [n]) => sum + Number(n), 0);
          expect(points, `chips of player ${seat + 1} on rooftop ${roof}: ${chips}`).toBe(score);
          scores[`${seat}-${roof}`] = score;
        }
      }
      expect(await overlaps(page, '[data-testid="verdict"]', '[data-testid^="score-"], [data-testid^="reasons-"], [data-testid^="flag-"]')).toEqual([]);
      expect(await smallTexts(page, '#app')).toEqual([]);
      expect(await cutTexts(page, '.match-fighter, [data-testid="verdict"]')).toEqual([]);

      await page.keyboard.press('Space');
      await page.keyboard.press('Enter');
      await expectScreen(page, 'name');
      await expectScreen(page, 'result', 25_000); // nobody enters a name
      for (const roof of ROOFS) {
        const row = page.getByTestId(`result-roof-${roof}`);
        const [left, right] = SEATS.map((seat) => scores[`${seat}-${roof}`]!) as [number, number];
        await expect(page.getByTestId(`result-score-0-${roof}`)).toHaveText(String(left));
        await expect(page.getByTestId(`result-score-1-${roof}`)).toHaveText(String(right));
        await expect(row).toHaveAttribute('data-winner', left === right ? 'tie' : left > right ? '0' : '1');
        expect(await row.locator('svg').count()).toBeGreaterThanOrEqual(2);
      }
      expect(await smallTexts(page, '#app')).toEqual([]);
      expect(await cutTexts(page, '[data-testid^="result-roof-"]')).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
}
