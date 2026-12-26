const { test, expect } = require('./fixtures');

test.beforeEach(async ({ site, page }) => {
  await site.open('?game=krampus');
  await site.freeze();
  await page.evaluate(() => press('f'));
});

test('two waves then a boss, five times', async ({ page }) => {
  const waves = await page.evaluate(() => {
    const found = [boss ? 'boss' : 'wave'];
    while (wave < 15) {
      nextWave();
      found.push(boss ? `boss ${boss.tier} ${boss.hp}` : 'wave');
    }
    return found;
  });
  const bosses = [16, 24, 32, 40, 52].map((hp, tier) => ['wave', 'wave', `boss ${tier} ${hp}`]);
  expect(waves).toEqual(bosses.flat());
});

test('snow walls are rebuilt only after a boss', async ({ page }) => {
  const rebuilt = await page.evaluate(() => {
    const found = [];
    while (wave < 7) {
      walls = [];
      nextWave();
      if (walls.length) found.push(wave);
    }
    return found;
  });
  expect(rebuilt).toEqual([4, 7]);
});

test('every boss attacks without errors', async ({ page }) => {
  const attacks = await page.evaluate(() =>
    [3, 6, 9, 12, 15].map((number) => {
      newGame();
      wave = number - 1;
      nextWave();
      let most = 0;
      for (let i = 0; i < 600; i++) {
        hurtTimer = 9;
        update(1 / 60);
        most = Math.max(most, fireballs.length + imps.length);
        if (i % 30 === 0) draw();
      }
      return most > 0 && state === 'play';
    }),
  );
  expect(attacks).toEqual([true, true, true, true, true]);
});

test('the multiplier grows with hits and a miss resets it', async ({ page }) => {
  const result = await page.evaluate(() => {
    const steps = [];
    for (let i = 1; i <= 50; i++) {
      const before = mult();
      good({}, 0);
      if (mult() > before) steps.push([i, mult()]);
    }
    shots = [{ x: 0, y: -9, w: 8, h: 8, pow: 1 }];
    walls = [];
    update(0.05);
    return { steps, after: mult() };
  });
  expect(result.steps).toEqual([
    [5, 2],
    [10, 3],
    [20, 4],
    [30, 5],
    [50, 6],
  ]);
  expect(result.after).toBe(1);
});

test('the bomb needs 30 hits and clears an area', async ({ page }) => {
  const result = await page.evaluate(() => {
    for (let i = 0; i < 29; i++) good({}, 0);
    press('b');
    const early = Boolean(bomb);
    good({}, 0);
    walls = [];
    const before = foes.length;
    press('b');
    for (let i = 0; i < 120 && bomb; i++) {
      stepTimer = 9;
      fireTimer = 9;
      update(0.02);
    }
    return { early, cleared: before - foes.length, charge };
  });
  expect(result.early).toBe(false);
  expect(result.cleared).toBeGreaterThan(5);
  expect(result.charge).toBeLessThan(30);
});

test('a boss gives 500 points, 100 per heart and one life', async ({ page }) => {
  const result = await page.evaluate(() => {
    wave = 2;
    nextWave();
    score = 0;
    lives = 3;
    damageBoss(99);
    return { score, lives, boss };
  });
  expect(result).toEqual({ score: 800, lives: 4, boss: null });
});

test('beating King Krampus saves Christmas', async ({ page }) => {
  const result = await page.evaluate(() => {
    wave = 14;
    nextWave();
    walls = [];
    damageBoss(99);
    update(0.01);
    const summary = state;
    for (let i = 0; i < 300; i++) update(0.03);
    press('f');
    for (let i = 0; i < 40; i++) update(0.03);
    draw();
    return { summary, state, saved: load('krampusBest') === score };
  });
  expect(result).toEqual({ summary: 'clear', state: 'won', saved: true });
});

test('three hits end the game, and only the action key restarts it', async ({ page }) => {
  const result = await page.evaluate(() => {
    for (let i = 0; i < 3; i++) hurt();
    const states = [state];
    for (let i = 0; i < 60; i++) update(0.03);
    press('l');
    states.push(state);
    press('f');
    return [...states, state];
  });
  expect(result).toEqual(['over', 'over', 'play']);
});

test('the saved record equals the score shown when a small Krampus takes the last life', async ({ page }) => {
  const result = await page.evaluate(() => {
    wave = 5;
    nextWave();
    walls = [];
    lives = 1;
    score = 1000;
    const imp = { w: 22, h: 22, r: 1, vx: 0, vy: 0 };
    imps = [
      { ...imp, x: sledX + 5, y: SLED_Y },
      { ...imp, x: 20, y: 200 },
    ];
    shots = [{ x: 27, y: 210, w: 8, h: 8, pow: 1 }];
    update(0.016);
    return { state, score, saved: load('krampusBest') };
  });
  expect(result).toEqual({ state: 'over', score: 1000, saved: 1000 });
});
