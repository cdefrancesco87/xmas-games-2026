// Testi in italiano e inglese

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// Ogni voce è un testo, un elenco o una funzione che lo compone. Le due lingue devono avere le stesse chiavi.
const STRINGS = {
  it: {
    arcade: 'Natale Arcade',
    creditsBy: 'Creato da',
    names: { krampus: 'La Notte dei Krampus', runner: 'Caccia ai Regali', factory: 'La Fabbrica dei Regali' },
    summaries: {
      krampus: 'Difendi il Natale',
      runner: 'Corri, salta, raccogli',
      factory: 'Incastra i pacchi',
    },
    menuHint: ['↑ ↓ per scegliere, Spazio per giocare', 'Tocca un gioco'],

    // Le coppie sono [tastiera, tocco]
    start: ['Spazio per iniziare', 'Tocca per iniziare'],
    howTo: ['H: come si gioca', 'Come si gioca'],
    retry: ['Spazio per riprovare', 'Tocca per riprovare'],
    replay: ['Spazio per rigiocare', 'Tocca per rigiocare'],
    toMenu: ['Esc per il menu', '☰ per il menu'],
    proceed: ['Spazio per continuare', 'Tocca per continuare'],
    nextSlide: ['Spazio avanti · ← indietro · Esc salta', 'Tocca per continuare'],
    skip: 'Salta ›',
    space: 'Spazio',
    swipe: (arrow) => `Scorri ${arrow}`,
    record: (n) => `Record ${n}`,
    newRecord: 'Nuovo record!',
    points: (n) => `Punti ${n}`,
    pause: 'Pausa',
    shield: (s) => `Scudo ${s}`,

    challenge: 'Lancia la sfida',
    challengeMessage: (game, points) => `Ti sfido! Ho fatto ${points} punti in «${game}». Riesci a battermi?`,
    challengeReceived: (points) => ['Ti sfido!', `Ho fatto ${points} punti`, 'Riesci a battermi?'],
    challengeWon: 'Mi hai battuto!',
    challengeLost: (points) => `Resto in testa io: ${points}`,
    myScore: 'Il mio punteggio',
    beatMe: 'Riesci a battermi?',
    kingBeaten: 'Re Krampus sconfitto',
    toys: (n, total) => `${plural(n, 'giocattolo', 'giocattoli')} su ${total}`,
    copyMessage: 'Copia il messaggio',
    copied: 'Copiato!',
    downloadCard: "Scarica l'immagine",
    instagramHint: "Per Instagram scarica l'immagine e pubblicala in una storia o in un post.",
    close: 'Chiudi',

    krampusTitle: ['La Notte', 'dei Krampus'],
    krampusMotto: 'Salva il Natale!',
    krampusHints: [
      ['← → o A D per muoverti', 'Spazio lancia · B bomba', 'P pausa · M musica · Esc menu'],
      [
        'Trascina il dito: la slitta ti segue',
        'e lancia regali da sola.',
        '💣 lancia la bomba quando è pronta.',
      ],
    ],
    krampusLost: 'Il Natale è perduto',
    krampusWon: ['Hai salvato il Natale!', 'Re Krampus è sconfitto, il villaggio è salvo.'],
    bosses: ['Krampino', 'Krampus della Gerla', 'Krampus Catenaro', 'Gatto di Yule', 'Re Krampus'],
    wave: (n) => `Ondata ${n}`,
    bossComes: (name) => `In arrivo: ${name}`,
    waveCleared: 'Superata!',
    bossBeaten: 'Sconfitto!',
    hearts: (n) => `Cuori ×${n}`,
    walls: (percent) => `Muri ${percent}%`,
    hits: (n) => `${n} colpi`,
    bombReady: ['Bomba pronta: B', 'Bomba pronta!'],
    bombCharge: (n, max) => `Bomba ${n}/${max}`,
    redGifts: 'Pacchi rossi',

    runnerTitle: ['Caccia', 'ai Regali'],
    runnerMotto: 'Cinque stage fino alla meta',
    runnerHints: [
      [
        '← → corsia · ↑ salta · ↓ abbassati',
        'Prendi i regali, evita i Krampus',
        'P pausa · M musica · Esc menu',
      ],
      [
        'Scorri di lato per cambiare corsia',
        'Su per saltare, giù per abbassarti',
        'Prendi i regali, evita i Krampus',
      ],
    ],
    runnerLost: 'La corsa finisce qui',
    runnerWon: ['Regali recuperati!', 'La slitta è piena: si può partire!'],
    stages: ['Villaggio', 'Bosco gelato', 'Lago al tramonto', 'Grotta dei cristalli', 'Covo dei Krampus'],
    stage: (n) => `Stage ${n}`,
    stageCleared: 'Superato!',
    stageBonus: 'Traguardo',
    caught: 'Regali presi',
    gifts: (n) => plural(n, 'regalo', 'regali'),
    streak: (n) => `${n} di fila`,
    streakPrize: (n) => `${n} di fila!`,
    doubleGifts: (s) => `Regali doppi ${s}`,
    magnet: (s) => `Calamita ${s}`,

    factoryTitle: ['La Fabbrica', 'dei Regali'],
    factoryMotto: 'Riempi le righe, spedisci i pacchi',
    factoryHints: [
      ['← → muovi · ↑ ruota · ↓ scendi', 'Spazio lascia cadere', 'Completa i 12 giocattoli per vincere'],
      [
        'Trascina per muovere, tocca per ruotare',
        'Scorri giù veloce: cade subito',
        'Completa i 12 giocattoli per vincere',
      ],
    ],
    factoryLost: 'La cassa è piena',
    factoryWon: ['Giocattoli pronti!', 'Tutti e 12, giusto in tempo per Natale.'],
    next: 'Prossimo',
    level: (n) => `Livello ${n}`,
    crateRises: 'La cassa sale!',
    levelUp: (n) => `Livello ${n}!`,
    rows: (n, goal) => `Righe ${n}/${goal}`,

    // Diapositive delle regole: titolo e due righe, [tastiera, tocco] dove i comandi cambiano
    slides: {
      krampus: [
        {
          title: 'Muoviti e lancia',
          lines: [
            ['Vai a destra e sinistra con ← →', 'e lancia i regali con Spazio.'],
            ['Trascina il dito per muovere la slitta:', 'i regali partono da soli.'],
          ],
        },
        {
          title: 'Riparati',
          lines: ['I muri di neve ti proteggono, ma si rompono.', 'Un regalo spegne le palle di fuoco.'],
        },
        {
          title: 'Prendi i bonus',
          lines: ['Il biscotto è uno scudo, il pacco rosso', 'colpisce più forte. La renna dà un cuore.'],
        },
        {
          title: 'Combo e bomba',
          lines: [
            ['Non sbagliare: i punti si moltiplicano.', 'Dopo 30 colpi a segno lancia la bomba con B.'],
            ['Non sbagliare: i punti si moltiplicano.', 'Dopo 30 colpi a segno tocca 💣.'],
          ],
        },
      ],
      runner: [
        {
          title: 'Cambia corsia',
          lines: [
            ['Con ← → prendi i regali', 'ed eviti i Krampus: non si saltano!'],
            ['Scorri di lato per prendere i regali', 'ed evitare i Krampus: non si saltano!'],
          ],
        },
        {
          title: 'Salta',
          lines: [
            ["Dove c'è la freccia gialla in su", 'si salta con ↑'],
            ["Dove c'è la freccia gialla in su", 'si salta scorrendo in su.'],
          ],
        },
        {
          title: 'Abbassati',
          lines: [
            ['Sotto le travi con la freccia in giù', 'si passa abbassandosi con ↓'],
            ['Sotto le travi con la freccia in giù', 'si passa scorrendo in giù.'],
          ],
        },
        {
          title: 'Fai serie lunghe',
          lines: ['10, 25, 50, 100 regali di fila danno premi.', 'Se ne perdi uno, riparti da zero.'],
        },
        {
          title: 'Prendi i bonus',
          lines: ['La calamita attira i regali, il biscotto', 'è uno scudo, il rosso vale doppio.'],
        },
      ],
      factory: [
        {
          title: 'Riempi le righe',
          lines: [
            ['Sposta il pezzo con ← → e ruotalo con ↑.', 'Una riga piena viene spedita.'],
            ['Trascina per spostare, tocca per ruotare.', 'Una riga piena viene spedita.'],
          ],
        },
        {
          title: 'Lascia cadere',
          lines: [
            ['Il contorno mostra dove arriva il pezzo:', 'Spazio lo fa cadere subito.'],
            ['Il contorno mostra dove arriva il pezzo:', 'scorri giù veloce per farlo cadere.'],
          ],
        },
        {
          title: 'Completa i 12 giocattoli',
          lines: ['Ogni 5 righe un giocattolo e più velocità.', 'Dal livello 3 la cassa sale dal basso!'],
        },
      ],
    },

    labels: {
      pause: 'Pausa',
      music: 'Musica sì o no',
      language: 'Lingua: italiano o inglese',
      pad: 'Comandi di gioco',
    },
    pad: {
      left: 'Sinistra',
      up: 'Su o ruota',
      down: 'Giù',
      right: 'Destra',
      bomb: 'Bomba',
      action: 'Azione',
    },
  },

  en: {
    arcade: 'Xmas Arcade',
    creditsBy: 'Made by',
    names: { krampus: 'Night of the Krampus', runner: 'Gift Chase', factory: 'The Gift Factory' },
    summaries: { krampus: 'Defend Christmas', runner: 'Run, jump, collect', factory: 'Stack the gifts' },
    menuHint: ['↑ ↓ to choose, Space to play', 'Tap a game'],

    start: ['Space to start', 'Tap to start'],
    howTo: ['H: how to play', 'How to play'],
    retry: ['Space to try again', 'Tap to try again'],
    replay: ['Space to play again', 'Tap to play again'],
    toMenu: ['Esc for the menu', '☰ for the menu'],
    proceed: ['Space to continue', 'Tap to continue'],
    nextSlide: ['Space next · ← back · Esc skip', 'Tap to continue'],
    skip: 'Skip ›',
    space: 'Space',
    swipe: (arrow) => `Swipe ${arrow}`,
    record: (n) => `Best ${n}`,
    newRecord: 'New best score!',
    points: (n) => `Score ${n}`,
    pause: 'Paused',
    shield: (s) => `Shield ${s}`,

    challenge: 'Send a challenge',
    challengeMessage: (game, points) => `I challenge you! I scored ${points} in “${game}”. Can you beat me?`,
    challengeReceived: (points) => ['I challenge you!', `I scored ${points} points`, 'Can you beat me?'],
    challengeWon: 'You beat me!',
    challengeLost: (points) => `I'm still ahead: ${points}`,
    myScore: 'My score',
    beatMe: 'Can you beat me?',
    kingBeaten: 'King Krampus beaten',
    toys: (n, total) => `${plural(n, 'toy', 'toys')} out of ${total}`,
    copyMessage: 'Copy the message',
    copied: 'Copied!',
    downloadCard: 'Download the picture',
    instagramHint: 'For Instagram, download the picture and post it in a story or on your profile.',
    close: 'Close',

    krampusTitle: ['Night of', 'the Krampus'],
    krampusMotto: 'Save Christmas!',
    krampusHints: [
      ['← → or A D to move', 'Space throws · B bomb', 'P pause · M music · Esc menu'],
      [
        'Drag your finger: the sleigh follows',
        'and throws gifts by itself.',
        '💣 launches the bomb when ready.',
      ],
    ],
    krampusLost: 'Christmas is lost',
    krampusWon: ['You saved Christmas!', 'King Krampus is beaten, the village is safe.'],
    bosses: ['Krampus Kid', 'Basket Krampus', 'Chained Krampus', 'Yule Cat', 'King Krampus'],
    wave: (n) => `Wave ${n}`,
    bossComes: (name) => `${name} is here!`,
    waveCleared: 'Cleared!',
    bossBeaten: 'Defeated!',
    hearts: (n) => `Hearts ×${n}`,
    walls: (percent) => `Walls ${percent}%`,
    hits: (n) => `${n} hits`,
    bombReady: ['Bomb ready: B', 'Bomb ready!'],
    bombCharge: (n, max) => `Bomb ${n}/${max}`,
    redGifts: 'Red gifts',

    runnerTitle: ['Gift', 'Chase'],
    runnerMotto: 'Five stages to the finish',
    runnerHints: [
      ['← → lane · ↑ jump · ↓ duck', 'Grab the gifts, dodge the Krampus', 'P pause · M music · Esc menu'],
      ['Swipe sideways to change lane', 'Up to jump, down to duck', 'Grab the gifts, dodge the Krampus'],
    ],
    runnerLost: 'The run ends here',
    runnerWon: ['Gifts recovered!', 'The sleigh is full and ready to go!'],
    stages: ['Village', 'Frozen Forest', 'Sunset Lake', 'Crystal Cave', 'Krampus Lair'],
    stage: (n) => `Stage ${n}`,
    stageCleared: 'Cleared!',
    stageBonus: 'Finish line',
    caught: 'Gifts caught',
    gifts: (n) => plural(n, 'gift', 'gifts'),
    streak: (n) => `${n} in a row`,
    streakPrize: (n) => `${n} in a row!`,
    doubleGifts: (s) => `Double gifts ${s}`,
    magnet: (s) => `Magnet ${s}`,

    factoryTitle: ['The Gift', 'Factory'],
    factoryMotto: 'Fill the rows, ship the gifts',
    factoryHints: [
      ['← → move · ↑ rotate · ↓ lower', 'Space drops the piece', 'Complete all 12 toys to win'],
      ['Drag to move, tap to rotate', 'Swipe down fast to drop', 'Complete all 12 toys to win'],
    ],
    factoryLost: 'The crate is full',
    factoryWon: ['Toys ready!', 'All 12 of them, just in time for Christmas.'],
    next: 'Next',
    level: (n) => `Level ${n}`,
    crateRises: 'The crate is rising!',
    levelUp: (n) => `Level ${n}!`,
    rows: (n, goal) => `Rows ${n}/${goal}`,

    slides: {
      krampus: [
        {
          title: 'Move and throw',
          lines: [
            ['Go left and right with ← →', 'and throw gifts with Space.'],
            ['Drag your finger to move the sleigh:', 'gifts fly by themselves.'],
          ],
        },
        {
          title: 'Take cover',
          lines: ['Snow walls protect you, but they break.', 'A gift puts out a fireball.'],
        },
        {
          title: 'Grab the bonuses',
          lines: ['The cookie is a shield, the red gift', 'hits harder. The reindeer gives a heart.'],
        },
        {
          title: 'Combo and bomb',
          lines: [
            ["Don't miss: your points multiply.", 'After 30 hits launch the bomb with B.'],
            ["Don't miss: your points multiply.", 'After 30 hits tap 💣.'],
          ],
        },
      ],
      runner: [
        {
          title: 'Change lane',
          lines: [
            ['Use ← → to grab the gifts and dodge', "the Krampus: you can't jump them!"],
            ['Swipe sideways to grab gifts and dodge', "the Krampus: you can't jump them!"],
          ],
        },
        {
          title: 'Jump',
          lines: [
            ['Where the yellow arrow points up,', 'jump with ↑'],
            ['Where the yellow arrow points up,', 'swipe up to jump.'],
          ],
        },
        {
          title: 'Duck',
          lines: [
            ['Where the arrow points down,', 'duck under the beam with ↓'],
            ['Where the arrow points down,', 'swipe down to duck under the beam.'],
          ],
        },
        {
          title: 'Build long streaks',
          lines: ['10, 25, 50, 100 gifts in a row win prizes.', 'Miss one and you start from zero.'],
        },
        {
          title: 'Grab the bonuses',
          lines: ['The magnet pulls gifts, the cookie', 'is a shield, the red gift scores double.'],
        },
      ],
      factory: [
        {
          title: 'Fill the rows',
          lines: [
            ['Move the piece with ← →, rotate it with ↑.', 'A full row gets shipped.'],
            ['Drag to move, tap to rotate.', 'A full row gets shipped.'],
          ],
        },
        {
          title: 'Drop it',
          lines: [
            ['The outline shows where the piece will land:', 'Space drops it at once.'],
            ['The outline shows where the piece will land:', 'swipe down fast to drop it.'],
          ],
        },
        {
          title: 'Complete the 12 toys',
          lines: ['Every 5 rows: a new toy and more speed.', 'From level 3 the crate rises from below!'],
        },
      ],
    },

    labels: {
      pause: 'Pause',
      music: 'Music on or off',
      language: 'Language: Italian or English',
      pad: 'Game controls',
    },
    pad: { left: 'Left', up: 'Up or rotate', down: 'Down', right: 'Right', bomb: 'Bomb', action: 'Action' },
  },
};

