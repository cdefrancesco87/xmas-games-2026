// Effetti sonori

let audioCtx;
let quiet = false; // zittisce gli effetti mentre si mostrano le regole

function playSound(f, d, type = 'square', to) {
  if (!audioCtx || quiet) return;
  const o = audioCtx.createOscillator();
  const a = audioCtx.createGain();
  const t = audioCtx.currentTime;
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  a.gain.setValueAtTime(0.05, t);
  a.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(a).connect(audioCtx.destination);
  o.start(t);
  o.stop(t + d);
}

/** Tonfo sordo: un colpo grave più un soffio di rumore ovattato. force da 0 a 1. */
function playThud(force = 0.6) {
  if (!audioCtx || quiet) return;
  const t = audioCtx.currentTime;
  const length = 0.16;

  const body = audioCtx.createOscillator();
  const bodyGain = audioCtx.createGain();
  body.type = 'triangle';
  body.frequency.setValueAtTime(190, t);
  body.frequency.exponentialRampToValueAtTime(55, t + length);
  bodyGain.gain.setValueAtTime(0.32 * force, t);
  bodyGain.gain.exponentialRampToValueAtTime(0.001, t + length);
  body.connect(bodyGain).connect(audioCtx.destination);
  body.start(t);
  body.stop(t + length);

  const samples = Math.floor(audioCtx.sampleRate * 0.07);
  const buffer = audioCtx.createBuffer(1, samples, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < samples; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / samples) ** 2;
  const knock = audioCtx.createBufferSource();
  const muffle = audioCtx.createBiquadFilter();
  const knockGain = audioCtx.createGain();
  knock.buffer = buffer;
  muffle.type = 'lowpass';
  muffle.frequency.value = 650;
  knockGain.gain.value = 0.5 * force;
  knock.connect(muffle).connect(knockGain).connect(audioCtx.destination);
  knock.start(t);
}

function audio() {
  try {
    audioCtx = audioCtx || new AudioContext();
    audioCtx.resume().catch(() => {}); // rifiutato se manca un gesto: si riprova al prossimo
  } catch (e) {}
}
