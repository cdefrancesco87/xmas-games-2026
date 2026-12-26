// Elfi, disegnati un pixel alla volta: al lavoro nella fabbrica, e in festa o in lacrime a fine partita

// Lettere proprie degli elfi: pelle in luce, guance, capelli, occhi, gola. Il resto è in hand-pixels.js
const ELF_COLORS = [
  { ...LETTERS, A: '#ffd9b8', C: '#f08a78', H: '#c8682a', h: '#8a3f16', D: '#2b1a3c', Q: '#8a1526' },
  // Il secondo elfo ha i vestiti a colori invertiti ed è biondo
  {
    ...LETTERS,
    A: '#ffd9b8',
    C: '#f08a78',
    H: '#f0c04a',
    h: '#b8821c',
    D: '#2b1a3c',
    Q: '#8a1526',
    G: LETTERS.R,
    g: LETTERS.r,
    L: '#ee5a62',
    R: LETTERS.G,
    r: LETTERS.g,
  },
];

const ELF_HAT = [
  '............KKKKK...........',
  '..........KKLLGGGKK.........',
  '.........KLLGGGGGGgKKK......',
  '........KLLGGGGGGGGgGGKK....',
  '.......KLLGGGGGGGGGgggGGK...',
  '.......KLGGGGGGGGGGggKKGgK..',
  '......KLLGGGGGGGGGGGggKKgK..',
  '......KLGGGGGGGGGGGGgggKKKK.',
  '.....KLLGGGGGGGGGGGGggKYYyyK',
  '....KKKKKKKKKKKKKKKKKKKYWyyK',
  '...KWWWWWWWWWWWWWWWWwwKyyyyK',
  '...KWWWWWWWWWWWWWWWWwwwKKKK.',
  '...KWwwWWwwWWwwWWwwWwwwK....',
  '....KKKKKKKKKKKKKKKKKKK.....',
];

const HAPPY_FACE = [
  '....KHHhSSSSSSSSSShHHhK.....',
  '.KK.KHHSSSSSSSSSSSSHHhK.KK..',
  'KAAKKHSKKSSSSSSSKKSSHhKKSsK.',
  'KASSKSSSSSSSSSSSSSSSssKSSsK.',
  '.KSSSSSDDSSSSSSSDDSSssSSsK..',
  '..KKSSDWDDSSSSSDWDDSssKKK...',
  '....KSDDDDSSSSSDDDDSssK.....',
  '....KSCDDSSSsSSSDDCSssK.....',
  '....KCCCSSSSssSSSCCCssK.....',
  '.....KSSSKSSSSSSKSSssK......',
  '.....KSSSSKPPPPKSSsssK......',
  '......KSSSSKKKKSSsssK.......',
  '.......KKSSSSSSsssKK........',
  '.........KKKKKKKKK..........',
];

// Occhi chiusi, sopracciglia in su, bocca spalancata e lacrime: due fotogrammi
const CRYING_BROW = [
  '....KHHhSSSSSSSSSShHHhK.....',
  '....KHHSSSKSSSSKSSSHHhK.....',
  '....KHSSKKSSSSSSKKSSHhK.....',
  '.KK.KSSSSSSSSSSSSSSSssK.KK..',
  'KAAKKSSKKKSSSSKKKSSSssKKSsK.',
  'KASSSSKSSSKSSKSSSKSSssSSSsK.',
];
const CRYING_FACES = [
  [
    ...CRYING_BROW,
    '.KSSSCTTSSSSSSSSTTCSssSSsK..',
    '..KKKCTWSSSssSSSWTCSssKKK...',
    '.....KTTSKKKKKKSTTSssK......',
    '.....KTWKQQQQQQKWTsssK......',
    '......KTKQPPPPQKTsssK.......',
    '.......KSKKKKKKSsssK........',
    '........KKKKKKKKKKK.........',
  ],
  [
    ...CRYING_BROW,
    '.KSSSCTWSSSSSSSSWTCSssSSsK..',
    '..KKKCTTSSSssSSSTTCSssKKK...',
    '.....KWTSSKKKKSSTWSssK......',
    '.....KTTSKQQQQKSTTsssK......',
    '......KTSKQPPQKSTsssK.......',
    '.......KSSKKKKSSsssK........',
    '........KKKKKKKKKKK.........',
  ],
];

