// La Notte dei Krampus: i boss, il loro movimento e i loro attacchi

const BOSS_EVERY = 3; // due ondate, poi un boss

// Unità al secondo: un terzo della discesa media dei Krampus all'inizio della partita (circa 2,1)
const BOSS_DESCENT = 0.7;

// Gatto di Yule: velocità dello scatto e distanza tra i graffi
const DASH_SPEED = 300;
const CLAW_GAP = 17;

// Piccoli Krampus lanciati dalla gerla
const MAX_IMPS = 5;
const IMP_SPEED = 46;

let imps = [];

/**
 * Nell'ordine in cui arrivano; i nomi sono in i18n.js.
 * hp = colpi, v = velocità, every = secondi tra due attacchi, y = quota di partenza.
 * attack riceve il numero dell'attacco e la bocca (x, y).
 */
const BOSSES = [
  { w: 46, hp: 16, v: 75, every: 0.85, y: 68, glow: 'rgba(80,255,150,.25)', attack: kidAttack },
  { w: 58, hp: 24, v: 58, every: 1.5, y: 80, glow: 'rgba(255,190,60,.25)', attack: basketAttack },
  { w: 64, hp: 32, v: 52, every: 1.3, y: 80, glow: 'rgba(190,90,255,.3)', attack: chainAttack },
  { w: 62, hp: 40, v: 46, every: 1.35, y: 70, glow: 'rgba(170,255,60,.25)', attack: catAttack },
  { w: 77, hp: 52, v: 40, every: 1.45, y: 88, glow: 'rgba(255,60,20,.4)', attack: kingAttack },
];

const isBossWave = () => wave % BOSS_EVERY === 0;

/** Ondate normali già passate: decide sfondo e musica */
const plainWaves = () => wave - 1 - Math.floor(wave / BOSS_EVERY);

function makeBoss() {
  const tier = wave / BOSS_EVERY - 1;
  const { w, y, hp, v } = BOSSES[tier];
  return {
    tier,
    x: (W - w) / 2,
    y,
    w,
    h: w - 2,
    hp,
    max: hp,
    v,
    t: 1.8, // secondi al prossimo attacco
    n: 0, // attacchi già fatti
    burst: 0, // colpi rimasti nella raffica
    bt: 0,
    dash: false,
  };
}

function moveBoss(dt) {
  boss.x += (boss.dash ? DASH_SPEED : boss.v) * direction * dt;
  const edge = boss.x < 4 ? 1 : boss.x > W - boss.w - 4 ? -1 : 0;
  if (edge) {
    boss.x = clamp(boss.x, 4, W - boss.w - 4);
    direction = edge;
    if (boss.dash) {
      boss.dash = false;
      clawSwipe();
    }
  }
  boss.y += BOSS_DESCENT * dt;
  boss.hurt -= dt;
  if (boss.dash) return;
  boss.t -= dt;
  bossFire(dt);
}

const bossMouth = () => [boss.x + boss.w / 2 - 3, boss.y + boss.h - 8];

function bossFire(dt) {
  const [x, y] = bossMouth();
  if (boss.burst > 0) {
    boss.bt -= dt;
    if (boss.bt <= 0) {
      boss.bt = 0.14;
      boss.burst--;
      aimed(x, y, 170);
      playSound(300, 0.07, 'sawtooth', 120);
    }
  }
  if (boss.t > 0) return;
  const { every, attack } = BOSSES[boss.tier];
  boss.t = every;
  playSound(150, 0.2, 'sawtooth', 70);
  attack(boss.n++, x, y);
}

/** Palla di fuoco verso dove sarà la slitta; off la sposta di lato */
function aimed(x, y, speed, off = 0) {
  throwFireball(x, y, ((target(y, speed) - x - 3) / Math.max(60, SLED_Y - y)) * speed + off, speed);
}

function startBurst(count) {
  boss.burst = count;
  boss.bt = 0;
}

const fan = (x, y, speed, spread) => spread.forEach((vx) => throwFireball(x, y, vx, speed));

// ----- Attacchi -----

function kidAttack(k, x, y) {
  aimed(x, y, 125);
  if (k % 4 === 3) for (const off of [-45, 45]) aimed(x, y, 125, off);
}

/** Lancia i piccoli dalla gerla, e ogni tanto sputa fuoco */
function basketAttack(k, x, y) {
  if (k % 3 === 2) {
    for (const off of [-30, 30]) aimed(x, y, 115, off);
    return;
  }
  for (const side of k % 3 ? [-1, 1] : [k % 2 ? 1 : -1]) throwImp(side);
}

function chainAttack(k, x, y) {
  if (k % 3 === 2) startBurst(4);
  else fan(x, y, 115, k % 2 ? [-75, -25, 25, 75] : [-50, 0, 50]);
}

/** Un attacco sì e uno no scatta verso il lato opposto, e graffia quando arriva */
function catAttack(k) {
  if (k % 2) {
    clawSwipe();
    return;
  }
  direction = boss.x + boss.w / 2 < W / 2 ? 1 : -1;
  boss.dash = true;
  playSound(700, 0.3, 'sawtooth', 200);
}

/** Tre graffi paralleli in diagonale, verso la slitta */
function clawSwipe() {
  const [x, y] = bossMouth();
  const speed = 135;
  const slope = clamp((target(y, speed) - x - 3) / Math.max(60, SLED_Y - y), -0.8, 0.8);
  for (const i of [-1, 0, 1]) {
    throwFireball(x + i * CLAW_GAP, y - Math.abs(i) * 6, slope * speed, speed, 'claw');
  }
  playSound(1100, 0.14, 'sawtooth', 300);
}

function kingAttack(k, x, y) {
  if (k % 3 === 0) {
    fan(x, y, 105, [-90, -60, -30, 0, 30, 60, 90]);
  } else if (k % 3 === 1) {
    for (let i = 0; i < 8; i++) {
      throwFireball(8 + i * 40 + Math.random() * 20, -10 - Math.random() * 90, 0, 120);
    }
  } else {
    startBurst(3);
    for (const off of [-60, 60]) aimed(x, y, 120, off);
  }
}

// ----- Piccoli Krampus della gerla -----

/** Saltano fuori di lato e poi scendono verso la slitta */
function throwImp(side) {
  if (imps.length >= MAX_IMPS) return;
  imps.push({
    x: boss.x + boss.w / 2 - 11,
    y: boss.y - 14,
    w: 22,
    h: 22,
    r: Math.random() < 0.5 ? 1 : 3,
    vx: side * (60 + Math.random() * 50),
    vy: -70,
  });
  playSound(500, 0.15, 'square', 900);
}

function moveImps(dt) {
  for (const imp of imps) {
    imp.vy = Math.min(IMP_SPEED, imp.vy + 160 * dt);
    if (imp.vy >= IMP_SPEED) {
      imp.vx += (clamp((sledX + 5 - imp.x) * 0.8, -34, 34) - imp.vx) * Math.min(1, dt * 2);
    }
    imp.x = clamp(imp.x + imp.vx * dt, 2, W - imp.w - 2);
    imp.y += imp.vy * dt;
    if (hurtTimer > 0 && shield <= 0) continue;
    if (!hit(imp, { x: sledX + 6, y: SLED_Y + 2, w: 20, h: 22 })) continue;
    imp.dead = true;
    boom(imp.x + 11, imp.y + 11, '#8fe3ff');
    if (shield <= 0) hurt();
  }
  walls = walls.filter((block) => !imps.some((imp) => hit(imp, block)));
  imps = imps.filter((imp) => !imp.dead && imp.y < H);
}
