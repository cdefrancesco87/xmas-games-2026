// La Fabbrica dei Regali: laboratorio, finestra, mensole e nastro

const WINDOW = { x: 215, y: 178, w: 90, h: 58 };
const SHELVES = [270, 301, 332]; // altezza dei ripiani, quattro giocattoli ciascuno
const BELT_Y = 362;
const BELT_GAP = 64; // distanza tra i pacchi sul nastro

// Assi della parete: colore, giunture, luce, venature. Ai lati sono più scure, per non distrarre dal gioco.
const PLANKS = {
  center: ['#3b2331', '#2a1722', '#472c3b', '#34202c'],
  side: ['#2a1824', '#1f111b', '#33202d', '#251420'],
};

function drawPlanks([base, joint, light, grain]) {
  let seed = 5;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  dot(base, 0, 0, W, H);
  for (let y = 16, row = 0; y < BELT_Y; y += 18, row++) {
    dot(joint, 0, y + 17, W, 1);
    dot(light, 0, y, W, 1);
    for (let x = 20 + ((row * 71) % 110); x < W; x += 110) {
      dot(joint, x, y, 1, 17);
      for (const nail of [x - 3, x + 3]) {
        dot(joint, nail, y + 4);
        dot(joint, nail, y + 12);
      }
    }
    for (let i = 0; i < 12; i++) {
      dot(grain, random() * W, y + 3 + Math.floor(random() * 12), 6 + random() * 22, 1);
    }
  }
}

/** Penombra sotto al soffitto, con il retino che si dirada */
function drawCeilingShade() {
  for (let y = 16; y < 90; y++) {
    for (let x = y % 2; x < W; x += 2) {
      if ((90 - y) / 74 > ((x * 7 + y * 13) % 16) / 16) dot('#1c0f18', x, y);
    }
  }
}

function drawCeilingBeam() {
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < W; x++) {
      const vein = (x * 3 + y * 5) % 23 < 2;
      dot(y < 2 ? '#7a4c28' : y > 12 ? '#2e1a0e' : vein ? '#4a2c17' : '#5a3519', x, y);
    }
  }
  dot(DARK, 0, 16, W, 1);
}

/** Trave verticale larga 12 punti */
function drawPost(x) {
  for (let y = 17; y < BELT_Y; y++) {
    for (let i = 0; i < 12; i++) {
      const vein = (y * 3 + i * 7) % 31 < 3;
      const shade = (i + y) % 2 ? '#3d2210' : '#2e1a0e';
      dot(i < 2 ? '#7a4c28' : i > 8 ? shade : vein ? '#4a2c17' : '#5a3519', x + i, y);
    }
  }
  dot(DARK, x - 1, 17, 1, BELT_Y - 17);
  dot(DARK, x + 12, 17, 1, BELT_Y - 17);
  for (const y of [30, 180, 340]) {
    dot(LETTERS.M, x + 3, y, 2, 2);
    dot(DARK, x + 5, y + 1);
    dot(LETTERS.M, x + 6, y, 2, 2);
  }
}

/** Nastro fermo: i rulli che girano si disegnano sopra */
function drawBelt() {
  dot(DARK, 0, BELT_Y - 1, W, 1);
  dot(STEEL[0], 0, BELT_Y, W, 1);
  dot(STEEL[1], 0, BELT_Y + 1, W, 2);
  dot(STEEL[2], 0, BELT_Y + 3, W, 12);
  for (let y = BELT_Y + 10; y < BELT_Y + 15; y++) {
    for (let x = (y + 1) % 2; x < W; x += 2) dot(STEEL[3], x, y);
  }
  dot(STEEL[3], 0, BELT_Y + 15, W, 5);
  dot(DARK, 0, BELT_Y + 20, W, 1);
  dot('#150b12', 0, BELT_Y + 21, W, H - BELT_Y - 21);
}

/** Lampada appesa, con la luce a puntini che si dirada */
function drawCeilingLamp(x, length) {
  const y = 17 + length;
  dot(DARK, x, 17, 1, length);
  dot(LETTERS.m, x + 1, 17, 1, length);
  for (let i = 0; i < 6; i++) {
    dot(DARK, x - 3 - i, y + i, 9 + i * 2, 1);
    dot(STEEL[i < 2 ? 1 : 2], x - 2 - i, y + i, 7 + i * 2, 1);
    dot(STEEL[0], x - 1 - i, y + i, 2, 1);
  }
  dot(DARK, x - 9, y + 6, 21, 1);
  disc(x + 1, y + 9, 3, (dx, dy) => (dx + dy < -1 ? '#fff6c8' : '#ffd86a'));
  for (let j = 0; j < 58; j += 2) {
    const gap = j < 20 ? 3 : j < 40 ? 4 : 6;
    for (let i = -10 - j * 0.6; i < 12 + j * 0.6; i++) {
      if ((Math.round(i) + j) % gap === 0) dot('rgba(255,216,106,.1)', x + i, y + 12 + j);
    }
  }
}

