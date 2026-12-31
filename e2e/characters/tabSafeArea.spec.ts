import { test, expect } from '@playwright/test';
import { goto, INITIAL_GAME_STATE, setupGameState } from '../helpers';

const DUO_VIEWPORT = { height: 678, width: 466 };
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

async function openInventory(page: import('@playwright/test').Page) {
  await setupGameState(page, INVENTORY_STATE);
  await page.setViewportSize(DUO_VIEWPORT);
  await goto(page, '/characters', {
    hideCanvasBeforeNav: true,
    waitUntil: 'domcontentloaded',
  });
  await page.locator('.tab-btn').filter({ hasText: 'other' }).waitFor();
}

test.describe('Character tab row on a side status column', () => {
  test('keeps overflowing tabs scrollable and clear of the trailing rail', async ({ page }) => {
    await openInventory(page);

    await page.addStyleTag({
      content: `:root { --safe-area-inset-right: ${SIDE_INSET_PX}px; }`,
    });

    const before = await page.evaluate(() => {
      const tabs = document.querySelector('.tabs-container');
      const rail = document.querySelector('.nav-bar');
      const other = [...document.querySelectorAll('.tab-btn')].find(
        (button) => button.textContent === 'other'
      );
      if (!tabs || !rail || !other) {
        throw new Error('tab row or rail missing');
      }
      const tabRect = tabs.getBoundingClientRect();
      const railRect = rail.getBoundingClientRect();
      const otherRect = other.getBoundingClientRect();
      return {
        canScroll: tabs.scrollWidth > tabs.clientWidth + 1,
        otherLeft: otherRect.left,
        overflowX: getComputedStyle(tabs).overflowX,
        railLeft: railRect.left,
        tabsRight: tabRect.right,
        viewportWidth: window.innerWidth,
      };
    });

    expect(before.overflowX).toBe('auto');
    expect(before.canScroll).toBe(true);
    expect(before.tabsRight).toBeLessThanOrEqual(before.railLeft + 1);
    expect(before.railLeft).toBeLessThan(before.viewportWidth - SIDE_INSET_PX + 1);
    expect(before.otherLeft).toBeLessThan(before.viewportWidth);

    await page.locator('.tabs-container').evaluate((tabs) => {
      tabs.scrollLeft = tabs.scrollWidth;
    });
    await page.waitForTimeout(400);

    const after = await page.evaluate(() => {
      const rail = document.querySelector('.nav-bar');
      const other = [...document.querySelectorAll('.tab-btn')].find(
        (button) => button.textContent === 'other'
      );
      if (!rail || !other) {
        throw new Error('other tab or rail missing');
      }
      const otherRect = other.getBoundingClientRect();
      const railRect = rail.getBoundingClientRect();
      return {
        otherLeft: otherRect.left,
        otherRight: otherRect.right,
        railLeft: railRect.left,
      };
    });

    expect(after.otherLeft).toBeGreaterThanOrEqual(0);
    expect(after.otherRight).toBeLessThanOrEqual(after.railLeft + 1);
  });

  test('lets overflowing tabs scroll under a leading status column', async ({ page }) => {
    await openInventory(page);

    await page.addStyleTag({
      content: `:root { --safe-area-inset-left: ${SIDE_INSET_PX}px; }`,
    });

    const before = await page.evaluate(() => {
      const tabs = document.querySelector('.tabs-container');
      const rail = document.querySelector('.nav-bar');
      if (!tabs || !rail) {
        throw new Error('tab row or rail missing');
      }
      const tabRect = tabs.getBoundingClientRect();
      const railRect = rail.getBoundingClientRect();
      return {
        canScroll: tabs.scrollWidth > tabs.clientWidth + 1,
        overflowX: getComputedStyle(tabs).overflowX,
        railLeft: railRect.left,
        tabsLeft: tabRect.left,
        tabsRight: tabRect.right,
      };
    });

    expect(before.overflowX).toBe('auto');
    expect(before.canScroll).toBe(true);
    expect(before.tabsLeft).toBeLessThan(SIDE_INSET_PX - 1);
    expect(before.tabsRight).toBeLessThanOrEqual(before.railLeft + 1);

    await page.locator('.tabs-container').evaluate((tabs) => {
      tabs.scrollLeft = tabs.scrollWidth;
    });
    await page.waitForTimeout(400);

    const after = await page.evaluate(() => {
      const rail = document.querySelector('.nav-bar');
      const other = [...document.querySelectorAll('.tab-btn')].find(
        (button) => button.textContent === 'other'
      );
      if (!rail || !other) {
        throw new Error('other tab or rail missing');
      }
      const otherRect = other.getBoundingClientRect();
      return {
        otherLeft: otherRect.left,
        otherRight: otherRect.right,
        railLeft: rail.getBoundingClientRect().left,
      };
    });

    expect(after.otherLeft).toBeGreaterThanOrEqual(SIDE_INSET_PX - 1);
    expect(after.otherRight).toBeLessThanOrEqual(after.railLeft + 1);
  });
});
