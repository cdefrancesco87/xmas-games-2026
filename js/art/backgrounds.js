// Cieli, monti e villaggio: uno sfondo per ondata e per boss

/**
 * Atmosfera di uno sfondo: cielo dall'alto in basso, luna [base, luce, crateri], monti lontani e loro neve,
 * monti vicini e loro neve, finestre [base, luce], aurore 'r,g,b'. fx da 1 a 3 è la cattiveria dei boss.
 */
const theme = (sky, moon, far, cap, near, cap2, win, au, fx = 0) => ({
  sky,
  moon,
  far,
  cap,
  near,
  cap2,
  win,
  au,
  fx,
});

const MOON = ['#f6efc9', '#fffbe6', '#d8cf9f'];

const THEMES = [
  theme(
    ['#05071a', '#080d26', '#0d1535', '#132046', '#1b2c58', '#263a69', '#35497a'],
    MOON,
    '#1d2a55',
    '#7f93c8',
    '#142043',
    '#5a6ea8',
    ['#ffc44d', '#fff0ab'],
    ['60,255,170', '150,110,255'],
  ),
  theme(
    ['#020d14', '#04181f', '#07262b', '#0b3638', '#114845', '#1b5c52', '#2b7361'],
    ['#e4fbe9', '#f8fff9', '#b5dcc4'],
    '#14403f',
    '#86c9b4',
    '#0d2c30',
    '#5a9c90',
    ['#ffc44d', '#fff0ab'],
    ['90,255,190', '60,220,255'],
  ),
  theme(
    ['#10061f', '#1d0c36', '#31154c', '#4c2062', '#70306f', '#9c4874', '#c96a78'],
    ['#ffe1c4', '#fff3e6', '#e3b597'],
    '#3b1d55',
    '#d093c4',
    '#28123f',
    '#9a6aa8',
    ['#ffd23f', '#fff6c2'],
    ['255,130,200', '150,110,255'],
  ),
  theme(
    ['#0c1118', '#151d28', '#202b39', '#2d3a4a', '#3d4c5d', '#526272', '#6c7c8a'],
    ['#cfd8e0', '#e8eef3', '#a9b6c0'],
    '#35445a',
    '#c3d0dd',
    '#242f42',
    '#93a4b8',
    ['#ffb84d', '#ffe29a'],
    ['190,215,235', '140,170,205'],
  ),
  theme(
    ['#150a2a', '#2a1446', '#4a2158', '#7c3360', '#b25060', '#e07a5c', '#f6ab6a'],
    ['#fff2c9', '#fffbe9', '#f2d28e'],
    '#5a2c58',
    '#ffb9a0',
    '#3a1c45',
    '#c47c8c',
    ['#ffd23f', '#fff6c2'],
    ['255,190,120', '255,120,150'],
  ),
  theme(
    ['#000207', '#01040f', '#020818', '#040d24', '#071331', '#0c1b40', '#142650'],
    ['#cfe4ff', '#eef6ff', '#9fbfe6'],
    '#0d1738',
    '#5d74b4',
    '#080f27',
    '#41558c',
    ['#ffc44d', '#fff0ab'],
    ['70,170,255', '80,255,220'],
  ),
];

// Sfondi dei boss, nell'ordine in cui arrivano: sempre più cattivi
const BOSSBG = [
  theme(
    ['#0a0414', '#150824', '#220d36', '#321247', '#451a57', '#5a2465', '#733272'],
    ['#e8d4ff', '#f7eeff', '#b79ad8'],
    '#2a1145',
    '#8d63b8',
    '#190a2e',
    '#63448c',
    ['#b56bff', '#e9d0ff'],
    ['190,90,255', '110,60,200'],
    1,
  ),
  theme(
    ['#0a0803', '#171205', '#28200a', '#3b2f10', '#524217', '#6b5820', '#87712c'],
    ['#f0d890', '#fff0c0', '#c2a050'],
    '#2e260e',
    '#a89050',
    '#1c1707',
    '#6e5f30',
    ['#ffb030', '#ffe29a'],
    ['220,180,60', '140,120,30'],
    1,
  ),
  theme(
    ['#0d0205', '#1c040a', '#320810', '#4a0d17', '#66131d', '#851c22', '#a82c27'],
    ['#ffb3a0', '#ffd9cc', '#e0705c'],
    '#3a0d17',
    '#a8444a',
    '#23070f',
    '#74303a',
    ['#ff5a2a', '#ffc08a'],
    ['255,70,60', '170,30,60'],
    2,
  ),
  theme(
    ['#010806', '#03130d', '#052217', '#083524', '#0d4a31', '#156341', '#228055'],
    ['#c8ff3a', '#eaffb0', '#8cc420'],
    '#0a2c1e',
    '#5fae80',
    '#051a11',
    '#357052',
    ['#c8ff3a', '#f0ffc0'],
    ['150,255,60', '60,220,140'],
    2,
  ),
  theme(
    ['#050000', '#150100', '#330300', '#5c0a00', '#8f1d00', '#c73c00', '#f26a0c'],
    ['#ff2a1a', '#ff6a4a', '#9c0f08'],
    '#2a0500',
    '#ff7a1e',
    '#140200',
    '#b8400c',
    ['#ffe14d', '#ff8a1e'],
    ['255,120,20', '255,40,0'],
    3,
  ),
];

