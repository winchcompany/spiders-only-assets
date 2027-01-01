// A small band and the player that conducts it. Everything is made live with Web
// Audio, so a loop has no seam and can speed up while it plays.
//
//   const audio = new AudioContext();
//   const music = musicPlayer(audio, audio.destination);
//   music.play('chase', { level: 2 });       // level 0 to 3: how many instruments join in
//   music.play('chase', { bpm: 150, level: 3, up: 1 });   // faster and a half step higher, no jump
//   music.sting('win');                      // a short one, over everything
//   music.stop();
import { SONGS as HOUSE, noteNumber, readDrums, readNotes } from './songs.js';
import { PARTY } from './party.js';

/** Everything the band can play. */
export const SONGS = { ...HOUSE, ...PARTY };

const hertz = (note) => 440 * 2 ** ((note - 69) / 12);
const pitch = (name) => hertz(noteNumber(name));

const parts = {};
for (const [id, song] of Object.entries(SONGS))
  parts[id] = song.parts.map((part) => ({
    volume: 1,
    ...part,
    steps: part.drums
      ? readDrums(part.drums)
      : typeof part.notes === 'string'
        ? readNotes(part.notes)
        : part.notes,
  }));

/** How long a song takes until it comes round again, in seconds. */
export function loopSeconds(id, bpm = SONGS[id].bpm) {
  return (Math.max(...parts[id].map((part) => part.steps.length)) * 30) / bpm;
}

