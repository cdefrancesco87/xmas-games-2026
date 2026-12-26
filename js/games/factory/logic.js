// La Fabbrica dei Regali: regole dei pezzi che cadono

const SHAPES = [
  ['####'],
  ['##', '##'],
  ['.#.', '###'],
  ['.##', '##.'],
  ['##.', '.##'],
  ['#..', '###'],
  ['..#', '###'],
];

// Secondi per scendere di una casella, un valore per livello: parte come il gioco classico e accelera con più calma
const SPEEDS = [0.8, 0.73, 0.66, 0.6, 0.54, 0.49, 0.44, 0.4, 0.36, 0.33, 0.3, 0.27];
const ROWS_PER_LEVEL = 5;
// Si vince completando tutti i giocattoli, uno per livello
const GOAL_ROWS = TOYS.length * ROWS_PER_LEVEL;

// Dal livello 3 la cassa spinge verso l'alto: ogni tot pezzi entra dal basso una riga di pacchi grigi, come
// nell'arcade del 1988. Il buco resta nella stessa colonna per qualche riga, così si possono liberare insieme.
// Si ferma se la pila è già alta, e aspetta se l'ultimo pezzo ha completato righe.
const RISE_LEVEL = 3;
const RISE_EVERY = [14, 14, 14, 12, 12, 12, 10]; // pezzi, dal livello 3 in su
const RISE_MAX_HEIGHT = 7; // righe occupate da cui non sale più
const RISE_SAME_HOLE = 5; // righe di seguito con il buco nella stessa colonna
const RISE_COLOR = 7;
const RISE_TIME = 0.35; // durata del movimento

const LANDING_TIME = 0.16; // durata del lampo quando un pezzo si posa

