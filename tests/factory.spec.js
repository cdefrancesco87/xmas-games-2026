const { test, expect } = require('./fixtures');

test.beforeEach(async ({ site, page }) => {
  await site.open('?game=factory');
  await site.freeze();
  await page.evaluate(() => {
    press('f');
    /** Riempie le ultime righe, tranne la prima colonna, e ci lascia cadere un pezzo dritto */
    window.clearRows = (count) => {
      const G = factoryGame;
      for (let y = G.R - count; y < G.R; y++) G.grid[y] = G.grid[y].map((_, x) => (x ? 0 : null));
      G.p = { m: Array.from({ length: count }, () => [1]), c: 0, x: 0, y: 0 };
      G.key('f');
    };
  });
});

test('rows are worth 100, 300, 500 and 800 points, times the level', async ({ page }) => {
  const points = await page.evaluate(() =>
    [0, 10].map((rows) =>
      [1, 2, 3, 4].map((count) => {
        factoryGame.reset();
        factoryGame.rows = rows;
        clearRows(count);
        return factoryGame.score;
      }),
    ),
  );
  expect(points).toEqual([
    [100, 300, 500, 800],
    [300, 900, 1500, 2400],
  ]);
});

test('dropping a piece gives no points', async ({ page }) => {
  const score = await page.evaluate(() => {
    for (let i = 0; i < 4; i++) press('f');
    return factoryGame.score;
  });
  expect(score).toBe(0);
});

test('all seven pieces come out in every round', async ({ page }) => {
  const rounds = await page.evaluate(() => {
    factoryGame.bag = [];
    return [0, 1, 2].map(() => new Set(Array.from({ length: 7 }, () => factoryGame.make().c)).size);
  });
  expect(rounds).toEqual([7, 7, 7]);
});

test('60 rows complete the 12 toys and win', async ({ page }) => {
  const result = await page.evaluate(() => {
    const toys = [0, 4, 5, 57].map((rows) => {
      factoryGame.rows = rows;
      return factoryGame.toysDone();
    });
    clearRows(3);
    factoryGame.draw();
    return { toys, st: factoryGame.st, done: factoryGame.toysDone() };
  });
  expect(result).toEqual({ toys: [0, 0, 1, 11], st: 'won', done: 12 });
});

test('a full crate loses', async ({ page }) => {
  const result = await page.evaluate(() => {
    for (let i = 0; i < 60; i++) press('f');
    return factoryGame.st;
  });
  expect(result).toBe('over');
});

test('the crate rises from level 3, with the hole in the same column for five rows', async ({ page }) => {
  const result = await page.evaluate(() => {
    const G = factoryGame;
    const piecesToRise = (rows) => {
      G.reset();
      G.rows = rows;
      for (let pieces = 1; pieces <= 60; pieces++) {
        G.countRise(0);
        if (G.grid[G.R - 1].some((v) => v !== null)) return pieces;
      }
      return null;
    };
    const every = [5, 10, 25, 40].map(piecesToRise);
    G.reset();
    const holes = Array.from({ length: 5 }, () => {
      G.rise();
      return G.grid[G.R - 1].indexOf(null);
    });
    return { every, holes: new Set(holes).size };
  });
  expect(result).toEqual({ every: [null, 14, 12, 10], holes: 1 });
});

test('below level 3, with a high pile or after a cleared row the crate stays still', async ({ page }) => {
  const filled = await page.evaluate(() => {
    const G = factoryGame;
    const rowsAfter = (level, height, cleared) => {
      G.reset();
      G.rows = (level - 1) * ROWS_PER_LEVEL;
      G.placed = 40;
      for (let y = G.R - height; y < G.R; y++) G.grid[y][0] = 0;
      G.countRise(cleared);
      return G.grid.filter((row) => row.some((v) => v !== null)).length;
    };
    return [rowsAfter(2, 0, 0), rowsAfter(3, 7, 0), rowsAfter(3, 2, 1), rowsAfter(3, 2, 0)];
  });
  expect(filled).toEqual([0, 7, 2, 3]);
});