/** Generatore casuale ripetibile: lo stesso seme dà sempre lo stesso paesaggio */
function randomFrom(seed) {
  let value = seed;
  return () => (value = (value * 16807) % 2147483647) / 2147483647;
}

/** Fasce di cielo con il bordo a puntini */
function drawSkyBands(colors, height) {
  colors.forEach((color, i) => {
    const y = i * height;
    box(color, 0, y, W, H - y);
    if (!i) return;
    for (let row = 0; row < 4; row++) {
      const step = 10 - row * 2;
      for (let x = row % 2 ? 0 : 2; x < W; x += step) box(color, x, y - 8 + row * 2, 2, 2);
    }
  });
}

function drawMoon(x, y, r, [base, light, crater], halo) {
  if (halo) oval(x, y, r * 1.2, r * 1.2, halo, 0);
  oval(x, y, r, r, base);
  g.save();
  g.beginPath();
  g.arc(x, y, r - 1, 0, 7);
  g.clip();
  oval(x - r * 0.24, y - r * 0.18, r * 0.88, r * 0.88, light, 0);
  for (const [dx, dy, q] of [
    [-0.35, -0.41, 0.2],
    [0.18, 0.24, 0.26],
    [-0.53, 0.3, 0.12],
    [0.41, -0.47, 0.12],
  ]) {
    oval(x + dx * r, y + dy * r, q * r, q * r * 0.9, crater, 0);
  }
  g.restore();
}

/** Monte a facce, con cresta di neve frastagliata */
function drawPeak(x, base, w, h, [light, dark, snow, snowShade]) {
  const top = base - h;
  const P = (dx, dy) => `${x + w * dx} ${base - h * dy}`;
  facet([P(-1, 0), P(-0.42, 0.55), `${x} ${top}`, P(0.5, 0.5), P(1, 0)].join('L'), light, 0);
  facet([`${x} ${top}`, P(0.5, 0.5), P(1, 0), P(0.1, 0), P(-0.08, 0.45), P(0.1, 0.62)].join('L'), dark, 0);
  const right = [P(0.27, 0.73), P(0.16, 0.7), P(0.1, 0.6)];
  const left = [P(0, 0.74), P(-0.1, 0.58), P(-0.17, 0.7), P(-0.3, 0.69)];
  facet([`${x} ${top}`, ...right, ...left].join('L'), snow, 0);
  facet([`${x} ${top}`, ...right, P(0.03, 0.7)].join('L'), snowShade, 0);
}

