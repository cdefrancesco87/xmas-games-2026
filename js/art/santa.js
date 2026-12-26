// Babbo Natale, slitta e renna

const RED = ['#c2222f', '#7e1220', '#ee5358'];
const GREEN = ['#2f8f4e', '#17512b', '#5cc47c'];
const WHITE = ['#f4f6fb', '#b4c2de'];
const BROWN = ['#8a5a30', '#5a3519', '#b98048'];
const GOLD = ['#f2b620', '#b87c08'];

/** Vista di lato, muso a destra. small toglie i dettagli che a grandezza di gioco si impastano. */
function drawSantaSide(small) {
  const w = 2.8;
  // Regalo e sacco
  facet('15 32L13 17L27 15L28 32', GREEN[0], w);
  facet('19 32L18 16L22.5 15.5L23 32', '#ffd23f', 0);
  facet('7 55L3 39L10 28L20 23L31 28L38 40L38 56', BROWN[0], w);
  facet('28 27L38 40L38 56L27 56L31 42', BROWN[1], 0);
  facet('9 34L17 27L14 37L9 42', BROWN[2], 0);
  // Pattini
  bar('M6 82L82 82L93 76L95 64', 3.6, GOLD[0]);
  bar('M24 70L24 80M66 70L66 80', 2.6, GOLD[1]);
  // Busto
  facet('33 58L33 42L42 33L64 33L73 43L74 58', RED[0], w);
  facet('64 33L73 43L74 58L62 58L64 44', RED[1], 0);
  // Barba e viso
  facet('38 22L36 36L41 46L47 48L53 54L59 48L65 46L70 36L68 22', WHITE[0], w);
  facet('64 24L68 22L70 36L65 46L59 48L55 52L62 38', WHITE[1], 0);
  facet('43 19L64 19L64 30L43 30', '#f0b48c', 0);
  facet('60 19L64 19L64 30L60 30', '#cf8a64', 0);
  if (!small) {
    for (const x of [43, 60]) facet(`${x} 27.5L${x + 4} 27.5L${x + 4} 31L${x} 31`, '#e8756a', 0);
  }
  for (const x of [46, 57.4]) {
    facet(`${x} 23.4L${x + 3.4} 23.4L${x + 3.4} 27.6L${x} 27.6`, '#1a0c14', 0);
  }
  facet('41 34L47 30L53.5 31.5L60 30L66 34L60 36.5L53.5 34L47 36.5', '#fff', 1.4);
  facet(small ? '51 28L55.5 28L55.5 31.5L51 31.5' : '50.5 26L56.5 26L56.5 31L50.5 31', '#d9584e', 0);
  // Cappello
  facet('38 14L45 2L59 -3L74 5L83 18L72 16', RED[0], w);
  facet('62 -1L74 5L83 18L72 16L66 11', RED[1], 0);
  facet('46 5L54 0L51 7L45 11', RED[2], 0);
  facet('35 12L70 11.5L72 20L34 20', WHITE[0], w);
  facet('63 12L70 11.5L72 20L63 20', WHITE[1], 0);
  oval(83.5, 20, 5, 5, WHITE[0], w);
  // Slitta
  facet('8 50L15 71L78 71L91 60L93 44L84 45L77 54L16 54', RED[0], w);
  facet('62 71L78 71L91 60L93 44L88 45L80 60L64 62', RED[1], 0);
  facet('13 58L28 58L25 62L15 62', RED[2], 0);
  shape('M9 51L16 55L77 55L85 45L93 44', null, 3.4, GOLD[0]);
}

const SANTA = pixel(42, 37, () => at(1, 2, 0.41, 0.41, () => drawSantaSide(true)), 2);
const SANTA_BIG = pixel(76, 66, () => at(1, 3, 0.76, 0.74, () => drawSantaSide(false)));

/**
 * Slitta vista da dietro. lean va da -1 (corsia sinistra, si vede il fianco destro) a 1 (il contrario).
 * duck abbassa Babbo Natale dentro la slitta.
 */
function drawSledBack(lean, duck) {
  const depth = Math.abs(lean);
  if (lean > 0) at(100, 0, -1, 1, () => drawSledVolume(depth, duck));
  else drawSledVolume(depth, duck);
}

