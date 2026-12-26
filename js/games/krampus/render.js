// La Notte dei Krampus: disegno

function draw() {
  const T = Date.now();
  if (state === 'title') return drawTitle();
  const scene = currentScene();
  drawBackdrop(scene.background);
  drawAurora(scene.theme, T);
  drawFlakes();
  if (view.left < -10) drawPoles();
  drawGarland(scene.theme, T);
  if (scene.theme.fx && boss) storm(scene.theme.fx, T);

  drawWalls();
  for (const f of foes) drawSprite(minionSprites[f.r][walkFrame], f.x - 4, f.y - 3);
  if (boss) drawBossFight();
  for (const imp of imps) {
    drawSprite(minionSprites[imp.r][Math.floor(T / 180) % 2], imp.x - 4, imp.y - 3);
  }
  if (reindeer) drawReindeer(T);
  // Dopo un colpo la slitta lampeggia
  const visible = hurtTimer <= 0 || ((hurtTimer * 10) | 0) % 2;
  if (state === 'clear' || (state === 'play' && visible)) drawSprite(SANTA, sledX - 5, SLED_Y - 1);
  drawDrops(T);
  if (bomb) drawBomb(T);
  drawShots();
  drawFireballs(T);
  drawParticles();
  if (shield > 0 && state !== 'over' && (shield > 1.2 || ((T / 100) | 0) % 2)) drawShield();
  if (flash > 0) cover(`rgba(255,240,200,${flash * 2})`);

  drawHud(T);
  if (state === 'clear') {
    drawSummary({
      time: clearTime,
      y: fallen ? 118 : 130,
      title: fallen ? tr('bosses')[fallen.tier] : tr('wave', wave),
      subtitle: tr(fallen ? 'bossBeaten' : 'waveCleared'),
      rows: bonus,
      leaving,
      special: Boolean(fallen),
    });
  }
  drawFade();
  if (state === 'play' && bannerTimer > 0) {
    text(boss ? tr('bossComes', tr('bosses')[boss.tier]) : tr('wave', wave), 250, 20, '#ffd23f');
  }
  if (state === 'pause') drawPause();
  if (state === 'over') endScreen(tr('krampusLost'), score, best);
  if (state === 'won') {
    winScreen('krampusWon', score, best);
    drawParticles();
    drawElfRow(true);
  }
}

/** Tema e sfondo dell'ondata; il fondale del boss resta anche mentre si festeggia la vittoria. */
function currentScene() {
  if (state === 'won') return { theme: THEMES[0], background: waveBackgrounds[0] };
  const enemy = boss || fallen;
  if (enemy) return { theme: BOSSBG[enemy.tier], background: bossBackgrounds[enemy.tier] };
  const i = plainWaves() % THEMES.length;
  return { theme: THEMES[i], background: waveBackgrounds[i] };
}

function drawTitle() {
  home({
    title: tr('krampusTitle'),
    motto: tr('krampusMotto'),
    hints: trInput('krampusHints'),
    record: best,
    hero() {
      drawBoss(KING, 104, 171, 72, Date.now() % 3000 < 600);
      drawSprite(SANTA_BIG, 176, 138);
    },
  });
}

function drawFade() {
  const out = state === 'clear' && leaving > 0 ? 1 - leaving / FADE : 0;
  const dark = state === 'clear' ? out : fade / FADE;
  if (dark > 0) cover(`rgba(5,7,20,${Math.min(1, dark)})`);
}

function drawAurora(theme, T) {
  for (const [col, y, ph] of [
    [theme.au[0], 96, 0],
    [theme.au[1], 122, 2],
  ]) {
    g.fillStyle = `rgba(${col},${0.07 + theme.fx * 0.03})`;
    for (let x = 4 * Math.floor(view.left / 4); x < view.right; x += 4) {
      const o = Math.sin(x / 47 + T / 2200 + ph) * 18 + Math.sin(x / 19 + T / 1500) * 6;
      g.fillRect(x, y + o, 4, 26 + Math.sin(x / 11 + ph) * 8);
      g.fillRect(x, y + o + 6, 4, 10);
    }
  }
}

