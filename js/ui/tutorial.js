// Regole del gioco in diapositive animate
//
// DEMOS[gioco] è un elenco di scene, nello stesso ordine di tr('slides')[gioco]. Ogni scena ha una durata e
// draw(time): disegna in coordinate di gioco, e si vede il riquadro x 16-304, y 210-400.

const DEMO = { x: 16, y: 50, w: 288, h: 190, top: 210 };

let tutorial = null; // { index, time } mentre le regole sono aperte

const tutorialKey = () => `regole-${mode}`;
const tutorialSeen = () => load(tutorialKey()) > 0;

function openTutorial() {
  tutorial = { index: 0, time: 0 };
  showSlide(0);
}

function showSlide(index) {
  tutorial.index = index;
  tutorial.time = 0;
  DEMOS[mode][index].reset?.();
}

/** Alla fine, o se si salta, comincia la partita */
function closeTutorial() {
  save(tutorialKey(), 1);
  tutorial = null;
  launch();
}

function pressTutorial(key) {
  playSound(key === 'l' ? 300 : 420, 0.06, 'triangle');
  if (key === 'l') showSlide(Math.max(0, tutorial.index - 1));
  else if (tutorial.index < DEMOS[mode].length - 1) showSlide(tutorial.index + 1);
  else closeTutorial();
}

/** y in coordinate di gioco: in basso c'è "Salta" */
const tapTutorial = (y) => (y > 376 ? closeTutorial() : pressTutorial('f'));

function updateTutorial(dt) {
  const demo = DEMOS[mode][tutorial.index];
  tutorial.time += dt;
  if (tutorial.time >= demo.length) {
    tutorial.time = 0;
    demo.reset?.();
  }
  // Le scene riusano le regole vere del gioco, ma senza suoni
  quiet = true;
  demo.update?.(dt, tutorial.time);
  quiet = false;
}

function drawTutorial() {
  const demos = DEMOS[mode];
  const slide = tr('slides')[mode][tutorial.index];
  drawBackdrop(homeBackground);
  cover('rgba(6,5,20,.55)');
  drawFlakes();
  text(tr('names')[mode], 32, 17, '#cdd9ff');

  const { x, y, w, h, top } = DEMO;
  const frame = `M${x} ${y}L${x + w} ${y}L${x + w} ${y + h}L${x} ${y + h}Z`;
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.translate(0, y - top);
  demos[tutorial.index].draw(tutorial.time);
  g.restore();
  shape(frame, null, 7, INK);
  shape(frame, null, 3.4, '#f2b620');

  drawPanel(16, 258, 288, 76);
  text(slide.title, 281, 17, '#ffd23f');
  const lines = Array.isArray(slide.lines[0]) ? slide.lines[TOUCH ? 1 : 0] : slide.lines;
  lines.forEach((line, i) => text(line, 302 + i * 18, 12, '#fff'));

  demos.forEach((_, i) => {
    const dot = W / 2 + (i - (demos.length - 1) / 2) * 14;
    box(INK, dot - 4, 344, 8, 8);
    box(i === tutorial.index ? '#ffd23f' : '#77809e', dot - 3, 345, 6, 6);
  });
  text(trInput('nextSlide'), 371, 13, '#fff');
  if (TOUCH) text(tr('skip'), 392, 13, '#9fb4ff');
}

/** Tasto o gesto mostrato sopra la scena nel momento in cui serve */
function drawCue(arrow, keyName = arrow) {
  const label = TOUCH ? tr('swipe', arrow) : keyName;
  const w = label.length > 1 ? 84 : 30;
  facet(`${160 - w / 2} 220L${160 + w / 2} 220L${160 + w / 2} 246L${160 - w / 2} 246`, '#f4f6fb', 3);
  box('#b4c2de', 160 - w / 2 + 1, 241, w - 2, 4);
  g.font = `22px ${TEXT_FONT}`;
  g.textAlign = 'center';
  g.fillStyle = '#2a1020';
  g.fillText(label, 160, 238);
}