/**
 * Lati della stanza, visibili sugli schermi larghi. La x è la distanza dalla stanza centrale, quindi il lato
 * sinistro va disegnato specchiato: lì un elfo martella un trenino, a destra un altro impila i pacchi.
 */
function drawWorkshopSide(isLeft, frame, crying) {
  const floor = 336;
  const odd = frame % 2;
  drawPlanks(PLANKS.side);
  drawCeilingShade();
  drawCeilingBeam();
  drawCeilingLamp(44, 34);
  at(86, 0, 1, 1, () => drawGiftMachine(frame));

  drawPlatform(12, floor, 66);
  if (isLeft) {
    drawToyBench(44, floor);
    if (crying) drawCryingElf(18, floor, 0, odd);
    else drawElf(18, floor, 0, odd ? 'hammering' : 'raised');
    if (odd && !crying) drawSparks(53, floor - 32);
  } else {
    drawReadyGift(55, floor, 20, GIFT_COLORS.purple);
    drawReadyGift(59, floor - 24, 14, GIFT_COLORS.teal);
    if (crying) {
      drawCryingElf(12, floor, 1, 1 - odd);
    } else {
      drawElf(12, floor, 1, 'carrying');
      drawReadyGift(39, floor - 10 - odd, 13, GIFT_COLORS.blue);
    }
  }
  drawReadyGift(200, BELT_Y, 24, GIFT_COLORS.blue);
  drawReadyGift(226, BELT_Y, 18, GIFT_COLORS.orange);
  drawReadyGift(206, BELT_Y - 28, 16, GIFT_COLORS.red);
  drawPost(0);
  drawBelt();
}

const drawShelf = (x, y, w) => {
  facet(`${x} ${y}L${x + w} ${y}L${x + w} ${y + 6}L${x} ${y + 6}`, BROWN[0]);
  for (const [edge, d] of [
    [x + 5, 1],
    [x + w - 5, -1],
  ]) {
    facet(`${edge} ${y + 6}L${edge + 7 * d} ${y + 6}L${edge} ${y + 13}`, BROWN[1], 1.4);
  }
};

/** Stanza principale: parete con la finestra, cartello, mensole e nastro trasportatore */
function drawWorkshop() {
  drawPlanks(PLANKS.center);
  drawCeilingBeam();
  for (const x of [194, 312]) drawPost(x);
  drawBelt();
  // Cartello dei punteggi, appeso a due catene
  for (const x of [226, 292]) bar(`M${x} 16L${x} 26`, 1.6, '#77809e');
  facet('210 24L308 24L308 170L210 170', '#6e4422', 2.2);
  facet('215 29L303 29L303 165L215 165', '#241627', 1.6);
  // Mensole
  for (const y of SHELVES) drawShelf(208, y, 103);
}

/** Cassa in cui cadono i pacchi, su griglia 10x20 */
function drawCrate() {
  facet('8 28L198 28L198 384L8 384', BROWN[0], 2.4);
  box(BROWN[1], 190, 29, 7, 354);
  for (const y of [90, 160, 230, 300]) {
    box(BROWN[1], 9, y, 8, 1.5);
    box('#3d2210', 189, y, 8, 1.5);
  }
  facet('17 35L189 35L189 377L17 377', '#1a0f1c', 2);
  for (let i = 1; i < 10; i++) box('#261829', 18 + i * 17, 36, 1, 340);
  for (let i = 1; i < 20; i++) box('#261829', 18, 36 + i * 17, 170, 1);
  for (const [x, y, sx, sy] of [
    [6, 26, 1, 1],
    [200, 26, -1, 1],
    [6, 386, 1, -1],
    [200, 386, -1, -1],
  ]) {
    at(x, y, sx, sy, () => {
      facet('0 0L24 0L24 7L8 7L8 24L0 24', '#77809e');
      oval(4, 4, 1.4, 1.4, '#2a1722', 0);
      oval(18, 4, 1.2, 1.2, '#2a1722', 0);
    });
  }
}

function drawWindowFrame() {
  bar('M45 4L45 57M4 30L86 30', 1.4, BROWN[0]);
  bar('M3 57L3 22L24 3L66 3L87 22L87 57', 3.4, BROWN[0]);
  facet('-2 56L92 56L92 63L-2 63', '#eef3ff');
}

// ----- Fuori dalla finestra: il panorama cambia a ogni livello -----

const skyFor = (colors) => () => drawSkyBands(colors, 14);

