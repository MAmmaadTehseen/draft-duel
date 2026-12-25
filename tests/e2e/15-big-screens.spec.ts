import { expect, test, type Page } from '@playwright/test';
import { cutTexts, expectScreen, open, overlaps, playDraft, smallTexts, startDraft } from './helpers';

/** The smallest height of the matching elements, as a share of the window's height. */
const smallest = (page: Page, selector: string) => page.locator(selector).evaluateAll((all) =>
  Math.min(...all.map((e) => e.getBoundingClientRect().height)) / innerHeight);
const fontShare = (page: Page, selector: string) => page.locator(selector).first().evaluate((e) =>
  parseFloat(getComputedStyle(e).fontSize) / innerHeight);

async function expectReadable(page: Page): Promise<void> {
  await page.waitForTimeout(400);
  expect(await smallTexts(page, '#app .stage:not([data-testid="attract-demo"] .stage)', 0.0215)).toEqual([]);
  const scroll = await page.evaluate(() => {
    const d = document.documentElement;
    return [d.scrollWidth - d.clientWidth, d.scrollHeight - d.clientHeight];
  });
  expect(scroll).toEqual([0, 0]);
}

for (const [width, height] of [[1280, 720], [1366, 768], [1920, 1080], [2560, 1440], [3840, 2160]] as const) {
  test(`every screen is the same picture at ${width}x${height}`, async ({ page }) => {
    test.setTimeout(150_000);
    await page.setViewportSize({ width, height });
    const errors = await open(page);
    await page.keyboard.press('Space');
    await expectScreen(page, 'ready');
    await expectReadable(page);
    expect(await smallest(page, '[data-testid^="rule-"] .hero-portrait')).toBeGreaterThanOrEqual(0.08);
    await expect(page.getByTestId('rule-2')).toContainText('Win the most rooftops');
    expect(await cutTexts(page, '[data-testid^="rule-"], .ready-player')).toEqual([]);

    await page.keyboard.press('Enter');
    await expectScreen(page, 'draft');
    await expectReadable(page);
    expect(await fontShare(page, '[data-testid="turn-action"]')).toBeGreaterThanOrEqual(0.04);
    expect(await smallest(page, '[data-testid^="hero-"] .hero-portrait')).toBeGreaterThanOrEqual(0.08);
    expect(await cutTexts(page, '[data-testid="turn"], [data-testid^="hero-"], [data-testid^="team-"]')).toEqual([]);

    await playDraft(page);
    await expectScreen(page, 'match');
    await expect(page.getByTestId('verdict')).toBeVisible({ timeout: 40_000 });
    await expectReadable(page);
    expect(await fontShare(page, '[data-testid="verdict"] h2')).toBeGreaterThanOrEqual(0.06);
    expect(await cutTexts(page, '.match-fighter, [data-testid="verdict"]')).toEqual([]);
    expect(await overlaps(page, '[data-testid="verdict"]', '[data-testid^="score-"], [data-testid^="reasons-"], [data-testid^="flag-"]')).toEqual([]);

    await page.keyboard.press('Space');
    await page.keyboard.press('Enter');
    await expectScreen(page, 'name');
    await expectReadable(page);
    await expectScreen(page, 'result', 40_000); // nobody enters a name
    await expectReadable(page);
    expect(await smallest(page, '[data-testid^="result-roof-"] .hero-portrait')).toBeGreaterThanOrEqual(0.12);
    expect(await fontShare(page, '[data-testid="result-score-0-0"]')).toBeGreaterThanOrEqual(0.05);
    expect(await cutTexts(page, '[data-testid^="result-roof-"]')).toEqual([]);
    expect(errors).toEqual([]);
  });
}
