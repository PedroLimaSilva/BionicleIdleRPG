import { test, expect } from '@playwright/test';
import { goto, INITIAL_GAME_STATE, setupGameState } from '../helpers';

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

async function openInventory(
  page: import('@playwright/test').Page,
  viewport: { height: number; width: number }
) {
  await setupGameState(page, INVENTORY_STATE);
  await page.setViewportSize(viewport);
  await goto(page, '/characters', {
    hideCanvasBeforeNav: true,
    waitUntil: 'domcontentloaded',
  });
  await page.locator('.tab-btn').filter({ hasText: 'other' }).waitFor();
}

async function readChrome(page: import('@playwright/test').Page) {
  return page.evaluate(() => {
    const main = document.querySelector('.main-content');
    const tabs = document.querySelector('.tabs-container');
    const rail = document.querySelector('.nav-bar');
    const rahkshi = [...document.querySelectorAll('.tab-btn')].find(
      (button) => button.textContent === 'rahkshi'
    );
    const other = [...document.querySelectorAll('.tab-btn')].find(
      (button) => button.textContent === 'other'
    );
    if (!main || !tabs || !rail || !rahkshi || !other) {
      throw new Error('chrome, tab row, or rail missing');
    }
    const mainStyle = getComputedStyle(main);
    const tabRect = tabs.getBoundingClientRect();
    const railRect = rail.getBoundingClientRect();
    const rahkshiRect = rahkshi.getBoundingClientRect();
    const otherRect = other.getBoundingClientRect();
    return {
      canScroll: tabs.scrollWidth > tabs.clientWidth + 1,
      leadingPad: Number.parseFloat(mainStyle.paddingLeft),
      otherLeft: otherRect.left,
      otherRight: otherRect.right,
      overflowX: getComputedStyle(tabs).overflowX,
      rahkshiLeft: rahkshiRect.left,
      rahkshiRight: rahkshiRect.right,
      railLeft: railRect.left,
      railRight: railRect.right,
      tabsLeft: tabRect.left,
      tabsRight: tabRect.right,
      trailingPad: Number.parseFloat(mainStyle.paddingRight),
      viewportWidth: window.innerWidth,
    };
  });
}

