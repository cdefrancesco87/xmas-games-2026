// Tastiera, pulsanti a schermo e gesti

// I comandi arrivano come lettere: l r u d (direzioni), f (azione), b (bomba), h (regole)
const KEYBOARD = {
  ArrowLeft: 'l',
  KeyA: 'l',
  ArrowRight: 'r',
  KeyD: 'r',
  ArrowUp: 'u',
  KeyW: 'u',
  ArrowDown: 'd',
  KeyS: 'd',
  Space: 'f',
  Enter: 'f',
  KeyB: 'b',
  KeyH: 'h',
};

const SHORTCUTS = {
  KeyM: () => switchMusic(),
  KeyP: () => pause(),
  KeyL: () => mode === 'menu' && switchLanguage(),
  KeyC: () => shareResult(),
  Escape: () => (tutorial ? closeTutorial() : setMode('menu')),
};

const releaseKeys = () => {
  for (const k in keys) keys[k] = 0;
};

const showMusicState = () => {
  document.getElementById('btn-music').style.opacity = muted ? 0.4 : 1;
};
showMusicState();

function switchMusic() {
  audio();
  toggleMusic();
  showMusicState();
}

// ----- Tastiera -----

addEventListener('keydown', (e) => {
  if (shareDialog.open) return; // nel pannello valgono i tasti normali del browser
  if (e.ctrlKey || e.metaKey || e.altKey) return; // scorciatoie del browser, come copia e segnalibro
  // Un pulsante o un link raggiunto con Tab si attiva con Invio e Spazio
  if (['Enter', 'Space'].includes(e.code) && document.activeElement?.matches('button, a')) return;
  if (SHORTCUTS[e.code]) return SHORTCUTS[e.code]();
  const key = KEYBOARD[e.code];
  if (!key) return;
  e.preventDefault();
  document.activeElement?.blur();
  keys[key] = 1;
  if (!e.repeat) press(key);
});

addEventListener('keyup', (e) => {
  keys[KEYBOARD[e.code]] = 0;
});

// ----- Interruzioni -----

addEventListener('blur', () => interrupt());
addEventListener('pagehide', () => saveRecords());

// Sul telefono cambiare app o spegnere lo schermo non sempre manda 'blur'
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    interrupt();
    saveRecords();
    audioCtx?.suspend();
  } else if (audioCtx) {
    audio();
  }
});

// Con le dita il browser permette l'audio solo al rilascio, non alla pressione
for (const type of ['pointerup', 'touchend', 'click']) addEventListener(type, () => audio(), true);

// ----- Pulsanti a schermo -----

// Dopo un clic il pulsante non resta attivo, altrimenti Spazio lo premerebbe di nuovo invece di giocare.
// In cattura, cioè prima del pulsante: il pannello della sfida, chiudendosi, riattiva ciò che era attivo all'apertura.
function forgetClicked(e) {
  if (e.detail > 0 && !shareDialog.open) document.activeElement?.blur();
}
document.addEventListener('click', forgetClicked, true);

document.getElementById('btn-menu').addEventListener('click', () => setMode('menu'));
document.getElementById('btn-language').addEventListener('click', () => switchLanguage());
document.getElementById('btn-pause').addEventListener('click', () => pause());
document.getElementById('btn-music').addEventListener('click', switchMusic);

for (const button of document.querySelectorAll('#pad button')) {
  const { key } = button.dataset;
  button.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    keys[key] = 1;
    press(key);
  });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) {
    button.addEventListener(type, () => {
      keys[key] = 0;
    });
  }
}

// ----- Gesti sull'area di gioco -----

const stage = document.getElementById('stage');
let drag = null;

/** Cosa fa il dito in ogni gioco: start quando tocca, move quando scorre, end quando si alza. */
const GESTURES = {
  krampus: {
    start() {
      keys.drag = 1;
    },
    move(dx, dy, e) {
      sledX = Math.max(0, Math.min(W - 32, sledX + (dx / drag.scale) * 1.4));
      drag.x = e.clientX;
    },
    end() {
      keys.drag = 0;
    },
  },

  // Un gesto, un comando: per ripeterlo basta continuare a scorrere
  runner: {
    move(dx, dy, e) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return;
      if (Math.abs(dx) > Math.abs(dy)) runnerGame.key(dx > 0 ? 'r' : 'l');
      else runnerGame.key(dy > 0 ? 'd' : 'u');
      drag.x = e.clientX;
      drag.y = e.clientY;
    },
  },

  factory: {
    move(dx, dy, e) {
      const cell = factoryGame.C * drag.scale;
      if (Math.abs(dx) >= cell && Math.abs(dx) > Math.abs(dy)) {
        for (let n = Math.floor(Math.abs(dx) / cell); n > 0; n--) {
          factoryGame.move(Math.sign(dx));
          drag.x += Math.sign(dx) * cell;
        }
        drag.y = e.clientY;
      } else if (dy >= cell && performance.now() - drag.time > 250) {
        const { p } = factoryGame;
        if (factoryGame.fits(p.m, p.x, p.y + 1)) p.y++;
        drag.y += cell;
        drag.x = e.clientX;
      }
    },
    end(e) {
      if (!playing() || e.type !== 'pointerup' || performance.now() - drag.time > 300) return;
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      if (dy > 50 && dy > Math.abs(dx)) factoryGame.key('f');
      else if (!drag.moved) factoryGame.key('u');
    },
  },
};

stage.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  audio();
  const box = canvas.getBoundingClientRect();
  const y = ((e.clientY - box.top) * H) / box.height;
  if (mode === 'menu') return tapMenu(y);
  if (tutorial) return tapTutorial(y);
  if (atHome()) return press(y > 374 ? 'h' : 'f');
  if (isNearShare(y)) return;
  if (!canDrag()) return press('f');
  if (state === 'clear' && mode === 'krampus') press('f'); // conferma l'ondata, e il dito può già guidare
  if (drag) return; // un secondo dito non ruba il controllo al primo
  try {
    stage.setPointerCapture(e.pointerId);
  } catch {
    // Il dito si è già alzato: il gesto finisce da solo
  }
  drag = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    startX: e.clientX,
    startY: e.clientY,
    time: performance.now(),
    moved: false,
    scale: box.height / H,
  };
  GESTURES[mode].start?.();
});

stage.addEventListener('pointermove', (e) => {
  if (e.pointerId !== drag?.id || !canDrag()) return;
  if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 10) drag.moved = true;
  GESTURES[mode].move(e.clientX - drag.x, e.clientY - drag.y, e);
});

function lift(e) {
  if (e.pointerId !== drag?.id) return;
  GESTURES[mode]?.end?.(e);
  drag = null;
}

// Sulla finestra: il rilascio arriva anche se il dito è uscito dall'area di gioco
addEventListener('pointerup', lift);
addEventListener('pointercancel', lift);
