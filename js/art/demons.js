// Krampus: pezzi del corpo su griglia 100x100, accessori e Krampus piccoli. I boss sono in bosses.js

const FUR = [
  ['#4d0d18', '#8c1c2b', '#c23a45'],
  ['#2e1548', '#5d2f88', '#8a55bd'],
  ['#2f1a10', '#5c3620', '#8a5735'],
  ['#132d22', '#27573f', '#43835f'],
  ['#1d2440', '#35437a', '#5668ad'],
];

const HORN = '#d9c69a';
const HORN_SHADE = '#9c8558';
const BONE = '#fff6e0';
const MAW = '#2a0610';
const HOOF = '#241018';
const EDGE = 1.8; // spessore del contorno

/**
 * Krampus in stile arcade 16 bit: corna ad anelli, muso da bestia, pelliccia e artigli.
 * pose: arm alza le braccia, open spalanca la bocca con il fuoco. gear: grandezza delle corna, bracciali e
 * accessori, disegnati dietro a tutto (behind), sul petto (body), attorno al collo (neck) e davanti (front).
 */
function drawKrampus(fur, { arm = 0, open = false } = {}, gear = {}) {
  gear.behind?.();
  drawEars(fur);
  drawHorns(gear.horns ?? 1);
  drawLegs(fur);
  drawArms(fur, arm, gear.shackles);
  drawTorso(fur);
  gear.body?.();
  if (gear.neck) gear.neck();
  else drawMane(fur);
  gear.chest?.();
  drawHead(fur, open);
  gear.front?.();
}

function drawHorns(scale) {
  both(() => {
    g.save();
    g.translate(38, 20);
    g.scale(scale, scale);
    g.translate(-38, -20);
    facet('45 15L36 13L27 3L21 -10L22 -25L12 -14L8 0L12 14L22 25L38 27', HORN, EDGE);
    facet('38 27L22 25L12 14L8 0L12 -8L14 2L19 13L28 21L40 23', HORN_SHADE, 0);
    for (const ring of ['M12 -9L20 -13', 'M9 1L22 -4', 'M12 12L26 4', 'M20 22L32 11', 'M31 26L38 15']) {
      shape(ring, null, 1.5, '#7d6840');
    }
    g.restore();
  });
}

function drawEars([dark, mid]) {
  both(() => {
    facet('28 28L12 27L-3 34L4 38L2 43L14 42L26 40', mid, EDGE);
    facet('24 33L10 33L4 36L14 39L24 38', dark, 0);
  });
}

function drawLegs([dark, mid]) {
  both(() => {
    facet('40 70L25 75L20 85L29 91L25 97L41 97L41 91L49 83', dark, EDGE);
    facet('38 74L27 78L24 84L31 88L33 82', mid, 0);
    facet('24 93L42 93L43 100L33 100L32 97L31 100L20 100', HOOF, EDGE);
  });
}

function drawArms([, mid, light], lift, shackles) {
  const up = (y) => y - lift;
  both(() => {
    facet(`36 50L18 51L6 ${up(66)}L4 ${up(80)}L20 ${up(82)}L23 ${up(72)}L36 70`, mid, EDGE);
    facet(`20 ${54 - lift * 0.3}L10 ${up(68)}L9 ${up(76)}L14 ${up(70)}L24 58`, light, 0);
    facet(`5 ${up(72)}L-1 ${up(77)}L4 ${up(79)}L1 ${up(84)}L20 ${up(85)}L21 ${up(76)}`, mid, EDGE);
    if (shackles) {
      facet(`3 ${up(68)}L23 ${up(70)}L22 ${up(77)}L3 ${up(75)}`, '#8a90ad', EDGE);
      facet(`14 ${up(70)}L22 ${up(71)}L21 ${up(76)}L14 ${up(75)}`, '#4b5270', 0);
    }
    for (const x of [1, 7, 13, 18]) {
      facet(`${x - 1.5} ${up(83)}L${x - 2} ${up(96)}L${x + 4} ${up(84)}`, '#f6ecd2', 1.1);
    }
  });
}

