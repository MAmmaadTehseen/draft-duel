import { expect, test } from '@playwright/test';
import { expectScreen, open, playDraft, startDraft } from './helpers';

test('M mutes and the choice survives a reload', async ({ page }) => {
  await open(page);
  await expect(page.locator('#app')).toHaveAttribute('data-muted', 'false');
  await page.keyboard.press('m');
  await expect(page.locator('#app')).toHaveAttribute('data-muted', 'true');
  await page.reload();
  await expect(page.locator('#app')).toHaveAttribute('data-muted', 'true');
});

test('the game runs without audio support', async ({ page }) => {
  await page.addInitScript(() => {
    Object.assign(window, { AudioContext: undefined, webkitAudioContext: undefined });
  });
  const errors = await open(page);
  await startDraft(page);
  await playDraft(page);
  await expectScreen(page, 'match');
  expect(errors).toEqual([]);
});
