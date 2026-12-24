import { expect, test, type Page } from '@playwright/test';
import { cutTexts, open, overlaps, SIZES } from './helpers';

const DEMO = '[data-testid="attract-demo"]';

async function expectInside(page: Page, selector: string): Promise<void> {
  const outside = await page.locator(DEMO).evaluate((demo, sel) => {
    const o = demo.getBoundingClientRect();
    return [...demo.querySelectorAll(sel)].map((e) => e.getBoundingClientRect())
      .filter((b) => b.left < o.left - 1 || b.right > o.right + 1 || b.top < o.top - 1 || b.bottom > o.bottom + 1).length;
  }, selector);
  expect(outside).toBe(0);
}

for (const size of SIZES) {
  test(`the demo is a small copy of the real screens at ${size.width}x${size.height}`, async ({ page }) => {
    await page.setViewportSize(size);
    await open(page, 'seed=5&speed=2');
    const demo = page.locator(DEMO);
    await expect(demo.locator('.screen--draft')).toBeVisible();
    await expect(demo.locator('[data-testid^="hero-"][data-state="p2"]').first()).toBeVisible();
    await expectInside(page, '[data-testid^="hero-"], [data-testid^="slot-"], [data-testid="turn"]');
    expect(await cutTexts(page, `${DEMO} .hero-name, ${DEMO} [data-testid^="slot-"]`)).toEqual([]);
    expect(await overlaps(page, `${DEMO} [data-testid="turn"]`, `${DEMO} .badge-header`)).toEqual([]);

    await expect(demo.locator('.screen--match')).toBeVisible();
    await expectInside(page, '[data-testid^="score-"], [data-testid^="flag-"]');
    expect(await overlaps(page, `${DEMO} h1`, `${DEMO} [data-testid^="flag-"], ${DEMO} [data-testid^="score-"]`)).toEqual([]);
  });
}

test('the demo keeps its shape and size share when the window changes', async ({ page }) => {
  const errors = await open(page);
  for (const size of SIZES) {
    await page.setViewportSize(size);
    await expect(async () => {
      const box = (await page.locator(DEMO).boundingBox())!;
      const stage = (await page.locator(`${DEMO} .stage`).first().boundingBox())!;
      expect(Math.abs(box.width / box.height - 16 / 9)).toBeLessThan(0.05);
      expect(box.width).toBeGreaterThan(size.width * 0.5);
      expect(Math.abs(stage.width - box.width)).toBeLessThan(8);
      expect(Math.abs(stage.height - box.height)).toBeLessThan(8);
    }).toPass({ timeout: 5_000 });
  }
  expect(errors).toEqual([]);
});