const snowyGround = (color, shade) => {
  facet('-4 52L20 46L48 50L74 45L96 50L96 70L-4 70', color, 0);
  facet('-4 58L40 54L96 57L96 70L-4 70', shade, 0);
};

const drawTown = (win) => {
  const roof = ['#e6edff', '#8fa4d6'];
  drawHouse(8, 54, 18, 13, 13, ['#5b3348', '#3a2032', '#7a4a5c'], roof);
  drawHouse(34, 52, 16, 18, 14, ['#473a63', '#2c2444', '#65558a'], roof);
  drawHouse(60, 54, 20, 12, 12, ['#5b3348', '#3a2032', '#7a4a5c'], roof);
  for (const [x, y] of [
    [13, 44],
    [39, 38],
    [66, 45],
  ]) {
    drawWindow(x, y, 5, 7, win);
  }
};

const VIEWS = [
  // 1. Il villaggio di notte
  () => {
    skyFor(['#0c0d26', '#131638', '#1b2049', '#262c5c'])();
    drawMoon(74, 15, 8, ['#c0ad6c', '#f3e8b4', '#d9c98a']);
    drawTown(['#ffb52e', '#ffe98a']);
    snowyGround('#eef3ff', '#c3d2f2');
  },
  // 2. Aurora sul bosco
  () => {
    skyFor(['#04110f', '#0b2c2b', '#11403c', '#1a5750'])();
    facet('-4 22L20 8L44 18L70 5L96 14L96 21L70 13L44 27L20 16L-4 31', '#2a9a7e', 0);
    facet('-4 33L24 22L50 30L96 20L96 26L50 37L24 29L-4 40', '#3fc79a', 0);
    for (const [x, h] of [
      [-4, 34],
      [18, 26],
      [38, 38],
      [62, 30],
    ]) {
      at(x, 54 - h, h / 100, h / 100, () => drawPine(['#1f7a62', '#10493d', '#f0fffa'], 4));
    }
    snowyGround('#e2f7f1', '#a9d6c4');
  },
  // 3. La renna davanti alla luna
  () => {
    skyFor(['#10061f', '#1d0c36', '#31154c', '#4c2062'])();
    drawMoon(45, 24, 21, ['#d8cf9f', '#fffbe6', '#e3d9a8']);
    g.drawImage(REINDEER[0], 26, 10);
    drawPeak(8, 62, 34, 30, ['#28123f', '#1c0c2e', '#9a6aa8', '#6b4380']);
    drawPeak(82, 62, 36, 34, ['#28123f', '#1c0c2e', '#9a6aa8', '#6b4380']);
    snowyGround('#e8d9f5', '#b79ad8');
  },
  // 4. Un Krampus che spia
  () => {
    skyFor(['#120306', '#22060b', '#3a0a10', '#5c1114'])();
    at(14, 4, 0.62, 0.62, () => drawMinion(0));
  },
  // 5. L'alba
  () => {
    skyFor(['#4a2158', '#7c3360', '#b25060', '#e07a5c'])();
    oval(45, 40, 15, 15, '#ffe98a', 0);
    drawPeak(14, 62, 40, 36, ['#5a2c58', '#3a1c45', '#ffb9a0', '#c47c8c']);
    drawPeak(78, 62, 36, 30, ['#5a2c58', '#3a1c45', '#ffb9a0', '#c47c8c']);
    snowyGround('#ffe3d6', '#e8a99a');
  },
  // 6. La slitta è in partenza
  () => {
    skyFor(['#0c0d26', '#131638', '#1b2049', '#262c5c'])();
    drawTown(['#ffb52e', '#ffe98a']);
    snowyGround('#eef3ff', '#c3d2f2');
    at(22, 1, 0.5, 0.42, () => drawSantaSide(true));
  },
];

const factoryView = VIEWS.map((draw) => lazy(() => pixel(WINDOW.w, WINDOW.h, draw, 3)));
const workshop = lazy(() => pixel(W, H, drawWorkshop, 4));
const sideFrames = (count, crying) =>
  [true, false].map((isLeft) =>
    Array.from({ length: count }, (_, frame) =>
      lazy(() => offscreen(W, H, () => drawWorkshopSide(isLeft, frame, crying))),
    ),
  );
const workingSides = sideFrames(MACHINE_FRAMES, false);
const cryingSides = sideFrames(2, true);

// ----- Ritmo della fabbrica -----

// Al livello 1 tutto va con calma, poi accelera un po' a ogni livello fino a un massimo
const BELT_SPEED = 11; // unità al secondo
const SIDE_FRAME_TIME = 0.8; // secondi tra un fotogramma e l'altro di elfi e macchina
const PACE_STEP = 0.12;
const MAX_PACE = 2.2;

const roomPace = (level) => Math.min(MAX_PACE, 1 + (level - 1) * PACE_STEP);