const ELF_BODY = [
  '.......KRRYRRYRRYRrrK.......',
  '......KGRRRRRRRRRRrrgK......',
  '.....KGGGRRGRRGRRGrgggK.....',
  '.....KGLGGRGGRGGRGGgggK.....',
  '.....KGLGGGGGYGGGGGgggK.....',
  '.....KGLGGGGGGGGGGGgggK.....',
  '.....KBBBBBKYYYKBBBbbbK.....',
  '.....KbbbbbKYKYKbbbbbbK.....',
  '.....KGGGGGKYYYKGGGgggK.....',
  '....KGLGGGGGGGGGGGGggggK....',
  '....KGGGGGGGGGGGGGGggggK....',
  '....KRRKRRKRRKRRKRRKrrKK....',
  '.....KKWKKWWKKKWWKKwKKK.....',
  '......KRRRrK...KRRRrK.......',
  '......KWWWwK...KWWWwK.......',
  '......KRRRrK...KRRRrK.......',
  '.KK..KGGGGgK...KGGGGgK..KK..',
  'KYYKKGGGGGgK...KGGGGGgKKYYK.',
  'KyKGGGGGGGgK...KGGGGGGggKyK.',
  '.KKKKKKKKKKK...KKKKKKKKKKK..',
];

// Braccia: griglia e posizione rispetto ai piedi. Il braccio a sinistra è quasi sempre a riposo.
const ELF_ARMS = {
  resting: { x: 2, y: -18, rows: ['..KKK', '.KLGK', 'KLGGK', 'KGGK.', 'KGgK.', 'KRrK.', 'KASK.', '.KK..'] },
  hanging: { x: 21, y: -18, rows: ['KKK..', 'KGGK.', 'KGGgK', '.KGgK', '.KGgK', '.KRrK', '.KSsK', '..KK.'] },
  raised: {
    x: 20,
    y: -30,
    rows: [
      '....KKKKKKK',
      '...KNNMMMmK',
      '...KNMMMMmK',
      '...KMMMMmmK',
      '....KKKBKKK',
      '......KBbK.',
      '.....KBbK..',
      '....KASsK..',
      '....KSSsK..',
      '...KRRrK...',
      '..KGGgK....',
      '.KLGGgK....',
      'KLGGgK.....',
      'KGGgK......',
      '.KKK.......',
    ],
  },
  hammering: {
    x: 19,
    y: -18,
    rows: [
      '.KKKK..........',
      'KLGGGKK........',
      'KGGGGGRK.......',
      '.KKgggrASKKKKKK',
      '...KKKKSsBBbNMK',
      '.......KKKKKNMK',
      '..........KNMmK',
      '..........KMMmK',
      '..........KMmmK',
      '...........KKK.',
    ],
  },
  carrying: {
    x: 18,
    y: -17,
    rows: ['.KKKKK.....', 'KLGGGGRKK..', 'KGGGGgrASK.', '.KKKKKKSsK.', '.......KK..'],
  },
  // Braccia al cielo
  cheeringLeft: {
    x: -2,
    y: -35,
    rows: ['.KKK...', 'KASSK..', 'KSSsK..', '.KRrK..', '.KGgK..', '.KLGgK.', '..KGGgK', '..KGGgK', '...KKK.'],
  },
  cheeringRight: {
    x: 23,
    y: -35,
    rows: ['...KKK.', '..KASSK', '..KSSsK', '..KRrK.', '..KGgK.', '.KGGgK.', 'KGGgK..', 'KGGgK..', '.KKK...'],
  },
  // Pugni sugli occhi
  rubbingLeft: {
    x: 0,
    y: -27,
    rows: ['...KKK', '..KASK', '..KSSK', '.KRrK.', '.KGgK.', 'KLGgK.', 'KGGgK.', 'KGGK..', '.KK...'],
  },
  rubbingRight: {
    x: 20,
    y: -27,
    rows: ['KKK...', 'KASK..', 'KSsK..', '.KRrK.', '.KGgK.', '.KGGgK', '.KGGgK', '..KGgK', '...KK.'],
  },
};

