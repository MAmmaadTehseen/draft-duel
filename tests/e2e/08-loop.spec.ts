import { expect, test, type Page } from '@playwright/test';
import { expectScreen, open, playDraft, startDraft } from './helpers';

async function toName(page: Page): Promise<{ up: string; right: string; confirm: string }> {
  await startDraft(page);
  await playDraft(page);
  await expectScreen(page, 'match');
  await page.keyboard.press('Space');
  await page.keyboard.press('Enter');
  await expectScreen(page, 'name');
  // Only the winner can change letters. P1 presses up and P2 presses down, so the letter tells who won.
  await page.keyboard.press('w');
  await page.keyboard.press('ArrowDown');
  await expect(page.getByTestId('name')).toHaveText(/^[BZ]$/);
  const p1 = (await page.getByTestId('name').innerText()).trim() === 'B';
  if (!p1) {
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
  }
  await expect(page.getByTestId('name')).toHaveText('B');
  return p1 ? { up: 'w', right: 'd', confirm: 'Space' } : { up: 'ArrowUp', right: 'ArrowRight', confirm: 'Enter' };
}

test('ready marks each player', async ({ page }) => {
  await open(page);
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('ready-1')).toHaveAttribute('data-ready', 'true');
  await expect(page.getByTestId('ready-0')).toHaveAttribute('data-ready', 'false');
});

test('a win reaches the board once, survives a reload, and can be cleared', async ({ page }) => {
  const errors = await open(page);
  const keys = await toName(page);
  await page.keyboard.press(keys.right);
  await page.keyboard.press(keys.right);
  await page.keyboard.press(keys.confirm);
  await expectScreen(page, 'result');
  await expect(page.getByTestId('board-row')).toHaveCount(1);
  await expect(page.getByTestId('board-row')).toContainText('BAA');
  await expect(page.getByTestId('board-row')).toContainText('1');

  await page.reload();
  await expectScreen(page, 'attract');
  const again = await toName(page);
  await page.keyboard.press(again.right);
  await page.keyboard.press(again.right);
  await page.keyboard.press(again.confirm);
  await expectScreen(page, 'result');
  await expect(page.getByTestId('board-row')).toContainText('2');

  await page.keyboard.press('Control+Shift+Backspace');
  await expect(page.getByTestId('board-row')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('an empty booth returns to attract by itself', async ({ page }) => {
  await open(page, 'seed=5&speed=20');
  await page.keyboard.press('Space');
  await expectScreen(page, 'ready');
  await expectScreen(page, 'attract');
});

test('makes no network requests outside the page', async ({ page }) => {
  const outside: string[] = [];
  page.on('request', (r) => {
    const { hostname, protocol } = new URL(r.url());
    if (protocol.startsWith('http') && hostname !== 'localhost') outside.push(r.url());
  });
  await open(page);
  await toName(page);
  expect(outside).toEqual([]);
});