function drawTorso([dark, mid, light]) {
  facet(
    '30 48L70 48L84 58L77 62L82 72L74 74L76 83L65 82L59 90L50 84L41 90L35 82L24 83L26 74L18 72L23 62L16 58',
    mid,
    EDGE,
  );
  facet('70 48L84 58L77 62L82 72L74 74L76 83L65 82L59 90L54 87L64 68', dark, 0);
  for (const [x, y] of [
    [29, 66],
    [33, 75],
    [42, 80],
    [62, 78],
    [68, 68],
  ]) {
    shape(`M${x} ${y}l3 5l3-5`, null, 1.4, dark);
  }
  facet('24 58L32 54L30 62L26 66', light, 0);
}

function drawMane([dark, mid]) {
  const tuft = mix(mid, dark, 0.45);
  facet('24 42L76 42L84 55L74 54L73 64L64 58L60 68L50 60L40 68L36 58L27 64L26 54L16 55', tuft, EDGE);
  facet('70 42L76 42L84 55L74 54L73 64L64 58L60 68L56 65', dark, 0);
}

function drawHead([dark, mid, light], open) {
  const jaw = open ? 77 : 67;
  // Barba e mascella, dietro al muso
  facet(
    `40 ${jaw - 3}L60 ${jaw - 3}L57 ${jaw + 8}L53 ${jaw + 8}L50 ${jaw + 17}L46 ${jaw + 8}L43 ${jaw + 9}`,
    '#1f1418',
    EDGE,
  );
  facet(`33 48L38 ${jaw - 3}L44 ${jaw + 2}L56 ${jaw + 2}L62 ${jaw - 3}L67 48`, mid, EDGE);
  facet(`67 48L62 ${jaw - 3}L56 ${jaw + 2}L52 ${jaw + 2}L59 ${jaw - 4}L60 48`, dark, 0);
  drawMouth(jaw, open);
  // Cranio che si stringe nel muso chiaro
  facet('50 9L64 11L76 22L76 34L68 43L66 53L59 58L41 58L34 53L32 43L24 34L24 22L36 11', mid, EDGE);
  facet('64 11L76 22L76 34L68 43L66 53L59 58L55 58L62 40L66 24', dark, 0);
  facet('36 13L50 10L42 18L30 25', light, 0);
  facet('50 26L54 34L53 42L47 42L46 34', light, 0);
  facet('42 41L58 41L65 51L59 57L41 57L35 51', light, 1.4);
  facet('58 41L65 51L59 57L54 57L58 49', mid, 0);
  facet('40 47L46 49L45 53L41 52', '#1a0810', 0);
  facet('60 47L54 49L55 53L59 52', '#1a0810', 0);
  shape('M50 50L50 57', null, 1.4, dark);
  // Zanne superiori
  for (const x of [38, 58]) facet(`${x} 57L${x + 2} 66L${x + 4} 57`, BONE, 1);
  for (const x of [44, 48, 52]) facet(`${x} 57L${x + 1.8} 61L${x + 3.6} 57`, BONE, 0);
  both(() => {
    facet('28 27L46 36L43 42L32 38', '#ffd83a', 1.5);
    facet('38 32.5L41 34L40 41L37 39.6', '#7a1206', 0);
    facet('21 18L48 33L47 38L25 28', dark, EDGE);
    facet('24 20L38 28L36 28L25 24', mid, 0);
  });
}

function drawMouth(jaw, open) {
  facet(`36 52L64 52L59 ${jaw - 3}L55 ${jaw - 1}L45 ${jaw - 1}L41 ${jaw - 3}`, MAW, EDGE);
  if (open) {
    // Il fuoco sale in gola
    facet(`42 ${jaw - 2}L43 66L47 70L50 61L53 70L57 66L58 ${jaw - 2}`, '#ff7a1e', 0);
    facet(`46 ${jaw - 2}L47 71L50 66L53 71L54 ${jaw - 2}`, '#ffe066', 0);
  }
  for (const x of [42, 58]) {
    facet(`${x - 2.4} ${jaw - 1}L${x} ${jaw - (open ? 10 : 6)}L${x + 2.4} ${jaw - 1}`, BONE, 0);
  }
}

// ----- Accessori -----

