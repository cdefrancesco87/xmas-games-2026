// La Notte dei Krampus: colpi di fila e moltiplicatore

// Ogni Krampus vale uguale: a fare la differenza è il moltiplicatore
const FOE_POINTS = 30;

// Combo: colpi a segno di fila -> moltiplicatore
const COMBO = [
  [50, 6],
  [30, 5],
  [20, 4],
  [10, 3],
  [5, 2],
];

let combo = 0;

const mult = () => (COMBO.find((c) => combo >= c[0]) || [0, 1])[1];

function good(sh, pts) {
  sh.hit = 1;
  if (charge < BOMB_HITS && ++charge === BOMB_HITS) playSound(400, 0.6, 'triangle', 1600);
  const m = mult();
  combo++;
  if (mult() > m) playSound(800 + mult() * 150, 0.25, 'square', 2000);
  score += pts * mult();
}
