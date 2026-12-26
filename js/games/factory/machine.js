// La Fabbrica dei Regali: la macchina che impacchetta, larga 104 punti e in quattro fotogrammi

const MACHINE_FRAMES = 4;
const LAMPS = [
  ['#3fe08a', '#17512b'],
  ['#ffb03a', '#5a3519'],
  ['#ff5a64', '#5c0f1b'],
];

function drawGiftMachine(frame) {
  drawMachinePipes();
  drawBoiler(frame);

  const [top, height] = [268, BELT_Y - 268];
  plate(0, top, 104, height, STEEL);
  for (let x = 4; x < 101; x += 11) {
    for (const y of [top + 3, top + height - 5]) rivet(x, y, STEEL);
  }
  drawMachineMouth(frame);
  drawGauge(86, 288, frame);
  LAMPS.forEach(([on, off], i) => {
    const lit = frame % LAMPS.length === i;
    const x = 75 + i * 9;
    dot(DARK, x, 307, 7, 7);
    dot(lit ? on : off, x + 1, 308, 5, 5);
    dot(lit ? '#fff' : DARK, x + 2, 309);
  });
  drawLever(74, 322, frame < 2);

  // I due ingranaggi girano in senso opposto; in quattro fotogrammi il grande avanza di un dente
  const turn = (frame / MACHINE_FRAMES) * ((Math.PI * 2) / 10);
  gear(8, 262, 17, 10, turn, COPPER);
  gear(32, 283, 10, 6, (-turn * 10) / 6 + 0.3, STEEL);
}

/** Tubo d'acciaio fino al soffitto e tubo di rame che scende di fianco */
function drawMachinePipes() {
  tube(42, 17, 18, 180, STEEL);
  for (const y of [62, 128]) band(39, y, 24, STEEL);
  tube(88, 150, 8, 118, COPPER);
  tube(62, 146, 30, 8, COPPER, false);
  band(85, 190, 14, COPPER);
}

function drawBoiler(frame) {
  tube(18, 197, 66, 70, IRON);
  for (const y of [197, 262]) {
    band(15, y, 72, COPPER);
    for (let x = 20; x < 84; x += 8) dot(COPPER[4], x, y + 2);
  }
  // Coperchio a gradini
  for (let i = 0; i < 5; i++) {
    dot(DARK, 20 + i * 3, 195 - i, 62 - i * 6, 1);
    dot(IRON[i < 2 ? 2 : 1], 21 + i * 3, 196 - i, 60 - i * 6, 1);
  }
  drawPorthole(51, 231, 15, frame);
}

/** Oblò di rame con il fuoco acceso */
function drawPorthole(cx, cy, r, frame) {
  const rim = (x, y) => {
    const light = -x - y;
    if (light > 4) return COPPER[0];
    return light > -6 ? COPPER[1] : COPPER[3];
  };
  const fire = (x, y) => {
    const flicker = Math.sin(x * 0.9 + frame * 1.7) * 2 + Math.sin(x * 0.45 - frame * 2.3) * 2.4;
    const heat = y / r + 0.1 - flicker / r;
    if (heat > 0.55) return '#ffe98a';
    if (heat > 0.2) return '#ffb03a';
    if (heat > -0.15) return '#e2661e';
    return heat > -0.45 ? '#8f2a14' : '#3a0d12';
  };
  disc(cx, cy, r + 4, DARK);
  disc(cx, cy, r + 3, rim);
  disc(cx, cy, r + 1, DARK);
  disc(cx, cy, r, fire);
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4 + 0.39;
    dot(COPPER[4], cx + Math.cos(angle) * (r + 2.4), cy + Math.sin(angle) * (r + 2.4));
  }
  dot('#fff', cx - r * 0.5, cy - r * 0.55, 3, 1);
  dot('#fff', cx - r * 0.65, cy - r * 0.35, 1, 2);
}

/** Uscita dei pacchi: strisce di gomma e bordo giallo e nero */
function drawMachineMouth(frame) {
  dot(DARK, 14, 306, 52, BELT_Y - 306);
  dot('#120a12', 15, 307, 50, BELT_Y - 307);
  for (let i = 0; i < 6; i++) {
    dot(i % 2 ? '#3a2a35' : '#2b1f29', 16 + i * 8, 316, 7, 22 + ((i + frame) % 3));
    dot('#4d3a47', 16 + i * 8, 316, 1, 20);
  }
  for (let i = 0; i < 52; i++) {
    for (let j = 0; j < 7; j++) dot((i + j) % 12 < 6 ? LETTERS.Y : DARK, 14 + i, 299 + j);
  }
  outline(14, 299, 52, 7);
}

function drawGauge(cx, cy, frame) {
  disc(cx, cy, 11, DARK);
  disc(cx, cy, 10, COPPER[1]);
  disc(cx, cy, 8, '#e9ecf5');
  for (let i = 0; i < 7; i++) {
    const angle = Math.PI * (0.8 + i * 0.235);
    dot(DARK, cx + Math.cos(angle) * 6.6, cy + Math.sin(angle) * 6.6);
  }
  const needle = Math.PI * (1.35 + [0, 0.07, 0.12, 0.05][frame]);
  for (let i = 0; i < 6; i++) dot(LETTERS.R, cx + Math.cos(needle) * i, cy + Math.sin(needle) * i);
}

function drawLever(x, y, up) {
  plate(x, y, 24, 30, IRON);
  dot(DARK, x + 10, y + 4, 4, 22);
  tube(x + 8, y + (up ? 6 : 12), 8, 5, COPPER);
}
