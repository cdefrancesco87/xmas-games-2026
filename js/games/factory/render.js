// La Fabbrica dei Regali: disegno

factoryGame.draw = function draw() {
  if (this.st === 'ready') return this.drawHome();
  drawFactoryRoom(this.level(), this.up, this.st);
  const landing = Math.max(0, this.landed?.time || 0) / LANDING_TIME;
  // I pacchi sobbalzano di due punti quando un pezzo si posa
  at(0, landing > 0.5 ? 2 : 0, 1, 1, () => {
    this.drawPile();
    if (this.st !== 'over' && this.st !== 'won') this.drawPiece();
    for (const [x, y] of landing ? this.landed.cells : []) {
      box(`rgba(255,255,255,${0.65 * landing})`, this.X + x * this.C, this.Y + y * this.C, this.C, this.C);
    }
  });
  this.drawRiseGauge();
  this.drawSign();
  if (this.up > 0) {
    text(tr('levelUp', this.level()), 200, 24, '#ffd23f', 103);
    if (this.level() === RISE_LEVEL) text(tr('crateRises'), 222, 13, '#fff', 103);
  }
  overlay(this);
  if (this.st === 'over' || this.st === 'won') drawElfRow(this.st === 'won');
};

factoryGame.drawHome = function drawHome() {
  home({
    title: tr('factoryTitle'),
    motto: tr('factoryMotto'),
    hints: trInput('factoryHints'),
    record: this.best,
    hero: () => {
      const place = (tiles, x, y, color) => {
        for (const [col, row] of tiles) drawSprite(BIG_BLOCKS[color], x + col * 24, y + row * 24);
      };
      place(
        [
          [0, 0],
          [1, 0],
          [2, 0],
          [1, 1],
        ],
        56,
        140,
        0,
      );
      place(
        [
          [0, 0],
          [0, 1],
          [1, 1],
          [1, 2],
        ],
        146,
        126,
        1,
      );
      g.drawImage(TOYS[0](), 212, 136, 56, 56);
    },
  });
};

/** Pacchi già posati; mentre la cassa sale scorrono di una riga */
factoryGame.drawPile = function drawPile() {
  const { C, X, Y } = this;
  const slide = (Math.max(0, this.rising) / RISE_TIME) * C;
  g.save();
  g.beginPath();
  g.rect(X, Y, C * this.N, C * this.R);
  g.clip();
  this.grid.forEach((row, y) =>
    row.forEach((color, x) => {
      if (color !== null) drawSprite(BLOCKS[color], X + x * C, Y + y * C + slide);
    }),
  );
  g.restore();
};

/** Tacche sul bordo della cassa: quando sono tutte accese, sale una riga */
factoryGame.drawRiseGauge = function drawRiseGauge() {
  const every = this.riseEvery();
  if (!every) return;
  const width = 144 / every;
  for (let i = 0; i < every; i++) {
    const x = Math.round(31 + i * width);
    const lit = i < this.placed;
    const last = this.placed >= every - 1;
    box(INK, x, 377, Math.round(width) - 2, 6);
    box(lit ? (last ? '#ff5a64' : '#ffd23f') : '#3d2210', x + 1, 378, Math.round(width) - 4, 4);
  }
};

/** Pezzo che scende, con il contorno di dove cadrà */
factoryGame.drawPiece = function drawPiece() {
  const { C, X, Y, p } = this;
  let landing = p.y;
  while (this.fits(p.m, p.x, landing + 1)) landing++;
  p.m.forEach((row, j) =>
    row.forEach((filled, i) => {
      if (!filled) return;
      const x = X + (p.x + i) * C;
      g.strokeStyle = 'rgba(255,255,255,.45)';
      g.lineWidth = 1;
      g.strokeRect(x + 0.5, Y + (landing + j) * C + 0.5, C - 1, C - 1);
      drawSprite(BLOCKS[p.c], x, Y + (p.y + j) * C);
    }),
  );
};

factoryGame.drawSign = function drawSign() {
  const center = 259;
  text(tr('next'), 44, 12, '#cdd9ff', center);
  const { m, c } = this.nx;
  m.forEach((row, j) =>
    row.forEach((filled, i) => {
      if (filled) drawSprite(SMALL_BLOCKS[c], center - row.length * 6.5 + i * 13, 53 + j * 13);
    }),
  );
  text(`${this.score}`, 104, 18, '#fff', center);
  text(tr('level', this.level()), 122, 14, '#3fe08a', center);
  text(tr('rows', Math.min(this.rows, GOAL_ROWS), GOAL_ROWS), 138, 12, '#cdd9ff', center);
  text(tr('record', this.best), 155, 12, '#ffd23f', center);
};
