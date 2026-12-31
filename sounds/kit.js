// Where every sound comes from. There are no recordings: a sound is a few
// oscillators and one second of noise, shaped by filters.
//
//   const audio = new AudioContext();
//   const kit = soundKit(audio, audio.destination);
//   kit.tone(420, { seconds: 0.16, material: 'thread', to: 1100 });
//
// Every function takes `at`: how many seconds from now it should start.

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** One second of white noise. */
export function noiseBuffer(audio) {
  const buffer = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

// ---------- how loud things are for ears, not for a meter

// Roughly how well ears hear a pitch. Low and very high sounds need more power.
const hearing = (f) => (f ** 4 / (f * f + 1444) ** 2) * (1 + (1.5 * f * f) / (f * f + 2.4e6));

// Pull loud things down and quiet things up, toward the middle.
const evened = (db) => (db > -37 ? -37 + (db + 37) * 0.5 : db < -43 ? -43 + (db + 43) * 0.7 : db);

const evenOut = (volume, seconds, power) => {
  const window = Math.min(seconds, 0.125);
  const fall = Math.log(Math.max(volume, 0.0011) / 0.001) / seconds;
  const energy = (volume * volume * power * (1 - Math.exp(-2 * fall * window))) / (2 * fall) / 0.125;
  const db = 10 * Math.log10(energy + 1e-12);
  return 10 ** ((evened(db) - db) / 20);
};

const POWER = { thump: 0.5, wood: 1, thread: 0.333, hinge: 0.333 };

export function soundKit(audio, destination) {
  const noise = noiseBuffer(audio);
  const now = (at) => audio.currentTime + at + 0.004;

  // ---------- one soft room for everything: no fizz on top, a short dull echo
  // off the walls, and a lid, so many sounds at once don't add up to a bang
  const room = audio.createGain();
  {
    const dull = audio.createBiquadFilter();
    const lid = audio.createDynamicsCompressor();
    const level = audio.createGain();
    dull.type = 'lowpass';
    dull.frequency.value = 5200;
    dull.Q.value = 0.4;
    lid.threshold.value = -15;
    lid.knee.value = 6;
    lid.ratio.value = 12;
    lid.attack.value = 0.002;
    lid.release.value = 0.09;
    level.gain.value = 0.5;
    room.connect(dull).connect(lid).connect(level).connect(destination);
    for (const [seconds, volume] of [
      [0.019, 0.16],
      [0.043, 0.1],
    ]) {
      const delay = audio.createDelay(0.1);
      const wall = audio.createBiquadFilter();
      const back = audio.createGain();
      delay.delayTime.value = seconds;
      wall.type = 'lowpass';
      wall.frequency.value = 1300;
      back.gain.value = volume;
      room.connect(delay).connect(wall).connect(back).connect(dull);
    }
  }

  // ---------- building blocks

  /** Loudness over time: up in `attack`, then down in `seconds`. */
  const envelope = (t, attack, volume, seconds) => {
    const g = audio.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(volume, t + attack);
    g.gain.exponentialRampToValueAtTime(volume * 0.02 + 1e-5, t + attack + seconds);
    g.gain.linearRampToValueAtTime(0, t + attack + seconds + 0.012);
    g.connect(room);
    return g;
  };

  const oscillator = (type, from, to, t, seconds, target, cents = 0) => {
    const o = audio.createOscillator();
    o.type = type;
    o.detune.value = cents;
    o.frequency.setValueAtTime(from, t);
    if (to !== from) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + seconds);
    o.connect(target);
    o.start(t);
    o.stop(t + seconds + 0.03);
  };

  const lowpass = (frequency, q, target) => {
    const f = audio.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = frequency;
    f.Q.value = q;
    f.connect(target);
    return f;
  };

  /** A slice of noise around one pitch: the touch, the scrape, the slap. */
  const rub = (t, attack, volume, seconds, frequency, q) => {
    const source = audio.createBufferSource();
    const band = audio.createBiquadFilter();
    source.buffer = noise;
    source.loop = true;
    band.type = 'bandpass';
    band.frequency.value = frequency;
    band.Q.value = q;
    source.connect(band).connect(envelope(t, attack, volume, seconds));
    source.start(t, Math.random() * 0.9);
    source.stop(t + attack + seconds + 0.02);
  };

  // ---------- the sounds

  /**
   * A pitch, made of something:
   *   wood    a bar of wood, struck       thread  a thread, plucked
   *   hinge   an old hinge                thump   a thump when low, a glass when high
   * It slides from `pitch` to `to`.
   */
  function tone(pitch, { seconds = 0.1, material = 'wood', volume = 0.05, to = pitch, at = 0 } = {}) {
    const f = Math.max(20, pitch);
    const t = now(at);
    const slide = Math.max(20, to) / f;
    const v = volume * (seconds < 0.1 ? 1.35 : 1) * evenOut(volume, seconds, POWER[material] * hearing(f));

    if (material === 'thump') {
      if (f < 200 && slide < 1) {
        // A deep thump alone is silence on a phone or a laptop: they play next to
        // nothing under 250. So it also gets a slap on top, where they can.
        const slap = v * 1.3 * Math.min(1, (f / 90) ** 1.3);
        const short = Math.min(0.15, seconds * 0.6);
        oscillator('sine', 340 + f * 0.6, 250, t, short + 0.02, envelope(t, 0.002, slap * 0.55, short));
        rub(t, 0.002, slap, short, 520, 0.8);
      }
      const end = f < 200 ? f * slide : f * slide ** 0.6;
      return oscillator('sine', f, end, t, seconds + 0.02, envelope(t, f < 200 ? 0.003 : 0.008, v, seconds));
    }

    if (material === 'hinge') {
      const g = envelope(t, 0.012, v * (f < 600 ? 0.7 : 1.2), seconds);
      const dull = lowpass(f < 100 ? 700 : 900, 0.8, g);
      dull.frequency.exponentialRampToValueAtTime(320, t + seconds);
      for (const cents of [-9, 8])
        oscillator('sawtooth', f, f * slide ** 0.6, t, seconds + 0.02, dull, cents);
      return;
    }

    // Low wood gets a knock and a low thread its own overtone, for the same reason.
    if (material === 'wood' && f < 200) rub(t, 0.002, v * 5, Math.min(0.07, seconds * 0.6), 540, 1);
    if (material === 'thread' && f < 130)
      oscillator('sine', f * 4, f * 4 * slide, t, seconds + 0.02, envelope(t, 0.01, v * 0.22, seconds * 0.7));

    // Short blips are a peg of wood, an octave down. A long slide is a thread.
    const peg = seconds <= 0.13 && f >= 380 && f < 1000;
    if (peg || (material === 'wood' && Math.abs(Math.log2(slide)) < 0.45)) {
      const p = peg ? f / 2 : f;
      const u = v * (material === 'wood' ? 1.15 : 0.95);
      const long = Math.max(Math.min(0.14, seconds * 1.6), seconds * 1.15);
      oscillator('sine', p, p * slide ** 0.25, t, long + 0.02, envelope(t, 0.002, u, long));
      oscillator('sine', p * 3.98, p * 3.98, t, 0.07, envelope(t, 0.001, u * 0.3, 0.05));
      return rub(t, 0.001, u * 0.7, 0.014, 1500, 1);
    }
    const g = envelope(t, 0.006, v * (material === 'wood' ? 1.3 : 1.1) * (f > 1000 ? 0.75 : 1), seconds);
    oscillator('triangle', f, f * slide ** 0.6, t, seconds + 0.02, lowpass(clamp(f * 3, 900, 2400), 0.6, g));
  }

  /** Something without a pitch: paper, a slap, a scrape. `narrow` makes it whistle. */
  function hush({ seconds = 0.1, volume = 0.1, pitch = 800, narrow = 1, at = 0 } = {}) {
    const power = hearing(pitch) * Math.min(0.5, ((pitch / narrow) * 1.57) / 22050) * 0.333;
    const v = volume * (seconds < 0.1 ? 1.9 : 1.25) * evenOut(volume, seconds, power);
    const t = now(at);
    if (pitch < 350 && seconds >= 0.1 && narrow < 3)
      rub(t, 0.002, v * 0.55, Math.min(0.12, seconds * 0.6), 620, 0.8);
    rub(t, 0.003, v, seconds, pitch, narrow);
  }

  /** Air moving: it swells and dies away instead of hitting. Breath, weight on a carpet. */
  function air({ volume, pitch, narrow = 1, rise, fall, at = 0 }) {
    const t = audio.currentTime + at;
    const source = audio.createBufferSource();
    const band = audio.createBiquadFilter();
    const g = audio.createGain();
    source.buffer = noise;
    source.loop = true;
    band.type = 'bandpass';
    band.frequency.value = pitch;
    band.Q.value = narrow;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(volume, t + rise);
    g.gain.exponentialRampToValueAtTime(0.0001, t + rise + fall);
    source.connect(band).connect(g).connect(destination);
    source.start(t, Math.random() * 0.9);
    source.stop(t + rise + fall);
  }

  // Buzzing cords, pushed until they fold over.
  const folded = new Float32Array(1024).map((_, i) => Math.tanh((i / 512 - 1) * 5));

  /**
   * A throat: buzzing cords, a rough flutter, and the shape of a mouth on top.
   * notes: [seconds, pitch]. mouth: [pitch, how narrow, how loud] for each part.
   */
  function throat(notes, { volume, attack, hold, flutter, rough, voices, mouth, at = 0, to = destination }) {
    const t = audio.currentTime + at;
    const length = notes[notes.length - 1][0];
    const out = audio.createGain();
    const fold = audio.createWaveShaper();
    const shake = audio.createGain();
    const wobble = audio.createOscillator();
    const depth = audio.createGain();
    fold.curve = folded;
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(volume, t + attack);
    out.gain.setValueAtTime(volume, t + length * hold);
    out.gain.exponentialRampToValueAtTime(0.0001, t + length);
    shake.gain.value = 0.55;
    depth.gain.value = rough;
    wobble.type = 'sawtooth';
    wobble.frequency.setValueAtTime(flutter, t);
    wobble.frequency.linearRampToValueAtTime(flutter * 0.6, t + length);
    wobble.connect(depth).connect(shake.gain);
    wobble.start(t);
    wobble.stop(t + length);
    for (const voice of voices) {
      const cord = audio.createOscillator();
      cord.type = 'sawtooth';
      notes.forEach(([when, f], i) =>
        i
          ? cord.frequency.exponentialRampToValueAtTime(f * voice, t + when)
          : cord.frequency.setValueAtTime(f * voice, t),
      );
      cord.connect(shake);
      cord.start(t);
      cord.stop(t + length);
    }
    shake.connect(fold);
    for (const [f, q, v] of mouth) {
      const band = audio.createBiquadFilter();
      const g = audio.createGain();
      band.type = 'bandpass';
      band.frequency.setValueAtTime(f * 0.7, t);
      band.frequency.linearRampToValueAtTime(f, t + length * 0.2);
      band.Q.value = q;
      g.gain.value = v;
      fold.connect(band).connect(g).connect(out);
    }
    out.connect(to);
  }

  return { audio, destination, noise, room, now, envelope, oscillator, rub, tone, hush, air, throat };
}
