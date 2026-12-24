import { expect, test } from '@playwright/test';
import { expectScreen, open, playDraft, startDraft } from './helpers';

test('plays three rooftops and explains the verdict', async ({ page }) => {
  const errors = await open(page, 'seed=5&speed=4');
  await startDraft(page);
  await playDraft(page);
  await expectScreen(page, 'match');
  await expect(page.getByTestId('score-0-0')).toHaveText(/^\d+$/);
  await expect(page.getByTestId('verdict')).toHaveCount(0);

  // The verdict is on screen for a second or two at this speed, so everything is read in one go.
  const shown = await page.waitForFunction(() => {
    const get = (id: string) => document.querySelector<HTMLElement>(`[data-testid="${id}"]`);
    const verdict = get('verdict');
    if (!verdict) return null;
    const text = (id: string) => (get(id)?.textContent ?? '').trim();
    return {
      winner: verdict.dataset['winner'],
      explain: text('explain'),
      roofs: [0, 1, 2].map((roof) => ({
        scores: [text(`score-0-${roof}`), text(`score-1-${roof}`)].map(Number),
        flag: get(`flag-${roof}`)?.dataset['winner'],
      })),
    };
  }, undefined, { timeout: 15_000 }).then((handle) => handle.jsonValue());

  const wins: [number, number] = [0, 0];
  for (const { scores, flag } of shown!.roofs) {
    const [left, right] = scores as [number, number];
    expect(left).toBeGreaterThanOrEqual(5);
    expect(right).toBeGreaterThanOrEqual(5);
    expect(flag).toBe(left === right ? 'tie' : left > right ? '0' : '1');
    if (left !== right) wins[left > right ? 0 : 1]++;
  }
  if (wins[0] !== wins[1]) expect(shown!.winner).toBe(wins[0] > wins[1] ? '0' : '1');
  expect(shown!.explain).toMatch(/^.{10,90}$/);
  await expectScreen(page, 'name');
  expect(errors).toEqual([]);
});

test('both players can skip, one alone cannot', async ({ page }) => {
  await open(page);
  await startDraft(page);
  await playDraft(page);
  await expectScreen(page, 'match');
  await page.keyboard.press('Space');
  await page.waitForTimeout(500);
  await expectScreen(page, 'match');
  await page.keyboard.press('Enter');
  await expectScreen(page, 'name');
});
