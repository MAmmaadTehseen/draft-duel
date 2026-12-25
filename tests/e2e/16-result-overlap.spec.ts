import { expect, test, type Page } from '@playwright/test';
import { CONFIRM, cutTexts, expectScreen, open, overlaps, SIZES, smallTexts, startDraft, TURN_SEATS } from './helpers';

const GRID = ['chai-comet', 'patang-pip', 'tukka-tuk', 'moth-marjan', 'samovar-sid', 'gusty-gul', 'boomla', 'firefly-fizz',
  'auntie-ironlid', 'chacha-chhatri', 'tabla-tortoise', 'wick-warden'];
const KEYS = [
  { up: 'w', down: 's', left: 'a', right: 'd' },
  { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' },
] as const;

/** Bans two heroes and picks six, in turn order. */
async function draft(page: Page, order: readonly string[]): Promise<void> {
  let at = 0;
  for (const [turn, id] of order.entries()) {
    const seat = TURN_SEATS[turn]!;
    const to = GRID.indexOf(id);
    const rows = Math.floor(to / 4) - Math.floor(at / 4);
    const columns = (to % 4) - (at % 4);
    for (let i = 0; i < Math.abs(rows); i++) await page.keyboard.press(KEYS[seat][rows > 0 ? 'down' : 'up']);
    for (let i = 0; i < Math.abs(columns); i++) await page.keyboard.press(KEYS[seat][columns > 0 ? 'right' : 'left']);
    await page.keyboard.press(CONFIRM[seat]);
    at = to;
  }
}

// Between them, these two drafts put every hero with a long name on both sides.
const DRAFTS = [
  ['patang-pip', 'boomla', 'tabla-tortoise', 'auntie-ironlid', 'samovar-sid', 'chacha-chhatri', 'moth-marjan', 'wick-warden'],
  ['tukka-tuk', 'gusty-gul', 'auntie-ironlid', 'tabla-tortoise', 'chacha-chhatri', 'samovar-sid', 'wick-warden', 'moth-marjan'],
];

for (const { width, height } of [...SIZES, { width: 3840, height: 2160 }]) {
  test(`result rows keep everything apart at ${width}x${height}`, async ({ page }) => {
    test.setTimeout(150_000);
    await page.setViewportSize({ width, height });
    for (const order of DRAFTS) {
      await open(page, 'seed=1');
      await startDraft(page);
      await draft(page, order);
      await expectScreen(page, 'match');
      await page.keyboard.press('Space');
      await page.keyboard.press('Enter');
      await expectScreen(page, 'name');
      await expectScreen(page, 'result', 40_000); // nobody enters a name
      await page.waitForTimeout(400);

      await expect(page.locator('[data-testid^="result-name-"]')).toHaveCount(6);
      const rows = '[data-testid^="result-roof-"]';
      const groups = [`${rows} .hero-portrait`, '[data-testid^="result-name-"]', '[data-testid^="result-won-"]', '[data-testid^="result-score-"]'];
      for (const [i, first] of groups.entries()) {
        for (const second of groups.slice(i + 1)) expect(await overlaps(page, first, second), `${first} on ${second}`).toEqual([]);
      }
      expect(await cutTexts(page, `${rows}, [data-testid^="result-name-"]`)).toEqual([]);
      expect(await smallTexts(page, '#app', 0.0215)).toEqual([]);
      const marks = await page.locator(`${rows}:not([data-winner="tie"])`).count();
      await expect(page.locator('[data-testid^="result-won-"]')).toHaveCount(marks);
    }
  });
}
