// Sfide: condividere il punteggio e ricevere quello di chi ci ha mandato il link
//
// Il link contiene solo gioco e punteggio, ?challenge=krampus-9754: niente server e nessun dato raccolto.
// Sul telefono si apre il menu di condivisione del sistema, altrove un pannello con i vari canali.

const SITE = 'https://cdefrancesco87.github.io/xmas-games-2026/';

const GAME_NAMES = 'krampus|runner|factory';
const query = new URLSearchParams(location.search);

/** Sfida ricevuta: { game, score }, oppure null */
function readChallenge() {
  const found = new RegExp(`^(${GAME_NAMES})-(\\d{1,7})$`).exec(
    query.get('challenge') || query.get('sfida') || '', // sfida: i primi link mandati
  );
  return found && Number(found[2]) > 0 ? { game: found[1], score: Number(found[2]) } : null;
}

const challenge = readChallenge();

/** Schermata da aprire: il gioco della sfida, quello del link diretto ?game=runner, oppure il menu */
function firstMode() {
  const direct = query.get('game');
  return challenge?.game || (GAME_NAMES.split('|').includes(direct) ? direct : 'menu');
}

/** L'indirizzo segue la schermata, così si può copiare: il punteggio c'è solo nel gioco della sfida */
function updateAddress() {
  let search = '';
  if (isChallenged()) search = `?challenge=${challenge.game}-${challenge.score}`;
  else if (mode !== 'menu') search = `?game=${mode}`;
  try {
    history.replaceState(null, '', location.pathname + search);
  } catch (e) {
    // Aprendo il file dal computer il browser può rifiutarsi: l'indirizzo resta com'è
  }
}

const isChallenged = () => challenge?.game === mode;

/** Riga sotto ai punti a fine partita: chi ha lanciato la sfida parla in prima persona */
function challengeOutcome(points) {
  return points > challenge.score ? tr('challengeWon') : tr('challengeLost', challenge.score);
}

// ----- Risultato da condividere -----

const gameState = () => (mode === 'krampus' ? state : games[mode]?.st);
const hasEnded = () => gameState() === 'over' || gameState() === 'won';

function currentResult() {
  const won = gameState() === 'won';
  const details = {
    krampus: () => (won ? `${tr('wave', wave)} · ${tr('kingBeaten')}` : tr('wave', wave)),
    runner: () => `${tr('stage', runnerGame.stage + 1)} · ${tr('gifts', runnerGame.gifts)}`,
    factory: () => `${tr('level', factoryGame.level())} · ${tr('toys', factoryGame.toysDone(), TOYS.length)}`,
  };
  return {
    game: mode,
    score: mode === 'krampus' ? score : games[mode].score,
    headline: won ? tr(`${mode}Won`)[0] : tr('myScore'),
    detail: details[mode](),
  };
}

function shareMessage({ game, score: points }) {
  const link = `${SITE}${language === 'en' ? 'en/' : ''}?challenge=${game}-${points}`;
  return { link, message: tr('challengeMessage', tr('names')[game], points) };
}

// La cartolina si prepara appena finisce la partita, così al tocco di solito è già pronta
let prepared = null; // { result, card }, dove card è la promessa del file

function prepareShare() {
  const result = currentResult();
  const name = `sfida-${result.game}-${result.score}.png`;
  const card = new Promise((resolve) => {
    drawShareCard(result).toBlob((blob) => resolve(blob && new File([blob], name, { type: 'image/png' })));
  });
  prepared = { result, card };
}

// ----- Pulsante e pannello -----

document.getElementById('stage').insertAdjacentHTML('beforeend', '<button id="btn-share" hidden></button>');
document.body.insertAdjacentHTML(
  'beforeend',
  `<dialog id="share">
    <img id="share-card" alt="" />
    <div>
      <h2 id="share-title"></h2>
      <textarea id="share-text" rows="5" readonly></textarea>
      <nav>
        <a id="share-whatsapp" target="_blank" rel="noopener">WhatsApp</a>
        <a id="share-facebook" target="_blank" rel="noopener">Facebook</a>
        <a id="share-telegram" target="_blank" rel="noopener">Telegram</a>
        <a id="share-email">Email</a>
        <button id="share-copy"></button>
        <a id="share-download"></a>
      </nav>
      <p id="share-hint"></p>
      <button id="share-close"></button>
    </div>
  </dialog>`,
);

