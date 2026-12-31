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
        canScroll: tabs.scrollWidth > tabs.clientWidth + 1,
        otherLeft: otherRect.left,
        otherRight: otherRect.right,
        overflowX: getComputedStyle(tabs).overflowX,
        tabsRight: tabRect.right,
        viewportWidth: window.innerWidth,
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

  test('keeps character detail tabs visible behind the side inset', async ({ page }) => {
    await setupGameState(page, {
      ...INITIAL_GAME_STATE,
      recruitedCharacters: [{ exp: 20000, id: 'Takanuva' }],
    });
    await page.setViewportSize(DUO_VIEWPORT);
    await goto(page, '/characters/Takanuva', {
      hideCanvasBeforeNav: true,
      waitUntil: 'domcontentloaded',
    });
    await page
      .locator('.character-detail-tabs .tab-btn')
      .filter({ hasText: 'chronicle' })
      .waitFor();

    await page.addStyleTag({
      content: `:root { --safe-area-inset-right: ${SIDE_INSET_PX}px; }`,
    });

    const metrics = await page.evaluate(() => {
      const tabs = document.querySelector('.character-detail-tabs .tabs-container');
      const chronicle = [...document.querySelectorAll('.character-detail-tabs .tab-btn')].find(
        (button) => button.textContent === 'chronicle'
      );
      if (!tabs || !chronicle) {
        throw new Error('detail tab row missing');
      }
      const tabRect = tabs.getBoundingClientRect();
      const chronicleRect = chronicle.getBoundingClientRect();
      return {
        chronicleLeft: chronicleRect.left,
        chronicleRight: chronicleRect.right,
        overflowX: getComputedStyle(tabs).overflowX,
        tabsRight: tabRect.right,
        viewportWidth: window.innerWidth,
      };
    });

    expect(metrics.overflowX).toBe('auto');
    expect(metrics.tabsRight).toBeGreaterThan(metrics.viewportWidth - SIDE_INSET_PX + 1);
    expect(metrics.tabsRight).toBeLessThanOrEqual(metrics.viewportWidth + 1);
    expect(metrics.chronicleLeft).toBeLessThan(metrics.viewportWidth);
    expect(metrics.chronicleRight).toBeLessThanOrEqual(metrics.tabsRight + 1);
  });

  test('keeps character detail tabs inside the narrow landscape screen', async ({ page }) => {
    await setupGameState(page, {
      ...INITIAL_GAME_STATE,
      recruitedCharacters: [{ exp: 20000, id: 'Takanuva' }],
    });
    await page.setViewportSize({ height: 466, width: 678 });
    await goto(page, '/characters/Takanuva', {
      hideCanvasBeforeNav: true,
      waitUntil: 'domcontentloaded',
    });
    await page
      .locator('.character-detail-tabs .tab-btn')
      .filter({ hasText: 'chronicle' })
      .waitFor();

    await page.addStyleTag({
      content: `:root { --safe-area-inset-right: ${SIDE_INSET_PX}px; }`,
    });

    const metrics = await page.evaluate(() => {
      const tabs = document.querySelector('.character-detail-tabs .tabs-container');
      const dossier = document.querySelector('.character-dossier');
      const chronicle = [...document.querySelectorAll('.character-detail-tabs .tab-btn')].find(
        (button) => button.textContent === 'chronicle'
      );
      if (!tabs || !dossier || !chronicle) {
        throw new Error('detail tab row missing');
      }
      const tabRect = tabs.getBoundingClientRect();
      const dossierRect = dossier.getBoundingClientRect();
      const chronicleRect = chronicle.getBoundingClientRect();
      return {
        chronicleRight: chronicleRect.right,
        dossierLeft: dossierRect.left,
        overflowX: getComputedStyle(tabs).overflowX,
        tabsLeft: tabRect.left,
        tabsRight: tabRect.right,
        viewportWidth: window.innerWidth,
      };
    });

    expect(metrics.overflowX).toBe('auto');
    expect(metrics.tabsLeft).toBeGreaterThanOrEqual(metrics.dossierLeft - 1);
    expect(metrics.tabsRight).toBeGreaterThan(metrics.viewportWidth - SIDE_INSET_PX + 1);
    expect(metrics.tabsRight).toBeLessThanOrEqual(metrics.viewportWidth + 1);
    expect(metrics.chronicleRight).toBeLessThanOrEqual(metrics.tabsRight + 1);
  });
});
