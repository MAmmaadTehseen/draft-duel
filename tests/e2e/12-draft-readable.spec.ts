import { expect, test, type Page } from '@playwright/test';
import { cutTexts, open, SIZES, smallTexts, startDraft } from './helpers';

const fontShare = (page: Page, id: string) =>
  page.getByTestId(id).evaluate((e) => parseFloat(getComputedStyle(e).fontSize) / innerHeight);

/** Everything that colours the cursor card, so it does not matter whether it is a border, an outline or a glow. */
const cursorLook = (page: Page) => page.locator('[data-testid^="hero-"][data-cursor="true"]').evaluate((e) => {
  const s = getComputedStyle(e);
  return [s.borderTopColor, s.outlineColor, s.boxShadow].join('|');
});

for (const size of SIZES) {
  test(`reads from a distance at ${size.width}x${size.height}`, async ({ page }) => {
    await page.setViewportSize(size);
    await open(page);
    await startDraft(page);
    expect(await fontShare(page, 'turn-player')).toBeGreaterThanOrEqual(0.04);
    expect(await fontShare(page, 'turn-action')).toBeGreaterThanOrEqual(0.04);
    expect(await fontShare(page, 'turn-seconds')).toBeGreaterThanOrEqual(0.06);

    await page.keyboard.press('Space'); // ban
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter'); // ban
    await page.keyboard.press('d');
    await page.keyboard.press('Space'); // pick, so P2 now sees counter marks
    await expect(page.locator('[data-counters="true"]').first()).toBeVisible();
    await page.waitForTimeout(400);
    expect(await smallTexts(page, '#app')).toEqual([]);
    expect(await cutTexts(page, '[data-testid="turn"], [data-testid^="hero-"], [data-testid^="team-"], [data-testid^="combo-"]')).toEqual([]);

    const shares = await page.locator('[data-testid^="hero-"]').evaluateAll((cards) => cards.map((card) =>
      card.querySelector('svg')!.getBoundingClientRect().height / card.getBoundingClientRect().height));
    expect(Math.min(...shares)).toBeGreaterThanOrEqual(0.42);
  });
}

test('the headers say what a combo does', async ({ page }) => {
  await open(page);
  await startDraft(page);
  await expect(page.getByTestId('combo-kettle')).toContainText('+2 each');
  await expect(page.getByTestId('combo-kite')).toContainText('+1 whole team');
  await expect(page.getByTestId('combo-drum')).toContainText('+2 last roof');
  await expect(page.getByTestId('combo-lantern')).toContainText('No counters');
});

test('panel and cursor show whose turn it is', async ({ page }) => {
  await open(page);
  await startDraft(page);
  await page.keyboard.press('s');
  await expect(page.getByTestId('team-0')).toHaveAttribute('data-active', 'true');
  await expect(page.getByTestId('team-1')).toHaveAttribute('data-active', 'false');
  await expect(page.getByTestId('cursor-tag')).toHaveText('P1');
  await page.waitForTimeout(400);
  const first = await cursorLook(page);
  await page.keyboard.press('Space');
  await page.keyboard.press('ArrowDown');
  await expect(page.getByTestId('team-1')).toHaveAttribute('data-active', 'true');
  await expect(page.getByTestId('team-0')).toHaveAttribute('data-active', 'false');
  await expect(page.getByTestId('cursor-tag')).toHaveText('P2');
  await page.waitForTimeout(400);
  expect(await cursorLook(page)).not.toBe(first);
});
