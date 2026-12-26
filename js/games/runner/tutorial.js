// Caccia ai Regali: scene delle regole. Sono piccole corse vere, guidate da un copione.

const DEMO_SPEED = 1.9;

/** items: ostacoli e regali con distanza dalla partenza; script: [istante, tasto, freccia da mostrare] */
function runnerDemo({ stage, length, items, script = [], draw }) {
  const run = Object.create(runnerGame);
  Object.assign(run, {
    speed: () => DEMO_SPEED,
    fillRoad() {},
    meetItems() {
      this.lives = 3;
      runnerGame.meetItems.call(this);
    },
  });
  let pending = [];
  return {
    length,
    reset() {
      quiet = true;
      run.reset();
      quiet = false;
      Object.assign(run, { stage, ran: 6, banner: 0, fade: 0 });
      run.items = items.map((item) => ({
        ...item,
        pos: 6 + item.at,
        look: item.look ?? STAGES[stage][item.type]?.[0],
      }));
      pending = [...script];
    },
    update(dt, time) {
      while (pending.length && time >= pending[0][0]) run.key(pending.shift()[1]);
      run.update(dt);
    },
    draw(time) {
      run.drawWorld();
      const cue = script.find(([at]) => time >= at - 0.15 && time < at + 0.55);
      if (cue) drawCue(cue[2]);
      draw?.(run, time);
    },
  };
}

/** over: in volo sopra un ostacolo basso, come nella corsa */
const giftRow = (lane, from, count, over = false) =>
  Array.from({ length: count }, (_, i) => ({
    type: 'gift',
    lane,
    at: from + i * GIFT_STEP,
    color: PLAIN_GIFTS[i % PLAIN_GIFTS.length],
    lift: over ? JUMP_ARC[i] : 0,
  }));

const RUNNER_DEMOS = [
  runnerDemo({
    stage: 0,
    length: 4.6,
    items: [
      { type: 'full', lane: 0, at: 3 },
      ...giftRow(1, 2.4, 5),
      { type: 'full', lane: 1, at: 6 },
      ...giftRow(0, 5.4, 5),
    ],
    script: [
      [0.7, 'r', '→'],
      [2.4, 'l', '←'],
    ],
  }),
  runnerDemo({
    stage: 1,
    length: 4.4,
    items: [
      { type: 'low', lane: 0, at: 2.8 },
      ...giftRow(0, 2.8, 4, true),
      { type: 'low', lane: 0, at: 6, look: drawIceShards },
      ...giftRow(0, 6, 4, true),
    ],
    script: [
      [1.18, 'u', '↑'],
      [2.86, 'u', '↑'],
    ],
  }),
  runnerDemo({
    stage: 0,
    length: 4.4,
    items: [
      { type: 'high', lane: 0, at: 2.8 },
      ...giftRow(0, 2.16, 5),
      { type: 'high', lane: 0, at: 6 },
      ...giftRow(0, 5.36, 5),
    ],
    script: [
      [1.2, 'd', '↓'],
      [2.88, 'd', '↓'],
    ],
  }),
  runnerDemo({
    stage: 4,
    length: 3.6,
    items: giftRow(0, 1.6, 18),
    draw(run) {
      if (run.streak > 1) text(tr('streak', run.streak), 236, 15, '#ffd23f', 292, 'right');
      if (run.prize?.time > 0) text(`+${run.prize.points}`, 236, 20, '#3fe08a');
    },
  }),
  runnerDemo({
    stage: 3,
    length: 5.4,
    items: [
      { type: 'magnet', lane: 0, at: 1.4 },
      ...giftRow(-1, 2.2, 5),
      ...giftRow(1, 3.6, 5),
      { type: 'cookie', lane: 0, at: 5.6 },
      { type: 'red', lane: 0, at: 6.6 },
      { type: 'heart', lane: 0, at: 7.6 },
    ],
  }),
];
