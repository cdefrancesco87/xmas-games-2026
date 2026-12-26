// La Fabbrica dei Regali: pedana, banco da lavoro e pacchi pronti

/** Tavola di legno con le giunture ogni tot punti */
function drawBoard(x, y, w, joint, jointColor) {
  for (let i = 0; i < w; i++) {
    dot(i % joint ? '#8a5a30' : jointColor, x + i, y, 1, 2);
    dot(i % joint ? '#6b4320' : '#3d2210', x + i, y + 2, 1, 3);
  }
  outline(x, y, w, 5);
}

/** Pedana su cui stanno gli elfi, sopra al nastro */
function drawPlatform(x, y, w) {
  const legs = BELT_Y - y - 6;
  drawBoard(x, y, w, 14, '#4a2c17');
  for (let leg = x + 2; leg < x + w - 2; leg += 26) {
    dot(DARK, leg, y + 6, 8, legs);
    dot('#5a3519', leg + 1, y + 6, 6, legs);
    dot('#3d2210', leg + 5, y + 6, 2, legs);
  }
}

/** Banco con il trenino da finire */
function drawToyBench(x, floor) {
  const y = floor - 18;
  drawBoard(x, y, 34, 9, '#5a3519');
  for (const leg of [x + 3, x + 26]) {
    dot('#6b4320', leg, y + 6, 5, 12);
    dot('#3d2210', leg + 3, y + 6, 2, 12);
    outline(leg, y + 6, 5, 12);
  }
  const train = x + 4;
  dot(DARK, train, y - 11, 22, 11);
  dot(LETTERS.R, train + 1, y - 10, 9, 8);
  dot(LETTERS.P, train + 1, y - 10, 9, 1);
  dot('#ffe98a', train + 3, y - 8, 4, 3);
  dot(LETTERS.R, train + 10, y - 6, 11, 4);
  dot(LETTERS.r, train + 17, y - 6, 4, 4);
  dot(LETTERS.Y, train + 16, y - 10, 3, 4);
  for (const wheel of [3, 10, 16]) {
    dot(DARK, train + wheel, y - 3, 5, 4);
    dot(LETTERS.M, train + wheel + 1, y - 2, 3, 2);
  }
}

/** Scintille del martello */
function drawSparks(x, y) {
  dot('#fff', x, y, 2, 2);
  for (const [dx, dy] of [
    [-5, -2],
    [7, -3],
    [4, -6],
  ]) {
    dot(LETTERS.Y, x + dx, y + dy);
  }
}

/** Pacco pronto, di lato size, appoggiato a quota floor */
function drawReadyGift(x, floor, size, [main, shade, light]) {
  const y = floor - size;
  dot(DARK, x, y, size, size);
  dot(main, x + 1, y + 1, size - 2, size - 2);
  for (let j = 1; j < size - 1; j++) {
    for (let i = 1; i < size - 1; i++) {
      const odd = (i + j) % 2;
      if (i > size * 0.66 || (i > size * 0.5 && odd)) dot(shade, x + i, y + j);
      if (i < 4 && j < size / 2 && odd) dot(light, x + i, y + j);
    }
  }
  dot(shade, x + 1, y + 5, size - 2, 1);
  // Nastro e fiocco
  const ribbon = x + Math.floor(size / 2) - 1;
  dot(LETTERS.Y, ribbon, y + 1, 3, size - 2);
  dot(LETTERS.y, ribbon + 2, y + 1, 1, size - 2);
  dot(DARK, ribbon - 4, y - 4, 11, 4);
  dot(LETTERS.Y, ribbon - 3, y - 3, 3, 2);
  dot(LETTERS.y, ribbon + 3, y - 3, 3, 2);
  dot(LETTERS.Y, ribbon, y - 2, 3, 2);
}
