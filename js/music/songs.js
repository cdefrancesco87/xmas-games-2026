// Spartiti: canti tradizionali e brani di pubblico dominio

// Note: nome+ottava, ":n" = durata in ottavi (1 se manca), R = pausa, | = battuta. Accordi: uno per battuta, "C/G" = metà e metà.
const JINGLE_A =
  'G4:2 E5:2 D5:2 C5:2 | G4:6 G4 G4 | G4:2 E5:2 D5:2 C5:2 | A4:8 | A4:2 F5:2 E5:2 D5:2 | B4:8 | G5:2 G5:2 F5:2 D5:2 | E5:8 | G4:2 E5:2 D5:2 C5:2 | G4:8 | G4:2 E5:2 D5:2 C5:2 | A4:6 A4:2 | A4:2 F5:2 E5:2 D5:2 | G5:2 G5:2 G5:2 G5:2 | A5:2 G5:2 F5:2 D5:2 | C5:4 G5:4';
const JINGLE_B =
  'E5:2 E5:2 E5:4 | E5:2 E5:2 E5:4 | E5:2 G5:2 C5:3 D5 | E5:8 | F5:2 F5:2 F5:3 F5 | F5:2 E5:2 E5:2 E5 E5';
const DECK_A = 'G5:3 F5 E5:2 D5:2 | C5:2 D5:2 E5:2 C5:2 | D5 E5 F5 D5 E5:3 D5 | C5:2 B4:2 C5:4';
const GOD_A = 'E5:2 E5:2 D5:2 | C5:2 B4:2 A4:2 G4:2 | A4:2 B4:2 C5:2 D5:2';
const KING_A =
  'A4 B4 C5 D5 E5 C5 E5:2 | D#5 B4 D#5:2 D5 A#4 D5:2 | A4 B4 C5 D5 E5 C5 E5 A5 | G5 E5 C5 E5 G5:4';
const KING_B =
  'E5 F#5 G#5 A5 B5 G#5 B5:2 | C6 G#5 C6:2 B5 G#5 B5:2 | E5 F#5 G#5 A5 B5 G#5 B5:2 | C6 G#5 C6:2 B5:4';
const DIES_A = 'C5:2 B4:2 C5:2 A4:2 | B4:2 G4:2 A4:4 | C5 C5 D5 C5 B4 A4 G4 B4 | C5:2 B4:2 A4:4';
const DIES_B = 'C5 C5 B4 B4 C5 C5 A4 A4 | B4 B4 G4 G4 A4:4 | C6 C6 D6 C6 B5 A5 G5 B5 | C6:2 B5:2 A5:4';
const GREEN_A = 'C5:2 D5 E5:1.5 F5:.5 E5 | D5:2 B4 G4:1.5 A4:.5 B4';
const GREEN_B = 'G5:3 G5:1.5 F5:.5 E5 | D5:2 B4 G4:1.5 A4:.5 B4';
const GREEN_C = 'C5:2 A4 A4:1.5 G#4:.5 A4 | B4:2 G#4 E4:2';
const GREEN_D = 'C5:1.5 B4:.5 A4 G#4:1.5 F#4:.5 G#4';
const TANN_A = 'C5:1.5 C5:.5 C5:2 D5:2 | E5:1.5 E5:.5 E5:3 E5 | D5 E5 F5:2 B4:2';

