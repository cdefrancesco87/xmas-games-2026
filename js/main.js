// Avvio, cambio di gioco e ciclo principale

const DEMOS = { krampus: KRAMPUS_DEMOS, runner: RUNNER_DEMOS, factory: FACTORY_DEMOS };
const games = { runner: runnerGame, factory: factoryGame };

// Pulsanti a schermo visibili in ogni gioco
const PADS = {
  menu: [],
  krampus: ['l', 'r', 'b', 'f'],
  runner: ['u', 'l', 'd', 'r'],
  factory: ['l', 'd', 'r', 'u', 'f'],
};

let mode = 'menu';

const playing = () => (mode === 'krampus' ? state : games[mode]?.st) === 'play';

/** Tra un'ondata e l'altra la slitta si muove ancora */
const canDrag = () => playing() || (mode === 'krampus' && state === 'clear');

function setMode(next) {
  saveRecords(); // chi esce a metà partita non perde il record
  drag = null;
  stopFanfare();
  songKey = '';
  fade = 0;
  mode = next;
  updateAddress();
  tutorial = null;
  releaseKeys();
  if (mode === 'krampus') {
    state = 'title';
    wait = 0;
  } else if (games[mode]) {
    games[mode].st = 'ready';
  }

  const pad = document.getElementById('pad');
  pad.className = mode;
  for (const button of pad.children) button.hidden = !PADS[mode].includes(button.dataset.key);
  for (const id of ['btn-menu', 'btn-pause']) document.getElementById(id).hidden = mode === 'menu';
  document.getElementById('btn-language').hidden = mode !== 'menu';
  document.getElementById('credits').hidden = mode !== 'menu';
  document.getElementById('pad-up').textContent = mode === 'factory' ? '⟳' : '▲';
  document.getElementById('pad-action').textContent = mode === 'factory' ? '⤓' : '🎁';
  fit();
  checkUpdate();
}

const atHome = () => (mode === 'krampus' ? state === 'title' : games[mode]?.st === 'ready');

function launch() {
  if (mode === 'krampus') newGame();
  else games[mode].reset();
}

function press(key) {
  audio();
  if (mode === 'menu') return pressMenu(key);
  if (tutorial) return pressTutorial(key);
  // La prima volta, o su richiesta, le regole vengono prima della partita
  if (atHome() && (key === 'h' || !tutorialSeen())) return openTutorial();
  if (key === 'h') return;
  if (mode === 'krampus' && state === 'title') return launch();
  if (mode === 'krampus') return key === 'b' || key === 'd' ? fireBomb() : start(key);
  const game = games[mode];
  if (game.st === 'play') game.key(key);
  else if (game.st === 'pause') game.st = 'play';
  else if (game.st === 'clear') {
    if (key === 'f') game.confirm();
  } else if ((key === 'f' || game.st === 'ready') && game.wait <= 0) launch();
}

function pause() {
  const toggled = { play: 'pause', pause: 'play' };
  if (mode === 'krampus') pauseKrampus();
  else if (games[mode]) games[mode].st = toggled[games[mode].st] || games[mode].st;
}

/** Mette in pausa se la partita sta andando avanti da sola: finestra persa o schermo spento */
function interrupt() {
  releaseKeys();
  if (playing() || (mode === 'krampus' && state === 'clear' && leaving > 0)) pause();
  // Nella corsa si torna al riepilogo: lo stage nuovo non deve partire senza nessuno ai comandi
  if (mode === 'runner' && runnerGame.st === 'clear') runnerGame.rest.leaving = 0;
}

function saveRecord(game) {
  if (game.score <= game.best) return;
  game.best = game.score;
  save(game.id, game.best);
}

function saveRecords() {
  saveBest();
  Object.values(games).forEach(saveRecord);
}

/** Fine partita di corsa e fabbrica: 'over' o 'won' */
function end(game, result = 'over') {
  game.st = result;
  game.wait = 0.8;
  saveRecord(game);
  if (result === 'over') playSound(300, 0.8, 'sawtooth', 50);
}

let lastFrame = performance.now();

function loop(now) {
  const dt = Math.min(0.033, (now - lastFrame) / 1000);
  lastFrame = now;
  startFrame();

  if (tutorial) {
    moveFlakes(dt);
    updateTutorial(dt);
    drawTutorial();
  } else if (mode === 'krampus') {
    update(dt);
    draw();
  } else {
    moveFlakes(dt);
    const game = games[mode];
    if (game) {
      game.wait -= dt;
      if (game.st === 'play') game.update(dt);
      if (game.st === 'clear') game.updateRest(dt);
      game.draw();
    } else {
      drawMenu();
    }
  }
  updateShareButton();
  requestAnimationFrame(loop);
}

applyLanguage();
setMode(firstMode());
requestAnimationFrame(loop);
