// Caccia ai Regali: ostacoli e scenografia ai lati della strada, su griglia 100x100 (base a y = 98)

/** Basso: si salta */
const drawLog = () => {
  facet('6 74L88 70L96 78L96 92L88 98L8 98L0 90L0 80', '#8a5a30', 4);
  facet('0 88L96 86L96 92L88 98L8 98L0 92', '#5a3519', 0);
  oval(90, 84, 9, 13, '#d9a868', 4);
  oval(90, 84, 4, 6, '#a5743c', 0);
  facet('6 74L40 68L88 70L84 77L62 77L58 84L52 77L10 78', '#eef3ff', 3);
};

const drawIceShards = () => {
  facet('2 98L8 78L20 64L30 82L44 58L56 80L70 62L80 80L92 70L98 98', '#8fdcea', 4);
  facet('44 58L56 80L70 62L80 80L92 70L98 98L54 98L60 86', '#3f9ab5', 0);
  facet('20 64L30 82L22 90L12 84', '#e6fbff', 0);
};

const drawSpikes = () => {
  facet('0 84L100 84L100 98L0 98', '#5a3519', 4);
  for (const x of [6, 28, 50, 72]) {
    facet(`${x} 85L${x + 11} 56L${x + 22} 85`, '#b9c0d0', 4);
    facet(`${x + 11} 56L${x + 22} 85L${x + 12} 85`, '#6b7288', 0);
  }
};

const drawCandyHurdle = () => {
  for (const x of [8, 82]) facet(`${x} 98L${x} 52L${x + 10} 52L${x + 10} 98`, '#8a5a30', 3.4);
  facet('0 56L100 56L100 78L0 78', '#f4f6fb', 4);
  for (const x of [4, 28, 52, 76]) facet(`${x} 77L${x + 12} 57L${x + 24} 57L${x + 12} 77`, '#c2222f', 0);
  facet('-2 56L20 50L52 53L80 49L102 56L102 60L-2 60', '#eef3ff', 3);
};

const drawCrystals = () => {
  facet('0 98L6 74L16 64L26 80L38 52L52 78L64 58L76 80L90 68L100 98', '#b06af0', 4);
  facet('38 52L52 78L64 58L76 80L90 68L100 98L50 98L46 78', '#6a2fae', 0);
  facet('16 64L26 80L20 92L8 88', '#f0d6ff', 0);
  facet('38 52L44 72L38 84L32 72', '#f0d6ff', 0);
};

/** Freccia che dice di saltare, sospesa sopra gli ostacoli bassi: gemella di quella delle travi */
const drawJumpArrow = () => {
  facet('50 6L92 50L66 50L66 94L34 94L34 50L8 50', '#ffd23f', 7);
  facet('50 10L88 48L64 48L64 91L54 91L54 40', '#d9940f', 0);
};

/** Alto: ci si abbassa. La trave parte sopra la testa di chi è accucciato. */
const highBar = (beam, beamShade, post, decorate) => () => {
  for (const x of [0, 90]) {
    facet(`${x} 98L${x} 0L${x + 10} 0L${x + 10} 98`, post[0], 3.4);
    box(post[1], x + 6, 1, 3, 96);
  }
  facet('-6 2L106 2L106 32L-6 32', beam, 3.6);
  facet('-4 22L104 22L104 30L-4 30', beamShade, 0);
  decorate();
  // Freccia: sotto si passa abbassandosi
  facet('32 6L68 6L68 16L78 16L50 42L22 16L32 16', '#ffd23f', 4);
  facet('60 7L67 7L67 17L75 17L50 40L50 32', '#d9940f', 0);
};

const drawSnowyBeam = highBar('#8a5a30', '#5a3519', ['#6e4422', '#4a2a12'], () => {
  facet('-6 3L30 -5L70 -3L106 3L104 9L80 9L76 18L71 9L34 9L29 21L24 9L-4 9', '#eef3ff', 3);
});

const drawIcyBeam = highBar('#5fb7cc', '#2f7f98', ['#3f9ab5', '#286f88'], () => {
  for (const [x, h] of [
    [6, 20],
    [24, 12],
    [44, 24],
    [64, 14],
    [82, 22],
  ]) {
    facet(`${x} 31L${x + 12} 31L${x + 6} ${31 + h}`, '#c9f3fb', 3);
  }
  box('#e6fbff', -3, 5, 106, 5);
});

const drawChainedBeam = highBar('#4b5270', '#2c3148', ['#4b5270', '#2c3148'], () => {
  for (const x of [10, 32, 54, 76]) {
    facet(`${x} 31L${x + 14} 31L${x + 7} 50`, '#b9c0d0', 3);
    facet(`${x + 3} 12L${x + 7} 6L${x + 11} 12L${x + 7} 18`, '#e2461a', 0);
  }
});

const drawCrystalBeam = highBar('#5a3f8f', '#3a2766', ['#5a3f8f', '#3a2766'], () => {
  for (const [x, h] of [
    [4, 24],
    [22, 14],
    [66, 16],
    [82, 26],
  ]) {
    facet(`${x} 31L${x + 13} 31L${x + 6} ${31 + h}`, '#d49cff', 3);
  }
  box('#a884e0', -3, 5, 106, 4);
});

/** Intero: si cambia corsia */
const krampusProp = (kind) => [1, 0].map((raised) => () => drawMinion(kind, raised));

