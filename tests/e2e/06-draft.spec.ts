import { expect, test } from '@playwright/test';
import { expectScreen, open, playDraft, startDraft } from './helpers';

test('shows the grid, the turn and three hot heroes', async ({ page }) => {
  const errors = await open(page);
  await startDraft(page);
  await expect(page.locator('[data-testid^="hero-"]')).toHaveCount(12);
  await expect(page.locator('[data-testid^="hero-"][data-hot="true"]')).toHaveCount(3);
  await expect(page.locator('[data-testid^="hero-"][data-cursor="true"]')).toHaveCount(1);
  await expect(page.getByTestId('turn')).toHaveAttribute('data-seat', '0');
  await expect(page.getByTestId('turn')).toHaveAttribute('data-kind', 'ban');
  expect(errors).toEqual([]);
});

test('bans and picks land in the right place', async ({ page }) => {
  await open(page);
  await startDraft(page);
  await page.keyboard.press('Space'); // P1 bans the first hero
  await expect(page.getByTestId('hero-chai-comet')).toHaveAttribute('data-state', 'banned');
  await expect(page.getByTestId('turn')).toHaveAttribute('data-seat', '1');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await page.keyboard.press('d');
  await page.keyboard.press('Space');
  await expect(page.getByTestId('hero-tukka-tuk')).toHaveAttribute('data-state', 'p1');
  await expect(page.getByTestId('slot-0-0')).toHaveAttribute('data-hero', 'tukka-tuk');
  // P2 now answers a Dash: the free Guards are marked, a free Lob is not.
  await expect(page.getByTestId('hero-wick-warden')).toHaveAttribute('data-counters', 'true');
  await expect(page.getByTestId('hero-boomla')).not.toHaveAttribute('data-counters', 'true');
});

test('a full draft leads to the match', async ({ page }) => {
  const errors = await open(page);
  await startDraft(page);
  await playDraft(page);
  await expectScreen(page, 'match');
  expect(errors).toEqual([]);
});

for (const size of [{ width: 1280, height: 720 }, { width: 1920, height: 1080 }, { width: 3840, height: 2160 }]) {
  test(`fits ${size.width}x${size.height} without scrolling`, async ({ page }) => {
    await page.setViewportSize(size);
    await open(page);
    await startDraft(page);
    const overflow = await page.evaluate(() => {
      const d = document.documentElement;
      return { x: d.scrollWidth - d.clientWidth, y: d.scrollHeight - d.clientHeight };
    });
    expect(overflow).toEqual({ x: 0, y: 0 });
    for (const card of await page.locator('[data-testid^="hero-"]').all()) {
      const box = (await card.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(size.width);
      expect(box.y + box.height).toBeLessThanOrEqual(size.height);
    }
  });
}
