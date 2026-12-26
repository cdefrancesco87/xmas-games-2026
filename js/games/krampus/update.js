// La Notte dei Krampus: movimento e collisioni a ogni fotogramma

function update(dt) {
  moveFlakes(dt);
  wait -= dt;
  if (state === 'clear') return updateClear(dt);
  if (state === 'won') return celebrate(dt);
  if (state !== 'play') return;

  tickTimers(dt);
  moveSled(dt);
  shoot();
  if (foes.length) moveFoes(dt);
  if (boss) moveBoss(dt);
  if (boss) moveImps(dt);
  if (state !== 'play') return; // l'ultimo cuore è andato: il punteggio salvato non deve più cambiare
  moveReindeer(dt);
  moveBomb(dt);
  moveDrops(dt);
  for (const s of shots) s.y -= 270 * dt;
  for (const b of fireballs) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
  }

  hitWithShots();
  hitWithFireballs();
  // Un lancio uscito dallo schermo o finito nella neve senza colpire nulla azzera la combo
  if (shots.some((s) => !s.hit && (s.dead || s.y <= -10))) combo = 0;
  drops = drops.filter((d) => !d.dead);
  shots = shots.filter((s) => !s.dead && s.y > -10);
  fireballs = fireballs.filter((b) => !b.dead && b.y < H);
  moveParticles(dt);
  walls = walls.filter((k) => !foes.some((f) => hit(f, k)) && !(boss && hit(boss, k)));

  if (state === 'play' && reachedGround()) {
    lives = 0;
    over();
  }
  if (state === 'play' && !foes.length && !boss) waveClear();
}

function tickTimers(dt) {
  fade -= dt;
  bannerTimer -= dt;
  hurtTimer -= dt;
  reloadTimer -= dt;
  dropWait.red -= dt;
  dropWait.cookie -= dt;
  power -= dt;
  shield -= dt;
  flash -= dt;
}

function moveSled(dt) {
  const push = (keys.r ? 1 : 0) - (keys.l ? 1 : 0);
  sledX = Math.max(0, Math.min(W - 32, sledX + push * 140 * dt));
  // Velocità smussata, usata dai nemici per anticipare il movimento
  const speed = dt > 0 ? Math.max(-200, Math.min(200, (sledX - lastSledX) / dt)) : 0;
  sledSpeed += (speed - sledSpeed) * 0.2;
  lastSledX = sledX;
}

function shoot() {
  if (!(keys.f || keys.u || keys.drag) || reloadTimer > 0 || shots.length >= 3) return;
  shots.push(
    power > 0
      ? { x: sledX + 7, y: SLED_Y - 14, w: 18, h: 18, pow: POWER_DMG }
      : { x: sledX + 12, y: SLED_Y - 6, w: 8, h: 8, pow: 1 },
  );
  reloadTimer = 0.34;
  playSound(520, 0.08, 'square', 900);
}

function moveFoes(dt) {
  stepTimer -= dt;
  if (stepTimer <= 0) {
    stepTimer = foeStep();
    walkFrame ^= 1;
    const atEdge = foes.some((f) => (direction > 0 ? f.x + f.w + 6 > W - 4 : f.x - 6 < 4));
    for (const f of foes) {
      if (atEdge) f.y += 10;
      else f.x += 6 * direction;
    }
    if (atEdge) {
      direction = -direction;
      descents++;
    }
    playSound(walkFrame ? 90 : 70, 0.06, 'triangle');
  }
  minionFire(dt);
}

function moveReindeer(dt) {
  reindeerTimer -= dt;
  if (reindeerTimer <= 0 && !reindeer) {
    reindeer = { x: view.right, y: 22, w: 24, h: 18 };
    reindeerTimer = 14 + Math.random() * 10;
    playSound(1200, 0.3, 'sine', 800);
  }
  flyReindeer(dt);
}

function flyReindeer(dt) {
  if (!reindeer) return;
  reindeer.x -= 60 * dt;
  if (reindeer.x < view.left - 36) reindeer = null;
}

