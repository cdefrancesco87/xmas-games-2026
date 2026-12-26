const { test, expect, SITE } = require('./fixtures');

/** Finge il menu di condivisione del telefono: outcome è 'ok' o il nome dell'errore */
const fakeShare = (page, outcome) =>
  page.addInitScript((result) => {
    window.shared = [];
    navigator.canShare = () => result !== 'unsupported';
    navigator.share = ({ files, text }) => {
      shared.push({ name: files[0].name, type: files[0].type, size: files[0].size, text });
      return new Promise((resolve, reject) => {
        setTimeout(() => (result === 'ok' ? resolve() : reject(new DOMException('', result))), 200);
      });
    };
  }, outcome);

async function loseKrampus(page, points = 4310) {
  await page.evaluate((value) => {
    setMode('krampus');
    press('f');
    wave = 8;
    score = value;
    over();
  }, points);
  await expect(page.locator('#btn-share')).toBeVisible();
}

const dialog = (page) => page.locator('#share');

test('the computer opens the panel with the right links', async ({ site, page }) => {
  await site.open();
  await loseKrampus(page);
  await page.click('#btn-share');
  await expect(dialog(page)).toBeVisible();
  const link = `${SITE}?challenge=krampus-4310`;
  expect(await page.inputValue('#share-text')).toBe(
    `Ti sfido! Ho fatto 4310 punti in «La Notte dei Krampus». Riesci a battermi?\n${link}`,
  );
  const links = await page
    .locator('#share a[href^="http"], #share a[href^="mailto"]')
    .evaluateAll((list) => list.map((a) => decodeURIComponent(a.href.replaceAll('+', ' '))));
  expect(links).toHaveLength(4);
  for (const address of links) expect(address).toContain(link);
});

test('the panel closes only from outside, and Space then plays again', async ({ site, page }) => {
  await site.open();
  await loseKrampus(page);
  await page.click('#btn-share');
  await expect(dialog(page)).toBeVisible();
  const box = await dialog(page).boundingBox();
  await page.mouse.click(box.x + 6, box.y + box.height / 2);
  await expect(dialog(page)).toBeVisible();
  await page.mouse.click(box.x - 20, box.y + 20);
  await expect(dialog(page)).toBeHidden();
  await page.keyboard.press('Space');
  expect(await page.evaluate(() => state)).toBe('play');
});

test('Tab and Enter open the panel instead of starting a new game', async ({ site, page }) => {
  await site.open();
  await loseKrampus(page);
  await page.focus('#btn-share');
  await page.keyboard.press('Enter');
  await expect(dialog(page)).toBeVisible();
  expect(await page.evaluate(() => state)).toBe('over');
});

test('the phone shares picture and text @phone', async ({ site, page }) => {
  await fakeShare(page, 'ok');
  await site.open();
  await loseKrampus(page);
  await page.tap('#btn-share');
  await expect.poll(() => page.evaluate(() => shared.length)).toBe(1);
  const [{ name, type, size, text }] = await page.evaluate(() => shared);
  expect([name, type]).toEqual(['sfida-krampus-4310.png', 'image/png']);
  expect(size).toBeGreaterThan(20000);
  expect(text).toContain('?challenge=krampus-4310');
  await expect(dialog(page)).toBeHidden();
});

test('a double tap shares once @phone', async ({ site, page }) => {
  await fakeShare(page, 'ok');
  await site.open();
  await loseKrampus(page);
  await page.evaluate(() => Promise.all([shareResult(), shareResult()]));
  expect(await page.evaluate(() => shared.length)).toBe(1);
  await expect(dialog(page)).toBeHidden();
});

for (const [outcome, opens] of [
  ['AbortError', false], // chi annulla non vuole un altro pannello
  ['NotAllowedError', true],
  ['unsupported', true],
]) {
  test(`after ${outcome} the panel ${opens ? 'opens' : 'stays closed'} @phone`, async ({ site, page }) => {
    await fakeShare(page, outcome);
    await site.open();
    await loseKrampus(page);
    await page.evaluate(() => shareResult());
    expect(await page.evaluate(() => shareDialog.open)).toBe(opens);
  });
}

test('the panel fits the phone without scrolling @phone', async ({ site, page }) => {
  await fakeShare(page, 'unsupported');
  await site.open();
  await loseKrampus(page);
  await page.evaluate(() => shareResult());
  const [content, visible] = await page.evaluate(() => [shareDialog.scrollHeight, shareDialog.clientHeight]);
  expect(content).toBeLessThanOrEqual(visible);
  await expect(page.locator('#share h2')).toHaveCSS('font-size', '28px'); // misure del telefono, non del computer
});

// Con il mouse, perché un tocco vicino al pulsante il browser lo sposta da solo sul pulsante
test('a click just beside the button does not lose the result @both', async ({ site, page }) => {
  await site.open();
  await loseKrampus(page);
  const { x, y, width, height } = await page.locator('#btn-share').boundingBox();
  for (const [left, top] of [
    [x + width / 2, y - 8],
    [x + width / 2, y + height + 8],
    [x - 8, y + height / 2],
  ]) {
    await page.mouse.click(left, top);
    expect(await page.evaluate(() => [state, shareDialog.open])).toEqual(['over', false]);
  }
});

test('every game has its card', async ({ site, page }) => {
  await site.open();
  const cards = await page.evaluate(() =>
    ['krampus', 'runner', 'factory'].map((game) => {
      const card = drawShareCard({ game, score: 1234567, headline: 'x', detail: 'y' });
      return [card.width, card.height];
    }),
  );
  expect(cards).toEqual(Array(3).fill([960, 1200]));
});

for (const [points, key] of [
  [9000, 'challengeLost'],
  [9999, 'challengeWon'],
]) {
  test(`with ${points} points against 9754 the outcome is ${key}`, async ({ site, page }) => {
    await site.open('?challenge=krampus-9754');
    const [outcome, expected] = await page.evaluate(
      ([value, name]) => [challengeOutcome(value), tr(name, 9754)],
      [points, key],
    );
    expect(outcome).toBe(expected);
  });
}
