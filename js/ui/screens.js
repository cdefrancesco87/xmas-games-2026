/** Asse di legno innevata con angoli di metallo; active la accende di rosso e oro. */
function drawWoodPanel(w, h, active) {
  const [wood, shade, seam] = active ? ['#5e2230', '#411421', '#7c3444'] : ['#2e2440', '#211930', '#41345a'];
  const [metal, metalShade] = active ? ['#f2b620', '#b87c08'] : ['#77809e', '#4b5270'];
  facet(`3 0L${w - 3} 0L${w} 6L${w} ${h - 6}L${w - 4} ${h}L4 ${h}L0 ${h - 6}L0 6`, wood);
  for (let y = 22; y < h - 8; y += 21) shape(`M2 ${y}L${w - 2} ${y}`, null, 1, seam);
  box(shade, 2, h - Math.min(20, h * 0.3), w - 4, Math.min(20, h * 0.3) - 2);
  both(() => {
    facet('0 -1L17 -1L11 6L7 6L7 12L-1 18', metal, 1.6);
    facet(`-1 ${h - 18}L7 ${h - 12}L7 ${h - 6}L11 ${h - 6}L17 ${h + 1}L0 ${h + 1}`, metalShade, 1.6);
  }, w);
  // Neve sul bordo, con qualche ghiacciolo
  let edge = `22 -3L${w * 0.35} -5L${w * 0.6} -3L${w - 20} -5L${w - 22} 2`;
  for (let x = w - 50, i = 0; x > 40; x -= 44, i++) edge += `L${x + 4} 3L${x} ${7 + (i % 3) * 2}L${x - 5} 3`;
  facet(`${edge}L24 2`, '#eef3ff', 1.4);
}

const panels = new Map();

function drawPanel(x, y, w, h, active = false) {
  const key = [w, h, active].join();
  if (!panels.has(key)) {
    panels.set(
      key,
      pixel(w + 8, h + 14, () => at(4, 8, 1, 1, () => drawWoodPanel(w, h, active)), 4),
    );
  }
  drawSprite(panels.get(key), x - 4, y - 8);
}

/** Schermata iniziale di un gioco: hero disegna le figure al centro, hints sono tre righe. */
function home({ title, motto, hints, record, hero, background = homeBackground }) {
  drawBackdrop(background);
  cover('rgba(6,5,20,.35)');
  drawFlakes();
  title.forEach((line, i) => gothic(line, 62 + i * 42, title.length > 1 ? 44 : 48));
  hero();
  text(motto, 222, 15, '#ffd23f');
  drawPanel(16, 238, 288, 78, isChallenged());
  if (isChallenged()) {
    const [title, points, question] = tr('challengeReceived', challenge.score);
    text(title, 261, 17, '#ffd23f');
    text(points, 283, 18, '#fff');
    text(question, 303, 13, '#ffd9b8');
  } else {
    hints.forEach((hint, i) => text(hint, 262 + i * 19, 12, '#dbe4ff'));
  }
  const blink = Math.floor(Date.now() / 500) % 2;
  text(trInput('start'), 341, 16, blink ? '#fff' : '#9fb4ff');
  text(tr('record', record), 363, 13, '#ffd23f');
  text(trInput('howTo'), 389, 13, '#cdd9ff');
}

/** message, la riga sotto al titolo, c'è solo quando si vince. Tra record e "riprova" sta il pulsante della sfida. */
function endScreen(title, points, record, message) {
  cover('rgba(5,7,20,.72)');
  drawPanel(28, 70, 264, 210, Boolean(message));
  text(title, message ? 98 : 106, 20, message ? '#ffd23f' : '#ff6a72');
  if (message) text(message, 117, 12, '#fff');
  text(tr('points', points), 144, 20, '#fff');
  const isRecord = points >= record && points > 0;
  const outcome = isRecord ? tr('newRecord') : tr('record', record);
  text(isChallenged() ? challengeOutcome(points) : outcome, 165, 14, '#ffd23f');
  text(trInput(message ? 'replay' : 'retry'), 247, 14, '#fff');
  text(trInput('toMenu'), 268, 11, '#cdd9ff');
}

function winScreen(key, points, record) {
  const [title, message] = tr(key);
  endScreen(title, points, record, message);
}

function drawPause() {
  cover('rgba(5,7,20,.55)');
  text(tr('pause'), 205, 30, '#fff');
}

/** Pausa e fine partita di corsa e fabbrica */
function overlay(game) {
  if (game.st === 'pause') drawPause();
  if (game.st === 'over') endScreen(tr(game.lost), game.score, game.best);
  if (game.st === 'won') winScreen(game.victory, game.score, game.best);
}