const shareButton = document.getElementById('btn-share');
const shareDialog = document.getElementById('share');
let cardUrl = '';

// Fascia dello schermo attorno al pulsante: un tocco sbagliato di poco non deve far ricominciare la partita
const SHARE_ZONE = [166, 234];
const isNearShare = (y) => hasEnded() && y > SHARE_ZONE[0] && y < SHARE_ZONE[1];

const canRestart = () => (mode === 'krampus' ? wait : games[mode].wait) <= 0;

/** A ogni fotogramma: il pulsante compare poco dopo la fine, così non lo tocca chi stava ancora giocando */
function updateShareButton() {
  if (!hasEnded()) {
    shareButton.hidden = true;
    prepared = null;
    return;
  }
  if (!prepared) {
    shareButton.textContent = tr('challenge');
    prepareShare();
  }
  shareButton.hidden = !canRestart();
}

let sharing = false; // vero dal tocco alla chiusura del menu di sistema: un secondo tocco non conta

async function shareResult() {
  if (!hasEnded() || !prepared || sharing) return;
  sharing = true;
  const { result, card } = prepared;
  const file = await card;
  const { link, message } = shareMessage(result);
  const data = { files: [file], title: tr('arcade'), text: `${message}\n${link}` };
  let needsDialog = !TOUCH || !file || !navigator.canShare?.(data);
  if (!needsDialog) {
    try {
      await navigator.share(data);
    } catch (e) {
      needsDialog = e.name !== 'AbortError'; // annullare non è un errore
    }
  }
  sharing = false;
  if (needsDialog && !shareDialog.open) openShareDialog(result, file);
}

function openShareDialog(result, file) {
  const { link, message } = shareMessage(result);
  const full = `${message}\n${link}`;
  const element = (id) => document.getElementById(`share-${id}`);
  const encode = (params) => new URLSearchParams(params).toString().replace(/\+/g, '%20');

  element('title').textContent = tr('challenge');
  element('text').value = full;
  element('whatsapp').href = `https://wa.me/?${encode({ text: full })}`;
  element('facebook').href = `https://www.facebook.com/sharer/sharer.php?${encode({ u: link })}`;
  element('telegram').href = `https://t.me/share/url?${encode({ url: link, text: message })}`;
  element('email').href = `mailto:?${encode({ subject: `${tr('arcade')}: ${tr('beatMe')}`, body: full })}`;
  element('copy').textContent = tr('copyMessage');
  element('download').textContent = tr('downloadCard');
  element('hint').textContent = tr('instagramHint');
  element('close').textContent = tr('close');

  URL.revokeObjectURL(cardUrl);
  cardUrl = file ? URL.createObjectURL(file) : '';
  for (const id of ['card', 'download']) element(id).hidden = !file;
  if (file) {
    element('card').src = cardUrl;
    element('download').href = cardUrl;
    element('download').download = file.name;
  }
  if (!shareDialog.open) shareDialog.showModal();
}

async function copyShareText() {
  const field = document.getElementById('share-text');
  field.select();
  try {
    await navigator.clipboard.writeText(field.value);
  } catch (e) {
    if (!document.execCommand('copy')) return; // resta selezionato: si copia a mano
  }
  document.getElementById('share-copy').textContent = tr('copied');
}

// Il tocco sul pulsante non deve far ricominciare la partita
shareButton.addEventListener('pointerdown', (e) => e.stopPropagation());
shareButton.addEventListener('click', () => shareResult());
document.getElementById('share-copy').addEventListener('click', () => copyShareText());
document.getElementById('share-close').addEventListener('click', () => shareDialog.close());
// Un tocco fuori dal pannello lo chiude; i suoi margini interni contano come dentro
shareDialog.addEventListener('click', (e) => {
  if (e.target !== shareDialog) return;
  const { left, right, top, bottom } = shareDialog.getBoundingClientRect();
  if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) shareDialog.close();
});
