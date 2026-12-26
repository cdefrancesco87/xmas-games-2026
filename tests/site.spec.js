const fs = require('node:fs');
const path = require('node:path');
const { test, expect, ROOT } = require('./fixtures');

const scriptsOf = (file) =>
  [...fs.readFileSync(path.join(ROOT, file), 'utf8').matchAll(/<script src="(?:\.\.\/)?([^"]+)"/g)].map(
    ([, src]) => src,
  );

test('both pages load the same scripts, and every script is used', () => {
  const scripts = scriptsOf('index.html');
  expect(scriptsOf('en/index.html')).toEqual(scripts);
  const files = fs
    .readdirSync(path.join(ROOT, 'js'), { recursive: true })
    .filter((name) => name.endsWith('.js'))
    .map((name) => `js/${name.split(path.sep).join('/')}`);
  expect([...scripts].sort()).toEqual(files.sort());
});

for (const [address, language] of [
  ['', 'it'],
  ['en/', 'en'],
]) {
  test(`the ${language} page opens and every game starts @both`, async ({ site, page }) => {
    await site.open(address);
    expect(await page.evaluate(() => language)).toBe(language);
    for (const game of ['krampus', 'runner', 'factory']) {
      await page.evaluate((mode) => {
        setMode(mode);
        press('f');
      }, game);
      expect(await page.evaluate(() => playing())).toBe(true);
      await page.waitForTimeout(150); // qualche fotogramma vero, disegno compreso
      const colors = await page.evaluate(() => {
        const { data } = g.getImageData(0, 0, canvas.width, canvas.height);
        const found = new Set();
        for (let i = 0; i < data.length; i += 404)
          found.add((data[i] << 16) | (data[i + 1] << 8) | data[i + 2]);
        return found.size;
      });
      expect(colors).toBeGreaterThan(20);
    }
  });
}

test('Italian and English have the same texts', async ({ site, page }) => {
  await site.open();
  const [it, en] = await page.evaluate(() => {
    const shape = (value) => {
      if (typeof value === 'function') return 'function';
      if (Array.isArray(value)) return value.map(shape);
      if (typeof value !== 'object') return typeof value;
      return Object.fromEntries(
        Object.keys(value)
          .sort()
          .map((key) => [key, shape(value[key])]),
      );
    };
    return [shape(STRINGS.it), shape(STRINGS.en)];
  });
  expect(Object.keys(en)).toEqual(Object.keys(it));
  expect(en.slides).toEqual(it.slides);
});

test('the language is saved and wins over the page', async ({ site, page }) => {
  await site.open();
  await page.keyboard.press('l');
  await page.reload();
  expect(await page.evaluate(() => language)).toBe('en');
});

test('the rules open the first time only, and every slide is drawn @both', async ({ site, page }) => {
  await site.open('', { rules: true });
  for (const game of ['krampus', 'runner', 'factory']) {
    const slides = await page.evaluate((mode) => {
      setMode(mode);
      press('f');
      const count = DEMOS[mode].length;
      for (let i = 0; i < count; i++) {
        for (let k = 0; k < 20; k++) {
          updateTutorial(0.2);
          startFrame();
          drawTutorial();
        }
        press('f');
      }
      return { demos: count, texts: tr('slides')[mode].length, playing: playing() };
    }, game);
    expect(slides).toEqual({ demos: slides.texts, texts: slides.texts, playing: true });
    const again = await page.evaluate((mode) => {
      setMode(mode);
      press('f');
      return Boolean(tutorial);
    }, game);
    expect(again).toBe(false);
  }
});

test('the address follows the screen', async ({ site, page }) => {
  const search = () => page.evaluate(() => location.search);
  await site.open('?challenge=krampus-9754&fbclid=abc');
  expect(await search()).toBe('?challenge=krampus-9754');
  await page.evaluate(() => setMode('runner'));
  expect(await search()).toBe('?game=runner');
  await page.evaluate(() => setMode('menu'));
  expect(await search()).toBe('');
  await page.evaluate(() => setMode('krampus'));
  expect(await search()).toBe('?challenge=krampus-9754');
});

for (const [address, mode] of [
  ['?game=runner', 'runner'],
  ['en/?game=factory', 'factory'],
  ['?sfida=krampus-9754', 'krampus'], // i primi link mandati
  ['?game=unknown', 'menu'],
  ['?challenge=krampus-0', 'menu'],
  ['?challenge=unknown-50', 'menu'],
  ['?challenge=krampus-<b>', 'menu'],
]) {
  test(`${address} opens ${mode}`, async ({ site, page }) => {
    await site.open(address);
    expect(await page.evaluate(() => mode)).toBe(mode);
  });
}