function drawSledVolume(depth, duck) {
  const w = 2.6;
  // Il muso della slitta punta verso il centro della strada: più in là e più in alto
  const dx = 15 * depth;
  const dy = 9 + 3 * depth;

  // Pattini: lunghi, dal retro fino alla punta ricurva davanti
  for (const [x, color] of [
    [14, GOLD[0]],
    [86, GOLD[1]],
  ]) {
    bar(`M${x} 97L${x + dx * 0.9} ${97 - dy}L${x + dx} ${90 - dy}`, 3.6, color);
    bar(`M${x} 95L${x} 78`, 3, color);
  }

  // Interno e muso, visibili oltre il sacco
  facet(`6 66L${12 + dx} ${66 - dy}L${88 + dx} ${66 - dy}L94 66`, '#3d0b16', w);
  facet(`${10 + dx} ${67 - dy}L${13 + dx} ${56 - dy}L${87 + dx} ${56 - dy}L${90 + dx} ${67 - dy}`, RED[1], w);
  shape(`M${13 + dx} ${56 - dy}L${87 + dx} ${56 - dy}`, null, 3, GOLD[1]);

  at(dx * 0.45, (duck ? 26 : 0) - 1.5 * depth, 1, 1, drawSantaBack);
  at(dx * 0.25, duck ? 28 : 0, 1, duck ? 0.7 : 1, drawSackBack);

  // Fianco pieno, dal retro al muso
  if (depth) {
    facet(
      `94 66L${90 + dx} ${66 - dy}L${91 + dx} ${57 - dy}L${95 + dx} ${58 - dy}L${88 + dx} ${88 - dy}L88 92`,
      '#5e0c18',
      w,
    );
    shape(`M94 67L${91 + dx} ${66.5 - dy}L${93 + dx} ${57 - dy}`, null, 3, GOLD[1]);
  }
  // Retro
  facet('6 66L94 66L88 92L12 92', RED[0], w);
  facet('66 66L94 66L88 92L66 92', RED[1], 0);
  shape('M6 67L94 67', null, 4, GOLD[0]);
  facet('50 72L55 79L50 86L45 79', GOLD[0], 1.6);
}

function drawSantaBack() {
  const w = 2.6;
  facet('27 62L30 44L38 34L64 34L72 44L75 62', RED[0], w);
  facet('62 34L72 44L75 62L63 62', RED[1], 0);
  facet('32 24L69 24L70 36L62 43L39 43L31 36', WHITE[0], w);
  facet('60 24L69 24L70 36L62 43L57 43', WHITE[1], 0);
  facet('32 22L37 5L50 -5L63 3L69 22', RED[0], w);
  facet('55 -1L63 3L69 22L59 22', RED[1], 0);
  facet('29 18L71 18L72 28L28 28', WHITE[0], w);
  facet('61 18L71 18L72 28L61 28', WHITE[1], 0);
  bar('M58 0Q74 4 74 26', 5, RED[1]);
  oval(74, 32, 6, 6, WHITE[0], w);
}

function drawSackBack() {
  facet('17 88L13 64L21 51L36 45L64 45L79 51L87 64L83 88', BROWN[0], 2.6);
  facet('64 45L79 51L87 64L83 88L64 88L70 66', BROWN[1], 0);
  facet('19 63L27 53L38 50L26 68', BROWN[2], 0);
  shape('M33 51L50 56L67 51', null, 3, '#d9b45a');
}

// Cinque inclinazioni, in piedi e abbassato
const SLED_BACK = lazy(() =>
  [false, true].map((duck) =>
    [-1, -0.5, 0, 0.5, 1].map((lean) =>
      pixel(110, 92, () => at(15, 7, 0.8, 0.82, () => drawSledBack(lean, duck))),
    ),
  ),
);

const REINDEER = [0, 1].map((frame) =>
  pixel(
    36,
    28,
    () =>
      at(0, 1, 0.36, 0.27, () => {
        const run = frame ? 9 : -5;
        for (const [x, d] of [
          [38, 1],
          [50, -1],
          [70, 1],
          [82, -1],
        ]) {
          bar(`M${x} 64L${x + d * run} 90`, 4, '#5a3416');
        }
        facet('32 44L46 36L80 38L92 48L88 66L70 72L42 70L30 58', '#8a5427', 4);
        facet('80 38L92 48L88 66L70 72L74 54', '#5a3416', 0);
        facet('90 42L98 34L98 46L92 52', '#efe0c0', 4);
        facet('6 34L16 24L34 24L40 34L44 50L32 54L22 46L8 44', '#9c6430', 4);
        facet('22 46L44 50L32 54', '#6b3f1d', 0);
        facet('1 34L9 33L10 42L2 43', '#ff2b3a', 3);
        facet('20 30L25 30L25 35L20 35', '#1a0c14', 0);
        bar('M28 24L24 4M26 14L14 8M34 24L44 6M39 15L50 14', 3.4, '#e9d7a8');
        bar('M34 42L48 54', 4, '#c2222f');
      }),
    2,
  ),
);