/** Bastoncini di zucchero che reggono le luci e segnano i bordi del campo sugli schermi larghi */
const POLE = lazy(() =>
  pixel(12, 372, () => {
    facet('3 2L9 2L9 370L3 370', WHITE[0]);
    for (let y = -8; y < 372; y += 16) {
      facet(`3.6 ${y + 10}L8.4 ${y + 4}L8.4 ${y + 11}L3.6 ${y + 17}`, RED[0], 0);
    }
    box(WHITE[1], 7.4, 3, 1, 366);
    facet('1 1L11 1L11 6L1 6', GOLD[0], 1.4);
  }),
);

function drawPoles() {
  drawSprite(POLE(), -11, 15);
  drawSprite(POLE(), W - 1, 15);
}

function drawGarland(theme, T) {
  for (let x = 6, i = 0; x < W; x += 18, i++) {
    const y = 20 + Math.sin((x / W) * Math.PI * 4) ** 2 * 5;
    const c = theme.fx ? '255,60,40' : ['255,70,80', '80,230,130', '255,205,60', '90,160,255'][i % 4];
    const on = (i + ((T / 450) | 0)) % 3;
    g.fillStyle = '#1c2a22';
    g.fillRect(x - 9, y, 18, 1);
    if (on) glow(x, y + 3, 7, `rgba(${c},.45)`);
    g.fillStyle = `rgba(${c},${on ? 1 : 0.45})`;
    g.fillRect(x - 1, y + 1, 3, 4);
  }
}

/** Neve pressata: mattoni di ghiaccio disegnati sulla griglia dei blocchi, contorno solo sui bordi esposti */
function drawWalls(blocks = walls) {
  const present = new Set(blocks.map((k) => `${k.x},${k.y}`));
  for (const { x, y } of blocks) {
    const row = (y - 300) / 4;
    const col = ((x - 30) % 75) / 4;
    box(col > 5 ? '#b9c9ec' : '#dfe9ff', x, y, 4, 4);
    if (row % 2) box('#a9bde8', x, y + 3, 4, 1);
    if ((col + (row >> 1) * 2) % 4 === 3) box('#a9bde8', x + 3, y, 1, 4);
    if (!present.has(`${x},${y - 4}`)) {
      box('#fff', x, y, 4, 2);
      box(INK, x, y - 1, 4, 1);
    }
    if (!present.has(`${x},${y + 4}`)) box(INK, x, y + 4, 4, 1);
    if (!present.has(`${x - 4},${y}`)) box(INK, x - 1, y, 1, 4);
    if (!present.has(`${x + 4},${y}`)) box(INK, x + 4, y, 1, 4);
  }
}

function drawBossFight() {
  const B = BOSSES[boss.tier];
  glow(boss.x + boss.w / 2, boss.y + boss.h / 2, boss.w * 0.8, B.glow);
  if (boss.dash) {
    // Scia dello scatto
    g.globalAlpha = 0.35;
    const x = boss.x + boss.w / 2 - direction * 16;
    drawBoss(boss.tier, x, boss.y + boss.h / 2, boss.w * 1.3, true);
    g.globalAlpha = 1;
  }
  drawBoss(
    boss.tier,
    boss.x + boss.w / 2,
    boss.y + boss.h / 2,
    boss.w * 1.3,
    boss.t < 0.35 || boss.burst > 0 || boss.dash,
    Math.max(0, boss.hurt || 0),
  );
  g.fillStyle = '#0b0712';
  g.fillRect(58, 31, 204, 9);
  g.fillStyle = '#4a1020';
  g.fillRect(60, 33, 200, 5);
  g.fillStyle = '#ff4b55';
  g.fillRect(60, 33, (200 * boss.hp) / boss.max, 5);
  g.fillStyle = '#ffb0b6';
  g.fillRect(60, 33, (200 * boss.hp) / boss.max, 1);
  text(tr('bosses')[boss.tier], 52, 10, '#fff');
}

