// I cinque boss, su griglia 100x100

const BASKET_FUR = ['#3a2a12', '#6e5222', '#a08038'];
const WICKER = ['#8a5a30', '#c8945a', '#5a3519', '#7a4c28'];

/** Cesta di vimini con due piccoli Krampus che si affacciano */
function drawBasket() {
  at(20, -27, 0.36, 0.36, () => drawMinion(1));
  at(44, -27, 0.36, 0.36, () => drawMinion(3));
  facet('8 0L92 0L84 80L16 80', WICKER[0], EDGE);
  for (let row = 0; row < 11; row++) {
    for (let col = 0; col < 10; col++) {
      const x = 12 + row * 0.8 + col * 8;
      if (x < 86 - row * 0.8) box(WICKER[(row + col) % 2 ? 1 : 2], x, 5 + row * 7, 7, 3.4);
    }
  }
  facet('3 -4L97 -4L97 5L3 5', WICKER[1], EDGE);
  facet('66 -3L96 -3L96 4L66 4', WICKER[3], 0);
}

function drawCape() {
  facet('26 44L6 62L0 97L12 90L20 100L32 90L68 90L80 100L88 90L100 97L94 62L74 44', '#5a1030', EDGE);
  facet('74 44L94 62L100 97L88 90L80 100L70 90', '#350818', 0);
}

function drawErmine() {
  facet('20 46L80 46L86 60L76 60L72 70L62 64L50 74L38 64L28 70L24 60L14 60', '#ece6e0', EDGE);
  facet('74 46L80 46L86 60L76 60L72 70L62 64L56 69', '#b9adb4', 0);
  for (const [x, y] of [
    [23, 55],
    [32, 62],
    [68, 62],
    [77, 55],
  ]) {
    facet(`${x} ${y - 4}L${x + 2.2} ${y + 3}L${x - 2.2} ${y + 3}`, HOOF, 0);
  }
}

const CAT_FUR = ['#15101f', '#26203a', '#4c4070'];
const CAT_EYE = '#c8ff3a';

/** Gatto di Yule: il gatto mostruoso delle leggende islandesi */
function drawYuleCat({ arm, open }) {
  const outline = 1.8;
  const jaw = open ? 72 : 65;
  const [dark, mid, light] = CAT_FUR;
  bar('M76 84Q104 78 96 48Q92 34 102 26', 9, mid);
  facet('24 58L36 46L64 46L78 60L84 80L78 96L22 96L16 80', mid, outline);
  facet('64 46L78 60L84 80L78 96L58 96L66 74', dark, 0);
  for (let i = 0; i < 4; i++) {
    facet(`${26 + i * 3} ${62 + i * 8}L${44 - i} ${66 + i * 7}L${28 + i * 2} ${66 + i * 8}`, light, 0);
  }
  const paw = 98 - arm * 0.6;
  both(() => {
    facet(`26 78L40 76L44 ${paw}L20 ${paw}L18 88`, mid, outline);
    for (const x of [22, 29, 36]) {
      facet(`${x} ${paw - 3}L${x + 5} ${paw - 3}L${x + 2} ${paw + 6}`, '#f0e6cc', 1);
    }
  });
  // Collare con il sonaglio
  facet('30 60L70 60L68 67L32 67', '#a51c2a', outline);
  oval(50, 70, 6, 6, '#f2b620', outline);
  box(INK, 49, 70, 2, 5);
  drawCatHead(jaw, open, outline);
}

function drawCatHead(jaw, open, outline) {
  const [dark, mid, light] = CAT_FUR;
  both(() => {
    facet('22 30L14 -8L26 -2L30 -6L44 12', mid, outline);
    facet('24 22L20 2L36 12', '#7a2740', 0);
  });
  const chin = jaw - 4;
  facet(`50 8L70 12L84 28L86 42L76 54L64 ${chin}L36 ${chin}L24 54L14 42L16 28L30 12`, mid, outline);
  facet(`70 12L84 28L86 42L76 54L64 ${chin}L56 ${chin}L70 38`, dark, 0);
  facet('30 12L48 9L36 20L22 28', light, 0);
  both(() => {
    facet('22 26L46 36L42 44L28 42', CAT_EYE, 2);
    facet('35 31L39 33L38 43L34 42', '#14200a', 0);
    facet('18 20L48 34L47 38L22 27', dark, outline * 0.6);
    shape('M22 48L-2 44M22 51L0 53', null, 1.4, '#cfd5e6');
  });
  facet('46 43L54 43L50 48', '#e0637a', 1.2);
  facet(`28 50L40 51L50 49L60 51L72 50L64 ${jaw - 1}L36 ${jaw - 1}`, MAW, outline);
  if (open) facet(`42 ${jaw - 2}L46 58L50 62L54 58L58 ${jaw - 2}`, CAT_EYE, 0);
  for (const x of [32, 62]) facet(`${x} 51L${x + 3} 63L${x + 6} 51`, BONE, 0);
  for (const x of [40, 45, 51, 56]) facet(`${x} 51L${x + 2} 55L${x + 4} 51`, BONE, 0);
  for (const x of [39, 57]) facet(`${x} ${jaw - 2}L${x + 2} ${jaw - 8}L${x + 4} ${jaw - 2}`, BONE, 0);
}

// Nell'ordine in cui arrivano: Krampino, Gerla, Catenaro, Gatto di Yule, Re
const BOSS_LOOKS = [
  (pose) => drawKrampus(FUR[2], pose, { horns: 0.66, front: drawCap }),
  (pose) => drawKrampus(BASKET_FUR, pose, { horns: 0.86, behind: drawBasket, body: drawStraps }),
  (pose) => drawKrampus(FUR[1], pose, { shackles: true, chest: drawCrossedChains, front: drawBigBell }),
  drawYuleCat,
  (pose) =>
    drawKrampus(FUR[0], pose, {
      horns: 1.08,
      behind: drawCape,
      body: drawBellBelt,
      neck: drawErmine,
      front: drawCrown,
    }),
];
const KING = BOSS_LOOKS.length - 1;

const bossCache = new Map();

/** cx, cy = centro; w = larghezza della griglia. Attorno c'è spazio per corna, cesta, baffi e coda. */
function drawBoss(tier, cx, cy, w, open = false, hurt = 0) {
  const n = Math.round(w);
  const frame = Math.floor(Date.now() / (230 + tier * 35)) % 4;
  const breath = [0, 1, 0, -1][frame];
  const top = Math.round(n * 0.31) + 2;
  const side = Math.round(n * 0.1) + 2;
  const key = [tier, n, frame, open].join();
  if (!bossCache.has(key)) {
    const draw = () => {
      g.translate(side, top);
      g.scale(n / 100, n / 100);
      BOSS_LOOKS[tier]({ arm: breath * 4 + (open ? 7 : 0), open });
    };
    bossCache.set(key, pixel(n + side * 2, top + Math.round(n * 1.06) + 2, draw));
  }
  drawSprite(bossCache.get(key), cx - n / 2 - side, cy - n / 2 - top + breath + (hurt > 0 ? 2 : 0));
}
