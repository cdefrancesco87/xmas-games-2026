// Regali, pacchi della fabbrica, bonus, palle di fuoco e cuori

// [base, ombra, luce]
const GIFT_COLORS = {
  red: ['#c2222f', '#7e1220', '#ee5358'],
  green: ['#2f8f4e', '#17512b', '#5cc47c'],
  blue: ['#3563b8', '#1c3870', '#6f9bea'],
  purple: ['#7d42ac', '#472266', '#ae78da'],
  orange: ['#d08a1c', '#7f4f08', '#f7c25a'],
  teal: ['#1f9696', '#0d5454', '#5fd6d0'],
  pink: ['#c23a80', '#74194a', '#f285b8'],
  silver: ['#b9c4d6', '#76829a', '#eef3ff'],
};
const RIBBON = '#ffd23f';
const RIBBON_SHADE = '#b87c08';

/** Regalo con fiocco su griglia 100x100 */
function drawGift([base, shade, light]) {
  facet('8 34L92 34L88 96L12 96', base, 6);
  facet('64 34L92 34L88 96L62 96', shade, 0);
  facet('12 38L30 38L28 58L14 58', light, 0);
  facet('42 34L58 34L57 96L43 96', RIBBON, 0);
  facet('6 26L94 26L94 42L6 42', base, 6);
  facet('66 27L94 27L94 41L66 41', shade, 0);
  facet('42 26L58 26L58 42L42 42', RIBBON, 0);
  facet('50 26L22 22L20 4L40 6', RIBBON, 5);
  facet('50 26L78 22L80 4L60 6', RIBBON_SHADE, 5);
}

const giftSprite = (color, size) =>
  pixel(size, size * 1.1, () => at(0, 0, size / 100, size / 90, () => drawGift(color)), 2);

const GIFT = giftSprite(GIFT_COLORS.green, 14);
const RED_GIFT = giftSprite(GIFT_COLORS.red, 20);

function drawCookie() {
  facet('30 6L68 5L94 30L95 66L70 94L32 95L6 70L5 32', '#c98a3c', 8);
  facet('68 5L94 30L95 66L70 94L56 95L76 66L74 32', '#8f5a1e', 0);
  facet('30 12L48 11L24 34L12 36', '#e8b468', 0);
  for (const [x, y] of [
    [34, 34],
    [62, 26],
    [52, 56],
    [28, 64],
    [68, 70],
  ]) {
    facet(`${x - 6} ${y}L${x} ${y - 6}L${x + 7} ${y}L${x} ${y + 7}`, '#4a2410', 0);
  }
}

const COOKIE = pixel(20, 20, () => at(1, 1, 0.18, 0.18, drawCookie), 2);

const FIRE = [0, 1].map((f) =>
  pixel(
    13,
    19,
    () => {
      const flame = `1 12L${2 + f} 5L4.5 8L${7 - f} 0.5L9 7L${11 - f} 4.5L12 12L9 18L4 18`;
      facet(flame, '#c81f12', 1.4);
      facet(`3 13L4 8.5L6.5 ${5 + f * 2}L9 9L10 13L8 17L5 17`, '#ff7a1e', 0);
      facet('4.5 14L6.5 10.5L8.5 14L7.5 16.5L5.5 16.5', '#ffd23f', 0);
    },
    2,
  ),
);

/** Graffio del Gatto di Yule, con la punta in basso */
const CLAW = pixel(
  9,
  26,
  () => {
    facet('2 1L7 8L8 16L5 25L3 16L4 8', '#c8ff3a', 1.6);
    facet('4 4L6 9L6 16L5 20L4.6 12', '#f4ffd0', 0);
  },
  1,
);

/** Calamita a ferro di cavallo, su griglia 100x100 */
function drawMagnet() {
  facet('8 8L34 8L34 50L40 62L50 66L60 62L66 50L66 8L92 8L92 54L80 80L62 94L38 94L20 80L8 54', '#d8202c', 7);
  facet('66 8L92 8L92 54L80 80L62 94L50 94L70 74L78 52L78 8', '#8a1526', 0);
  facet('8 8L34 8L34 28L8 28', '#eef3ff', 5);
  facet('66 8L92 8L92 28L66 28', '#b4c2de', 5);
}

function drawHeart() {
  facet('6 10L1 5L1 2L3.5 1L6 3L8.5 1L11 2L11 5', '#e02242', 1.4);
  facet('8.5 1L11 2L11 5L6 10L7 5', '#8a1026', 0);
  box('#ff8c98', 2.5, 2.5, 2, 1);
}

const HEART = pixel(12, 11, drawHeart, 1);

// In La Notte dei Krampus e in Caccia ai Regali
const MAX_LIVES = 5;

function drawHearts(count, right = W - 5, y = 4) {
  for (let i = 0; i < count; i++) drawSprite(HEART, right - 12 - i * 14, y);
}

const BOMB = pixel(
  20,
  24,
  () => {
    bar('M12 8L14 3', 2, '#d9b45a');
    facet('6 9L13 8L18 13L18 18L13 23L6 22L2 18L2 13', '#4b2434', 1.6);
    facet('13 8L18 13L18 18L13 23L10 22.5L14 16', '#2a1020', 0);
    facet('5 12L8 10.5L7 14L5 15', '#a56478', 0);
  },
  2,
);