test.describe('Character tab row beside the trailing rail', () => {
  test('keeps the rail inside the trailing pad on the Safari cover viewport', async ({ page }) => {
    await openInventory(page, { height: 678, width: 382 });

    const chrome = await readChrome(page);
    expect(chrome.overflowX).toBe('auto');
    expect(chrome.canScroll).toBe(true);
    expect(chrome.trailingPad).toBeGreaterThanOrEqual(80);
    expect(chrome.trailingPad).toBeLessThan(SIDE_INSET_PX);
    expect(chrome.railLeft).toBeGreaterThanOrEqual(chrome.viewportWidth - chrome.trailingPad - 1);
    expect(chrome.railRight).toBeLessThanOrEqual(chrome.viewportWidth - 1);
    expect(chrome.tabsRight).toBeGreaterThan(chrome.viewportWidth - chrome.trailingPad + 1);
    expect(chrome.tabsRight).toBeLessThanOrEqual(chrome.viewportWidth + 1);
    expect(chrome.rahkshiLeft).toBeLessThan(chrome.viewportWidth);

    await page.locator('.tabs-container').evaluate((tabs) => {
      tabs.scrollLeft = tabs.scrollWidth;
    });
    await page.waitForTimeout(400);

    const after = await readChrome(page);
    expect(after.rahkshiLeft).toBeGreaterThanOrEqual(0);
    expect(after.rahkshiRight).toBeLessThanOrEqual(after.viewportWidth + 1);
  });

  test('parks the rail in the trailing pad when a full cover window reports the status column', async ({
    page,
  }) => {
    await openInventory(page, { height: 678, width: 466 });

    await page.addStyleTag({
      content: `:root { --safe-area-inset-right: ${SIDE_INSET_PX}px; }`,
    });

    const before = await readChrome(page);
    expect(before.overflowX).toBe('auto');
    expect(before.canScroll).toBe(true);
    expect(before.trailingPad).toBeGreaterThanOrEqual(SIDE_INSET_PX);
    expect(before.railLeft).toBeGreaterThanOrEqual(before.viewportWidth - before.trailingPad - 1);
    expect(before.tabsRight).toBeGreaterThan(before.viewportWidth - before.trailingPad + 1);
    expect(before.tabsRight).toBeLessThanOrEqual(before.viewportWidth + 1);
    expect(before.rahkshiRight).toBeLessThanOrEqual(before.tabsRight + 1);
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
        viewportWidth: window.innerWidth,
      };
    });

    expect(after.otherLeft).toBeGreaterThanOrEqual(0);
    expect(after.otherRight).toBeLessThanOrEqual(after.viewportWidth + 1);
  });

  test('fills a missing trailing inset on a full cover window', async ({ page }) => {
    await openInventory(page, { height: 678, width: 466 });

    const chrome = await readChrome(page);
    expect(chrome.trailingPad).toBeGreaterThanOrEqual(SIDE_INSET_PX);
    expect(chrome.railLeft).toBeGreaterThanOrEqual(chrome.viewportWidth - SIDE_INSET_PX - 1);
    expect(chrome.tabsRight).toBeGreaterThan(chrome.viewportWidth - SIDE_INSET_PX + 1);
    expect(chrome.tabsRight).toBeLessThanOrEqual(chrome.viewportWidth + 1);
    expect(chrome.rahkshiLeft).toBeGreaterThanOrEqual(0);
    expect(chrome.rahkshiRight).toBeLessThanOrEqual(chrome.tabsRight + 1);
    expect(chrome.rahkshiRight).toBeLessThanOrEqual(chrome.viewportWidth + 1);
  });

  test('lets overflowing tabs scroll under a leading status column', async ({ page }) => {
    await openInventory(page, { height: 678, width: 466 });

    await page.addStyleTag({
      content: `:root { --safe-area-inset-left: ${SIDE_INSET_PX}px; }`,
    });

    const before = await readChrome(page);
    expect(before.overflowX).toBe('auto');
    expect(before.canScroll).toBe(true);
    expect(before.leadingPad).toBeGreaterThanOrEqual(SIDE_INSET_PX);
    expect(before.tabsLeft).toBeLessThan(SIDE_INSET_PX - 1);
    expect(before.tabsRight).toBeGreaterThan(before.viewportWidth - before.trailingPad + 1);
    expect(before.rahkshiLeft).toBeLessThan(before.viewportWidth);

    await page.locator('.tabs-container').evaluate((tabs) => {
      tabs.scrollLeft = tabs.scrollWidth;
    });
    await page.waitForTimeout(400);

    const after = await readChrome(page);

    expect(after.otherLeft).toBeGreaterThanOrEqual(SIDE_INSET_PX - 1);
    expect(after.otherRight).toBeLessThanOrEqual(after.viewportWidth + 1);
    expect(after.rahkshiLeft).toBeGreaterThanOrEqual(SIDE_INSET_PX - 1);
    expect(after.rahkshiRight).toBeLessThanOrEqual(after.viewportWidth + 1);
  });

  test('keeps character detail tabs scrollable and clear of the trailing rail', async ({
    page,
  }) => {
    await setupGameState(page, {
      ...INITIAL_GAME_STATE,
      recruitedCharacters: [{ exp: 20000, id: 'Takanuva' }],
    });
    await page.setViewportSize({ height: 678, width: 466 });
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
      const rail = document.querySelector('.nav-bar');
      const chronicle = [...document.querySelectorAll('.character-detail-tabs .tab-btn')].find(
        (button) => button.textContent === 'chronicle'
      );
      if (!tabs || !rail || !chronicle) {
        throw new Error('detail tab row or rail missing');
      }
      const tabRect = tabs.getBoundingClientRect();
      const chronicleRect = chronicle.getBoundingClientRect();
      return {
        chronicleLeft: chronicleRect.left,
        chronicleRight: chronicleRect.right,
        overflowX: getComputedStyle(tabs).overflowX,
        railLeft: rail.getBoundingClientRect().left,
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
      const rail = document.querySelector('.nav-bar');
      const chronicle = [...document.querySelectorAll('.character-detail-tabs .tab-btn')].find(
        (button) => button.textContent === 'chronicle'
      );
      if (!tabs || !dossier || !rail || !chronicle) {
        throw new Error('detail tab row or rail missing');
      }
      const tabRect = tabs.getBoundingClientRect();
      const dossierRect = dossier.getBoundingClientRect();
      const chronicleRect = chronicle.getBoundingClientRect();
      return {
        chronicleRight: chronicleRect.right,
        dossierLeft: dossierRect.left,
        overflowX: getComputedStyle(tabs).overflowX,
        railLeft: rail.getBoundingClientRect().left,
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