function moveBomb(dt) {
  if (!bomb) return;
  bomb.y -= 220 * dt;
  if (bomb.y < 40 || [...foes, ...imps].some((f) => hit(bomb, f)) || (boss && hit(bomb, boss))) explode();
}

/** Ogni lancio colpisce al massimo una cosa per fotogramma, nell'ordine in cui è scritto qui. */
function hitWithShots() {
  for (const s of shots) {
    const d = drops.find((o) => !o.dead && hit(s, o));
    if (d) {
      collect(d);
      s.hit = 1;
      if (s.pow < 2) {
        s.dead = 1;
        continue;
      }
    }
    const fireball = fireballs.find((b) => !b.dead && hit(s, { x: b.x - 2, y: b.y - 2, w: 10, h: 10 }));
    if (fireball) {
      fireball.dead = 1;
      if (s.pow < 2) s.dead = 1;
      good(s, 5);
      boom(fireball.x + 3, fireball.y + 3, '#ff8a1e');
      playSound(500, 0.07, 'square', 150);
      continue;
    }
    const wall = walls.findIndex((k) => hit(s, k));
    if (wall >= 0) {
      walls.splice(wall, 1);
      s.dead = 1;
      continue;
    }
    const foe = foes.findIndex((f) => hit(s, f));
    const imp = imps.findIndex((o) => hit(s, o));
    if (foe >= 0) hitFoe(s, foes, foe);
    else if (imp >= 0) hitFoe(s, imps, imp);
    else if (boss && hit(s, boss)) hitBoss(s);
    else if (reindeer && hit(s, reindeer)) hitReindeer(s);
  }
}

/** Colpisce uno dei Krampus della schiera o di quelli usciti dalla gerla */
function hitFoe(shot, group, index) {
  const [f] = group.splice(index, 1);
  if (--shot.pow < 1) shot.dead = 1;
  good(shot, FOE_POINTS);
  if (Math.random() < DROP_CHANCE) drop(f.x + 11, f.y);
  else if (Math.random() < COOKIE_CHANCE) drop(f.x + 11, f.y, 'cookie');
  boom(f.x + 11, f.y + 11, '#ffd23f');
  playSound(220, 0.12, 'square', 60);
}

function hitBoss(shot) {
  shot.dead = 1;
  good(shot, 0);
  boom(shot.x + 4, shot.y, '#ff6b7a');
  playSound(160, 0.08);
  damageBoss(shot.pow);
}

function hitReindeer(shot) {
  shot.dead = 1;
  good(shot, 150);
  lives = Math.min(MAX_LIVES, lives + 1);
  boom(reindeer.x + 12, reindeer.y + 9, '#2fae5a');
  reindeer = null;
  playSound(700, 0.35, 'sine', 1500);
}

function hitWithFireballs() {
  for (const b of fireballs) {
    if (b.dead) continue; // già distrutta da un lancio in questo fotogramma
    const block = walls.find((k) => hit(b, k));
    if (block) {
      walls = walls.filter(
        (o) => Math.abs(o.x - block.x) > 4 || (o !== block && Math.abs(o.y - block.y) > 4),
      );
      b.dead = 1;
      continue;
    }
    if (hurtTimer > 0 && shield <= 0) continue;
    if (!hit(b, { x: sledX + 6, y: SLED_Y + 2, w: 20, h: 22 })) continue;
    b.dead = 1;
    if (shield <= 0) {
      hurt();
      break;
    }
    boom(b.x, b.y, '#8fe3ff');
    playSound(900, 0.08, 'sine', 1400);
  }
}

function reachedGround() {
  return foes.some((f) => f.y + f.h >= SLED_Y) || (boss && boss.y + boss.h >= SLED_Y);
}

function moveParticles(dt) {
  for (const p of particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.t -= dt;
  }
  particles = particles.filter((p) => p.t > 0);
}
