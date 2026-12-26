// La Fabbrica dei Regali: i pacchetti di cui sono fatti i pezzi, disegnati un pixel alla volta

// Nastri: luce, colore, ombra
const GOLD_RIBBON = ['#ffe58a', '#f2b620', '#b87c08'];
const RED_RIBBON = ['#ff7a80', '#d42a38', '#8a1526'];
const WHITE_RIBBON = ['#ffffff', '#dfe7f7', '#9fb0d0'];
const GREEN_RIBBON = ['#8fe0a0', '#3fa860', '#1d6336'];

const dots = (x, y) => (x % 4 === 2 && y % 4 === 2) || (x % 4 === 0 && y % 4 === 0);
const diagonals = (x, y) => (x + y) % 5 < 2;
const stripes = (x) => x % 4 === 0;
const checks = (x, y) => x % 4 < 2 !== y % 4 < 2;
const zigzag = (x, y) => (y + [0, 1, 2, 1][x % 4]) % 5 === 0;
const specks = (x, y) => x % 3 === 1 && y % 3 === 1;
const plain = () => false;
const stars = (x, y) => {
  const [a, b] = [x % 6, y % 6];
  return (a === 2 && b > 0 && b < 4) || (b === 2 && a > 0 && a < 4);
};

/** Uno per ogni pezzo: colore, nastro e fantasia della carta. L'ultimo è delle righe che salgono dal basso. */
const BLOCK_PAPERS = [
  ['red', GOLD_RIBBON, dots],
  ['green', RED_RIBBON, diagonals],
  ['blue', WHITE_RIBBON, stars],
  ['purple', GOLD_RIBBON, stripes],
  ['orange', RED_RIBBON, checks],
  ['teal', WHITE_RIBBON, zigzag],
  ['pink', GREEN_RIBBON, specks],
  ['silver', RED_RIBBON, plain],
];

// Fiocco: K = contorno, l m d = nastro dalla luce all'ombra
const BLOCK_BOW = ['KKK...KKK', 'KllKKKmdK', 'KmmmlmmdK', 'KmmmmmddK', 'KmdKKKddK', 'KKK...KKK'];
const SMALL_BLOCK_BOW = ['KK.KK', 'KlKmK', 'KmldK', 'KmKdK', 'KK.KK'];

/** Pacchetto quadrato di lato size, con la luce in alto a sinistra */
function drawBlock(size, [color, [ribbonLight, ribbon, ribbonShade], pattern]) {
  const [base, shade, light] = GIFT_COLORS[color];
  const line = mix(shade, '#0a0410', 0.62);
  const deep = mix(shade, '#0a0410', 0.25);
  const glint = mix(light, '#ffffff', 0.45);
  const inner = size - 2;

  // Carta con la sua fantasia
  dot(line, 0, 0, size, size);
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const paper = x + y > size * 1.3 ? shade : base;
      const print = x + y > size * 1.25 ? mix(shade, base, 0.6) : mix(base, light, 0.65);
      dot(pattern(x, y) ? print : paper, x, y);
    }
  }
  dot(light, 1, 1, inner, 1);
  dot(light, 1, 1, 1, inner);
  dot(deep, 1, size - 2, inner, 1);
  dot(deep, size - 2, 1, 1, inner);
  dot(glint, 1, 1, 2, 1);
  dot(glint, 1, 1, 1, 2);

  // Nastro a croce, con la sua ombra sulla carta
  const width = size >= 16 ? 3 : 2;
  const start = Math.floor((size - width) / 2);
  const end = start + width;
  dot(deep, end, 1, 1, inner);
  dot(deep, 1, end, inner, 1);
  dot(ribbon, start, 1, width, inner);
  dot(ribbonLight, start, 1, 1, inner);
  dot(ribbonShade, end - 1, 1, 1, inner);
  dot(ribbon, 1, start, inner, width);
  dot(ribbonLight, 1, start, inner, 1);
  dot(ribbonShade, 1, end - 1, inner, 1);

  const bow = size >= 16 ? BLOCK_BOW : SMALL_BLOCK_BOW;
  const bowX = Math.floor((size - bow[0].length) / 2);
  const bowY = Math.floor((size - bow.length) / 2);
  stamp(bow, bowX, bowY, { K: line, l: ribbonLight, m: ribbon, d: ribbonShade });
}

const blockSprites = (size) =>
  BLOCK_PAPERS.map((paper) => offscreen(size, size, () => drawBlock(size, paper)));

const BLOCKS = blockSprites(17);
const SMALL_BLOCKS = blockSprites(13);
const BIG_BLOCKS = blockSprites(24);
