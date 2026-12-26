// Riepilogo tra un'ondata, o uno stage, e il successivo: le righe compaiono una alla volta, poi si conferma

// Tempi in secondi dall'inizio dello stacco
const FIRST_ROW = 0.3;
const ROW_DELAY = 0.5; // tra una riga e l'altra
const CONFIRM_DELAY = 0.3; // dopo l'ultima riga, prima di accettare la conferma
const FADE = 0.5; // dissolvenza verso la partita

const summaryRows = (time, count) => clamp(Math.floor((time - FIRST_ROW) / ROW_DELAY), 0, count);
const summaryReady = (time, count) => time > FIRST_ROW + count * ROW_DELAY + CONFIRM_DELAY;

/** rows: coppie [nome, valore]; leaving: la conferma è già arrivata; special accende il pannello d'oro */
function drawSummary({ time, y = 130, title, subtitle, rows, leaving, special = false }) {
  if (time < 0.25) return;
  drawPanel(28, y - 34, 264, 146, special);
  text(title, y - 6, special ? 20 : 19, '#ffd23f');
  text(subtitle, y + 13, 14, '#fff');
  rows.slice(0, summaryRows(time, rows.length)).forEach(([name, value], i) => {
    text(name, y + 37 + i * 18, 13, '#dbe4ff', 52, 'left');
    text(value, y + 37 + i * 18, 13, '#3fe08a', 268, 'right');
  });
  if (!summaryReady(time, rows.length) || leaving) return;
  text(trInput('proceed'), y + 101, 14, Math.floor(time * 2) % 2 ? '#fff' : '#9fb4ff');
}
