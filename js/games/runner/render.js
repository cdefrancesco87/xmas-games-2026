// Caccia ai Regali: prospettiva e disegno

const VANISH_Y = 128; // punto di fuga
const HORIZON = 164;
const LANE_WIDTH = 92;
const GROUND_DROP = 244; // distanza sullo schermo tra punto di fuga e terreno a profondità 1

const roadX = (lane, depth) => W / 2 + (lane * LANE_WIDTH) / depth;
const roadY = (depth) => VANISH_Y + GROUND_DROP / depth;

runnerGame.draw = function draw() {
  if (this.st === 'ready') return this.drawHome();
  this.drawWorld();
  this.drawHud();
  if (this.st === 'clear') {
    drawSummary({ ...this.rest, title: tr('stages')[this.stage], subtitle: tr('stageCleared') });
  }
  const dark = this.rest?.leaving ? 1 - this.rest.leaving / FADE : this.fade / FADE;
  if (dark > 0) cover(`rgba(5,7,20,${Math.min(1, dark)})`);
  overlay(this);
  if (this.st === 'won') drawElfRow(true, [0, 3]); // ai due lati della slitta
};

/** Strada, ostacoli e slitta, senza scritte */
runnerGame.drawWorld = function drawWorld() {
  const s = STAGES[this.stage];
  drawBackdrop(SKYLINES[this.stage]);
  this.drawRoad(s);
  this.drawJumpMarks();
  if (this.magnet > 0) this.drawMagnetField();

  const things = this.visibleThings(s);
  for (const t of things) if (t.depth >= SLED_DEPTH) this.drawThing(t, s);
  // Il regalo sale davanti al muso, nascosto da Babbo, e scende verso di noi dentro il sacco
  this.drawFlying(true);
  this.drawSled(s);
  this.drawFlying(false);
  for (const t of things) if (t.depth < SLED_DEPTH) this.drawThing(t, s);
  for (const p of this.sparks) box(p.color, Math.round(p.x), Math.round(p.y), 3, 3);
  drawFlakes();
};

runnerGame.drawHome = function drawHome() {
  home({
    title: tr('runnerTitle'),
    motto: tr('runnerMotto'),
    hints: trInput('runnerHints'),
    record: this.best,
    hero() {
      drawSprite(SANTA_BIG, 176, 136);
      ['blue', 'purple', 'green'].forEach((color, i) => {
        g.drawImage(homeGift(color), 60 + i * 34, 156 + (i % 2) * 6);
      });
    },
  });
};

const homeGifts = {};
const homeGift = (color) => (homeGifts[color] ??= giftSprite(GIFT_COLORS[color], 32));

/** La strada è disegnata riga per riga, così le strisce scorrono in prospettiva */
runnerGame.drawRoad = function drawRoad(s) {
  for (let y = HORIZON; y < H; y++) {
    const depth = GROUND_DROP / (y - VANISH_Y);
    const stripe = Math.floor((depth + this.ran) * 1.6) % 2;
    const half = (1.55 * LANE_WIDTH) / depth;
    box(s.field[stripe], view.left, y, view.width, 1);
    const left = Math.round(W / 2 - half);
    const right = Math.round(W / 2 + half);
    box(s.road[stripe], left, y, right - left, 1);
    const rail = Math.max(1, Math.round(9 / depth));
    box(s.rail, left - rail, y, rail, 1);
    box(s.rail, right, y, rail, 1);
    const seam = Math.max(1, Math.round(3 / depth));
    for (const lane of [-0.5, 0.5]) box(s.seam, Math.round(roadX(lane, depth) - seam / 2), y, seam, 1);
  }
};

/** Punte gialle sulla strada, prima di ogni ostacolo da saltare */
runnerGame.drawJumpMarks = function drawJumpMarks() {
  for (const item of this.items) {
    if (item.type !== 'low') continue;
    for (let i = 0; i < 3; i++) {
      const depth = item.pos - this.ran + SLED_DEPTH - 0.32 - i * 0.26;
      if (depth < 0.72 || depth > 5.5) continue;
      const point = (dx, dz) => `${roadX(item.lane + dx, depth + dz)} ${roadY(depth + dz)}`;
      const mark = [point(-0.32, -0.08), point(0, 0.05), point(0.32, -0.08), point(0.32, 0), point(0, 0.13)];
      facet([...mark, point(-0.32, 0)].join('L'), '#ffc21e', 1.6 / depth);
    }
  }
};