function drawCap() {
  facet('30 17L38 -3L56 -9L74 -2L88 14L95 12L90 24L76 16L70 18', '#2f8f4e', EDGE);
  facet('56 -9L74 -2L88 14L95 12L90 24L76 16L70 18L62 14', '#1d6336', 0);
  facet('28 13L50 8L72 13L73 21L50 15L27 21', '#e8e8f0', EDGE);
  facet('60 11L72 13L73 21L60 17', '#b0b6cc', 0);
  oval(92, 24, 5.5, 5.5, '#e8e8f0', EDGE);
}

function drawCrown() {
  facet('31 16L25 -8L38 2L43 -15L50 -1L57 -15L62 2L75 -8L69 16L50 11', '#f2b620', EDGE);
  facet('62 2L75 -8L69 16L58 13', '#b87c08', 0);
  facet('31 16L50 11L69 16L68 10L50 5L32 10', '#b87c08', 0);
  facet('50 -1L54 4L50 9L46 4', '#e02242', 1.2);
  for (const x of [38, 62]) oval(x, 7, 1.8, 1.8, '#5fd6d0', 1);
}

/** Due catene che si incrociano sul petto */
function drawCrossedChains() {
  for (const falling of [true, false]) {
    for (let i = 0; i <= 8; i++) {
      const k = i / 8;
      const tilt = falling ? 0.45 : -0.45;
      oval(falling ? 20 + k * 58 : 80 - k * 58, 56 + k * 28, 4, 2.8, null, 4.6, i % 2 ? 1.2 : tilt);
      g.lineWidth = 2;
      g.strokeStyle = '#c3cbe0';
      g.stroke();
    }
  }
}

/** Il campanaccio dei Krampus alpini */
function drawBigBell() {
  at(50, 84, 1.3, 1.3, () => {
    facet('-5 -3L5 -3L8 9L-8 9', '#d9a020', 1.5);
    facet('2 -2L5 -3L8 9L3 9', '#94690c', 0);
    box('#3a1c08', -1.2, 8, 2.6, 3);
  });
}

function drawBellBelt() {
  facet('24 76L76 76L74 83L26 83', '#4a2a12', EDGE);
  for (const [x, size] of [
    [34, 0.8],
    [50, 1.15],
    [66, 0.8],
  ]) {
    at(x, 80, size, size, () => {
      facet('-3 -3L3 -3L6 8L-6 8', '#f2b620', 1.5);
      facet('1 -2L3 -3L6 8L2 8', '#b87c08', 0);
      box('#3a1c08', -1, 7, 2.4, 3);
    });
  }
}

const drawStraps = () => bar('M30 50L40 82M70 50L60 82', 3.6, '#5a3519');

// ----- Krampus piccoli: ogni colore di pelo ha l'accessorio di un boss -----

const MINION_GEAR = [
  { front: drawCrown },
  { chest: drawCrossedChains, front: drawBigBell },
  { front: drawCap },
  { body: drawStraps },
  { body: drawBellBelt },
];

/** Krampus piccolo visto da vicino; raised da 0 a 1 alza le braccia */
function drawMinion(kind, raised = 1) {
  drawKrampus(FUR[kind], { arm: raised * 12 }, { horns: 0.9, ...MINION_GEAR[kind] });
}

/**
 * Lo stesso Krampus alla grandezza della schiera, un pixel per lettera. È la metà sinistra: la destra è
 * specchiata e in ombra. L M D = pelo dalla luce all'ombra, H h = corna, E e = occhi, R = gola, W = zanne,
 * B = barba, C = artigli, N = zoccoli.
 */
const MINION_HEAD = [
  '....K..........',
  '...KHK.........',
  '..KHhK.........',
  '..KHHK.........',
  '..KhHHK........',
  '..KHhHHKKKKKKKK',
  '...KHHhHKMLLLMM',
  '....KKHHKLLMMMM',
  '......KKMMMMMMM',
  'KKKKKK.KDKMMMMM',
  'KMMMMDKKKDDKKMM',
  '.KDDDDKMEKDDDKL',
  '..KKKKKMEEEKKML',
  '......KMMEEeKLL',
  '......KMMMKKMLL',
  '.......KMLLLLLL',
  '.......KLLKKLLL',
];
const MINION_FRAMES = [
  [
    ...MINION_HEAD,
    '...KKKKKMLLLLLL',
    '..KMLLMDKWRWRRW',
    '.KMLMMMDKRRRRRR',
    '.KMLMMKMKWRRWRR',
    '.KMMMKDMDKKKKKK',
    'KMMMKKMMLDMMBBB',
    'KMMMKKMMMLMDDBB',
    'CKCKCKDMMMLMMDK',
    'CKCKCKKDMMMMKKK',
    '......KDDMMK...',
    '.....KNNNNNK...',
  ],
  // Braccia più alte e una falcata avanti
  [
    ...MINION_HEAD.slice(0, 16),
    '..KKK..KLLKKLLL',
    '.KMLLKKKMLLLLLL',
    'KMLMMMDDKWRWRRW',
    'KMMMMKDDKRRRRRR',
    'KMMMK.KMKWRRWRR',
    'CKCKCKDMDKKKKKK',
    'CKCKCKMMLDMMBBB',
    '.....KMMMLMDDBB',
    '.....KDMMMLMMDK',
    '......KDMMMMKKK',
    '.....KDDMMK....',
    '....KNNNNNK....',
  ],
];