/** Vale la scelta salvata; altrimenti la pagina /en/ è in inglese e l'altra segue il browser */
function initialLanguage() {
  const saved = loadText('lingua');
  if (STRINGS[saved]) return saved;
  if (document.documentElement.lang === 'en') return 'en';
  return navigator.language?.toLowerCase().startsWith('it') ? 'it' : 'en';
}

let language = initialLanguage();

/** Testo nella lingua attuale: tr('wave', 3) */
function tr(key, ...values) {
  const entry = STRINGS[language][key];
  return typeof entry === 'function' ? entry(...values) : entry;
}

/** Per i testi in coppia [tastiera, tocco] */
const trInput = (key) => tr(key)[TOUCH ? 1 : 0];

function applyLanguage() {
  const { labels, pad } = STRINGS[language];
  const label = (id, value) => document.getElementById(id).setAttribute('aria-label', value);
  label('btn-pause', labels.pause);
  label('btn-music', labels.music);
  label('btn-language', labels.language);
  label('pad', labels.pad);
  for (const name in pad) label(`pad-${name}`, pad[name]);
  document.getElementById('credits-by').textContent = tr('creditsBy');
  for (const option of document.querySelectorAll('#btn-language span')) {
    option.classList.toggle('active', option.dataset.language === language);
  }
}

function switchLanguage() {
  language = language === 'it' ? 'en' : 'it';
  save('lingua', language);
  applyLanguage();
}
