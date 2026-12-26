// La Notte dei Krampus: velocità, mira e raffiche dei nemici

// Secondi tra un passo e l'altro: parte dall'ondata e accelera solo ogni 3 discese
let descents = 0;

const STEP_BASE = 0.46;
const ROWS_PER_SPEEDUP = 3;
const SPEEDUP = 0.84;

const foeStep = () =>
  Math.max(
    0.1,
    Math.max(0.22, STEP_BASE - (wave - 1) * 0.025) * SPEEDUP ** Math.floor(descents / ROWS_PER_SPEEDUP),
  );

// Per ogni ondata: secondi tra uno sparo e l'altro dei Krampus
const FIRE_EVERY = [1.7, 1.5, 1.35, 1.22, 1.1, 1.02, 0.95, 0.89, 0.84, 0.8, 0.76, 0.73, 0.7, 0.68];

let fireTimer = 0;
let sledSpeed = 0;
let lastSledX = 0;

// Dove sarà la slitta: dall'ondata 5 i nemici anticipano il movimento
function target(y, vy) {
  const lead = wave >= 5 ? Math.min(0.7, (wave - 4) * 0.12) : 0;
  return Math.max(16, Math.min(W - 16, sledX + 16 + (sledSpeed * lead * (SLED_Y - y)) / vy));
}

/** look: aspetto diverso dalla palla di fuoco, per ora solo 'claw' */
function throwFireball(x, y, vx = 0, vy = Math.min(190, 95 + wave * 8), look = 'fire') {
  fireballs.push({ x, y, w: 6, h: 6, vx, vy, look });
}

function minionFire(dt) {
  fireTimer -= dt;
  if (fireTimer > 0 || fireballs.length >= Math.min(7, 2 + (wave >> 1))) return;
  fireTimer = FIRE_EVERY[Math.min(wave, FIRE_EVERY.length) - 1] * (0.75 + Math.random() * 0.5);
  // il Krampus più basso di ogni colonna; di solito spara uno dei più vicini alla slitta
  const low = Object.values(
    foes.reduce((m, f) => {
      const c = Math.round(f.x);
      if (!m[c] || f.y > m[c].y) m[c] = f;
      return m;
    }, {}),
  );
  low.sort((a, b) => Math.abs(a.x - sledX - 5) - Math.abs(b.x - sledX - 5));
  const f = low[(Math.random() * (Math.random() < 0.7 ? Math.min(3, low.length) : low.length)) | 0];
  const x = f.x + 8;
  const y = f.y + 22;
  const vy = Math.min(190, 95 + wave * 8);
  const aim = Math.random() < Math.min(0.75, (wave - 1) * 0.12);
  throwFireball(
    x,
    y,
    aim ? Math.max(-0.55, Math.min(0.55, (target(y, vy) - x - 3) / Math.max(60, SLED_Y - y))) * vy : 0,
    vy,
  );
  playSound(220, 0.06, 'sawtooth', 110);
}
