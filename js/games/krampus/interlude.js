// La Notte dei Krampus: stacco tra un'ondata e l'altra

const FIREWORKS_TIME = 7; // secondi
const FIREWORKS = ['#ffd23f', '#ff5a64', '#3fe08a', '#8fe3ff', '#fff'];

let clearTime = 0; // da quanto dura lo stacco
let leaving = 0; // dissolvenza verso l'ondata successiva: 0 finché non arriva la conferma
let fade = 0;
let fallen = null; // boss appena sconfitto: { tier }
let shown = 0; // righe di bonus già comparse

function waveClear() {
  const m = walls.length * SNOW_POINTS;
  score += 50 * wave + m;
  bonus.unshift([tr('wave', wave), `+${50 * wave}`]);
  if (m) bonus.push([tr('walls', Math.round((walls.length / wallsMax) * 100)), `+${m}`]);
  for (const b of fireballs) boom(b.x, b.y, '#ff8a1e');
  shots = [];
  fireballs = [];
  bomb = null;
  state = 'clear';
  shown = 0;
  clearTime = 0;
  leaving = 0;
  fanfare(fallen ? 'fanBoss' : 'fanWave', fallen ? 0.125 : 0.14);
}

const canConfirm = () => summaryReady(clearTime, bonus.length);

function confirmNextWave() {
  if (leaving || !canConfirm()) return;
  leaving = FADE;
  stopFanfare();
}

/** Il gioco resta qui, con la slitta che si muove, finché non si conferma */
function updateClear(dt) {
  clearTime += dt;
  flash -= dt;
  flyReindeer(dt);
  moveSled(dt);
  moveDrops(dt);
  moveParticles(dt);

  const ready = summaryRows(clearTime, bonus.length);
  if (ready > shown) {
    shown = ready;
    playSound(700 + ready * 150, 0.12, 'triangle');
  }
  if (fallen && clearTime < FIREWORKS_TIME && Math.random() < dt * 5) launchFirework();
  if (!leaving) return;
  leaving -= dt;
  if (leaving > 0) return;
  leaving = 0;
  if (fallen?.tier === KING) return win();
  nextWave();
  state = 'play';
  fade = FADE;
}

function launchFirework() {
  const x = view.left + 30 + Math.random() * (view.width - 60);
  boom(x, 50 + Math.random() * 180, pick(FIREWORKS));
}