// Tempo della stanza in secondi: scorre al ritmo del livello e si ferma con la partita
let roomTime = 0;
let roomUpdated = 0;

function runRoom(level, halted) {
  const now = performance.now();
  if (!halted) roomTime += Math.min(0.1, (now - roomUpdated) / 1000) * roomPace(level);
  roomUpdated = now;
}

const crate = lazy(() => pixel(W, H, drawCrate, 4));
const windowFrame = lazy(() => pixel(WINDOW.w + 6, WINDOW.h + 9, () => at(3, 2, 1, 1, drawWindowFrame), 3));

/** Limita il disegno alla sagoma della finestra, così il panorama non esce dagli angoli */
function clipToWindow(x, y) {
  g.beginPath();
  for (const [px, py] of [
    [2, 57],
    [2, 22],
    [24, 2],
    [66, 2],
    [88, 22],
    [88, 57],
  ]) {
    g.lineTo(x + px, y + py);
  }
  g.clip();
}

/** Stanza centrale e, dove lo schermo è più largo, i due lati */
function drawFactoryWalls(crying) {
  drawSprite(workshop(), 0, 0);
  const sides = crying ? cryingSides : workingSides;
  const step = Math.floor(crying ? Date.now() / 380 : roomTime / SIDE_FRAME_TIME);
  for (let x = W; x < view.right; x += W) {
    const [left, right] = sides.map((frames) => frames[step % frames.length]());
    at(W - x, 0, -1, 1, () => drawSprite(left, 0, 0));
    drawSprite(right, x, 0);
  }
}

/** newToy > 0 mentre si festeggia il giocattolo appena arrivato; state è lo stato della partita */
function drawFactoryRoom(level, newToy, state = 'play') {
  const T = Date.now();
  runRoom(level, state !== 'play' && state !== 'won');
  drawFactoryWalls(state === 'over');

  const { x, y, w } = WINDOW;
  g.save();
  clipToWindow(x, y);
  drawSprite(factoryView[(level - 1) % factoryView.length](), x, y);
  for (let i = 0; i < 12; i++) {
    box(
      '#fff',
      x + Math.round((i * 29 + Math.sin(T / 700 + i) * 4) % w),
      y + (Math.floor(T / 60 + i * 17) % 58),
      1,
      1,
    );
  }
  g.restore();
  drawSprite(windowFrame(), x - 3, y - 2);

  // Un giocattolo per ogni livello raggiunto
  for (let i = 0; i < Math.min(level, TOYS.length); i++) {
    const toyX = 210 + (i % 4) * 25;
    const toyY = SHELVES[Math.floor(i / 4)] - 23;
    const isNew = newToy > 0 && i === level - 1;
    if (isNew) glow(toyX + 12, toyY + 12, 26, 'rgba(255,220,90,.8)');
    drawSprite(TOYS[i](), toyX, toyY - (isNew ? Math.abs(Math.sin(T / 110)) * 5 : 0));
  }

  drawBeltLoad(level);
  drawSprite(crate(), 0, 0);
}

const BELT_GIFTS = ['green', 'red', 'blue', 'purple'].map((c) => giftSprite(GIFT_COLORS[c], 22));
const CRATE_CENTER = 103;

/** Resto sempre positivo: i posti a sinistra dell'inizio hanno numeri negativi */
const wrap = (i, count) => ((i % count) + count) % count;

// Giocattolo di ogni posto sul nastro, scelto quando compare tra quelli già sbloccati
const beltToys = new Map();

/** Da destra arrivano i giocattoli; dietro alla cassa vengono impacchettati ed escono a sinistra come regali */
function drawBeltLoad(level) {
  const travelled = roomTime * BELT_SPEED;
  const first = Math.floor((view.left + travelled) / BELT_GAP);
  for (const place of beltToys.keys()) if (place < first) beltToys.delete(place);
  for (let i = first; i * BELT_GAP - travelled < view.right; i++) {
    const x = i * BELT_GAP - travelled;
    if (!beltToys.has(i)) beltToys.set(i, wrap(i, Math.min(level, TOYS.length)));
    if (x > CRATE_CENTER) drawSprite(TOYS[beltToys.get(i)](), x, BELT_Y - 23);
    else drawSprite(BELT_GIFTS[wrap(i, BELT_GIFTS.length)], x, BELT_Y - 23);
  }
  const turn = -travelled / 6; // i rulli, di raggio 6, girano quanto scorre il nastro
  for (let i = Math.floor(view.left / 22); i * 22 < view.right; i++) {
    const x = 5 + i * 22;
    oval(x, 373, 6, 6, '#77809e');
    box('#2a1722', x - 1 + Math.cos(turn) * 3, 372 + Math.sin(turn) * 3, 2, 2);
  }
}
