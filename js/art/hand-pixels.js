// Strumenti per i disegni fatti un pixel alla volta, senza passare dai poligoni di pixel-art.js
//
// I volumi si leggono con cinque toni, dalla luce all'ombra, e con il retino (pixel alternati) tra un tono e l'altro.

const DARK = '#1a0c14';
const STEEL = ['#8d95b4', '#69708f', '#4d536f', '#383d55', '#272a3d'];
const COPPER = ['#e6a06a', '#b9713f', '#8a4e2b', '#5f331d', '#3d2013'];
const IRON = ['#6a6076', '#4c4458', '#393245', '#292333', '#1c1825'];

/** Colore di ogni lettera nei disegni a griglia; il punto è trasparente */
const LETTERS = {
  K: DARK,
  G: '#2f8f4e',
  g: '#1d6336',
  L: '#5cc47c',
  R: '#c2222f',
  r: '#8a1526',
  P: '#ee7a6a',
  S: '#f0b48c',
  s: '#c98560',
  W: '#f4f6fb',
  w: '#b4c2de',
  Y: '#f2b620',
  y: '#b87c08',
  B: '#7a4c28',
  b: '#4a2a12',
  M: '#9aa1bd',
  m: '#5c6283',
  N: '#cfd5e6',
  T: '#8fe3ff',
};

const dot = (color, x, y, w = 1, h = 1) => box(color, Math.round(x), Math.round(y), w, h);

/** Disegna una griglia di lettere; colors può cambiare il colore di alcune */
function stamp(rows, x, y, colors = LETTERS) {
  rows.forEach((row, j) =>
    [...row].forEach((letter, i) => {
      if (colors[letter]) dot(colors[letter], x + i, y + j);
    }),
  );
}

/** Bordo scuro attorno a un rettangolo, con gli angoli smussati */
function outline(x, y, w, h) {
  dot(DARK, x - 1, y, 1, h);
  dot(DARK, x + w, y, 1, h);
  dot(DARK, x, y - 1, w, 1);
  dot(DARK, x, y + h, w, 1);
}

/** Cilindro in piedi, o sdraiato se upright è falso */
function tube(x, y, w, h, tones, upright = true) {
  const curve = [2, 1, 0, 0, 1, 1, 2, 2, 3, 3, 4]; // tono lungo la larghezza
  const across = upright ? w : h;
  const along = upright ? h : w;
  for (let a = 0; a < across; a++) {
    const position = (a / across) * (curve.length - 1);
    const step = Math.floor(position);
    for (let b = 0; b < along; b++) {
      const next = position - step > ((a + b) % 2 ? 0.35 : 0.75);
      dot(tones[curve[step + (next ? 1 : 0)]], x + (upright ? a : b), y + (upright ? b : a));
    }
  }
  outline(x, y, w, h);
}

/** Fascetta che stringe un tubo */
function band(x, y, w, tones) {
  tube(x, y, w, 5, tones);
  dot(tones[0], x + 2, y, w - 6, 1);
}

/** Lamiera con la luce in alto a sinistra */
function plate(x, y, w, h, tones) {
  dot(tones[2], x, y, w, h);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const depth = (j / h) * 0.75 + (i / w) * 0.35;
      const odd = (i + j) % 2;
      if ((depth > 0.72 && odd) || (depth > 0.95 && i % 2)) dot(tones[3], x + i, y + j);
      if (depth < 0.2 && !odd) dot(tones[1], x + i, y + j);
    }
  }
  dot(tones[1], x, y, w, 1);
  dot(tones[1], x, y, 1, h);
  dot(tones[4], x, y + h - 1, w, 1);
  dot(tones[4], x + w - 1, y, 1, h);
  outline(x, y, w, h);
}

function rivet(x, y, tones) {
  dot(tones[0], x, y);
  dot(tones[1], x + 1, y);
  dot(tones[3], x, y + 1);
  dot(tones[4], x + 1, y + 1);
}

/** Cerchio pieno; color può essere una funzione della posizione dal centro */
function disc(cx, cy, r, color) {
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      if (x * x + y * y > r * r + r * 0.6) continue;
      dot(typeof color === 'function' ? color(x, y) : color, cx + x, cy + y);
    }
  }
}

/** Ingranaggio a raggi, ruotato di turn radianti */
function gear(cx, cy, r, teeth, turn, tones) {
  const solid = (x, y) => {
    const distance = Math.hypot(x, y);
    const angle = Math.atan2(y, x) + turn;
    if (distance < r * 0.2 || distance > r) return false;
    if (distance > r - 3) return Math.cos(angle * teeth) > -0.1;
    if (distance < r - 6 && distance > r * 0.42) return Math.abs(Math.sin(angle * 2)) < 0.42;
    return true;
  };
  const tone = (x, y) => {
    const light = (-x - y) / r;
    const distance = Math.hypot(x, y);
    if (Math.abs(light - 0.05) < 0.15 && (x + y) % 2) return tones[2];
    if (distance > r - 6 && distance < r - 4.6) return tones[3];
    if (light > 0.55) return tones[0];
    if (light > 0.05) return tones[1];
    return light > -0.6 ? tones[2] : tones[3];
  };
  for (let y = -r - 1; y <= r + 1; y++) {
    for (let x = -r - 1; x <= r + 1; x++) {
      if (solid(x, y)) dot(tone(x, y), cx + x, cy + y);
      else if (solid(x + 1, y) || solid(x - 1, y) || solid(x, y + 1) || solid(x, y - 1)) {
        dot(DARK, cx + x, cy + y);
      }
    }
  }
}
