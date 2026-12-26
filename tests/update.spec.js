const { test, expect } = require('./fixtures');

/** Controlla subito, senza aspettare il minuto; se la pagina si ricarica la chiamata si interrompe */
const check = (page) =>
  page
    .evaluate(() => {
      lastCheck = 0;
      return checkUpdate();
    })
    .catch(() => {});

const version = (page) => page.evaluate(() => window.VERSION).catch(() => null);

test('the page updates itself from the menu, more than once', async ({ site, page }) => {
  await site.open();
  for (const expected of [2, 3]) {
    site.publish();
    await check(page);
    await expect.poll(() => version(page)).toBe(expected);
  }
});

test('nothing reloads when there is nothing new', async ({ site, page }) => {
  await site.open();
  await check(page);
  await page.waitForTimeout(300);
  expect(site.pageLoads).toBe(1);
});

test('a game is never interrupted: the update waits for the menu', async ({ site, page }) => {
  await site.open('?game=runner');
  await page.evaluate(() => press('f'));
  site.publish();
  await check(page);
  expect(await page.evaluate(() => [VERSION, playing()])).toEqual([1, true]);
  await page.evaluate(() => {
    runnerGame.score = 777;
    setMode('menu');
  });
  await expect.poll(() => version(page)).toBe(2);
  expect(await page.evaluate(() => runnerGame.best)).toBe(777);
});

test('without a connection the page stays as it is', async ({ site, page }) => {
  await site.open('?game=runner');
  await page.evaluate(() => press('f'));
  site.publish();
  await check(page);
  site.offline = true;
  await page.evaluate(() => setMode('menu'));
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => [VERSION, mode])).toEqual([1, 'menu']);
  site.offline = false;
  await check(page);
  await expect.poll(() => version(page)).toBe(2);
});

test('a cache that still gives old files does not cause a loop', async ({ site, page }) => {
  await site.open();
  site.publish();
  site.stale = true;
  await check(page);
  await expect.poll(() => site.pageLoads).toBe(2);
  await page.waitForFunction(() => window.VERSION);
  await check(page);
  await page.waitForTimeout(500);
  expect(site.pageLoads).toBe(2);
});
