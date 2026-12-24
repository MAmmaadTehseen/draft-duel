import { expect, type Page } from '@playwright/test';

/** Seat, by turn, in the fixed draft order. */
export const TURN_SEATS = [0, 1, 0, 1, 1, 0, 1, 0] as const;
export const CONFIRM = ['Space', 'Enter'] as const;

export async function open(page: Page, query = 'seed=5'): Promise<string[]> {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`/?${query}`);
  await expectScreen(page, 'attract');
  return errors;
}

export async function expectScreen(page: Page, screen: string, timeout = 10_000): Promise<void> {
  await expect(page.locator('#app')).toHaveAttribute('data-screen', screen, { timeout });
}

export async function startDraft(page: Page): Promise<void> {
  await page.keyboard.press('Space');
  await expectScreen(page, 'ready');
  await page.keyboard.press('Enter');
  await expectScreen(page, 'draft');
}

/** Snakes through the grid and takes the first eight heroes on the way. */
export async function playDraft(page: Page): Promise<void> {
  const steps = ['', 'right', 'right', 'right', 'down', 'left', 'left', 'left'] as const;
  const keys = [
    { right: 'd', left: 'a', down: 's' },
    { right: 'ArrowRight', left: 'ArrowLeft', down: 'ArrowDown' },
  ] as const;
  for (const [i, move] of steps.entries()) {
    const seat = TURN_SEATS[i]!;
    if (move) await page.keyboard.press(keys[seat][move]);
    await page.keyboard.press(CONFIRM[seat]);
  }
}