/** main = false disegna il pezzo da ripetere ai lati: senza luna e senza chiesa */
function drawVillage(t, main) {
  const random = randomFrom(11);
  const night = (c, k = 0.12 + t.fx * 0.12) => mix(c, t.near, k);
  const snow = ['#f3f7ff', '#c3d2f2', '#93a9da'].map((c) => mix(c, t.sky[4], 0.04 + t.fx * 0.13));
  const roof = [night('#e6edff', t.fx * 0.14), night('#8fa4d6')];

  drawSkyBands(t.sky.slice(0, 6), 56);
  for (let i = 0; i < 70; i++) {
    const color = ['#fff', '#9fb0e8', '#e8d9a0'][i % 3];
    box(color, Math.floor(random() * W), Math.floor(random() * 210), i % 9 ? 1 : 2, 1);
  }
  if (main) drawVillageMoon(t);

  const tall = 1 + t.fx * 0.08;
  const far = [t.far, mix(t.far, '#000000', 0.25), t.cap, mix(t.cap, t.far, 0.45)];
  const near = [t.near, mix(t.near, '#000000', 0.25), t.cap2, mix(t.cap2, t.near, 0.45)];
  drawPeak(40, 350, 92, 150 * tall, far);
  drawPeak(290, 350, 100, 140 * tall, far);
  drawPeak(165, 350, 110, 118 * tall, far);
  drawPeak(98, 356, 80, 84 * tall, near);
  drawPeak(232, 356, 84, 80 * tall, near);

  const forest = mix(t.near, '#000000', 0.4);
  for (let x = -4; x < 330; x += 9 + random() * 5) {
    const h = 26 + random() * 16;
    facet(`${x} ${362 - h}L${x + h * 0.3} 366L${x - h * 0.3} 366`, forest, 0);
    facet(`${x} ${356 - h}L${x + h * 0.2} ${360 - h * 0.4}L${x - h * 0.2} ${360 - h * 0.4}`, forest, 0);
  }

  box(forest, 0, 362, W, 30);

  const wood = ['#5b3348', '#3a2032', '#7a4a5c'].map((c) => night(c));
  const stone = ['#473a63', '#2c2444', '#65558a'].map((c) => night(c));
  const house = (x, w, h, top, wall, windows) => {
    drawHouse(x, 386, w, h, top, wall, roof);
    for (const [wx, wy] of windows) drawWindow(x + wx, wy, 5, 8, t.win);
  };
  house(8, 30, 22, 24, wood, [
    [6, 370],
    [17, 370],
  ]);
  house(56, 24, 30, 26, stone, [
    [5, 362],
    [14, 362],
    [9, 374],
  ]);
  house(206, 32, 20, 22, stone, [
    [6, 371],
    [18, 371],
  ]);
  house(262, 26, 28, 28, wood, [
    [5, 363],
    [15, 363],
    [10, 374],
  ]);
  house(296, 28, 18, 20, stone, [[6, 372]]);
  if (main) {
    drawChurch(t.win, night, roof);
  } else {
    house(122, 34, 26, 26, wood, [
      [7, 367],
      [21, 367],
    ]);
  }

  const pine = [night('#1c5138'), night('#0f3324'), roof[0]];
  for (const [x, h] of [
    [46, 34],
    [100, 42],
    [190, 40],
    [250, 32],
  ]) {
    at(x - h / 2, 388 - h, h / 100, h / 100, () => drawPine(pine, 3.4));
  }

  facet(
    '-4 384L26 381L52 386L88 381L124 387L170 382L214 387L252 381L290 386L324 381L324 404L-4 404',
    snow[0],
  );
  facet('-4 392L40 388L90 394L150 390L210 395L270 389L324 393L324 404L-4 404', snow[1], 0);
  facet('60 398L130 394L200 399L324 396L324 404L60 404', snow[2], 0);
}

function drawVillageMoon(t) {
  drawMoon(258, 74, 34, [t.moon[2], t.moon[0], mix(t.moon[2], '#000000', 0.18)], t.sky[3]);
  facet('190 84L214 78L230 82L250 76L276 82L300 79L316 85L286 90L262 95L236 90L212 93', t.sky[2], 0);
  facet('214 100L240 97L262 102L290 98L314 103L280 107L244 106', t.sky[3], 0);
}

function drawWindow(x, y, w, h, [base, light]) {
  facet(`${x} ${y + h}L${x} ${y + 3}L${x + w / 2} ${y}L${x + w} ${y + 3}L${x + w} ${y + h}`, base, 1.2);
  box(light, x + 1, y + 3, 1.4, 3);
  shape(`M${x + w / 2} ${y + 1}L${x + w / 2} ${y + h}`, null, 0.8);
}