const drawIceBlock = () => {
  facet('4 98L8 56L22 24L36 48L50 4L66 42L80 26L92 62L96 98', '#8fdcea', 3.6);
  facet('50 4L66 42L80 26L92 62L96 98L58 98L62 58', '#3f9ab5', 0);
  facet('22 24L36 48L28 76L16 68', '#e6fbff', 0);
};

const drawCrystalBlock = () => {
  facet('6 98L2 60L20 30L34 52L46 2L64 44L82 20L98 64L94 98', '#9a55dc', 3.6);
  facet('46 2L64 44L82 20L98 64L94 98L54 98L60 58', '#5a2796', 0);
  facet('20 30L34 52L26 80L12 66', '#ecd0ff', 0);
};

/** Pupazzo di neve indemoniato */
const drawEvilSnowman = () => {
  bar('M22 58L0 40M4 44L-2 50M78 58L100 40M96 44L102 50', 3, '#5a3519');
  facet('28 98L16 84L18 66L34 54L66 54L82 66L84 84L72 98', '#eef3ff', 3.6);
  facet('66 54L82 66L84 84L72 98L58 98L68 78', '#a9b6dc', 0);
  facet('32 56L24 42L28 26L40 18L60 18L72 26L76 42L68 56', '#eef3ff', 3.6);
  facet('60 18L72 26L76 42L68 56L58 56L64 38', '#a9b6dc', 0);
  facet('30 30L47 37L44 42L34 39M70 30L53 37L56 42L66 39', '#ff3a1e', 2);
  facet('34 46L42 48L50 46L58 48L66 46L60 54L40 54', '#2a0610', 2);
  facet('47 40L54 40L50 49', '#f08a1e', 2);
  facet('30 20L70 20L70 14L62 14L60 -4L40 -4L38 14L30 14', '#2c2036', 3);
  box('#c2222f', 39, 9, 22, 5);
};

// ----- Ai lati della strada -----

const houseProp =
  ([wall, shade]) =>
  () =>
    at(4, 0, 0.92, 0.78, () => {
      facet('8 126L8 60L92 60L92 126', wall, 2.4);
      box(shade, 66, 61, 25, 64);
      facet('0 64L50 4L100 64', '#e6edff', 2.4);
      facet('50 4L100 64L64 62L56 30', '#8fa4d6', 0);
      for (const x of [18, 42, 70]) {
        facet(`${x} 98L${x} 80L${x + 7} 73L${x + 14} 80L${x + 14} 98`, x === 42 ? '#e2902a' : '#ffb52e', 2);
      }
    });

const drawLamp = () => {
  bar('M50 98L50 26', 4, '#4b5270');
  facet('42 26L58 26L56 8L44 8', '#ffd23f', 3);
  facet('40 8L50 -3L60 8', '#e6edff', 3);
};

const pineProp = (colors) => () => drawPine(colors);

const rockProp =
  ([base, shade, light]) =>
  () => {
    facet('4 98L14 52L28 34L36 6L50 30L62 14L74 46L90 62L98 98', base, 3);
    facet('62 14L74 46L90 62L98 98L58 98L66 58', shade, 0);
    facet('36 6L50 30L42 44L30 40', light, 0);
  };

const drawTorch = () => {
  bar('M50 98L50 46', 6, '#5a3519');
  facet('38 46L62 46L57 36L43 36', '#4b5270', 3);
  facet('40 36L36 22L45 26L50 2L56 22L64 17L60 36', '#e2461a', 3);
  facet('45 36L45 26L50 14L56 26L55 36', '#ffd23f', 0);
};

/** Arco a fine stage, largo quanto la strada */
const archProp = (banner) => () => {
  for (const x of [0, 92]) {
    facet(`${x} 98L${x} 22L${x + 8} 22L${x + 8} 98`, '#f4f6fb', 1.6);
    for (let y = 26; y < 90; y += 14) {
      facet(`${x + 0.8} ${y + 8}L${x + 7.2} ${y}L${x + 7.2} ${y + 7}L${x + 0.8} ${y + 15}`, '#c2222f', 0);
    }
  }
  facet('-4 8L104 8L104 28L-4 28', banner, 2);
  for (let i = 0; i < 26; i++) box('#fff', -3 + i * 4.1, 10 + (i % 2) * 8, 4.1, 8);
  facet('-4 8L20 4L60 6L104 8L102 11L70 11L68 15L65 11L-2 11', '#eef3ff', 1.4);
};

// ----- Riduzioni: come nei giochi arcade, poche grandezze già pronte da scalare -----

const PROP_SIZES = [24, 48, 96, 200];
const propCache = new Map();

/** Il disegno occupa anche un margine attorno alla griglia: 15 ai lati, 12 sopra, 7 sotto */
function propImage(draw, size) {
  const level = PROP_SIZES.find((s) => s >= size * 0.85) || PROP_SIZES[PROP_SIZES.length - 1];
  if (!propCache.has(draw)) propCache.set(draw, {});
  const images = propCache.get(draw);
  images[level] ??= pixel(level * 1.3, level * 1.17, () => {
    at(level * 0.15, level * 0.12, level / 100, level / 100, draw);
  });
  return images[level];
}

/** x = centro, y = terreno, size = larghezza della griglia sullo schermo */
function drawProp(draw, x, y, size) {
  const w = Math.round(size * 1.3);
  const h = Math.round(size * 1.17);
  g.drawImage(propImage(draw, size), Math.round(x - w / 2), Math.round(y - size * 1.1), w, h);
}