const factoryGame = {
  id: 'saccoBest', // nome storico: conserva i record già salvati
  st: 'ready',
  score: 0,
  best: load('saccoBest'),
  wait: 0,
  lost: 'factoryLost',
  victory: 'factoryWon',
  N: 10, // colonne
  R: 20, // righe
  C: 17, // lato di una casella
  X: 18,
  Y: 36,
  reset() {
    stopFanfare(); // quella della vittoria può essere ancora in corso
    this.grid = Array.from({ length: this.R }, () => Array(this.N).fill(null));
    this.score = 0;
    this.rows = 0;
    this.t = 0;
    this.rep = 0;
    this.up = 0;
    this.landed = null; // pezzo appena posato: { cells, time }
    this.dropping = false;
    this.placed = 0; // pezzi posati dall'ultima spinta
    this.rising = 0; // secondi alla fine del movimento
    this.hole = { column: 0, left: 0 }; // buco delle righe che salgono, e per quante ancora
    this.bag = [];
    this.nx = this.make();
    this.st = 'play';
    this.spawn();
  },
  make() {
    if (!this.bag.length) this.bag = [0, 1, 2, 3, 4, 5, 6].sort(() => Math.random() - 0.5);
    const t = this.bag.pop();
    return { m: SHAPES[t].map((r) => [...r].map((c) => (c === '#' ? 1 : 0))), c: t };
  },
  spawn() {
    this.p = this.nx;
    this.nx = this.make();
    this.p.x = (this.N - this.p.m[0].length) >> 1;
    this.p.y = 0;
    if (!this.fits(this.p.m, this.p.x, 0)) end(this);
  },
  fits(m, x, y) {
    return m.every((r, j) =>
      r.every(
        (v, i) => !v || (x + i >= 0 && x + i < this.N && y + j < this.R && this.grid[y + j][x + i] === null),
      ),
    );
  },
  move(dx) {
    if (this.fits(this.p.m, this.p.x + dx, this.p.y)) {
      this.p.x += dx;
      playSound(240, 0.03);
    }
  },
  turn() {
    const m = this.p.m;
    const n = m[0].map((_, i) => m.map((r) => r[i]).reverse());
    for (const k of [0, -1, 1, -2, 2]) {
      if (this.fits(n, this.p.x + k, this.p.y)) {
        this.p.m = n;
        this.p.x += k;
        playSound(420, 0.05);
        return;
      }
    }
  },
  fall() {
    if (this.fits(this.p.m, this.p.x, this.p.y + 1)) {
      this.p.y++;
      return true;
    }
    this.lock();
    return false;
  },
  lock() {
    const p = this.p;
    const cells = [];
    p.m.forEach((r, j) =>
      r.forEach((v, i) => {
        if (!v) return;
        this.grid[p.y + j][p.x + i] = p.c;
        cells.push([p.x + i, p.y + j]);
      }),
    );
    playThud(this.dropping ? 1 : 0.6);
    this.landed = { cells, time: LANDING_TIME };
    let done = 0;
    let pts = 0;
    for (let y = 0; y < this.R; y++) {
      const r = this.grid[y];
      if (r.every((v) => v !== null)) {
        done++;
        pts += 100;
        this.grid.splice(y, 1);
        this.grid.unshift(Array(this.N).fill(null));
      }
    }
    if (done) {
      this.landed.cells = []; // le righe si sono spostate: resta solo il sobbalzo
      const lv = this.level();
      this.rows += done;
      this.score += Math.round(pts * [0, 1, 1.5, 5 / 3, 2][done]) * lv;
      playSound(600, 0.35, 'square', 1500);
      if (this.level() > lv) {
        this.up = 1.4;
        playSound(900, 0.6, 'triangle', 1800);
      }
    }
    if (this.rows >= GOAL_ROWS) {
      end(this, 'won');
      fanfare('fanBoss', 0.125);
      return;
    }
    this.countRise(done);
    this.spawn();
  },

  /** Pezzi tra una spinta e l'altra; 0 finché la cassa non sale */
  riseEvery() {
    const step = this.level() - RISE_LEVEL;
    return step < 0 ? 0 : RISE_EVERY[Math.min(step, RISE_EVERY.length - 1)];
  },
  countRise(cleared) {
    const every = this.riseEvery();
    if (!every) return;
    this.placed = Math.min(every, this.placed + 1);
    const height = this.grid.filter((row) => row.some((v) => v !== null)).length;
    if (this.placed < every || cleared || height >= RISE_MAX_HEIGHT) return;
    this.placed = 0;
    this.rise();
  },
  rise() {
    if (!this.hole.left) this.hole = { column: Math.floor(Math.random() * this.N), left: RISE_SAME_HOLE };
    this.hole.left--;
    this.grid.shift();
    this.grid.push(Array.from({ length: this.N }, (_, x) => (x === this.hole.column ? null : RISE_COLOR)));
    this.landed = null;
    this.rising = RISE_TIME;
    playSound(90, 0.35, 'sawtooth', 160);
  },

  /** Giocattoli completati: quello del livello in corso conta solo quando finiscono le sue righe */
  toysDone() {
    return Math.min(TOYS.length, Math.floor(this.rows / ROWS_PER_LEVEL));
  },
  level() {
    return Math.min(TOYS.length, 1 + Math.floor((this.rows || 0) / ROWS_PER_LEVEL));
  },
  key(k) {
    if (k === 'l' || k === 'r') {
      this.move(k === 'l' ? -1 : 1);
      this.rep = 0.18;
    } else if (k === 'u') this.turn();
    else if (k === 'f') {
      this.dropping = true;
      while (this.st === 'play' && this.fall());
      this.dropping = false;
    }
  },
  update(dt) {
    if (keys.l || keys.r) {
      this.rep -= dt;
      if (this.rep <= 0) {
        this.rep = 0.07;
        this.move(keys.l ? -1 : 1);
      }
    }
    this.t += dt;
    this.up -= dt;
    this.rising -= dt;
    if (this.landed) this.landed.time -= dt;
    const step = keys.d ? 0.04 : SPEEDS[Math.min(this.level(), SPEEDS.length) - 1];
    if (this.t >= step) {
      this.t = 0;
      this.fall();
    }
  },
};
