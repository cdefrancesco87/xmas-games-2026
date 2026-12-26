const { test, expect } = require('./fixtures');

test('shortcuts of the browser do not reach the game', async ({ site, page }) => {
  await site.open();
  await page.keyboard.press('Control+l');
  expect(await page.evaluate(() => language)).toBe('it');
  await page.evaluate(() => setMode('runner'));
  await page.keyboard.press('Control+d');
  expect(await page.evaluate(() => runnerGame.st)).toBe('ready');
});

test('a whole game with the keyboard', async ({ site, page }) => {
  await site.open();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Space');
  await page.keyboard.press('Space');
  expect(await page.evaluate(() => [mode, runnerGame.st])).toEqual(['runner', 'play']);
  await page.keyboard.press('ArrowLeft');
  expect(await page.evaluate(() => runnerGame.lane)).toBe(-1);
  await page.keyboard.press('p');
  expect(await page.evaluate(() => runnerGame.st)).toBe('pause');
  await page.keyboard.press('p');
  expect(await page.evaluate(() => runnerGame.st)).toBe('play');
  await page.keyboard.press('Escape');
  expect(await page.evaluate(() => mode)).toBe('menu');
});

test('losing the window pauses every game', async ({ site, page }) => {
  await site.open();
  for (const game of ['krampus', 'runner', 'factory']) {
    const paused = await page.evaluate((mode) => {
      setMode(mode);
      press('f');
      dispatchEvent(new Event('blur'));
      return !playing() && !atHome();
    }, game);
    expect(paused).toBe(true);
  }
});

test('a button clicked with the mouse does not react to Space', async ({ site, page }) => {
  await site.open('?game=krampus');
  await page.click('#btn-music');
  await page.keyboard.press('Space');
  expect(await page.evaluate(() => [muted, state])).toEqual([true, 'play']);
});

test('the music setting is remembered', async ({ site, page }) => {
  await site.open();
  await page.click('#btn-music');
  await page.reload();
  expect(await page.evaluate(() => muted)).toBe(true);
  await expect(page.locator('#btn-music')).toHaveCSS('opacity', '0.4');
});

test('releasing the gift button does not stop the dragging finger @phone', async ({ site, page }) => {
  await site.open('?game=krampus');
  await site.freeze();
  const result = await page.evaluate(() => {
    press('f');
    walls = [];
    const box = canvas.getBoundingClientRect();
    const button = document.querySelector('#pad [data-key=f]');
    const send = (type, target, pointerId, x, y) =>
      target.dispatchEvent(new PointerEvent(type, { pointerId, clientX: x, clientY: y, bubbles: true }));
    const shoots = () => {
      shots = [];
      reloadTimer = 0;
      shoot();
      return shots.length > 0;
    };
    send('pointerdown', stage, 1, box.left + 100, box.top + 200);
    send('pointerdown', button, 2, 5, 5);
    send('pointerup', button, 2, 5, 5);
    const dragging = shoots();
    send('pointerup', stage, 1, box.left + 100, box.top + 200);
    return { dragging, lifted: shoots() };
  });
  expect(result).toEqual({ dragging: true, lifted: false });
});
