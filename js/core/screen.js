// Tela di gioco e disegno di base
//
// Il campo di gioco è sempre 320x400 unità, al centro. Su schermi larghi la tela mostra altra scena ai lati:
// view dice quali x sono visibili, da view.left (negativo) a view.right.

const canvas = document.getElementById('screen');
const W = 320;
const H = 400;
const TOUCH = matchMedia('(pointer:coarse)').matches;

let g = canvas.getContext('2d');

const keys = {};

const view = { left: 0, right: W, width: W };
const PIXELS = 3; // pixel della tela per ogni unità di gioco
const MAX_WIDTH = 1400;
const BUTTONS_WIDTH = 200; // margine, in pixel dello schermo, che serve per mettere i pulsanti ai lati

function fit() {
  const margin = (innerWidth - (innerHeight * W) / H) / 2;
  document.body.classList.toggle('wide', margin >= BUTTONS_WIDTH);

  const area = document.getElementById('stage').getBoundingClientRect();
  if (!area.width || !area.height) return;
  const side = Math.ceil((Math.min(MAX_WIDTH, (area.width / area.height) * H) - W) / 2);
  view.left = -Math.max(0, side);
  view.right = W - view.left;
  view.width = view.right - view.left;
  if (canvas.width !== view.width * PIXELS) canvas.width = view.width * PIXELS;
  const scale = side > 0 ? area.height / H : Math.min(area.width / W, area.height / H);
  canvas.style.width = `${view.width * scale}px`;
  canvas.style.height = `${H * scale}px`;
  // Il CSS usa questa misura per allineare la firma alla tela
  document.documentElement.style.setProperty('--unit', `${scale}px`);
}

addEventListener('resize', fit);
fit();

function startFrame() {
  g.setTransform(PIXELS, 0, 0, PIXELS, -view.left * PIXELS, 0);
  g.imageSmoothingEnabled = false;
}

const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

const drawSprite = (c, x, y) => g.drawImage(c, Math.round(x), Math.round(y));

function cover(color) {
  g.fillStyle = color;
  g.fillRect(view.left, 0, view.width, H);
}

/** Sfondo al centro e, ai lati, la sua versione da ripetere: specchiata una volta sì e una no, così i bordi combaciano */
function drawBackdrop({ image, tile }) {
  drawSprite(image(), 0, 0);
  for (let n = 1; n * W < view.right; n++) {
    for (const slot of [n, -n]) {
      if (n % 2) at((slot + 1) * W, 0, -1, 1, () => g.drawImage(tile(), 0, 0));
      else g.drawImage(tile(), slot * W, 0);
    }
  }
}

function glow(x, y, r, col) {
  const q = g.createRadialGradient(x, y, 0, x, y, r);
  q.addColorStop(0, col);
  q.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = q;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}

// ----- Testi -----

const TEXT_FONT = '"Jersey 10", monospace';
const TITLE_FONT = '"Jacquard 24", serif';

for (const font of [TEXT_FONT, TITLE_FONT]) document.fonts.load(`20px ${font}`);

function text(t, y, size, col, x = W / 2, align = 'center') {
  g.font = `${size * 1.35}px ${TEXT_FONT}`;
  g.textAlign = align;
  g.lineJoin = 'round';
  g.lineWidth = Math.min(3, size / 6 + 0.5);
  g.strokeStyle = '#150818';
  g.strokeText(t, x, y);
  g.fillStyle = col;
  g.fillText(t, x, y);
}

/** Titolo gotico dorato con ombra rossa */
function gothic(t, y, size) {
  g.font = `${size}px ${TITLE_FONT}`;
  g.textAlign = 'center';
  g.lineJoin = 'round';
  g.lineWidth = size / 6;
  g.strokeStyle = '#150818';
  g.strokeText(t, W / 2, y + 2);
  g.fillStyle = '#a51c2a';
  g.fillText(t, W / 2, y + 2);
  g.fillStyle = '#ffd23f';
  g.fillText(t, W / 2, y);
}

// ----- Neve che cade su tutte le schermate -----

// x va da 0 a 1 sulla larghezza visibile; su schermi larghi se ne disegnano di più
const FLAKES_PER_FIELD = 90;
const flakes = Array.from({ length: Math.ceil((FLAKES_PER_FIELD * MAX_WIDTH) / W) }, () => ({
  x: Math.random(),
  y: Math.random() * H,
  v: 6 + Math.random() * 22,
  s: Math.random() < 0.2 ? 2 : 1,
}));

function moveFlakes(dt) {
  for (const f of flakes) {
    f.y += f.v * dt;
    f.x += (Math.sin(f.y / 30) * 0.2) / view.width;
    if (f.y > H) {
      f.y = 0;
      f.x = Math.random();
    }
  }
}

function drawFlakes() {
  const count = Math.round((FLAKES_PER_FIELD * view.width) / W);
  for (const f of flakes.slice(0, count)) {
    g.fillStyle = f.s > 1 ? '#fff' : 'rgba(205,218,250,.7)';
    g.fillRect(Math.round(view.left + f.x * view.width), Math.round(f.y), f.s, f.s);
  }
}