function drawHouse(x, y, w, h, top, [wall, shade, beam], [roof, roofShade]) {
  const eave = y - h;
  facet(`${x} ${y}L${x} ${eave}L${x + w} ${eave}L${x + w} ${y}`, wall);
  box(shade, x + w * 0.62, eave, w * 0.38 - 1, h);
  shape(`M${x} ${y - h * 0.5}L${x + w} ${y - h * 0.5}`, null, 1, beam);
  // Comignolo innevato
  const cx = x + w * 0.72;
  facet(
    `${cx} ${eave - top * 0.2}L${cx} ${eave - top * 0.95}L${cx + 5} ${eave - top * 0.95}L${cx + 5} ${eave}`,
    shade,
    1.4,
  );
  box(roof, cx - 1, eave - top * 0.95 - 2, 7, 3);
  // Tetto e ghiaccioli
  facet(`${x - 4} ${eave + 2}L${x + w / 2} ${eave - top}L${x + w + 4} ${eave + 2}`, roof);
  facet(
    `${x + w / 2} ${eave - top}L${x + w + 4} ${eave + 2}L${x + w * 0.62} ${eave + 1}L${x + w * 0.55} ${eave - top * 0.5}`,
    roofShade,
    0,
  );
  for (let k = x - 2; k < x + w + 2; k += 5) {
    facet(`${k} ${eave + 2}L${k + 3} ${eave + 2}L${k + 1.5} ${eave + 5 + (k % 3)}`, roof, 0);
  }
}

function drawChurch(windows, night, [roof, roofShade]) {
  facet('118 386L118 352L150 352L150 386', night('#4b3d5e'));
  box(night('#2f2542'), 138, 353, 12, 33);
  facet('113 354L134 330L155 354', roof);
  facet('134 330L155 354L139 353L136 342', roofShade, 0);
  drawWindow(123, 362, 6, 11, windows);
  drawWindow(134, 362, 6, 11, windows);
  // Campanile
  facet('152 386L152 330L170 330L170 386', night('#5a4a70'));
  box(night('#372c4e'), 163, 331, 6, 55);
  facet('149 331L161 290L173 331', night('#3b4a86'));
  facet('161 290L173 331L163 331', night('#232c5a'), 0);
  facet('161 290L164.5 303L161 300L157.5 304', roof, 0);
  shape('M161 290L161 281M158 284.5L164 284.5', null, 2.2, '#f2b620');
  drawWindow(157, 337, 8, 13, windows);
  drawWindow(158, 360, 6, 10, windows);
}

/** Pino innevato su griglia 100x100: [verde, ombra, neve] */
function drawPine([base, shade, snow], outline = 3) {
  shape('M50 100L50 86', null, 12);
  for (let i = 0; i < 4; i++) {
    const w = 42 - i * 9;
    const y = 90 - i * 21;
    facet(
      `50 ${y - 36}L${50 + w} ${y}L${50 + w * 0.45} ${y - 5}L50 ${y + 3}L${50 - w * 0.45} ${y - 5}L${50 - w} ${y}`,
      base,
      outline,
    );
    facet(`50 ${y - 36}L${50 + w} ${y}L${50 + w * 0.45} ${y - 5}L52 ${y}`, shade, 0);
    facet(`50 ${y - 36}L${50 + w * 0.42} ${y - 17}L50 ${y - 21}L${50 - w * 0.55} ${y - 13}`, snow, 0);
  }
}

const villageBackground = (t) => ({
  image: lazy(() => pixel(W, H, () => drawVillage(t, true), 5)),
  tile: lazy(() => pixel(W, H, () => drawVillage(t, false), 5)),
});

const waveBackgrounds = THEMES.map(villageBackground);
const bossBackgrounds = BOSSBG.map(villageBackground);
const homeBackground = waveBackgrounds[0];

// Fulmini e braci durante le boss fight
function storm(lv, T) {
  const per = [0, 4200, 2800, 1700][lv];
  const ph = T % per;
  const n = Math.floor(T / per);
  if (ph < 150) {
    g.fillStyle = `rgba(255,${lv > 2 ? 170 : 230},${lv > 2 ? 120 : 255},${0.16 * (1 - ph / 150)})`;
    g.fillRect(view.left, 0, view.width, H);
    let x = view.left + 30 + ((n * 97) % (view.width - 60));
    g.strokeStyle = lv > 2 ? '#ffd27a' : '#f0e4ff';
    g.lineWidth = lv > 2 ? 3 : 2;
    g.beginPath();
    g.moveTo(x, 0);
    for (let y = 30, i = 0; y <= 270; y += 30, i++) {
      x += ((n * 31 + i * 47) % 37) - 18;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  if (lv > 1) {
    for (let i = 0; i < (lv * 16 * view.width) / W; i++) {
      const y = H - ((T * (0.03 + (i % 5) * 0.009) + i * 53) % H);
      const x = view.left + ((i * 71 + Math.sin(T / 600 + i) * 14 + view.width) % view.width);
      g.fillStyle = i % 3 ? '#ff7a1e' : '#ffd23f';
      g.fillRect(x, y, 2, 2);
    }
  }
}