export function musicPlayer(audio, destination, { volume = 0.5 } = {}) {
  // ---------- the wiring: hush, then a lid, then the volume
  const hush = audio.createGain();
  const lid = audio.createDynamicsCompressor();
  const level = audio.createGain();
  level.gain.value = volume;
  lid.threshold.value = -14;
  lid.ratio.value = 8;
  lid.attack.value = 0.002;
  lid.release.value = 0.12;
  hush.connect(lid).connect(level).connect(destination);

  // a short dull echo makes it sound like it comes from another room
  const echo = audio.createGain();
  {
    const delay = audio.createDelay(1);
    const again = audio.createGain();
    const dull = audio.createBiquadFilter();
    echo.gain.value = 0.24;
    delay.delayTime.value = 0.17;
    again.gain.value = 0.3;
    dull.type = 'lowpass';
    dull.frequency.value = 1500;
    echo.connect(delay).connect(dull).connect(again).connect(delay);
    dull.connect(hush);
  }

  const noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
  noise.getChannelData(0).forEach((_, i, data) => (data[i] = Math.random() * 2 - 1));

  // ---------- building blocks
  const envelope = (t, attack, v, fall, wet = 0) => {
    const g = audio.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + fall);
    g.connect(hush);
    if (wet) {
      const send = audio.createGain();
      send.gain.value = wet;
      g.connect(send).connect(echo);
    }
    return g;
  };
  const oscillator = (type, f, t, seconds, target, cents = 0) => {
    const o = audio.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    o.detune.value = cents;
    o.connect(target);
    o.start(t);
    o.stop(t + seconds + 0.05);
    return o;
  };
  const lowpass = (f, target, q = 0.7) => {
    const l = audio.createBiquadFilter();
    l.type = 'lowpass';
    l.frequency.value = f;
    l.Q.value = q;
    l.connect(target);
    return l;
  };
  const hit = (t, v, f, q, seconds, { type = 'bandpass', wet = 0 } = {}) => {
    const s = audio.createBufferSource();
    const l = audio.createBiquadFilter();
    s.buffer = noise;
    s.loop = true;
    l.type = type;
    l.frequency.value = f;
    l.Q.value = q;
    s.connect(l).connect(envelope(t, 0.001, v, seconds, wet));
    s.start(t, Math.random() * 0.7);
    s.stop(t + seconds + 0.05);
  };
  // an old music box never runs quite straight
  const wow = (t) => Math.sin(t * 2.1) * 7 + Math.sin(t * 0.63) * 6;

  // ---------- the instruments: pitch, start, length, volume
  const band = {
    box(f, t, d, v) {
      const cents = wow(t) + (Math.random() - 0.5) * 8;
      oscillator('sine', f, t, 1.1, envelope(t, 0.002, v, 1, 0.9), cents);
      oscillator('sine', f * 3.01, t, 0.3, envelope(t, 0.001, v * 0.32, 0.22), cents);
      oscillator('sine', f * 5.4, t, 0.08, envelope(t, 0.001, v * 0.16, 0.06), cents);
    },
    reed(f, t, d, v) {
      const l = lowpass(1500, envelope(t, 0.012, v * 0.6, Math.max(0.12, d * 1.1), 0.4), 2.5);
      oscillator('square', f, t, d * 1.2, l, -6);
      oscillator('square', f, t, d * 1.2, l, 8);
    },
    bass(f, t, d, v) {
      const l = lowpass(700, envelope(t, 0.004, v, Math.min(0.42, d * 1.6)), 1);
      l.frequency.setValueAtTime(900, t);
      l.frequency.exponentialRampToValueAtTime(170, t + 0.2);
      oscillator('triangle', f, t, 0.5, l);
      oscillator('sawtooth', f * 1.004, t, 0.5, l);
    },
    stab(f, t, d, v) {
      oscillator(
        'square',
        f,
        t,
        0.12,
        lowpass(1300, envelope(t, 0.002, v * 0.5, 0.1, 0.5), 3),
        (Math.random() - 0.5) * 10,
      );
    },
    pluck(f, t, d, v) {
      oscillator('triangle', f, t, 0.25, envelope(t, 0.002, v, 0.2, 0.6), wow(t));
      oscillator('sine', f * 2, t, 0.1, envelope(t, 0.001, v * 0.35, 0.07));
    },
    // a singing saw: it slides into the note and only then starts to shake
    saw(f, t, d, v) {
      const length = Math.max(0.2, d);
      const o = oscillator('sine', f * 0.94, t, length + 0.1, envelope(t, 0.09, v, length, 0.8));
      const shake = audio.createGain();
      shake.gain.setValueAtTime(0, t);
      shake.gain.linearRampToValueAtTime(f * 0.018, t + 0.25);
      shake.connect(o.frequency);
      oscillator('sine', 5.6, t, length + 0.1, shake);
      o.frequency.exponentialRampToValueAtTime(f, t + 0.09);
    },
    pad(f, t, d, v) {
      const g = audio.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v, t + d * 0.35);
      g.gain.linearRampToValueAtTime(0.0001, t + d * 1.05);
      g.connect(hush);
      const l = lowpass(620, g);
      oscillator('triangle', f, t, d * 1.1, l, -9);
      oscillator('sawtooth', f, t, d * 1.1, l, 9);
    },
    // a dented tuba
    horn(f, t, d, v) {
      const length = Math.max(0.13, d * 0.92);
      const g = audio.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v, t + 0.028);
      g.gain.linearRampToValueAtTime(v * 0.7, t + length * 0.7);
      g.gain.linearRampToValueAtTime(0.0001, t + length + 0.05);
      g.connect(hush);
      const l = lowpass(300, g, 1.2);
      l.frequency.setValueAtTime(260, t);
      l.frequency.linearRampToValueAtTime(1250, t + 0.05);
      l.frequency.exponentialRampToValueAtTime(520, t + length);
      const o = oscillator('sawtooth', f * 0.985, t, length + 0.06, l, -5);
      o.frequency.linearRampToValueAtTime(f, t + 0.04);
      oscillator('sawtooth', f, t, length + 0.06, l, 6);
    },
    // a rubber band on a cigar box
    twang(f, t, d, v) {
      const length = Math.max(0.28, Math.min(0.75, d * 1.5));
      const l = lowpass(2600, envelope(t, 0.002, v, length, 0.7), 2.2);
      l.frequency.setValueAtTime(3000, t);
      l.frequency.exponentialRampToValueAtTime(480, t + length * 0.7);
      const o = oscillator('sawtooth', f * 1.022, t, length, l, -4);
      o.frequency.exponentialRampToValueAtTime(f, t + 0.05);
      oscillator('square', f, t, length, l, 5);
    },
    // hairpins on a matchbox
    pins(f, t, d, v) {
      const cents = wow(t) * 0.4;
      oscillator('sine', f, t, 0.75, envelope(t, 0.002, v, 0.65, 0.5), cents);
      oscillator('triangle', f * 2, t, 0.2, envelope(t, 0.001, v * 0.22, 0.16), cents);
      oscillator('sine', f * 5.6, t, 0.06, envelope(t, 0.001, v * 0.2, 0.04));
    },
    // wooden spoons
    spoons(f, t, d, v) {
      oscillator('sine', f, t, 0.32, envelope(t, 0.001, v, 0.26, 0.3));
      oscillator('sine', f * 3.94, t, 0.1, envelope(t, 0.001, v * 0.4, 0.07));
      hit(t, v * 0.5, 1700, 1.5, 0.012);
    },
    // an upright piano nobody tuned
    piano(f, t, d, v) {
      const length = Math.max(0.3, Math.min(1.1, d * 1.3));
      const l = lowpass(2400, envelope(t, 0.003, v, length, 0.35), 0.8);
      l.frequency.setValueAtTime(2900, t);
      l.frequency.exponentialRampToValueAtTime(700, t + length * 0.6);
      oscillator('triangle', f, t, length, l, -8 + wow(t) * 0.3);
      oscillator('sawtooth', f, t, length, l, 8);
      oscillator('sine', f * 2.003, t, length * 0.5, l);
    },
    // somebody whistling in the next room
    whistle(f, t, d, v) {
      const length = Math.max(0.14, d * 0.94);
      const g = audio.createGain();
      const send = audio.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v, t + 0.045);
      g.gain.linearRampToValueAtTime(v * 0.8, t + length * 0.7);
      g.gain.linearRampToValueAtTime(0.0001, t + length + 0.04);
      g.connect(hush);
      send.gain.value = 0.5;
      g.connect(send).connect(echo);
      const o = oscillator('sine', f * 0.955, t, length + 0.05, g);
      o.frequency.exponentialRampToValueAtTime(f, t + 0.06);
      if (length > 0.4) {
        const shake = audio.createGain();
        shake.gain.setValueAtTime(0, t);
        shake.gain.linearRampToValueAtTime(f * 0.013, t + 0.35);
        shake.connect(o.frequency);
        oscillator('sine', 5.1, t, length, shake);
      }
      hit(t, v * 0.5, f, 6, Math.min(0.12, length));
    },
    // the same whistle, for something coming down from a shelf
    fall(f, t, d, v) {
      const length = Math.max(0.3, d * 0.95);
      const o = oscillator('sine', f * 1.5, t, length, envelope(t, 0.03, v, length, 0.5));
      o.frequency.exponentialRampToValueAtTime(f * 0.5, t + length);
    },
  };

  const drums = {
    // a thump on the floorboards
    x: (t, v) =>
      oscillator('sine', 120, t, 0.2, envelope(t, 0.001, 0.4 * v, 0.17)).frequency.exponentialRampToValueAtTime(
        43,
        t + 0.12,
      ),
    // a cupboard door
    o: (t, v) => hit(t, 0.4 * v, 900, 1.2, 0.13, { wet: 0.3 }),
    // a clock
    t: (t, v) => hit(t, 0.55 * v, 2900, 9, 0.035),
    k: (t, v) => hit(t, 0.5 * v, 1900, 9, 0.045),
    // a brush
    s: (t, v) => hit(t, 0.1 * v, 6800, 0.8, 0.05, { type: 'highpass' }),
    // bones
    r: (t, v) =>
      [0, 0.045, 0.09].forEach((q, i) =>
        hit(t + q, 0.4 * v * (1 - i * 0.2), 1300 + i * 420, 12, 0.04, { wet: 0.5 }),
      ),
    // a door hinge
    c: (t, v) => {
      const o = oscillator('sawtooth', 210, t, 0.4, lowpass(1000, envelope(t, 0.05, 0.07 * v, 0.32, 0.7), 9));
      o.frequency.linearRampToValueAtTime(330, t + 0.17);
      o.frequency.linearRampToValueAtTime(240, t + 0.36);
    },
    // hands
    p: (t, v) =>
      [0, 0.011, 0.024].forEach((q, i) =>
        hit(t + q, 0.34 * v * (i > 1 ? 1.2 : 0.6), 1250, 1.1, i > 1 ? 0.1 : 0.012, { wet: 0.35 }),
      ),
    // a snap of the fingers
    f: (t, v) => {
      hit(t, 0.42 * v, 2100, 4, 0.03, { wet: 0.5 });
      hit(t + 0.004, 0.2 * v, 1150, 3, 0.02);
    },
    // a spoon on a jar
    j: (t, v) => {
      oscillator('sine', 2217, t, 0.3, envelope(t, 0.001, 0.05 * v, 0.26, 0.4));
      oscillator('sine', 3530, t, 0.12, envelope(t, 0.001, 0.028 * v, 0.1));
    },
    // a pot, from underneath
    b: (t, v) => {
      const o = oscillator('sine', 210, t, 0.2, envelope(t, 0.001, 0.3 * v, 0.17));
      o.frequency.exponentialRampToValueAtTime(96, t + 0.13);
      hit(t, 0.16 * v, 520, 1, 0.04);
    },
    // a brush on a tray
    z: (t, v) => hit(t, 0.17 * v, 2400, 0.6, 0.11, { wet: 0.2 }),
    // rice in a tin
    h: (t, v) => hit(t, 0.075 * v, 5200, 1, 0.03, { type: 'highpass' }),
  };

  // ---------- short ones, for moments
  const stings = {
    next(t) {
      hit(t, 0.16, 1400, 0.7, 0.3, { wet: 0.5 });
      ['A4', 'D5', 'Eb5'].forEach((n, i) => band.box(pitch(n), t + i * 0.085, 0.2, 0.2));
      drums.x(t + 0.26, 1);
    },
    win(t) {
      ['D5', 'F5', 'A5', 'D6'].forEach((n, i) => {
        band.box(pitch(n), t + i * 0.1, 0.3, 0.22);
        band.reed(pitch(n) / 2, t + i * 0.1, i > 2 ? 0.5 : 0.09, 0.12);
      });
      band.bass(pitch('D2'), t + 0.3, 0.6, 0.5);
      drums.x(t + 0.3, 1);
      drums.r(t + 0.36, 0.8);
    },
    lose(t) {
      ['F4', 'E4', 'Eb4', 'D4'].forEach((n, i) =>
        band.reed(pitch(n), t + i * 0.16 + (i > 2 ? 0.05 : 0), i > 2 ? 0.7 : 0.13, 0.17),
      );
    },
    twist(t) {
      [62, 68, 74, 80].forEach((n, i) => band.box(hertz(n), t + i * 0.07, 0.2, 0.18));
      drums.c(t + 0.2, 1.8);
      drums.r(t + 0.5, 1);
    },
    final(t) {
      [0, 0.32, 0.64].forEach((q, i) => {
        band.bass(hertz([38, 37, 33][i]), t + q, 0.5, 0.6);
        band.reed(hertz([50, 49, 45][i]), t + q, 0.28, 0.2);
        drums.x(t + q, 1.2);
        drums.o(t + q, 0.8);
      });
      drums.r(t + 0.96, 1);
    },
    crown(t) {
      ['D5', 'A5', 'F5', 'Bb5', 'A5', 'C#6', 'D6'].forEach((n, i) => {
        const last = i > 5;
        const q = i * 0.13 + (last ? 0.06 : 0);
        band.box(pitch(n), t + q, 0.4, 0.22);
        band.reed(pitch(n) / 2, t + q, last ? 0.9 : 0.11, 0.13);
        if (i % 2 === 0) drums.x(t + q, 0.9);
        if (!last) return;
        [38, 45, 50].forEach((low) => band.bass(hertz(low), t + q, 0.8, 0.34));
        drums.r(t + q + 0.1, 1);
        drums.r(t + q + 0.35, 0.7);
      });
    },
  };

  // ---------- the conductor
  let playing = null;
  let timer = 0;

  // Steps are eighth notes. Every second one comes a little late: that's the swing.
  const swung = ({ id, step, bpm }) => (30 / bpm) * (1 + (step % 2 ? -1 : 1) * SONGS[id].swing);

  function playStep({ id, step, bpm, level: how, up }, t) {
    const { bar = 8, loud = 1 } = SONGS[id];
    for (const part of parts[id]) {
      if (part.from > how) continue;
      const now = part.steps[step % part.steps.length];
      if (!now || now === '.') continue;
      if (part.drums) drums[now](t, part.volume * loud * (step % bar === 0 ? 1.12 : 1));
      else
        for (const note of now.notes)
          band[part.play](hertz(note + up), t, (30 / bpm) * now.length, part.volume * loud);
    }
    // the last bar before it comes round again gets a little roll, so a loop never feels like one
    if (id === 'chase' && how > 0 && step % 64 >= 61) drums.k(t + 15 / bpm, 0.8);
  }

  /** Write down everything until a moment. The timer looks a sixth of a second ahead. */
  function until(end) {
    while (playing.at < end) {
      Object.assign(playing, playing.next);
      playing.next = null;
      playStep(playing, playing.at);
      playing.at += swung(playing);
      playing.step++;
    }
  }

  function tick() {
    // the tab was asleep: go on from here instead of playing it all at once
    if (playing.at < audio.currentTime - 0.3) playing.at = audio.currentTime + 0.05;
    until(audio.currentTime + 0.16);
  }

  return {
    level,

    /** Start a song. Naming the one that's on already changes its settings at the next step. */
    play(id, { bpm = SONGS[id].bpm, level: how = 1, up = 0 } = {}) {
      const next = { bpm, level: how, up };
      if (playing?.id === id) return void (playing.next = next);
      playing = { id, step: 0, at: audio.currentTime + 0.06, ...next };
      hush.gain.cancelScheduledValues(audio.currentTime);
      hush.gain.setTargetAtTime(1, audio.currentTime, 0.02);
      clearInterval(timer);
      timer = setInterval(tick, 45);
      tick();
    },

    stop(seconds = 0.4) {
      if (!playing) return;
      playing = null;
      clearInterval(timer);
      hush.gain.cancelScheduledValues(audio.currentTime);
      hush.gain.setTargetAtTime(0, audio.currentTime, seconds / 3);
    },

    /** Quieter under something that matters, then back. */
    duck(to = 0.2, seconds = 1) {
      const t = audio.currentTime;
      hush.gain.cancelScheduledValues(t);
      hush.gain.setTargetAtTime(to, t, 0.03);
      hush.gain.setTargetAtTime(1, t + seconds, 0.25);
    },

    sting(id, at = 0) {
      if (!playing) {
        hush.gain.cancelScheduledValues(audio.currentTime);
        hush.gain.setTargetAtTime(1, audio.currentTime, 0.005);
      }
      stings[id](audio.currentTime + 0.02 + at);
    },

    /**
     * For making a file with an OfflineAudioContext. Gives back a function that writes
     * everything up to a moment, so a long song can go in bit by bit: that's much faster.
     */
    write(id, { bpm = SONGS[id].bpm, level: how = 1, up = 0 } = {}) {
      playing = { id, step: 0, at: 0, bpm, level: how, up };
      return until;
    },
  };
}

/** The short ones: id, name, seconds. */
export const STINGS = [
  { id: 'next', name: 'Next', seconds: 1.9 },
  { id: 'win', name: 'Win', seconds: 2 },
  { id: 'lose', name: 'Lose', seconds: 1.7 },
  { id: 'twist', name: 'Twist', seconds: 1.9 },
  { id: 'final', name: 'Final round', seconds: 1.9 },
  { id: 'crown', name: 'Crown', seconds: 2.7 },
];
