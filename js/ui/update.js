// Aggiornamento automatico: se online c'è una versione più nuova la pagina si ricarica da sola
//
// La versione è la data dei file (Last-Modified), che GitHub Pages cambia a ogni pubblicazione: non c'è nessun
// numero da aggiornare a mano. Si ricarica solo nel menu o nella schermata iniziale di un gioco, mai in partita.

const CHECK_EVERY = 60 * 1000;
const CACHE_TIME = 10 * 60 * 1000; // per quanto GitHub Pages lascia i file nella memoria del browser

const isPublicSite = location.hostname === new URL(SITE).hostname;
const pageVersion = Date.parse(document.lastModified);
let newVersion = 0; // versione da caricare appena possibile
let lastCheck = 0;
let updating = false;

/** Dopo un ricaricamento a mano la pagina può essere nuova ma gli script ancora quelli vecchi in memoria */
function findStaleFiles() {
  const previous = load('versione');
  const isRecent = Date.now() - load('visita') < CACHE_TIME;
  if (previous && pageVersion > previous && isRecent) newVersion = pageVersion;
  save('versione', pageVersion);
  save('visita', Date.now());
}

async function checkUpdate() {
  if (!isPublicSite || document.hidden) return;
  if (!newVersion && Date.now() - lastCheck > CHECK_EVERY) {
    lastCheck = Date.now();
    try {
      const address = `${location.pathname}?check=${lastCheck}`;
      const response = await fetch(address, { method: 'HEAD', cache: 'no-store' });
      const online = Date.parse(response.headers.get('last-modified'));
      if (response.ok && online > pageVersion) newVersion = online;
    } catch (e) {
      // Senza rete si continua a giocare con la versione che c'è
    }
  }
  applyUpdate();
}

const canReload = () => (mode === 'menu' || atHome()) && !tutorial && !shareDialog.open;

async function applyUpdate() {
  if (!newVersion || updating || !canReload()) return;
  // Una volta sola per versione: se la rete ne dà ancora una vecchia non si continua a ricaricare
  const tried = (sessionStorage.getItem('versioni') || '').split(' ');
  if (tried.includes(`${newVersion}`)) {
    newVersion = 0;
    return;
  }
  updating = true;
  const files = [...document.querySelectorAll('script[src], link[rel="stylesheet"]')];
  const results = await Promise.allSettled(
    files.map((file) => fetch(file.src || file.href, { cache: 'reload' })),
  );
  updating = false;
  // Se la rete è caduta nel frattempo si resta su questa versione e si riprova al prossimo controllo
  if (!results.every((result) => result.value?.ok)) return;
  if (!canReload()) return; // nel frattempo è cominciata una partita: se ne riparla al ritorno nel menu
  sessionStorage.setItem('versioni', [...tried, newVersion].join(' '));
  save('versione', newVersion); // i file sono già stati riscaricati
  location.reload();
}

if (isPublicSite) {
  findStaleFiles();
  document.addEventListener('visibilitychange', () => checkUpdate());
  setInterval(() => checkUpdate(), CHECK_EVERY);
}
