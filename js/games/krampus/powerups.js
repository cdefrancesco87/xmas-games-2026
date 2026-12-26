// La Notte dei Krampus: bonus, bomba e danni ai boss

// Pacco rosso: per qualche secondo ogni lancio vale più colpi
const POWER_TIME = 10;
const POWER_DMG = 3;
const DROP_CHANCE = 0.012;

// Biscotto: scudo a bolla
const SHIELD_TIME = 8;
const COOKIE_CHANCE = 0.012;

// Caduta dei bonus, con una pausa minima tra due dello stesso tipo
const DROP_SPEED = 35;
const DROP_SWAY = 18;
const DROP_PAUSE = 25;

// Bomba: si carica con i colpi a segno
const BOMB_HITS = 30;
const BOMB_RADIUS = 70;
const BOMB_DMG = 12;

// Punti di fine ondata
const SNOW_POINTS = 2;
const HEART_POINTS = 100;

let power = 0;
let shield = 0;
let drops = [];
let dropWait = { red: 0, cookie: 0 };
let charge = 0;
let bomb = null;
let flash = 0;
let bonus = []; // righe [nome, punti] mostrate a fine ondata

function drop(x, y, type = 'red') {
  const active = type === 'red' ? power > 0 : shield > 0;
  if (active || dropWait[type] > 0 || drops.some((d) => d.type === type)) return;
  dropWait[type] = DROP_PAUSE;
  drops.push({ type, x: x - 9, x0: x - 9, t: 0, y, w: 18, h: 20 });
}

function collect(d) {
  d.dead = 1;
  if (d.type === 'cookie') shield = SHIELD_TIME;
  else power = POWER_TIME;
  boom(d.x + 9, d.y + 10, '#ffd23f');
  playSound(500, 0.45, 'square', 1500);
}

// I bonus scendono piano ondeggiando e passano attraverso i muri
function moveDrops(dt) {
  for (const d of drops) {
    d.t += dt;
    d.y += DROP_SPEED * dt;
    d.x = Math.max(2, Math.min(W - d.w - 2, d.x0 + Math.sin(d.t * 2.5) * DROP_SWAY));
    if (hit(d, { x: sledX, y: SLED_Y, w: 32, h: 28 })) collect(d);
  }
  drops = drops.filter((d) => !d.dead && d.y < H);
}

function fireBomb() {
  if (state !== 'play' || charge < BOMB_HITS || bomb) return;
  charge = 0;
  bomb = { x: sledX + 8, y: SLED_Y - 18, w: 16, h: 16 };
  playSound(200, 0.4, 'sawtooth', 700);
}

function explode() {
  const cx = bomb.x + 8;
  const cy = bomb.y + 8;
  const near = (o) =>
    Math.hypot(Math.max(o.x - cx, 0, cx - o.x - o.w), Math.max(o.y - cy, 0, cy - o.y - o.h)) < BOMB_RADIUS;
  bomb = null;
  for (const f of [...foes, ...imps].filter(near)) {
    score += FOE_POINTS * mult();
    boom(f.x + 11, f.y + 11, '#ffd23f');
  }
  foes = foes.filter((f) => !near(f));
  imps = imps.filter((imp) => !near(imp));
  for (const b of fireballs) boom(b.x, b.y, '#ff8a1e');
  fireballs = [];
  for (let i = 0; i < 8; i++) {
    boom(cx + Math.cos(i * 0.8) * 40, cy + Math.sin(i * 0.8) * 40, i % 2 ? '#fff' : '#ff8a1e');
  }
  boom(cx, cy, '#ffd23f');
  flash = 0.3;
  playSound(90, 0.8, 'sawtooth', 30);
  if (boss && near(boss)) damageBoss(BOMB_DMG);
}

/** A metà vita il boss lascia cadere un bonus, rosso o biscotto. */
function damageBoss(damage) {
  const wasStrong = boss.hp > boss.max / 2;
  boss.hp -= damage;
  boss.hurt = 0.14;
  if (boss.hp <= 0) killBoss();
  else if (wasStrong && boss.hp <= boss.max / 2) {
    drop(boss.x + boss.w / 2, boss.y + boss.h, Math.random() < 0.5 ? 'red' : 'cookie');
  }
}

function killBoss() {
  score += 500 * mult();
  const h = lives * HEART_POINTS;
  score += h;
  bonus.push([tr('hearts', lives), `+${h}`]);
  lives = Math.min(MAX_LIVES, lives + 1); // un cuore per ogni boss sconfitto
  boom(boss.x + boss.w / 2, boss.y + boss.h / 2, '#ffd23f');
  boom(boss.x + boss.w / 2, boss.y + boss.h / 2, '#fff');
  fireballs = [];
  for (const imp of imps) boom(imp.x + 11, imp.y + 11, '#ffd23f');
  imps = [];
  fallen = { tier: boss.tier };
  boss = null;
  flash = 0.35;
  playSound(400, 0.7, 'sawtooth', 1600);
}