/** Cerchi che si stringono attorno alla slitta mentre la calamita è attiva */
runnerGame.drawMagnetField = function drawMagnetField() {
  if (this.magnet < 1.2 && Math.floor(this.magnet * 10) % 2) return;
  const x = roadX(this.x, SLED_DEPTH);
  const y = roadY(SLED_DEPTH) - 6;
  g.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const age = (Date.now() / 900 + i / 3) % 1;
    g.strokeStyle = `rgba(255,70,90,${age * 0.8})`;
    g.beginPath();
    g.ellipse(x, y, 150 - age * 110, 34 - age * 24, 0, 0, 7);
    g.stroke();
  }
};

/** Oggetti e scenografia, dal più lontano al più vicino */
runnerGame.visibleThings = function visibleThings(s) {
  const things = this.items.map((item) => ({ ...item, depth: item.pos - this.ran + SLED_DEPTH }));
  // Su schermi larghi i lati restano in vista più a lungo e servono altre file più esterne
  const nearest = view.left < 0 ? 0.3 : 0.62;
  for (const side of s.sides) {
    const offset = side.shift || 0;
    const first = Math.ceil((this.ran + nearest - SLED_DEPTH - offset) / side.every);
    for (let i = first; i * side.every + offset < this.ran + VIEW_DEPTH; i++) {
      const depth = i * side.every + offset - this.ran + SLED_DEPTH;
      const draw = side.draw[((i % side.draw.length) + side.draw.length) % side.draw.length];
      const reach = ((view.width + (side.size * 1.3) / depth) / 2) * (depth / LANE_WIDTH); // corsie visibili
      for (let row = 0; row <= (side.rows || 0); row++) {
        const lane = side.x + row * (side.spread || 0);
        if (lane > reach) break;
        for (const x of [-lane, lane]) things.push({ type: 'side', lane: x, depth, size: side.size, draw });
      }
    }
  }
  return things
    .filter((t) => t.depth > (t.type === 'side' ? 0 : 0.62) && t.depth < 7)
    .sort((a, b) => b.depth - a.depth);
};

runnerGame.drawThing = function drawThing(t, s) {
  const x = roadX(t.lane, t.depth);
  const y = roadY(t.depth);
  const k = 1 / t.depth;
  if (t.type === 'side') return drawProp(t.draw, x, y, t.size * k);
  if (t.type === 'arch') return drawProp(s.arch, x, y, 3.4 * LANE_WIDTH * k);

  // Quello che è già passato sotto la slitta non deve coprirla
  if (t.depth < SLED_DEPTH - 0.12) return;
  g.fillStyle = s.seam;
  g.beginPath();
  g.ellipse(x, y, 30 * k, 6 * k, 0, 0, 7);
  g.fill();
  if (t.type === 'gift') {
    if (t.color === GOLD_GIFT) glow(x, y - (t.lift + 20) * k, 30 * k, 'rgba(255,200,60,.75)');
    return drawProp(runnerGift(t.color), x, y - t.lift * k, 38 * k);
  }
  const bonus = BONUS_LOOKS[t.type];
  if (bonus) {
    glow(x, y - 26 * k, 34 * k, bonus.glow);
    return drawProp(bonus.draw, x, y - 6 * k, 46 * k);
  }
  const frames = [t.look].flat();
  const frame = frames[Math.floor(Date.now() / 220) % frames.length];
  drawProp(frame, x, y, (t.type === 'high' ? 90 : 80) * k);
  if (t.type === 'low') {
    const bob = Math.abs(Math.sin(Date.now() / 160)) * 7;
    drawProp(drawJumpArrow, x, y - (38 + bob) * k, 34 * k);
  }
};

const runnerGiftArt = {};
const runnerGift = (color) => (runnerGiftArt[color] ??= () => drawGift(GIFT_COLORS[color]));

const BONUS_LOOKS = {
  cookie: { draw: drawCookie, glow: 'rgba(255,220,90,.7)' },
  red: { draw: runnerGift('red'), glow: 'rgba(255,60,70,.7)' },
  magnet: { draw: drawMagnet, glow: 'rgba(120,200,255,.8)' },
  heart: { draw: () => at(0, 8, 8.3, 8.3, drawHeart), glow: 'rgba(255,120,150,.8)' },
};