function drawReindeer(T) {
  glow(reindeer.x - 2, reindeer.y + 7, 10, 'rgba(255,40,60,.6)');
  drawSprite(REINDEER[Math.floor(T / 120) % 2], reindeer.x - 4, reindeer.y - 4);
}

function drawDrops(T) {
  for (const d of drops) {
    glow(d.x + 9, d.y + 10, 20, ((T / 150) | 0) % 2 ? 'rgba(255,60,70,.7)' : 'rgba(255,220,90,.6)');
    drawSprite(d.type === 'cookie' ? COOKIE : RED_GIFT, d.x, d.y);
  }
}

function drawBomb(T) {
  glow(bomb.x + 8, bomb.y + 8, 26, 'rgba(255,170,40,.7)');
  drawSprite(BOMB, bomb.x - 2, bomb.y - 6);
  box('#ffd23f', bomb.x + 11 + (Math.floor(T / 60) % 3), bomb.y - 6, 3, 3);
}

function drawShots() {
  for (const s of shots) {
    if (s.pow > 1 || s.w > 8) {
      glow(s.x + 9, s.y + 9, 18, 'rgba(255,60,70,.55)');
      drawSprite(RED_GIFT, s.x, s.y);
      continue;
    }
    glow(s.x + 4, s.y + 4, 11, 'rgba(120,255,150,.35)');
    g.fillStyle = '#ffe066';
    g.fillRect(s.x + 1 + Math.sin(s.y / 5) * 3, s.y + 12, 1, 1);
    g.fillRect(s.x + 6 - Math.sin(s.y / 5) * 3, s.y + 17, 1, 1);
    drawSprite(GIFT, s.x - 3, s.y - 4);
  }
}

function drawFireballs(T) {
  for (const b of fireballs) {
    const isClaw = b.look === 'claw';
    glow(b.x + 3, b.y + 3, 12, isClaw ? 'rgba(170,255,60,.5)' : 'rgba(255,120,30,.55)');
    g.save();
    g.translate(b.x + 3, b.y + 3);
    g.rotate(Math.atan2(-b.vx, b.vy));
    if (isClaw) drawSprite(CLAW, -4, -13);
    else drawSprite(FIRE[Math.floor(T / 90) % 2], -6, -12);
    g.restore();
  }
}

function drawParticles() {
  for (const p of particles) {
    g.fillStyle = p.col;
    const z = p.t > 0.25 ? 3 : 2;
    g.fillRect(p.x, p.y, z, z);
    g.fillStyle = '#fff';
    g.fillRect(p.x, p.y, 1, 1);
  }
}

function drawShield(x = sledX) {
  g.fillStyle = 'rgba(120,210,255,.2)';
  g.strokeStyle = '#bff0ff';
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(x + 16, SLED_Y + 13, 22, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = '#fff';
  g.fillRect(x + 2, SLED_Y, 4, 3);
}

function drawHud(T) {
  text(`${score}`, 16, 14, '#fff', 6, 'left');
  text(tr('wave', wave), 15, 12, '#cdd9ff');
  drawHearts(lives);

  const ready = charge >= BOMB_HITS;
  const blink = Math.floor(T / 250) % 2;
  document.getElementById('pad-bomb').style.opacity = ready ? 1 : 0.35;
  const label = ready ? trInput('bombReady') : tr('bombCharge', charge, BOMB_HITS);
  text(label, 396, 11, ready ? (blink ? '#ffd23f' : '#fff') : '#cdd9ff', 6, 'left');
  if (shield > 0) text(tr('shield', Math.ceil(shield)), 396, 11, '#bff0ff', W - 6, 'right');

  if (combo > 1) {
    const m = mult();
    const hits = tr('hits', combo);
    if (m > 1) text(`×${m}  ${hits}`, 33, 13, '#ffd23f', W - 6, 'right');
    else text(hits, 33, 11, '#cdd9ff', W - 6, 'right');
  }
  if (power > 0) {
    text(tr('redGifts'), 33, 11, '#ff8088', 6, 'left');
    box(INK, 5, 36, 72, 6);
    box('#c2222f', 6, 37, (70 * power) / POWER_TIME, 4);
  }
}
