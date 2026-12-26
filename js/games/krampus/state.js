// La Notte dei Krampus: stato della partita, ondate, muri e vite

const SLED_Y = 352; // altezza della slitta

let best = load('krampusBest');
let state = 'title'; // title | play | pause | clear | over | won
let resumeState = 'play'; // dove torna la partita dopo la pausa
let wait = 0; // attesa minima prima di ricominciare

// Partita
let score;
let lives;
let wave;
let sledX;
let reloadTimer;
let hurtTimer; // invulnerabilità dopo un colpo
let bannerTimer;

// In campo
let foes;
let boss;
let shots;
let fireballs;
let walls;
let wallsMax = 1;
let particles;
let reindeer;
let reindeerTimer;

// Marcia della schiera
let direction;
let stepTimer;
let walkFrame;

function newGame() {
  stopFanfare(); // quella della vittoria può essere ancora in corso
  score = 0;
  lives = 3;
  wave = 0;
  sledX = 144;
  walls = [];
  drops = [];
  songKey = '';
  power = 0;
  bonus = [];
  combo = 0;
  shield = 0;
  charge = 0;
  flash = 0;
  dropWait = { red: 0, cookie: 0 };
  nextWave();
  state = 'play';
}

/** Ricomincia, riprende dalla pausa o, con il tasto azione, conferma l'ondata successiva */
function start(key) {
  if ((state === 'over' || state === 'won') && key === 'f' && wait <= 0) launch();
  else if (state === 'pause') state = resumeState;
  else if (state === 'clear' && key === 'f') confirmNextWave();
}

function pauseKrampus() {
  if (state === 'pause') {
    state = resumeState;
  } else if (state === 'play' || state === 'clear') {
    resumeState = state;
    state = 'pause';
    stopFanfare();
  }
}

/** Salva il record anche se la partita non è finita */
function saveBest() {
  if (!(score > best)) return;
  best = score;
  save('krampusBest', best);
}

function nextWave() {
  wave++;
  descents = 0;
  fireTimer = 1.6;
  fallen = null;
  bonus = [];
  bomb = null;
  shots = [];
  fireballs = [];
  particles = [];
  reloadTimer = 0;
  direction = 1;
  stepTimer = 0;
  walkFrame = 0;
  reindeer = null;
  reindeerTimer = 8 + Math.random() * 8;
  hurtTimer = 0;
  bannerTimer = 1.6;
  foes = [];
  boss = null;
  imps = [];
  if (isBossWave()) {
    boss = makeBoss();
    bannerTimer = 2.2;
  } else {
    const rows = Math.min(3 + Math.floor(wave / 2), 5);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < 8; c++) foes.push({ x: 20 + c * 32, y: 44 + r * 28, w: 22, h: 22, r });
    }
  }
  if (wave % BOSS_EVERY === 1) buildWalls();
}

// Muri nuovi solo a inizio partita e dopo ogni boss
function buildWalls() {
  walls = [];
  for (let b = 0; b < 4; b++) {
    const bx = 30 + b * 75;
    for (let j = 0; j < 5; j++) {
      for (let i = 0; i < 9; i++) {
        if ((j === 0 && (i < 2 || i > 6)) || (j === 4 && i > 2 && i < 6)) continue;
        walls.push({ x: bx + i * 4, y: 300 + j * 4, w: 4, h: 4 });
      }
    }
  }
  wallsMax = walls.length;
}

function boom(x, y, col) {
  for (let i = 0; i < 14; i++) {
    particles.push({ x, y, vx: (Math.random() - 0.5) * 120, vy: (Math.random() - 0.5) * 120, t: 0.5, col });
  }
}

function hurt() {
  combo = 0;
  lives--;
  hurtTimer = 1.8;
  fireballs = [];
  boom(sledX + 16, SLED_Y + 12, '#d8202c');
  playSound(180, 0.35, 'sawtooth', 60);
  if (lives <= 0) over();
}

function over() {
  state = 'over';
  wait = 1;
  saveBest();
  playSound(300, 0.8, 'sawtooth', 50);
}

/** Sconfitto Re Krampus, il Natale è salvo */
function win() {
  state = 'won';
  wait = 1;
  fade = FADE;
  drops = [];
  saveBest();
  fanfare('fanBoss', 0.125);
}

/** Fuochi d'artificio finché non si ricomincia */
function celebrate(dt) {
  fade -= dt;
  moveParticles(dt);
  if (Math.random() < dt * 4) launchFirework();
}
