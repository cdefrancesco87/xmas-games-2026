// Cartolina della sfida: l'immagine da condividere a fine partita, 960x1200 (formato 4:5)

const CARD_SCALE = 3;

const CARD_SCENES = {
  krampus: {
    background: () => bossBackgrounds[KING],
    draw() {
      glow(98, 160, 70, 'rgba(255,90,30,.5)');
      drawBoss(KING, 98, 168, 96, true);
      drawSprite(SANTA_BIG, 186, 146);
    },
  },
  runner: {
    background: () => waveBackgrounds[4],
    draw() {
      drawSprite(SANTA_BIG, 176, 140);
      ['blue', 'purple', 'green', 'orange'].forEach((color, i) => {
        g.drawImage(homeGift(color), 44 + i * 32, 160 + (i % 2) * 7 - i * 5);
      });
    },
  },
  factory: {
    background: () => waveBackgrounds[2],
    draw() {
      const cheering = ['cheeringLeft', 'cheeringRight'];
      drawElfFigure(62, 205, 0, HAPPY_FACE, cheering, 0);
      drawElfFigure(230, 205, 1, HAPPY_FACE, cheering, 0);
      for (const [col, row] of [
        [0, 0],
        [1, 0],
        [2, 0],
        [1, 1],
      ]) {
        drawSprite(BIG_BLOCKS[0], 124 + col * 24, 157 + row * 24);
      }
      [0, 3, 11].forEach((toy, i) => g.drawImage(TOYS[toy](), 118 + i * 30, 116, 26, 26));
    },
  },
};

/** result: { game, score, headline, detail } */
function drawShareCard({ game, score, headline, detail }) {
  const canvas = document.createElement('canvas');
  canvas.width = W * CARD_SCALE;
  canvas.height = H * CARD_SCALE;
  const main = g;
  g = canvas.getContext('2d');
  g.scale(CARD_SCALE, CARD_SCALE);
  g.imageSmoothingEnabled = false;

  const { background, draw } = CARD_SCENES[game];
  drawSprite(background().image(), 0, 0);
  box('rgba(6,5,20,.35)', 0, 0, W, H);
  for (let i = 0; i < 60; i++) {
    const size = i % 5 ? 1 : 2;
    box('#eef3ff', (i * 73) % W, (i * 131) % 380, size, size);
  }
  gothic(tr('arcade'), 46, 44);
  text(tr('names')[game], 74, 19, '#fff');
  draw();
  drawPanel(28, 226, 264, 98, true);
  text(headline, 250, 16, '#ffd23f');
  text(`${score}`, 291, 38, '#fff');
  text(detail, 312, 13, '#ffd9b8');
  text(tr('beatMe'), 352, 24, '#ffd23f');
  text(SITE.replace('https://', '').replace(/\/$/, ''), 380, 12.5, '#fff');

  g = main;
  return canvas;
}
