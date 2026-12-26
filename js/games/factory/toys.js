// La Fabbrica dei Regali: un giocattolo per ogni livello, su griglia 100x100

const drawBear = () => {
  for (const x of [28, 72]) oval(x, 16, 10, 10, '#a5683a', 5);
  oval(50, 72, 29, 26, '#a5683a', 5);
  oval(50, 75, 15, 15, '#d9a868', 0);
  oval(50, 32, 26, 23, '#a5683a', 5);
  oval(50, 40, 11, 8, '#d9a868', 0);
  for (const x of [40, 60]) oval(x, 28, 3.6, 4, '#1a0c14', 0);
  oval(50, 37, 4.5, 3.4, '#1a0c14', 0);
};

const drawTrain = () => {
  facet('8 78L8 20L46 20L46 40L92 40L92 78', '#c2222f', 5);
  facet('70 42L90 42L90 76L70 76', '#7e1220', 0);
  facet('16 28L38 28L38 46L16 46', '#ffe98a', 4);
  facet('66 40L64 16L82 16L80 40', '#f2b620', 5);
  for (const x of [22, 50, 78]) oval(x, 82, 12, 12, '#4b5270', 5);
};

const drawBall = () => {
  oval(50, 58, 38, 38, '#3563b8', 5);
  facet('14 48L86 36L87 58L14 70', '#ffd23f', 0);
  oval(38, 40, 8, 6, '#6f9bea', 0);
  oval(50, 58, 38, 38, null, 5);
};

const drawRobot = () => {
  bar('M50 20L50 6', 4, '#77809e');
  oval(50, 6, 5, 5, '#ff5a64', 4);
  facet('24 20L76 20L76 50L24 50', '#b9c4d6', 5);
  facet('32 28L46 28L46 40L32 40M54 28L68 28L68 40L54 40', '#3fe08a', 0);
  facet('18 54L82 54L78 88L22 88', '#77809e', 5);
  facet('60 56L80 56L77 86L60 86', '#4b5270', 0);
  oval(42, 70, 7, 7, '#ffd23f', 4);
  facet('28 88L44 88L44 98L26 98', '#4b5270', 4);
  facet('56 88L72 88L74 98L56 98', '#4b5270', 4);
};

const drawDrum = () => {
  facet('12 36L88 36L84 90L16 90', '#c2222f', 5);
  facet('64 38L86 38L82 88L62 88', '#7e1220', 0);
  shape('M14 40L30 88L46 40L62 88L78 40', null, 4, '#ffd23f');
  oval(50, 36, 38, 11, '#f4f6fb', 5);
  bar('M30 30L10 6M62 30L88 8', 4, '#d9a868');
};

const drawRocket = () => {
  facet('26 66L8 92L30 86M74 66L92 92L70 86', '#c2222f', 5);
  facet('50 0L72 28L72 80L28 80L28 28', '#f4f6fb', 5);
  facet('58 12L72 28L72 80L58 80', '#b4c2de', 0);
  facet('50 0L70 26L30 26', '#c2222f', 5);
  oval(50, 44, 10, 10, '#6f9bea', 5);
  facet('38 82L62 82L50 99', '#ff7a1e', 4);
};

const drawNutcracker = () => {
  facet('32 2L68 2L70 26L30 26', '#1c3870', 5);
  facet('30 20L70 20L70 26L30 26', '#ffd23f', 0);
  facet('34 26L66 26L66 48L34 48', '#f0b48c', 5);
  for (const x of [43, 57]) oval(x, 33, 3, 3, '#1a0c14', 0);
  facet('38 40L62 40L58 47L42 47', '#fff', 3);
  facet('26 48L74 48L72 78L28 78', '#c2222f', 5);
  shape('M50 50L50 78M32 58L68 58', null, 4, '#ffd23f');
  facet('32 78L48 78L48 98L30 98M52 78L68 78L70 98L52 98', '#1c3870', 5);
};

const drawSpinningTop = () => {
  bar('M50 28L50 4', 6, '#d9a868');
  facet('8 44L30 28L70 28L92 44L58 88L50 98L42 88', '#7d42ac', 5);
  facet('70 28L92 44L58 88L52 96L62 50', '#472266', 0);
  facet('10 44L90 44L80 57L20 57', '#ffd23f', 0);
};

const drawDuck = () => {
  facet('8 66L20 60L46 62L56 46L84 50L92 66L82 90L26 90', '#ffd23f', 5);
  facet('66 70L90 66L82 88L50 88', '#b87c08', 0);
  oval(66, 30, 21, 21, '#ffd23f', 5);
  facet('84 26L99 32L84 40', '#ff7a1e', 4);
  oval(70, 25, 4, 4, '#1a0c14', 0);
};

const drawCar = () => {
  facet('4 74L8 52L28 48L40 26L70 26L82 48L96 54L96 74', '#2f8f4e', 5);
  facet('34 48L44 33L54 33L54 48M60 48L60 33L68 33L75 48', '#cfe8ff', 3);
  facet('72 54L94 57L94 72L72 72', '#17512b', 0);
  for (const x of [26, 74]) {
    oval(x, 77, 14, 14, '#2a2030', 5);
    oval(x, 77, 5, 5, '#b9c4d6', 0);
  }
};

const drawHorse = () => {
  shape('M4 84Q50 108 96 84', null, 11);
  shape('M4 84Q50 108 96 84', null, 5, '#c2222f');
  bar('M30 62L24 90M70 62L76 90', 7, '#8a5a30');
  facet('22 44L62 44L66 14L80 6L98 26L94 34L82 32L78 66L24 68', '#b98048', 5);
  facet('60 46L66 14L74 10L70 44', '#5a3519', 0);
  facet('36 42L56 42L58 56L34 56', '#c2222f', 4);
  facet('22 46L8 56L14 72L24 60', '#5a3519', 4);
  oval(82, 21, 3, 3, '#1a0c14', 0);
};

const drawStar = () => {
  facet('50 2L62 36L98 38L70 59L80 94L50 74L20 94L30 59L2 38L38 36', '#ffd23f', 5);
  facet('50 2L62 36L98 38L70 59L80 94L50 74', '#f2a91c', 0);
  for (const x of [42, 58]) oval(x, 48, 3.6, 4.4, '#1a0c14', 0);
  shape('M42 58Q50 65 58 58', null, 3.4);
};

const TOYS = [
  drawBear,
  drawTrain,
  drawBall,
  drawRobot,
  drawDrum,
  drawRocket,
  drawNutcracker,
  drawSpinningTop,
  drawDuck,
  drawCar,
  drawHorse,
  drawStar,
].map((draw) => lazy(() => pixel(24, 24, () => at(0.5, 0, 0.23, 0.235, draw), 2)));