runnerGame.drawSled = function drawSled(s) {
  const x = roadX(this.x, SLED_DEPTH);
  const y = roadY(SLED_DEPTH);
  const shrink = 1 - this.height / 160;
  g.fillStyle = s.seam;
  g.beginPath();
  g.ellipse(x, y + 4, 40 * shrink, 7 * shrink, 0, 0, 7);
  g.fill();
  if (this.st === 'play' && this.hurt > 0 && Math.floor(this.hurt * 10) % 2) return;

  const ducking = this.duck > 0 && this.height < CLEAR_HEIGHT;
  const lean = Math.round((this.x + 1) * 2);
  const dip = this.gulp > 0 ? 2 : 0;
  drawSprite(SLED_BACK()[ducking ? 1 : 0][lean], x - 55, y - 84 - this.height + dip);
  if (this.shield > 0 && (this.shield > 1.2 || Math.floor(this.shield * 10) % 2)) {
    g.fillStyle = 'rgba(120,210,255,.2)';
    g.strokeStyle = '#bff0ff';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(x, y - 38 - this.height, 52, 0, 7);
    g.fill();
    g.stroke();
  }
};

/** Regali presi: saltano dal muso della slitta, passano sopra Babbo Natale e spariscono nel sacco */
runnerGame.drawFlying = function drawFlying(rising) {
  const ducking = this.duck > 0 && this.height < CLEAR_HEIGHT;
  const mouthX = roadX(this.x, SLED_DEPTH) - this.x * 4;
  const mouthY = roadY(SLED_DEPTH) - this.height - (ducking ? 26 : 38);
  for (const { color, x, y, time } of this.flying) {
    if (time < 0.5 !== rising) continue;
    const size = 30 - 10 * time;
    const giftX = x + (mouthX - x) * time;
    const giftY = y + (mouthY + size - y) * time - Math.sin(time * Math.PI) * 54;
    g.save();
    if (!rising) {
      // In discesa la parte già entrata nel sacco non si vede
      g.beginPath();
      g.rect(0, 0, W, mouthY);
      g.clip();
    }
    drawProp(runnerGift(color), giftX, giftY, size);
    g.restore();
  }
};

runnerGame.drawHud = function drawHud() {
  text(tr('stage', this.stage + 1), 16, 13, '#ffd23f', 6, 'left');
  text(`${this.score}`, 33, 13, '#fff', 6, 'left');
  drawHearts(this.lives);
  text(tr('gifts', this.gifts), 33, 12, '#fff', W - 6, 'right');
  if (this.streak > 1) text(tr('streak', this.streak), 50, 12, '#ffd23f', W - 6, 'right');

  // Percorso, con una tacca per ogni cambio di stage
  const total = STAGES.reduce((sum, stage) => sum + stage.length, 0);
  box(INK, 99, 9, 122, 9);
  box('#150818', 100, 10, 120, 7);
  const done = 120 * Math.min(1, this.progress());
  box('#3fe08a', 100, 11, Math.round(done), 5);
  let mark = 0;
  for (const stage of STAGES.slice(0, -1)) {
    mark += stage.length;
    box('#fff', 100 + Math.round((120 * mark) / total), 9, 1, 9);
  }
  drawSprite(MARKER, 100 + done - 6, 4);

  if (this.double > 0) text(tr('doubleGifts', Math.ceil(this.double)), 392, 13, '#ff8088', 6, 'left');
  if (this.shield > 0) text(tr('shield', Math.ceil(this.shield)), 392, 13, '#bff0ff', W - 6, 'right');
  if (this.magnet > 0) text(tr('magnet', Math.ceil(this.magnet)), 392, 13, '#ffb3bb');
  if (this.prize?.time > 0 && this.st === 'play') {
    const y = 112 - (1.6 - this.prize.time) * 10;
    text(tr('streakPrize', this.prize.count), y, 20, '#ffd23f');
    text(`+${this.prize.points}`, y + 22, 18, '#3fe08a');
  }
  if (this.banner > 0 && this.st === 'play') {
    text(tr('stage', this.stage + 1), 206, 16, '#fff');
    text(tr('stages')[this.stage], 232, 24, '#ffd23f');
  }
};

const MARKER = pixel(14, 14, () => at(0, 1, 0.14, 0.13, () => drawSledBack(0, false)), 1);
