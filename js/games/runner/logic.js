// Caccia ai Regali: corsa a tre corsie, regole e collisioni

const LANES = [-1, 0, 1];
const VIEW_DEPTH = 6; // quanto lontano compaiono le cose
const SLED_DEPTH = 1; // profondità a cui si trova la slitta
const SLED_NOSE = 1.28; // profondità del muso: qui si toccano i regali

const JUMP_SPEED = 310;
const GRAVITY = 940;
const DUCK_TIME = 0.6;
const CLEAR_HEIGHT = 12; // altezza minima per superare un ostacolo basso

const RUN_SHIELD = 5;
const RUN_DOUBLE = 10;
const RUN_MAGNET = 8;
const MAGNET_REACH = 2.6; // profondità da cui la calamita attira i regali
// Regali presi di fila senza mancarne uno: [quanti, punti]. Oltre l'ultimo, un premio ogni 50.
const STREAK_PRIZES = [
  [10, 50],
  [25, 150],
  [50, 400],
  [100, 1000],
];
const STREAK_EVERY = 50;

const CATCH_TIME = 0.36; // volo di un regalo dalla strada al sacco

const STAGE_POINTS = 200;
const FINISH_POINTS = 500;
const LIFE_POINTS = 200;

const runnerGame = {
  ...road,
  id: 'cacciaBest',
  st: 'ready',
  score: 0,
  best: load('cacciaBest'),
  wait: 0,
  lost: 'runnerLost',
  victory: 'runnerWon',

  reset() {
    stopFanfare(); // quella della vittoria può essere ancora in corso
    this.score = 0;
    this.gifts = 0;
    this.streak = 0;
    this.prize = null; // ultimo premio: { count, points, time }
    this.lives = 3;
    this.shield = 0;
    this.double = 0;
    this.magnet = 0;
    this.bonusWait = BONUS_PAUSE;
    this.bonusBag = [];
    this.lane = 0;
    this.x = 0;
    this.sparks = [];
    this.flying = []; // regali presi, in volo verso il sacco
    this.gulp = 0; // sobbalzo della slitta quando un regalo entra nel sacco
    this.enterStage(0);
    this.st = 'play';
  },

  enterStage(n) {
    this.stage = n;
    this.ran = 0;
    this.items = [];
    this.nextRow = 6;
    this.trailLane = 0; // corsia in cui finisce l'ultima scia di regali
    this.caught = 0;
    this.missed = 0;
    this.rest = null; // pausa a fine stage: { time, rows, leaving }
    this.height = 0;
    this.rise = 0;
    this.duck = 0;
    this.hurt = 0;
    this.banner = 2.2;
    this.fade = FADE;
    this.items.push({ type: 'arch', lane: 0, pos: STAGES[n].length });
  },

  // ----- Comandi -----

  key(k) {
    if (k === 'l') this.steer(-1);
    else if (k === 'r') this.steer(1);
    else if (k === 'd') this.dive();
    else this.jump();
  },

  steer(d) {
    const lane = clamp(this.lane + d, -1, 1);
    if (lane === this.lane) return;
    this.lane = lane;
    playSound(320, 0.06, 'square', 420);
  },

  jump() {
    if (this.height > 0) return;
    this.duck = 0;
    this.rise = JUMP_SPEED;
    playSound(300, 0.18, 'square', 700);
  },

  /** A terra ci si abbassa, in volo si torna giù in fretta */
  dive() {
    if (this.height > 0) this.rise = -JUMP_SPEED * 1.6;
    this.duck = DUCK_TIME;
    playSound(420, 0.12, 'square', 180);
  },

  // ----- Avanzamento -----

  speed() {
    const s = STAGES[this.stage];
    const ramp = 1 + 0.15 * (this.ran / s.length);
    return s.speed * ramp * (this.hurt > 0.9 ? 0.55 : 1);
  },

  /** Metri percorsi in tutta la corsa e quota da 0 a 1 */
  progress() {
    const before = STAGES.slice(0, this.stage).reduce((sum, s) => sum + s.length, 0);
    return (before + this.ran) / STAGES.reduce((sum, s) => sum + s.length, 0);
  },

  update(dt) {
    for (const timer of ['banner', 'fade', 'hurt', 'shield', 'double', 'magnet', 'bonusWait']) {
      this[timer] -= dt;
    }
    if (this.prize) this.prize.time -= dt;
    this.ran += this.speed() * dt;
    this.moveSled(dt);
    this.fillRoad();
    this.pullGifts(dt);
    this.meetItems();
    this.moveFlying(dt);
    this.moveSparks(dt);
    if (this.st === 'play' && this.ran >= STAGES[this.stage].length) this.finishStage();
  },

  moveSled(dt) {
    this.x += (this.lane - this.x) * Math.min(1, dt * 14);
    if (this.height > 0 || this.rise > 0) {
      this.rise -= GRAVITY * dt;
      this.height = Math.max(0, this.height + this.rise * dt);
      if (!this.height) this.rise = 0;
    } else {
      this.duck -= dt;
    }
  },

  moveFlying(dt) {
    this.gulp -= dt;
    for (const gift of this.flying) {
      gift.time += dt / CATCH_TIME;
      if (gift.time < 1) continue;
      this.gulp = 0.08;
      this.spark('#ffd23f', 4);
    }
    this.flying = this.flying.filter((gift) => gift.time < 1);
  },

  moveSparks(dt) {
    for (const p of this.sparks) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.t -= dt;
    }
    this.sparks = this.sparks.filter((p) => p.t > 0);
  },

  finishStage() {
    if (this.stage < STAGES.length - 1) {
      this.score += STAGE_POINTS;
      this.startRest();
      return;
    }
    this.score += FINISH_POINTS + this.lives * LIFE_POINTS;
    end(this, 'won');
    fanfare('fanBoss', 0.125);
  },

  // ----- Pausa tra uno stage e l'altro -----

  startRest() {
    this.st = 'clear';
    this.rest = {
      time: 0,
      leaving: 0,
      rows: [
        [tr('stageBonus'), `+${STAGE_POINTS}`],
        [tr('caught'), `${this.caught}/${this.caught + this.missed}`],
      ],
    };
    fanfare('fanWave', 0.14);
  },

  confirm() {
    if (this.rest.leaving || !summaryReady(this.rest.time, this.rest.rows.length)) return;
    this.rest.leaving = FADE;
    stopFanfare();
  },

  /** La slitta supera l'arco e si ferma, poi si aspetta la conferma */
  updateRest(dt) {
    const { rest } = this;
    const before = summaryRows(rest.time, rest.rows.length);
    rest.time += dt;
    const shown = summaryRows(rest.time, rest.rows.length);
    if (shown > before) playSound(700 + shown * 150, 0.12, 'triangle');
    this.ran += this.speed() * Math.max(0, 1 - rest.time) * dt;
    this.moveSled(dt);
    this.moveFlying(dt);
    this.moveSparks(dt);
    if (!rest.leaving) return;
    rest.leaving -= dt;
    if (rest.leaving > 0) return;
    this.enterStage(this.stage + 1);
    this.st = 'play';
  },

  // ----- Incontri -----

  /** Con la calamita i regali di tutte le corsie scivolano verso la slitta */
  pullGifts(dt) {
    if (this.magnet <= 0) return;
    const k = Math.min(1, dt * 8);
    for (const item of this.items) {
      if (item.type !== 'gift' || item.pos - this.ran + SLED_DEPTH > MAGNET_REACH) continue;
      item.lane += (this.x - item.lane) * k;
      item.lift += (24 - item.lift) * k;
    }
  },

  meetItems() {
    for (const item of this.items) {
      const depth = item.pos - this.ran + SLED_DEPTH;
      if (item.type === 'gift') {
        this.meetGift(item, depth);
        continue;
      }
      if (item.done || depth > SLED_DEPTH + 0.05) continue;
      item.done = true;
      if (Math.abs(this.x - item.lane) < 0.55) this.meet(item);
      if (this.st !== 'play') return;
    }
    this.items = this.items.filter((item) => !item.taken && item.pos - this.ran > -0.3);
  },

  /** Un regalo si prende dal muso della slitta fino a quando non l'ha superata, a terra o in volo */
  meetGift(item, depth) {
    if (item.done || depth > SLED_NOSE) return;
    if (Math.abs(this.x - item.lane) < 0.55 || this.magnet > 0) {
      item.done = true;
      this.take(item, depth);
    } else if (depth <= SLED_DEPTH) {
      item.done = true;
      this.streak = 0;
      this.missed++;
    }
  },

  meet(item) {
    if (BONUS_TYPES.includes(item.type)) {
      item.taken = true;
      if (item.type === 'cookie') this.shield = RUN_SHIELD;
      else if (item.type === 'red') this.double = RUN_DOUBLE;
      else if (item.type === 'magnet') this.magnet = RUN_MAGNET;
      else this.lives = Math.min(MAX_LIVES, this.lives + 1);
      this.spark('#ffd23f', 16);
      playSound(500, 0.45, 'square', 1500);
    } else if (item.type !== 'arch' && !this.avoids(item)) {
      this.crash(item);
    }
  },

  avoids(item) {
    if (item.type === 'low') return this.height > CLEAR_HEIGHT;
    if (item.type === 'high') return this.duck > 0 && this.height < CLEAR_HEIGHT;
    return false;
  },

  take(item, depth) {
    item.taken = true;
    this.gifts++;
    this.caught++;
    this.score += (item.color === GOLD_GIFT ? GOLD_POINTS : GIFT_POINTS) * (this.double > 0 ? 2 : 1);
    this.flying.push({
      color: item.color,
      x: roadX(item.lane, depth),
      y: roadY(depth) - item.lift / depth,
      time: 0,
    });
    playSound(620, 0.09, 'triangle');
    this.streak++;
    this.rewardStreak();
  },

  rewardStreak() {
    const [last, top] = STREAK_PRIZES[STREAK_PRIZES.length - 1];
    const beyond = this.streak > last && this.streak % STREAK_EVERY === 0;
    const points = beyond ? top : STREAK_PRIZES.find(([count]) => count === this.streak)?.[1];
    if (!points) return;
    this.score += points;
    this.prize = { count: this.streak, points, time: 1.6 };
    this.spark('#3fe08a', 24);
    playSound(600, 0.4, 'triangle', 1400);
  },

  crash(item) {
    if (this.hurt > 0) return;
    if (this.shield > 0) {
      item.taken = true;
      this.spark('#8fe3ff', 18);
      playSound(900, 0.12, 'sine', 1400);
      return;
    }
    this.lives--;
    this.streak = 0;
    this.hurt = 1.6;
    this.spark('#ff5a64', 20);
    playSound(180, 0.35, 'sawtooth', 60);
    if (this.lives <= 0) end(this);
  },

  spark(color, count) {
    for (let i = 0; i < count; i++) {
      this.sparks.push({
        x: roadX(this.x, SLED_DEPTH),
        y: 336 - this.height,
        vx: (Math.random() - 0.5) * 190,
        vy: (Math.random() - 0.8) * 170,
        t: 0.45,
        color,
      });
    }
  },
};
