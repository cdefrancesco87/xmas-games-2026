// Sintetizzatore: melodia, basso, accordi e campanelli

let muted = load('muto') > 0;
let nextNoteTime = 0;
let noteIndex = 0;
let songKey = '';
let playlist = [];
let songIndex = 0;
let fanOut = null;
let noise = null;

function note(semi, t, d, type, vol, out = audioCtx.destination) {
  const o = audioCtx.createOscillator();
  const a = audioCtx.createGain();
  o.type = type;
  o.frequency.value = 523.25 * 2 ** (semi / 12);
  a.gain.setValueAtTime(vol, t);
  a.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(a).connect(out);
  o.start(t);
  o.stop(t + d);
}

// Campanelli da slitta: un soffio di rumore acuto
function bell(t, vol, out = audioCtx.destination) {
  if (!noise) {
    noise = audioCtx.createBuffer(1, (audioCtx.sampleRate * 0.06) | 0, audioCtx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  }
  const s = audioCtx.createBufferSource();
  const f = audioCtx.createBiquadFilter();
  const a = audioCtx.createGain();
  s.buffer = noise;
  f.type = 'highpass';
  f.frequency.value = 7000;
  a.gain.value = vol;
  s.connect(f).connect(a).connect(out);
  s.start(t);
}

// Una nota della melodia con il suo accompagnamento: basso, accordi, campanelli
function playNote(S, i, t, e, style, out) {
  const N = S.notes[i];
  if (N.n !== null) {
    const d = N.len * e * 0.92;
    if (style === 'dark') {
      note(N.n - 12, t, d, 'sawtooth', 0.03, out);
      note(N.n, t, d, 'square', 0.01, out);
    } else if (style === 'brass') {
      note(N.n, t, d * 1.1, 'sawtooth', 0.03, out);
      note(N.n - 12, t, d * 1.1, 'square', 0.022, out);
    } else note(N.n, t, d, 'square', 0.024, out);
  }
  for (let k = Math.ceil(N.pos); k < N.pos + N.len; k++) {
    const b = k % S.bar;
    const parts = S.ch[(k / S.bar) | 0];
    const c = parts[((b * parts.length) / S.bar) | 0];
    const at = t + (k - N.pos) * e;
    const chg = parts.length > 1;
    if (b === 0 || (S.bar === 8 && b === 4)) {
      note(c.r - 24 + (b && !chg ? (c.r > 4 ? -5 : 7) : 0), at, e * 1.9, 'triangle', 0.07, out);
    } else if (b % 2 === 0) {
      for (const q of [c.min ? 3 : 4, 7]) {
        note(c.r + q - 12 - (c.r > 6 ? 12 : 0), at, e * 0.9, 'square', 0.009, out);
      }
    }
    bell(at, k % 2 ? 0.012 : 0.035, out);
  }
}

function songList() {
  if (mode === 'factory') return [mode, FACTORY_SONGS];
  if (mode === 'runner') return [`r${runnerGame.stage}`, STAGES[runnerGame.stage].songs];
  if (boss) return [`b${wave}`, [BOSS_SONGS[boss.tier]]];
  const i = plainWaves() % WAVE_SONGS.length;
  return [`w${wave}`, [...WAVE_SONGS.slice(i), ...WAVE_SONGS.slice(0, i)]];
}

setInterval(() => {
  if (!audioCtx || muted || !playing()) {
    nextNoteTime = 0;
    return;
  }
  const [key, l] = songList();
  if (key !== songKey) {
    songKey = key;
    playlist = l;
    songIndex = noteIndex = 0;
    nextNoteTime = 0;
  }
  if (nextNoteTime < audioCtx.currentTime) nextNoteTime = audioCtx.currentTime + 0.05;
  while (nextNoteTime < audioCtx.currentTime + 0.2) {
    const S = SONGS[playlist[songIndex]];
    const e = tempo() * S.sp;
    playNote(S, noteIndex, nextNoteTime, e, mode === 'krampus' && boss ? 'dark' : '');
    nextNoteTime += S.notes[noteIndex].len * e;
    if (++noteIndex >= S.notes.length) {
      noteIndex = 0;
      songIndex = (songIndex + 1) % playlist.length;
    }
  }
}, 50);

function stopFanfare() {
  if (fanOut) {
    fanOut.disconnect();
    fanOut = null;
  }
}

function fanfare(name, e) {
  stopFanfare();
  if (!audioCtx || muted) return;
  fanOut = audioCtx.createGain();
  fanOut.connect(audioCtx.destination);
  const S = SONGS[name];
  const t = audioCtx.currentTime + 0.25;
  S.notes.forEach((N, i) => playNote(S, i, t + N.pos * e, e, 'brass', fanOut));
}

function toggleMusic() {
  muted = !muted;
  save('muto', Number(muted));
  if (muted) stopFanfare();
}

// Durata di un ottavo: la musica segue il gioco
function tempo() {
  if (mode === 'factory') return 0.15 * Math.max(0.45, 1 - (factoryGame.level() - 1) * 0.07);
  if (mode === 'runner') return 0.33 / runnerGame.speed();
  return boss
    ? (0.125 - boss.tier * 0.006) * (0.8 + (0.2 * Math.max(0, boss.hp)) / boss.max)
    : 0.16 * Math.max(0.5, foeStep() / STEP_BASE);
}