const SONGS = {
  // James Pierpont, 1857: strofa e ritornello
  jingle: [
    8,
    1,
    'C C C F F G G C C C C F F G G C C C C C F C D G C C C C F C G C',
    `${JINGLE_A} | ${JINGLE_B} | E5:2 D5:2 D5:2 E5:2 | D5:4 G5:4 | ${JINGLE_B} | G5:2 G5:2 F5:2 D5:2 | C5:8`,
  ],
  // "Deck the Halls", melodia gallese del Settecento
  deck: [
    8,
    1,
    'C C G/C G/C C C G/C G/C G C/G C G C C F/C G/C',
    `${DECK_A} | ${DECK_A} | D5:3 E5 F5:2 D5:2 | E5:3 F5 G5:2 D5:2 | E5 F#5 G5:2 A5 B5 C6:2 | B5:2 A5:2 G5:4 | G5:3 F5 E5:2 D5:2 | C5:2 D5:2 E5:2 C5:2 | A5 A5 A5 A5 G5:3 F5 | E5:2 D5:2 C5:4`,
  ],
  // "Good King Wenceslas", da un canto del 1582
  wenceslas: [
    8,
    0.95,
    'C C/G F/G C C C/G F/G C C/G C F/G C G C/G C/G C/F C',
    `${'C5:2 C5:2 C5:2 D5:2 | C5:2 C5:2 G4:4 | A4:2 G4:2 A4:2 B4:2 | C5:4 C5:4 | '.repeat(2)}G5:2 F5:2 E5:2 D5:2 | E5:2 D5:2 C5:4 | A4:2 G4:2 A4:2 B4:2 | C5:4 C5:4 | G4:2 G4:2 A4:2 B4:2 | C5:2 C5:2 D5:4 | G5:2 F5:2 E5:2 D5:2 | C5:4 F5:4 | C5:8`,
  ],
  // "Joy to the World", Lowell Mason, 1839
  joy: [
    8,
    1,
    'C C/F C/G C F G C C C C C C C G G C/F C C/G C',
    'C6:4 B5:3 A5 | G5:6 F5:2 | E5:4 D5:4 | C5:6 G5:2 | A5:6 A5:2 | B5:6 B5:2 | C6:6 C6:2 | C6:2 B5:2 A5:2 G5:2 | G5:3 F5 E5:2 C6:2 | C6:2 B5:2 A5:2 G5:2 | G5:3 F5 E5:2 E5:2 | E5:2 E5:2 E5:2 E5 F5 | G5:6 F5 E5 | D5:2 D5:2 D5:2 D5 E5 | F5:6 E5 D5 | C5:2 C6:4 A5:2 | G5:3 F5 E5:2 F5:2 | E5:4 D5:4 | C5:8',
  ],
  // "O Tannenbaum", melodia popolare tedesca
  tannenbaum: [
    6,
    1.35,
    'C C C G C C C G C C G G C C C G C',
    `R:4 G4:2 | ${TANN_A} | D5:2 C5:2 G4:2 | ${TANN_A} | D5:2 C5:3 G5 | G5 E5 A5:3 G5 | G5 F5 F5:3 F5 | F5 D5 G5:3 F5 | F5 E5 E5:2 G4:2 | ${TANN_A} | D5:2 C5:4`,
  ],
  // "God Rest Ye Merry, Gentlemen", tradizionale inglese
  godrest: [
    8,
    1.2,
    `Am Am F/Em F/Dm E Am F/Em F/Dm E Dm C/Am F G C C/E Am Dm/G C/F E Am`,
    `R:6 A4:2 | A4:2 ${GOD_A} | E5:6 A4:2 | A4:2 ${GOD_A} | E5:6 E5:2 | F5:2 D5:2 E5:2 F5:2 | G5:2 A5:2 E5:2 D5:2 | C5:2 A4:2 B4:2 C5:2 | D5:4 C5:2 D5:2 | E5:4 F5:2 E5:2 | E5:2 D5:2 C5:2 B4:2 | A4:4 C5 B4 A4:2 | D5:4 C5:2 D5:2 | E5:2 F5:2 G5:2 A5:2 | E5:2 D5:2 C5:2 B4:2 | A4:8`,
  ],
  // "Shchedryk" (Carol of the Bells), Mykola Leontovych, 1916: arrangiamento libero
  carol: [
    6,
    1.35,
    'Am G F E Am G F E Am G F E Am G F E F C Dm E E E Am Am',
    `${'C5:2 B4 C5 A4:2 | '.repeat(8)}${'E5:2 D5 E5 C5:2 | '.repeat(4)}${'C6:2 B5 C6 A5:2 | '.repeat(4)}A5:2 A5 G5 F5:2 | E5:2 E5 D5 C5:2 | D5:2 D5 C5 B4:2 | E5:6 | E4 F#4 G#4 A4 B4 C5 | D5:2 C5:2 B4:2 | C5:2 B4 C5 A4:2 | A4:6`,
  ],
  // "Dies irae", canto gregoriano del Duecento
  dies: [8, 1.3, 'Am G/Am C/G E/Am Am G/Am C/G E/Am', `${DIES_A} | ${DIES_B}`],
  // "Greensleeves", ballata inglese del Cinquecento
  greensleeves: [
    6,
    1.2,
    'Am Am G Am E Am G E Am C G Am E C G E Am',
    `R:5 A4 | ${GREEN_A} | ${GREEN_C} A4 | ${GREEN_A} | ${GREEN_D} | A4:6 | ${GREEN_B} | ${GREEN_C} R | ${GREEN_B} | ${GREEN_D} | A4:6`,
  ],
  // "Nell'antro del re della montagna", Edvard Grieg, 1875
  king: [
    8,
    1.5,
    'Am Am Am C Am Am Am C E E E E E E E E Am Am Am C Am Am Am Am',
    `${KING_A} | ${KING_A} | ${KING_B} | ${KING_B} | ${KING_A} | ${KING_A.replace(/\| G5[^|]*$/, '| A5 E5 C5 E5 A4:4')}`,
  ],
  // fanfare: finale di "Deck the Halls" e apertura di "Joy to the World"
  fanWave: [8, 1, 'F/C G/C', 'A5 A5 A5 A5 G5:3 F5 | E5:2 D5:2 C5:4'],
  fanBoss: [
    8,
    1,
    'C G/F C/G C F/G C',
    'C6:4 B5:3 A5 | G5:6 F5:2 | E5:4 D5:4 | C5:4 C5 E5 G5 C6 | A5 C6 F5 A5 G5 B5 D5 G5 | C6:8',
  ],
};

for (const k in SONGS) {
  const [bar, sp, ch, src] = SONGS[k];
  let pos = 0;
  const semi = (n) => {
    const m = /^([A-G])(#?)(\d)$/.exec(n);
    return { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0) + (m[3] - 5) * 12;
  };
  const notes = src
    .split(/[\s|]+/)
    .filter(Boolean)
    .map((t) => {
      const [n, l] = t.split(':');
      const o = { n: n === 'R' ? null : semi(n), len: +(l || 1), pos };
      pos += o.len;
      return o;
    });
  SONGS[k] = {
    bar,
    sp,
    notes,
    len: pos,
    ch: ch
      .split(' ')
      .map((b) =>
        b.split('/').map((c) => ({ r: { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9 }[c[0]], min: c[1] === 'm' })),
      ),
  };
}

// I Krampus hanno un brano per ondata, ogni boss il suo; nella fabbrica si alternano
const WAVE_SONGS = ['jingle', 'deck', 'wenceslas', 'joy', 'tannenbaum'];
const BOSS_SONGS = ['carol', 'dies', 'godrest', 'greensleeves', 'king'];
const FACTORY_SONGS = ['deck', 'jingle', 'joy', 'wenceslas'];
