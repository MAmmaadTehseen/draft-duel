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

export const SIZES = [{ width: 1280, height: 720 }, { width: 1920, height: 1080 }] as const;

/** Texts shown smaller than `share` of the window height. The design asks for 24 px at 1080, which is a share of 0.0222. */
export async function smallTexts(page: Page, root: string, share = 0.022): Promise<string[]> {
  return page.locator(root).evaluate((el, min) => {
    const found: string[] = [];
    for (const node of el.querySelectorAll<HTMLElement>('*')) {
      if (node.closest('svg') || !node.offsetWidth) continue;
      if (![...node.childNodes].some((c) => c.nodeType === 3 && c.textContent!.trim())) continue;
      const box = node.getBoundingClientRect();
      const rotated = getComputedStyle(node).transform !== 'none';
      const scale = rotated ? 1 : box.width / node.offsetWidth;
      const size = parseFloat(getComputedStyle(node).fontSize) * scale;
      if (size < min * innerHeight) found.push(`${node.textContent!.trim()} (${size.toFixed(1)}px)`);
    }
    return found;
  }, share);
}

/** Texts that are cut off with dots or reach outside every element matching `root`. */
export async function cutTexts(page: Page, root: string): Promise<string[]> {
  return page.locator(root).evaluateAll((roots) => roots.flatMap((el) => {
    const outer = el.getBoundingClientRect();
    const found: string[] = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const text = walker.currentNode;
      const parent = text.parentElement as HTMLElement;
      if (!text.textContent!.trim() || parent.closest('svg') || !parent.offsetWidth) continue;
      const range = document.createRange();
      range.selectNodeContents(text);
      const box = range.getBoundingClientRect();
      const outside = box.left < outer.left - 1 || box.right > outer.right + 1 || box.top < outer.top - 1 || box.bottom > outer.bottom + 1;
      if (outside || parent.scrollWidth > parent.clientWidth + 1 && getComputedStyle(parent).overflow !== 'visible') found.push(text.textContent!.trim());
    }
    return found;
  }));
}

/** Pairs of elements from the two selectors that lie on top of each other. */
export async function overlaps(page: Page, first: string, second: string): Promise<string[]> {
  return page.evaluate(([a, b]) => {
    const name = (e: Element) => e.getAttribute('data-testid') ?? e.className;
    const found: string[] = [];
    for (const one of document.querySelectorAll(a!)) {
      for (const two of document.querySelectorAll(b!)) {
        const p = one.getBoundingClientRect();
        const q = two.getBoundingClientRect();
        if (p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1) found.push(`${name(one)} / ${name(two)}`);
      }
    }
    return found;
  }, [first, second]);
}
