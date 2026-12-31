import { test, expect } from '@playwright/test';
import { goto, INITIAL_GAME_STATE, setupGameState } from '../helpers';

const DUO_VIEWPORT = { width: 466, height: 678 };
const SIDE_INSET_PX = 84;

const INVENTORY_STATE = {
  ...INITIAL_GAME_STATE,
  kraataCollection: { KraataAccuracy: { 1: 1 } },
  recruitedCharacters: [
    { exp: 20000, id: 'Takua' },
    { exp: 20000, id: 'Toa_Gali' },
    { exp: 20000, id: 'gahlok' },
  ],
};

test.describe('Character tab row on a side status column', () => {
  test('keeps overflowing tabs visible and scrollable behind the side inset', async ({ page }) => {
    await setupGameState(page, INVENTORY_STATE);
    await page.setViewportSize(DUO_VIEWPORT);
    await goto(page, '/characters', {
      hideCanvasBeforeNav: true,
      waitUntil: 'domcontentloaded',
    });
    await page.locator('.tab-btn').filter({ hasText: 'other' }).waitFor();

    await page.addStyleTag({
      content: `:root { --safe-area-inset-right: ${SIDE_INSET_PX}px; }`,
    });

    const before = await page.evaluate(() => {
      const tabs = document.querySelector('.tabs-container');
      const other = [...document.querySelectorAll('.tab-btn')].find(
        (button) => button.textContent === 'other'
      );
      if (!tabs || !other) {
        throw new Error('tab row missing');
      }
      const tabRect = tabs.getBoundingClientRect();
      const otherRect = other.getBoundingClientRect();
      return {
        viewportWidth: window.innerWidth,
        tabsRight: tabRect.right,
        otherLeft: otherRect.left,
        otherRight: otherRect.right,
        overflowX: getComputedStyle(tabs).overflowX,
        canScroll: tabs.scrollWidth > tabs.clientWidth + 1,
      };
    });

    expect(before.overflowX).toBe('auto');
    expect(before.canScroll).toBe(true);
    expect(before.tabsRight).toBeGreaterThan(before.viewportWidth - SIDE_INSET_PX + 1);
    expect(before.otherLeft).toBeLessThan(before.viewportWidth);

    await page.locator('.tabs-container').evaluate((tabs) => {
      tabs.scrollLeft = tabs.scrollWidth;
    });
    await page.waitForTimeout(400);

    const after = await page.evaluate(() => {
      const other = [...document.querySelectorAll('.tab-btn')].find(
        (button) => button.textContent === 'other'
      );
      if (!other) {
        throw new Error('other tab missing');
      }
      const otherRect = other.getBoundingClientRect();
      return {
        otherLeft: otherRect.left,
        otherRight: otherRect.right,
        viewportWidth: window.innerWidth,
      };
    });

    expect(after.otherLeft).toBeGreaterThanOrEqual(0);
    expect(after.otherRight).toBeLessThanOrEqual(after.viewportWidth + 1);
  });
});
