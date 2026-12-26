// La Fabbrica dei Regali: scene delle regole, giocate con i pezzi veri

/** rows: ultime righe della cassa dal basso, '.' = vuoto; script: [istante, tasto, freccia da mostrare, nome del tasto se non è una freccia]; 'rise' fa salire la cassa */
function factoryDemo({ length, rows, piece, level = () => 1, fall = 0.26, script = [] }) {
  const crateGame = Object.create(factoryGame);
  let pending = [];
  let wait = 0;
  let done = false; // il pezzo si è posato
  return {
    length,
    reset() {
      quiet = true;
      crateGame.reset();
      quiet = false;
      rows.forEach((row, i) => {
        crateGame.grid[crateGame.R - 1 - i] = [...row].map((c) => (c === '.' ? null : Number(c)));
      });
      const m = SHAPES[piece.shape].map((r) => [...r].map((c) => (c === '#' ? 1 : 0)));
      crateGame.p = { m, c: piece.color, x: piece.x, y: piece.y };
      pending = [...script];
      wait = 0;
      done = false;
    },
    update(dt, time) {
      crateGame.up -= dt;
      crateGame.rising -= dt;
      if (crateGame.landed) crateGame.landed.time -= dt;
      done ||= Boolean(crateGame.landed);
      // Posato il primo pezzo la scena si ferma, e il successivo resta fuori dal riquadro
      while (pending.length && time >= pending[0][0]) {
        const [, key] = pending.shift();
        if (key === 'rise') crateGame.rise();
        else crateGame.key(key);
      }
      done ||= Boolean(crateGame.landed);
      if (done) return;
      wait += dt;
      if (wait < fall) return;
      wait = 0;
      crateGame.fall();
    },
    draw(time) {
      crateGame.level = () => level(time);
      const fresh = time % LEVEL_DEMO_STEP < 0.7 && level(time) > 1 ? 1 : 0;
      crateGame.up = fresh;
      drawFactoryRoom(level(time), fresh);
      crateGame.drawPile();
      if (!done && !crateGame.landed) crateGame.drawPiece();
      const cue = script.find(([at]) => time >= at - 0.15 && time < at + 0.4);
      if (cue?.[2]) drawCue(cue[2], cue[3] && tr(cue[3]));
    },
  };
}

const LEVEL_DEMO_STEP = 1.1;

const FACTORY_DEMOS = [
  factoryDemo({
    length: 4.4,
    rows: ['0021.33445', '002...3445', '0......4.5'],
    piece: { shape: 2, color: 6, x: 1, y: 10 },
    script: [
      [0.5, 'u', '↑'],
      [0.9, 'u', '↑'],
      [1.4, 'r', '→'],
      [1.75, 'r', '→'],
    ],
  }),
  factoryDemo({
    length: 3.2,
    rows: ['551....226', '55......26'],
    piece: { shape: 0, color: 0, x: 3, y: 10 },
    fall: 0.5,
    script: [[1.4, 'f', '↓', 'space']],
  }),
  factoryDemo({
    length: LEVEL_DEMO_STEP * 5,
    rows: ['0021133445', '00..13.445'],
    piece: { shape: 1, color: 1, x: 4, y: 10 },
    fall: 0.55,
    script: [
      [2.4, 'rise'],
      [4.4, 'rise'],
    ],
    level: (time) => 1 + Math.min(4, Math.floor(time / LEVEL_DEMO_STEP)),
  }),
];