const ELF_HEIGHT = 47;

function drawElfArm(x, floor, name, colors) {
  const arm = ELF_ARMS[name];
  stamp(arm.rows, x + arm.x, floor + arm.y, colors);
}

/** who sceglie uno dei due elfi; sink abbassa la testa mentre martella o singhiozza */
function drawElfFigure(x, floor, who, face, arms, sink) {
  const colors = ELF_COLORS[who];
  stamp(ELF_BODY, x, floor - ELF_BODY.length, colors);
  stamp([...ELF_HAT, ...face], x, floor - ELF_HEIGHT + sink, colors);
  for (const arm of arms) drawElfArm(x, floor, arm, colors);
}

/** Elfo al lavoro, in piedi a quota floor: 'raised' e 'hammering' per il martello, oppure 'carrying' */
function drawElf(x, floor, who, pose) {
  drawElfFigure(x, floor, who, HAPPY_FACE, ['resting', pose], pose === 'hammering' ? 1 : 0);
}

/** Elfo che piange: un momento singhiozza, quello dopo si strofina gli occhi */
function drawCryingElf(x, floor, who, frame) {
  const arms = frame ? ['rubbingLeft', 'rubbingRight'] : ['resting', 'hanging'];
  drawElfFigure(x, floor, who, CRYING_FACES[frame], arms, frame);
}

/** Elfo che festeggia: salta con le braccia al cielo */
function drawCheeringElf(x, floor, who, frame) {
  const arms = frame ? ['cheeringLeft', 'cheeringRight'] : ['resting', 'hanging'];
  drawElfFigure(x, floor - frame * 4, who, HAPPY_FACE, arms, 0);
}

const elfFrames = (draw) =>
  [0, 1].map((who) => [0, 1].map((frame) => lazy(() => offscreen(34, 54, () => draw(3, 53, who, frame)))));
const cryingElves = elfFrames(drawCryingElf);
const cheeringElves = elfFrames(drawCheeringElf);

/**
 * A fine partita gli elfi festeggiano o piangono in primo piano: grandi come quelli ai lati, il doppio sul telefono.
 * places sceglie quali dei quattro posti occupare.
 */
function drawElfRow(won, places = [0, 1, 2, 3]) {
  const T = Date.now();
  const size = TOUCH && view.width < 400 ? 2 : 1;
  const floor = size > 1 ? 386 : 372;
  const elves = won ? cheeringElves : cryingElves;
  for (const i of places) {
    const elf = elves[i % 2][Math.floor(T / (won ? 260 : 380) + i * 0.5) % 2]();
    at(W / 2 + (i - 1.5) * 69, floor, size, size, () => {
      if (!won) oval(0, -1, 16, 3, '#3f8fd0', 1.2);
      if (!won) box('#8fe3ff', -11, -2, 14, 1);
      g.drawImage(elf, -17, -53);
      if (won) drawConfetti(T, i);
      else drawTears(T, i);
    });
  }
}

/** Lacrime che schizzano ad arco */
function drawTears(T, i) {
  for (let k = 0; k < 4; k++) {
    const age = (T / 900 + k / 4 + i * 0.3) % 1;
    const side = k % 2 ? 1 : -1;
    const y = -24 - Math.sin(age * Math.PI) * 8 + age * 22;
    box('#8fe3ff', Math.round(side * (10 + age * 14)), Math.round(y), 1, 2);
  }
}

function drawConfetti(T, i) {
  for (let k = 0; k < 7; k++) {
    const age = (T / 1500 + k / 7 + i * 0.23) % 1;
    const x = ((k * 37 + i * 13) % 50) - 25 + Math.sin(T / 200 + k) * 2;
    box(
      ['#ffd23f', '#ff5a64', '#3fe08a', '#8fe3ff'][(k + i) % 4],
      Math.round(x),
      Math.round(age * 62 - 64),
      2,
      2,
    );
  }
}
