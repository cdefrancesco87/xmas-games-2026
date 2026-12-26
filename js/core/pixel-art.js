// Strumenti per disegnare sprite in pixel art via codice
//
// Ogni figura è fatta di poligoni a colori pieni su una griglia (di solito 100x100), poi pixel() la
// riduce alla risoluzione di gioco con bordi netti. Regole comuni: contorno scuro, tre toni, ombra a destra.

const INK = '#2a1020';

/** Tracciato SVG con riempimento e contorno facoltativi */
function shape(d, fill, width = 2.4, stroke = INK) {
  const p = new Path2D(d);
  if (fill) {
    g.fillStyle = fill;
    g.fill(p);
  }
  if (width) {
    g.lineWidth = width;
    g.strokeStyle = stroke;
    g.stroke(p);
  }
}

/** Poligono pieno con contorno: '10 20L30 40L...' */
function facet(points, fill, width = 1.8) {
  shape(`M${points}Z`, fill, width);
}

function oval(x, y, rx, ry, fill, width = 1.8, rot = 0) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, rot, 0, 7);
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (width) {
    g.lineWidth = width;
    g.strokeStyle = INK;
    g.stroke();
  }
}

function box(color, x, y, w, h) {
  g.fillStyle = color;
  g.fillRect(x, y, w, h);
}

/** Linea con bordo scuro, per pali e pattini */
function bar(d, width, color) {
  shape(d, null, width + 3);
  shape(d, null, width, color);
}

/** Disegna fn spostata e scalata */
function at(x, y, sx, sy, fn) {
  g.save();
  g.translate(x, y);
  g.scale(sx, sy);
  fn();
  g.restore();
}

/** Disegna fn e la sua copia specchiata su una larghezza data */
function both(fn, width = 100) {
  fn(1);
  at(width, 0, -1, 1, () => fn(-1));
}

/** Mescola due colori '#rrggbb': k = 0 dà a, k = 1 dà b */
function mix(a, b, k) {
  const channel = (hex, i) => parseInt(hex.slice(i, i + 2), 16);
  return `#${[1, 3, 5]
    .map((i) => Math.round(channel(a, i) * (1 - k) + channel(b, i) * k))
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('')}`;
}

/** Calcola il valore solo al primo uso */
function lazy(make) {
  let value;
  return () => (value ??= make());
}

/** Disegna fn su una tela a parte, un'unità per pixel; finish riceve la tela alla fine */
function offscreen(w, h, draw, finish) {
  const c = document.createElement('canvas');
  c.width = Math.round(w);
  c.height = Math.round(h);
  const main = g;
  g = c.getContext('2d', { willReadFrequently: Boolean(finish) });
  g.lineJoin = 'round';
  g.lineCap = 'round';
  draw();
  finish?.(c);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g = main;
  return c;
}

/**
 * Disegna a bassa risoluzione e rende pixel art: bordi netti e solo i colori pieni del disegno.
 * minCount: quante volte deve comparire un colore per essere tenuto.
 */
function pixel(w, h, draw, minCount = Math.max(3, (w * h) / 900)) {
  return offscreen(w, h, draw, (c) => {
    const image = g.getImageData(0, 0, c.width, c.height);
    snapColors(image.data, minCount);
    g.putImageData(image, 0, 0);
  });
}

function snapColors(p, minCount) {
  const count = new Map();
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] !== 255) continue;
    const k = (p[i] << 16) | (p[i + 1] << 8) | p[i + 2];
    count.set(k, (count.get(k) || 0) + 1);
  }
  const palette = [...count]
    .filter(([, n]) => n >= minCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 64)
    .map(([k]) => [k >> 16, (k >> 8) & 255, k & 255]);
  if (!palette.length) return;

  const nearest = new Map();
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] < 120) {
      p[i + 3] = 0;
      continue;
    }
    p[i + 3] = 255;
    const k = (p[i] << 16) | (p[i + 1] << 8) | p[i + 2];
    let color = nearest.get(k);
    if (!color) {
      let best = Infinity;
      for (const q of palette) {
        const d = (q[0] - p[i]) ** 2 + (q[1] - p[i + 1]) ** 2 + (q[2] - p[i + 2]) ** 2;
        if (d < best) {
          best = d;
          color = q;
        }
      }
      nearest.set(k, color);
    }
    [p[i], p[i + 1], p[i + 2]] = color;
  }
}
