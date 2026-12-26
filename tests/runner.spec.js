const { test, expect } = require('./fixtures');

test.beforeEach(async ({ site, page }) => {
  await site.open('?game=runner');
  await site.freeze();
  await page.evaluate(() => press('f'));
});

test('a careful player always reaches the finish line without a scratch', async ({ page }) => {
  const runs = await page.evaluate(() => {
    const G = runnerGame;
    const results = [];
    for (let run = 0; run < 15; run++) {
      G.reset();
      for (let frame = 0; frame < 30000 && ['play', 'clear'].includes(G.st); frame++) {
        if (G.st === 'clear') {
          G.confirm();
          G.updateRest(1 / 60);
          continue;
        }
        const ahead = G.items
          .filter((item) => !item.done && ['full', 'low', 'high'].includes(item.type) && item.pos > G.ran)
          .sort((a, b) => a.pos - b.pos);
        if (ahead.length) {
          const row = ahead.filter((item) => Math.abs(item.pos - ahead[0].pos) < 0.1);
          const time = (ahead[0].pos - G.ran) / G.speed();
          const inLane = (lane) => row.find((item) => item.lane === lane);
          const cost = (lane) =>
            (({ full: 100, low: 1, high: 1 })[inLane(lane)?.type] || 0) + Math.abs(lane - G.lane) * 0.1;
          const [best] = [-1, 0, 1].sort((a, b) => cost(a) - cost(b));
          if (frame % 8 === 0 && best !== G.lane) G.key(best > G.lane ? 'r' : 'l');
          const type = inLane(G.lane)?.type;
          if (type === 'low' && time < 0.3 && !G.height) G.key('u');
          if (type === 'high' && time < 0.25 && G.duck <= 0 && !G.height) G.key('d');
        }
        G.update(1 / 60);
      }
      results.push(`${G.st} ${G.lives >= 3}`);
    }
    return results;
  });
  expect(runs).toEqual(Array(15).fill('won true'));
});

test('standing still loses', async ({ page }) => {
  const result = await page.evaluate(() => {
    for (let i = 0; i < 30000 && runnerGame.st === 'play'; i++) runnerGame.update(1 / 60);
    return runnerGame.st;
  });
  expect(result).toBe('over');
});

test('low obstacles are jumped, high ones ducked, full ones avoided', async ({ page }) => {
  const result = await page.evaluate(() => {
    const G = runnerGame;
    const avoids = () => ['low', 'high', 'full'].map((type) => G.avoids({ type }));
    const ground = avoids();
    G.key('d');
    const ducking = avoids();
    G.key('u');
    for (let i = 0; i < 12; i++) G.moveSled(1 / 60);
    return { ground, ducking, jumping: avoids() };
  });
  expect(result).toEqual({
    ground: [false, false, false],
    ducking: [false, true, false],
    jumping: [true, false, false],
  });
});

test('streaks are rewarded and a missed gift ends them', async ({ page }) => {
  const result = await page.evaluate(() => {
    const G = runnerGame;
    const prizes = [];
    for (let i = 1; i <= 150; i++) {
      const before = G.score;
      G.take({ lane: 0, color: 'blue', lift: 0 }, 1.2);
      const extra = G.score - before - GIFT_POINTS;
      if (extra) prizes.push([i, extra]);
    }
    G.meetGift({ lane: 1 }, 0.9);
    return { prizes, streak: G.streak };
  });
  expect(result.prizes).toEqual([
    [10, 50],
    [25, 150],
    [50, 400],
    [100, 1000],
    [150, 1000],
  ]);
  expect(result.streak).toBe(0);
});

test('the finish line gives 500 points and 200 per life', async ({ page }) => {
  const result = await page.evaluate(() => {
    runnerGame.enterStage(STAGES.length - 1);
    runnerGame.score = 0;
    runnerGame.finishStage();
    return [runnerGame.st, runnerGame.score];
  });
  expect(result).toEqual(['won', 1100]);
});

test('losing the window while leaving a stage goes back to the summary', async ({ page }) => {
  const result = await page.evaluate(() => {
    const G = runnerGame;
    G.finishStage();
    for (let i = 0; i < 200; i++) G.updateRest(0.02);
    press('f');
    G.updateRest(0.02);
    dispatchEvent(new Event('blur'));
    for (let i = 0; i < 100; i++) G.updateRest(0.02);
    const waiting = [G.st, G.stage];
    press('f');
    for (let i = 0; i < 100 && G.st === 'clear'; i++) G.updateRest(0.02);
    return [...waiting, G.st, G.stage];
  });
  expect(result).toEqual(['clear', 0, 'play', 1]);
});
