const MENU_ITEMS = ['krampus', 'runner', 'factory'];
const MENU_TOP = 105;
const MENU_STEP = 88;

/** Re Krampus respira e ogni tanto sputa fuoco */
const drawKrampusIcon = (y) => drawBoss(KING, 55, y + 37, 66, Date.now() % 4000 < 500);

const MENU_SANTA = pixel(62, 55, () => at(1, 3, 0.61, 0.6, () => drawSantaSide(false)));

/** La slitta sobbalza */
function drawSledIcon(y) {
  drawSprite(MENU_SANTA, 25, y + 7 + [0, -1, -2, -1][Math.floor(Date.now() / 140) % 4]);
}

// Pezzi nella cassa: [colonna, riga, colore]. Quello che scende (rosso) riempie il buco.
const ICON_PILE = [
  [0, 3, 1],
  [1, 3, 1],
  [3, 3, 3],
  [4, 3, 3],
  [0, 4, 1],
  [1, 4, 4],
  [2, 4, 4],
  [3, 4, 4],
  [4, 4, 2],
];
const ICON_PIECE = [
  [1, 0],
  [2, 0],
  [3, 0],
  [2, 1],
];

/** Un pezzo scende a scatti e completa due righe: lampeggiano, spariscono, e quello che resta cade */
function drawFactoryIcon(y) {
  const time = (Date.now() / 450) % 8;
  const place = (col, row, color) => drawSprite(SMALL_BLOCKS[color], 24 + col * 13, y - 3 + row * 13);
  if (time < 4) {
    const drop = Math.min(2, Math.floor(time));
    for (const tile of ICON_PILE) place(...tile);
    for (const [col, row] of ICON_PIECE) place(col, row + drop, 0);
    if (time > 2.6 && Math.floor(time * 5) % 2) box('rgba(255,255,255,.85)', 24, y - 3 + 39, 65, 26);
    return;
  }
  // Della parte rossa resta solo la barra, che scende sul fondo
  const row = Math.min(4, 2 + Math.floor((time - 4) * 2.5));
  for (const col of [1, 2, 3]) place(col, row, 0);
}

const MENU_ICONS = [drawKrampusIcon, drawSledIcon, drawFactoryIcon];

let selected = 0;

function drawMenu() {
  drawBackdrop(homeBackground);
  cover('rgba(6,5,20,.35)');
  drawFlakes();
  gothic(tr('arcade'), 72, 56);
  MENU_ITEMS.forEach((game, i) => {
    const y = MENU_TOP + i * MENU_STEP;
    const active = i === selected;
    drawPanel(13, y, 294, 66, active);
    MENU_ICONS[i](y);
    text(tr('names')[game], y + 33, 17, active ? '#ffd23f' : '#fff', 102, 'left');
    text(tr('summaries')[game], y + 52, 12, '#cdd9ff', 102, 'left');
  });
  text(trInput('menuHint'), 364, 13, '#fff');
}

function pressMenu(key) {
  const count = MENU_ITEMS.length;
  if (key === 'u') selected = (selected + count - 1) % count;
  else if (key === 'd') selected = (selected + 1) % count;
  else if (key === 'f') setMode(MENU_ITEMS[selected]);
}

/** y in coordinate di gioco */
function tapMenu(y) {
  const i = Math.floor((y - MENU_TOP + 8) / MENU_STEP);
  if (!MENU_ITEMS[i]) return;
  selected = i;
  setMode(MENU_ITEMS[i]);
}