// Accessori, interi, nello stesso ordine di MINION_GEAR: riga da cui partono e disegno
const MINION_ACCESSORIES = [
  // Corona
  {
    y: 2,
    rows: [
      '.........KK...KK...KK.........',
      '........KYYK.KYYK.KYyK........',
      '........KYYYKYYYYKYYyK........',
      '........KYYYYYQQYYYyyK........',
      '........KyyyyyyyyyyyyK........',
    ],
  },
  // Catena con il campanaccio
  {
    y: 21,
    rows: [
      '.....cKc....KKKKKK....cKc.....',
      '......KcKc..........cKcK......',
      '.........cKcK.KK.KcKc.........',
      '............KKYYKK............',
      '.............KYyK.............',
      '............KYYYyK............',
    ],
  },
  // Cappello
  {
    y: 1,
    rows: [
      '...........KKKKKKK............',
      '.........KKTTTTTttKK..........',
      '........KTTTTTTTttttKK........',
      '........KTTTTTTTTttttVK.......',
      '.......KVVVVVVVVVVVVvKVVK.....',
      '.......KVVVVVVVVVVVVvKVvK.....',
    ],
  },
  // Bretelle della gerla
  {
    y: 18,
    rows: [
      '.......b..............b.......',
      '.......b..............b.......',
      '........b............b........',
      '........b............b........',
      '........bB..........Bb........',
      '.........b..........b.........',
      '.........bB........Bb.........',
    ],
  },
  // Cintura di campanacci
  {
    y: 23,
    rows: [
      '......KSSSSSSSSSSSSSSSSK......',
      '.......KYK..KYYK..KYK.........',
      '......KYYyK.KYYK.KYYyK........',
      '............KYyyK.............',
    ],
  },
];
const ACCESSORY_COLORS = {
  K: DARK,
  Y: '#f2b620',
  y: '#b87c08',
  Q: '#e02242',
  c: '#c3cbe0',
  T: '#2f8f4e',
  t: '#1d6336',
  V: '#eef0f8',
  v: '#b0b6cc',
  b: '#8a5a30',
  B: '#5a3519',
  S: '#4a2a12',
};

function drawMinionPixels(kind, frame) {
  const [dark, mid, light] = FUR[kind];
  const lit = { K: DARK, L: light, M: mid, D: dark, H: '#e8d8b0', h: '#a08a5c', E: '#ffd83a', e: '#d01808' };
  Object.assign(lit, { R: '#3a0610', W: BONE, B: '#1f1418', C: '#fff0cc', N: '#2c1a22' });
  const shaded = { ...lit, L: mid, M: dark, D: mix(dark, '#000000', 0.35), H: '#c9b98c' };
  MINION_FRAMES[frame].forEach((row, y) => {
    for (let x = 0; x < 30; x++) {
      // A destra l'ombra comincia oltre il muso
      const colors = x > 19 || (x > 17 && y > 17) ? shaded : lit;
      const color = colors[row[x < 15 ? x : 29 - x]];
      if (color) dot(color, x, y);
    }
  });
  const { y, rows } = MINION_ACCESSORIES[kind];
  stamp(rows, 0, y, ACCESSORY_COLORS);
}

const minionSprites = FUR.map((_, kind) =>
  MINION_FRAMES.map((_, frame) => offscreen(30, 28, () => drawMinionPixels(kind, frame))),
);
